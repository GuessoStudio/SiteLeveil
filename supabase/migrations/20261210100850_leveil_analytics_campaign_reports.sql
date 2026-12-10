-- Leave the previous report RPC available for the currently deployed application and rollback.
create function leveil_private.campaign_report(
  p_user uuid, p_session uuid, p_synthetic boolean, p_stream text, p_period text
) returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  today date := (statement_timestamp() at time zone 'Europe/Paris')::date;
  start_day date;
  end_day date := today;
  rows jsonb;
  exact_totals jsonb;
begin
  if not leveil_private.is_admin(p_user, p_session, true)
    or p_synthetic is null or p_stream is null or p_stream not in ('audience', 'marketing')
    or p_period is null or p_period not in ('today', 'week', '7', '28', '90') then
    return null;
  end if;

  case p_period
    when 'today' then start_day := today;
    when 'week' then start_day := date_trunc('week', today::timestamp)::date;
    else
      start_day := today - p_period::integer;
      end_day := today - 1;
  end case;

  select coalesce(jsonb_object_agg(action, amount), '{}'::jsonb) into exact_totals
  from (
    select action, sum(hits) as amount from leveil_private.cells
    where synthetic = p_synthetic and stream = p_stream and day between start_day and end_day
    group by action
  ) as totals;

  -- The open day has only site-wide totals. Acquisition blocks close on Wed,
  -- Fri and Mon. Audience blocks close on Thu and Mon. Both stop at month-end.
  with days as (
    select day, page, action, source, campaign, content, hits,
      date_trunc('month', day::timestamp)::date as month_start,
      date_trunc('week', day::timestamp)::date as monday,
      extract(isodow from day)::int - 1 as weekday
    from leveil_private.cells
    where synthetic = p_synthetic and stream = p_stream and p_period <> 'today'
      and day >= date_trunc('month', start_day::timestamp)::date and day < today
  ), block_starts as (
    select *, case
      when p_stream = 'marketing' then least(weekday / 2 * 2, 4)
      when weekday >= 3 then 3
      else 0
    end as block_start
    from days
  ), bounded as (
    select *,
      greatest(month_start, monday + block_start) as first_day,
      least((month_start + interval '1 month')::date, monday + case
        when p_stream = 'marketing' and block_start < 4 then block_start + 2
        when block_start = 0 then 3
        else 7
      end) as after_day
    from block_starts
  ), blocks as (
    select page, action, source, campaign, content, month_start, first_day, after_day,
      sum(hits)::integer as amount, min(day) as first_hit, max(day) as last_hit,
      sum(hits) >= 10 and min(day) < max(day) as detail_allowed
    from bounded
    where after_day <= today
    group by 1, 2, 3, 4, 5, 6, 7, 8
  ), broad_blocks as (
    -- Strip page and content from low acquisition volumes before grouping.
    select case when p_stream = 'audience' then page end as page, action, source, campaign,
      month_start, first_day, after_day,
      sum(amount)::integer as amount, min(first_hit) as first_hit, max(last_hit) as last_hit,
      p_stream = 'marketing' and sum(amount) >= 5 and min(first_hit) < max(last_hit) as broad_allowed
    from blocks
    where not detail_allowed
    group by 1, 2, 3, 4, 5, 6, 7
  ), released as (
    select page, action, source, campaign, content, month_start, first_day, after_day,
      'week'::text as precision, amount as covered, amount / 5 * 5 as hits
    from blocks where detail_allowed
    union all
    select page, action, source, campaign, '', month_start, first_day, after_day,
      'week', amount, amount / 5 * 5
    from broad_blocks where broad_allowed
    union all
    -- Monthly fallback uses only counts never included in the shorter reports.
    select page, action, source, campaign, '', month_start, month_start, (month_start + interval '1 month')::date,
      'month', sum(amount), sum(amount)::integer / 5 * 5
    from broad_blocks
    where not broad_allowed and month_start + interval '1 month' <= today
    group by 1, 2, 3, 4, 6
    having sum(amount) >= case when p_stream = 'marketing' then 5 else 10 end
      and min(first_hit) < max(last_hit)
  ), all_counts as (
    select 'week'::text as precision, first_day, after_day, action, sum(amount) as amount
    from blocks group by 1, 2, 3, 4
    union all
    select 'month', month_start, (month_start + interval '1 month')::date, action, sum(amount)
    from broad_blocks where not broad_allowed group by 1, 2, 3, 4
  ), ranked as (
    select released.*, all_counts.amount,
      sum(covered) over slot as covered_total, sum(hits) over slot as shown_total,
      row_number() over (slot order by hits desc, page, source, campaign, content) as rank
    from released join all_counts using (precision, first_day, after_day, action)
    window slot as (partition by precision, first_day, after_day, action)
  ), protected as (
    -- If subtraction would narrow a suppressed remainder to fewer than five
    -- events, also lower one visible value by five, before applying any filter.
    select page, action, source, campaign, content, month_start, first_day, after_day, precision,
      hits - case when rank = 1 and amount > covered_total and amount - shown_total < 5
        then 5 else 0 end as hits
    from ranked
  )
  select coalesce(jsonb_agg(to_jsonb(protected)), '[]'::jsonb) into rows
  from protected where hits > 0 and first_day >= start_day and after_day <= end_day + 1;

  return jsonb_build_object('start', start_day, 'end', end_day, 'global', exact_totals, 'rows', rows, 'collecting', (
    select mode = case when p_synthetic then 'test' else 'live' end from leveil_private.settings where singleton
  ));
end
$$;

create function public.leveil_campaign_report(
  p_user uuid, p_session uuid, p_synthetic boolean, p_stream text, p_period text
) returns jsonb language sql stable security invoker set search_path = ''
return leveil_private.campaign_report(p_user, p_session, p_synthetic, p_stream, p_period);

revoke execute on function leveil_private.campaign_report(uuid, uuid, boolean, text, text),
  public.leveil_campaign_report(uuid, uuid, boolean, text, text) from public, anon, authenticated, service_role;
grant execute on function leveil_private.campaign_report(uuid, uuid, boolean, text, text),
  public.leveil_campaign_report(uuid, uuid, boolean, text, text) to service_role;
