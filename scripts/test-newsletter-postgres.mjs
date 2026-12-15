import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

// Teste la migration du limiteur de la newsletter dans une base PostgreSQL en
// mémoire (PGlite). Aucune connexion à un projet hébergé.
// Dépendance de test facultative, comme scripts/test-leveil-analytics-postgres.mjs.
const { PGlite } = await import(process.env.LEVEIL_ANALYTICS_POSTGRES_MODULE ?? '@electric-sql/pglite')
const pg = new PGlite()
const migration = await readFile('supabase/migrations/20261215162644_newsletter_limite_debit.sql', 'utf8')
await pg.exec('create role anon; create role authenticated; create role service_role;')
// Comme sur Supabase : tout nouvel objet de « public » est ouvert par défaut à
// anon, authenticated et service_role. La migration doit révoquer ces droits.
await pg.exec(`alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
  alter default privileges grant execute on functions to public;`)
await pg.exec(migration.split('create extension if not exists pg_cron;')[0])

const h = c => c.repeat(64)
const essai = async (reseau, adresse) =>
  (await pg.query('select public.newsletter_check_attempt($1, $2) as r', [reseau, adresse])).rows[0].r

test('Entrées invalides refusées : seules des empreintes hexadécimales de 64 caractères sont acceptées', async () => {
  for (const [r, a] of [[null, h('a')], [h('a'), null], ['203.0.113.7', h('b')], [h('a'), 'lecteur@example.org'],
    [h('a').slice(1), h('b')], [h('a'), h('a')]]) assert.equal(await essai(r, a), 'invalid')
  assert.equal((await pg.query('select count(*)::int as n from newsletter_private.buckets')).rows[0].n, 0)
})

test('Par réseau : 5 essais par heure, puis refus sans comptage', async () => {
  for (let i = 0; i < 5; i++) assert.equal(await essai(h('1'), (i + 10).toString(16).padStart(64, '0')), 'ok')
  assert.equal(await essai(h('1'), h('f')), 'network')
  const n = (await pg.query("select attempts from newsletter_private.buckets where kind = 'network' and bucket = $1", [h('1')])).rows[0].attempts
  assert.equal(n, 5)
})

test('Par adresse : 2 essais par jour, même depuis des réseaux différents', async () => {
  assert.equal(await essai(h('2'), h('c')), 'ok')
  assert.equal(await essai(h('3'), h('c')), 'ok')
  assert.equal(await essai(h('4'), h('c')), 'recipient')
  const expire = (await pg.query("select expires from newsletter_private.buckets where kind = 'recipient' and bucket = $1", [h('c')])).rows[0].expires
  const minuitParis = (await pg.query("select (((statement_timestamp() at time zone 'Europe/Paris')::date + 1)::timestamp at time zone 'Europe/Paris') as m")).rows[0].m
  assert.equal(expire.getTime(), minuitParis.getTime())
})

test('Pour tout le site : plafond quotidien, puis coupure d\'urgence', async () => {
  const deja = (await pg.query('select coalesce(sum(attempts), 0)::int as n from newsletter_private.daily')).rows[0].n
  await pg.query('update newsletter_private.settings set per_day = $1', [deja + 1])
  assert.equal(await essai(h('5'), h('d')), 'ok')
  assert.equal(await essai(h('6'), h('e')), 'day')
  await pg.exec("update newsletter_private.settings set per_day = 50, mode = 'off'")
  assert.equal(await essai(h('7'), h('8')), 'off')
  await pg.exec("update newsletter_private.settings set mode = 'on'")
  assert.equal(await essai(h('7'), h('8')), 'ok')
})

test('Aucun droit pour anon et authenticated ; tables illisibles même pour le rôle serveur', async () => {
  for (const role of ['anon', 'authenticated'])
    assert.equal((await pg.query("select has_function_privilege($1, 'public.newsletter_check_attempt(text,text)', 'execute') as e", [role])).rows[0].e, false)
  assert.equal((await pg.query("select has_function_privilege('service_role', 'public.newsletter_check_attempt(text,text)', 'execute') as e")).rows[0].e, true)
  for (const t of ['settings', 'buckets', 'daily'])
    for (const p of ['select', 'insert', 'update', 'delete'])
      assert.equal((await pg.query('select has_table_privilege($1, $2, $3) as e', ['service_role', 'newsletter_private.' + t, p])).rows[0].e, false, t + ' ' + p)
})

test('Aucune colonne pour une IP, une adresse, un prénom ou un identifiant', async () => {
  const cols = (await pg.query("select table_name || '.' || column_name as c from information_schema.columns where table_schema = 'newsletter_private'")).rows.map(r => r.c)
  assert.deepEqual(cols.sort(), ['buckets.attempts', 'buckets.bucket', 'buckets.expires', 'buckets.kind', 'daily.attempts', 'daily.day',
    'settings.mode', 'settings.per_day', 'settings.per_network', 'settings.per_recipient', 'settings.singleton'])
})

test('Purge : empreintes expirées supprimées, compteurs quotidiens gardés 30 jours', async () => {
  await pg.exec(`
    insert into newsletter_private.buckets values ('recipient', '${h('9')}', statement_timestamp() - interval '1 minute', 1);
    insert into newsletter_private.daily values ((statement_timestamp() at time zone 'Europe/Paris')::date - 31, 3),
                                                ((statement_timestamp() at time zone 'Europe/Paris')::date - 30, 2);`)
  const job = migration.match(/\$job\$([\s\S]*?)\$job\$/)[1]
  await pg.exec(job)
  assert.equal((await pg.query('select count(*)::int as n from newsletter_private.buckets where expires <= statement_timestamp()')).rows[0].n, 0)
  assert.equal((await pg.query('select count(*)::int as n from newsletter_private.buckets')).rows[0].n > 0, true)
  const jours = (await pg.query("select (statement_timestamp() at time zone 'Europe/Paris')::date - day as age from newsletter_private.daily order by day")).rows.map(r => r.age)
  assert.deepEqual(jours.filter(a => a > 0), [30])
})
