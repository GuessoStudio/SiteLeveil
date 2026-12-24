import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { promisify } from 'node:util'
import { after, test } from 'node:test'

const bin = process.env.AGENT_BROWSER_BIN || 'agent-browser'
const secret = process.env.LEVEIL_ANALYTICS_ADMIN_SECRET
assert.ok(secret, 'Définir la clé du serveur de test local.')
const local = 'http://127.0.0.1:4326'
const endpoint = '/api/leveil-analytics/collect'
const page = local + '/test-personnalite-big-five/'
const tagged = page + '?utm_source=instagram&utm_campaign=big-five-lancement&utm_content=reel-big-five&email=fictif'
const captures = process.env.LEVEIL_ANALYTICS_CAPTURES
if (captures) await mkdir(captures, { recursive: true })
const browser = 'leveil-mvp-' + randomUUID()
const execute = promisify(execFile)

async function command(...args) {
  const { stdout } = await execute(bin, [
    '--session', browser, '--json', '--allowed-domains', '127.0.0.1', '--args',
    '--proxy-server=http://127.0.0.1:1,--disable-background-networking,--disable-quic', ...args,
  ], { timeout: 55_000, maxBuffer: 1024 * 1024 })
  const json = JSON.parse(stdout)
  assert.equal(json.success, true, json.error)
  return json.data
}
const evaluate = async code => (await command('eval', '-b', Buffer.from(code).toString('base64'))).result
const wait = filter => command('wait', '--fn', filter)
const press = selector => command('click', selector)
const expectText = value => command('wait', '--text', value)
const picture = filename => captures && command('screenshot', resolve(captures, filename))
after(() => command('close'))

test('BFAS-40 en navigateur · consentement, campagnes, retrait, indisponibilité et données envoyées', async () => {
  await command('set', 'viewport', '1440', '1080')
  await command('open', tagged)
  await wait("!!document.querySelector('.privacy-bar')")
  await press('.privacy-more')
  await wait("!!document.querySelector('.privacy-panel')")
  await picture('preferences-bfas40.png')
  assert.equal(await evaluate("performance.getEntriesByType('resource').filter(entry => entry.name.includes('/collect')).length"), 0)
  await evaluate(`(() => {
    window.analyticsProbe = [];
    const original = window.fetch;
    window.fetch = function(url, options) {
      if (url !== '${endpoint}') return original.call(this, url, options);
      const entry = { body: JSON.parse(options.body), referrer: options.referrerPolicy, credentials: options.credentials };
      window.analyticsProbe.push(entry);
      if (window.analyticsUnavailable) return Promise.reject(new Error('collecteur indisponible'));
      return original.call(this, url, options).then(response => { entry.status = response.status; return response; });
    };
    return true;
  })()`)
  await command('check', '.privacy-choices label:nth-of-type(2) input')
  await press('.privacy-save')
  assert.deepEqual(await evaluate('window.analyticsProbe'), [])
  const receipt = await evaluate("JSON.parse(localStorage.getItem('leveil:analytics-preferences'))")
  assert.equal(receipt.marketing, true)
  assert.equal(receipt.audience, false)
  assert.deepEqual(Object.keys(receipt).sort(), ['audience', 'chosenAt', 'marketing', 'version'])

  await wait("document.querySelector('.bfas-hero .bfas-primary')?.disabled === false")
  await evaluate("(() => { const button = document.querySelector('.bfas-hero .bfas-primary'); button.click(); button.click(); return true })()")
  await wait("window.analyticsProbe.some(entry => entry.status === 204)")
  assert.equal(await evaluate('window.analyticsProbe.length'), 1)
  await evaluate(`(async () => {
    for (let index = 0; index < 40; index++) {
      const radio = document.querySelector('.bfas-options input');
      const next = document.querySelector('.bfas-control .bfas-primary');
      if (!radio || !next) throw new Error('Question indisponible ' + index);
      radio.click();
      await new Promise(resolve => setTimeout(resolve, 205));
      next.click();
      await new Promise(resolve => setTimeout(resolve, 35));
    }
    return !!document.querySelector('.bfas-results');
  })()`).then(result => assert.equal(result, true))
  await wait("window.analyticsProbe.filter(entry => entry.status === 204).length === 2")
  const entries = await evaluate('window.analyticsProbe')
  assert.deepEqual(entries.map(row => row.body.action), ['start', 'finish'])
  for (const entry of entries) {
    assert.deepEqual(entry.body, {
      page: 'bfas40', action: entry.body.action, policy: 'analytics-mvp-1', audience: false,
      marketing: { source: 'instagram', campaign: 'big-five-lancement', content: 'reel-big-five' },
    })
    assert.equal(entry.credentials, 'omit')
    assert.equal(entry.referrer, 'no-referrer')
  }
  assert.equal(await evaluate("Object.keys(localStorage).some(key => /bigfive-progress|leveil-bigfive:bfas40/.test(key))"), false)
  await command('find', 'role', 'button', 'click', '--name', 'Créer ma carte de profil')
  await wait("!!document.querySelector('#bfas-card a[download]')")
  assert.equal(await evaluate("document.querySelector('#bfas-card input').checked"), false)
  assert.equal(await evaluate(`(() => {
    const png = document.querySelector('#bfas-card a[download]');
    const link = document.querySelector('.bfas-share-test-actions a');
    for (const action of [png, link]) {
      action.addEventListener('click', event => event.preventDefault(), { once: true });
      action.click();
    }
    return png.href.startsWith('blob:');
  })()`), true)
  await wait("window.analyticsProbe.filter(entry => entry.status === 204).length === 4")
  assert.deepEqual((await evaluate('window.analyticsProbe')).slice(2).map(row => row.body.action), ['png', 'share'])
  assert.match(JSON.stringify(await evaluate('window.analyticsProbe')), /reel-big-five/)
  assert.doesNotMatch(JSON.stringify(await evaluate('window.analyticsProbe')), /fictif|score|profile|https?:|blob:/i)
  await command('find', 'role', 'button', 'click', '--name', 'Préférences de confidentialité')
  await command('find', 'role', 'button', 'click', '--name', 'Refuser les deux')
  await wait("JSON.parse(localStorage.getItem('leveil:analytics-preferences')).marketing === false")
  await evaluate(`(async () => {
    const old = navigator.clipboard.writeText;
    navigator.clipboard.writeText = async () => {};
    [...document.querySelectorAll('button')].find(button => button.textContent.includes('Copier le lien')).click();
    await new Promise(resolve => setTimeout(resolve, 30));
    navigator.clipboard.writeText = old;
    return document.body.textContent.includes('Lien copié.');
  })()`).then(result => assert.equal(result, true))
  assert.equal(await evaluate('window.analyticsProbe.length'), 4)
  await command('find', 'role', 'button', 'click', '--name', 'Préférences de confidentialité')
  await command('check', '.privacy-choices label:nth-of-type(1) input')
  await press('.privacy-save')
  await evaluate(`(async () => {
    window.analyticsUnavailable = true;
    const old = navigator.clipboard.writeText;
    navigator.clipboard.writeText = async () => {};
    [...document.querySelectorAll('button')].find(button => button.textContent.includes('Copier le lien')).click();
    await new Promise(resolve => setTimeout(resolve, 30));
    navigator.clipboard.writeText = old;
    return document.body.textContent.includes('Lien copié.');
  })()`).then(result => assert.equal(result, true))
  const last = await evaluate('window.analyticsProbe.at(-1).body')
  assert.deepEqual(last, { page: 'bfas40', action: 'copy', policy: 'analytics-mvp-1', audience: true, marketing: null })
  await command('open', local + '/blog/neuroplasticite-cerveau/')
  await wait("performance.getEntriesByType('resource').filter(entry => entry.name.endsWith('/collect')).length === 1")
  assert.equal(await evaluate("performance.getEntriesByType('resource').filter(entry => /googletagmanager|google-analytics/.test(entry.name)).length"), 0)
  await command('open', local + '/legal/#privacy')
  await expectText('Politique de confidentialité')
  assert.equal(await evaluate("document.querySelector('a[aria-current=location]')?.hash"), '#privacy')
})

test('Tableau privé · périodes, actualisations, filtres, export et rendu mobile', async () => {
  await command('open', local + '/admin/analytics/')
  await wait("!!document.querySelector('#analytics-secret')")
  await evaluate(`(() => {
    const now = Date.now.bind(Date)
    const timeout = window.setTimeout.bind(window)
    const clear = window.clearTimeout.bind(window)
    let offset = 0
    let visibility = 'visible'
    const pending = new Map()
    Date.now = () => now() + offset
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => visibility })
    window.setTimeout = (fn, delay, ...args) => {
      if (delay < 290000) return timeout(fn, delay, ...args)
      const id = timeout(fn, 2147483647, ...args)
      pending.set(id, { fn, delay, args })
      return id
    }
    window.clearTimeout = id => { pending.delete(id); clear(id) }
    window.reportClock = {
      intervals: () => [...pending.values()].map(item => item.delay),
      advance(ms) { offset += ms },
      setVisibility(value) { visibility = value; document.dispatchEvent(new Event('visibilitychange')) },
      run() {
        for (const [id, timer] of pending) {
          window.clearTimeout(id)
          timer.fn(...timer.args)
        }
      },
    }
    return true
  })()`)
  await command('fill', '#analytics-secret', secret)
  await command('press', 'Enter')
  // L'espace ouvert par défaut dépend de la date : ce parcours porte sur la V1.
  await wait("!!document.querySelector('.analytics-spaces')")
  await command('click', '.analytics-spaces button:last-child')
  await wait("!!document.querySelector('.analytics-metric')")
  const reportCount = "performance.getEntriesByType('resource').filter(entry => entry.name.includes('/api/leveil-analytics/report?')).length"
  const refresh = () => command('find', 'role', 'button', 'click', '--name', 'Actualiser', '--exact')
  const status = "Array.from(document.querySelectorAll('[role=status]')).some(element => element.textContent.includes('Rapport actualisé'))"
  await wait(`${status} && window.reportClock.intervals().length === 1`)
  assert.equal(await evaluate("document.querySelector('.analytics-filters select').value"), 'today')
  const timer = await evaluate('window.reportClock.intervals()[0]')
  assert.ok(timer > 290000 && timer <= 300000)
  let reports = await evaluate(reportCount)
  await refresh()
  await wait(`${reportCount} === ${reports + 1} && ${status}`)
  reports++
  await evaluate("window.reportClock.advance(300000); window.reportClock.run(); true")
  await wait(`${reportCount} === ${reports + 1} && ${status}`)
  reports++
  await evaluate("window.reportClock.setVisibility('hidden'); window.reportClock.advance(600000); window.reportClock.run(); true")
  assert.equal(await evaluate('window.reportClock.intervals().length'), 0)
  assert.equal(await evaluate(reportCount), reports)
  await evaluate("window.reportClock.setVisibility('visible'); true")
  await wait(`${reportCount} === ${reports + 1} && ${status}`)
  await command('select', '.analytics-filters label:first-of-type select', 'week')
  await wait("document.querySelector('.analytics-header-actions a')?.href.includes('days=week')")
  await picture('tableau-audience.png')
  await command('find', 'role', 'button', 'click', '--name', 'Acquisition et campagnes')
  await expectText('Sources et réseaux')
  await command('select', '.analytics-filters label:nth-of-type(2) select', 'week')
  await wait("document.querySelector('.analytics-header-actions a')?.href.includes('grain=week')")
  await command('select', '.analytics-filters label:nth-of-type(6) select', 'big-five-lancement')
  await wait("document.querySelector('.analytics-header-actions a')?.href.includes('campaign=big-five-lancement')")
  await picture('tableau-acquisition.png')
  await command('set', 'viewport', '390', '844')
  await wait('innerWidth === 390')
  assert.equal(await evaluate('document.documentElement.scrollWidth === innerWidth'), true)
  await picture('tableau-mobile.png')
  await command('find', 'role', 'button', 'click', '--name', 'Déconnexion')
  await wait("!!document.querySelector('#analytics-secret')")
  assert.equal(await evaluate('window.reportClock.intervals().length'), 0)
})
