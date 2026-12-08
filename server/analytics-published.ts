import {
  campaigns, emptyCounts, pages, periodFor, shiftDay, sources,
  type Action, type Filters, type Page, type Report, type ReportRow, type Source,
} from '../src/lib/siteAnalytics/model'
import { add, group, orderedRows } from './analytics-report'

type PublishedCell = {
  page: Page
  action: Action
  source: Source | ''
  campaign: keyof typeof campaigns | ''
  content: string
  first_day: string
  after_day: string
  month_start: string
  precision: 'month' | 'week'
  hits: number
}

export type PublishedData = { day: string; rows: PublishedCell[]; collecting: boolean }

export function publishedReport(data: PublishedData, filters: Filters, synthetic: boolean): Report {
  const end = shiftDay(periodFor(data.day, 'week'), -1)
  const start = shiftDay(end, 1 - filters.days)
  const samples = new Map<string, ReportRow>()
  const pageRows = new Map<string, ReportRow>()
  const sourceRows = new Map<string, ReportRow>()
  const campaignRows = new Map<string, ReportRow>()
  const contentRows = new Map<string, ReportRow>()
  const totals = emptyCounts()
  const coverage = { known: 0, total: 0 }
  const completion = { starts: 0, finishes: 0 }

  // Test indicators can only form a ratio within cells sharing the same publication interval.
  const comparable = new Map<string, { start: number; finish: number }>()
  for (const row of data.rows) {
    if (row.first_day < start || row.after_day > shiftDay(end, 1) ||
      (filters.page && row.page !== filters.page) || (filters.test && row.page !== filters.test)) continue

    if (filters.stream === 'marketing' && row.action === 'view') {
      coverage.total += row.hits
      if (row.source !== 'unknown') coverage.known += row.hits
    }
    if ((filters.source && row.source !== filters.source) ||
      (filters.campaign && row.campaign !== filters.campaign) ||
      (filters.content && row.content !== filters.content)) continue

    const counts = emptyCounts()
    counts[row.action] = row.hits
    const period = filters.grain === 'month' || row.precision === 'month'
      ? row.month_start.slice(0, 7) : row.first_day
    group(samples, period, period, counts)
    group(pageRows, row.page, pages[row.page].label, counts)
    if (row.source) group(sourceRows, row.source, sources[row.source], counts)
    if (row.campaign) group(campaignRows, row.campaign, campaigns[row.campaign].label, counts)
    if (row.content) group(contentRows, row.content, row.content, counts)
    add(totals, counts)

    if (row.action === 'start' || row.action === 'finish') {
      const key = JSON.stringify([row.first_day, row.after_day, row.page, row.source, row.campaign, row.content])
      const pair = comparable.get(key) ?? { start: 0, finish: 0 }
      pair[row.action] = row.hits
      comparable.set(key, pair)
    }
  }
  for (const pair of comparable.values()) {
    if (pair.start && pair.finish) {
      completion.starts += pair.start
      completion.finishes += pair.finish
    }
  }

  return {
    stream: filters.stream, start, end, samples: [...samples.values()].sort((a, b) => a.key.localeCompare(b.key)),
    pages: orderedRows(pageRows), sources: orderedRows(sourceRows), campaigns: orderedRows(campaignRows),
    contents: orderedRows(contentRows), totals, coverage, completion, synthetic, collecting: data.collecting,
    minimumGrain: 'week',
  }
}
