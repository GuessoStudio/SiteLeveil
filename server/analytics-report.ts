import {
  actions, campaigns, dayKey, emptyCounts, pages, periodFor, shiftDay, sources,
  type Action, type Attribution, type Counts, type EventInput, type Filters, type Page,
  type Report, type ReportRow, type Stream,
} from '../src/lib/siteAnalytics/model'

type Cell = { day: string; page: Page; stream: Stream; attribution: Attribution | null; counts: Counts }
const metricKeys = Object.keys(actions) as Action[]
const minimum = 10

export function add(totals: Counts, counts: Counts) {
  for (const action of metricKeys) totals[action] += counts[action]
}

function releasedCounts(counts: Counts): Counts {
  const values = emptyCounts()
  for (const action of metricKeys) {
    if (counts[action] >= minimum) values[action] = Math.round(counts[action] / 10) * 10
  }
  return values
}

export function group(target: Map<string, ReportRow>, key: string, label: string, counts: Counts) {
  const row = target.get(key) ?? { key, label, counts: emptyCounts() }
  add(row.counts, counts)
  target.set(key, row)
}

export const orderedRows = (target: Map<string, ReportRow>) =>
  [...target.values()].sort((a, b) => b.counts.view - a.counts.view || a.label.localeCompare(b.label, 'fr'))

export function createLocalStore() {
  const cells = new Map<string, Cell>()

  function increment(day: string, page: Page, stream: Stream, action: Action, attribution: Attribution | null, by = 1) {
    const key = JSON.stringify([day, page, stream, attribution?.source, attribution?.campaign, attribution?.content])
    const cell = cells.get(key) ?? { day, page, stream, attribution, counts: emptyCounts() }
    cell.counts[action] += by
    cells.set(key, cell)
  }

  return {
    increment,
    record(date: Date, event: EventInput) {
      const day = dayKey(date)
      if (event.audience) increment(day, event.page, 'audience', event.action, null)
      if (event.marketing) increment(day, event.page, 'marketing', event.action, event.marketing)
    },
    report(now: Date, filters: Filters, collecting: boolean): Report {
      const today = dayKey(now)
      const end = typeof filters.days === 'number' ? shiftDay(today, -1) : today
      const start = filters.days === 'today' ? today : filters.days === 'week'
        ? periodFor(today, 'week') : shiftDay(end, 1 - filters.days)
      const samples = new Map<string, ReportRow>()
      const pageRows = new Map<string, ReportRow>()
      const sourceRows = new Map<string, ReportRow>()
      const campaignRows = new Map<string, ReportRow>()
      const contentRows = new Map<string, ReportRow>()
      const totals = emptyCounts()
      const global = emptyCounts()
      const totalsExact = !(filters.page || filters.test || filters.source || filters.campaign || filters.content)
      const coverage = { known: 0, total: 0 }
      const completion = { starts: 0, finishes: 0 }
      for (let day = start; day <= end; day = shiftDay(day, 1)) {
        if (day === today) break
        const period = periodFor(day, filters.grain)
        if (!samples.has(period)) group(samples, period, period, emptyCounts())
      }

      for (const cell of cells.values()) {
        const { day, page, attribution, stream } = cell
        if (stream !== filters.stream || day < start || day > end
          || (filters.page && page !== filters.page) || (filters.test && page !== filters.test)) continue
        if (totalsExact) add(global, cell.counts)
        if (day === today) continue

        const counts = releasedCounts(cell.counts)
        if (!metricKeys.some(action => counts[action])) continue
        if (stream === 'marketing') {
          // La couverture porte sur toutes les vues marketing, avant les filtres d'acquisition.
          coverage.total += counts.view
          if (attribution?.source !== 'unknown') coverage.known += counts.view
        }
        if ((filters.source && attribution?.source !== filters.source)
          || (filters.campaign && attribution?.campaign !== filters.campaign)
          || (filters.content && attribution?.content !== filters.content)) continue

        const period = periodFor(day, filters.grain)
        group(samples, period, period, counts)
        group(pageRows, page, pages[page].label, counts)
        if (attribution) {
          group(sourceRows, attribution.source, sources[attribution.source], counts)
          if (attribution.campaign) group(campaignRows, attribution.campaign, campaigns[attribution.campaign].label, counts)
          if (attribution.content) group(contentRows, attribution.content, attribution.content, counts)
        }
        add(totals, counts)
        // Les deux compteurs peuvent être publiés séparément. Le ratio ne compare
        // que les cellules où les deux valeurs franchissent le seuil.
        if (counts.start > 0 && counts.finish > 0) {
          completion.starts += counts.start
          completion.finishes += counts.finish
        }
      }
      return {
        stream: filters.stream, start, end, samples: [...samples.values()], pages: orderedRows(pageRows),
        sources: orderedRows(sourceRows), campaigns: orderedRows(campaignRows), contents: orderedRows(contentRows),
        totals: totalsExact ? global : totals, totalsExact, coverage, completion, synthetic: true, collecting,
      }
    },
  }
}

export function seedLocalStore(now: Date) {
  const store = createLocalStore()
  const day = dayKey(now)
  const channels: Attribution[] = [
    { source: 'instagram', campaign: 'big-five-lancement', content: 'reel-big-five' },
    { source: 'youtube', campaign: 'big-five-lancement', content: 'short-big-five' },
    { source: 'tiktok', campaign: 'big-five-lancement', content: 'tiktok-big-five' },
    { source: 'facebook', campaign: 'big-five-lancement', content: 'post-big-five' },
    { source: 'google' },
    { source: 'unknown' },
  ]
  for (let offset = 1; offset <= 90; offset++) {
    const date = shiftDay(day, -offset)
    const trend = 50 + ((offset * 37) % 70) + Math.max(0, 60 - offset)
    for (const [index, page] of (Object.keys(pages) as Page[]).entries()) {
      if (page === 'guide') continue
      store.increment(date, page, 'audience', 'view', null, trend + 17 * index)
      if (page !== 'bfas40') continue
      store.increment(date, page, 'audience', 'start', null, Math.round(trend * 0.8))
      store.increment(date, page, 'audience', 'finish', null, Math.round(trend * 0.54))
      store.increment(date, page, 'audience', 'png', null, 15 + (offset % 18))
      store.increment(date, page, 'audience', 'share', null, 10 + (offset % 21))
      store.increment(date, page, 'audience', 'copy', null, 8 + (offset % 14))
      for (const [rank, channel] of channels.entries()) {
        const views = Math.round(trend * (0.50 - rank * 0.052))
        store.increment(date, page, 'marketing', 'view', channel, views)
        store.increment(date, page, 'marketing', 'start', channel, Math.round(views * 0.69))
        store.increment(date, page, 'marketing', 'finish', channel, Math.round(views * 0.45))
        store.increment(date, page, 'marketing', 'png', channel, Math.round(views * 0.19))
        store.increment(date, page, 'marketing', 'share', channel, Math.round(views * 0.22))
        store.increment(date, page, 'marketing', 'copy', channel, Math.round(views * 0.17))
      }
    }
    const capsule: Attribution = {
      source: 'youtube', campaign: 'capsules-neuro', content: 'short-neuro',
    }
    store.increment(date, 'neuroplasticite', 'marketing', 'view', capsule, Math.round(trend * 0.34))
    // Simulation locale du formulaire du guide (jamais utilisée en production).
    store.increment(date, 'guide', 'audience', 'exposure', null, Math.round(trend * 0.6))
    store.increment(date, 'guide', 'audience', 'request', null, 2 + (offset % 7))
    const guideVideo: Attribution = { source: 'tiktok', campaign: 'deuxieme-regard' }
    store.increment(date, 'guide', 'marketing', 'exposure', guideVideo, Math.round(trend * 0.2))
    store.increment(date, 'guide', 'marketing', 'request', guideVideo, 1 + (offset % 4))
  }
  return store
}

export function reportCsv(report: Report) {
  const rows = [
    ['Groupe', 'Libellé', 'Périmètre', 'Du', 'Au', 'Fuseau', ...Object.values(actions),
      'Rapport de complétion (%)', 'Vues d’origine connue (%)'],
  ]
  const context = [report.stream === 'marketing' ? 'Marketing consenti' : 'Audience consentie',
    report.start, report.end, 'Europe/Paris']
  const ratio = (count: number, total: number) => total ? (100 * count / total).toFixed(1).replace('.', ',') : ''
  const summary = report.totalsExact ? 'Totaux globaux exacts' : 'Volumes filtrés publiables'
  rows.push(['Synthèse', report.synthetic ? 'Données fictives · ' + summary : summary, ...context,
    ...metricKeys.map(action => report.totalsExact || report.totals[action] ? String(report.totals[action]) : ''),
    ratio(report.completion.finishes, report.completion.starts), ratio(report.coverage.known, report.coverage.total)])
  for (const [label, items] of Object.entries({
    Période: report.samples, Page: report.pages, Source: report.sources,
    Campagne: report.campaigns, Contenu: report.contents,
  })) {
    for (const row of items) {
      rows.push([label, row.label, ...context, ...metricKeys.map(action => row.counts[action] ? String(row.counts[action]) : ''), '', ''])
    }
  }
  return '\uFEFF' + rows.map(row => row.map(value => '"' + value.replaceAll('"', '""') + '"').join(';')).join('\r\n') + '\r\n'
}
