import type { Handler, HandlerEvent } from '@netlify/functions'
import { createHash, createHmac, randomBytes } from 'node:crypto'
import { isIPv4, isIPv6 } from 'node:net'
import { emailValide, MESSAGE_EMAIL_INVALIDE, MESSAGE_EMAIL_REFUSE, normaliserEmail, prenomRetenu } from '../../src/lib/inscription'

// Inscription à la newsletter (formulaire de la page d'accueil) via l'API Brevo.
//
// Protections :
// - POST JSON de 2 Ko au plus, envoyé depuis le site lui-même (Origin) ;
// - e-mail validé (règles partagées avec le formulaire : src/lib/inscription.ts),
//   prénom facultatif normalisé et ignoré s'il reste invalide, champ piège
//   (« site ») pour les robots ;
// - limite de débit PERSISTANTE dans Supabase (migration
//   supabase/migrations/20261215162644_newsletter_limite_debit.sql) : 5 essais
//   par réseau et par heure, 2 par adresse et par jour, 50 pour tout le site et
//   par jour. La fonction n'envoie que des empreintes HMAC (réseau tronqué en /24
//   ou /48, adresse en minuscules), jamais l'IP ni l'e-mail. Ces empreintes à clé
//   restent des données personnelles PSEUDONYMISÉES (RGPD, art. 4.5) : courte
//   durée, accès limité au rôle serveur. Si le limiteur est configuré mais
//   injoignable, l'inscription est refusée (503) ;
// - limite de secours en mémoire de l'instance (5 essais par réseau et 20 au
//   total par tranche de 10 minutes), toujours active. Elle seule s'applique si
//   Supabase n'est pas configuré (prévisualisations, local) ou si la migration
//   n'est pas encore appliquée (réponse 404, signalée une fois dans les journaux).
//   Une fois la migration appliquée, NEWSLETTER_LIMITEUR_STRICT=1 supprime ce
//   repli : limiteur absent ou non configuré = inscription refusée (503) ;
// - messages d'erreur génériques, jamais la réponse brute de Brevo ;
// - aucun e-mail, prénom ni adresse IP dans les journaux.
//
// La limite Netlify n'est pas utilisable ici : l'offre gratuite n'autorise que
// 2 règles par projet, déjà prises par L'Éveil Analytics.
//
// Double opt-in : si BREVO_DOI_TEMPLATE_ID est défini, Brevo envoie d'abord un
// e-mail de confirmation et n'inscrit le contact qu'après son clic. Sinon, le
// contact est ajouté directement à la liste, comme avant.
//
// Guide et newsletter sont deux consentements distincts (recommandation CNIL :
// l'accès à un contenu ne doit pas être conditionné à l'abonnement). Le
// formulaire envoie `newsletter: true` seulement si la case, non cochée par
// défaut, a été cochée :
// - `newsletter: true`  → liste BREVO_LIST_ID (newsletter, guide compris) ;
// - sinon               → liste BREVO_GUIDE_LIST_ID (envoi du guide seul).
// Les deux identifiants sont obligatoires, entiers positifs et différents : sinon
// toute demande est refusée (503). Aucune valeur par défaut, donc aucun repli
// silencieux sur une ancienne liste ni sur la liste de la newsletter.
// Une demande « guide seul » d'un contact déjà inscrit n'ajoute que la liste du
// guide : elle ne retire ni n'ajoute la newsletter, et n'envoie jamais
// `emailBlacklisted` (un ancien désabonné n'est jamais réabonné par ce biais).
// Le prénom est facultatif : absent ou invalide, il n'est pas transmis à Brevo et
// l'inscription continue ; la réponse le signale alors (`prenomIgnore: true`).

const MAX_BODY = 2048
const WINDOW_MS = 10 * 60 * 1000
const MAX_PAR_VISITEUR = 5
const MAX_PAR_INSTANCE = 20
const SUPABASE_URL = /^https:\/\/[a-z0-9]+\.supabase\.co$/
const HEX64 = /^[0-9a-f]{64}$/i

type Env = Record<string, string | undefined>

// Identifiant Brevo : entier positif écrit en chiffres seuls, sinon 0.
function identifiant(valeur: string | undefined): number {
  const nombre = /^[0-9]{1,9}$/.test(valeur ?? '') ? Number(valeur) : 0
  return nombre > 0 ? nombre : 0
}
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

/**
 * Réseau du visiteur, sous une forme canonique : /24 en IPv4, /48 en IPv6.
 * Les écritures équivalentes d'une même adresse (IPv6 compressée ou non, zéros
 * de tête, majuscules, crochets, zone, IPv4 encapsulée « ::ffff:a.b.c.d »)
 * donnent le même réseau. L'adresse complète n'est jamais conservée.
 */
export function reseauDe(ip: string) {
  let s = ip.trim().replace(/^\[|\]$/g, '').split('%')[0].toLowerCase()
  const v4 = (a: string) => 'v4:' + a.split('.').slice(0, 3).map(Number).join('.') + '.0/24'
  if (isIPv4(s)) return v4(s)
  if (!isIPv6(s)) return 'inconnue'
  const finV4 = s.match(/^(.*:)(\d+\.\d+\.\d+\.\d+)$/)
  if (finV4) {
    const o = finV4[2].split('.').map(Number)
    s = finV4[1] + ((o[0] << 8) | o[1]).toString(16) + ':' + ((o[2] << 8) | o[3]).toString(16)
  }
  const [tete, queue] = s.split('::')
  const a = tete ? tete.split(':') : []
  const b = queue === undefined ? [] : queue ? queue.split(':') : []
  const g = [...a, ...Array(8 - a.length - b.length).fill('0'), ...b].map(x => Number.parseInt(x, 16))
  if (g.slice(0, 5).every(x => x === 0) && g[5] === 0xffff) return v4([g[6] >> 8, g[6] & 255, g[7] >> 8, g[7] & 255].join('.'))
  return 'v6:' + g.slice(0, 3).map(x => x.toString(16)).join(':') + '::/48'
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

// Codes d'erreur Brevo admis dans les journaux ; le message, qui peut contenir
// l'adresse saisie, n'est jamais journalisé ni relayé.
const CODES_BREVO = ['invalid_parameter', 'missing_parameter', 'out_of_range', 'duplicate_parameter', 'document_not_found', 'method_not_allowed']

/**
 * Motif d'un refus 400 de Brevo. Ce statut couvre aussi une liste, un modèle ou
 * un attribut incorrect : l'adresse n'est mise en cause que si Brevo la désigne
 * explicitement. Dans le doute, l'erreur est traitée comme une panne.
 */
async function motifRefus(res: Response): Promise<{ code: string; adresse: boolean }> {
  const corps = (await res.json().catch(() => null)) as { code?: unknown; message?: unknown } | null
  const code = typeof corps?.code === 'string' && CODES_BREVO.includes(corps.code) ? corps.code : 'code_inconnu'
  const message = typeof corps?.message === 'string' ? corps.message : ''
  const adresse = code === 'invalid_parameter' &&
    (/\binvalid e-?mail(?: address)?\b/i.test(message) || /\be-?mail(?: address)? is (?:not valid|invalid)\b/i.test(message)) &&
    !/template|sender|list|attribute|redirect/i.test(message.replace(/\S+@\S+/g, ''))
  return { code, adresse }
}

export function creerGestionnaire({ fetchImpl = globalThis.fetch, env = process.env, now = Date.now }: Options = {}): Handler {
  const sel = randomBytes(16)
  const compteurs = new Map<string, { debut: number; n: number }>()
  let instance = { debut: 0, n: 0 }
  const persistant = limiteurPersistant(env, fetchImpl)
  const strict = env.NEWSLETTER_LIMITEUR_STRICT === '1'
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

    // Prénom d'un autre type qu'une chaîne : requête forgée, refusée.
    if (donnees.prenom !== undefined && donnees.prenom !== null && typeof donnees.prenom !== 'string') {
      return reponse(400, { error: 'Requête invalide' })
    }
    const email = typeof donnees.email === 'string' ? normaliserEmail(donnees.email) : ''
    if (!emailValide(email)) return reponse(400, { error: MESSAGE_EMAIL_INVALIDE, champ: 'email' })
    const saisiePrenom = typeof donnees.prenom === 'string' ? donnees.prenom : ''
    const prenom = prenomRetenu(saisiePrenom)
    const prenomIgnore = prenom === '' && saisiePrenom.trim() !== ''
    const newsletter = donnees.newsletter === true

    const reseau = reseauDe(entete(event, 'x-nf-client-connection-ip') || 'inconnue')
    if (limite(createHash('sha256').update(sel).update(reseau).digest('base64url'))) {
      return reponse(429, { error: 'Trop de tentatives. Réessayez dans quelques minutes.' }, { 'Retry-After': '600' })
    }

    const apiKey = env.BREVO_API_KEY
    const listeNewsletter = identifiant(env.BREVO_LIST_ID)
    const listeGuide = identifiant(env.BREVO_GUIDE_LIST_ID)
    const listId = newsletter ? listeNewsletter : listeGuide
    const doiTemplate = env.BREVO_DOI_TEMPLATE_ID ? identifiant(env.BREVO_DOI_TEMPLATE_ID) : undefined
    if (!apiKey || !listeNewsletter || !listeGuide || listeNewsletter === listeGuide || !listId || doiTemplate === 0) {
      console.error('subscribe : configuration Brevo incomplète')
      return reponse(503, { error: 'Inscription momentanément indisponible.' })
    }

    if (strict && !persistant) {
      console.error('subscribe : mode strict sans limiteur configuré')
      return reponse(503, { error: 'Inscription momentanément indisponible.' })
    }
    if (persistant) {
      const verdict = await persistant(reseau, email)
      if (verdict === 'absent' && strict) {
        console.error('subscribe : limiteur persistant absent en mode strict')
        return reponse(503, { error: 'Inscription momentanément indisponible.' })
      }
      if (verdict === 'limite') {
        return reponse(429, { error: 'Trop de tentatives. Réessayez plus tard.' }, { 'Retry-After': '3600' })
      }
      if (verdict === 'coupe' || verdict === 'panne') return reponse(503, { error: 'Inscription momentanément indisponible.' })
      if (verdict === 'absent' && !absenceSignalee) {
        absenceSignalee = true
        console.error('subscribe : limiteur persistant absent (migration non appliquée), limite en mémoire seule')
      }
    }

    const attributs = prenom ? { attributes: { PRENOM: prenom } } : {}
    const [url, corps] = doiTemplate
      ? ['https://api.brevo.com/v3/contacts/doubleOptinConfirmation', {
          email, ...attributs, includeListIds: [listId], templateId: doiTemplate,
          redirectionUrl: `https://${host}/merci-inscription/`,
        }]
      : ['https://api.brevo.com/v3/contacts', { email, ...attributs, listIds: [listId], updateEnabled: true }]

    try {
      const res = await fetchImpl(url, {
        method: 'POST',
        headers: { 'api-key': apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(corps),
        signal: AbortSignal.timeout(8000),
      })
      if (res.ok) {
        return reponse(200, {
          success: true,
          ...(doiTemplate ? { confirmation: true } : {}),
          ...(prenomIgnore ? { prenomIgnore: true } : {}),
        })
      }
      const { code, adresse } = res.status === 400 ? await motifRefus(res) : { code: '', adresse: false }
      console.error('subscribe : Brevo a répondu', res.status, ...(code ? [code] : []))
      if (adresse) return reponse(400, { error: MESSAGE_EMAIL_REFUSE, champ: 'email' })
      return reponse(502, { error: 'Inscription momentanément indisponible.' })
    } catch (err) {
      console.error('subscribe : échec de l\'appel à Brevo', err instanceof Error ? err.name : 'erreur inconnue')
      return reponse(502, { error: 'Inscription momentanément indisponible.' })
    }
  }
}

export const handler = creerGestionnaire()
