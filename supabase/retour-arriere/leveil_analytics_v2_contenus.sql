-- Retour arrière de 20261223210000_leveil_analytics_v2_contenus.sql.
-- Ce fichier n'est PAS une migration : il n'est jamais appliqué automatiquement.
-- Dans presque tous les cas, la coupure suffit et ne supprime rien :
--   update leveil_private.settings set content_mode = 'off' where singleton;
-- N'exécuter ce qui suit qu'en cas d'abandon définitif, avec autorisation écrite :
-- les compteurs de contenus sont SUPPRIMÉS. La V1 n'est pas touchée.
begin;
select cron.unschedule('leveil-analytics-purge-content');
select cron.unschedule('leveil-analytics-purge-content-rate');
drop function public.leveil_collect_content(boolean, text, text, text, jsonb);
drop function public.leveil_content_report(uuid, uuid, boolean, date, text);
drop function leveil_private.collect_content(boolean, text, text, text, jsonb);
drop function leveil_private.content_report(uuid, uuid, boolean, date, text);
drop function leveil_private.content_month(boolean, date);
drop function leveil_private.mask_ten(bigint);
drop table leveil_private.content_monthly;
drop table leveil_private.content_weekly;
drop table leveil_private.content_budget;
drop table leveil_private.content_rate_buckets;
alter table leveil_private.settings
  drop column content_mode,
  drop column content_daily_limit,
  drop column content_monthly_limit;
commit;
