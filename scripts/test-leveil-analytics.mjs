import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const loader = await createServer({ configFile: false, optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false } })
after(() => loader.close())
const { readAttribution } = await loader.ssrLoadModule('/src/lib/siteAnalytics/attribution.ts')
const { createLocalStore, reportCsv, seedLocalStore } = await loader.ssrLoadModule('/server/analytics-report.ts')
const { publishedReport } = await loader.ssrLoadModule('/server/analytics-published.ts')
const { parseFilters } = await loader.ssrLoadModule('/server/analytics-validation.ts')
const { localAnalyticsPlugin, parseEvent } = await loader.ssrLoadModule('/server/analytics-local.ts')
const { SIMULATION_POLICY: POLICY_VERSION, API, periodFor, dayKey, pageForPath, pages, pageActions, campaigns } = await loader.ssrLoadModule('/src/lib/siteAnalytics/model.ts')
const valid = { page: 'bfas40', action: 'start', policy: POLICY_VERSION, audience: true, marketing: null }
const tagged = { source: 'instagram', campaign: 'big-five-lancement', content: 'reel-big-five' }

test('Attribution limitée au catalogue, aux sources exactes et aux associations prévues', () => {
  assert.deepEqual(readAttribution('?utm_source=instagram&utm_campaign=big-five-lancement&utm_content=reel-big-five&email=fictif', ''), tagged)
  assert.deepEqual(readAttribution('?utm_source=facebook&utm_campaign=big-five-lancement&utm_content=reel-big-five', ''), { source: 'facebook', campaign: 'big-five-lancement' })
  assert.deepEqual(readAttribution('?utm_source=facebook&utm_campaign=capsules-neuro', ''), { source: 'facebook' })
  assert.deepEqual(readAttribution('', 'https://l.instagram.com/private?email=fictif'), { source: 'instagram' })
  assert.deepEqual(readAttribution('', 'https://instagram.com.example.org/test'), { source: 'unknown' })
})

test('Série vidéo Big Five : liens déjà publiés, alias court et contenus limités à leur canal', () => {
  for (const episode of ['mbti', 'ambivert', 'en-boucle', 'maitrise', 'changer']) {
    assert.deepEqual(
      readAttribution('?utm_source=facebook&utm_medium=social&utm_campaign=bigfive&utm_content=' + episode, ''),
      { source: 'facebook', campaign: 'bigfive', content: episode }, episode)
  }
  assert.deepEqual(readAttribution('?utm_source=instagram&utm_medium=bio&utm_campaign=bigfive', ''), { source: 'instagram', campaign: 'bigfive' })
  assert.deepEqual(readAttribution('?utm_source=youtube&utm_medium=channel&utm_campaign=bigfive', ''), { source: 'youtube', campaign: 'bigfive' })
  assert.deepEqual(readAttribution('?utm_source=tiktok&utm_campaign=bf', ''), { source: 'tiktok', campaign: 'bigfive' })
  assert.deepEqual(readAttribution('?utm_source=facebook&utm_campaign=bf&utm_content=mbti', ''), { source: 'facebook', campaign: 'bigfive', content: 'mbti' })
  // Contenu inconnu : la campagne est gardée, le contenu est ignoré.
  assert.deepEqual(readAttribution('?utm_source=facebook&utm_campaign=bigfive&utm_content=episode-6', ''), { source: 'facebook', campaign: 'bigfive' })
  // Épisode Facebook arrivé par TikTok : le contenu ne correspond pas au canal.
  assert.deepEqual(readAttribution('?utm_source=tiktok&utm_campaign=bigfive&utm_content=mbti', ''), { source: 'tiktok', campaign: 'bigfive' })
  // Sans source identifiable, aucune campagne n'est retenue.
  assert.deepEqual(readAttribution('?utm_campaign=bigfive&utm_content=mbti', ''), { source: 'unknown' })
  assert.deepEqual(readAttribution('?utm_source=google&utm_campaign=bf', ''), { source: 'google' })
  // L'alias ne s'applique qu'à `bf` exact.
  assert.deepEqual(readAttribution('?utm_source=tiktok&utm_campaign=BF', ''), { source: 'tiktok' })
})

test('Le serveur accepte la campagne bigfive canonique et refuse l\'alias ou un contenu hors canal', () => {
  const ok = { source: 'facebook', campaign: 'bigfive', content: 'mbti' }
  assert.deepEqual(parseEvent({ ...valid, marketing: ok }, POLICY_VERSION), { ...valid, marketing: ok })
  assert.deepEqual(parseEvent({ ...valid, marketing: { source: 'tiktok', campaign: 'bigfive' } }, POLICY_VERSION)?.marketing, { source: 'tiktok', campaign: 'bigfive' })
  assert.equal(parseEvent({ ...valid, marketing: { source: 'tiktok', campaign: 'bf' } }, POLICY_VERSION), undefined)
  assert.equal(parseEvent({ ...valid, marketing: { source: 'tiktok', campaign: 'bigfive', content: 'mbti' } }, POLICY_VERSION), undefined)
  assert.equal(parseEvent({ ...valid, marketing: { source: 'google', campaign: 'bigfive' } }, POLICY_VERSION), undefined)
  assert.ok(parseFilters(new URLSearchParams('stream=marketing&campaign=bigfive&content=en-boucle')))
  assert.equal(parseFilters(new URLSearchParams('stream=marketing&campaign=bf')), undefined)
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

test('Formulaire du guide : deux actions propres, aucune vue de page, campagne vidéo dédiée', () => {
  const guide = { ...valid, page: 'guide' }
  for (const action of ['exposure', 'request']) {
    assert.deepEqual(parseEvent({ ...guide, action }, POLICY_VERSION), { ...guide, action }, action)
  }
  // Pas de « vue » sur le formulaire, pas d'action du formulaire ailleurs.
  for (const action of ['view', 'start', 'finish', 'png', 'share', 'copy']) {
    assert.equal(parseEvent({ ...guide, action }, POLICY_VERSION), undefined, action)
  }
  for (const page of ['home', 'blog', 'neuroplasticite', 'ecoute', 'bfas40']) {
    for (const action of ['exposure', 'request']) {
      assert.equal(parseEvent({ ...valid, page, action }, POLICY_VERSION), undefined, page + ' ' + action)
    }
  }
  // Aucun champ libre : ni e-mail, ni prénom, ni choix de newsletter.
  for (const extra of ['email', 'prenom', 'newsletter']) {
    assert.equal(parseEvent({ ...guide, action: 'request', [extra]: 'fictif' }, POLICY_VERSION), undefined, extra)
  }
  // Le chemin du formulaire n'est jamais celui d'une page vue.
  assert.equal(pageForPath('/'), 'home')
  assert.equal(pageForPath(pages.guide.path), undefined)
  // Campagne des vidéos : canal exact, sans code de contenu.
  const video = { source: 'tiktok', campaign: 'deuxieme-regard' }
  assert.deepEqual(readAttribution('?utm_source=tiktok&utm_campaign=deuxieme-regard', ''), video)
  assert.deepEqual(readAttribution('?utm_source=tiktok&utm_campaign=deuxieme-regard&utm_content=moise', ''), video)
  assert.deepEqual(parseEvent({ ...guide, action: 'request', marketing: video }, POLICY_VERSION)?.marketing, video)
  assert.equal(parseEvent({ ...guide, action: 'request', marketing: { ...video, content: 'moise' } }, POLICY_VERSION), undefined)
  assert.equal(parseEvent({ ...guide, action: 'request', marketing: { source: 'google', campaign: 'deuxieme-regard' } }, POLICY_VERSION), undefined)
})

test('Les affichages du formulaire ne gonflent pas les vues de pages', () => {
  const store = createLocalStore()
  for (const day of ['2026-12-01', '2026-12-02']) {
    store.increment(day, 'home', 'audience', 'view', null, 40)
    store.increment(day, 'guide', 'audience', 'exposure', null, 25)
    store.increment(day, 'guide', 'audience', 'request', null, 6)
  }
  const report = store.report(new Date('2026-12-04T10:00:00Z'), { days: 7, grain: 'week', stream: 'audience' }, true)
  assert.equal(report.totals.view, 80)
  assert.equal(report.totals.exposure, 50)
  assert.equal(report.totals.request, 12)
  const guide = report.pages.find(row => row.key === 'guide')
  assert.equal(guide?.counts.view, 0)
})

test('La dernière migration accepte exactement les pages, actions et campagnes du modèle', () => {
  const folder = new URL('../supabase/migrations/', import.meta.url)
  const latest = readdirSync(folder).filter(name => name.includes('leveil_analytics')).sort().at(-1)
  const sql = readFileSync(new URL(latest, folder), 'utf8')
  for (const page of Object.keys(pages)) assert.match(sql, new RegExp(`'${page}'`), page)
  for (const action of new Set(Object.values(pageActions).flat())) assert.match(sql, new RegExp(`'${action}'`), action)
  for (const campaign of Object.keys(campaigns)) assert.match(sql, new RegExp(`campaign = '${campaign}'`), campaign)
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
  assert.equal(marketing.totals.view, 123)
  assert.equal(marketing.coverage.known, 0)
  assert.equal(marketing.coverage.total, 90)
  assert.deepEqual(marketing.sources.map(row => row.key), ['unknown'])
  assert.equal(store.report(now, { ...filters, source: 'instagram' }, true).totals.view, 0)
  assert.equal(store.report(now, { ...filters, stream: 'audience', grain: 'month' }, true).totals.view, 138)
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
  assert.equal(report.totals.finish, 8)
})

test('Aujourd’hui et semaine de Paris incluent les événements unitaires dans la seule synthèse globale', () => {
  const store = createLocalStore()
  store.increment('2026-03-29', 'bfas40', 'audience', 'start', null, 2)
  store.increment('2026-03-30', 'bfas40', 'audience', 'start', null)
  const now = new Date('2026-03-29T22:05:00Z')
  const today = parseFilters(new URLSearchParams('days=today'))
  const week = parseFilters(new URLSearchParams('days=week'))
  assert.equal(parseFilters(new URLSearchParams('days=07')), undefined)
  assert.equal(parseFilters(new URLSearchParams('days=today&days=7')), undefined)
  for (const filters of [today, week]) {
    const report = store.report(now, filters, true)
    assert.equal(report.start, '2026-03-30')
    assert.equal(report.end, '2026-03-30')
    assert.equal(report.totals.start, 1)
    assert.equal(report.totalsExact, true)
    assert.deepEqual(report.samples, [])
    assert.equal(store.report(now, { ...filters, page: 'bfas40' }, true).totals.start, 0)
  }
})

test('Une ligne d’acquisition à faible volume ne se décline ni par page ni par contenu', () => {
  const filters = parseFilters(new URLSearchParams('days=week&stream=marketing&grain=week'))
  const data = {
    start: '2026-12-07', end: '2026-12-11', collecting: true, global: { view: 6, start: 1 },
    rows: [{ page: null, action: 'view', source: 'instagram', campaign: 'big-five-lancement', content: '',
      first_day: '2026-12-07', after_day: '2026-12-10', month_start: '2026-12-01', precision: 'week', hits: 5 }],
  }
  const full = publishedReport(data, filters, false)
  assert.equal(full.totals.view, 6)
  assert.equal(full.totals.start, 1)
  assert.equal(full.sources[0].counts.view, 5)
  assert.equal(full.campaigns[0].counts.view, 5)
  assert.deepEqual(full.pages, [])
  assert.deepEqual(full.contents, [])
  assert.match(reportCsv(full), /Totaux globaux exacts/)
  for (const extra of [
    { source: 'instagram' }, { campaign: 'big-five-lancement' }, { source: 'instagram', campaign: 'big-five-lancement' },
    { page: 'bfas40' }, { test: 'bfas40' }, { campaign: 'big-five-lancement', content: 'reel-big-five' },
  ]) {
    const filtered = publishedReport(data, { ...filters, ...extra, grain: 'month' }, false)
    assert.equal(filtered.totalsExact, false)
    assert.equal(filtered.totals.view, extra.page || extra.test || extra.content ? 0 : 5)
    assert.equal(filtered.totals.start, 0)
    assert.doesNotMatch(reportCsv(filtered), /Totaux globaux exacts|reel-big-five/)
  }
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
