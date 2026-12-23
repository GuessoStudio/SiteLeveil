import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

// Teste netlify/functions/controle-cle-brevo.ts sans réseau : Brevo et
// Healthchecks sont simulés, la clé et l'adresse d'alerte sont fictives.
const loader = await createServer({ configFile: false, optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false } })
after(() => loader.close())
const { controler, config } = await loader.ssrLoadModule('/netlify/functions/controle-cle-brevo.ts')

const CLE = 'cle-fictive-de-test'
const ALERTE = 'https://hc-ping.com/00000000-0000-4000-8000-000000000000'
const ENV = { BREVO_API_KEY: CLE, ALERTE_BREVO_URL: ALERTE }
const COMPTE = 'personne@example.org'

// `brevo` et `alerte` : suite de statuts, d'erreurs ou de textes, un par appel.
async function lancer({ brevo = [200], alerte = ['OK'], env = ENV } = {}) {
  const appels = { brevo: [], alerte: [] }, pauses = [], lignes = []
  let corpsLu = false
  const suivant = (liste, n) => liste[Math.min(n, liste.length - 1)]
  const fetchImpl = async (url, init) => {
    if (url.startsWith('https://api.brevo.com/')) {
      const r = suivant(brevo, appels.brevo.length)
      appels.brevo.push({ url, init })
      if (r instanceof Error) throw r
      const lire = async () => { corpsLu = true; return { email: COMPTE } }
      return { ok: r >= 200 && r < 300, status: r, json: lire, text: lire, body: { cancel: async () => {} } }
    }
    assert.ok(url.startsWith(ALERTE), 'aucun autre service ne doit être appelé')
    const r = suivant(alerte, appels.alerte.length)
    appels.alerte.push({ url, init })
    if (r instanceof Error) throw r
    return { ok: typeof r === 'string', status: typeof r === 'string' ? 200 : r, text: async () => String(r) }
  }
  const origine = { error: console.error, info: console.info }
  console.error = console.info = (...a) => lignes.push(a.map(String).join(' '))
  try {
    const resultat = await controler({ fetchImpl, env, attendre: async ms => { pauses.push(ms) } })
    const texte = lignes.join('\n')
    for (const secret of [CLE, ALERTE, 'hc-ping.com', COMPTE]) assert.ok(!texte.includes(secret), 'donnée sensible dans les journaux')
    assert.equal(corpsLu, false, 'le corps de la réponse Brevo ne doit pas être lu')
    return { resultat, appels, pauses, texte, signaux: appels.alerte.map(a => a.url.slice(ALERTE.length) || 'réussi') }
  } finally { Object.assign(console, origine) }
}

const erreur = nom => Object.assign(new Error(`échec vers ${ALERTE} avec ${CLE}`), { name: nom })

test('Clé valide : une lecture du compte, un signal « réussi », sans donnée transmise', async () => {
  const r = await lancer()
  assert.equal(r.resultat, 'valide')
  assert.deepEqual(r.signaux, ['réussi'])
  assert.equal(r.appels.brevo.length, 1)
  const { url, init } = r.appels.brevo[0]
  assert.equal(url, 'https://api.brevo.com/v3/account')
  assert.equal(init.method, 'GET')
  assert.equal(init.body, undefined)
  assert.equal(r.appels.alerte[0].init.body, undefined)
  assert.equal(r.appels.alerte[0].init.headers, undefined)
})

test('Clé expirée ou refusée : alerte immédiate, sans attendre', async () => {
  for (const statut of [400, 401, 402, 403, 404]) {
    const r = await lancer({ brevo: [statut] })
    assert.equal(r.resultat, 'refusee')
    assert.deepEqual(r.signaux, ['/fail'])
    assert.equal(r.appels.brevo.length, 1)
    assert.match(r.texte, new RegExp(String(statut)))
  }
})

test('Clé absente de Netlify : alerte immédiate, Brevo non appelé', async () => {
  const r = await lancer({ env: { ALERTE_BREVO_URL: ALERTE } })
  assert.deepEqual([r.resultat, r.signaux, r.appels.brevo.length], ['refusee', ['/fail'], 0])
})

test('Panne passagère de Brevo : la seconde tentative suffit, aucune alerte', async () => {
  for (const panne of [500, 503, 429, 408, erreur('TimeoutError'), erreur('TypeError')]) {
    const r = await lancer({ brevo: [panne, 200] })
    assert.deepEqual([r.resultat, r.signaux, r.pauses], ['valide', ['réussi'], [2000]])
  }
})

test('Refus découvert à la seconde tentative : alerte immédiate', async () => {
  assert.deepEqual((await lancer({ brevo: [503, 401] })).signaux, ['/fail'])
})

test('Panne persistante : aucun signal « réussi », le silence déclenchera l’alerte', async () => {
  for (const panne of [500, 429, erreur('TimeoutError')]) {
    const r = await lancer({ brevo: [panne] })
    assert.deepEqual([r.resultat, r.signaux, r.appels.brevo.length], ['indisponible', [], 2])
    assert.match(r.texte, /aucun signal/)
  }
})

test('Healthchecks en panne ou adresse inconnue : une seconde tentative, erreur consignée', async () => {
  assert.deepEqual((await lancer({ alerte: [erreur('TypeError'), 'OK'] })).signaux, ['réussi', 'réussi'])
  assert.deepEqual((await lancer({ brevo: [401], alerte: [503, 'OK'] })).signaux, ['/fail', '/fail'])
  const inconnue = await lancer({ alerte: ['OK (not found)'] })
  assert.equal(inconnue.appels.alerte.length, 2)
  assert.match(inconnue.texte, /non pris en compte/)
})

test('Réponses Healthchecks invalides : jamais prises pour un succès, jamais recopiées', async () => {
  const page = `<html>erreur ${ALERTE}</html>`
  for (const reponse of ['', 'OK (rate limited)', page, 400, 404, 429, 500, erreur('TimeoutError'), erreur('AbortError')]) {
    for (const [statut, suffixe] of [[200, 'réussi'], [401, '/fail']]) {
      const r = await lancer({ brevo: [statut], alerte: [reponse] })
      assert.deepEqual([r.signaux, r.pauses], [[suffixe, suffixe], [1000]])
      assert.match(r.texte, /non pris en compte|injoignable/)
    }
  }
})

test('Chaque appel a un délai limite et refuse les redirections', async () => {
  const r = await lancer({ brevo: [503, 401], alerte: [500] })
  const appels = [...r.appels.brevo, ...r.appels.alerte]
  assert.equal(appels.length, 4)
  for (const { init } of appels) {
    assert.ok(init.signal instanceof AbortSignal)
    assert.equal(init.redirect, 'error')
  }
})

test('Adresse d’alerte absente ou étrangère : aucun appel, erreur consignée', async () => {
  for (const url of [undefined, '', 'https://example.org/x', 'http' + ALERTE.slice(5), ALERTE + '/fail', ALERTE.replace('hc-ping.com', 'hc-ping.com.example.org')]) {
    const r = await lancer({ env: { BREVO_API_KEY: CLE, ALERTE_BREVO_URL: url } })
    assert.deepEqual([r.resultat, r.appels.brevo.length, r.appels.alerte.length], ['non-configure', 0, 0])
    assert.match(r.texte, /ALERTE_BREVO_URL/)
  }
  assert.equal((await lancer({ env: { ...ENV, ALERTE_BREVO_URL: ` ${ALERTE}\n` } })).resultat, 'valide')
})

test('Exécution prévue une fois par jour', () => {
  assert.deepEqual(config, { schedule: '17 6 * * *' })
})
