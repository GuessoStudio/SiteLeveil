import type { Config } from '@netlify/functions'

// Contrôle quotidien de la clé API Brevo (R32), en lecture seule : une clé
// expirée bloque toutes les inscriptions sans que personne ne soit prévenu.
//
// L'alerte passe par Healthchecks.io, indépendant de Brevo et de Netlify :
// - clé acceptée           → signal « réussi » ;
// - clé absente ou refusée → signal « échec », e-mail immédiat ;
// - Brevo indisponible     → une seconde tentative, puis aucun signal. Le
//   silence déclenche l'alerte si la panne dure (délai réglé dans Healthchecks) ;
// - fonction arrêtée       → même silence, donc même alerte.
//
// Confidentialité : la réponse de Brevo contient les coordonnées du compte, son
// corps n'est donc jamais lu. Les journaux ne reçoivent que des statuts HTTP et
// des noms d'erreur, jamais la clé ni l'adresse secrète d'alerte.
//
// Netlify n'exécute l'horaire que sur le déploiement publié et limite la durée à
// 30 secondes : les délais ci-dessous totalisent 25 secondes au plus.

const COMPTE_BREVO = 'https://api.brevo.com/v3/account'
const ADRESSE_ALERTE = /^https:\/\/hc-ping\.com\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
const DELAI_BREVO = 7000
const DELAI_ALERTE = 4000

type Etat = 'valide' | 'refusee' | 'indisponible'
export type Resultat = Etat | 'non-configure'
type Options = {
  fetchImpl?: typeof fetch
  env?: Record<string, string | undefined>
  attendre?: (ms: number) => Promise<void>
}

const pause = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))
const journal = (...details: (string | number)[]) => console.error('controle-cle-brevo :', ...details)
const nomErreur = (err: unknown) => (err instanceof Error ? err.name : 'erreur inconnue')

async function interrogerBrevo(cle: string, fetchImpl: typeof fetch): Promise<Etat> {
  try {
    const res = await fetchImpl(COMPTE_BREVO, {
      method: 'GET',
      headers: { 'api-key': cle, Accept: 'application/json' },
      redirect: 'error',
      signal: AbortSignal.timeout(DELAI_BREVO),
    })
    await res.body?.cancel().catch(() => {})
    if (res.ok) return 'valide'
    journal('Brevo a répondu', res.status)
    // 408, 425 et 429 sont passagers ; tout autre 4xx est un refus durable.
    return res.status >= 400 && res.status < 500 && ![408, 425, 429].includes(res.status) ? 'refusee' : 'indisponible'
  } catch (err) {
    journal('Brevo injoignable', nomErreur(err))
    return 'indisponible'
  }
}

async function signaler(url: string, fetchImpl: typeof fetch): Promise<boolean> {
  try {
    const res = await fetchImpl(url, { method: 'GET', redirect: 'error', signal: AbortSignal.timeout(DELAI_ALERTE) })
    // Healthchecks répond aussi 200 pour une adresse inconnue : « OK (not found) ».
    if (res.ok && (await res.text()).trim() === 'OK') return true
    journal('signal non pris en compte par Healthchecks', res.status)
  } catch (err) {
    journal('Healthchecks injoignable', nomErreur(err))
  }
  return false
}

export async function controler({ fetchImpl = fetch, env = process.env, attendre = pause }: Options = {}): Promise<Resultat> {
  const alerte = (env.ALERTE_BREVO_URL ?? '').trim()
  if (!ADRESSE_ALERTE.test(alerte)) {
    journal('ALERTE_BREVO_URL absente ou invalide, contrôle non effectué')
    return 'non-configure'
  }

  const cle = env.BREVO_API_KEY
  let etat: Etat = 'refusee'
  if (cle) {
    etat = await interrogerBrevo(cle, fetchImpl)
    if (etat === 'indisponible') {
      await attendre(2000)
      etat = await interrogerBrevo(cle, fetchImpl)
    }
  } else {
    journal('BREVO_API_KEY absente')
  }

  if (etat === 'indisponible') {
    journal('Brevo indisponible deux fois de suite, aucun signal envoyé')
    return etat
  }
  const url = etat === 'valide' ? alerte : `${alerte}/fail`
  if (!(await signaler(url, fetchImpl))) {
    await attendre(1000)
    await signaler(url, fetchImpl)
  }
  if (etat === 'valide') console.info('controle-cle-brevo : clé valide')
  return etat
}

export default async () => {
  await controler()
}

export const config: Config = { schedule: '17 6 * * *' }
