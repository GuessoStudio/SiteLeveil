import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
})
after(() => vite.close())

const { ITEMS, ASPECTS, ASPECTS_BY_DOMAIN, DOMAINS } = await vite.ssrLoadModule('/src/data/bfas40Questions.ts')
const { EDITORIAL, DIRECTIONAL_SUMMARIES, MIDDLE_SUMMARY, SOME_MIDDLE_SUMMARY } =
  await vite.ssrLoadModule('/src/data/bfas40Editorial.ts')
const {
  BFAS_VERSION, calculateBfas40, firstIncomplete, answeredCount,
  bandFor, scoreLabel, interpretation, summarizeBfas40, oppositeAspects, radarPoint,
} = await vite.ssrLoadModule('/src/lib/bfas40.ts')
const { LEGACY_BFAS_DRAFT_KEY, removeLegacyBfasDraft } = await vite.ssrLoadModule('/src/lib/bfas40LegacyStorage.ts')
const { createBfasAnalytics } = await vite.ssrLoadModule('/src/lib/bfas40Analytics.ts')

const reversedIds = 'BF03 BF05 BF07 BF08 BF09 BF10 BF11 BF12 BF15 BF18 BF19 BF21 BF22 BF24 BF26 BF29 BF31 BF34 BF36 BF38 BF39'.split(' ')
const officialGroupOrder = [
  'A.compassion', 'A.politeness', 'C.industriousness', 'C.orderliness', 'E.assertiveness', 'E.enthusiasm',
  'N.volatility', 'N.withdrawal', 'O.intellect', 'O.open',
]
const corrected = (value, decide = () => value) => Object.fromEntries(ITEMS.map(item => {
  const selected = decide(item)
  return [item.id, item.reversed ? 6 - selected : selected]
}))
const neutral = corrected(3)

test('Les 40 identifiants, les groupes et chacune des 21 inversions suivent le référentiel', () => {
  assert.deepEqual(ITEMS.map(item => item.id), Array.from({ length: 40 }, (_, i) => 'BF' + String(i + 1).padStart(2, '0')))
  assert.deepEqual(ITEMS.map(item => item.aspect), officialGroupOrder.flatMap(aspect => Array(4).fill(aspect)))
  assert.deepEqual(ITEMS.filter(item => item.reversed).map(item => item.id), reversedIds)
  assert.equal(ITEMS[36].text, 'J’aime réfléchir avant d’agir')
  for (const domain of DOMAINS) {
    assert.equal(ITEMS.filter(item => ASPECTS_BY_DOMAIN[domain].includes(item.aspect)).length, 8)
  }
})

test('Vérification individuelle des 40 formulations et polarités de l’annexe', () => {
  assert.deepEqual(ITEMS.map(item => item.text), [
    "Je suis sensible aux émotions des autres.",
    "Je m’inquiète du bien-être des autres.",
    "Je ne m’occupe pas des besoins des autres.",
    "Je m’intéresse à la vie des autres.",
    "Je me crois meilleur(e) que les autres.",
    "Je mets rarement la pression aux autres.",
    "J’insulte les autres.",
    "Je recherche le conflit.",
    "Je perds mon temps.",
    "J’ai des difficultés à me mettre au travail.",
    "Je mets toujours la pagaille.",
    "Je suis facilement distrait(e).",
    "J’aime l’ordre.",
    "J’aime que les choses soient bien rangées.",
    "Le désordre ne me dérange pas.",
    "Je m’assure que les règles sont respectées.",
    "Je suis responsable.",
    "Je ne parviens pas à influencer les autres.",
    "J’attends que l’on me montre le chemin.",
    "Je me considère comme un(e) bon(ne) meneur/meneuse.",
    "Je garde les autres à distance.",
    "Je révèle peu de choses sur moi.",
    "Je suis très vite chaleureux(se) avec les autres.",
    "Je ne suis pas une personne très enthousiaste.",
    "Je me mets facilement en colère.",
    "On ne m’agace pas facilement.",
    "Je m’agite facilement.",
    "On peut me provoquer facilement.",
    "Je me sens rarement déprimé(e).",
    "Je m’inquiète de tout.",
    "Je ne m’embarrasse pas facilement.",
    "Je me laisse submerger par les évènements.",
    "Je comprends vite.",
    "J’ai du mal à comprendre les notions abstraites.",
    "J’arrive à gérer de nombreuses informations en même temps.",
    "J’évite les lectures compliquées.",
    "J’aime réfléchir avant d’agir",
    "Je me perds rarement dans mes pensées.",
    "Je rêvasse rarement.",
    "Je vois dans les choses une beauté que les autres ne remarquent pas.",
  ])
})

test('Minima, milieu, maxima et profils contrastés sur les quinze échelles', () => {
  for (const value of [1, 3, 5]) {
    const { domains, aspects } = calculateBfas40(corrected(value))
    assert.deepEqual(Object.values(domains), Array(5).fill((value - 1) * 25))
    assert.deepEqual(Object.values(aspects), Array(10).fill((value - 1) * 25))
  }
  const scores = calculateBfas40(corrected(3, ({ aspect }) => aspect === 'O.open' ? 1 : aspect === 'O.intellect' ? 5 : 3))
  assert.equal(scores.domains.O, 50)
  assert.equal(scores.aspects['O.open'], 0)
  assert.equal(scores.aspects['O.intellect'], 100)
  assert.equal(oppositeAspects(0, 100), true)
  assert.equal(oppositeAspects(37.5, 100), false)
  assert.deepEqual(summarizeBfas40(scores.domains), [MIDDLE_SUMMARY])
})

test('Chaque item modifié seul change son aspect de 12,5 et son domaine de 6,25', () => {
  for (const { id, aspect } of ITEMS) {
    const direction = reversedIds.includes(id) ? -1 : 1
    const { domains, aspects } = calculateBfas40({ ...neutral, [id]: 5 })
    for (const other of ASPECTS) assert.equal(aspects[other], other === aspect ? 50 + direction * 12.5 : 50, id)
    for (const domain of DOMAINS) assert.equal(domains[domain], ASPECTS_BY_DOMAIN[domain].includes(aspect) ? 50 + direction * 6.25 : 50, id)
  }
})

test('La dernière réponse est obligatoire et aucune valeur invalide n’est imputée', () => {
  for (const value of [undefined, null, '', '4', 0, 6, -1, 3.5, NaN, Infinity, {}, true]) {
    const invalid = { ...neutral, BF40: value, BF99: 5 }
    assert.equal(firstIncomplete(invalid), 39)
    assert.equal(answeredCount(invalid), 39)
    assert.equal(calculateBfas40(invalid), null)
  }
  assert.equal(calculateBfas40(Object.create(neutral)), null)
})

test('La migration efface uniquement le brouillon BFAS historique sans lire son contenu', () => {
  const values = new Map([
    [LEGACY_BFAS_DRAFT_KEY, 'ancien brouillon'],
    ['bigfive-progress', 'brouillon V1'],
    ['theme', 'dark'],
    ['leveil-bigfive:bfas40:autre', 'clé inconnue'],
  ])
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'window')
  try {
    Object.defineProperty(globalThis, 'window', { configurable: true, value: {
      localStorage: { removeItem: key => values.delete(key) },
    } })
    removeLegacyBfasDraft()
    assert.deepEqual([...values.keys()], ['bigfive-progress', 'theme', 'leveil-bigfive:bfas40:autre'])
    Object.defineProperty(globalThis.window, 'localStorage', {
      get() { throw new Error('Stockage refusé') },
    })
    assert.doesNotThrow(removeLegacyBfasDraft)
  } finally {
    if (previous) Object.defineProperty(globalThis, 'window', previous)
    else delete globalThis.window
  }
})

test('Les 45 branches utilisent les scores non arrondis et les bornes inclusives', () => {
  for (const [value, expected] of [[37.49, 'A'], [37.5, 'B'], [50, 'B'], [62.5, 'B'], [62.51, 'C']]) {
    assert.equal(bandFor(value), expected)
  }
  assert.equal(scoreLabel(50), 'Milieu de l’échelle')
  assert.equal(scoreLabel(50.01), 'Autour du milieu de l’échelle')
  const texts = new Set()
  for (const scale of [...DOMAINS, ...ASPECTS]) {
    assert.ok(EDITORIAL[scale].definition && EDITORIAL[scale].question)
    for (const [value, band] of [[0, 'A'], [50, 'B'], [100, 'C']]) {
      const result = interpretation(scale, value)
      assert.equal(result, EDITORIAL[scale].branches[band])
      assert.ok(result.text.length > 40)
      texts.add(result.text)
      if (DOMAINS.includes(scale)) assert.ok(result.tip)
    }
  }
  assert.equal(texts.size, 45)
})

test('Synthèse déterministe, axes fixes, aucune phrase inventée pour les scores médians', () => {
  for (let count = 0; count <= DOMAINS.length; count++) {
    const scores = Object.fromEntries(DOMAINS.map((key, index) => [key, index < count ? (index % 2 ? 100 : 0) : 50]))
    const expected = DOMAINS.slice(0, Math.min(3, count)).map((key, index) => DIRECTIONAL_SUMMARIES[key][index % 2 ? 'C' : 'A'])
    if (count === 0) expected.push(MIDDLE_SUMMARY)
    else if (count < 5) expected.push(SOME_MIDDLE_SUMMARY)
    assert.deepEqual(summarizeBfas40(scores), expected)
  }
  for (let i = 0; i < DOMAINS.length; i++) {
    const center = radarPoint(i, 0, 150, 138, 88)
    assert.deepEqual(center, { x: 150, y: 138 })
    for (const score of [50, 100]) {
      const { x, y } = radarPoint(i, score, 150, 138, 88)
      assert.ok(Math.abs(Math.hypot(x - 150, y - 138) - 88 * score / 100) < 1e-10)
    }
  }
})

test('Mesure désactivée par défaut ; charge utile minimale sans rétroactivité', () => {
  const delivered = []
  const send = (...args) => delivered.push(args)
  const off = createBfasAnalytics({ hasConsent: () => true, send })
  off.emit({ name: 'bigfive_complete' })
  assert.deepEqual(delivered, [])
  let consent = false
  const simulated = createBfasAnalytics({ enabled: true, hasConsent: () => consent, send })
  simulated.emit({ name: 'bigfive_view' })
  simulated.emit({ name: 'bigfive_progress', milestone: 10 })
  consent = true
  simulated.emit({ name: 'bigfive_view' })
  simulated.emit({ name: 'bigfive_progress', milestone: 10 })
  simulated.emit({ name: 'bigfive_progress', milestone: 20, score: 98, profile: 'private' })
  simulated.emit({ name: 'bigfive_progress', milestone: 20 })
  simulated.emit({ name: 'bigfive_share_click', method: 'copy', url: 'private' })
  consent = false
  simulated.emit({ name: 'bigfive_complete' })
  assert.deepEqual(delivered, [
    ['bigfive_progress', { version: BFAS_VERSION, milestone: 20 }],
    ['bigfive_share_click', { version: BFAS_VERSION, method: 'copy' }],
  ])
})

test('Métadonnées, GA historique et en-tête de recette suivent les trois réglages', async () => {
  const { readFile } = await import('node:fs/promises')
  const { loadConfigFromFile } = await import('vite')
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8')
  const keys = ['VITE_BIG_FIVE_VERSION', 'VITE_BFAS40_LOCAL_PREVIEW', 'VITE_LEGACY_GA_DISABLED']
  const prior = keys.map(key => process.env[key])
  try {
    for (const [version, preview, gaDisabled] of ['', 'bfas40'].flatMap(version =>
      ['', 'true'].flatMap(preview => ['', 'true'].map(flag => [version, preview, flag])))) {
      // Des valeurs vides isolent le test des éventuels fichiers d’environnement locaux.
      process.env.VITE_BIG_FIVE_VERSION = version
      process.env.VITE_BFAS40_LOCAL_PREVIEW = preview
      process.env.VITE_LEGACY_GA_DISABLED = gaDisabled
      const { config } = await loadConfigFromFile({ command: 'build', mode: 'production' })
      const plugin = config.plugins.find(plugin => plugin.name === 'big-five-legacy-analytics')
      const expectedRobots = preview ? 'noindex,follow' : 'index,follow'
      assert.equal(config.preview.headers?.['X-Robots-Tag'], preview ? 'noindex, follow' : undefined)
      const route = '/test-personnalite-big-five/'
      const rendered = config.ssgOptions.onPageRendered(route, html)
      assert.match(rendered, new RegExp('name="robots" content="' + expectedRobots + '"'))
      assert.match(rendered, /rel="canonical" href="[^"]+\/test-personnalite-big-five\/"/)
      assert.equal(rendered.includes('Test de personnalité Big Five gratuit (BFAS-40)'), Boolean(version))
      for (const page of [rendered, config.ssgOptions.onPageRendered('/ressources/', html), plugin.transformIndexHtml(html)]) {
        // GA4 est retiré à la source : aucune combinaison de réglages ne doit le réintroduire.
        assert.equal(page.includes('www.googletagmanager.com/gtag'), false)
      }
    }
  } finally {
    keys.forEach((key, index) => {
      if (prior[index] === undefined) delete process.env[key]
      else process.env[key] = prior[index]
    })
  }
})
