import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { randomBytes, randomUUID } from 'node:crypto'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { Readable } from 'node:stream'
import { promisify } from 'node:util'
import { createServer } from 'vite'

const origin = 'http://127.0.0.1:4351'
const page = origin + '/test-personnalite-big-five/?utm_source=instagram&utm_campaign=big-five-lancement&utm_content=reel-big-five&email=fictif'
const calls = []
let backendUnavailable = false
let gateway
process.env.VITE_LEVEIL_ANALYTICS = '1'
process.env.VITE_LEGACY_GA_DISABLED = 'true'
process.env.VITE_BIG_FIVE_VERSION = 'bfas40'

const vite = await createServer({
  plugins: [{
    name: 'leveil-recette-integrated',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (!request.url?.startsWith('/api/leveil-analytics/')) return next()
        void send(request, response).catch(() => response.writeHead(500).end())
      })
      async function send(request, response) {
        const input = new Request(origin + request.url, {
          method: request.method, headers: request.headers, duplex: 'half',
          body: request.method === 'POST' ? Readable.toWeb(request) : undefined,
        })
        const payload = request.method === 'POST' ? await input.clone().json() : undefined
        const result = await gateway(input, '192.0.2.90')
        calls.push({ path: new URL(input.url).pathname, payload, status: result.status })
        response.statusCode = result.status
        for (const [name, value] of result.headers) if (name !== 'set-cookie') response.setHeader(name, value)
        response.setHeader('Set-Cookie', result.headers.getSetCookie())
        response.end(Buffer.from(await result.arrayBuffer()))
      }
    },
  }],
  server: { host: '127.0.0.1', port: 4351, strictPort: true, hmr: false },
  cacheDir: 'node_modules/.vite-leveil-integrated',
})

const bin = process.env.AGENT_BROWSER_BIN || 'agent-browser'
const browser = 'leveil-integrated-' + randomUUID()
const execute = promisify(execFile)
const captures = process.env.LEVEIL_ANALYTICS_CAPTURES
async function command(...args) {
  const { stdout } = await execute(bin, [
    '--session', browser, '--json', '--allowed-domains', '127.0.0.1', '--args',
    '--proxy-server=http://127.0.0.1:1,--disable-background-networking,--disable-quic', ...args,
  ], { timeout: 55000, maxBuffer: 1024 * 1024 })
  const json = JSON.parse(stdout)
  assert.equal(json.success, true, json.error)
  return json.data
}
const evaluate = async code => (await command('eval', '-b', Buffer.from(code).toString('base64'))).result
const wait = condition => command('wait', '--fn', condition)
const pressNamed = name => command('find', 'role', 'button', 'click', '--name', name)
const collect = () => calls.filter(({ path }) => path.endsWith('/collect'))

try {
  const { createAnalyticsGateway } = await vite.ssrLoadModule('/server/analytics-gateway.ts')
  gateway = createAnalyticsGateway({
    origin, url: 'https://supabase-recette.invalid', publishableKey: 'fixture', serverKey: 'fixture',
    proofKey: randomBytes(32).toString('hex'), rateKey: randomBytes(32).toString('hex'),
    collect: true, admin: false, synthetic: true,
  }, async () => {
    if (backendUnavailable) throw new TypeError('Connexion Supabase interrompue en simulation')
    return new Response(JSON.stringify('accepted'), { headers: { 'Content-Type': 'application/json' } })
  })
  await vite.listen()
  await command('set', 'viewport', '1440', '1080')
  await command('open', page)
  await wait("!!document.querySelector('.privacy-bar') && document.querySelector('.bfas-hero .bfas-primary')?.disabled === false")
  if (captures) {
    await mkdir(captures, { recursive: true })
    await command('screenshot', resolve(captures, 'consentement-analytics-1-ordinateur.png'))
    await command('set', 'viewport', '390', '844')
    await command('screenshot', resolve(captures, 'consentement-analytics-1-mobile.png'))
  }
  assert.equal(calls.length, 0)
  await evaluate("document.querySelector('.bfas-hero .bfas-primary').click(); true")
  await wait("!!document.querySelector('.bfas-options input')")
  assert.equal(calls.length, 0)
  // La barre est masquée pendant les questions : le refus passe par le pied de page.
  await pressNamed('Préférences de confidentialité')
  await pressNamed('Refuser les deux')
  assert.equal(calls.length, 0)

  await command('open', page)
  await wait("document.querySelector('.bfas-hero .bfas-primary')?.disabled === false")
  await pressNamed('Préférences de confidentialité')
  await command('check', '.privacy-choices label:nth-of-type(2) input')
  await pressNamed('Enregistrer mes choix')
  assert.equal(collect().length, 0)
  await evaluate("document.querySelector('.bfas-hero .bfas-primary').click(); true")
  await wait("performance.getEntriesByType('resource').filter(entry => entry.name.endsWith('/collect')).length === 1")
  assert.equal(collect().length, 1)
  assert.deepEqual(collect()[0].payload, {
    page: 'bfas40', action: 'start', audience: false, policy: 'analytics-1',
    marketing: { source: 'instagram', campaign: 'big-five-lancement', content: 'reel-big-five' },
  })
  assert.equal(collect()[0].status, 204)

  backendUnavailable = true
  const completed = await evaluate("(async () => {\n" +
    "const now = Date.now.bind(Date); Date.now = () => now() + 1800000;\n" +
    "for (let index = 0; index < 40; index++) {\n" +
    "  const radio = document.querySelector('.bfas-options input');\n" +
    "  if (!radio) throw new Error('Question indisponible ' + index);\n" +
    "  radio.click(); await new Promise(resolve => setTimeout(resolve, 205));\n" +
    "  document.querySelector('.bfas-control .bfas-primary').click();\n" +
    "  await new Promise(resolve => setTimeout(resolve, 35));\n" +
    "}\nreturn !!document.querySelector('.bfas-results');\n})()")
  assert.equal(completed, true)
  await wait("performance.getEntriesByType('resource').filter(entry => entry.name.endsWith('/collect')).length === 2")
  assert.deepEqual(collect()[1].payload, {
    page: 'bfas40', action: 'finish', audience: false, policy: 'analytics-1', marketing: { source: 'unknown' },
  })
  assert.equal(collect()[1].status, 503)
  assert.doesNotMatch(JSON.stringify(collect()), /answers|score|fictif|https?:|blob:/i)
  assert.equal(await evaluate("performance.getEntriesByType('resource').filter(entry => /googletagmanager|google-analytics/.test(entry.name)).length"), 0)

  await pressNamed('Préférences de confidentialité')
  await pressNamed('Refuser les deux')
  await wait("JSON.parse(localStorage.getItem('leveil:analytics-preferences')).marketing === false")
  await command('open', origin + '/blog/neuroplasticite-cerveau/')
  await wait("!!document.querySelector('h1')")
  assert.equal(collect().length, 2)
  console.log('Navigateur intégré : refus et retrait, aucun rejeu, attribution expirée à 30 min, 40 réponses et résultats BFAS malgré la panne simulée. Contrat réseau sans réponses ni scores.')
} finally {
  try { await command('close') }
  finally { await vite.close() }
}
