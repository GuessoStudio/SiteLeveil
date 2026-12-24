export const POLICY_VERSION = 'analytics-1'
export const SIMULATION_POLICY = 'analytics-mvp-1'
export const API = '/api/leveil-analytics'

export const pages = {
  home: { path: '/', label: 'Accueil', kind: 'page' },
  blog: { path: '/blog', label: 'Blog', kind: 'page' },
  neuroplasticite: { path: '/blog/neuroplasticite-cerveau', label: 'Neuroplasticité : comment reprogrammer son cerveau', kind: 'article' },
  ecoute: { path: '/blog/ecoute-active-technique-carl-rogers', label: 'Écoute active', kind: 'article' },
  bfas40: { path: '/test-personnalite-big-five', label: 'Big Five · BFAS-40', kind: 'test' },
} as const

export type Page = keyof typeof pages

export const actions = {
  view: 'Vues',
  start: 'Débuts',
  finish: 'Fins',
  png: 'Clics PNG',
  share: 'Actions de partage',
  copy: 'Liens copiés',
} as const

export type Action = keyof typeof actions
export type Counts = Record<Action, number>

export function emptyCounts(): Counts {
  return { view: 0, start: 0, finish: 0, png: 0, share: 0, copy: 0 }
}

export const sources = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  google: 'Recherche Google',
  unknown: 'Origine inconnue',
} as const

export type Source = keyof typeof sources

// `channels` : sources pour lesquelles la campagne est gardée, avec ou sans contenu.
// `contents` : codes utm_content acceptés, chacun pour un seul canal.
export const campaigns = {
  'big-five-lancement': {
    label: 'Lancement Big Five',
    channels: ['instagram', 'facebook', 'youtube', 'tiktok'],
    contents: { 'reel-big-five': 'instagram', 'post-big-five': 'facebook', 'short-big-five': 'youtube', 'tiktok-big-five': 'tiktok' },
  },
  'capsules-neuro': {
    label: 'Capsules neurosciences',
    channels: ['instagram', 'youtube'],
    contents: { 'reel-neuro': 'instagram', 'short-neuro': 'youtube' },
  },
  bigfive: {
    label: 'Série vidéo Big Five',
    channels: ['facebook', 'instagram', 'youtube', 'tiktok'],
    contents: { mbti: 'facebook', ambivert: 'facebook', 'en-boucle': 'facebook', maitrise: 'facebook', changer: 'facebook' },
  },
} as const satisfies Record<string, { label: string; channels: readonly Source[]; contents: Record<string, Source> }>

export type Campaign = keyof typeof campaigns

// Codes utm_campaign déjà publiés sous une autre forme (liens courts en bio).
export const campaignAliases: Readonly<Record<string, Campaign>> = { bf: 'bigfive' }

export function campaignForCode(code: unknown): Campaign | undefined {
  if (hasKey(campaigns, code)) return code
  return hasKey(campaignAliases, code) ? campaignAliases[code] : undefined
}

export function campaignAllows(campaign: Campaign, source: Source): boolean {
  return (campaigns[campaign].channels as readonly Source[]).includes(source)
}

export function contentAllowed(campaign: Campaign, source: Source, content: unknown): content is string {
  const contents: Readonly<Record<string, Source>> = campaigns[campaign].contents
  return hasKey(contents, content) && contents[content] === source
}

export type Attribution = { source: Source; campaign?: Campaign; content?: string }
export type Stream = 'audience' | 'marketing'
export type Grain = 'day' | 'week' | 'month'
export type Consent = { audience: boolean; marketing: boolean }
export type EventInput = {
  page: Page
  action: Action
  policy: typeof POLICY_VERSION | typeof SIMULATION_POLICY
  audience: boolean
  marketing: Attribution | null
}

export function hasKey<T extends object>(table: T, key: unknown): key is keyof T {
  return typeof key === 'string' && Object.prototype.hasOwnProperty.call(table, key)
}

export function pageForPath(path: string): Page | undefined {
  const cleanPath = path.replace(/\/+$/, '') || '/'
  return (Object.keys(pages) as Page[]).find(page => pages[page].path === cleanPath)
}

const parisDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit',
})

export function dayKey(date: Date): string {
  return parisDate.format(date)
}

export function shiftDay(day: string, offset: number): string {
  const date = new Date(day + 'T12:00:00Z')
  date.setUTCDate(date.getUTCDate() + offset)
  return date.toISOString().slice(0, 10)
}

export function periodFor(day: string, grain: Grain): string {
  if (grain === 'day') return day
  if (grain === 'month') return day.slice(0, 7)
  const weekday = new Date(day + 'T12:00:00Z').getUTCDay()
  return shiftDay(day, -((weekday + 6) % 7))
}

export type Filters = {
  days: 'today' | 'week' | 7 | 28 | 90
  grain: Grain
  page?: Page
  test?: 'bfas40'
  source?: Source
  campaign?: Campaign
  content?: string
  stream: Stream
}

export type ReportRow = { key: string; label: string; counts: Counts }
export type Report = {
  stream: Stream
  start: string
  end: string
  samples: ReportRow[]
  pages: ReportRow[]
  sources: ReportRow[]
  campaigns: ReportRow[]
  contents: ReportRow[]
  totals: Counts
  totalsExact: boolean
  coverage: { known: number; total: number }
  completion: { starts: number; finishes: number }
  synthetic: boolean
  collecting: boolean
  minimumGrain?: 'week'
}

/** Taux de la V1 : volumes arrondis par paliers de cinq, donc illisibles sur une petite base, ou si les fins dépassent les débuts. */
export const RATE_BASE = 50
export const consentedRate = (count: number, total: number) => total >= RATE_BASE && count <= total ? count / total : undefined

/** Début de la mesure avec accord. Avant cette date : non mesuré, et non « zéro ». */
export const CONSENT_START = '2026-12-09'
export const measuredFrom = (start: string) => start < CONSENT_START ? CONSENT_START : start

export function sumCounts(rows: readonly ReportRow[]): Counts {
  const totals = emptyCounts()
  for (const row of rows) for (const action of Object.keys(actions) as Action[]) totals[action] += row.counts[action]
  return totals
}

/** Ligne « non attribué » : ce que la courbe compte sans que ce tableau puisse le rattacher. Les deux totaux restent égaux. */
export function withRemainder(rows: ReportRow[], samples: readonly ReportRow[], label: string): ReportRow[] {
  const all = sumCounts(samples), listed = sumCounts(rows), counts = emptyCounts()
  for (const action of Object.keys(actions) as Action[]) counts[action] = Math.max(0, all[action] - listed[action])
  return Object.values(counts).some(Boolean) ? [...rows, { key: 'remainder', label, counts }] : rows
}

export type SeriesPoint = { key: string; partial: boolean; counts: Counts | null }

/**
 * Périodes de la courbe, sans trou : `counts` vaut null quand le volume est masqué, jamais zéro.
 * Les petits volumes connus au mois seulement sont rendus à part (`monthly`) : ils n'ont pas leur place entre deux semaines.
 */
export function consentedSeries(report: Report, grain: Grain): { points: SeriesPoint[]; monthly: ReportRow[] } {
  const unit: Grain = grain === 'day' && report.minimumGrain === 'week' ? 'week' : grain
  const known = new Map(report.samples.map(row => [row.key, row.counts]))
  const monthly = unit === 'month' ? [] : report.samples.filter(row => row.key.length === 7)
  const points: SeriesPoint[] = []
  if (known.size === 0) return { points, monthly }
  for (let day = measuredFrom(report.start); day <= report.end; day = shiftDay(day, 1)) {
    const key = periodFor(day, unit)
    if (points[points.length - 1]?.key === key) continue
    const from = unit === 'month' ? key + '-01' : key
    const to = unit === 'day' ? key : unit === 'week' ? shiftDay(key, 6) : shiftDay(shiftDay(from, 31).slice(0, 7) + '-01', -1)
    const counts = known.get(key)
    points.push({
      key, partial: from < measuredFrom(report.start) || to > report.end || (unit !== 'day' && from <= CONSENT_START && to >= CONSENT_START),
      counts: counts && Object.values(counts).some(Boolean) ? counts : null,
    })
  }
  return { points, monthly }
}
