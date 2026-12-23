// Mesure d'audience anonyme des contenus (V2), distincte des statistiques soumises
// à l'accord du visiteur (client.ts). Voir docs/exploitation.md §5.
//
// - Un seul envoi par page lue, au moment où le visiteur la quitte ou la masque.
//   S'opposer avant de quitter la page suffit donc à ce que rien ne parte.
// - Aucun cookie, aucun identifiant, aucune lecture d'une donnée de campagne ou de
//   provenance. Seul le choix de s'opposer est mémorisé dans le navigateur.
import { API, type Consent } from './model'
import { analyticsEnabled, legacyRefusal, savePreferences } from './client'
import {
  CONTENT_POLICY, downloadName, measuredPath, oppositionCookie, scrollBucket, timeBucket, toolPaths, type ContentEvent,
} from './contentModel'

export const oppositionKey = 'leveil:content-opposition'

// --- Opposition ---------------------------------------------------------------

export type Opposition = 'none' | 'chosen' | 'browser'
const listeners = new Set<() => void>()

export function subscribeOpposition(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

/** « browser » : signal du navigateur (GPC, Do Not Track) ou stockage bloqué, donc opposition impossible à mémoriser. */
export function readOpposition(): Opposition {
  try {
    const signals = navigator as Navigator & { globalPrivacyControl?: boolean }
    if (signals.globalPrivacyControl || signals.doNotTrack === '1') return 'browser'
    if (document.cookie.split('; ').includes(oppositionCookie + '=1')) return 'chosen'
    const stored = window.localStorage.getItem(oppositionKey)
    if (stored !== null) return stored === '0' ? 'none' : 'chosen'
    // « Tout refuser » dans l'ancien bandeau couvrait aussi les pages consultées : ce refus vaut opposition.
    return legacyRefusal() ? 'chosen' : 'none'
  } catch { return 'browser' }
}
export const readServerOpposition = (): Opposition => 'none'

function remember(opposed: boolean) {
  try { window.localStorage.setItem(oppositionKey, opposed ? '1' : '0') } catch { /* readOpposition reste sur « browser ». */ }
  const attributes = '; Path=/; Secure; SameSite=Lax; Max-Age='
  document.cookie = oppositionCookie + '=' + (opposed ? '1' + attributes + 395 * 86400 : attributes + 0)
}

export function saveOpposition(opposed: boolean) {
  if (opposed) current = null
  remember(opposed)
  // Certains navigateurs (Safari) effacent après 7 jours ce qu'un script a mémorisé :
  // le serveur pose donc le même cookie, conservé 13 mois. Aucune statistique n'est envoyée.
  if (opposed) {
    void fetch(API + '/opposition', {
      method: 'POST', credentials: 'same-origin', referrerPolicy: 'no-referrer', keepalive: true,
      headers: { 'Content-Type': 'application/json' }, body: '{"opposed":true}',
    }).catch(() => undefined)
  }
  listeners.forEach(listener => listener())
}

/** Accord ou refus des statistiques facultatives. Refuser celles-ci ne vaut pas opposition à la mesure anonyme : son état est figé. */
export function saveConsent(choices: Consent) {
  const opposition = readOpposition()
  if (opposition !== 'browser') saveOpposition(opposition === 'chosen')
  savePreferences(choices)
}

// --- Mesure -------------------------------------------------------------------

type View = { path: string; sent: boolean; depth: number; active: number; visibleSince: number | null; downloads: string[] }
let current: View | null = null
let stopped = false
let installed = false
let frame = 0

const visible = () => document.visibilityState === 'visible'
const engagementMeasured = (path: string) => !toolPaths.includes(path)

function readDepth() {
  frame = 0
  if (current) current.depth = Math.max(current.depth, (window.scrollY + window.innerHeight) / document.documentElement.scrollHeight)
}
const scheduleDepth = () => { if (current && !frame) frame = requestAnimationFrame(readDepth) }

function install() {
  if (installed) return
  installed = true
  document.addEventListener('visibilitychange', () => {
    if (!visible()) flush()
    else if (current && current.visibleSince === null) current.visibleSince = performance.now()
  })
  window.addEventListener('pagehide', flush)
  window.addEventListener('scroll', scheduleDepth, { passive: true })
  document.addEventListener('click', event => {
    const link = event.target instanceof Element ? event.target.closest('a[href$=".pdf"]') : null
    const name = current && engagementMeasured(current.path) && link && downloadName(link.getAttribute('href') ?? '')
    if (current && name && current.downloads.length < 4) current.downloads.push(name)
  }, { capture: true, passive: true })
}

export function startView(pathname: string) {
  if (!analyticsEnabled) return
  flush()
  cancelAnimationFrame(frame)
  frame = 0
  const path = measuredPath(pathname)
  current = null
  const opposition = readOpposition()
  // L'ancien refus expire après 180 jours : l'opposition qui en découle est mémorisée à part, sans requête.
  if (opposition === 'chosen') remember(true)
  if (stopped || !path || opposition !== 'none') return
  install()
  current = { path, sent: false, depth: 0, active: 0, visibleSince: visible() ? performance.now() : null, downloads: [] }
  // Pages courtes, sans défilement : profondeur relevée une fois l'affichage stabilisé.
  window.setTimeout(scheduleDepth, 1500)
}

function flush() {
  const view = current
  if (!view || stopped) return
  if (readOpposition() !== 'none') { current = null; return }
  if (view.visibleSince !== null) {
    view.active += performance.now() - view.visibleSince
    view.visibleSince = null
  }
  const events: ContentEvent[] = []
  if (!view.sent) {
    if (!view.active) return // Onglet jamais affiché : ce n'est pas une lecture.
    events.push({ m: 'view' })
    if (engagementMeasured(view.path)) {
      const scroll = scrollBucket(view.depth)
      if (scroll) events.push({ m: 'scroll', d: scroll })
      events.push({ m: 'time', d: timeBucket(view.active) })
    }
  }
  for (const name of view.downloads.splice(0)) events.push({ m: 'download', d: name })
  view.sent = true
  if (!events.length) return
  // « omit » : aucun cookie n'accompagne la mesure, donc aucun lien avec un accord donné par ailleurs.
  void fetch(API + '/content', {
    method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ policy: CONTENT_POLICY, path: view.path, events }),
  }).then(response => {
    // Coupure, quota ou panne : plus aucun envoi jusqu'au prochain chargement du site.
    if (response.status !== 204 && response.status !== 400) stopped = true
  }).catch(() => { stopped = true })
}
