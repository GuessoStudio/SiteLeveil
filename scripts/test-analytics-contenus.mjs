// Mesure anonyme des contenus (V2) : passerelle et listes fermées. Aucun appel réseau.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({ configFile: false, optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false } })
after(() => vite.close())
const { createAnalyticsGateway } = await vite.ssrLoadModule('/server/analytics-gateway.ts')
const model = await vite.ssrLoadModule('/src/lib/siteAnalytics/contentModel.ts')
const catalog = JSON.parse(await readFile('src/lib/siteAnalytics/content-catalog.json', 'utf8'))

const origin = 'https://exemple.test'
const agent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0 Safari/537.36'
const article = '/blog/neuroplasticite-cerveau/'
const bigFive = '/test-personnalite-big-five/'
const batch = (events = [{ m: 'view' }], path = article) => ({ policy: 'content-1', path, events })

function setup(options = {}) {
  const calls = []
  const gateway = createAnalyticsGateway({
    origin, url: 'https://base.exemple.test', publishableKey: 'publique', serverKey: 'serveur',
    proofKey: 'p'.repeat(43), rateKey: 'r'.repeat(43), collect: true, content: true, admin: false, synthetic: false, ...options.config,
  }, async (url, init) => {
    calls.push({ url: String(url), body: JSON.parse(init.body) })
    return new Response(JSON.stringify(options.result ?? 'accepted'), { status: options.status ?? 200, headers: { 'Content-Type': 'application/json' } })
  }, () => options.now ?? Date.UTC(2026, 11, 23, 12))
  const send = (body, { ip = '203.0.113.7', path = '/content', headers = {} } = {}) => {
    const text = JSON.stringify(body)
    return gateway(new Request(origin + '/api/leveil-analytics' + path, {
      method: 'POST', body: text,
      headers: { origin, 'content-type': 'application/json', 'content-length': String(Buffer.byteLength(text)), 'sec-fetch-site': 'same-origin', 'user-agent': agent, ...headers },
    }), ip)
  }
  return { calls, send }
}

test('Lecture d\'un article : seuls la page et des compteurs partent vers la base', async () => {
  const { calls, send } = setup()
  const events = [{ m: 'view' }, { m: 'scroll', d: '75' }, { m: 'time', d: 't60' }, { m: 'download', d: catalog.downloads[0] }]
  assert.equal((await send(batch(events))).status, 204)
  assert.equal(calls.length, 1)
  assert.match(calls[0].url, /\/rpc\/leveil_collect_content$/)
  assert.deepEqual(Object.keys(calls[0].body).sort(), ['p_bucket', 'p_events', 'p_path', 'p_policy', 'p_synthetic'])
  assert.deepEqual(calls[0].body.p_events, events)
  assert.match(calls[0].body.p_bucket, /^[0-9a-f]{64}$/)
  assert.doesNotMatch(JSON.stringify(calls[0].body), /203\.0\.113|Mozilla/)
})

test('Débit : empreinte du réseau tronqué, différente à chaque fenêtre et distincte de la V1', async () => {
  const bucket = async (ip, now) => { const s = setup({ now }); await s.send(batch(), { ip }); return s.calls[0].body.p_bucket }
  const now = Date.UTC(2026, 11, 23, 12)
  assert.equal(await bucket('203.0.113.7', now), await bucket('203.0.113.250', now))
  assert.notEqual(await bucket('203.0.113.7', now), await bucket('203.0.114.7', now))
  assert.equal(await bucket('2001:db8:1::1', now), await bucket('2001:0db8:0001:ffff::9', now))
  assert.notEqual(await bucket('203.0.113.7', now), await bucket('203.0.113.7', now + 600_000))
})

test('Big Five : seule la vue est admise, jamais une étape, une réponse, un score ni un temps', async () => {
  const { calls, send } = setup()
  assert.equal((await send(batch([{ m: 'view' }], bigFive))).status, 204)
  assert.equal(calls.length, 1)
  for (const event of [
    { m: 'time', d: 't60' }, { m: 'scroll', d: '100' }, { m: 'test', d: 'bfas40:finish' }, { m: 'finish' },
    { m: 'score', d: '72' }, { m: 'view', d: 'extraversion-72' }, { m: 'view', answers: [1, 2] }, { m: 'view', score: 72 },
  ]) assert.equal((await send(batch([event], bigFive))).status, 400, JSON.stringify(event))
  for (const extra of ['answers', 'score', 'profile', 'email', 'ip', 'visitorId', 'referrer', 'utm_source', 'campaign']) {
    assert.equal((await send({ ...batch([{ m: 'view' }], bigFive), [extra]: 'fictif' })).status, 400, extra)
  }
  assert.equal(calls.length, 1)
})

test('Mesures à l\'exemption incertaine refusées : campagnes, guide, réseaux, conversions', async () => {
  const { calls, send } = setup()
  for (const event of [
    { m: 'entry' }, { m: 'campaign', d: 'bigfive' }, { m: 'cta', d: 'guide' }, { m: 'outbound', d: 'youtube' },
    { m: 'newsletter', d: 'success' }, { m: 'download', d: 'le-deuxieme-regard-leveil-mental' }, { m: 'download', d: 'inconnu' },
  ]) assert.equal((await send(batch([event]))).status, 400, JSON.stringify(event))
  assert.equal(calls.length, 0)
})

test('Chemins et lots : liste fermée, une seule vue, huit événements au plus', async () => {
  const { calls, send } = setup()
  for (const path of ['/blog/?utm_source=x', '/blog/inconnu/', '/legal/', '/admin/analytics/', '/merci-inscription/', '/a@b.fr/', article.slice(0, -1)]) {
    assert.equal((await send(batch([{ m: 'view' }], path))).status, 400, path)
  }
  assert.equal((await send(batch([]))).status, 400)
  assert.equal((await send(batch([{ m: 'view' }, { m: 'view' }]))).status, 400)
  assert.equal((await send(batch(Array(9).fill({ m: 'download', d: catalog.downloads[0] })))).status, 400)
  assert.equal((await send({ ...batch(), policy: 'analytics-1' })).status, 400)
  assert.equal((await send(batch(), { headers: { origin: 'https://ailleurs.test' } })).status, 403)
  assert.equal(calls.length, 0)
})

test('Opposition, signal du navigateur et robots : rien n\'atteint la base', async () => {
  const { calls, send } = setup()
  for (const headers of [{ cookie: 'leveil_opposition=1' }, { 'sec-gpc': '1' }, { dnt: '1' }, { 'user-agent': 'Googlebot/2.1' }, { 'user-agent': '' }]) {
    assert.equal((await send(batch(), { headers })).status, 204, JSON.stringify(headers))
  }
  assert.equal(calls.length, 0)
})

test('S\'opposer reste possible collecte coupée ou base en panne', async () => {
  const { calls, send } = setup({ config: { content: false, collect: false }, status: 500 })
  const response = await send({ opposed: true }, { path: '/opposition' })
  assert.equal(response.status, 204)
  assert.match(response.headers.get('set-cookie'), /^leveil_opposition=1; Path=\/; Secure; SameSite=Lax; Max-Age=34128000$/)
  assert.equal((await send({ opposed: false }, { path: '/opposition' })).status, 400)
  assert.equal((await send({ opposed: true, id: 'x' }, { path: '/opposition' })).status, 400)
  assert.equal(calls.length, 0)
})

test('Coupures : variable de secours, interrupteur en base, quota, débit et panne', async () => {
  const cut = setup({ config: { content: false } })
  assert.equal((await cut.send(batch())).status, 503)
  assert.equal(cut.calls.length, 0)
  for (const [result, status] of [['off', 503], ['quota', 429], ['limited', 429], ['invalid', 400]]) {
    assert.equal((await setup({ result }).send(batch())).status, status, result)
  }
  assert.equal((await setup({ status: 404 }).send(batch())).status, 503, 'migration absente')
  // La coupure de la V1 n'arrête pas la V2.
  assert.equal((await setup({ config: { collect: false } }).send(batch())).status, 204)
})

test('Catalogue : 47 pages du sitemap, toutes mesurables, guide exclu', async () => {
  const sitemap = await readFile('public/sitemap.xml', 'utf8')
  const paths = [...sitemap.matchAll(/<loc>https:\/\/leveilmental\.fr([^<]*)<\/loc>/g)].map(match => match[1]).sort()
  assert.deepEqual(catalog.paths, paths)
  for (const path of paths) assert.equal(model.measuredPath(path), path)
  for (const path of ['/legal/', '/admin/analytics', '/merci-inscription/', '/blog/a/b/']) assert.equal(model.measuredPath(path), undefined, path)
  assert.ok(!catalog.downloads.includes(model.excludedDownload))
  assert.equal(model.downloadName('/Downloads/le-deuxieme-regard-leveil-mental.pdf'), undefined)
  assert.equal(model.downloadName('https://ailleurs.test/Downloads/x.pdf'), undefined)
})

test('Tranches de temps et de défilement', () => {
  assert.deepEqual([0, 9_999, 10_000, 30_000, 60_000, 180_000, 600_000].map(model.timeBucket), ['t0', 't0', 't10', 't30', 't60', 't180', 't600'])
  assert.deepEqual([0.1, 0.25, 0.5, 0.75, 0.98, 1].map(model.scrollBucket), [undefined, '25', '50', '75', '100', '100'])
})
