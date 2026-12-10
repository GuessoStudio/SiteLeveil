import {
  actions, campaigns, hasKey, pages, POLICY_VERSION, sources,
  type Attribution, type EventInput, type Filters,
} from '../src/lib/siteAnalytics/model'

export const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export function onlyKeys(object: Record<string, unknown>, keys: string[]) {
  return Object.keys(object).every(key => keys.includes(key))
}

function parseAttribution(value: unknown): Attribution | null | undefined {
  if (value === null) return null
  if (!isObject(value) || !onlyKeys(value, ['source', 'campaign', 'content']) || !hasKey(sources, value.source)) return
  const { source, campaign, content } = value
  if (campaign === undefined) return content === undefined ? { source } : undefined
  if (!hasKey(campaigns, campaign) || source === 'unknown') return
  const allowed = Object.entries(campaigns[campaign].contents).filter(([, channel]) => channel === source)
  if (allowed.length === 0) return
  if (content === undefined) return { source, campaign }
  if (typeof content !== 'string' || !allowed.some(([key]) => key === content)) return
  return { source, campaign, content }
}

export function parseEvent(body: unknown, policy: EventInput["policy"] = POLICY_VERSION): EventInput | undefined {
  if (!isObject(body) || !onlyKeys(body, ['page', 'action', 'policy', 'audience', 'marketing'])
    || !hasKey(pages, body.page) || !hasKey(actions, body.action)
    || body.policy !== policy || typeof body.audience !== 'boolean'
    || (body.action !== 'view' && pages[body.page].kind !== 'test')) return
  const marketing = parseAttribution(body.marketing)
  if (marketing === undefined || (!body.audience && marketing === null)) return
  return { page: body.page, action: body.action, policy, audience: body.audience, marketing }
}

const periods = { today: 'today', week: 'week', 7: 7, 28: 28, 90: 90 } as const

export function parseFilters(query: URLSearchParams): Filters | undefined {
  if ([...query.keys()].some(key => !['days', 'grain', 'stream', 'page', 'test', 'source', 'campaign', 'content'].includes(key)
    || query.getAll(key).length !== 1)) return

  const range = query.get('days') ?? '28'
  if (!hasKey(periods, range)) return
  const grain = query.get('grain') ?? 'day'
  const stream = query.get('stream') ?? 'audience'
  const page = query.get('page')
  const test = query.get('test')
  const source = query.get('source')
  const campaign = query.get('campaign')
  const content = query.get('content')
  if ((grain !== 'day' && grain !== 'week' && grain !== 'month')
    || (stream !== 'audience' && stream !== 'marketing')
    || (page !== null && !hasKey(pages, page)) || (test !== null && test !== 'bfas40')
    || (source !== null && !hasKey(sources, source)) || (campaign !== null && !hasKey(campaigns, campaign))
    || (content !== null && (!campaign || !hasKey(campaigns[campaign].contents, content)))
    || (stream === 'audience' && (source !== null || campaign !== null || content !== null))) return
  return {
    days: periods[range], grain, stream, page: page ?? undefined, test: test ?? undefined,
    source: source ?? undefined, campaign: campaign ?? undefined, content: content ?? undefined,
  }
}
