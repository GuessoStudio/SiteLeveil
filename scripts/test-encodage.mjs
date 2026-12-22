import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Writable } from 'node:stream'
import { createElement as h } from 'react'
import serveur from 'react-dom/server'
import { TAILLE_BLOC, corrigerServeurReact, fluxUtf8, retirerRemplissage } from './flux-react-utf8.mjs'
import { defautsEncodage, verifierDossier } from './verifier-encodage.mjs'

// Même façon de lire le flux que vite-react-ssg : chaque bloc est décodé séparément.
function lecteur() {
  let sortie = ''
  const flux = new Writable({ write(bloc, _enc, suite) { sortie += bloc.toString(); suite() } })
  const fini = new Promise((ok, ko) => { flux.on('finish', () => ok(sortie)); flux.on('error', ko) })
  return { flux, fini }
}
function rendre(api, element) {
  const { flux, fini } = lecteur()
  const { pipe } = api.renderToPipeableStream(element, { onAllReady() { pipe(flux) } })
  return fini
}
const page = (decalage) => h('main', null, h('p', null, 'a'.repeat(decalage)),
  ...Array.from({ length: 60 }, (_, i) => h('meta', { key: i, content: `Mécanismes cérébraux validés, l’été à 5 € 🧠 ${i}` })))

test('Le rendu corrigé est identique au rendu de référence, quel que soit le décalage', async (t) => {
  const corrige = { ...serveur }
  let corrections = 0
  corrigerServeurReact(corrige, () => { corrections++ })
  let abimes = 0
  for (let n = 1; n <= 150; n++) {
    const reference = serveur.renderToString(page(n))
    if (await rendre(serveur, page(n)) !== reference) abimes++
    assert.equal(await rendre(corrige, page(n)), reference, `décalage ${n}`)
  }
  t.diagnostic(`sans correction : ${abimes} rendus abîmés sur 150 ; blocs corrigés : ${corrections}`)
  // Si React ne produit plus le défaut (React 19), flux-react-utf8.mjs est devenu inutile.
  assert.ok(abimes > 0 && corrections > 0, 'le test ne reproduit plus le défaut de React')
})

test('Un caractère réparti entre plusieurs blocs est reconstitué', async () => {
  const texte = 'é ’ € 🧠 cœur, à l’été'
  for (const taille of [1, 2, 3, 5]) {
    const { flux, fini } = lecteur()
    const destination = fluxUtf8(flux)
    const octets = Buffer.from(texte)
    for (let i = 0; i < octets.length; i += taille) destination.write(octets.subarray(i, i + taille))
    destination.end()
    assert.equal(await fini, texte)
  }
})

test('Un flux coupé au milieu d’un caractère échoue', async () => {
  const { flux, fini } = lecteur()
  const destination = fluxUtf8(flux)
  destination.write(Buffer.from('é').subarray(0, 1))
  destination.end()
  await assert.rejects(fini, /UTF-8/)
})

test('Seul le remplissage de fin de bloc est retiré, jamais un « � »', async () => {
  const bloc = new Uint8Array(TAILLE_BLOC).fill(97)
  assert.equal(retirerRemplissage(bloc), bloc)
  bloc[TAILLE_BLOC - 1] = 0
  assert.equal(retirerRemplissage(bloc).byteLength, TAILLE_BLOC - 1)
  const court = new Uint8Array([97, 0])
  assert.equal(retirerRemplissage(court), court)
  const { flux, fini } = lecteur()
  const destination = fluxUtf8(flux)
  destination.write(Buffer.from('déjà � abîmé'))
  destination.end()
  assert.equal(await fini, 'déjà � abîmé')
})

test('Le garde-fou reconnaît chaque type de corruption et accepte un texte sain', () => {
  assert.deepEqual(defautsEncodage(Buffer.from('Mécanismes cérébraux, l’été, 5 €, 🧠, Â, Ã')), [])
  for (const abime of ['c\0é', 'cér\uFFFDébraux', 'cér&#xFFFD;', '"cér\\ufffd"', 'cÃ©rÃ©bral', 'lâ€™été']) {
    assert.equal(defautsEncodage(Buffer.from(abime)).length, 1, JSON.stringify(abime))
  }
  assert.deepEqual(defautsEncodage(Buffer.from([0x63, 0xc3])), ['UTF-8 invalide'])
  assert.deepEqual(defautsEncodage(Buffer.from([0x63, 0xc3]), '.js'), ['UTF-8 invalide'])
})

test('Le garde-fou parcourt les sous-dossiers', async () => {
  const dossier = await mkdtemp(join(tmpdir(), 'encodage-'))
  try {
    await mkdir(join(dossier, 'blog'))
    await writeFile(join(dossier, 'index.html'), 'é')
    assert.deepEqual(verifierDossier(dossier), { total: 1, defauts: [] })
    await writeFile(join(dossier, 'blog', 'index.html'), 'valid\uFFFDées')
    assert.equal(verifierDossier(dossier).defauts.length, 1)
  } finally {
    await rm(dossier, { recursive: true })
  }
})

test('Le build utilise la correction et le garde-fou', async () => {
  const { scripts } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
  assert.match(scripts.build, /node scripts\/build-ssg\.mjs build && .*node scripts\/verifier-encodage\.mjs/)
})
