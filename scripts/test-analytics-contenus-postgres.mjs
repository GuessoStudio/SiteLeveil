// Migration V2 sur une base locale en mémoire (PGlite). Aucune connexion à un projet hébergé.
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { test } from 'node:test'
import { createServer } from 'vite'
const { PGlite } = await import(process.env.LEVEIL_ANALYTICS_POSTGRES_MODULE ?? '@electric-sql/pglite')

const name = '20261224053042_leveil_analytics_v2_contenus.sql'
const pg = new PGlite()
const one = async (sql, args) => (await pg.query(sql, args)).rows[0]
const user = '00000000-0000-0000-0000-000000000001', session = '00000000-0000-0000-0000-000000000002', weak = '00000000-0000-0000-0000-000000000005'
const factor = '00000000-0000-0000-0000-000000000003'
// pg_cron est absent de PGlite : table de tâches simulée, commandes exécutables à la demande.
await pg.exec(`create role anon; create role authenticated; create role service_role; create schema auth;
  create table auth.users(id uuid primary key); create table auth.sessions(id uuid primary key, user_id uuid, not_after timestamptz, aal text, factor_id uuid);
  create table auth.mfa_factors(id uuid primary key, user_id uuid, factor_type text, status text);
  create schema cron; create table cron.job(jobname text primary key, schedule text, command text);
  create function cron.schedule(a text, b text, c text) returns bigint language sql as 'insert into cron.job values (a, b, c); select 1::bigint';
  create function cron.unschedule(a text) returns boolean language sql as 'delete from cron.job where jobname = a; select true';
  alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;`)
const load = async file => (await readFile(file, 'utf8')).replace(/create extension if not exists pg_cron[^;]*;/g, '')
const files = (await readdir('supabase/migrations')).sort()
assert.equal(files.at(-1), name, 'La migration V2 est la dernière')
for (const file of files.slice(0, -1)) await pg.exec(await load('supabase/migrations/' + file))
await pg.exec(`insert into auth.users values ('${user}'); insert into leveil_private.admins values ('${user}');
  insert into auth.sessions values ('${session}','${user}',null,'aal2','${factor}'), ('${weak}','${user}',null,'aal1',null);
  insert into auth.mfa_factors values ('${factor}','${user}','totp','verified');
  insert into leveil_private.cells values (false, current_date, 'home', 'audience', 'view', '', '', '', 7);
  update leveil_private.settings set mode = 'live';`)

const snapshot = () => one(`select
  (select jsonb_agg(pg_get_functiondef(p.oid) order by p.oid::regprocedure::text) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('public', 'leveil_private', 'newsletter_private') and p.proname !~ 'content|mask_ten') as fonctions,
  (select jsonb_agg(table_schema || '.' || table_name || '.' || column_name || ':' || data_type order by table_schema, table_name, column_name) from information_schema.columns
    where table_schema in ('leveil_private', 'newsletter_private') and table_name !~ '^content' and column_name !~ '^content_') as colonnes,
  (select jsonb_agg(to_jsonb(c)) from leveil_private.cells c) as cells,
  (select jsonb_agg(to_jsonb(j) order by jobname) from cron.job j where jobname !~ 'content') as taches`)
const before = await snapshot()
await pg.exec(await load('supabase/migrations/' + name))

const page = '/blog/neuroplasticite-cerveau/', bigFive = '/test-personnalite-big-five/'
let serial = 0
const collect = async (events, { path = page, bucket, synthetic = false } = {}) =>
  (await one('select public.leveil_collect_content($1,$2,$3,$4,$5::jsonb) as r',
    [synthetic, bucket ?? String(++serial).padStart(64, '0'), 'content-1', path, JSON.stringify(events)])).r
const month = async offset => (await one(`select (date_trunc('month', (statement_timestamp() at time zone 'Europe/Paris')::date::timestamp) - $1::int * interval '1 month')::date::text as m`, [offset])).m
const report = async (offset, compare = 'previous', id = session) =>
  (await one('select public.leveil_content_report($1::uuid,$2::uuid,false,$3::date,$4) as r', [user, id, await month(offset), compare])).r
const mode = value => pg.query('update leveil_private.settings set content_mode = $1', [value])

test('Migration additive : V1 et newsletter identiques, collecte V2 coupée par défaut', async () => {
  assert.deepEqual(await snapshot(), before)
  assert.equal(await collect([{ m: 'view' }]), 'off')
  assert.equal((await one('select count(*)::int as n from leveil_private.content_monthly')).n, 0)
})

test('Droits : tables fermées à tous, fonctions réservées au serveur', async () => {
  const tables = (await pg.query(`select c.relname, c.relrowsecurity as rls, r.role,
      has_table_privilege(r.role, c.oid, 'select,insert,update,delete') as acces
    from pg_class c join pg_namespace n on n.oid = c.relnamespace, (values ('anon'), ('authenticated'), ('service_role')) as r(role)
    where n.nspname = 'leveil_private' and c.relkind = 'r' and c.relname like 'content%'`)).rows
  assert.equal(tables.length, 12)
  assert.ok(tables.every(t => t.rls && !t.acces))
  const functions = (await pg.query(`select p.oid::regprocedure::text as f, p.prosecdef, p.proconfig::text as path,
      has_function_privilege('anon', p.oid, 'execute') as anon, has_function_privilege('authenticated', p.oid, 'execute') as auth
    from pg_proc p where p.pronamespace::regnamespace::text in ('public', 'leveil_private') and p.proname ~ 'content|mask_ten'`)).rows
  assert.equal(functions.length, 6)
  assert.ok(functions.every(f => !f.anon && !f.auth && f.path.includes('search_path')))
  const definer = functions.filter(f => f.prosecdef).map(f => f.f.split('(')[0]).sort()
  assert.deepEqual(definer, ['leveil_private.collect_content', 'leveil_private.content_month', 'leveil_private.content_report'])
  await pg.exec('set role service_role')
  assert.equal(await collect([{ m: 'view' }]), 'off')
  await assert.rejects(pg.query('select * from leveil_private.content_monthly'), { code: '42501' })
  await pg.exec('reset role')
})

test('Contrat de collecte : mesures connues seulement, Big Five limité à la vue', async () => {
  await mode('live')
  assert.equal(await collect([{ m: 'view' }, { m: 'scroll', d: '75' }, { m: 'time', d: 't60' }]), 'accepted')
  assert.equal(await collect([{ m: 'view' }], { path: bigFive }), 'accepted')
  assert.equal(await collect([{ m: 'view' }], { synthetic: true }), 'off')
  for (const event of [{ m: 'time', d: 't60' }, { m: 'scroll', d: '100' }, { m: 'test', d: 'finish' }, { m: 'view', d: '72' }]) {
    assert.equal(await collect([event], { path: bigFive }), 'invalid', JSON.stringify(event))
  }
  for (const event of [{ m: 'entry' }, { m: 'cta', d: 'guide' }, { m: 'outbound', d: 'youtube' }, { m: 'scroll', d: '33' }, { m: 'view', ip: 'x' }, { d: 'x' }, 'view', { m: null }]) {
    assert.equal(await collect([event]), 'invalid', JSON.stringify(event))
  }
  assert.equal(await collect([]), 'invalid')
  assert.equal(await collect([{ m: 'view' }, { m: 'view' }]), 'invalid')
  assert.equal(await collect([{ m: 'view' }], { path: '/blog/?a=b' }), 'invalid')
  const columns = (await pg.query("select table_name || '.' || column_name as c from information_schema.columns where table_schema = 'leveil_private' and table_name like 'content%' order by 1")).rows.map(r => r.c)
  assert.deepEqual(columns, ['content_budget.accepted', 'content_budget.day', 'content_budget.synthetic',
    'content_monthly.detail', 'content_monthly.hits', 'content_monthly.metric', 'content_monthly.month', 'content_monthly.path', 'content_monthly.synthetic',
    'content_rate_buckets.accepted', 'content_rate_buckets.bucket', 'content_rate_buckets.expires',
    'content_weekly.synthetic', 'content_weekly.views', 'content_weekly.week'])
})

test('Débit, quotas et coupure immédiate, sans effet sur la V1', async () => {
  const bucket = 'f'.repeat(64)
  const eight = [{ m: 'view' }, ...Array(7).fill({ m: 'download', d: 'fiche' })]
  const results = []
  for (let i = 0; i < 8; i++) results.push(await collect(eight, { bucket }))
  assert.deepEqual(results, [...Array(7).fill('accepted'), 'limited'])
  await pg.exec('update leveil_private.settings set content_daily_limit = 62')
  assert.equal(await collect([{ m: 'view' }, { m: 'time', d: 't0' }, { m: 'scroll', d: '25' }]), 'quota')
  await pg.exec('update leveil_private.settings set content_daily_limit = 1000')
  const rows = (await one('select sum(hits)::int as n from leveil_private.content_monthly')).n
  await mode('off')
  assert.equal(await collect([{ m: 'view' }]), 'off')
  assert.equal((await one('select sum(hits)::int as n from leveil_private.content_monthly')).n, rows, 'La coupure ne supprime rien')
  assert.equal((await one("select public.leveil_collect(false, $1, 'analytics-1', true, 'home', 'view', '', '', '') as r", ['e'.repeat(64)])).r, 'accepted')
})

test('Rapport : double authentification et mois terminés seulement', async () => {
  assert.equal(await report(1, 'previous', weak), null)
  await assert.rejects(report(0), { code: '22023' })
  await assert.rejects(report(13), { code: '22023' })
  await assert.rejects(report(1, 'week'), { code: '22023' })
  await assert.rejects(pg.query("select public.leveil_content_report($1::uuid,$2::uuid,false,$3::date + 1,'previous')", [user, session, await month(1)]), { code: '22023' })
})

const scalars = value => value && typeof value === 'object' ? Object.values(value).flatMap(scalars) : [value]

test('Anonymat : dizaine la plus proche, faibles volumes et recoupements masqués', async () => {
  const last = await month(1)
  await pg.exec('delete from leveil_private.content_monthly; delete from leveil_private.content_weekly')
  await pg.query(`insert into leveil_private.content_monthly values
    (false, $1, '/blog/a/', 'view', '', 34), (false, $1, '/blog/a/', 'scroll', '100', 1), (false, $1, '/blog/a/', 'time', 't60', 16),
    (false, $1, '/blog/a/', 'download', 'fiche-a', 3), (false, $1, '/blog/a/', 'download', 'fiche-b', 12),
    (false, $1, '/blog/b/', 'view', '', 10), (false, $1, '/blog/c/', 'view', '', 1), (false, $1, '/blog/c/', 'time', 't600', 1)`, [last])
  const first = await report(1)
  const a = first.current.pages.find(p => p.path === '/blog/a/')
  assert.equal(first.rules, 'masquage-2')
  assert.deepEqual(first.current.pages.map(p => [p.path, p.views]), [['/blog/a/', 30], ['/blog/b/', 10]])
  assert.equal(first.current.site, 50)
  assert.equal(first.current.pages.find(p => p.path === '/blog/b/').engagement, null, 'Dix vues peuvent venir d\'une seule personne')
  assert.equal(first.unit, 'vues')
  assert.ok(!('low_audience' in first.current), 'Le total des pages peu lues n\'est pas publié')
  assert.equal(a.engagement.length, 10)
  assert.equal(a.engagement.find(e => e.detail === '100').value, '< 10')
  assert.equal(a.engagement.find(e => e.detail === '25').value, '< 10', 'Zéro n\'est pas distingué')
  assert.equal(a.engagement.find(e => e.detail === 't60').value, 20)
  assert.deepEqual(a.downloads, [{ detail: 'fiche-b', value: 10 }])
  assert.doesNotMatch(JSON.stringify(first), /blog\/c|fiche-a/)
  const values = [first.current, first.comparison].flatMap(m => [m.site, ...m.pages.flatMap(p => [p.views, ...(p.engagement ?? []).map(e => e.value), ...p.downloads.map(d => d.value)])])
  assert.ok(values.every(v => v === '< 10' || Number.isInteger(v) && v >= 10 && v % 10 === 0), scalars(values).join())

  // Une lecture de plus d'une page peu lue : aucun nombre ni nom ne la révèle.
  await pg.query("update leveil_private.content_monthly set hits = 2 where path = '/blog/c/' and metric = 'view'")
  assert.deepEqual(await report(1), first)
  // Le mois et la semaine en cours n'apparaissent nulle part.
  await mode('live')
  for (let i = 0; i < 12; i++) assert.equal(await collect([{ m: 'view' }]), 'accepted')
  assert.deepEqual(await report(1), first)
})

test('Conservation : 13 mois, 62 jours, empreintes purgées, V1 inchangée', async () => {
  const jobs = (await pg.query("select jobname, schedule, command from cron.job where jobname like '%content%' order by jobname")).rows
  assert.deepEqual(jobs.map(j => [j.jobname, j.schedule]), [['leveil-analytics-purge-content', '27 3 * * *'], ['leveil-analytics-purge-content-rate', '*/10 * * * *']])
  for (const offset of [12, 13]) await pg.query("insert into leveil_private.content_monthly values (false, $1, '/blog/vieux/', 'view', '', 11)", [await month(offset)])
  await pg.exec(`insert into leveil_private.content_weekly values (false, date_trunc('week', current_date - 430)::date, 11);
    insert into leveil_private.content_budget values (false, current_date - 70, 1);
    insert into leveil_private.content_rate_buckets values ('${'c'.repeat(64)}', now() - interval '1 minute', 1)`)
  for (const job of jobs) await pg.exec(job.command)
  assert.deepEqual((await pg.query("select month::text as m from leveil_private.content_monthly where path = '/blog/vieux/'")).rows, [{ m: await month(12) }])
  assert.equal((await one('select count(*)::int as n from leveil_private.content_weekly where week < current_date - 420')).n, 0)
  assert.equal((await one('select count(*)::int as n from leveil_private.content_budget where day < current_date - 63')).n, 0)
  assert.equal((await one('select count(*)::int as n from leveil_private.content_rate_buckets where expires <= now()')).n, 0)
})

test('Tableau de bord : la réponse réelle de la base est lue telle quelle, avec le même masquage que la simulation', async () => {
  const vite = await createServer({ configFile: false, optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false } })
  try {
    const { contentReport } = await vite.ssrLoadModule('/server/analytics-content-report.ts')
    const { mask } = await vite.ssrLoadModule('/server/analytics-local-content.ts')
    const stored = await report(1)
    const shown = contentReport(stored, '2027-03', '2027-04-08', false)
    assert.equal(shown.current.site, stored.current.site)
    assert.deepEqual(shown.current.pages, stored.current.pages)
    assert.ok(stored.current.pages.length > 0)
    // Sans mois terminé, la base renvoie quand même les semaines closes, masquées, et jamais la semaine en cours.
    await pg.exec(`delete from leveil_private.content_weekly; insert into leveil_private.content_weekly values
      (false, date_trunc('week', current_date)::date - 7, 34), (false, date_trunc('week', current_date)::date - 14, 4), (false, date_trunc('week', current_date)::date, 50)`)
    assert.deepEqual((await report(1)).weekly.map(week => week.views), ['< 10', 30])
    const rows = (await pg.query('select n, leveil_private.mask_ten(n) as m from generate_series(0, 300) as n')).rows
    for (const { n, m } of rows) assert.equal(mask(Number(n)), m, String(n))
  } finally { await vite.close() }
})

test('Retour arrière : la V1 et ses données sont exactement retrouvées', async () => {
  const v1 = await snapshot()
  await pg.exec(await readFile('supabase/retour-arriere/leveil_analytics_v2_contenus.sql', 'utf8'))
  assert.deepEqual(await snapshot(), v1)
  assert.equal((await one("select count(*)::int as n from pg_class where relname like 'content%'")).n, 0)
  assert.equal((await one("select count(*)::int as n from pg_proc where pronamespace::regnamespace::text in ('public', 'leveil_private') and proname ~ 'content|mask_ten'")).n, 0)
  assert.equal((await one("select count(*)::int as n from information_schema.columns where table_name = 'settings' and column_name like 'content%'")).n, 0)
  assert.equal((await one("select public.leveil_collect(false, $1, 'analytics-1', true, 'home', 'view', '', '', '') as r", ['d'.repeat(64)])).r, 'accepted')
})
