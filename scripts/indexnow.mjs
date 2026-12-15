// Usage :
//   node scripts/indexnow.mjs --sitemap                         simule l'envoi de toutes les URL du sitemap
//   node scripts/indexnow.mjs https://leveilmental.fr/blog/x/   simule l'envoi de ces URL
//   node scripts/indexnow.mjs --envoyer <URL…> | --sitemap      envoi réel, APRÈS publication en production
//
// Notifie le protocole IndexNow (Bing et les moteurs participants) des pages
// ajoutées, modifiées ou supprimées. Documentation : https://www.indexnow.org/documentation
//
// Pourquoi un script manuel et pas un envoi au build : la production est verrouillée
// et publiée à la main. Un envoi au build annoncerait des pages pas encore en ligne.
//
// Par défaut, le script SIMULE : il affiche la requête et n'envoie rien.
// L'envoi réel (--envoyer) est une communication vers un service externe :
// le lancer seulement après la publication manuelle, et avec l'accord du propriétaire.
//
// La clé n'est pas un secret : le protocole exige de la servir publiquement à la
// racine du site (public/<clé>.txt). Elle permet seulement d'annoncer des URL de ce site.

import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import path from 'node:path'

export const HOST = 'leveilmental.fr'
export const KEY = 'dd9c466bf9639af2aef53669203aa7b3'
export const KEY_LOCATION = `https://${HOST}/${KEY}.txt`
export const ENDPOINT = 'https://api.indexnow.org/indexnow'
export const MAX_URLS = 10000

const REPONSES = {
  200: 'URL reçues.',
  202: 'URL reçues ; validation de la clé en attente.',
  400: 'Format invalide.',
  403: 'Clé refusée : fichier de clé absent ou différent en ligne.',
  422: 'URL hors du domaine ou clé non conforme.',
  429: 'Trop de requêtes : réessayer plus tard.',
}

/**
 * Garde les seules URL https de leveilmental.fr, sans paramètre, port, ancre ni
 * identifiant, sans doublon. Si `canoniques` est fourni (URL du sitemap), seules
 * les URL qui y figurent exactement sont retenues : aucune page privée, de test
 * ou d'API ne peut être annoncée.
 */
export function normaliserUrls(liste, canoniques) {
  const acceptees = []
  const refusees = []
  for (const brute of liste) {
    const texte = String(brute).trim()
    let url
    try { url = new URL(texte) } catch { refusees.push(texte); continue }
    if (url.protocol !== 'https:' || url.hostname !== HOST || url.port || url.username || url.password
      || url.hash || url.search || texte.includes('?') || (canoniques && !canoniques.has(url.href))) {
      refusees.push(texte)
      continue
    }
    if (!acceptees.includes(url.href)) acceptees.push(url.href)
  }
  if (acceptees.length > MAX_URLS) throw new Error(`Plus de ${MAX_URLS} URL : découper l'envoi.`)
  return { acceptees, refusees }
}

/** Extrait les <loc> d'un sitemap XML. */
export function urlsDuSitemap(xml) {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map(m => m[1])
}

export function construireRequete(urls) {
  return {
    url: ENDPOINT,
    init: {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList: urls }),
    },
  }
}

/**
 * Simule par défaut. Avec envoyer: true, vérifie d'abord que la clé est bien
 * servie en ligne (sinon IndexNow répondrait 403), puis envoie.
 */
export async function notifier(urls, { envoyer = false, fetchImpl = globalThis.fetch } = {}) {
  if (urls.length === 0) throw new Error('Aucune URL valide à annoncer.')
  const requete = construireRequete(urls)
  if (!envoyer) return { simule: true, requete }

  const cle = await fetchImpl(KEY_LOCATION, { redirect: 'error' })
  const texte = cle.ok ? (await cle.text()).trim() : ''
  if (texte !== KEY) {
    throw new Error(`Clé introuvable ou différente sur ${KEY_LOCATION} (statut ${cle.status}). Publier d'abord le site.`)
  }
  const reponse = await fetchImpl(requete.url, requete.init)
  return { simule: false, statut: reponse.status, message: REPONSES[reponse.status] ?? 'Réponse inattendue.' }
}

async function main(argv) {
  const envoyer = argv.includes('--envoyer')
  const sitemap = argv.includes('--sitemap')
  const racine = process.cwd()

  const fichierCle = (await readFile(path.join(racine, 'public', `${KEY}.txt`), 'utf8')).trim()
  if (fichierCle !== KEY) throw new Error(`public/${KEY}.txt ne contient pas la clé attendue.`)

  // Le sitemap sert de liste blanche : seules les URL canoniques publiques partent.
  const duSitemap = urlsDuSitemap(await readFile(path.join(racine, 'public', 'sitemap.xml'), 'utf8'))
  const candidates = argv.filter(a => !a.startsWith('--'))
  if (sitemap) candidates.push(...duSitemap)
  const { acceptees, refusees } = normaliserUrls(candidates, new Set(duSitemap))
  for (const r of refusees) console.warn(`Ignorée (absente du sitemap ou non canonique) : ${r}`)

  const resultat = await notifier(acceptees, { envoyer })
  if (resultat.simule) {
    console.log(`SIMULATION : ${acceptees.length} URL, rien n'a été envoyé.`)
    console.log(`POST ${resultat.requete.url}`)
    console.log(resultat.requete.init.body)
    console.log('Après publication en production, relancer avec --envoyer pour notifier réellement.')
  } else {
    console.log(`IndexNow : statut ${resultat.statut}. ${resultat.message}`)
    if (resultat.statut !== 200 && resultat.statut !== 202) process.exitCode = 1
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch(err => { console.error(err.message); process.exitCode = 1 })
}
