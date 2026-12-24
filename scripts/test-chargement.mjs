// node --test scripts/test-chargement.mjs
// Cache, téléchargement en arrière-plan et liens suivis après une publication.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({
  configFile: false, logLevel: 'error',
  optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false, ws: false },
})
after(() => vite.close())
const { suivreLiensApresPublication } = await vite.ssrLoadModule('/src/lib/liensApresPublication.ts')

function essai() {
  const ecoutes = {}, stock = new Map(), ouvertes = []
  const fenetre = {
    location: { origin: 'https://site.test' },
    sessionStorage: { getItem: k => stock.get(k) ?? null, setItem: (k, v) => stock.set(k, v) },
    document: { addEventListener: (nom, f) => { ecoutes[nom] = f } },
    addEventListener: (nom, f) => { ecoutes[nom] = f },
  }
  suivreLiensApresPublication(fenetre, url => ouvertes.push(url))
  const lien = (href, target = '') => ({ closest: () => ({ href, origin: new URL(href).origin, target }) })
  return {
    ouvertes,
    cliquer: (...a) => ecoutes.click({ target: a.length ? lien(...a) : { closest: () => null } }),
    echouer: () => ecoutes['vite:preloadError'](),
  }
}

test('Fichier disparu après une publication : le lien cliqué est ouvert, une seule fois', () => {
  const e = essai()
  e.cliquer('https://site.test/blog/'); e.echouer(); e.echouer()
  assert.deepEqual(e.ouvertes, ['https://site.test/blog/'])
})

test('Sans clic sur un lien du site, la page n’est jamais rechargée', () => {
  const e = essai()
  e.echouer()
  e.cliquer('https://site.test/blog/'); e.cliquer(); e.echouer()
  e.cliquer('https://ailleurs.test/'); e.echouer()
  e.cliquer('https://site.test/blog/', '_blank'); e.echouer()
  assert.deepEqual(e.ouvertes, [])
})

test('Cache long réservé aux fichiers au nom unique et aux polices', async () => {
  const toml = await readFile('netlify.toml', 'utf-8')
  const regle = chemin => toml.match(new RegExp(`for = "${chemin.replace(/[/*.]/g, '\\$&')}"\\s+\\[headers\\.values\\]\\s+Cache-Control = "([^"]+)"`))?.[1]
  assert.match(regle('/assets/*'), /max-age=31536000, immutable/)
  assert.match(regle('/images/*'), /max-age=86400\b/)
  assert.match(regle('/sw.js'), /no-cache/)
  assert.doesNotMatch(regle('/images/*'), /immutable/)
  assert.equal(regle('/*'), undefined)
})
