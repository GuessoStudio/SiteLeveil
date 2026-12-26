// node --test scripts/test-accueil.mjs
// Page d'accueil : contenus réels, sources exactes, bloc Big Five désactivé, formulaire partagé.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { after, test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import react from '@vitejs/plugin-react'

const vite = await createServer({
  configFile: false, logLevel: 'error',
  // SEO.tsx (balises du head) a son propre test : scripts/test-balises-head.mjs.
  plugins: [react(), { name: 'sans-seo', enforce: 'pre', load: id => (id.endsWith('/src/components/SEO.tsx') ? 'export default () => null' : undefined) }],
  resolve: { alias: { '@': new URL('../src', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1') } },
  optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false, ws: false },
})
after(() => vite.close())

const { default: Home } = await vite.ssrLoadModule('/src/pages/Home.tsx')
const { articles } = await vite.ssrLoadModule('/src/data/blog-articles.ts')
const { questions } = await vite.ssrLoadModule('/src/components/accueil/questions.tsx')
const { MemoryRouter } = await vite.ssrLoadModule('react-router-dom')
const html = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Home)))

const sourceDe = slug => {
  const sitemap = readFileSync('scripts/generate-sitemap.mjs', 'utf-8')
  return readFileSync(sitemap.match(new RegExp(`/blog/${slug}/",\\s*file: "([^"]+)"`))[1], 'utf-8')
}

test('Univers : le nombre d’articles est calculé et couvre tout le blog', () => {
  const nombres = [...html.matchAll(/class="nombre">(\d+) articles/g)].map(m => Number(m[1]))
  assert.equal(nombres.length, 4)
  assert.equal(nombres.reduce((a, b) => a + b), articles.length)
  assert.match(html, new RegExp(`Voir les ${articles.length} articles`))
})

test('Nombre de sources affiché : celui de la bibliographie de l’article', () => {
  const affiches = [...html.matchAll(/href="\/blog\/([a-z0-9-]+)\/"(?:(?!<\/a>).)*?(\d+) sources/g)]
  assert.equal(affiches.length, 4)
  for (const [, slug, nombre] of affiches) {
    const numeros = [...sourceDe(slug).matchAll(/^\s*(?:<li[^>]*>)?\s*\[(\d+)\]/gm)].map(m => Number(m[1]))
    assert.equal(Math.max(...numeros), Number(nombre), slug)
  }
})

test('Questions : chaque article et chaque DOI cités existent dans l’article résumé', () => {
  for (const { article, sources } of questions) {
    assert.ok(articles.some(a => a.slug === article.slug), article.slug)
    const texte = sourceDe(article.slug)
    for (const { doi } of sources) if (doi) assert.ok(texte.toLowerCase().includes(doi.toLowerCase()), doi)
  }
})

test('Asch : périmètre du chiffre et limite de la démonstration indiqués', () => {
  assert.match(html, /Sur ces essais, 36,8\u00a0% des réponses des 123 participants/)
  assert.match(html, /elle ne mesure pas votre\s+conformisme/)
})

test('Bloc Big Five désactivé, fiches à réviser et espace bêta absents', () => {
  assert.doesNotMatch(html, /test-personnalite-big-five|class="big"|BFAS/)
  assert.doesNotMatch(html, /CNV|SMART\+|neuro-journal/i)
})

test('Fichiers liés présents', () => {
  for (const [, chemin] of html.matchAll(/(?:src|href)="(\/(?:images|Downloads)\/[^"]+)"/g)) {
    assert.ok(existsSync('public' + chemin), chemin)
  }
})

test('Liens « /#newsletter » des articles : la cible existe', () => {
  assert.equal(html.match(/id="newsletter"/g)?.length, 1)
})

test('Newsletter : case non cochée, placée avant le bouton', () => {
  const formulaire = html.match(/<form[\s\S]*?<\/form>/)[0]
  const caseNl = formulaire.match(/<input[^>]*type="checkbox"[^>]*>/)
  assert.ok(caseNl && !/checked/.test(caseNl[0]))
  assert.ok(formulaire.indexOf('type="checkbox"') < formulaire.indexOf('type="submit"'))
})

test('Polices de l’accueil déclarées une seule fois, dans index.html : le texte ne bouge pas au chargement', () => {
  const feuilles = readFileSync('src/index.css', 'utf-8') + readFileSync('src/styles/accueil.css', 'utf-8')
  const page = readFileSync('index.html', 'utf-8')
  for (const police of ['cormorant-garamond-normal.woff2', "font-family: 'Inter Accueil'", "font-family: 'Cormorant Secours'", "font-family: 'Inter Secours'"]) {
    assert.ok(page.includes(police), police)
    assert.ok(!feuilles.includes(police), police)
  }
})
