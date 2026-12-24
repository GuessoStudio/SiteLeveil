import { createHmac, timingSafeEqual } from 'node:crypto'
import { isIP } from 'node:net'
import { CONTENT_POLICY, oppositionCookie } from '../src/lib/siteAnalytics/contentModel'
import { API, dayKey, POLICY_VERSION, type Consent } from '../src/lib/siteAnalytics/model'
import { contentNetwork, ignored, parseContent } from './analytics-content'
import { contentArgs, contentCsv, contentReport, requestedMonth, type StoredContent } from './analytics-content-report'
import { reportCsv } from './analytics-report'
import { publishedReport, type PublishedData } from './analytics-published'
import { supabase, UpstreamError, type Identity, type SupabaseConfig } from './analytics-supabase'
import { isObject, onlyKeys, parseEvent, parseFilters } from './analytics-validation'

const consentCookie = '__Secure-leveil_consent'
const pendingCookie = '__Secure-leveil_mfa'
const sessionCookie = '__Secure-leveil_admin'
const minute = 60_000
const consentLifetime = 10 * minute
const preferenceLifetime = 180 * 24 * 60 * minute

type GatewayConfig = SupabaseConfig & {
  origin: string
  proofKey: string
  rateKey: string
  collect: boolean
  content: boolean
  admin: boolean
  synthetic: boolean
}

function reply(status: number, body?: unknown, headers?: HeadersInit) {
  const values = new Headers(headers)
  values.set('Cache-Control', 'private, no-store')
  values.set('Referrer-Policy', 'no-referrer')
  values.set('X-Content-Type-Options', 'nosniff')
  values.set('X-Robots-Tag', 'noindex, nofollow')
  if (body === undefined) return new Response(null, { status, headers: values })
  if (!values.has('Content-Type')) {
    values.set('Content-Type', 'application/json; charset=utf-8')
    return new Response(JSON.stringify(body), { status, headers: values })
  }
  return new Response(String(body), { status, headers: values })
}

function cookie(name: string, value: string, seconds: number) {
  return name + '=' + value + '; Path=' + API + '; Secure; HttpOnly; SameSite=Strict; Max-Age=' + seconds
}

function readCookie(request: Request, name: string) {
  return request.headers.get('cookie')?.split(';').map(part => part.trim())
    .find(part => part.startsWith(name + '='))?.slice(name.length + 1)
}

async function smallJson(request: Request) {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json' ||
    Number(request.headers.get('content-length')) > 1024 || !request.body) return
  const stream = request.body.getReader()
  const pieces: Uint8Array[] = []
  let size = 0
  try {
    for (;;) {
      const chunk = await stream.read()
      if (chunk.done) break
      size += chunk.value.length
      if (size > 1024) {
        void stream.cancel().catch(() => undefined)
        return
      }
      pieces.push(chunk.value)
    }
    const value: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(pieces)))
    return isObject(value) ? value : undefined
  } catch { return undefined }
  finally { stream.releaseLock() }
}

const sign = (key: string, value: string) => createHmac('sha256', key).update(value).digest('hex')

function allowedChoices(request: Request, key: string, now: number): Consent | undefined {
  const value = readCookie(request, consentCookie)
  if (!value || !/^[01][01]\.\d{8,10}\.\d{8,10}\.[0-9a-f]{64}$/.test(value)) return
  const [flags, chosen, until, tag] = value.split('.')
  if (Number(until) * minute <= now || Number(chosen) * minute + preferenceLifetime <= now) return
  const expected = sign(key, POLICY_VERSION + ':' + flags + '.' + chosen + '.' + until)
  if (!timingSafeEqual(Buffer.from(tag, 'hex'), Buffer.from(expected, 'hex'))) return
  return { audience: flags[0] === '1', marketing: flags[1] === '1' }
}

function collected(result: unknown) {
  if (result === 'accepted') return reply(204)
  if (result === 'invalid') return reply(400)
  if (result === 'quota') return reply(429, undefined, { 'Retry-After': '3600' })
  if (result === 'limited') return reply(429, undefined, { 'Retry-After': '600' })
  return reply(503)
}

const sessionArgs = (identity: Identity) => ({ p_user: identity.user, p_session: identity.session })
const invalidAuth = (error: unknown) => error instanceof UpstreamError && [400, 401, 403, 404, 422].includes(error.status)

export function createAnalyticsGateway(config: GatewayConfig, fetcher: typeof fetch = fetch, clock = Date.now) {
  const backend = supabase(config, fetcher)
  async function allowedIdentity(token: string | undefined, requireAal2: boolean) {
    if (!token) return
    const identity = await backend.identify(token)
    if (!identity || (requireAal2 && !identity.aal2) ||
      await backend.rpc('leveil_admin', { ...sessionArgs(identity), p_require_aal2: requireAal2 }) !== true) return
    return identity
  }

  return async (request: Request, clientIp: string) => {
    const url = new URL(request.url)
    if (url.origin !== config.origin) return reply(404)
    const endpoint = url.pathname.slice(API.length)
    if (!url.pathname.startsWith(API + '/') || request.headers.get('sec-fetch-site') === 'cross-site') return reply(404)
    if (request.method === 'POST' && (request.headers.get('origin') !== config.origin || url.search)) return reply(403)
    const now = clock()
    try {
      // Opposition à la mesure anonyme : toujours disponible, même collecte coupée ou base en panne.
      if (endpoint === '/opposition' && request.method === 'POST') {
        const body = await smallJson(request)
        if (!body || !onlyKeys(body, ['opposed']) || body.opposed !== true) return reply(400)
        return reply(204, undefined, { 'Set-Cookie': oppositionCookie + '=1; Path=/; Secure; SameSite=Lax; Max-Age=' + 395 * 86_400 })
      }
      // Mesure anonyme des contenus (V2) : indépendante de la V1 et de l'accord du visiteur.
      if (endpoint === '/content' && request.method === 'POST') {
        const network = contentNetwork(clientIp)
        if (!config.content || !network) return reply(503)
        const body = await smallJson(request)
        const batch = body && parseContent(body)
        if (!batch) return reply(400)
        if (ignored(request.headers) || readCookie(request, oppositionCookie) === '1') return reply(204)
        return collected(await backend.rpc('leveil_collect_content', {
          p_synthetic: config.synthetic, p_policy: CONTENT_POLICY, p_path: batch.path, p_events: batch.events,
          p_bucket: sign(config.rateKey, 'content:' + Math.floor(now / consentLifetime) + ':' + network),
        }).catch(() => 'off')) // Base en panne ou migration absente : comme une collecte coupée.
      }
      if ((endpoint === '/consent' || endpoint === '/collect') && request.method === 'POST') {
        if (!config.collect || !isIP(clientIp)) return reply(503)
        const body = await smallJson(request)
        if (!body) return reply(400)
        if (endpoint === '/consent') {
          if (!onlyKeys(body, ['audience', 'marketing', 'version', 'chosenAt']) || body.version !== POLICY_VERSION ||
            typeof body.audience !== 'boolean' || typeof body.marketing !== 'boolean' ||
            typeof body.chosenAt !== 'number' || !Number.isSafeInteger(body.chosenAt) || body.chosenAt % minute ||
            body.chosenAt > now + minute || now - body.chosenAt >= preferenceLifetime) return reply(400)

          if (!body.audience && !body.marketing) return reply(204, undefined, { 'Set-Cookie': cookie(consentCookie, '', 0) })
          const expiry = Math.floor((now + consentLifetime) / minute)
          const value = Number(body.audience).toString() + Number(body.marketing) + '.' + body.chosenAt / minute + '.' + expiry
          const token = value + '.' + sign(config.proofKey, POLICY_VERSION + ':' + value)
          return reply(204, undefined, { 'Set-Cookie': cookie(consentCookie, token, Math.floor((expiry * minute - now) / 1000)) })
        }

        const proof = allowedChoices(request, config.proofKey, now)
        if (!proof) return reply(403)
        const event = parseEvent(body)
        if (!event || event.audience !== proof.audience || Boolean(event.marketing) !== proof.marketing) return reply(400)
        const bucket = sign(config.rateKey, Math.floor(now / consentLifetime) + ':' + clientIp)
        const result = await backend.rpc('leveil_collect', {
          p_synthetic: config.synthetic, p_bucket: bucket, p_policy: event.policy,
          p_audience: event.audience, p_page: event.page, p_action: event.action,
          p_source: event.marketing?.source ?? '', p_campaign: event.marketing?.campaign ?? '', p_content: event.marketing?.content ?? '',
        })
        return collected(result)
      }

      if (!config.admin) return reply(404)
      if (endpoint === '/login' && request.method === 'POST') {
        const body = await smallJson(request)
        if (!body || !onlyKeys(body, ['email', 'password']) || typeof body.email !== 'string' ||
          !body.email.includes('@') || body.email.length > 254 || typeof body.password !== 'string' ||
          !body.password || body.password.length > 512) return reply(400)
        const token = await backend.password(body.email, body.password)
        const identity = await allowedIdentity(token, false)
        if (!token || !identity) return reply(401)
        return reply(204, undefined, { 'Set-Cookie': cookie(pendingCookie, token, 180) })
      }
      if (endpoint === '/mfa' && request.method === 'POST') {
        const pending = readCookie(request, pendingCookie)
        const body = await smallJson(request)
        if (!pending || !await allowedIdentity(pending, false)) return reply(401)
        if (!body || !onlyKeys(body, ['code']) || typeof body.code !== 'string' || !/^\d{6}$/.test(body.code)) return reply(400)
        const token = await backend.verify(pending, body.code)
        const identity = await allowedIdentity(token, true)
        if (!token || !identity) return reply(401)
        const headers = new Headers()
        headers.append('Set-Cookie', cookie(pendingCookie, '', 0))
        headers.append('Set-Cookie', cookie(sessionCookie, token, Math.max(0, Math.min(3600, Math.floor(identity.expires - now / 1000)))))
        return reply(204, undefined, headers)
      }

      const token = readCookie(request, sessionCookie)
      if (endpoint === '/logout' && request.method === 'POST') {
        const pending = readCookie(request, pendingCookie)
        try {
          if (token) await backend.logout(token)
          else if (pending) await backend.logout(pending)
        } catch { /* Always remove inaccessible or expired cookies locally. */ }
        const headers = new Headers()
        headers.append('Set-Cookie', cookie(sessionCookie, '', 0))
        headers.append('Set-Cookie', cookie(pendingCookie, '', 0))
        return reply(204, undefined, headers)
      }
      const contents = endpoint === '/content-report' || endpoint === '/content-export'
      if (request.method !== 'GET' || (!contents && endpoint !== '/report' && endpoint !== '/export')) return reply(404)
      const identity = await allowedIdentity(token, true)
      if (!identity) return reply(401)
      // Mesure anonyme (V2) : rapport et export séparés de la V1, jamais additionnés.
      if (contents) {
        const today = dayKey(new Date(now))
        const month = requestedMonth(url.searchParams, today)
        if (month === undefined) return reply(400)
        const stored = await backend.rpc('leveil_content_report', {
          ...sessionArgs(identity), p_synthetic: config.synthetic, ...contentArgs(month, today),
        })
        if (!stored) return reply(401)
        const report = contentReport(stored as StoredContent, month, today, config.synthetic)
        if (endpoint === '/content-report') return reply(200, report)
        // Sans mois terminé, l'export contient les semaines terminées ; sans elles, il n'y a rien à exporter.
        if (!report.current && !report.weeks.length) return reply(400)
        return reply(200, contentCsv(report), {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="leveil-analytics-v2-contenus-' + (month ?? 'semaines') + '.csv"',
        })
      }
      const filters = parseFilters(url.searchParams)
      if (!filters) return reply(400)
      const data = await backend.rpc('leveil_campaign_report', {
        ...sessionArgs(identity), p_synthetic: config.synthetic, p_stream: filters.stream, p_period: String(filters.days),
      })
      if (!data) return reply(401)
      const report = publishedReport(data as PublishedData, filters, config.synthetic)
      report.collecting = report.collecting && config.collect
      if (endpoint === '/report') return reply(200, report)
      return reply(200, reportCsv(report), {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="leveil-analytics-v1-avec-accord.csv"',
      })
    } catch (error) {
      if (invalidAuth(error)) return reply(401)
      if (error instanceof UpstreamError && error.status === 429) return reply(429)
      return reply(503)
    }
  }
}

export function productionGateway() {
  const {
    LEVEIL_ANALYTICS_SUPABASE_URL: url, LEVEIL_ANALYTICS_ORIGIN: origin,
    LEVEIL_ANALYTICS_PUBLISHABLE_KEY: publishableKey, LEVEIL_ANALYTICS_SERVER_KEY: serverKey,
    LEVEIL_ANALYTICS_PROOF_KEY: proofKey, LEVEIL_ANALYTICS_RATE_KEY: rateKey,
  } = process.env
  if (!url || !/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) ||
    !origin || !/^https:\/\/[a-z0-9.-]+$/.test(origin) || !publishableKey || !serverKey ||
    !proofKey || !/^[0-9a-f]{64}$/i.test(proofKey) || !rateKey || !/^[0-9a-f]{64}$/i.test(rateKey) || rateKey === proofKey) return

  return createAnalyticsGateway({
    origin, url, publishableKey, serverKey, proofKey, rateKey, synthetic: false,
    collect: process.env.LEVEIL_ANALYTICS_COLLECT === '1',
    // Coupure de secours, effective au déploiement suivant. La coupure immédiate est content_mode, en base.
    content: process.env.LEVEIL_CONTENT_MEASURE !== 'off',
    admin: process.env.LEVEIL_ANALYTICS_ADMIN === '1',
  })
}

export function handlePublished(request: Request, context: { ip: string; deploy?: { context?: string; published?: boolean } }) {
  const gateway = context.deploy?.context === 'production' && context.deploy.published && productionGateway()
  return gateway ? gateway(request, context.ip) : reply(404)
}
