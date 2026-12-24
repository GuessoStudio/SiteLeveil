import {
  finishedMonths, finishedWeeks, isPartial, shiftMonth, type ContentReport, type Masked, type MonthStats,
} from '../src/lib/siteAnalytics/contentReport'
import { shiftDay } from '../src/lib/siteAnalytics/model'

type StoredMonth = Omit<MonthStats, 'partial'>
/** Réponse de `leveil_content_report` : valeurs déjà masquées dans la base. */
export type StoredContent = { current: StoredMonth; comparison: StoredMonth; weekly: { week: string; views: Masked }[] }

/** Mois demandé, ou le dernier terminé. `undefined` : demande refusée. `null` : aucun mois terminé depuis la mise en service. */
export function requestedMonth(query: URLSearchParams, today: string): string | null | undefined {
  if ([...query.keys()].some(key => key !== 'month' || query.getAll(key).length !== 1)) return
  const months = finishedMonths(today)
  const month = query.get('month')
  if (month === null) return months.at(-1)?.month ?? null
  return months.some(entry => entry.month === month) ? month : undefined
}

/** Arguments de la base. Seul le mois précédent est comparé : un an en arrière est déjà purgé (conservation de 13 mois). */
export const contentArgs = (month: string | null, today: string) => ({
  p_month: (month ?? shiftMonth(today.slice(0, 7), -1)) + '-01', p_compare: 'previous',
})

export function contentReport(data: StoredContent, month: string | null, today: string, synthetic: boolean): ContentReport {
  const months = finishedMonths(today)
  // Recopie champ par champ : un champ ajouté un jour en base ne sortirait pas d'ici sans relecture.
  const stats = (stored: StoredMonth, wanted: string | null): MonthStats | null => {
    const known = months.find(entry => entry.month === wanted)
    return known ? {
      ...known,
      site: stored.site,
      pages: stored.pages.map(({ path, views, engagement, downloads }) => ({
        path, views,
        engagement: engagement && engagement.map(({ metric, detail, value }) => ({ metric, detail, value })),
        downloads: downloads.map(({ detail, value }) => ({ detail, value })),
      })),
    } : null // Avant la mise en service ou après la purge : absent, et surtout pas « < 10 ».
  }
  const weekly = new Map(data.weekly.map(row => [row.week, row.views]))
  return {
    synthetic, months,
    current: stats(data.current, month),
    previous: stats(data.comparison, month && shiftMonth(month, -1)),
    // Une semaine sans ligne en base vaut zéro : elle s'affiche « < 10 », comme les autres petits volumes.
    weeks: finishedWeeks(today).map(week => ({
      week, partial: isPartial(week, shiftDay(week, 6)), views: weekly.get(week) ?? '< 10',
    })),
  }
}

/** Cellule CSV. L'apostrophe empêche un tableur d'exécuter un texte comme une formule. */
const cell = (value: string) => '"' + (/^[=+\-@\t\r]/.test(value) ? "'" : '') + value.replaceAll('"', '""') + '"'

const details: Record<string, string> = {
  't0': 'moins de 10 s', 't10': '10 à 30 s', 't30': '30 s à 1 min', 't60': '1 à 3 min', 't180': '3 à 10 min', 't600': '10 min et plus',
  '25': '25 à 49 % de la page', '50': '50 à 74 % de la page', '75': '75 à 97 % de la page', '100': 'jusqu’en bas',
}

/** Export : uniquement les valeurs masquées du rapport affiché, sans calcul ni donnée en plus. */
export function contentCsv(report: ContentReport) {
  const rows = [['Source', 'Période', 'Couverture', 'Page', 'Mesure', 'Détail', 'Nombre arrondi']]
  const source = (report.synthetic ? 'Données fictives · ' : '') + 'V2 mesure anonyme, vues et non visiteurs'
  const add = (period: string, partial: boolean, page: string, measure: string, detail: string, value: Masked) =>
    rows.push([source, period, partial ? 'Partielle' : 'Complète', page, measure, detail, String(value)])
  for (const stats of [report.current, report.previous]) {
    if (!stats) continue
    add(stats.month, stats.partial, 'Site entier', 'Vues', '', stats.site)
    for (const page of stats.pages) {
      add(stats.month, stats.partial, page.path, 'Vues', '', page.views)
      for (const row of page.engagement ?? []) {
        add(stats.month, stats.partial, page.path, row.metric === 'time' ? 'Temps de lecture' : 'Défilement', details[row.detail] ?? row.detail, row.value)
      }
      for (const row of page.downloads) add(stats.month, stats.partial, page.path, 'Téléchargements', row.detail, row.value)
    }
  }
  // Mois antérieur à la mise en service : dit explicitement, pour ne pas être lu comme un mois sans trafic.
  if (report.current && !report.previous) {
    rows.push([source, shiftMonth(report.current.month, -1), 'Non mesurée', 'Site entier', 'Vues', '', 'Non mesuré'])
  }
  for (const week of report.weeks) add('Semaine du ' + week.week, week.partial, 'Site entier', 'Vues', '', week.views)
  return '\uFEFF' + rows.map(row => row.map(cell).join(';')).join('\r\n') + '\r\n'
}
