// Garde-fou : fait échouer le build si Google Analytics revient dans dist/.
//
// GA4 a été retiré volontairement (décembre 2026, voir docs/exploitation.md) :
// aucun script tiers sur la page du test BFAS-40, mesure d'audience par
// L'Éveil Analytics uniquement. Ce contrôle tourne à la fin de `npm run build`,
// donc aussi sur Netlify : un build qui contiendrait de nouveau la balise
// échoue au lieu d'être publiable, quelles que soient les variables d'environnement.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { extname, join, relative, resolve } from 'node:path'

const dist = resolve(process.argv[2] || 'dist')
// Fichiers servis comme code ou données. Les .md (notes de modèle publiées
// dans les fichiers README) ne sont pas exécutés par les navigateurs.
const extensions = new Set(['.html', '.js', '.mjs', '.css', '.json', '.xml', '.txt', '.webmanifest', '.svg'])
const motifs = [/G-X04TK20VY6/, /googletagmanager\.com/, /google-analytics\.com/, /\bgtag\s*\(/]

function* fichiers(dossier) {
  for (const nom of readdirSync(dossier)) {
    const chemin = join(dossier, nom)
    if (statSync(chemin).isDirectory()) yield* fichiers(chemin)
    else if (extensions.has(extname(nom).toLowerCase())) yield chemin
  }
}

const trouvailles = []
let total = 0
for (const chemin of fichiers(dist)) {
  total++
  const contenu = readFileSync(chemin, 'utf8')
  for (const motif of motifs) {
    if (motif.test(contenu)) trouvailles.push(`${relative(dist, chemin)} : ${motif}`)
  }
}

if (trouvailles.length) {
  console.error('❌ Google Analytics détecté dans le build :\n  ' + trouvailles.join('\n  '))
  console.error('GA4 a été retiré volontairement. Voir docs/exploitation.md avant toute réactivation.')
  process.exit(1)
}
console.log(`✅ Aucune trace de Google Analytics dans ${total} fichiers de ${relative(process.cwd(), dist) || dist}.`)
