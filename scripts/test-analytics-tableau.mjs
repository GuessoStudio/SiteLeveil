// Tableau de bord V2 : accès, périodes, taux, export et anonymat. Aucun appel réseau.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({ configFile: false, optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false } })
after(() => vite.close())
const { createAnalyticsGateway } = await vite.ssrLoadModule('/server/analytics-gateway.ts')
const { contentCsv, contentReport, requestedMonth } = await vite.ssrLoadModule('/server/analytics-content-report.ts')
const { simulatedContent } = await vite.ssrLoadModule('/server/analytics-local-content.ts')
const rules = await vite.ssrLoadModule('/src/lib/siteAnalytics/contentReport.ts')
const model = await vite.ssrLoadModule('/src/lib/siteAnalytics/model.ts')

const origin = 'https://exemple.test'
const user = '00000000-0000-0000-0000-000000000001', session = '00000000-0000-0000-0000-000000000002'
const april = Date.UTC(2027, 3, 8, 12)
const token = (aal = 'aal2') => ['e30', Buffer.from(JSON.stringify({
  sub: user, role: 'authenticated', session_id: session, exp: Date.now() / 1000 + 3600, aal, amr: aal === 'aal2' ? [{ method: 'totp' }] : [],
})).toString('base64url'), 'signature'].join('.')

function setup({ now = april, admin = true, stored } = {}) {
  const calls = []
  const gateway = createAnalyticsGateway({
    origin, url: 'https://base.exemple.test', publishableKey: 'publique', serverKey: 'serveur',
    proofKey: 'p'.repeat(43), rateKey: 'r'.repeat(43), collect: true, content: true, admin: true, synthetic: false,
  }, async (url, init) => {
    const path = new URL(url).pathname
    const body = init.body ? JSON.parse(init.body) : undefined
    const answer = path === '/auth/v1/user' ? { id: user } : path.endsWith('/leveil_admin') ? admin
      : stored === undefined ? simulatedContent(body.p_month, model.dayKey(new Date(now))) : stored
    if (path.includes('/rpc/') && !path.endsWith('/leveil_admin')) calls.push({ path, body })
    return new Response(JSON.stringify(answer), { headers: { 'Content-Type': 'application/json' } })
  }, () => now)
  const get = (path, cookie = '__Secure-leveil_admin=' + token(), method = 'GET') => gateway(new Request(origin + '/api/leveil-analytics' + path, {
    method, headers: { cookie, origin, 'sec-fetch-site': 'same-origin' },
  }), '203.0.113.7')
  return { calls, get }
}
const cells = csv => csv.replace(/^\uFEFF/, '').trimEnd().split('\r\n').map(line => line.slice(1, -1).split('";"'))

test('Accès : session à double authentification exigée, rapport et export', async () => {
  for (const path of ['/content-report', '/content-export']) {
    const { calls, get } = setup()
    assert.equal((await get(path, '')).status, 401)
    assert.equal((await get(path, '__Secure-leveil_admin=' + token('aal1'))).status, 401)
    assert.equal((await setup({ admin: false }).get(path)).status, 401)
    assert.equal((await setup({ stored: null }).get(path)).status, 401)
    assert.equal((await get(path, undefined, 'POST')).status, 404)
    assert.equal(calls.length, 0)
    const response = await get(path)
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('cache-control'), 'private, no-store')
    assert.deepEqual(calls.map(call => call.path), ['/rest/v1/rpc/leveil_content_report'])
    assert.deepEqual(calls[0].body, { p_user: user, p_session: session, p_synthetic: false, p_month: '2027-03-01', p_compare: 'previous' })
  }
})

test('Périodes : jamais le mois en cours, un mois futur, antérieur à la mesure ou purgé', async () => {
  const { calls, get } = setup()
  for (const query of ['?month=2027-04', '?month=2027-05', '?month=2026-11', '?month=2027-3', '?month=2027-03&month=2027-02', '?compare=year', '?month=2027-03&page=/']) {
    assert.equal((await get('/content-report' + query)).status, 400, query)
  }
  assert.equal(calls.length, 0)
  assert.deepEqual(rules.finishedMonths('2027-04-08').map(entry => [entry.month, entry.partial]),
    [['2026-12', true], ['2027-01', false], ['2027-02', false], ['2027-03', false]])
  // Conservation : le mois en cours et les 12 précédents.
  assert.equal(rules.finishedMonths('2028-03-01').length, 12)
  assert.equal(rules.finishedMonths('2028-03-01')[0].month, '2027-03')
  assert.equal(requestedMonth(new URLSearchParams(), '2026-12-24'), null)
})

test('Mise en route : partiel signalé, rien d\'inventé avant le 24 décembre 2026', async () => {
  const before = await (await setup({ now: Date.UTC(2026, 11, 24, 18) }).get('/content-report')).json()
  assert.deepEqual([before.months, before.current, before.previous, before.weeks], [[], null, null, []])
  assert.equal((await setup({ now: Date.UTC(2026, 11, 24, 18) }).get('/content-export')).status, 400)
  const firstWeek = await (await setup({ now: Date.UTC(2026, 11, 28, 12) }).get('/content-report')).json()
  assert.deepEqual(firstWeek.weeks.map(week => [week.week, week.partial]), [['2026-12-21', true]])
  const january = await (await setup({ now: Date.UTC(2027, 0, 5, 12) }).get('/content-report')).json()
  assert.equal(january.current.month, '2026-12')
  assert.equal(january.current.partial, true)
  assert.equal(january.previous, null) // Novembre n'a pas été mesuré : ce n'est pas « < 10 ».
  assert.deepEqual(january.weeks.map(week => week.partial), [true, false])
  assert.deepEqual(rules.milestones(), { week: '2026-12-28', month: '2027-01-01', fullMonth: '2027-02-01', comparison: '2027-03-01' })
  // Fuseau : à 23 h 30 UTC le 31 décembre, janvier a commencé à Paris.
  assert.equal((await setup({ now: Date.UTC(2026, 11, 31, 23, 30) }).get('/content-report').then(r => r.json())).current.month, '2026-12')
})

test('Une semaine sans aucune vue s\'affiche comme un petit volume', () => {
  const data = { ...simulatedContent('2027-03-01', '2027-04-08'), weekly: [] }
  const report = contentReport(data, '2027-03', '2027-04-08', false)
  assert.equal(report.weeks.length, 13)
  assert.ok(report.weeks.every(week => week.views === '< 10'))
})

test('Écarts : mois complets, au moins 100 vues, durée égale, « stable » sous la précision', () => {
  const { variation } = rules
  assert.deepEqual(variation(400, 300, '2027-01', '2026-12'), { kind: 'none', reason: 'partial' })
  assert.deepEqual(variation(400, undefined, '2026-12', undefined), { kind: 'none', reason: 'absent' })
  for (const [a, b] of [[90, 400], [400, 90], ['< 10', 400], [400, '< 10']]) assert.deepEqual(variation(a, b, '2027-03', '2027-02'), { kind: 'none', reason: 'volume' })
  // Février a 28 jours : 280 vues contre 310 en janvier, c'est exactement le même rythme.
  assert.deepEqual(variation(280, 310, '2027-02', '2027-01'), { kind: 'stable' })
  assert.deepEqual(variation(310, 310, '2027-08', '2027-07'), { kind: 'stable' })
  assert.deepEqual(variation(110, 100, '2027-08', '2027-07'), { kind: 'change', percent: 10 })
  assert.deepEqual(variation(200, 100, '2027-08', '2027-07'), { kind: 'change', percent: 100 })
  assert.deepEqual(variation(150, 300, '2027-08', '2027-07'), { kind: 'change', percent: -50 })
})

test('Taux : dénominateur d\'au moins 100 vues et fourchette assez étroite', () => {
  const page = (views, values) => ({ path: '/blog/a/', views, downloads: [], engagement: values && Object.entries(values).map(([detail, value]) => ({ metric: 'time', detail, value })) })
  const { readOneMinute } = rules
  assert.equal(readOneMinute(page(90, { t60: 40, t180: 20, t600: 10 })).kind, 'none')
  assert.equal(readOneMinute(page(100, { t60: 40, t180: 20, t600: 10 })).kind, 'none', 'arrondis trop larges')
  assert.equal(readOneMinute(page(400, null)).kind, 'none')
  const read = readOneMinute(page(400, { t60: 110, t180: 60, t600: 20 }))
  assert.equal(read.kind, 'share')
  assert.equal(read.percent, 45)
  assert.ok(read.low <= 47 && read.high >= 47)
  // V1 : même exigence, et jamais plus de 100 %.
  assert.equal(model.consentedRate(3, 4), undefined)
  assert.equal(model.consentedRate(30, 60), 0.5)
  assert.equal(model.consentedRate(70, 60), undefined)
})

test('Export : exactement les valeurs masquées du rapport, sans calcul ni champ en plus', async () => {
  const { get } = setup()
  const report = await (await get('/content-report?month=2027-03')).json()
  const response = await get('/content-export?month=2027-03')
  assert.match(response.headers.get('content-type'), /text\/csv/)
  assert.match(response.headers.get('content-disposition'), /v2-contenus-2027-03\.csv/)
  const [header, ...rows] = cells(await response.text())
  assert.deepEqual(header, ['Source', 'Période', 'Couverture', 'Page', 'Mesure', 'Détail', 'Nombre arrondi'])
  const values = stats => [stats.site, ...stats.pages.flatMap(page => [page.views, ...(page.engagement ?? []).map(row => row.value), ...page.downloads.map(row => row.value)])]
  const expected = [...values(report.current), ...values(report.previous), ...report.weeks.map(week => week.views)].map(String)
  assert.deepEqual(rows.map(row => row.at(-1)), expected)
  assert.ok(rows.every(row => row.length === 7 && (row[6] === '< 10' || Number(row[6]) % 10 === 0 && Number(row[6]) >= 10)))
  assert.ok(rows.every(row => row[0].startsWith('V2 mesure anonyme')))
  assert.doesNotMatch(rows.flat().join('\n'), /accord|consent|visiteurs? unique|campagne|@|https?:/i)
})

test('Export : un champ ajouté en base ne sort pas, une formule est neutralisée', () => {
  const stored = simulatedContent('2027-03-01', '2027-04-08')
  stored.current.pages[0] = { ...stored.current.pages[0], raw: 208, visitor: 'secret', downloads: [{ detail: '=HYPERLINK("x")', value: 10, raw: 'secret' }] }
  const report = contentReport(stored, '2027-03', '2027-04-08', false)
  assert.doesNotMatch(JSON.stringify(report), /secret|208/)
  const csv = contentCsv(report)
  assert.doesNotMatch(csv, /secret|208/)
  assert.match(csv, /"'=HYPERLINK\(""x""\)"/)
})

test('Recoupement : deux exports successifs donnent les mêmes valeurs pour une même période', async () => {
  const march = cells(await (await setup().get('/content-export?month=2027-03')).text())
  const february = cells(await (await setup().get('/content-export?month=2027-02')).text())
  const pick = (rows, period) => rows.filter(row => row[1] === period).map(row => row.slice(1).join('|'))
  assert.deepEqual(pick(march, '2027-02'), pick(february, '2027-02'))
})

test('Recoupement mois, semaines et pages : au moins 5 valeurs possibles pour chaque petit volume', () => {
  // Pire cas du calendrier : février 2027 commence un lundi et compte 4 semaines pleines.
  const mask = n => n < 10 ? '< 10' : Math.round(n / 10) * 10
  const seen = new Map()
  for (let page = 10; page < 25; page++) for (let hidden = 0; hidden <= 18; hidden++) {
    const total = page + hidden
    for (let a = 0; a <= total; a++) for (let b = 0; b <= Math.min(a, total - a); b++) for (let c = 0; c <= Math.min(b, total - a - b); c++) {
      const d = total - a - b - c
      if (d > c) continue
      const key = [page, total, a, b, c, d].map(mask).join('|')
      if (!seen.has(key)) seen.set(key, [new Set(), new Set()])
      seen.get(key)[0].add(hidden)
      seen.get(key)[1].add(page)
    }
  }
  // Les bords de l'énumération (page < 25, reste ≤ 18) coupent certains cas : seuls les cas complets sont jugés.
  const whole = [...seen].filter(([key, [hidden]]) => key.startsWith('10|') && !hidden.has(18))
  assert.ok(whole.length > 5)
  assert.ok(Math.min(...whole.map(([, sets]) => sets[0].size)) >= 5)
  assert.ok(Math.min(...whole.map(([, sets]) => sets[1].size)) >= 5)
})

test('Recoupement du détail de lecture : la somme des tranches ne révèle aucun petit nombre', () => {
  const values = ['< 10', 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
  let smallest = Infinity, cases = 0
  const visit = (bins, from) => {
    if (bins.length < 6) { for (let i = from; i < values.length; i++) visit([...bins, values[i]], i); return }
    if (!bins.includes('< 10')) return
    const ranges = bins.map(rules.bounds)
    const low = ranges.reduce((sum, r) => sum + r[0], 0), high = ranges.reduce((sum, r) => sum + r[1], 0)
    for (let views = 30; views <= 200; views += 10) {
      const [viewsLow, viewsHigh] = views === 30 ? [30, 34] : rules.bounds(views) // Détail publié dès 30 vues exactes.
      if (low > viewsHigh || high < viewsLow) continue
      cases++
      smallest = Math.min(smallest, Math.min(9, viewsHigh - low) - Math.max(0, viewsLow - (high - 9)) + 1)
    }
  }
  visit([], 0)
  assert.ok(cases > 1000)
  assert.ok(smallest >= 5, 'incertitude minimale : ' + smallest)
})

test('Débit : règles Netlify distinctes, collecte inchangée', async () => {
  const [admin, collect] = await Promise.all(['admin', 'collect'].map(name => readFile('netlify/functions/leveil-analytics-' + name + '.ts', 'utf8')))
  const rule = source => /rateLimit: (\{.*\})/.exec(source)[1]
  assert.equal(rule(collect), "{ windowLimit: 12, windowSize: 60, aggregateBy: ['ip', 'domain'] }")
  assert.notEqual(rule(admin), rule(collect))
  for (const path of ['content-report', 'content-export']) {
    assert.ok(admin.includes('/api/leveil-analytics/' + path + "'"))
    assert.ok(!collect.includes(path))
  }
})

test('Semaines terminées sans mois terminé : affichées et exportées, toujours masquées', async () => {
  const { calls, get } = setup({ now: Date.UTC(2026, 11, 28, 12), stored: { ...simulatedContent('2026-11-01', '2026-12-28'), weekly: [{ week: '2026-12-21', views: 30 }] } })
  const report = await (await get('/content-report')).json()
  assert.deepEqual([report.current, report.previous, report.months], [null, null, []])
  assert.deepEqual(report.weeks, [{ week: '2026-12-21', partial: true, views: 30 }])
  const response = await get('/content-export')
  assert.equal(response.status, 200)
  assert.match(response.headers.get('content-disposition'), /v2-contenus-semaines\.csv/)
  assert.deepEqual(cells(await response.text()).slice(1).map(row => row.slice(1)),
    [['Semaine du 2026-12-21', 'Partielle', 'Site entier', 'Vues', '', '30']])
  assert.equal(calls.length, 2)
  // La semaine en cours reste absente, même si la base la renvoyait.
  const open = contentReport({ ...simulatedContent('2026-11-01', '2026-12-28'), weekly: [{ week: '2026-12-28', views: 40 }] }, null, '2026-12-28', false)
  assert.deepEqual(open.weeks, [{ week: '2026-12-21', partial: true, views: '< 10' }])
})

test('Export V2 : le mois d\'avant la mesure est « Non mesuré », ni zéro ni « < 10 »', async () => {
  const { get } = setup({ now: Date.UTC(2027, 0, 5, 12) })
  const rows = cells(await (await get('/content-export?month=2026-12')).text()).filter(row => row[1] === '2026-11')
  assert.deepEqual(rows.map(row => row.slice(2)), [['Non mesurée', 'Site entier', 'Vues', '', 'Non mesuré']])
})

const actions = Object.keys(model.actions)
const sum = rows => Object.fromEntries(actions.map(action => [action, rows.reduce((total, row) => total + (row.counts?.[action] ?? 0), 0)]))

// Lignes telles que la base les publie : blocs de la semaine ou petits volumes du mois, parfois sans page.
function publishedRows(seed, stream) {
  let state = seed
  const pick = list => list[(state = (state * 48271) % 2147483647) % list.length]
  return Array.from({ length: 40 }, () => {
    const month = pick(['2027-02', '2027-03']), precision = pick(['week', 'week', 'week', 'month'])
    const page = pick([...Object.keys(model.pages), null])
    const [source, campaign, content] = stream === 'audience' ? ['', '', ''] : pick([['instagram', 'big-five-lancement', 'reel-big-five'],
      ['instagram', 'big-five-lancement', ''], ['unknown', '', ''], ['google', '', '']])
    const first = month + '-' + (precision === 'month' ? '01' : pick(['01', '08', '15', '22']))
    return { page, action: page === 'bfas40' ? pick(actions) : 'view', source, campaign, content, precision, month_start: month + '-01',
      first_day: first, after_day: precision === 'month' ? month.slice(0, 5) + '0' + (Number(month.slice(5)) + 1) + '-01' : model.shiftDay(first, 3), hits: 5 * pick([1, 2, 3, 7, 20]) }
  })
}

test('V1 : courbe, tableaux et export ont le même total, jamais supérieur aux indicateurs', async () => {
  const { publishedReport } = await vite.ssrLoadModule('/server/analytics-published.ts')
  const { reportCsv } = await vite.ssrLoadModule('/server/analytics-report.ts')
  let remainders = 0
  for (let seed = 1; seed <= 60; seed++) for (const stream of ['audience', 'marketing']) for (const grain of ['day', 'week', 'month']) {
    const rows = publishedRows(seed * 7919, stream)
    const global = sum(rows.map(row => ({ counts: { [row.action]: row.hits + 3 } })))
    const report = publishedReport({ start: '2027-02-01', end: '2027-03-31', global, rows, collecting: true }, { days: 90, grain, stream }, false)
    const detailed = sum(report.samples)
    const { points, monthly } = model.consentedSeries(report, grain)
    assert.deepEqual(sum([...points, ...monthly]), detailed, 'courbe et données du graphique')
    for (const list of ['pages', ...(stream === 'marketing' ? ['sources', 'campaigns', 'contents'] : [])]) {
      const complete = model.withRemainder(report[list], report.samples, 'Reste')
      assert.deepEqual(sum(complete), detailed, list)
      remainders += complete.length - report[list].length
    }
    for (const action of actions) assert.ok(detailed[action] <= report.totals[action], action)
    assert.ok(report.completion.starts <= detailed.start && report.completion.finishes <= detailed.finish)
    const csv = cells(reportCsv(report)), total = kind => actions.map((_, index) =>
      csv.filter(row => row[0] === kind).reduce((value, row) => value + (Number(row[6 + index]) || 0), 0))
    for (const kind of ['Période', 'Page', ...(stream === 'marketing' ? ['Source', 'Campagne', 'Contenu'] : [])]) {
      assert.deepEqual(total(kind), Object.values(detailed), 'export ' + kind)
    }
    assert.deepEqual(csv.find(row => row[0] === 'Synthèse').slice(6, 12), Object.values(report.totals).map(String))
    assert.ok(csv.slice(1).every(row => row.slice(6, 12).every(value => row[0] === 'Synthèse' || value !== '0')), 'aucun zéro affirmé')
  }
  assert.ok(remainders > 100)
})

test('V1 : période non mesurée absente, volume masqué distinct de zéro, périodes coupées signalées', () => {
  const counts = view => ({ ...model.emptyCounts(), view })
  const report = { start: '2026-11-30', end: '2026-12-27', minimumGrain: 'week', samples: [
    { key: '2026-12', label: '2026-12', counts: counts(10) }, { key: '2026-12-07', label: '', counts: counts(20) }, { key: '2026-12-21', label: '', counts: counts(35) }] }
  const { points, monthly } = model.consentedSeries(report, 'day')
  assert.deepEqual(points.map(point => [point.key, point.partial, point.counts?.view ?? null]),
    [['2026-12-07', true, 20], ['2026-12-14', false, null], ['2026-12-21', false, 35]])
  assert.deepEqual(monthly.map(row => row.key), ['2026-12'])
  assert.deepEqual(model.consentedSeries({ ...report, samples: [] }, 'week').points, [])
  assert.equal(model.measuredFrom('2026-11-30'), '2026-12-09')
  assert.equal(model.measuredFrom('2027-01-10'), '2027-01-10')
})
