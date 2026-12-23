export const POLICY_VERSION = 'analytics-1'
export const SIMULATION_POLICY = 'analytics-mvp-1'
export const API = '/api/leveil-analytics'

export const pages = {
  home: { path: '/', label: 'Accueil', kind: 'page' },
  blog: { path: '/blog', label: 'Blog', kind: 'page' },
  neuroplasticite: { path: '/blog/neuroplasticite-cerveau', label: 'Neuroplasticité : comment reprogrammer son cerveau', kind: 'article' },
  ecoute: { path: '/blog/ecoute-active-technique-carl-rogers', label: 'Écoute active', kind: 'article' },
  bfas40: { path: '/test-personnalite-big-five', label: 'Big Five · BFAS-40', kind: 'test' },
  // Pseudo-page : le formulaire du guide « Le deuxième regard » (accueil et modale des
  // fiches). `pageForPath` ne la renvoie jamais : aucune vue de page n'est comptée sous ce nom.
  guide: { path: '/#newsletter', label: 'Formulaire du guide', kind: 'form' },
} as const

export type Page = keyof typeof pages

export const actions = {
  view: 'Vues',
  start: 'Débuts',
  finish: 'Fins',
  png: 'Clics PNG',
  share: 'Actions de partage',
  copy: 'Liens copiés',
  exposure: 'Formulaire vu',
  request: 'Inscriptions demandées',
} as const

export type Action = keyof typeof actions
export type Counts = Record<Action, number>

export function emptyCounts(): Counts {
  return { view: 0, start: 0, finish: 0, png: 0, share: 0, copy: 0, exposure: 0, request: 0 }
}

// Actions acceptées pour chaque type de page. Le formulaire du guide n'a pas de « vue » :
// son affichage est compté à part (`exposure`) pour ne pas gonfler les vues de pages.
export const pageActions = {
  page: ['view'],
  article: ['view'],
  test: ['view', 'start', 'finish', 'png', 'share', 'copy'],
  form: ['exposure', 'request'],
} as const satisfies Record<(typeof pages)[keyof typeof pages]['kind'], readonly Action[]>

export function actionAllowed(page: Page, action: Action): boolean {
  return (pageActions[pages[page].kind] as readonly Action[]).includes(action)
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
  // Vidéos qui renvoient vers le guide gratuit (utm_campaign=deuxieme-regard).
  'deuxieme-regard': {
    label: 'Guide « Le deuxième regard »',
    channels: ['tiktok', 'instagram', 'youtube', 'facebook'],
    contents: {},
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
  // Le formulaire du guide n'est pas une page : il n'est jamais renvoyé ici.
  return (Object.keys(pages) as Page[]).find(page => pages[page].kind !== 'form' && pages[page].path === cleanPath)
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
