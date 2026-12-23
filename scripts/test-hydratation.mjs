// node --test scripts/test-hydratation.mjs
// Le premier rendu du navigateur doit être identique au HTML pré-rendu. Sinon React
// refait la page (erreurs 418, 421, 423) et le texte disparaît un instant.
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import { after, test } from 'node:test'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { Route, Routes } from 'react-router-dom'
import { StaticRouter } from 'react-router-dom/server.js'
import { createServer } from 'vite'

const vite = await createServer({
  configFile: false, logLevel: 'error', esbuild: { jsx: 'automatic' },
  ssr: { noExternal: ['react-helmet-async'] }, // comme vite.config.ts
  optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false, ws: false },
})
after(() => vite.close())
// SEO.tsx utilise Head de vite-react-ssg : il lui faut le fournisseur de la même copie.
const { HelmetProvider } = createRequire(import.meta.resolve('vite-react-ssg'))('react-helmet-async')

test('Un article préchargé est pré-rendu sans frontière Suspense', async () => {
  const { loadedArticles, preloadArticle } = await vite.ssrLoadModule('/src/content/index.ts')
  const { default: Article } = await vite.ssrLoadModule('/src/pages/Article.tsx')
  const slug = 'systeme-limbique-cerveau-emotionnel'
  await preloadArticle(slug)
  await preloadArticle('inconnu')
  assert.deepEqual(Object.keys(loadedArticles), [slug])
  const html = renderToString(createElement(HelmetProvider, { context: {} },
    createElement(StaticRouter, { location: `/blog/${slug}` },
      createElement(Routes, null, createElement(Route, { path: '/blog/:slug', element: createElement(Article) })))))
  assert.match(html, /<h1/)
  assert.doesNotMatch(html, /<!--\$/)
})

test('Au pré-rendu, un article impossible à charger arrête le build', async () => {
  const { articlesBySlug, preloadArticle } = await vite.ssrLoadModule('/src/content/index.ts')
  const slug = 'biais-cognitifs-liste-psychologie'
  articlesBySlug[slug].load = () => Promise.reject(new Error('module absent'))
  await assert.rejects(preloadArticle(slug), /module absent/)
})

test('useHydrated vaut false au pré-rendu', async () => {
  const { useHydrated } = await vite.ssrLoadModule('/src/hooks/useHydrated.ts')
  assert.equal(renderToString(createElement(() => String(useHydrated()))), 'false')
})

test('Les dates des articles et des cartes ne dépendent pas du fuseau du visiteur', async () => {
  const articles = (await readdir('src/articles')).filter(f => f.endsWith('.tsx')).map(f => path.join('src/articles', f))
  for (const f of [...articles, 'src/pages/Blog/RejetSocial.tsx', 'src/components/ui/ArticleCard.tsx']) {
    for (const [appel] of (await readFile(f, 'utf8')).matchAll(/toLocaleDateString\([^)]*\)/g)) {
      assert.match(appel, /timeZone: ['"]UTC['"]/, `${f} : ${appel}`)
    }
  }
})
