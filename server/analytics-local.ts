import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Plugin } from 'vite'
import { API, dayKey, SIMULATION_POLICY } from '../src/lib/siteAnalytics/model'
import { isObject, onlyKeys, parseFilters, parseEvent } from './analytics-validation'
export { parseEvent } from './analytics-validation'
import { contentArgs, contentCsv, contentReport, requestedMonth } from './analytics-content-report'
import { simulatedContent } from './analytics-local-content'
import { reportCsv, seedLocalStore } from './analytics-report'

const cookie = 'leveil_analytics_session'
const sessionLifetime = 8 * 60 * 60 * 1000
const sha = (value: string) => createHash('sha256').update(value).digest()
function json(response: ServerResponse, status: number, body?: unknown) {
  response.statusCode = status
  response.setHeader('Cache-Control', 'no-store')
  response.setHeader('X-Content-Type-Options', 'nosniff')
  if (body === undefined) return response.end()
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  return response.end(JSON.stringify(body))
}

async function readJson(request: IncomingMessage): Promise<unknown> {
  const length = Number(request.headers['content-length'])
  if (request.headers['content-type']?.split(';')[0] !== 'application/json' || !(length > 0 && length <= 1024)) return
  const chunks: Buffer[] = []
  let bytes = 0
  try {
    for await (const chunk of request) {
      bytes += chunk.length
      if (bytes > 1024) return
      chunks.push(chunk)
    }
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch { return undefined }
}

export function localAnalyticsPlugin(now = () => new Date(process.env.LEVEIL_ANALYTICS_NOW ?? Date.now())): Plugin {
  return {
    name: 'leveil-analytics-local',
    apply: 'serve',
    configureServer(server) {
      const port = server.config.server.port ?? 4326
      const origin = 'http://127.0.0.1:' + port
      const configured = process.env.LEVEIL_ANALYTICS_ADMIN_SECRET
      if (!configured || configured.length < 24) throw new Error('Démarrer le pilote avec npm run analytics:local.')
      const adminHash = sha(configured)
      const sessions = new Map<string, number>()
      const store = seedLocalStore(now())
      const collecting = process.env.LEVEIL_ANALYTICS_COLLECT !== '0'
      let totalAccepted = 0
      let rejectedLogins = 0
      let loginWindow = 0

      const cookieValue = (token: string, seconds: number) =>
        cookie + '=' + token + '; Path=' + API + '; HttpOnly; SameSite=Strict; Max-Age=' + seconds
      const getSession = (request: IncomingMessage) => {
        const value = request.headers.cookie?.split(';').map(part => part.trim())
          .find(part => part.startsWith(cookie + '='))?.slice(cookie.length + 1)
        if (!value || !/^[a-f0-9]{64}$/.test(value)) return
        const digest = sha(value).toString('hex')
        const expires = sessions.get(digest)
        if (!expires || expires <= Date.now()) {
          sessions.delete(digest)
          return
        }
        return digest
      }

      server.middlewares.use((request, response, next) => {
        response.setHeader('Referrer-Policy', 'no-referrer')
        const [path] = (request.url ?? '').split('?')
        if (path !== API && !path.startsWith(API + '/')) return next()
        void handle(request, response, path).catch(() => {
          if (!response.headersSent) json(response, 500)
          else response.end()
        })
      })

      async function handle(request: IncomingMessage, response: ServerResponse, path: string) {
        const host = request.headers.host
        if (host !== '127.0.0.1:' + port || request.socket.remoteAddress !== '127.0.0.1') return json(response, 403)
        if (request.method === 'POST' && request.headers.origin !== origin) return json(response, 403)
        if (path === API + '/collect' && request.method === 'POST') {
          if (!collecting) return json(response, 503)
          if (request.url !== path || totalAccepted >= 20_000) return json(response, request.url === path ? 429 : 400)
          const event = parseEvent(await readJson(request), SIMULATION_POLICY)
          if (!event) return json(response, 400)
          store.record(now(), event)
          totalAccepted++
          return json(response, 204)
        }
        if (path === API + '/login' && request.method === 'POST') {
          const now = Date.now()
          if (now - loginWindow > 10 * 60_000) { loginWindow = now; rejectedLogins = 0 }
          if (rejectedLogins >= 8) return json(response, 429)
          const body = await readJson(request)
          if (!isObject(body) || !onlyKeys(body, ['secret']) || typeof body.secret !== 'string'
            || !timingSafeEqual(adminHash, sha(body.secret))) {
            rejectedLogins++
            return json(response, 401)
          }
          for (const [key, expires] of sessions) if (expires <= now) sessions.delete(key)
          const previous = getSession(request)
          if (previous) sessions.delete(previous)
          if (sessions.size >= 16) return json(response, 429)
          const token = randomBytes(32).toString('hex')
          sessions.set(sha(token).toString('hex'), now + sessionLifetime)
          response.setHeader('Set-Cookie', cookieValue(token, sessionLifetime / 1000))
          return json(response, 204)
        }
        const session = getSession(request)
        if (!session) return json(response, 401)
        if (path === API + '/logout' && request.method === 'POST') {
          sessions.delete(session)
          response.setHeader('Set-Cookie', cookieValue('', 0))
          return json(response, 204)
        }
        if (request.method === 'GET' && (path === API + '/content-report' || path === API + '/content-export')) {
          const today = dayKey(now())
          const month = requestedMonth(new URL(request.url ?? '/', origin).searchParams, today)
          const exporting = path.endsWith('export')
          if (month === undefined) return json(response, 400)
          const report = contentReport(simulatedContent(contentArgs(month, today).p_month, today), month, today, true)
          if (!exporting) return json(response, 200, report)
          if (!report.current && !report.weeks.length) return json(response, 400)
          response.setHeader('Cache-Control', 'no-store')
          response.setHeader('Content-Type', 'text/csv; charset=utf-8')
          response.setHeader('Content-Disposition', 'attachment; filename="leveil-analytics-v2-simulation.csv"')
          return response.end(contentCsv(report))
        }
        if (request.method !== 'GET' || (path !== API + '/report' && path !== API + '/export')) return json(response, 404)
        const filters = parseFilters(new URL(request.url ?? '/', origin).searchParams)
        if (!filters) return json(response, 400)
        const report = store.report(now(), filters, collecting)
        if (path === API + '/report') return json(response, 200, report)
        response.setHeader('Cache-Control', 'no-store')
        response.setHeader('X-Content-Type-Options', 'nosniff')
        response.setHeader('Content-Type', 'text/csv; charset=utf-8')
        response.setHeader('Content-Disposition', 'attachment; filename="leveil-analytics-simulation.csv"')
        return response.end(reportCsv(report))
      }
    },
  }
}
