import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const loader = await createServer({ configFile: false, optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false } })
after(() => loader.close())
const { readAttribution } = await loader.ssrLoadModule('/src/lib/siteAnalytics/attribution.ts')
const { createLocalStore, reportCsv, seedLocalStore } = await loader.ssrLoadModule('/server/analytics-report.ts')
const { localAnalyticsPlugin, parseEvent } = await loader.ssrLoadModule('/server/analytics-local.ts')
const { SIMULATION_POLICY: POLICY_VERSION, API, periodFor, dayKey } = await loader.ssrLoadModule('/src/lib/siteAnalytics/model.ts')
const valid = { page: 'bfas40', action: 'start', policy: POLICY_VERSION, audience: true, marketing: null }
const tagged = { source: 'instagram', campaign: 'big-five-lancement', content: 'reel-big-five' }

test('Attribution limitée au catalogue, aux sources exactes et aux associations prévues', () => {
  assert.deepEqual(readAttribution('?utm_source=instagram&utm_campaign=big-five-lancement&utm_content=reel-big-five&email=fictif', ''), tagged)
  assert.deepEqual(readAttribution('?utm_source=facebook&utm_campaign=big-five-lancement&utm_content=reel-big-five', ''), { source: 'facebook', campaign: 'big-five-lancement' })
  assert.deepEqual(readAttribution('?utm_source=facebook&utm_campaign=capsules-neuro', ''), { source: 'facebook' })
  assert.deepEqual(readAttribution('', 'https://l.instagram.com/private?email=fictif'), { source: 'instagram' })
  assert.deepEqual(readAttribution('', 'https://instagram.com.example.org/test'), { source: 'unknown' })
})

test('Contrat strict, aucun champ libre ni événement sur une page tierce au questionnaire', () => {
  assert.deepEqual(parseEvent(valid, POLICY_VERSION), valid)
  for (const extra of ['answers', 'score', 'profile', 'health', 'ip', 'url', 'referrer', 'visitorId']) {
    assert.equal(parseEvent({ ...valid, [extra]: 'fictif' }, POLICY_VERSION), undefined, extra)
  }
  assert.equal(parseEvent({ ...valid, page: 'home' }, POLICY_VERSION), undefined)
  assert.equal(parseEvent({ ...valid, audience: false }, POLICY_VERSION), undefined)
  assert.equal(parseEvent({ ...valid, marketing: { ...tagged, url: 'https://exemple.invalid' } }, POLICY_VERSION), undefined)
  assert.equal(parseEvent({ ...valid, marketing: { ...tagged, source: 'facebook' } }, POLICY_VERSION), undefined)
  assert.equal(parseEvent({ ...valid, marketing: { campaign: 'big-five-lancement', source: 'google' } }, POLICY_VERSION), undefined)
})

test('Cellules fixes avant tout regroupement, sorties séparées et CSV aligné', () => {
  const store = createLocalStore()
  for (let offset = 1; offset <= 3; offset++) {
    const day = '2026-12-0' + offset
    store.increment(day, 'bfas40', 'marketing', 'view', tagged, 9)
    store.increment(day, 'bfas40', 'marketing', 'view', { source: 'unknown' }, 32)
    store.increment(day, 'bfas40', 'audience', 'view', null, 46)
  }
  const now = new Date('2026-12-04T10:00:00Z')
  const filters = { days: 7, grain: 'week', stream: 'marketing' }
  const marketing = store.report(now, filters, true)
  assert.equal(marketing.totals.view, 90)
  assert.equal(marketing.coverage.known, 0)
  assert.equal(marketing.coverage.total, 90)
  assert.deepEqual(marketing.sources.map(row => row.key), ['unknown'])
  assert.equal(store.report(now, { ...filters, source: 'instagram' }, true).totals.view, 0)
  assert.equal(store.report(now, { ...filters, stream: 'audience', grain: 'month' }, true).totals.view, 150)
  assert.doesNotMatch(reportCsv(marketing), /Instagram|reel-big-five/)
  assert.match(reportCsv(marketing), /"Origine inconnue".*"90"/)
  assert.equal(periodFor('2026-12-06', 'week'), '2026-11-30')
  assert.equal(dayKey(new Date('2026-07-07T22:30:00Z')), '2026-07-08')
})

test('Le rapport de complétion ne traite pas de fin non publiable comme un zéro', () => {
  const store = createLocalStore()
  const day = '2026-12-03'
  store.increment(day, 'bfas40', 'audience', 'start', null, 20)
  store.increment(day, 'bfas40', 'audience', 'finish', null, 8)
  const report = store.report(new Date('2026-12-04T12:00:00Z'), { days: 7, grain: 'day', stream: 'audience' }, true)
  assert.deepEqual(report.completion, { starts: 0, finishes: 0 })
  assert.equal(report.totals.start, 20)
  assert.equal(report.totals.finish, 0)
})

test('Collecte HTTP concurrente, session réelle, export et interrupteur indépendant', async t => {
  const origin = 'http://127.0.0.1:4327'
  const secret = 'cle-factice-pour-verification-locale'
  let clock = new Date('2026-12-05T12:00:00Z')
  const filters = { days: 7, grain: 'day', stream: 'audience' }
  const get = (path, headers) => fetch(origin + API + path, { headers })
  const post = (path, body, suppliedOrigin = origin, headers = {}) => fetch(origin + API + path, {
    method: 'POST', headers: { Origin: suppliedOrigin, 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body),
  })
  async function launch(enabled) {
    process.env.LEVEIL_ANALYTICS_ADMIN_SECRET = secret
    process.env.LEVEIL_ANALYTICS_COLLECT = enabled ? '1' : '0'
    const vite = await createServer({
      configFile: false, optimizeDeps: { noDiscovery: true, include: [] }, server: { host: '127.0.0.1', port: 4327, strictPort: true, hmr: false },
      plugins: [localAnalyticsPlugin(() => clock)],
    })
    await vite.listen()
    t.after(() => vite.close())
    return vite
  }
  const server = await launch(true)
  assert.equal((await get('/report')).status, 401)
  assert.equal((await get('/export')).status, 401)
  assert.equal((await post('/login', { secret: 'incorrect' })).status, 401)
  assert.equal((await post('/collect', valid, 'http://127.0.0.1:9999')).status, 403)
  assert.equal((await post('/collect', { ...valid, score: 100 })).status, 400)
  const response = await post('/login', { secret })
  assert.equal(response.status, 204)
  const setCookie = response.headers.get('set-cookie')
  assert.match(setCookie, /HttpOnly; SameSite=Strict; Max-Age=28800/)
  const cookie = setCookie.split(';')[0]
  const fetchReport = async () => {
    const result = await get('/report?days=7', { cookie })
    assert.equal(result.status, 200)
    assert.equal(result.headers.get('cache-control'), 'no-store')
    return result.json()
  }
  const parallel = await Promise.all(Array.from({ length: 60 }, () => post('/collect', { ...valid, marketing: tagged })))
  assert.ok(parallel.every(result => result.status === 204))
  clock = new Date('2026-12-06T12:00:00Z')
  const current = await fetchReport()
  const baseline = seedLocalStore(new Date('2026-12-05T12:00:00Z')).report(clock, filters, true)
  assert.equal(current.totals.start - baseline.totals.start, 60)
  const market = await get('/report?days=7&stream=marketing&source=instagram', { cookie }).then(result => result.json())
  const baselineMarket = seedLocalStore(new Date('2026-12-05T12:00:00Z')).report(clock, { ...filters, stream: 'marketing', source: 'instagram' }, true)
  assert.equal(market.totals.start - baselineMarket.totals.start, 60)
  const csv = await get('/export?days=7', { cookie })
  assert.match(csv.headers.get('content-type'), /text\/csv/)
  assert.equal((await csv.text()).replace(/^\uFEFF/, ''), reportCsv(current).replace(/^\uFEFF/, ''))
  assert.equal((await post('/logout', {}, origin, { cookie })).status, 204)
  assert.equal((await get('/report', { cookie })).status, 401)
  await server.close()
  await launch(false)
  assert.equal((await post('/collect', valid)).status, 503)
  assert.equal((await fetch(origin + '/test-personnalite-big-five/')).status, 200)
})
