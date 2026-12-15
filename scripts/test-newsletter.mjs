import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

// Teste netlify/functions/subscribe.ts sans réseau : l'appel à Brevo est simulé
// et les adresses utilisées sont fictives (domaine réservé example.org).
const loader = await createServer({ configFile: false, optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false } })
after(() => loader.close())
const { creerGestionnaire } = await loader.ssrLoadModule('/netlify/functions/subscribe.ts')

const ENV = { BREVO_API_KEY: 'cle-fictive-de-test', BREVO_LIST_ID: '6' }
const HOST = 'leveilmental.fr'

function requete(corps, { headers = {}, method = 'POST', ip = '203.0.113.7' } = {}) {
  return {
    httpMethod: method,
    headers: {
      host: HOST, origin: `https://${HOST}`, 'content-type': 'application/json',
      'sec-fetch-site': 'same-origin', 'x-nf-client-connection-ip': ip, ...headers,
    },
    body: typeof corps === 'string' ? corps : JSON.stringify(corps),
    isBase64Encoded: false,
  }
}

function brevoSimule(status = 201, reponse = {}) {
  const appels = []
  const fetchImpl = async (url, init) => {
    appels.push({ url, init, corps: JSON.parse(init.body) })
    return { ok: status >= 200 && status < 300, status, json: async () => reponse }
  }
  return { appels, fetchImpl }
}

async function avecJournal(fn) {
  const lignes = []
  const original = console.error
  console.error = (...args) => lignes.push(args.map(String).join(' '))
  try { return { resultat: await fn(), lignes } } finally { console.error = original }
}

const VALIDE = { email: 'lecteur@example.org', prenom: 'Camille' }

test('Inscription valide : Brevo reçoit la liste prévue, la réponse est générique', async () => {
  const { appels, fetchImpl } = brevoSimule(201)
  const r = await creerGestionnaire({ fetchImpl, env: ENV })(requete(VALIDE))
  assert.equal(r.statusCode, 200)
  assert.deepEqual(JSON.parse(r.body), { success: true })
  assert.equal(r.headers['Cache-Control'], 'no-store')
  assert.equal(appels.length, 1)
  assert.equal(appels[0].url, 'https://api.brevo.com/v3/contacts')
  assert.deepEqual(appels[0].corps, { email: VALIDE.email, attributes: { PRENOM: 'Camille' }, listIds: [6], updateEnabled: true })
})

test('Méthode, format, taille et origine sont contrôlés avant tout appel', async () => {
  const { appels, fetchImpl } = brevoSimule()
  const h = creerGestionnaire({ fetchImpl, env: ENV })
  assert.equal((await h(requete(VALIDE, { method: 'GET' }))).statusCode, 405)
  assert.equal((await h(requete(VALIDE, { headers: { 'content-type': 'text/plain' } }))).statusCode, 415)
  assert.equal((await h(requete({ ...VALIDE, prenom: 'a'.repeat(3000) }))).statusCode, 413)
  assert.equal((await h(requete(VALIDE, { headers: { origin: 'https://exemple-malveillant.test' } }))).statusCode, 403)
  assert.equal((await h(requete(VALIDE, { headers: { origin: '' } }))).statusCode, 403)
  assert.equal((await h(requete(VALIDE, { headers: { 'sec-fetch-site': 'cross-site' } }))).statusCode, 403)
  assert.equal((await h(requete('pas du json'))).statusCode, 400)
  assert.equal((await h(requete('[1,2]'))).statusCode, 400)
  assert.equal(appels.length, 0)
})

test('Prénom et e-mail invalides sont refusés sans appel à Brevo', async () => {
  const { appels, fetchImpl } = brevoSimule()
  const h = creerGestionnaire({ fetchImpl, env: ENV })
  for (const corps of [
    { email: 'sans-arobase', prenom: 'Camille' },
    { email: 'a@b', prenom: 'Camille' },
    { email: 'lecteur@example.org', prenom: '' },
    { email: 'lecteur@example.org', prenom: 'Visitez https://spam.test' },
    { email: 'lecteur@example.org', prenom: 'Robot42' },
    { email: 'lecteur@example.org', prenom: 'a'.repeat(51) },
    { email: 'lecteur@example.org' },
    { email: ['lecteur@example.org'], prenom: 'Camille' },
  ]) {
    const r = await h(requete(corps))
    assert.equal(r.statusCode, 400, JSON.stringify(corps))
  }
  assert.equal(appels.length, 0)
  assert.equal((await h(requete({ email: 'lecteur@example.org', prenom: "Marie-Ève D'Arc" }))).statusCode, 200)
})

test('Champ piège rempli : faux succès, rien n\'est transmis à Brevo', async () => {
  const { appels, fetchImpl } = brevoSimule()
  const r = await creerGestionnaire({ fetchImpl, env: ENV })(requete({ ...VALIDE, site: 'https://spam.test' }))
  assert.equal(r.statusCode, 200)
  assert.equal(appels.length, 0)
})

test('Les erreurs de Brevo ne sont jamais relayées et les journaux ne contiennent aucune donnée personnelle', async () => {
  const { fetchImpl } = brevoSimule(401, { message: 'Key not found: détail interne Brevo' })
  const { resultat, lignes } = await avecJournal(() => creerGestionnaire({ fetchImpl, env: ENV })(requete(VALIDE)))
  assert.equal(resultat.statusCode, 502)
  assert.doesNotMatch(resultat.body, /Key not found|Brevo/)
  assert.equal(lignes.length, 1)
  assert.doesNotMatch(lignes.join('\n'), /lecteur|example\.org|Camille|203\.0\.113/)

  const panne = async () => { throw new TypeError('fetch failed for lecteur@example.org') }
  const r2 = await avecJournal(() => creerGestionnaire({ fetchImpl: panne, env: ENV })(requete(VALIDE)))
  assert.equal(r2.resultat.statusCode, 502)
  assert.doesNotMatch(r2.lignes.join('\n'), /lecteur|example\.org/)
})

test('Configuration absente ou invalide : 503 sans appel', async () => {
  const { appels, fetchImpl } = brevoSimule()
  for (const env of [{}, { ...ENV, BREVO_LIST_ID: 'abc' }, { ...ENV, BREVO_DOI_TEMPLATE_ID: 'x' }]) {
    const { resultat } = await avecJournal(() => creerGestionnaire({ fetchImpl, env })(requete(VALIDE)))
    assert.equal(resultat.statusCode, 503)
  }
  assert.equal(appels.length, 0)
})

test('Limite de secours : 5 essais par réseau, puis 20 par instance, sur 10 minutes', async () => {
  let t = 1_000_000
  const { appels, fetchImpl } = brevoSimule()
  const h = creerGestionnaire({ fetchImpl, env: ENV, now: () => t })
  for (let i = 0; i < 5; i++) assert.equal((await h(requete(VALIDE, { ip: '198.51.100.10' }))).statusCode, 200)
  // Même réseau /24 : bloqué.
  const bloque = await h(requete(VALIDE, { ip: '198.51.100.99' }))
  assert.equal(bloque.statusCode, 429)
  assert.equal(bloque.headers['Retry-After'], '600')
  // Autres réseaux : la limite d'instance (20) finit par s'appliquer.
  for (let i = 0; i < 15; i++) assert.equal((await h(requete(VALIDE, { ip: `10.${i}.0.1` }))).statusCode, 200)
  assert.equal((await h(requete(VALIDE, { ip: '10.99.0.1' }))).statusCode, 429)
  assert.equal(appels.length, 20)
  // Dix minutes plus tard, tout repart.
  t += 10 * 60 * 1000
  assert.equal((await h(requete(VALIDE, { ip: '198.51.100.10' }))).statusCode, 200)
})

test('Double opt-in activé par BREVO_DOI_TEMPLATE_ID : confirmation par e-mail avant inscription', async () => {
  const { appels, fetchImpl } = brevoSimule(201)
  const r = await creerGestionnaire({ fetchImpl, env: { ...ENV, BREVO_DOI_TEMPLATE_ID: '12' } })(requete(VALIDE))
  assert.equal(r.statusCode, 200)
  assert.equal(appels[0].url, 'https://api.brevo.com/v3/contacts/doubleOptinConfirmation')
  assert.deepEqual(appels[0].corps, {
    email: VALIDE.email, attributes: { PRENOM: 'Camille' }, includeListIds: [6], templateId: 12,
    redirectionUrl: 'https://leveilmental.fr/merci-inscription/',
  })
})
