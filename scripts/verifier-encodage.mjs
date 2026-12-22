// Garde-fou : fait échouer le build si dist/ contient des caractères corrompus.
// Il détecte et bloque, il ne nettoie rien : la cause est à corriger en amont.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { extname, join, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const TEXTE = new Set(['.html', '.xml', '.txt', '.json', '.webmanifest', '.svg', '.css', '.js', '.mjs'])
// Certaines bibliothèques manipulent U+FFFD ou l'octet nul dans leur code : pour les
// scripts, seule la validité UTF-8 est contrôlée.
const CODE = new Set(['.js', '.mjs'])
const MOTIFS = [
  ['octet nul', /\0/],
  ['caractère de remplacement U+FFFD', /\uFFFD|&#(?:xfffd|65533);|\\ufffd/i],
  ['texte UTF-8 lu dans un autre encodage', /Ã[\u0080-\u00BF]|â€[\u0080-\u00BF™œ\u009D˜¦“”]/],
]

/** Liste les défauts d'encodage d'un contenu ; tableau vide si tout est sain. */
export function defautsEncodage(octets, extension = '.html') {
  let texte
  try { texte = new TextDecoder('utf-8', { fatal: true }).decode(octets) } catch { return ['UTF-8 invalide'] }
  if (CODE.has(extension)) return []
  return MOTIFS.flatMap(([nom, motif]) => {
    const m = motif.exec(texte)
    return m ? [`${nom} : « ${texte.slice(Math.max(0, m.index - 25), m.index + 25).replace(/\0/g, '␀').replace(/\s+/g, ' ')} »`] : []
  })
}

export function verifierDossier(dossier) {
  const resultat = { total: 0, defauts: [] }
  const parcourir = (courant) => {
    for (const nom of readdirSync(courant)) {
      const chemin = join(courant, nom)
      const extension = extname(nom).toLowerCase()
      if (statSync(chemin).isDirectory()) parcourir(chemin)
      else if (TEXTE.has(extension)) {
        resultat.total++
        for (const d of defautsEncodage(readFileSync(chemin), extension)) resultat.defauts.push(`${relative(dossier, chemin)} : ${d}`)
      }
    }
  }
  parcourir(dossier)
  return resultat
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { total, defauts } = verifierDossier(resolve(process.argv[2] || 'dist'))
  if (defauts.length || !total) {
    console.error(total ? '❌ Caractères corrompus dans le build :\n  ' + defauts.join('\n  ') : '❌ Aucun fichier à contrôler.')
    process.exit(1)
  }
  console.log(`✅ Encodage UTF-8 correct dans ${total} fichiers.`)
}
