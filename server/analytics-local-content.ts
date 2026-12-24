// Données FICTIVES de la mesure anonyme, pour le tableau de bord local seulement.
// Reproduit le masquage de la base (`mask_ten`, seuils 10 et 30) ; la référence reste la migration SQL.
import { toolPaths } from '../src/lib/siteAnalytics/contentModel'
import { CONTENT_START, daysIn, finishedMonths, finishedWeeks, monthPartial, shiftMonth, type Masked } from '../src/lib/siteAnalytics/contentReport'
import { dayKey, shiftDay } from '../src/lib/siteAnalytics/model'
import type { StoredContent } from './analytics-content-report'

export const mask = (count: number): Masked => count < 10 ? '< 10' : Math.round(count / 10) * 10
const pages: [string, number][] = [
  ['/', 210], ['/test-personnalite-big-five/', 188], ['/blog/burn-out-signaux-neurobiologiques-recuperation/', 164],
  ['/blog/ecoute-active-technique-carl-rogers/', 131], ['/blog/', 96], ['/blog/neuroplasticite-cerveau/', 88],
  ['/blog/anxiete-mecanismes-neurologiques-solutions-scientifiques/', 57], ['/blog/biais-cognitifs-liste-psychologie/', 44],
  ['/ressources/', 38], ['/blog/surmonter-rejet-social/', 27], ['/calculateur-sommeil/', 19],
  ['/blog/dissonance-cognitive-definition-exemples/', 14], ['/blog/systeme-limbique-cerveau-emotionnel/', 7], ['/contact/', 4],
]
const spread = { scroll: { 25: 0.14, 50: 0.19, 75: 0.17, 100: 0.33 }, time: { t0: 0.17, t10: 0.19, t30: 0.18, t60: 0.27, t180: 0.15, t600: 0.04 } }

function simulatedRows(month: string) {
  const age = finishedMonths(shiftMonth(month, 1) + '-01').length
  return pages.map(([path, base], index) => ({
    path, count: Math.round(base * (monthPartial(month) ? 7.4 / daysIn(month) : 1 + age * ((index * 7) % 5 - 1) * 0.07)),
  }))
}
/** Vues du site par jour mesuré : les semaines et les mois simulés viennent du même trafic. */
const perDay = (day: string) => day < dayKey(CONTENT_START) ? 0
  : simulatedRows(day.slice(0, 7)).reduce((sum, row) => sum + row.count, 0) / (monthPartial(day.slice(0, 7)) ? 7.4 : daysIn(day.slice(0, 7)))

function simulatedMonth(month: string) {
  const rows = simulatedRows(month)
  return {
    month,
    site: mask(rows.reduce((sum, row) => sum + row.count, 0)),
    pages: rows.filter(row => row.count >= 10).map(({ path, count }) => ({
      path, views: mask(count),
      engagement: count < 30 ? null : (['scroll', 'time'] as const).flatMap(metric => Object.entries(spread[metric])
        .map(([detail, part]) => ({ metric, detail, value: mask(toolPaths.includes(path) ? 0 : Math.round(count * part)) }))),
      downloads: count >= 100 && path.startsWith('/blog/') && path !== '/blog/' ? [{ detail: path.slice(6, -1) + '-guide', value: mask(Math.round(count * 0.12)) }] : [],
    })),
  }
}

export function simulatedContent(month: string, today: string): StoredContent {
  return {
    current: simulatedMonth(month.slice(0, 7)),
    comparison: simulatedMonth(shiftMonth(month.slice(0, 7), -1)),
    weekly: finishedWeeks(today).map((week, index) => ({
      week, views: mask(Math.round((0.88 + (index * 5 % 7) * 0.04) * Array.from({ length: 7 }, (_, day) => perDay(shiftDay(week, day))).reduce((sum, views) => sum + views, 0))),
    })),
  }
}
