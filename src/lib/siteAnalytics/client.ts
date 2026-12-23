import { API, POLICY_VERSION, SIMULATION_POLICY, type Action, type Attribution, type Consent, type EventInput, type Page } from './model'
import { readAttribution } from './attribution'
import { legacyAnalyticsDisabled } from '../legacyAnalyticsMode'

export const analyticsLocal = import.meta.env.DEV && import.meta.env.MODE === 'analytics'
export const analyticsProduction = import.meta.env.VITE_LEVEIL_ANALYTICS === '1' && legacyAnalyticsDisabled
export const analyticsEnabled = analyticsLocal || analyticsProduction
const policy = analyticsLocal ? SIMULATION_POLICY : POLICY_VERSION
export const preferencesKey = 'leveil:analytics-preferences'
const retention = 180 * 24 * 60 * 60 * 1000
const attributionWindow = 30 * 60 * 1000

export type Receipt = Consent & { version: EventInput["policy"]; chosenAt: number }
let receipt: Receipt | null = null
let initialized = false
let attribution: { value: Attribution; validUntil: number } | null = null
let expiryTimer: number | undefined
const listeners = new Set<() => void>()

export const getReceipt = () => receipt
export const getServerReceipt = () => null

export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

function readReceipt(raw: string | null): Receipt | null {
  try {
    const value = raw && JSON.parse(raw)
    if (!value || value.version !== policy || typeof value.audience !== 'boolean'
      || typeof value.marketing !== 'boolean' || !Number.isSafeInteger(value.chosenAt)
      || value.chosenAt > Date.now() || Date.now() - value.chosenAt >= retention) return null
    return { version: policy, audience: value.audience, marketing: value.marketing, chosenAt: value.chosenAt }
  } catch { return null }
}

/**
 * Refus de l'audience enregistré par l'ancien bandeau, où « Tout refuser » couvrait les pages consultées.
 * Il est honoré sans limite de durée ni de version, même si le reçu lui-même a expiré.
 */
export function legacyRefusal(): boolean {
  const raw = window.localStorage.getItem(preferencesKey)
  try { return !!raw && JSON.parse(raw)?.audience === false } catch { return false }
}

/** Arrivée depuis une publication ou une campagne. Lecture locale : rien n'est transmis sans accord. */
export function arrivedFromCampaign(): boolean {
  const { source, campaign } = readAttribution(window.location.search, document.referrer)
  return !!campaign || (source !== 'unknown' && source !== 'google')
}

function setReceipt(value: Receipt | null) {
  const previous = receipt
  receipt = value
  window.clearTimeout(expiryTimer)
  if (value) {
    // Les navigateurs bornent la durée d'un timeout. Revalider après chaque tranche.
    const recheck = () => {
      if (Date.now() - value.chosenAt >= retention) setReceipt(null)
      else expiryTimer = window.setTimeout(recheck, Math.min(86_400_000, value.chosenAt + retention - Date.now()))
    }
    recheck()
  }
  if (!value?.marketing) {
    attribution = null
  } else if (!previous?.marketing) {
    const landingHere = !leftLanding && initialPath === window.location.pathname
    attribution = {
      value: landingHere ? readAttribution(window.location.search, document.referrer) : { source: 'unknown' },
      validUntil: Date.now() + attributionWindow,
    }
  }
  listeners.forEach(listener => listener())
}

let initialPath = ''
let leftLanding = false

export function markNavigation(pathname: string) {
  initializePreferences()
  if (pathname !== initialPath) leftLanding = true
}

export function initializePreferences() {
  if (!analyticsEnabled || initialized || typeof window === 'undefined') return
  initialized = true
  initialPath = window.location.pathname
  try { setReceipt(readReceipt(window.localStorage.getItem(preferencesKey))) } catch { /* Stockage bloqué. */ }
  window.addEventListener('storage', event => {
    if (event.key === preferencesKey || event.key === null) setReceipt(readReceipt(event.newValue))
  })
}

export function savePreferences(choices: Consent) {
  initializePreferences()
  if (!analyticsEnabled) return
  const value = { ...choices, version: policy, chosenAt: Math.floor(Date.now() / 60_000) * 60_000 } as const
  const previous = receipt
  setReceipt(value)
  if (analyticsProduction && !analyticsLocal && (value.audience || value.marketing || previous?.audience || previous?.marketing)) void prepareProof(value)
  try { window.localStorage.setItem(preferencesKey, JSON.stringify(value)) } catch { /* Le choix reste en mémoire. */ }
}

export function currentConsent(): Receipt | null {
  if (receipt && Date.now() - receipt.chosenAt >= retention) setReceipt(null)
  return receipt
}

let throttledUntil = 0

export function sendAction(page: Page, action: Action) {
  if (!analyticsEnabled || Date.now() < throttledUntil) return
  initializePreferences()
  const choices = currentConsent()
  if (!choices?.audience && !choices?.marketing) return
  const market = attribution && Date.now() < attribution.validUntil ? attribution.value : { source: 'unknown' as const }
  if (attribution && Date.now() >= attribution.validUntil) attribution = null

  const body: EventInput = {
    page, action, policy,
    audience: choices.audience,
    marketing: choices.marketing ? market : null,
  }
  if (analyticsLocal) {
    void post('/collect', body, 'omit').catch(() => undefined)
  } else {
    void prepareProof(choices).then(async valid => {
      if (!valid || currentConsent() !== choices || Date.now() < throttledUntil) return
      const response = await post('/collect', body, 'same-origin')
      if (response.status === 429) {
        const requested = Number(response.headers.get('Retry-After')) || 60
        throttledUntil = Date.now() + Math.min(3600, Math.max(60, requested)) * 1000
      }
    }).catch(() => { /* Le questionnaire reste utilisable même si le serveur est indisponible. */ })
  }
}

function post(endpoint: string, value: Receipt | EventInput, credentials: RequestCredentials) {
  return fetch(API + endpoint, {
    method: 'POST', credentials, referrerPolicy: 'no-referrer', keepalive: true,
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value),
  })
}

let proof: { choice: Receipt; validUntil: number; ready: Promise<boolean> } | undefined
let pendingProof = Promise.resolve(false)

function prepareProof(choice: Receipt) {
  if (proof?.choice === choice && proof.validUntil > Date.now()) return proof.ready
  const next = {
    choice, validUntil: Date.now() + 8 * 60_000,
    ready: pendingProof.then(async () => {
      if (receipt !== choice) return false
      try { return (await post('/consent', choice, 'same-origin')).ok }
      catch { return false }
    }),
  }
  proof = next
  pendingProof = next.ready
  void next.ready.then(ok => { if (!ok && proof === next) proof = undefined })
  return next.ready
}
