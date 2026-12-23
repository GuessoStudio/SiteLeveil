// Garde-fou : fait échouer le build si les balises lues par Google et par les réseaux
// sociaux manquent dans le <head> du HTML brut, y sont en double ou restent dans le <body>.
// Meta exige les balises de partage dans le <head> ; ses robots n'exécutent pas JavaScript.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const UNIQUES = ['description', 'robots', 'og:site_name', 'og:type', 'og:title', 'og:description', 'og:url',
  'og:image', 'og:image:width', 'og:image:height', 'og:image:alt', 'og:locale', 'twitter:card', 'twitter:site',
  'twitter:title', 'twitter:description', 'twitter:image', 'twitter:image:alt']

// Écrans internes du Neuro-Journal, hors sitemap et sans composant SEO au pré-rendu.
const SANS_BALISES = ['checkin', 'dashboard', 'onboarding']

const lire = (html) => {
  const sansScript = html.replace(/<script\b[\s\S]*?<\/script>/g, '').replace(/<!--[\s\S]*?-->/g, '')
  return {
    metas: [...sansScript.matchAll(/<meta\b[^>]*>/g)].map(([b]) => ({
      nom: b.match(/(?:property|name)="([^"]*)"/)?.[1], contenu: b.match(/content="([^"]*)"/)?.[1] ?? '',
    })),
    canoniques: [...sansScript.matchAll(/<link\b[^>]*rel="canonical"[^>]*>/g)].map(([b]) => b.match(/href="([^"]*)"/)?.[1] ?? ''),
    titres: [...sansScript.matchAll(/<title\b[^>]*>([^<]*)<\/title>/g)].map((m) => m[1]),
  }
}

/** Liste les défauts des balises d'une page ; tableau vide si tout est sain. */
export function defautsHead(html) {
  const fin = html.indexOf('</head>')
  if (fin < 0) return ['</head> absent']
  const head = lire(html.slice(0, fin))
  // Les <title> d'icônes SVG sont légitimes dans le <body> : ils ne sont pas comptés.
  const body = lire(html.slice(fin))
  const defauts = []
  const valeurs = (nom) => head.metas.filter((m) => m.nom === nom).map((m) => m.contenu)
  for (const nom of UNIQUES) {
    const v = valeurs(nom)
    if (v.length !== 1) defauts.push(`${nom} : ${v.length} balise(s) dans le <head>, 1 attendue`)
    else if (!v[0]) defauts.push(`${nom} vide`)
  }
  if (head.titres.length !== 1 || !head.titres[0]) defauts.push(`<title> : ${head.titres.length} dans le <head>, 1 attendu`)
  if (head.canoniques.length !== 1) defauts.push(`canonique : ${head.canoniques.length} dans le <head>, 1 attendue`)
  for (const { nom } of body.metas) if (nom && (UNIQUES.includes(nom) || /^(?:og|twitter|article):/.test(nom))) defauts.push(`${nom} dans le <body>`)
  if (body.canoniques.length) defauts.push('canonique dans le <body>')
  if (head.canoniques[0] !== valeurs('og:url')[0]) defauts.push('canonique différente de og:url')
  if (valeurs('og:image')[0] !== valeurs('twitter:image')[0]) defauts.push('og:image différente de twitter:image')
  const charset = html.search(/<meta charset=/i)
  if (charset < 0 || charset > 900) defauts.push('<meta charset> hors des 1 024 premiers octets')
  return defauts
}

export function verifierDossier(dossier) {
  const resultat = { total: 0, defauts: [] }
  const parcourir = (courant) => {
    for (const nom of readdirSync(courant)) {
      const chemin = join(courant, nom)
      if (statSync(chemin).isDirectory()) parcourir(chemin)
      else if (nom === 'index.html' && !SANS_BALISES.includes(relative(dossier, courant))) {
        resultat.total++
        for (const d of defautsHead(readFileSync(chemin, 'utf-8'))) resultat.defauts.push(`${relative(dossier, chemin)} : ${d}`)
      }
    }
  }
  parcourir(dossier)
  return resultat
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { total, defauts } = verifierDossier(resolve(process.argv[2] || 'dist'))
  if (defauts.length || !total) {
    console.error(total ? `❌ ${defauts.length} défaut(s) de balises :\n  ` + defauts.slice(0, 40).join('\n  ') : '❌ Aucune page à contrôler.')
    process.exit(1)
  }
  console.log(`✅ Balises SEO et de partage dans le <head>, sans doublon, sur ${total} pages.`)
}
