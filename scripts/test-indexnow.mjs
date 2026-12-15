import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import {
  HOST, KEY, KEY_LOCATION, ENDPOINT, MAX_URLS,
  normaliserUrls, urlsDuSitemap, construireRequete, notifier,
} from './indexnow.mjs'

test('La clé respecte le protocole et le fichier public la contient exactement', async () => {
  assert.match(KEY, /^[a-zA-Z0-9-]{8,128}$/)
  assert.equal(await readFile(`public/${KEY}.txt`, 'utf8'), KEY)
  assert.equal(KEY_LOCATION, `https://${HOST}/${KEY}.txt`)
})

test('Seules les URL https du site sont retenues, sans doublon', () => {
  const { acceptees, refusees } = normaliserUrls([
    'https://leveilmental.fr/blog/',
    'https://leveilmental.fr/blog/',
    ' https://leveilmental.fr/a-propos/ ',
    'http://leveilmental.fr/blog/',
    'https://exemple.com/page',
    'https://sous.leveilmental.fr/',
    'https://leveilmental.fr/blog/#ancre',
    'pas une url',
  ])
  assert.deepEqual(acceptees, ['https://leveilmental.fr/blog/', 'https://leveilmental.fr/a-propos/'])
  assert.equal(refusees.length, 5)
})

test('Paramètres, port et URL absentes du sitemap sont refusés', () => {
  const canoniques = new Set(['https://leveilmental.fr/blog/', 'https://leveilmental.fr/a-propos/'])
  const { acceptees, refusees } = normaliserUrls([
    'https://leveilmental.fr/blog/',
    'https://leveilmental.fr/blog/?utm_source=x',
    'https://leveilmental.fr/blog/?',
    'https://leveilmental.fr/a-propos/?email=lecteur@example.org',
    'https://leveilmental.fr:8443/blog/',
    'https://leveilmental.fr/admin/analytics/',
    'https://leveilmental.fr/api/leveil-analytics/report',
    'https://leveilmental.fr/blog',
  ], canoniques)
  assert.deepEqual(acceptees, ['https://leveilmental.fr/blog/'])
  assert.equal(refusees.length, 7)
})

test('Au-delà de 10 000 URL, l\'envoi doit être découpé', () => {
  const urls = Array.from({ length: MAX_URLS + 1 }, (_, i) => `https://leveilmental.fr/p${i}/`)
  assert.throws(() => normaliserUrls(urls), /découper/)
})

test('Toutes les URL du sitemap appartiennent au site', async () => {
  const urls = urlsDuSitemap(await readFile('public/sitemap.xml', 'utf8'))
  assert.ok(urls.length > 0)
  const { acceptees, refusees } = normaliserUrls(urls)
  assert.equal(refusees.length, 0)
  assert.equal(acceptees.length, urls.length)
})

test('La requête suit le format JSON du protocole', () => {
  const { url, init } = construireRequete(['https://leveilmental.fr/blog/'])
  assert.equal(url, ENDPOINT)
  assert.equal(init.method, 'POST')
  assert.deepEqual(JSON.parse(init.body), {
    host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList: ['https://leveilmental.fr/blog/'],
  })
})

test('Par défaut, aucune requête réseau n\'est émise', async () => {
  const interdit = () => { throw new Error('appel réseau interdit en simulation') }
  const r = await notifier(['https://leveilmental.fr/blog/'], { fetchImpl: interdit })
  assert.equal(r.simule, true)
})

test('En envoi réel, la clé en ligne est vérifiée avant de notifier', async () => {
  const appels = []
  const faux = async (url, init) => {
    appels.push(url)
    if (url === KEY_LOCATION) return { ok: true, status: 200, text: async () => KEY }
    assert.equal(JSON.parse(init.body).urlList.length, 1)
    return { status: 202 }
  }
  const r = await notifier(['https://leveilmental.fr/blog/'], { envoyer: true, fetchImpl: faux })
  assert.deepEqual(appels, [KEY_LOCATION, ENDPOINT])
  assert.equal(r.statut, 202)
})

test('Si la clé n\'est pas encore en ligne, rien n\'est envoyé à IndexNow', async () => {
  const appels = []
  const faux = async url => { appels.push(url); return { ok: false, status: 404, text: async () => '' } }
  await assert.rejects(notifier(['https://leveilmental.fr/blog/'], { envoyer: true, fetchImpl: faux }), /Publier d'abord/)
  assert.deepEqual(appels, [KEY_LOCATION])
})

test('Sans URL valide, le script refuse de notifier', async () => {
  await assert.rejects(notifier([]), /Aucune URL/)
})
