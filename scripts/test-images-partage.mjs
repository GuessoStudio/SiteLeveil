import test from 'node:test'
import assert from 'node:assert/strict'
import { defautsImages } from './verifier-images-partage.mjs'

const page = (url) => `<meta property="og:image" content="${url}"/><meta name="twitter:image" content="${url}"/>`
const existe = (p) => p === '/images/og/article.jpg'

test('accepte une image présente, en production comme en prévisualisation', () => {
  for (const h of ['leveilmental.fr', 'siteleveil.netlify.app', 'deploy-preview-50--siteleveil.netlify.app'])
    assert.deepEqual(defautsImages(page(`https://${h}/images/og/article.jpg`), existe), [])
})
test("refuse l'ancienne adresse /og, un fichier absent, un site externe et une balise manquante", () => {
  assert.equal(defautsImages(page('https://leveilmental.fr/og?title=Test&amp;tag=X'), existe).length, 2)
  assert.match(defautsImages(page('https://leveilmental.fr/images/og/absente.jpg'), existe)[0], /introuvable/)
  assert.match(defautsImages(page('https://og-image.vercel.app/Test.png'), existe)[0], /externe/)
  assert.deepEqual(defautsImages('', existe), ['og:image absente', 'twitter:image absente'])
})
