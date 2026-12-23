import test from 'node:test'
import assert from 'node:assert/strict'
import { defautsHead } from './verifier-balises-head.mjs'

const URL_PAGE = 'https://leveilmental.fr/blog/article/'
const IMAGE = 'https://leveilmental.fr/images/og/article.jpg'
const noms = ['description', 'robots', 'og:site_name', 'og:type', 'og:title', 'og:description', 'og:url', 'og:image',
  'og:image:width', 'og:image:height', 'og:image:alt', 'og:locale', 'twitter:card', 'twitter:site', 'twitter:title',
  'twitter:description', 'twitter:image', 'twitter:image:alt']
const balises = noms.map((n) => `<meta data-rh="true" ${n.startsWith('og:') ? 'property' : 'name'}="${n}" content="${
  n === 'og:url' ? URL_PAGE : n.endsWith(':image') ? IMAGE : 'x'}"/>`).join('')
const canonique = `<link data-rh="true" rel="canonical" href="${URL_PAGE}"/>`
const page = (head, body = '') => `<!doctype html><html><head><meta charset="UTF-8"/>${head}</head><body>${body}</body></html>`
const saine = `<title data-rh="true">Titre</title>${balises}${canonique}`

test('accepte des balises uniques dans le <head>, y compris un <title> de SVG dans le <body>', () => {
  assert.deepEqual(defautsHead(page(saine, '<svg><title>Icône</title></svg>')), [])
})
test('refuse les balises dans le <body>, les doublons et les absences', () => {
  assert.ok(defautsHead(page('<title>Titre</title>', balises + canonique)).some((d) => d === 'og:image dans le <body>'))
  assert.ok(defautsHead(page(saine, canonique)).includes('canonique dans le <body>'))
  assert.match(defautsHead(page(saine + '<meta name="description" content="générique"/>'))[0], /description : 2/)
  assert.match(defautsHead(page(saine + '<title>Générique</title>'))[0], /<title> : 2/)
  assert.ok(defautsHead(page(saine.replace(canonique, ''))).some((d) => /canonique : 0/.test(d)))
})
test('refuse une canonique incohérente et un charset tardif', () => {
  assert.ok(defautsHead(page(saine.replace(`href="${URL_PAGE}"`, 'href="https://leveilmental.fr/"'))).includes('canonique différente de og:url'))
  const tardif = page(saine).replace('<meta charset="UTF-8"/>', '').replace('</head>', '<meta charset="UTF-8"/></head>')
  assert.ok(defautsHead(tardif).some((d) => /charset/.test(d)))
})
