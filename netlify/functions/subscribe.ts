import type { Handler, HandlerEvent } from '@netlify/functions'
import { createHash, createHmac, randomBytes } from 'node:crypto'

// Inscription à la newsletter (formulaire de la page d'accueil) via l'API Brevo.
//
// Protections :
// - POST JSON de 2 Ko au plus, envoyé depuis le site lui-même (Origin) ;
// - prénom et e-mail validés, champ piège (« site ») pour les robots ;
// - limite de débit PERSISTANTE dans Supabase (migration
//   supabase/migrations/20261215160000_newsletter_limite_debit.sql) : 5 essais
//   par réseau et par heure, 2 par adresse et par jour, 50 pour tout le site et
//   par jour. La fonction n'envoie que des empreintes HMAC (réseau tronqué en /24
//   ou /48, adresse en minuscules), jamais l'IP ni l'e-mail. Si le limiteur est
//   configuré mais injoignable, l'inscription est refusée (503) ;
// - limite de secours en mémoire de l'instance (5 essais par réseau et 20 au
//   total par tranche de 10 minutes), toujours active. Elle seule s'applique si
//   Supabase n'est pas configuré (prévisualisations, local) ou si la migration
//   n'est pas encore appliquée (réponse 404, signalée une fois dans les journaux) ;
// - messages d'erreur génériques, jamais la réponse brute de Brevo ;
// - aucun e-mail, prénom ni adresse IP dans les journaux.
//
// La limite Netlify n'est pas utilisable ici : l'offre gratuite n'autorise que
// 2 règles par projet, déjà prises par L'Éveil Analytics.
//
// Double opt-in : si BREVO_DOI_TEMPLATE_ID est défini, Brevo envoie d'abord un
// e-mail de confirmation et n'inscrit le contact qu'après son clic. Sinon, le
// contact est ajouté directement à la liste, comme avant.

const MAX_BODY = 2048
const WINDOW_MS = 10 * 60 * 1000
const MAX_PAR_VISITEUR = 5
const MAX_PAR_INSTANCE = 20
const EMAIL = /^[^\s@<>()[\]\\,;:"]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z]{2,24}$/i
const PRENOM = /^[\p{L}\p{M}][\p{L}\p{M}' .-]{0,49}$/u
const SUPABASE_URL = /^https:\/\/[a-z0-9]+\.supabase\.co$/
const HEX64 = /^[0-9a-f]{64}$/i

type Env = Record<string, string | undefined>
type Options = { fetchImpl?: typeof fetch; env?: Env; now?: () => number }
type Verdict = 'ok' | 'limite' | 'coupe' | 'absent' | 'panne'

const HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
}

function reponse(statusCode: number, body: Record<string, unknown>, extra: Record<string, string> = {}) {
  return { statusCode, headers: { ...HEADERS, ...extra }, body: JSON.stringify(body) }
}

/** Réseau du visiteur : /24 en IPv4, /48 en IPv6. L'adresse complète n'est jamais utilisée. */
function reseauDe(ip: string) {
  return ip.includes(':') ? ip.split(':').slice(0, 3).join(':') : ip.split('.').slice(0, 3).join('.')
}

function entete(event: HandlerEvent, nom: string) {
  return event.headers?.[nom] ?? event.headers?.[nom.toLowerCase()] ?? ''
}

/**
 * Limiteur persistant (Supabase). Réutilise la base et les secrets de L'Éveil
 * Analytics : URL, clé serveur, et une sous-clé dérivée de la clé de débit
 * (séparation de domaine « newsletter-limite-v1 »). Absent si la configuration
 * est incomplète.
 */
function limiteurPersistant(env: Env, fetchImpl: typeof fetch) {
  const url = env.LEVEIL_ANALYTICS_SUPABASE_URL
  const cle = env.LEVEIL_ANALYTICS_SERVER_KEY
  const secret = env.LEVEIL_ANALYTICS_RATE_KEY
  if (!url || !SUPABASE_URL.test(url) || !cle || !secret || !HEX64.test(secret)) return undefined
  const sousCle = createHmac('sha256', secret).update('newsletter-limite-v1').digest()
  const empreinte = (valeur: string) => createHmac('sha256', sousCle).update(valeur).digest('hex')

  return async (reseau: string, email: string): Promise<Verdict> => {
    const headers: Record<string, string> = { apikey: cle, 'Content-Type': 'application/json', Accept: 'application/json' }
    if (!cle.startsWith('sb_secret_')) headers.Authorization = 'Bearer ' + cle
    try {
      const res = await fetchImpl(url + '/rest/v1/rpc/newsletter_check_attempt', {
        method: 'POST', headers, redirect: 'error', signal: AbortSignal.timeout(3500),
        body: JSON.stringify({ p_network: empreinte('reseau:' + reseau), p_recipient: empreinte('adresse:' + email.toLowerCase()) }),
      })
      // 404 : fonction SQL absente, c'est-à-dire migration pas encore appliquée.
      if (res.status === 404) return 'absent'
      if (!res.ok) {
        console.error('subscribe : limiteur Supabase en erreur', res.status)
        return 'panne'
      }
      const verdict: unknown = await res.json()
      if (verdict === 'ok') return 'ok'
      if (verdict === 'network' || verdict === 'recipient' || verdict === 'day') return 'limite'
      if (verdict === 'off') return 'coupe'
      console.error('subscribe : réponse inattendue du limiteur Supabase')
      return 'panne'
    } catch (err) {
      console.error('subscribe : limiteur Supabase injoignable', err instanceof Error ? err.name : 'erreur inconnue')
      return 'panne'
    }
  }
}

export function creerGestionnaire({ fetchImpl = globalThis.fetch, env = process.env, now = Date.now }: Options = {}): Handler {
  const sel = randomBytes(16)
  const compteurs = new Map<string, { debut: number; n: number }>()
  let instance = { debut: 0, n: 0 }
  const persistant = limiteurPersistant(env, fetchImpl)
  let absenceSignalee = false

  function limite(cle: string) {
    const t = now()
    if (t - instance.debut >= WINDOW_MS) instance = { debut: t, n: 0 }
    if (compteurs.size > 1000) for (const [k, v] of compteurs) if (t - v.debut >= WINDOW_MS) compteurs.delete(k)
    const c = compteurs.get(cle)
    const courant = c && t - c.debut < WINDOW_MS ? c : { debut: t, n: 0 }
    if (courant.n >= MAX_PAR_VISITEUR || instance.n >= MAX_PAR_INSTANCE) return true
    courant.n += 1
    instance.n += 1
    compteurs.set(cle, courant)
    return false
  }

  return async (event: HandlerEvent) => {
    if (event.httpMethod !== 'POST') return reponse(405, { error: 'Méthode non autorisée' }, { Allow: 'POST' })

    const host = entete(event, 'host')
    if (!host || entete(event, 'origin') !== `https://${host}` || entete(event, 'sec-fetch-site') === 'cross-site') {
      return reponse(403, { error: 'Requête refusée' })
    }
    if (!entete(event, 'content-type').toLowerCase().startsWith('application/json')) {
      return reponse(415, { error: 'Format non pris en charge' })
    }
    const brut = event.isBase64Encoded ? Buffer.from(event.body ?? '', 'base64').toString('utf8') : (event.body ?? '')
    if (Buffer.byteLength(brut, 'utf8') > MAX_BODY) return reponse(413, { error: 'Requête trop volumineuse' })

    let donnees: Record<string, unknown>
    try {
      const objet = JSON.parse(brut || '{}')
      if (!objet || typeof objet !== 'object' || Array.isArray(objet)) throw new Error()
      donnees = objet
    } catch {
      return reponse(400, { error: 'Requête invalide' })
    }

    // Champ piège rempli : on répond comme un succès sans rien transmettre.
    if (typeof donnees.site === 'string' && donnees.site !== '') return reponse(200, { success: true })

    const email = typeof donnees.email === 'string' ? donnees.email.trim() : ''
    const prenom = typeof donnees.prenom === 'string' ? donnees.prenom.trim().replace(/\s+/g, ' ') : ''
    if (email.length > 254 || !EMAIL.test(email) || !PRENOM.test(prenom)) {
      return reponse(400, { error: 'Vérifie ton prénom et ton adresse e-mail.' })
    }

    const reseau = reseauDe(entete(event, 'x-nf-client-connection-ip') || 'inconnue')
    if (limite(createHash('sha256').update(sel).update(reseau).digest('base64url'))) {
      return reponse(429, { error: 'Trop de tentatives. Réessaie dans quelques minutes.' }, { 'Retry-After': '600' })
    }

    const apiKey = env.BREVO_API_KEY
    const listId = Number.parseInt(env.BREVO_LIST_ID || '6', 10)
    const doiTemplate = env.BREVO_DOI_TEMPLATE_ID ? Number.parseInt(env.BREVO_DOI_TEMPLATE_ID, 10) : undefined
    if (!apiKey || !Number.isInteger(listId) || listId <= 0 || (doiTemplate !== undefined && (!Number.isInteger(doiTemplate) || doiTemplate <= 0))) {
      console.error('subscribe : configuration Brevo incomplète')
      return reponse(503, { error: 'Inscription momentanément indisponible.' })
    }

    if (persistant) {
      const verdict = await persistant(reseau, email)
      if (verdict === 'limite') {
        return reponse(429, { error: 'Trop de tentatives. Réessaie plus tard.' }, { 'Retry-After': '3600' })
      }
      if (verdict === 'coupe' || verdict === 'panne') return reponse(503, { error: 'Inscription momentanément indisponible.' })
      if (verdict === 'absent' && !absenceSignalee) {
        absenceSignalee = true
        console.error('subscribe : limiteur persistant absent (migration non appliquée), limite en mémoire seule')
      }
    }

    const [url, corps] = doiTemplate
      ? ['https://api.brevo.com/v3/contacts/doubleOptinConfirmation', {
          email, attributes: { PRENOM: prenom }, includeListIds: [listId], templateId: doiTemplate,
          redirectionUrl: `https://${host}/merci-inscription/`,
        }]
      : ['https://api.brevo.com/v3/contacts', { email, attributes: { PRENOM: prenom }, listIds: [listId], updateEnabled: true }]

    try {
      const res = await fetchImpl(url, {
        method: 'POST',
        headers: { 'api-key': apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(corps),
        signal: AbortSignal.timeout(8000),
      })
      if (res.ok) return reponse(200, doiTemplate ? { success: true, confirmation: true } : { success: true })
      console.error('subscribe : Brevo a répondu', res.status)
      if (res.status === 400) return reponse(400, { error: 'Vérifie ton prénom et ton adresse e-mail.' })
      return reponse(502, { error: 'Inscription momentanément indisponible.' })
    } catch (err) {
      console.error('subscribe : échec de l\'appel à Brevo', err instanceof Error ? err.name : 'erreur inconnue')
      return reponse(502, { error: 'Inscription momentanément indisponible.' })
    }
  }
}

export const handler = creerGestionnaire()
