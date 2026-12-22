// node --test scripts/test-categories-blog.mjs
// Chaque lien « /blog/?category=… » du site doit mener à une liste d'articles non vide.
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({
  configFile: false, logLevel: 'error',
  optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false, ws: false },
})
after(() => vite.close())
const { blogCategories, categoryFromParam } = await vite.ssrLoadModule('/src/lib/blogCategories.ts')
const { articles } = await vite.ssrLoadModule('/src/data/blog-articles.ts')

test('Les liens de catégorie du code mènent à des articles', async () => {
  const fichiers = (await readdir('src', { recursive: true })).filter(f => /\.tsx?$/.test(f))
  const valeurs = new Set()
  for (const f of fichiers) {
    for (const [, v] of (await readFile(path.join('src', f), 'utf8')).matchAll(/\/blog\/?\?category=([^`"'$&]+)/g)) valeurs.add(v)
  }
  assert.ok(valeurs.size >= 4)
  for (const v of valeurs) {
    const categorie = categoryFromParam(decodeURIComponent(v))
    assert.notEqual(categorie, 'Tous', v)
    assert.ok(articles.some(a => a.category === categorie), v)
  }
})

test('Toutes les écritures d’une catégorie sont reconnues', () => {
  for (const c of blogCategories) {
    for (const v of [c, c.toLowerCase(), c.toLowerCase().replaceAll(' ', '-')]) assert.equal(categoryFromParam(v), c)
  }
  assert.equal(categoryFromParam('developpement-personnel'), 'Développement Personnel')
})

test('Une valeur absente ou inconnue affiche tous les articles', () => {
  for (const v of [null, '', 'inconnue', '<script>']) assert.equal(categoryFromParam(v), 'Tous')
})

test('Chaque article appartient à une catégorie du blog', () => {
  for (const a of articles) assert.ok(blogCategories.includes(a.category), a.slug)
})
