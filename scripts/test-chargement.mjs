// node --test scripts/test-chargement.mjs
// Cache, téléchargement en arrière-plan et liens suivis après une publication.
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, test } from 'node:test'
import { createServer } from 'vite'
import { reglesCache } from './regles-cache.mjs'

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

test('Cache long : un fichier existant à la fois, jamais un dossier entier', async () => {
  const dist = await mkdtemp(path.join(tmpdir(), 'leveil-cache-'))
  try {
    for (const f of ['assets/app-abc.js', 'fonts/inter.woff2', 'images/articles/a.webp', 'sw.js', 'index.html']) {
      await mkdir(path.dirname(path.join(dist, f)), { recursive: true })
      await writeFile(path.join(dist, f), '')
    }
    const { texte, nombre } = reglesCache(dist)
    assert.equal(nombre, 3)
    assert.match(texte, /^\/assets\/app-abc\.js\n {2}Cache-Control: public, max-age=31536000, immutable$/m)
    assert.match(texte, /^\/images\/articles\/a\.webp\n {2}Cache-Control: public, max-age=86400,/m)
    assert.doesNotMatch(texte, /\*|sw\.js|index\.html/)
  } finally {
    await rm(dist, { recursive: true })
  }
  // Une règle par dossier donnerait la même durée aux erreurs 404.
  assert.doesNotMatch(await readFile('netlify.toml', 'utf-8'), /for = "\/(assets|fonts|images)\//)
})
