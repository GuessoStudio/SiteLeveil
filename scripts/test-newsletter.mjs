import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

// Teste netlify/functions/subscribe.ts sans réseau : l'appel à Brevo est simulé
// et les adresses utilisées sont fictives (domaine réservé example.org).
const loader = await createServer({ configFile: false, optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false } })
after(() => loader.close())
const { creerGestionnaire, reseauDe } = await loader.ssrLoadModule('/netlify/functions/subscribe.ts')
const { emailValide, normaliserEmail, prenomRetenu, MESSAGE_EMAIL_INVALIDE, MESSAGE_EMAIL_REFUSE } = await loader.ssrLoadModule('/src/lib/inscription.ts')

const ENV = { BREVO_API_KEY: 'cle-fictive-de-test', BREVO_LIST_ID: '6', BREVO_GUIDE_LIST_ID: '9' }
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

const VALIDE = { email: 'lecteur@example.org', prenom: 'Camille', newsletter: true }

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

test('E-mail invalide ou prénom d\'un autre type : refus sans appel à Brevo, message explicite', async () => {
  const { appels, fetchImpl } = brevoSimule()
  const h = creerGestionnaire({ fetchImpl, env: ENV })
  for (const email of ['sans-arobase', 'a@b', ['lecteur@example.org'], 'lecteur@exämple.fr', 'lecteur@example,org', 'lecteur@example.org.', 'lecteur@example.c', 'lec\u200Bteur@example.org', 'lec\u200Dteur@example.org', '', 'a'.repeat(250) + '@example.org']) {
    for (const newsletter of [true, false]) {
      const r = await h(requete({ email, prenom: 'Camille', newsletter }))
      assert.equal(r.statusCode, 400, JSON.stringify(email))
      assert.deepEqual(JSON.parse(r.body), { error: MESSAGE_EMAIL_INVALIDE, champ: 'email' })
    }
  }
  for (const prenom of [42, ['Camille'], { a: 1 }, true]) {
    const r = await h(requete({ email: VALIDE.email, prenom }))
    assert.equal(r.statusCode, 400, JSON.stringify(prenom))
    assert.deepEqual(JSON.parse(r.body), { error: 'Requête invalide' })
  }
  assert.equal(appels.length, 0)
})

test('Prénoms légitimes : apostrophes, traits d\'union et espaces normalisés, avec ou sans newsletter', async () => {
  const cas = [
    ["Marie-Ève D'Arc", "Marie-Ève D'Arc"],
    ['N\u2019Diaye', "N'Diaye"],
    ['O\u2018Brien', "O'Brien"],
    ['Jean\u2010Pierre', 'Jean-Pierre'],
    ['Anne\u2013Sophie', 'Anne-Sophie'],
    ['  Zoé   Élise  ', 'Zoé Élise'],
    ['Zoe\u0301', 'Zoé'],
    ['Søren', 'Søren'], ['Łukasz', 'Łukasz'], ['Ἀλέξανδρος', 'Ἀλέξανδρος'],
    ['Владимир', 'Владимир'], ['محمد', 'محمد'], ['美咲', '美咲'], ['J.-B.', 'J.-B.'],
    ['Ma\u00A0rie', 'Ma rie'], ['Ca\u200Bmille', 'Camille'],
  ]
  for (const newsletter of [true, false]) {
    const { appels, fetchImpl } = brevoSimule(201)
    const h = creerGestionnaire({ fetchImpl, env: ENV })
    for (const [saisie] of cas) {
      const r = await h(requete({ email: VALIDE.email, prenom: saisie, newsletter }, { ip: '198.51.' + appels.length + '.1' }))
      assert.equal(r.statusCode, 200, saisie)
      assert.deepEqual(JSON.parse(r.body), { success: true }, saisie)
    }
    assert.deepEqual(appels.map(a => a.corps.attributes?.PRENOM), cas.map(([, attendu]) => attendu))
    for (const appel of appels) assert.deepEqual(appel.corps.listIds, [newsletter ? 6 : 9])
  }
})

test('Prénom invalide : ignoré, inscription maintenue, rien de la saisie transmis ni journalisé', async () => {
  const invalides = ['Robot42', 'Visitez https://spam.test', '<script>alert(1)</script>', 'Camille 😀', 'Anne_Sophie', 'Jean (test)', '1Marie', "'Camille", 'a'.repeat(51), 'Bob\u0000', 'Robert); DROP TABLE contacts;--']
  for (const newsletter of [true, false]) {
    const { appels, fetchImpl } = brevoSimule(201)
    const h = creerGestionnaire({ fetchImpl, env: ENV })
    const { lignes } = await avecJournal(async () => {
      for (const prenom of invalides) {
        const r = await h(requete({ email: VALIDE.email, prenom, newsletter }, { ip: '198.51.' + appels.length + '.1' }))
        assert.equal(r.statusCode, 200, prenom)
        assert.deepEqual(JSON.parse(r.body), { success: true, prenomIgnore: true }, prenom)
      }
    })
    assert.equal(appels.length, invalides.length)
    for (const appel of appels) assert.deepEqual(appel.corps, { email: VALIDE.email, listIds: [newsletter ? 6 : 9], updateEnabled: true })
    assert.deepEqual(lignes, [])
  }
})

test('Adresse normalisée avant envoi : espaces et caractères invisibles de bord retirés', async () => {
  const { appels, fetchImpl } = brevoSimule(201)
  const h = creerGestionnaire({ fetchImpl, env: ENV })
  assert.equal((await h(requete({ email: '  \uFEFFlecteur@example.org\u200B ', newsletter: false }))).statusCode, 200)
  assert.equal(appels[0].corps.email, 'lecteur@example.org')
})

test('Adresse légitime : transmise telle que saisie, au caractère près', async () => {
  const { appels, fetchImpl } = brevoSimule(201)
  const h = creerGestionnaire({ fetchImpl, env: ENV })
  const adresses = ['Jean.Dupont+Guide@Example.org', "o'brien@example.org", 'o\u2019brien@example.org', 'zoe\u0301@example.org', 'a_b-c@sous.example.org']
  for (const [i, email] of adresses.entries()) assert.equal((await h(requete({ email }, { ip: '198.51.' + i + '.1' }))).statusCode, 200)
  assert.deepEqual(appels.map(a => a.corps.email), adresses)
})

test('Refus 400 de Brevo : l\'adresse n\'est mise en cause que si Brevo la désigne', async () => {
  const appel = async (corps, options = {}) => {
    const { fetchImpl } = brevoSimule(400, corps)
    const { resultat, lignes } = await avecJournal(() => creerGestionnaire({ fetchImpl, env: ENV, ...options })(requete(VALIDE)))
    return { statut: resultat.statusCode, corps: JSON.parse(resultat.body), lignes }
  }
  for (const message of ['Invalid email address', 'email is not valid in request body', `Invalid email address: ${VALIDE.email}`]) {
    const r = await appel({ code: 'invalid_parameter', message })
    assert.equal(r.statut, 400, message)
    assert.deepEqual(r.corps, { error: MESSAGE_EMAIL_REFUSE, champ: 'email' })
    assert.deepEqual(r.lignes, ['subscribe : Brevo a répondu 400 invalid_parameter'])
  }
  for (const corps of [
    { code: 'invalid_parameter', message: 'List ID does not exist' },
    { code: 'invalid_parameter', message: 'Invalid email template id' },
    { code: 'invalid_parameter', message: 'Invalid attribute PRENOM' },
    { code: 'missing_parameter', message: 'email is missing' },
    { code: 'duplicate_parameter', message: 'Contact already exist' },
    { code: VALIDE.email, message: VALIDE.email }, {}, null,
  ]) {
    const r = await appel(corps)
    assert.equal(r.statut, 502, JSON.stringify(corps))
    assert.deepEqual(r.corps, { error: 'Inscription momentanément indisponible.' })
    assert.doesNotMatch(r.lignes.join(), /@/)
  }
})

test('Règles partagées : le formulaire et le serveur utilisent le même module', async () => {
  const fs = await import('node:fs')
  const formulaire = fs.readFileSync('src/components/GuideSignupForm.tsx', 'utf8')
  const serveur = fs.readFileSync('netlify/functions/subscribe.ts', 'utf8')
  assert.match(formulaire, /from '\.\.\/lib\/inscription'/)
  assert.match(serveur, /from '\.\.\/\.\.\/src\/lib\/inscription'/)
  assert.doesNotMatch(serveur, /const (EMAIL|PRENOM) = /)
  assert.equal(emailValide(normaliserEmail(' Lecteur@Example.ORG ')), true)
  assert.equal(prenomRetenu('N\u2019Diaye'), "N'Diaye")
  assert.equal(prenomRetenu('Robot42'), '')
})

test('Prénom facultatif : absent ou vide, il n\'est pas transmis à Brevo', async () => {
  const { appels, fetchImpl } = brevoSimule(201)
  const h = creerGestionnaire({ fetchImpl, env: ENV })
  for (const corps of [{ email: VALIDE.email, newsletter: true }, { email: VALIDE.email, prenom: '  ', newsletter: true }]) {
    assert.equal((await h(requete(corps))).statusCode, 200)
  }
  for (const appel of appels) assert.deepEqual(appel.corps, { email: VALIDE.email, listIds: [6], updateEnabled: true })
})

test('Guide sans newsletter : liste du guide seule, jamais celle de la newsletter', async () => {
  const { appels, fetchImpl } = brevoSimule(201)
  const h = creerGestionnaire({ fetchImpl, env: ENV })
  // Case non cochée, champ absent ou valeur autre que le booléen true : guide seul.
  for (const newsletter of [false, undefined, 'true', 1]) {
    const r = await h(requete({ email: VALIDE.email, prenom: 'Camille', newsletter }))
    assert.equal(r.statusCode, 200)
  }
  assert.equal(appels.length, 4)
  for (const appel of appels) assert.deepEqual(appel.corps.listIds, [9])
  assert.deepEqual((await (async () => { await h(requete(VALIDE)); return appels[4].corps.listIds })()), [6])
})

test('Listes mal configurées : 503 pour toute demande, sans aucun repli', async () => {
  const { appels, fetchImpl } = brevoSimule(201)
  const { BREVO_GUIDE_LIST_ID, ...sansGuide } = ENV
  const { BREVO_LIST_ID, ...sansNewsletter } = ENV
  for (const env of [
    sansGuide, sansNewsletter,
    { ...ENV, BREVO_GUIDE_LIST_ID: 'abc' }, { ...ENV, BREVO_GUIDE_LIST_ID: '0' }, { ...ENV, BREVO_GUIDE_LIST_ID: '9 ' },
    { ...ENV, BREVO_LIST_ID: '-6' }, { ...ENV, BREVO_LIST_ID: '6.5' },
    // Même liste pour les deux choix : refusé, sinon le guide seul abonnerait à la newsletter.
    { ...ENV, BREVO_GUIDE_LIST_ID: '6' }, { ...ENV, BREVO_GUIDE_LIST_ID: '06' },
  ]) {
    for (const newsletter of [true, false]) {
      const { resultat } = await avecJournal(() => creerGestionnaire({ fetchImpl, env })(requete({ email: VALIDE.email, newsletter })))
      assert.equal(resultat.statusCode, 503, JSON.stringify(env) + ' ' + newsletter)
    }
  }
  assert.equal(appels.length, 0)
})

test('Adresse déjà inscrite ou ancien désabonné : guide seul sans toucher à la newsletter', async () => {
  // Brevo répond 204 quand un contact existant est mis à jour (updateEnabled).
  for (const doi of [undefined, '12']) {
    const { appels, fetchImpl } = brevoSimule(204)
    const env = doi ? { ...ENV, BREVO_DOI_TEMPLATE_ID: doi } : ENV
    const h = creerGestionnaire({ fetchImpl, env })
    // Même adresse : d'abord guide et newsletter, puis guide seul, puis de nouveau guide seul.
    for (const newsletter of [true, false, false]) {
      assert.equal((await h(requete({ email: VALIDE.email, newsletter }))).statusCode, 200)
    }
    const listes = appels.map(a => a.corps.listIds ?? a.corps.includeListIds)
    assert.deepEqual(listes, [[6], [9], [9]])
    for (const appel of appels.slice(1)) {
      // Jamais de liste newsletter, ni de retrait de liste, ni de levée de désinscription.
      assert.doesNotMatch(JSON.stringify(appel.corps), /"6"|\b6\b|emailBlacklisted|unlinkListIds|smsBlacklisted/)
    }
  }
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
  for (const env of [{}, { ...ENV, BREVO_LIST_ID: 'abc' }, { ...ENV, BREVO_DOI_TEMPLATE_ID: 'x' }, { ...ENV, BREVO_DOI_TEMPLATE_ID: '0' }]) {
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
  assert.deepEqual(JSON.parse(r.body), { success: true, confirmation: true })
  assert.equal(appels[0].url, 'https://api.brevo.com/v3/contacts/doubleOptinConfirmation')
  assert.deepEqual(appels[0].corps, {
    email: VALIDE.email, attributes: { PRENOM: 'Camille' }, includeListIds: [6], templateId: 12,
    redirectionUrl: 'https://leveilmental.fr/merci-inscription/',
  })
})

test('Double opt-in, guide seul : confirmation vers la liste du guide uniquement', async () => {
  const { appels, fetchImpl } = brevoSimule(201)
  const r = await creerGestionnaire({ fetchImpl, env: { ...ENV, BREVO_DOI_TEMPLATE_ID: '12' } })(requete({ email: VALIDE.email, newsletter: false }))
  assert.equal(r.statusCode, 200)
  assert.deepEqual(appels[0].corps, {
    email: VALIDE.email, includeListIds: [9], templateId: 12,
    redirectionUrl: 'https://leveilmental.fr/merci-inscription/',
  })
})

// Limiteur persistant (Supabase simulé : aucune connexion réseau).
const SUPA = {
  LEVEIL_ANALYTICS_SUPABASE_URL: 'https://projetfictif.supabase.co',
  LEVEIL_ANALYTICS_SERVER_KEY: 'sb_secret_cle-fictive-de-test',
  LEVEIL_ANALYTICS_RATE_KEY: 'ab'.repeat(32),
}

function servicesSimules(limiteur) {
  const appels = { rpc: [], brevo: [] }
  const fetchImpl = async (url, init) => {
    if (url.startsWith(SUPA.LEVEIL_ANALYTICS_SUPABASE_URL)) {
      appels.rpc.push({ url, init, corps: JSON.parse(init.body) })
      const r = typeof limiteur === 'function' ? limiteur() : limiteur
      if (r instanceof Error) throw r
      return { ok: r.status >= 200 && r.status < 300, status: r.status, json: async () => r.verdict }
    }
    appels.brevo.push({ url, corps: JSON.parse(init.body) })
    return { ok: true, status: 201, json: async () => ({}) }
  }
  return { appels, fetchImpl }
}

test('Limiteur persistant : seules des empreintes HMAC partent vers Supabase, avant Brevo', async () => {
  const { appels, fetchImpl } = servicesSimules({ status: 200, verdict: 'ok' })
  const h = creerGestionnaire({ fetchImpl, env: { ...ENV, ...SUPA } })
  assert.equal((await h(requete(VALIDE, { ip: '203.0.113.7' }))).statusCode, 200)
  assert.equal((await h(requete({ email: 'LECTEUR@Example.org', prenom: 'Camille', newsletter: true }, { ip: '203.0.113.200' }))).statusCode, 200)
  assert.equal((await h(requete(VALIDE, { ip: '198.51.100.7' }))).statusCode, 200)
  assert.equal(appels.rpc.length, 3)
  assert.equal(appels.brevo.length, 3)
  const [a, b, c] = appels.rpc.map(x => x.corps)
  assert.equal(appels.rpc[0].url, 'https://projetfictif.supabase.co/rest/v1/rpc/newsletter_check_attempt')
  assert.equal(appels.rpc[0].init.redirect, 'error')
  for (const corps of [a, b, c]) {
    assert.deepEqual(Object.keys(corps).sort(), ['p_network', 'p_recipient'])
    assert.match(corps.p_network, /^[0-9a-f]{64}$/)
    assert.match(corps.p_recipient, /^[0-9a-f]{64}$/)
  }
  // Même réseau /24 et même adresse (casse ignorée) : mêmes empreintes ; autre réseau : autre empreinte.
  assert.equal(a.p_network, b.p_network)
  assert.equal(a.p_recipient, b.p_recipient)
  assert.notEqual(a.p_network, c.p_network)
  // Empreintes à clé : différentes d'un simple SHA-256 de l'adresse ou du réseau.
  const { createHash } = await import('node:crypto')
  assert.notEqual(a.p_recipient, createHash('sha256').update('lecteur@example.org').digest('hex'))
  assert.notEqual(a.p_network, createHash('sha256').update('203.0.113').digest('hex'))
  const brut = JSON.stringify(appels.rpc.map(x => x.corps))
  assert.doesNotMatch(brut, /lecteur|example|Camille|203\.0\.113|198\.51/i)
})

test('Limiteur persistant : limite atteinte, coupure ou panne bloquent l\'envoi à Brevo', async () => {
  for (const [limiteur, statut] of [
    [{ status: 200, verdict: 'network' }, 429], [{ status: 200, verdict: 'recipient' }, 429], [{ status: 200, verdict: 'day' }, 429],
    [{ status: 200, verdict: 'off' }, 503], [{ status: 200, verdict: 'invalid' }, 503], [{ status: 500 }, 503],
    [{ status: 401 }, 503], [new TypeError('fetch failed for lecteur@example.org'), 503],
  ]) {
    const { appels, fetchImpl } = servicesSimules(limiteur)
    const { resultat, lignes } = await avecJournal(() => creerGestionnaire({ fetchImpl, env: { ...ENV, ...SUPA } })(requete(VALIDE)))
    assert.equal(resultat.statusCode, statut, JSON.stringify(limiteur))
    if (statut === 429) assert.equal(resultat.headers['Retry-After'], '3600')
    assert.equal(appels.brevo.length, 0)
    assert.doesNotMatch(lignes.join('\n') + resultat.body, /lecteur|example\.org|Camille|203\.0\.113|sb_secret/)
  }
})

test('Migration non appliquée (404) : limite en mémoire, signalée une seule fois', async () => {
  const { appels, fetchImpl } = servicesSimules({ status: 404 })
  const h = creerGestionnaire({ fetchImpl, env: { ...ENV, ...SUPA } })
  const { resultat, lignes } = await avecJournal(async () => {
    const premiers = []
    for (let i = 0; i < 6; i++) premiers.push((await h(requete(VALIDE, { ip: '192.0.2.10' }))).statusCode)
    return premiers
  })
  assert.deepEqual(resultat, [200, 200, 200, 200, 200, 429])
  assert.equal(appels.brevo.length, 5)
  assert.equal(lignes.length, 1)
  assert.match(lignes[0], /limiteur persistant absent/)
})

test('Réseau canonique : écritures IPv4 et IPv6 équivalentes, même réseau', async () => {

  const memes = [
    ['2001:db8:abcd::1', '2001:0DB8:ABCD:0000:0000:0000:0000:0002', '[2001:db8:abcd:0:ffff::9]', '2001:db8:abcd::1%eth0'],
    ['203.0.113.7', '203.0.113.250', '::ffff:203.0.113.9', '::FFFF:cb00:7101', '0:0:0:0:0:ffff:203.0.113.1'],
    ['::1', '0:0:0:0:0:0:0:1'],
  ]
  for (const groupe of memes) assert.equal(new Set(groupe.map(reseauDe)).size, 1, groupe.join(' '))
  assert.equal(reseauDe('2001:db8:abcd::1'), 'v6:2001:db8:abcd::/48')
  assert.equal(reseauDe('203.0.113.7'), 'v4:203.0.113.0/24')
  assert.notEqual(reseauDe('2001:db8:abce::1'), reseauDe('2001:db8:abcd::1'))
  assert.equal(reseauDe('2001:db8::1'), reseauDe('2001:db8:0:1::1'), 'même /48')
  assert.notEqual(reseauDe('2001:db8::1'), reseauDe('2001:db8:1::1'), '/48 différents')
  for (const x of ['', 'inconnue', '999.1.1.1', '1.2.3', 'abc::xyz', '2001:db8::1::2']) assert.equal(reseauDe(x), 'inconnue')
})

test('Mode strict (après mise en service) : limiteur absent ou non configuré, inscription refusée', async () => {
  for (const [env, limiteur] of [[{ ...ENV, ...SUPA, NEWSLETTER_LIMITEUR_STRICT: '1' }, { status: 404 }],
    [{ ...ENV, NEWSLETTER_LIMITEUR_STRICT: '1' }, { status: 200, verdict: 'ok' }]]) {
    const { appels, fetchImpl } = servicesSimules(limiteur)
    const { resultat } = await avecJournal(() => creerGestionnaire({ fetchImpl, env })(requete(VALIDE)))
    assert.equal(resultat.statusCode, 503)
    assert.equal(appels.brevo.length, 0)
  }
  const { appels, fetchImpl } = servicesSimules({ status: 200, verdict: 'ok' })
  const r = await creerGestionnaire({ fetchImpl, env: { ...ENV, ...SUPA, NEWSLETTER_LIMITEUR_STRICT: '1' } })(requete(VALIDE))
  assert.equal(r.statusCode, 200)
  assert.equal(appels.brevo.length, 1)
})

test('Limiteur non configuré ou mal configuré : aucun appel à Supabase', async () => {
  for (const env of [ENV, { ...ENV, ...SUPA, LEVEIL_ANALYTICS_SUPABASE_URL: 'https://exemple.test' },
    { ...ENV, ...SUPA, LEVEIL_ANALYTICS_RATE_KEY: 'court' }, { ...ENV, ...SUPA, LEVEIL_ANALYTICS_SERVER_KEY: '' }]) {
    const { appels, fetchImpl } = servicesSimules({ status: 200, verdict: 'network' })
    assert.equal((await creerGestionnaire({ fetchImpl, env })(requete(VALIDE))).statusCode, 200)
    assert.equal(appels.rpc.length, 0)
    assert.equal(appels.brevo.length, 1)
  }
})

test('Champ piège, données invalides ou configuration Brevo absente : le limiteur n\'est pas sollicité', async () => {
  const { appels, fetchImpl } = servicesSimules({ status: 200, verdict: 'ok' })
  const h = creerGestionnaire({ fetchImpl, env: { ...ENV, ...SUPA } })
  assert.equal((await h(requete({ ...VALIDE, site: 'x' }))).statusCode, 200)
  assert.equal((await h(requete({ email: 'invalide', prenom: 'Camille' }))).statusCode, 400)
  const { resultat } = await avecJournal(() => creerGestionnaire({ fetchImpl, env: SUPA })(requete(VALIDE)))
  assert.equal(resultat.statusCode, 503)
  assert.equal(appels.rpc.length, 0)
})
