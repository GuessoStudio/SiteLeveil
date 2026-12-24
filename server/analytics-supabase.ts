import { isObject } from './analytics-validation'

export type Identity = { user: string; session: string; aal2: boolean; expires: number }
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i

export type SupabaseConfig = { url: string; publishableKey: string; serverKey: string }
export class UpstreamError extends Error {
  constructor(readonly status: number) { super('Supabase indisponible') }
}

export function supabase(config: SupabaseConfig, fetcher: typeof fetch = fetch) {
  async function send(path: string, key: string, method: 'GET' | 'POST', payload?: unknown, token?: string) {
    const headers = new Headers({ apikey: key })
    if (token) headers.set('Authorization', 'Bearer ' + token)
    if (payload !== undefined) headers.set('Content-Type', 'application/json')

    const response = await fetcher(config.url + path, {
      method, headers, body: payload === undefined ? undefined : JSON.stringify(payload),
      redirect: 'error', signal: AbortSignal.timeout(3500),
    })
    if (!response.ok) throw new UpstreamError(response.status)
    return response.status === 204 || response.headers.get('content-length') === '0' ? undefined : await response.json() as unknown
  }

  async function identify(token: string): Promise<Identity | undefined> {
    if (!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token) || token.length > 3600) return
    const user = await send('/auth/v1/user', config.publishableKey, 'GET', undefined, token)
    // GoTrue authenticated the very token whose claims are inspected here.
    const claims: unknown = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'))
    if (!isObject(user) || !isObject(claims) || claims.sub !== user.id ||
      typeof user.id !== 'string' || !uuid.test(user.id) || claims.role !== 'authenticated' ||
      typeof claims.session_id !== 'string' || !uuid.test(claims.session_id) ||
      typeof claims.exp !== 'number' || claims.exp <= Date.now() / 1000) return
    const totp = Array.isArray(claims.amr) && claims.amr.some(method => isObject(method) && method.method === 'totp')
    return { user: user.id, session: claims.session_id, aal2: claims.aal === 'aal2' && totp, expires: claims.exp }
  }

  const rpc = (name: 'leveil_admin' | 'leveil_collect' | 'leveil_collect_content' | 'leveil_campaign_report' | 'leveil_content_report', args: unknown) =>
    send('/rest/v1/rpc/' + name, config.serverKey, 'POST', args,
      config.serverKey.startsWith('sb_secret_') ? undefined : config.serverKey)

  return {
    identify, rpc,
    async password(email: string, password: string) {
      const session = await send('/auth/v1/token?grant_type=password', config.publishableKey, 'POST', { email, password })
      return isObject(session) && typeof session.access_token === 'string' ? session.access_token : undefined
    },
    async verify(token: string, code: string) {
      const user = await send('/auth/v1/user', config.publishableKey, 'GET', undefined, token)
      const factor = isObject(user) && Array.isArray(user.factors) && user.factors.find(candidate => isObject(candidate) &&
        candidate.factor_type === 'totp' && candidate.status === 'verified' && typeof candidate.id === 'string' && uuid.test(candidate.id))
      if (!factor) return
      const path = '/auth/v1/factors/' + factor.id
      const challenge = await send(path + '/challenge', config.publishableKey, 'POST', {}, token)
      if (!isObject(challenge) || typeof challenge.id !== 'string') return
      const session = await send(path + '/verify', config.publishableKey, 'POST', { challenge_id: challenge.id, code }, token)
      return isObject(session) && typeof session.access_token === 'string' ? session.access_token : undefined
    },
    async logout(token: string) {
      await send('/auth/v1/logout?scope=local', config.publishableKey, 'POST', undefined, token)
    },
  }
}
