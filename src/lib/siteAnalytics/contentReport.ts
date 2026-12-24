// Lecture de la mesure anonyme (V2) : règles d'affichage partagées par le serveur
// (rapport, export) et le tableau de bord. Rien ici ne touche à la collecte.
// Toutes les valeurs reçues sont DÉJÀ masquées par la base (« masquage-2 »).
import { dayKey, periodFor, shiftDay } from './model'

/** Mise en service de la collecte : 24 décembre 2026, 13 h 41 à Paris. */
export const CONTENT_START = new Date('2026-12-24T12:41:22Z')
/** Coupures de la collecte (jours inclus), à noter ici : les périodes touchées deviennent partielles. */
export const contentGaps: readonly { from: string; to: string }[] = []

export type Masked = number | '< 10'
export type PageStats = {
  path: string
  views: Masked
  engagement: { metric: 'scroll' | 'time'; detail: string; value: Masked }[] | null
  downloads: { detail: string; value: Masked }[]
}
export type MonthStats = { month: string; partial: boolean; site: Masked; pages: PageStats[] }
export type WeekStats = { week: string; partial: boolean; views: Masked }
export type ContentReport = {
  synthetic: boolean
  /** Mois terminés depuis la mise en service, du plus ancien au plus récent. */
  months: { month: string; partial: boolean }[]
  current: MonthStats | null
  previous: MonthStats | null
  weeks: WeekStats[]
}

const startDay = dayKey(CONTENT_START)

export function shiftMonth(month: string, offset: number) {
  const date = new Date(month + '-01T12:00:00Z')
  date.setUTCMonth(date.getUTCMonth() + offset)
  return date.toISOString().slice(0, 7)
}
export const daysIn = (month: string) => Number(shiftDay(shiftMonth(month, 1) + '-01', -1).slice(8))

/** Partielle : le premier jour mesuré (24 décembre, à partir de 13 h 41) n'est pas un jour entier. */
export const isPartial = (from: string, to: string) =>
  from <= startDay || contentGaps.some(gap => gap.from <= to && gap.to >= from)
export const monthPartial = (month: string) => isPartial(month + '-01', month + '-' + daysIn(month))

/** La base garde le mois en cours et les 12 précédents : rien n'est proposé au-delà, ni avant la mise en service. */
export function finishedMonths(today: string) {
  const months: ContentReport['months'] = []
  for (let month = shiftMonth(today.slice(0, 7), -12); month < today.slice(0, 7); month = shiftMonth(month, 1)) {
    if (month >= startDay.slice(0, 7)) months.push({ month, partial: monthPartial(month) })
  }
  return months
}

/** 13 dernières semaines terminées, depuis celle de la mise en service. */
export function finishedWeeks(today: string) {
  const current = periodFor(today, 'week')
  return Array.from({ length: 13 }, (_, index) => shiftDay(current, 7 * (index - 13)))
    .filter(week => week >= periodFor(startDay, 'week'))
}

/** Dates auxquelles les premiers chiffres deviennent lisibles. */
export function milestones() {
  const firstMonth = startDay.slice(0, 7)
  return {
    week: shiftDay(periodFor(startDay, 'week'), 7),
    month: shiftMonth(firstMonth, 1) + '-01',
    fullMonth: shiftMonth(firstMonth, 2) + '-01',
    comparison: shiftMonth(firstMonth, 3) + '-01',
  }
}

/** Valeurs réelles possibles derrière une valeur masquée. */
export const bounds = (value: Masked): [number, number] =>
  value === '< 10' ? [0, 9] : [Math.max(10, value - 5), value + 4]

/** Sous 100 vues, l'arrondi à la dizaine pèse trop pour lire un pourcentage. */
export const RATE_MINIMUM = 100
const RATE_MAX_WIDTH = 0.2

export type Variation = { kind: 'none'; reason: 'absent' | 'partial' | 'volume' } | { kind: 'stable' } | { kind: 'change'; percent: number }

/** Écart à durée égale (vues par jour), seulement entre deux mois complets et assez lus. */
export function variation(current: Masked, previous: Masked | undefined, month: string, reference: string | undefined): Variation {
  if (previous === undefined || !reference) return { kind: 'none', reason: 'absent' }
  if (monthPartial(month) || monthPartial(reference)) return { kind: 'none', reason: 'partial' }
  if (current === '< 10' || previous === '< 10' || current < RATE_MINIMUM || previous < RATE_MINIMUM) return { kind: 'none', reason: 'volume' }
  const perDay = daysIn(reference) / daysIn(month)
  const [currentLow, currentHigh] = bounds(current)
  const [previousLow, previousHigh] = bounds(previous)
  if (currentLow * perDay / previousHigh <= 1 && currentHigh * perDay / previousLow >= 1) return { kind: 'stable' }
  return { kind: 'change', percent: Math.round((current * perDay / previous - 1) * 100) }
}

export type Share = { kind: 'none' } | { kind: 'share'; percent: number; low: number; high: number }

/** Part des vues atteignant certaines tranches. Absente si le volume ou la précision ne permettent pas de la lire. */
export function share(page: PageStats, metric: 'scroll' | 'time', details: readonly string[]): Share {
  if (!page.engagement || page.views === '< 10' || page.views < RATE_MINIMUM) return { kind: 'none' }
  const parts = page.engagement.filter(row => row.metric === metric && details.includes(row.detail)).map(row => bounds(row.value))
  const [viewsLow, viewsHigh] = bounds(page.views)
  const low = parts.reduce((sum, part) => sum + part[0], 0) / viewsHigh
  const high = Math.min(1, parts.reduce((sum, part) => sum + part[1], 0) / viewsLow)
  if (parts.length !== details.length || high - low > RATE_MAX_WIDTH) return { kind: 'none' }
  return { kind: 'share', percent: Math.round((low + high) * 10) * 5, low: Math.floor(low * 100), high: Math.ceil(high * 100) }
}
export const readOneMinute = (page: PageStats) => share(page, 'time', ['t60', 't180', 't600'])
export const scrolledMost = (page: PageStats) => share(page, 'scroll', ['75', '100'])
