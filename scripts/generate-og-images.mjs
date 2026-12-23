// Crée l'image de partage (JPEG 1200×630) de chaque article à partir de sa couverture :
//   public/images/og/<slug>.jpg, plus defaut.jpg pour les pages sans image propre.
//
// Les images sont versionnées. Le script ne crée que celles qui manquent ; après un
// changement de couverture, relancer avec --forcer. Si sharp est indisponible, les
// images versionnées servent, et verifier-images-partage.mjs bloque s'il en manque.
import fs from 'node:fs'
import path from 'node:path'

const SORTIE = 'public/images/og'
const forcer = process.argv.includes('--forcer')
const lire = (texte, champ) => texte.match(new RegExp(`^\\s*${champ}:\\s*["']([^"']+)["']`, 'm'))?.[1]

let sharp
try {
  sharp = (await import('sharp')).default
} catch {
  console.warn('⚠️  sharp indisponible : images de partage versionnées utilisées.')
  process.exit(0)
}

const fichiers = ['src/articles', 'src/pages/Blog'].flatMap((d) =>
  fs.readdirSync(d).filter((f) => f.endsWith('.tsx')).map((f) => path.join(d, f)))
const taches = [['defaut', 'public/images/og-default.webp']]
for (const f of fichiers) {
  const texte = fs.readFileSync(f, 'utf-8')
  const [slug, couverture] = [lire(texte, 'slug'), lire(texte, 'cover')]
  if (slug && couverture) taches.push([slug, `public${couverture.replace(/\.webp$/, '')}.webp`])
}

fs.mkdirSync(SORTIE, { recursive: true })
let creees = 0
for (const [nom, source] of taches) {
  const cible = path.join(SORTIE, `${nom}.jpg`)
  if (!forcer && fs.existsSync(cible)) continue
  await sharp(source).resize(1200, 630, { fit: 'cover' }).flatten({ background: '#ffffff' })
    .jpeg({ quality: 82, mozjpeg: true }).toFile(cible)
  creees++
}
console.log(`🖼️  Images de partage : ${creees} créée(s), ${taches.length - creees} déjà présente(s).`)
