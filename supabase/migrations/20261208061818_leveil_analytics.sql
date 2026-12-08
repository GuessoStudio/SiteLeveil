create schema leveil_private;
revoke all on schema leveil_private from public, anon, authenticated, service_role;
grant usage on schema leveil_private to service_role;

create table leveil_private.settings (
  singleton boolean primary key default true check (singleton),
  mode text not null default 'off' check (mode in ('off', 'test', 'live')),
  daily_limit integer not null default 300 check (daily_limit between 1 and 2000),
  monthly_limit integer not null default 6000 check (monthly_limit between 1 and 20000)
);
insert into leveil_private.settings default values;

create table leveil_private.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table leveil_private.budget (
  synthetic boolean not null,
  day date not null,
  accepted integer not null check (accepted > 0),
  primary key (synthetic, day)
);
create table leveil_private.rate_buckets (
  bucket text not null check (bucket ~ '^[0-9a-f]{64}$'),
  expires timestamptz not null,
  accepted integer not null check (accepted between 1 and 30),
  primary key (expires, bucket)
);
create table leveil_private.cells (
  synthetic boolean not null,
  day date not null,
  page text not null check (page in ('home', 'blog', 'neuroplasticite', 'ecoute', 'bfas40')),
  stream text not null check (stream in ('audience', 'marketing')),
  action text not null check (action = 'view' or (page = 'bfas40' and action in ('start', 'finish', 'png', 'share', 'copy'))),
  source text not null,
  campaign text not null,
  content text not null,
  hits integer not null check (hits > 0),
  primary key (synthetic, day, page, stream, action, source, campaign, content),
  check (
    (stream = 'audience' and source = '' and campaign = '' and content = '') or
    (stream = 'marketing' and (
      (source in ('unknown', 'google', 'instagram', 'facebook', 'tiktok', 'youtube') and campaign = '' and content = '') or
      (campaign = 'big-five-lancement' and (
        (source = 'instagram' and content in ('', 'reel-big-five')) or
        (source = 'facebook' and content in ('', 'post-big-five')) or
        (source = 'tiktok' and content in ('', 'tiktok-big-five')) or
        (source = 'youtube' and content in ('', 'short-big-five'))
      )) or
      (campaign = 'capsules-neuro' and (
        (source = 'instagram' and content in ('', 'reel-neuro')) or
        (source = 'youtube' and content in ('', 'short-neuro'))
      ))
    ))
  )
);

alter table leveil_private.settings enable row level security;
alter table leveil_private.admins enable row level security;
alter table leveil_private.budget enable row level security;
alter table leveil_private.rate_buckets enable row level security;
alter table leveil_private.cells enable row level security;
revoke all on all tables in schema leveil_private from public, anon, authenticated, service_role;

-- These private functions form the privilege boundary. Only their fixed wrappers
-- are in the PostgREST schema. Every reference uses an explicit schema.
create function leveil_private.collect(
  p_synthetic boolean, p_bucket text, p_policy text, p_audience boolean,
  p_page text, p_action text, p_source text, p_campaign text, p_content text
) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  configured leveil_private.settings%rowtype;
  seen_at timestamptz := statement_timestamp();
  today date := (seen_at at time zone 'Europe/Paris')::date;
  month_start date := date_trunc('month', today::timestamp)::date;
  expires_at timestamptz := date_bin('10 minutes', seen_at, '2000-01-01 UTC'::timestamptz) + interval '10 minutes';
  today_count integer;
  month_count integer;
begin
  if p_synthetic is null or p_audience is null or p_bucket is null
    or p_bucket !~ '^[0-9a-f]{64}$' or p_policy is distinct from 'analytics-1'
    or (not p_audience and coalesce(p_source, '') = '') then
    return 'invalid';
  end if;

  -- Serialize the quota decision and both counter increments as one transaction.
  select * into configured from leveil_private.settings where singleton for update;
  if configured.mode is distinct from (case when p_synthetic then 'test' else 'live' end) then
    return 'off';
  end if;
  select coalesce(sum(accepted) filter (where day = today), 0), coalesce(sum(accepted), 0)
    into today_count, month_count
    from leveil_private.budget where synthetic = p_synthetic and day between month_start and today;
  if today_count >= configured.daily_limit or month_count >= configured.monthly_limit then
    return 'quota';
  end if;

  insert into leveil_private.rate_buckets as buckets (bucket, expires, accepted)
    values (p_bucket, expires_at, 1)
    on conflict (expires, bucket) do update set accepted = buckets.accepted + 1
    where buckets.accepted < 24;
  if not found then return 'limited'; end if;

  if p_audience then
    insert into leveil_private.cells as cells values (p_synthetic, today, p_page, 'audience', p_action, '', '', '', 1)
      on conflict (synthetic, day, page, stream, action, source, campaign, content)
      do update set hits = cells.hits + 1;
  end if;
  if coalesce(p_source, '') <> '' then
    insert into leveil_private.cells as cells values (
      p_synthetic, today, p_page, 'marketing', p_action, p_source, coalesce(p_campaign, ''), coalesce(p_content, ''), 1
    )
      on conflict (synthetic, day, page, stream, action, source, campaign, content)
      do update set hits = cells.hits + 1;
  elsif coalesce(p_campaign, '') <> '' or coalesce(p_content, '') <> '' then
    raise exception using errcode = '22023', message = 'Invalid attribution';
  end if;

  insert into leveil_private.budget as budget values (p_synthetic, today, 1)
    on conflict (synthetic, day) do update set accepted = budget.accepted + 1;
  return 'accepted';
exception when check_violation or not_null_violation or invalid_parameter_value then
  return 'invalid';
end
$$;

create function leveil_private.is_admin(p_user uuid, p_session uuid, p_require_aal2 boolean)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from leveil_private.admins a join auth.sessions s on s.user_id = a.user_id
    where a.user_id = p_user and s.id = p_session
      and (s.not_after is null or s.not_after > statement_timestamp())
      and (
        not p_require_aal2 or (
          s.aal::text = 'aal2' and exists (
            select 1 from auth.mfa_factors f
            where f.id = s.factor_id and f.user_id = a.user_id
              and f.factor_type::text = 'totp' and f.status::text = 'verified'
          )
        )
      )
  );
$$;

create function leveil_private.report(p_user uuid, p_session uuid, p_synthetic boolean, p_stream text)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  today date := (statement_timestamp() at time zone 'Europe/Paris')::date;
  rows jsonb;
begin
  if not leveil_private.is_admin(p_user, p_session, true) then return null; end if;
  with weeks as (
    select page, action, source, campaign, content,
      date_trunc('month', day::timestamp)::date as month_start,
      greatest(date_trunc('month', day::timestamp), date_trunc('week', day::timestamp))::date as first_day,
      (least(date_trunc('month', day::timestamp) + interval '1 month', date_trunc('week', day::timestamp) + interval '7 days'))::date as after_day,
      sum(hits)::integer as amount
    from leveil_private.cells
    where synthetic = p_synthetic and stream = p_stream and day >= today - 150 and day < today
    group by 1, 2, 3, 4, 5, 6, 7, 8
  ), published as (
    select page, action, source, campaign, content, first_day, after_day,
      month_start, 'week'::text as precision, amount / 10 * 10 as hits
    from weeks where after_day <= today and amount >= 10
    union all
    select page, action, source, campaign, content, month_start,
      (month_start + interval '1 month')::date, month_start, 'month', sum(amount)::integer / 10 * 10
    from weeks where month_start + interval '1 month' <= today and amount < 10
    group by 1, 2, 3, 4, 5, 6
    having sum(amount) >= 10
  )
  select coalesce(jsonb_agg(to_jsonb(published)), '[]'::jsonb) into rows
  from published where after_day > today - 100;

  return jsonb_build_object('day', today, 'rows', rows, 'collecting', (
    select mode = case when p_synthetic then 'test' else 'live' end from leveil_private.settings where singleton
  ));
end
$$;

create function public.leveil_collect(
  p_synthetic boolean, p_bucket text, p_policy text, p_audience boolean,
  p_page text, p_action text, p_source text, p_campaign text, p_content text
) returns text
language sql security invoker set search_path = ''
return leveil_private.collect(p_synthetic, p_bucket, p_policy, p_audience, p_page, p_action, p_source, p_campaign, p_content);

create function public.leveil_admin(p_user uuid, p_session uuid, p_require_aal2 boolean)
returns boolean language sql stable security invoker set search_path = ''
return leveil_private.is_admin(p_user, p_session, p_require_aal2);

create function public.leveil_report(p_user uuid, p_session uuid, p_synthetic boolean, p_stream text)
returns jsonb language sql stable security invoker set search_path = ''
return leveil_private.report(p_user, p_session, p_synthetic, p_stream);

revoke execute on all functions in schema leveil_private from public, anon, authenticated, service_role;
revoke execute on function public.leveil_collect(boolean, text, text, boolean, text, text, text, text, text),
  public.leveil_admin(uuid, uuid, boolean), public.leveil_report(uuid, uuid, boolean, text)
  from public, anon, authenticated, service_role;
grant execute on function public.leveil_collect(boolean, text, text, boolean, text, text, text, text, text),
  public.leveil_admin(uuid, uuid, boolean), public.leveil_report(uuid, uuid, boolean, text),
  leveil_private.collect(boolean, text, text, boolean, text, text, text, text, text),
  leveil_private.is_admin(uuid, uuid, boolean), leveil_private.report(uuid, uuid, boolean, text) to service_role;

create extension if not exists pg_cron;
select cron.schedule('leveil-analytics-purge-rate', '*/10 * * * *', $job$
  delete from leveil_private.rate_buckets where expires <= statement_timestamp();
$job$);
select cron.schedule('leveil-analytics-purge-counts', '17 3 * * *', $job$
  delete from leveil_private.cells where day < (statement_timestamp() at time zone 'Europe/Paris')::date - 210;
  delete from leveil_private.budget where day < (statement_timestamp() at time zone 'Europe/Paris')::date - 210;
$job$);
