// Vérifie la migration du formulaire du guide sur une base PostgreSQL EN MÉMOIRE
// (module facultatif `@electric-sql/pglite`, non listé dans package.json).
// Ne se connecte à aucun projet hébergé : aucune donnée de production n'est lue.
// Usage : LEVEIL_ANALYTICS_POSTGRES_MODULE=/chemin/vers/pglite/dist/index.js node --test scripts/test-leveil-analytics-postgres-guide.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

const { PGlite } = await import(process.env.LEVEIL_ANALYTICS_POSTGRES_MODULE ?? '@electric-sql/pglite')
const read = name => readFile('supabase/migrations/' + name, 'utf8')

async function database() {
  const pg = new PGlite()
  await pg.exec("create role anon; create role authenticated; create role service_role; create schema auth; create table auth.users(id uuid primary key); create table auth.sessions(id uuid primary key, user_id uuid, not_after timestamptz, aal text, factor_id uuid); create table auth.mfa_factors(id uuid primary key, user_id uuid, factor_type text, status text);")
  await pg.exec((await read('20261208061818_leveil_analytics.sql')).split('create extension if not exists pg_cron;')[0])
  await pg.exec(await read('20261210100850_leveil_analytics_campaign_reports.sql'))
  await pg.exec(await read('20261214053711_leveil_analytics_campagne_bigfive.sql'))
  await pg.exec("update leveil_private.settings set mode = 'test'")
  return pg
}

const constraints = async pg => (await pg.query(
  "select conname from pg_constraint where conrelid = 'leveil_private.cells'::regclass and contype = 'c' order by 1",
)).rows.map(row => row.conname)

const collect = async (pg, page, action, source = '', campaign = '', bucket = 'a') => (await pg.query(
  "select public.leveil_collect(true, $1, 'analytics-1', true, $2, $3, $4, $5, '') as result",
  [bucket.repeat(64), page, action, source, campaign],
)).rows[0].result

test('Avant la migration : noms des contraintes attendus et formulaire refusé', async () => {
  const pg = await database()
  // Noms attribués par PostgreSQL, que la migration suppose. À revérifier en production.
  assert.deepEqual(await constraints(pg), ['cells_attribution_check', 'cells_check', 'cells_hits_check', 'cells_page_check', 'cells_stream_check'])
  assert.equal(await collect(pg, 'guide', 'exposure'), 'invalid')
  assert.equal(await collect(pg, 'home', 'view'), 'accepted')
  await pg.close()
})

test('Après la migration : formulaire accepté, vues et actions croisées refusées, lignes existantes conservées', async () => {
  const pg = await database()
  await pg.exec("insert into leveil_private.cells values (true, '2026-12-01', 'bfas40', 'marketing', 'start', 'facebook', 'bigfive', 'mbti', 3), (true, '2026-12-01', 'home', 'audience', 'view', '', '', '', 7)")
  await pg.exec(await read('20261220090000_leveil_analytics_formulaire_guide.sql'))
  assert.deepEqual(await constraints(pg), ['cells_action_check', 'cells_attribution_check', 'cells_hits_check', 'cells_page_check', 'cells_stream_check'])
  assert.equal((await pg.query('select count(*)::int as n from leveil_private.cells')).rows[0].n, 2)

  let bucket = 0
  // Une empreinte hexadécimale différente par appel, pour rester sous la limite de débit.
  const next = () => '0123456789abcdef'[bucket++ % 16]
  assert.equal(await collect(pg, 'guide', 'exposure', '', '', next()), 'accepted')
  assert.equal(await collect(pg, 'guide', 'request', 'tiktok', 'deuxieme-regard', next()), 'accepted')
  assert.equal(await collect(pg, 'guide', 'request', 'instagram', '', next()), 'accepted')
  for (const [page, action] of [['guide', 'view'], ['guide', 'start'], ['home', 'exposure'], ['bfas40', 'request'], ['inconnue', 'view']]) {
    assert.equal(await collect(pg, page, action, '', '', next()), 'invalid', page + ' ' + action)
  }
  assert.equal(await collect(pg, 'guide', 'request', 'google', 'deuxieme-regard', next()), 'invalid')
  // Les campagnes précédentes restent acceptées.
  assert.equal(await collect(pg, 'bfas40', 'start', 'tiktok', 'bigfive', next()), 'accepted')
  assert.equal(await collect(pg, 'bfas40', 'view', 'instagram', 'capsules-neuro', next()), 'accepted')

  const rows = (await pg.query("select stream, action, source, campaign, hits from leveil_private.cells where page = 'guide' order by 1, 2, 3")).rows
  assert.deepEqual(rows, [
    { stream: 'audience', action: 'exposure', source: '', campaign: '', hits: 1 },
    { stream: 'audience', action: 'request', source: '', campaign: '', hits: 2 },
    { stream: 'marketing', action: 'request', source: 'instagram', campaign: '', hits: 1 },
    { stream: 'marketing', action: 'request', source: 'tiktok', campaign: 'deuxieme-regard', hits: 1 },
  ])
  await pg.close()
})
