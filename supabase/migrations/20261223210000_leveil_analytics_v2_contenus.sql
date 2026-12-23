-- L'Éveil Analytics V2 : mesure d'audience anonyme des contenus.
-- NE PAS APPLIQUER sans autorisation écrite et sauvegarde (docs/exploitation.md §5).
--
-- Conçue à partir de l'outil d'auto-évaluation de la CNIL (juillet 2025), sans
-- valeur de certification. Trois mesures seulement : pages vues, défilement et
-- temps de lecture, téléchargements de fiches. Aucune donnée sur la personne :
-- ni IP, ni navigateur, ni identifiant, ni référent, ni campagne, ni e-mail.
-- Les mesures d'exemption incertaine (étapes du Big Five, campagnes, clics vers
-- le guide ou les réseaux) n'ont PAS leur place ici : elles exigent un accord.
--
-- Additive : la V1 (cells, budget, rate_buckets et leurs fonctions) est intacte.
-- Seules trois colonnes sont ajoutées à settings. Interrupteur sur 'off'.
-- Retour arrière : supabase/retour-arriere/leveil_analytics_v2_contenus.sql.

alter table leveil_private.settings
  add column content_mode text not null default 'off'
    check (content_mode in ('off', 'test', 'live')),
  add column content_daily_limit integer not null default 1000
    check (content_daily_limit between 1 and 5000),
  add column content_monthly_limit integer not null default 15000
    check (content_monthly_limit between 1 and 60000);

-- Compteurs par MOIS et par page. Aucun jour par page n'est stocké. La liste des
-- pages publiées est contrôlée par la passerelle : un nouvel article n'exige pas
-- de migration. Sur les outils (dont le Big Five), seule la vue est admise.
create table leveil_private.content_monthly (
  synthetic boolean not null,
  month date not null check (extract(day from month) = 1),
  path text not null
    check (length(path) <= 120 and path ~ '^/([a-z0-9]+(-[a-z0-9]+)*/)*$'),
  metric text not null,
  detail text not null default '',
  hits integer not null check (hits > 0),
  primary key (synthetic, month, path, metric, detail),
  check (
    (metric = 'view' and detail = '')
    or (
      path not in ('/test-personnalite-big-five/', '/calculateur-sommeil/', '/habit-tracker/', '/neuro-journal/')
      and (
        (metric = 'scroll' and detail in ('25', '50', '75', '100'))
        or (metric = 'time' and detail in ('t0', 't10', 't30', 't60', 't180', 't600'))
        or (metric = 'download' and length(detail) <= 80 and detail ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
      )
    )
  )
);

-- Vues du site entier par semaine, sans dimension de page.
create table leveil_private.content_weekly (
  synthetic boolean not null,
  week date not null check (extract(isodow from week) = 1),
  views integer not null check (views > 0),
  primary key (synthetic, week)
);

-- Compteurs de fonctionnement : quotas et limite de débit.
create table leveil_private.content_budget (
  synthetic boolean not null,
  day date not null,
  accepted integer not null check (accepted > 0),
  primary key (synthetic, day)
);
-- Seau : empreinte à clé, calculée par la passerelle, d'une fenêtre de 10 minutes
-- et de l'adresse IP TRONQUÉE. Aucune clé commune avec les compteurs.
create table leveil_private.content_rate_buckets (
  bucket text not null check (bucket ~ '^[0-9a-f]{64}$'),
  expires timestamptz not null,
  accepted integer not null check (accepted between 1 and 80),
  primary key (expires, bucket)
);

alter table leveil_private.content_monthly enable row level security;
alter table leveil_private.content_weekly enable row level security;
alter table leveil_private.content_budget enable row level security;
alter table leveil_private.content_rate_buckets enable row level security;
revoke all on leveil_private.content_monthly, leveil_private.content_weekly,
  leveil_private.content_budget, leveil_private.content_rate_buckets
  from public, anon, authenticated, service_role;

-- Collecte : 1 à 8 événements par envoi, {"m":"view"} ou {"m":"scroll","d":"75"}.
create function leveil_private.collect_content(
  p_synthetic boolean, p_bucket text, p_policy text, p_path text, p_events jsonb
) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  configured leveil_private.settings%rowtype;
  seen_at timestamptz := statement_timestamp();
  today date := (seen_at at time zone 'Europe/Paris')::date;
  month_start date := date_trunc('month', today::timestamp)::date;
  week_start date := date_trunc('week', today::timestamp)::date;
  expires_at timestamptz := date_bin('10 minutes', seen_at, '2000-01-01 UTC'::timestamptz) + interval '10 minutes';
  n integer;
  new_views integer;
  today_count integer;
  month_count integer;
begin
  if p_synthetic is null or p_bucket is null or p_bucket !~ '^[0-9a-f]{64}$'
    or p_policy is distinct from 'content-1' or p_path is null
    or jsonb_typeof(p_events) is distinct from 'array' then
    return 'invalid';
  end if;
  n := jsonb_array_length(p_events);
  if n not between 1 and 8 then return 'invalid'; end if;
  if exists (select 1 from jsonb_array_elements(p_events) as e where jsonb_typeof(e) <> 'object') then
    return 'invalid';
  end if;
  if exists (select 1 from jsonb_array_elements(p_events) as e, jsonb_object_keys(e) as k where k not in ('m', 'd')) then
    return 'invalid';
  end if;
  select count(*)::integer into new_views from jsonb_array_elements(p_events) as e where e->>'m' = 'view';
  if new_views > 1 then return 'invalid'; end if;

  select * into configured from leveil_private.settings where singleton for update;
  if configured.content_mode is distinct from (case when p_synthetic then 'test' else 'live' end) then
    return 'off';
  end if;

  select coalesce(sum(accepted) filter (where day = today), 0), coalesce(sum(accepted), 0)
    into today_count, month_count
    from leveil_private.content_budget
    where synthetic = p_synthetic and day between month_start and today;
  if today_count + n > configured.content_daily_limit
    or month_count + n > configured.content_monthly_limit then
    return 'quota';
  end if;

  insert into leveil_private.content_rate_buckets as b (bucket, expires, accepted)
    values (p_bucket, expires_at, n)
    on conflict (expires, bucket) do update set accepted = b.accepted + excluded.accepted
    where b.accepted + excluded.accepted <= 60;
  if not found then return 'limited'; end if;

  insert into leveil_private.content_monthly as c (synthetic, month, path, metric, detail, hits)
    select p_synthetic, month_start, p_path, e->>'m', coalesce(e->>'d', ''), count(*)::integer
      from jsonb_array_elements(p_events) as e
      group by e->>'m', coalesce(e->>'d', '')
    on conflict (synthetic, month, path, metric, detail)
    do update set hits = c.hits + excluded.hits;

  if new_views > 0 then
    insert into leveil_private.content_weekly as w values (p_synthetic, week_start, new_views)
      on conflict (synthetic, week) do update set views = w.views + excluded.views;
  end if;

  insert into leveil_private.content_budget as cb values (p_synthetic, today, n)
    on conflict (synthetic, day) do update set accepted = cb.accepted + excluded.accepted;
  return 'accepted';
exception when check_violation or not_null_violation or invalid_parameter_value
  or invalid_text_representation then
  return 'invalid';
end
$$;

-- Masquage « masquage-2 », appliqué dans la base : dizaine la plus proche, comme le
-- recommande la CNIL. De 0 à 9, toujours « < 10 » : zéro n'est pas distingué, pour
-- qu'aucune absence ne puisse être déduite.
-- Ces nombres sont des VUES, jamais des visiteurs : une même personne peut en produire
-- dix. Le seuil limite les recoupements ; l'anonymat repose d'abord sur l'absence
-- d'identifiant. Le détail de lecture d'une page n'est donc rendu qu'à partir de 30 vues,
-- et le total des pages peu lues n'est pas publié (il réduisait trop l'incertitude).
create function leveil_private.mask_ten(n bigint) returns jsonb
language sql immutable set search_path = ''
return case when coalesce(n, 0) < 10 then to_jsonb('< 10'::text)
            else to_jsonb((round(n / 10.0) * 10)::integer) end;

create function leveil_private.content_month(p_synthetic boolean, p_month date) returns jsonb
language sql stable security definer set search_path = ''
as $$
  with m as (
    select path, metric, detail, hits from leveil_private.content_monthly
     where synthetic = p_synthetic and month = p_month
  ), pages as (
    select path, sum(hits) as views from m where metric = 'view' group by path
  ), bins(metric, detail, rank) as (values
    ('scroll', '25', 1), ('scroll', '50', 2), ('scroll', '75', 3), ('scroll', '100', 4),
    ('time', 't0', 5), ('time', 't10', 6), ('time', 't30', 7), ('time', 't60', 8), ('time', 't180', 9), ('time', 't600', 10)
  )
  select jsonb_build_object(
    'month', p_month,
    'site', leveil_private.mask_ten((select sum(views)::bigint from pages)),
    'pages', coalesce((
      select jsonb_agg(jsonb_build_object(
        'path', s.path,
        'views', leveil_private.mask_ten(s.views::bigint),
        'engagement', case when s.views >= 30 then (
          select jsonb_agg(jsonb_build_object('metric', b.metric, 'detail', b.detail,
                   'value', leveil_private.mask_ten(d.hits::bigint)) order by b.rank)
            from bins b left join m d on d.path = s.path and d.metric = b.metric and d.detail = b.detail) end,
        'downloads', coalesce((
          select jsonb_agg(jsonb_build_object('detail', d.detail, 'value', leveil_private.mask_ten(d.hits::bigint)) order by d.detail)
            from m d where d.path = s.path and d.metric = 'download' and d.hits >= 10), '[]'::jsonb)
      ) order by s.path)
      from pages s where s.views >= 10), '[]'::jsonb)
  )
$$;

-- Rapport administrateur (double authentification exigée). MOIS TERMINÉS seulement :
-- le mois en cours n'est jamais renvoyé, car des consultations répétées permettraient
-- de dater une lecture par différence. Même règle pour les semaines.
create function leveil_private.content_report(
  p_user uuid, p_session uuid, p_synthetic boolean, p_month date, p_compare text
) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  today date := (statement_timestamp() at time zone 'Europe/Paris')::date;
  current_month date := date_trunc('month', today::timestamp)::date;
  current_week date := date_trunc('week', today::timestamp)::date;
begin
  if not leveil_private.is_admin(p_user, p_session, true) then return null; end if;
  if p_month is null or extract(day from p_month) <> 1 or p_month >= current_month
    or p_month < (current_month - interval '12 months')::date
    or p_compare is null or p_compare not in ('previous', 'year') then
    raise exception using errcode = '22023', message = 'Invalid period';
  end if;
  return jsonb_build_object(
    'rules', 'masquage-2',
    'unit', 'vues',
    'current', leveil_private.content_month(p_synthetic, p_month),
    'comparison', leveil_private.content_month(p_synthetic,
      (p_month - case when p_compare = 'previous' then interval '1 month' else interval '12 months' end)::date),
    'weekly', coalesce((
      select jsonb_agg(jsonb_build_object('week', week, 'views', leveil_private.mask_ten(views::bigint)) order by week)
        from leveil_private.content_weekly
       where synthetic = p_synthetic and week < current_week and week >= current_week - 91), '[]'::jsonb)
  );
end
$$;

-- Seules ces enveloppes sont visibles de l'API, et réservées au serveur.
create function public.leveil_collect_content(
  p_synthetic boolean, p_bucket text, p_policy text, p_path text, p_events jsonb
) returns text language sql volatile security invoker set search_path = ''
return leveil_private.collect_content(p_synthetic, p_bucket, p_policy, p_path, p_events);

create function public.leveil_content_report(
  p_user uuid, p_session uuid, p_synthetic boolean, p_month date, p_compare text
) returns jsonb language sql stable security invoker set search_path = ''
return leveil_private.content_report(p_user, p_session, p_synthetic, p_month, p_compare);

revoke execute on function
  leveil_private.collect_content(boolean, text, text, text, jsonb),
  leveil_private.mask_ten(bigint),
  leveil_private.content_month(boolean, date),
  leveil_private.content_report(uuid, uuid, boolean, date, text),
  public.leveil_collect_content(boolean, text, text, text, jsonb),
  public.leveil_content_report(uuid, uuid, boolean, date, text)
  from public, anon, authenticated, service_role;
grant execute on function
  leveil_private.collect_content(boolean, text, text, text, jsonb),
  leveil_private.content_report(uuid, uuid, boolean, date, text),
  public.leveil_collect_content(boolean, text, text, text, jsonb),
  public.leveil_content_report(uuid, uuid, boolean, date, text)
  to service_role;

-- Conservation : compteurs, mois en cours et 12 mois précédents ; quotas, 62 jours ;
-- empreintes de débit, purge toutes les 10 minutes. V1 inchangée (210 jours).
select cron.schedule('leveil-analytics-purge-content-rate', '*/10 * * * *', $job$
  delete from leveil_private.content_rate_buckets where expires <= statement_timestamp();
$job$);
select cron.schedule('leveil-analytics-purge-content', '27 3 * * *', $job$
  delete from leveil_private.content_monthly
    where month < (date_trunc('month', (statement_timestamp() at time zone 'Europe/Paris')::date::timestamp) - interval '12 months')::date;
  delete from leveil_private.content_weekly
    where week < (date_trunc('month', (statement_timestamp() at time zone 'Europe/Paris')::date::timestamp) - interval '12 months')::date;
  delete from leveil_private.content_budget
    where day < (statement_timestamp() at time zone 'Europe/Paris')::date - 62;
$job$);

-- Mise en service, après publication et contrôle :
--   update leveil_private.settings set content_mode = 'live' where singleton;
-- Coupure immédiate, sans perte ni publication :
--   update leveil_private.settings set content_mode = 'off' where singleton;
