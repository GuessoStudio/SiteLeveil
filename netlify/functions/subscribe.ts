import type { Handler, HandlerEvent } from '@netlify/functions'
import { createHash, randomBytes } from 'node:crypto'

// Inscription à la newsletter (formulaire de la page d'accueil) via l'API Brevo.
//
// Protections, toutes sans stockage :
// - POST JSON de 2 Ko au plus, envoyé depuis le site lui-même (Origin) ;
// - prénom et e-mail validés, champ piège (« site ») pour les robots ;
// - limite de débit de secours, en mémoire de l'instance : 5 essais par
//   visiteur et 20 au total par tranche de 10 minutes. Elle ne remplace pas une
//   règle Netlify (l'offre gratuite n'en permet que 2, déjà prises par L'Éveil
//   Analytics) : une instance froide repart de zéro ;
// - messages d'erreur génériques, jamais la réponse brute de Brevo ;
// - aucun e-mail, prénom ni adresse IP dans les journaux.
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

type Env = Record<string, string | undefined>
type Options = { fetchImpl?: typeof fetch; env?: Env; now?: () => number }

const HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
}

function reponse(statusCode: number, body: Record<string, unknown>, extra: Record<string, string> = {}) {
  return { statusCode, headers: { ...HEADERS, ...extra }, body: JSON.stringify(body) }
}

/** Ramène l'IP à son réseau (/24 en IPv4, /48 en IPv6) avant de la hacher. */
function cleVisiteur(ip: string, sel: Buffer) {
  const reseau = ip.includes(':') ? ip.split(':').slice(0, 3).join(':') : ip.split('.').slice(0, 3).join('.')
  return createHash('sha256').update(sel).update(reseau).digest('base64url')
}

function entete(event: HandlerEvent, nom: string) {
  return event.headers?.[nom] ?? event.headers?.[nom.toLowerCase()] ?? ''
}

export function creerGestionnaire({ fetchImpl = globalThis.fetch, env = process.env, now = Date.now }: Options = {}): Handler {
  const sel = randomBytes(16)
  const compteurs = new Map<string, { debut: number; n: number }>()
  let instance = { debut: 0, n: 0 }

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

    const ip = entete(event, 'x-nf-client-connection-ip') || 'inconnue'
    if (limite(cleVisiteur(ip, sel))) {
      return reponse(429, { error: 'Trop de tentatives. Réessaie dans quelques minutes.' }, { 'Retry-After': '600' })
    }

    const apiKey = env.BREVO_API_KEY
    const listId = Number.parseInt(env.BREVO_LIST_ID || '6', 10)
    const doiTemplate = env.BREVO_DOI_TEMPLATE_ID ? Number.parseInt(env.BREVO_DOI_TEMPLATE_ID, 10) : undefined
    if (!apiKey || !Number.isInteger(listId) || listId <= 0 || (doiTemplate !== undefined && (!Number.isInteger(doiTemplate) || doiTemplate <= 0))) {
      console.error('subscribe : configuration Brevo incomplète')
      return reponse(503, { error: 'Inscription momentanément indisponible.' })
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
      if (res.ok) return reponse(200, { success: true })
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
