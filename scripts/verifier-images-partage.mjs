// Garde-fou : fait échouer le build si une page annonce une image de partage absente
// de dist/ ou servie par un autre site. Une og:image en 404 ne se voit pas autrement.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const HOTES = /^(?:leveilmental\.fr|(?:[a-z0-9-]+--)?siteleveil\.netlify\.app)$/

/** Liste les défauts des images de partage d'une page ; tableau vide si tout est sain. */
export function defautsImages(html, existe) {
  const defauts = []
  for (const nom of ['og:image', 'twitter:image']) {
    const urls = [...html.matchAll(/<meta\b[^>]*>/g)].map(([balise]) => balise)
      .filter((b) => new RegExp(`(?:property|name)="${nom}"`).test(b))
      .map((b) => b.match(/content="([^"]*)"/)?.[1] ?? '')
    if (!urls.length) defauts.push(`${nom} absente`)
    for (const brute of urls) {
      let url
      try { url = new URL(brute.replaceAll('&amp;', '&')) } catch { defauts.push(`${nom} invalide : ${brute}`); continue }
      if (!HOTES.test(url.hostname)) defauts.push(`${nom} sur un site externe : ${url.hostname}`)
      else if (!existe(decodeURIComponent(url.pathname))) defauts.push(`${nom} introuvable : ${url.pathname}`)
    }
  }
  return defauts
}

export function verifierDossier(dossier) {
  const resultat = { total: 0, defauts: [] }
  const existe = (p) => existsSync(join(dossier, p)) && statSync(join(dossier, p)).isFile()
  const parcourir = (courant) => {
    for (const nom of readdirSync(courant)) {
      const chemin = join(courant, nom)
      if (statSync(chemin).isDirectory()) parcourir(chemin)
      else if (nom.endsWith('.html')) {
        const html = readFileSync(chemin, 'utf-8')
        // Seules les pages qui annoncent une adresse de partage sont concernées.
        if (!html.includes('property="og:url"')) continue
        resultat.total++
        for (const d of defautsImages(html, existe)) resultat.defauts.push(`${relative(dossier, chemin)} : ${d}`)
      }
    }
  }
  parcourir(dossier)
  return resultat
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { total, defauts } = verifierDossier(resolve(process.argv[2] || 'dist'))
  if (defauts.length || !total) {
    console.error(total ? '❌ Images de partage à corriger :\n  ' + defauts.join('\n  ') : '❌ Aucune page à contrôler.')
    process.exit(1)
  }
  console.log(`✅ Images de partage présentes sur ${total} pages.`)
}
