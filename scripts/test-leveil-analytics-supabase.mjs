import assert from 'node:assert/strict'
import { createHmac, randomBytes } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'

const env = process.env
const project = env.LEVEIL_RECIPE_PROJECT
assert.ok(project && project !== 'drqhamkcqazqxeaflmsv', 'Indiquer un projet Supabase de recette distinct de la production.')
const url = 'https://' + project + '.supabase.co'
const origin = 'https://leveil-recette.invalid'
const key = env.LEVEIL_RECIPE_PUBLISHABLE
const serverKey = env.LEVEIL_RECIPE_SERVER
assert.ok(key && serverKey && env.LEVEIL_RECIPE_CLI && env.LEVEIL_RECIPE_WORKDIR)
assert.equal(readFileSync(join(env.LEVEIL_RECIPE_WORKDIR, 'supabase', '.temp', 'project-ref'), 'utf8').trim(), project,
  'Le projet lié à la CLI doit correspondre au projet de recette.')
const sql = query => {
  const cmd = spawnSync(env.LEVEIL_RECIPE_CLI, ['db', 'query', '--linked', '--workdir', env.LEVEIL_RECIPE_WORKDIR, '-o', 'json', query], {
    encoding: 'utf8', windowsHide: true, timeout: 35000,
  })
  if (cmd.status !== 0) throw new Error('Échec de la requête SQL de recette dédiée')
  return JSON.parse(cmd.stdout).rows
}

const editor = await createServer({ configFile: false, optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false } })
const { createAnalyticsGateway } = await editor.ssrLoadModule('/server/analytics-gateway.ts')
const { API, POLICY_VERSION } = await editor.ssrLoadModule('/src/lib/siteAnalytics/model.ts')

const gateway = createAnalyticsGateway({
  origin, url, publishableKey: key, serverKey, proofKey: randomBytes(32).toString('hex'),
  rateKey: randomBytes(32).toString('hex'), admin: true, collect: true, synthetic: true,
})

const upstream = async (path, method, data, { token, admin } = {}) => {
  const headers = { apikey: admin ? serverKey : key }
  if (token || (admin && !serverKey.startsWith('sb_secret_'))) headers.Authorization = 'Bearer ' + (token ?? serverKey)
  if (data !== undefined) headers['Content-Type'] = 'application/json'
  const response = await fetch(url + path, { method, headers, body: data === undefined ? undefined : JSON.stringify(data), signal: AbortSignal.timeout(8000) })
  return response
}
async function auth(path, data, config, method = 'POST') {
  const response = await upstream('/auth/v1' + path, method, data, config)
  if (!response.ok) throw new Error('Supabase Auth ' + method + ' ' + path.replace(/\/[0-9a-f-]{36}/g, '/[id]') + ' → ' + response.status)
  return response.status === 204 ? undefined : await response.json()
}
const call = (path, { body, cookie, host = origin, ip = '192.0.2.1' } = {}) => {
  const headers = { 'Sec-Fetch-Site': 'same-origin' }
  if (cookie) headers.Cookie = cookie
  if (body !== undefined) {
    headers.Origin = host
    headers['Content-Type'] = 'application/json'
  }
  return gateway(new Request(origin + API + path, { method: body === undefined ? 'GET' : 'POST', headers, body: body === undefined ? undefined : JSON.stringify(body) }), ip)
}
const headersCookie = response => response.headers.getSetCookie().map(line => line.split(';')[0])
const pref = (audience, marketing) => ({ audience, marketing, version: POLICY_VERSION, chosenAt: Math.floor(Date.now() / 60000) * 60000 })
const event = { page: 'bfas40', action: 'view', policy: POLICY_VERSION, audience: true, marketing: { source: 'youtube', campaign: 'big-five-lancement', content: 'short-big-five' } }

function totp(secret) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let buffer = 0
  let bits = 0
  const secretBytes = []
  for (const letter of secret.replace(/=+$/, '').toUpperCase()) {
    buffer = (buffer << 5) | alphabet.indexOf(letter)
    bits += 5
    if (bits >= 8) { bits -= 8; secretBytes.push((buffer >> bits) & 255) }
  }
  const moving = Buffer.alloc(8)
  moving.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)))
  const digest = createHmac('sha1', Buffer.from(secretBytes)).update(moving).digest()
  return String((digest.readUInt32BE(digest.at(-1) & 15) & 0x7fffffff) % 1000000).padStart(6, '0')
}

const accounts = []
let configured = false
try {
  assert.deepEqual(sql("select mode,(select count(*)::int from leveil_private.cells) as cells,(select count(*)::int from auth.users) as users from leveil_private.settings"),
    [{ mode: 'off', cells: 0, users: 0 }])
  const registration = await upstream('/auth/v1/signup', 'POST', {
    email: 'leveil-registration-check@example.invalid', password: 'Z9!' + randomBytes(24).toString('hex'),
  })
  assert.ok(!registration.ok && (await registration.json()).error_code === 'signup_disabled', 'inscription publique désactivée')

  const publicChecks = await Promise.all([
    upstream('/rest/v1/cells?limit=1', 'GET'),
    upstream('/rest/v1/rpc/leveil_collect', 'POST', { p_synthetic: true, p_bucket: '0'.repeat(64), p_policy: POLICY_VERSION, p_audience: true, p_page: 'home', p_action: 'view', p_source: '', p_campaign: '', p_content: '' }),
    upstream('/rest/v1/rpc/leveil_campaign_report', 'POST', { p_user: null, p_session: null, p_synthetic: true, p_stream: 'marketing', p_period: 'week' }),
  ])
  assert.ok(publicChecks.every(response => [401, 403, 404].includes(response.status)))
  process.stdout.write('API directe anonyme : table, collecte, rapport refusés.\n')

  const password = 'Z9!' + randomBytes(24).toString('hex')
  const adminEmail = 'leveil-admin-' + randomBytes(6).toString('hex') + '@example.invalid'
  const guestEmail = 'leveil-guest-' + randomBytes(6).toString('hex') + '@example.invalid'
  for (const email of [adminEmail, guestEmail]) {
    const user = await auth('/admin/users', { email, password, email_confirm: true }, { admin: true })
    assert.match(user.id, /^[\da-f-]{36}$/)
    accounts.push(user.id)
  }
  sql("insert into leveil_private.admins values ('" + accounts[0] + "'); update leveil_private.settings set mode='test', daily_limit=60, monthly_limit=65")
  configured = true

  assert.equal((await call('/report')).status, 401)
  assert.equal((await call('/export')).status, 401)
  assert.equal((await call('/login', { body: { email: guestEmail, password } })).status, 401)
  assert.equal((await call('/login', { body: { email: adminEmail, password: 'MauvaisMotDePasseFictif01!' } })).status, 401)
  const initialAuth = await auth('/token?grant_type=password', { email: adminEmail, password })
  const factor = await auth('/factors', { factor_type: 'totp', friendly_name: 'Recette temporaire' }, { token: initialAuth.access_token })
  const enrollment = await auth('/factors/' + factor.id + '/challenge', {}, { token: initialAuth.access_token })
  await auth('/factors/' + factor.id + '/verify', { challenge_id: enrollment.id, code: totp(factor.totp.secret) }, { token: initialAuth.access_token })

  const login = await call('/login', { body: { email: adminEmail, password } })
  assert.equal(login.status, 204, 'mot de passe du compte autorisé')
  const pending = headersCookie(login)[0]
  assert.ok(/Secure; HttpOnly; SameSite=Strict/.test(login.headers.get('set-cookie')), 'attributs de sécurité du cookie')
  const aal1 = pending.replace('mfa=', 'admin=')
  assert.equal((await call('/report', { cookie: aal1 })).status, 401)
  assert.equal((await call('/export', { cookie: aal1 })).status, 401)
  assert.equal((await call('/mfa', { cookie: pending, body: { code: totp(factor.totp.secret) === '000000' ? '000001' : '000000' } })).status, 401)
  const verified = await call('/mfa', { cookie: pending, body: { code: totp(factor.totp.secret) } })
  assert.equal(verified.status, 204, 'MFA TOTP valide')
  const adminCookie = headersCookie(verified).find(value => value.startsWith('__Secure-leveil_admin='))
  assert.ok(adminCookie)
  const token = adminCookie.slice(adminCookie.indexOf('=') + 1)
  const direct = await upstream('/rest/v1/rpc/leveil_campaign_report', 'POST', { p_user: accounts[0], p_session: null, p_synthetic: true, p_stream: 'marketing', p_period: 'week' }, { token })
  assert.ok([401, 403, 404].includes(direct.status))
  process.stdout.write('Auth réelle : utilisateur non autorisé, mot de passe erroné, AAL1, OTP erroné et API directe AAL2 refusés. TOTP valide accepté.\n')

  assert.equal((await call('/collect', { body: event })).status, 403)
  const refuse = await call('/consent', { body: pref(false, false) })
  assert.equal(refuse.status, 204)
  assert.match(refuse.headers.get('set-cookie'), /Max-Age=0/)
  assert.equal((await call('/collect', { body: event, cookie: headersCookie(refuse)[0] })).status, 403)
  assert.equal((await call('/consent', { body: pref(true, true), host: 'https://ailleurs.invalid' })).status, 403)
  const grant = await call('/consent', { body: pref(true, true) })
  assert.equal(grant.status, 204)
  const proof = headersCookie(grant)[0]
  assert.equal((await call('/collect', { cookie: proof, body: { ...event, answers: [1], scores: [50] } })).status, 400)
  const withdrawn = await call('/consent', { cookie: proof, body: pref(false, false) })
  assert.equal((await call('/collect', { cookie: headersCookie(withdrawn)[0], body: event })).status, 403)
  assert.deepEqual(sql('select count(*)::int as count from leveil_private.budget'), [{ count: 0 }])
  const audienceOnly = headersCookie(await call('/consent', { body: pref(true, false) }))[0]
  assert.equal((await call('/collect', { cookie: audienceOnly, body: event })).status, 400)
  const marketOnly = headersCookie(await call('/consent', { body: pref(false, true) }))[0]
  assert.equal((await call('/collect', { cookie: marketOnly, body: event })).status, 400)

  for (let group = 0; group < 3; group++) {
    const responses = await Promise.all(Array.from({ length: 20 }, () => call('/collect', { cookie: proof, body: event, ip: '192.0.2.' + (10 + group) })))
    assert.equal(responses.filter(response => response.status === 204).length, 20)
  }
  const dailyLimit = await call('/collect', { cookie: proof, body: event, ip: '192.0.2.30' })
  assert.equal(dailyLimit.status, 429)
  assert.equal(dailyLimit.headers.get('retry-after'), '3600')
  assert.deepEqual(sql("select stream,hits from leveil_private.cells order by stream"), [{ stream: 'audience', hits: 60 }, { stream: 'marketing', hits: 60 }])
  sql('update leveil_private.settings set daily_limit=90')
  const limited = await Promise.all(Array.from({ length: 6 }, () => call('/collect', { cookie: proof, body: event, ip: '192.0.2.10' })))
  assert.equal(limited.filter(response => response.status === 204).length, 4)
  assert.equal(limited.filter(response => response.status === 429).length, 2)
  assert.equal((await call('/collect', { cookie: proof, body: { ...event, audience: false, marketing: { source: 'unknown' } }, ip: '192.0.2.31' })).status, 400)
  assert.equal((await call('/collect', { cookie: marketOnly, body: { ...event, audience: false, marketing: { source: 'unknown' } }, ip: '192.0.2.31' })).status, 204)
  assert.equal((await call('/collect', { cookie: proof, body: event, ip: '192.0.2.32' })).status, 429)
  assert.deepEqual(sql('select accepted from leveil_private.budget'), [{ accepted: 65 }])
  assert.deepEqual(sql('select count(*)::int as count from leveil_private.cells where not synthetic'), [{ count: 0 }])
  process.stdout.write('Consentements distincts, retrait, payload hors contrat, 60 requêtes concurrentes et 65 écritures max. Quotas journalier, mensuel et IP vérifiés.\n')

  sql("with m as (select date_trunc('week', date_trunc('month', current_date) - interval '2 months' + interval '6 days')::date as first) insert into leveil_private.cells select true, first+d, 'bfas40', 'marketing', action, source, campaign, content, hits from m cross join (values (0,'view','instagram','big-five-lancement','reel-big-five',3),(1,'view','instagram','big-five-lancement','reel-big-five',3),(0,'view','facebook','big-five-lancement','post-big-five',1),(0,'view','youtube','big-five-lancement','short-big-five',14),(1,'view','youtube','big-five-lancement','short-big-five',15),(0,'start','youtube','big-five-lancement','short-big-five',6),(1,'start','youtube','big-five-lancement','short-big-five',6),(0,'finish','youtube','big-five-lancement','short-big-five',3)) as sample(d,action,source,campaign,content,hits)")
  const report = async (query) => {
    const response = await call('/report?days=90&stream=marketing&' + query, { cookie: adminCookie })
    assert.equal(response.status, 200)
    assert.match(response.headers.get('cache-control'), /no-store/)
    return response.json()
  }
  const daily = await report('grain=day')
  const weekly = await report('grain=week')
  const monthly = await report('grain=month')
  assert.deepEqual(daily, weekly)
  assert.deepEqual(weekly.totals, monthly.totals)
  assert.equal(weekly.totals.view, 36)
  assert.equal(weekly.totals.finish, 3)
  assert.equal((await report('grain=week&source=instagram')).totals.view, 5)
  assert.equal((await report('grain=week&source=facebook')).totals.view, 0)
  assert.equal((await report('grain=month&source=youtube')).totals.view, 25)
  assert.equal((await report('grain=week&campaign=big-five-lancement&content=post-big-five')).totals.view, 0)
  assert.equal(weekly.coverage.known, 30)
  assert.equal(weekly.completion.starts, 0)
  const csv = await call('/export?days=90&stream=marketing&grain=week', { cookie: adminCookie })
  assert.equal(csv.status, 200)
  assert.match(csv.headers.get('content-type'), /text\/csv/)
  assert.doesNotMatch(await csv.text(), /Facebook|post-big-five/)
  assert.equal((await call('/logout', { body: null, cookie: adminCookie })).status, 204)
  assert.equal((await call('/report', { cookie: adminCookie })).status, 401)
  process.stdout.write('Projection stable, regroupement mensuel de cellules faibles, filtres et CSV cohérents. Session AAL2 révoquée à la déconnexion.\n')
} finally {
  try {
    if (configured || accounts.length) {
      sql("begin; update leveil_private.settings set mode='off', daily_limit=300, monthly_limit=6000; delete from leveil_private.cells where synthetic; delete from leveil_private.budget where synthetic; delete from leveil_private.rate_buckets; commit")
    }
  } finally {
    try {
      for (const user of accounts) await auth('/admin/users/' + user, undefined, { admin: true }, 'DELETE')
    } finally { await editor.close() }
  }
}
