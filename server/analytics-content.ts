import { isIP } from 'node:net'
import catalog from '../src/lib/siteAnalytics/content-catalog.json'
import { CONTENT_POLICY, scrollBucket, timeBucket, toolPaths, type ContentEvent } from '../src/lib/siteAnalytics/contentModel'
// Seule fonction de troncature du site, déjà testée : la réutiliser sans modifier `subscribe`.
import { reseauDe } from '../netlify/functions/subscribe'
import { isObject, onlyKeys } from './analytics-validation'

const paths = new Set(catalog.paths)
const downloads = new Set(catalog.downloads)
const scrolls = new Set([0.25, 0.5, 0.75, 1].map(depth => scrollBucket(depth)))
const times = new Set([0, 10_000, 30_000, 60_000, 180_000, 600_000].map(timeBucket))

export type ContentBatch = { path: string; events: ContentEvent[] }

/** Listes fermées : chemin publié, mesure et tranche connues. Tout champ en plus fait refuser l'envoi. */
export function parseContent(body: Record<string, unknown>): ContentBatch | undefined {
  if (!onlyKeys(body, ['policy', 'path', 'events']) || body.policy !== CONTENT_POLICY ||
    typeof body.path !== 'string' || !paths.has(body.path) ||
    !Array.isArray(body.events) || body.events.length < 1 || body.events.length > 8) return
  const tool = toolPaths.includes(body.path)
  const events: ContentEvent[] = []
  for (const event of body.events as unknown[]) {
    if (!isObject(event) || !onlyKeys(event, ['m', 'd'])) return
    const { m, d } = event
    if (m === 'view') {
      if (d !== undefined || events.some(previous => previous.m === 'view')) return
      events.push({ m })
      continue
    }
    if (tool || typeof d !== 'string') return
    if (m === 'scroll' ? !scrolls.has(d) : m === 'time' ? !times.has(d) : m === 'download' ? !downloads.has(d) : true) return
    if (m !== 'download' && events.some(previous => previous.m === m)) return
    events.push({ m: m as ContentEvent['m'], d })
  }
  return { path: body.path, events }
}

/** Robots déclarés et navigateurs qui demandent à ne pas être suivis : rien n'est compté. */
export function ignored(headers: Headers) {
  return headers.get('sec-gpc') === '1' || headers.get('dnt') === '1' ||
    /(?<!cu)bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp|curl|wget|python|node/i.test(headers.get('user-agent') || 'bot')
}

/** Réseau tronqué (/24 ou /48) : l'adresse complète n'entre jamais dans l'empreinte de débit. */
export const contentNetwork = (ip: string) => isIP(ip) ? reseauDe(ip) : undefined
