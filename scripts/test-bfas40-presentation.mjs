// Run against a local V2 build with Node 20 and the installed agent-browser binary.
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { setTimeout as sleep } from 'node:timers/promises'
import { promisify } from 'node:util'
import { test } from 'node:test'

const base = process.env.BFAS_BROWSER_URL
if (!base) throw new Error('Définir BFAS_BROWSER_URL vers le build V2 local.')
assert.equal(new URL(base).hostname, '127.0.0.1')
const url = new URL('/test-personnalite-big-five/', base).href
const execute = promisify(execFile)
const binary = process.env.AGENT_BROWSER_BIN || 'agent-browser'
const draftKey = 'leveil-bigfive:bfas40:v2'
const demoSelector = '.bfas-hero .bfas-secondary'
const radarSelector = '.bfas-results .bfas-radar'

async function open(t, media = ['light']) {
  const session = 'bfas40-' + randomUUID()
  async function command(...args) {
    const { stdout } = await execute(binary, ['--session', session, '--json',
      '--allowed-domains', '127.0.0.1', '--args',
      '--proxy-server=http://127.0.0.1:1,--disable-background-networking,--disable-quic', ...args], { timeout: 25000 })
    const response = JSON.parse(stdout)
    assert.equal(response.success, true, response.error)
    return response.data
  }
  async function evaluate(source) {
    return (await command('eval', '-b', Buffer.from(source).toString('base64'))).result
  }
  async function wait(expression) {
    await command('wait', '--fn', expression)
  }
  t.after(() => command('close'))
  await command('open', url)
  await command('set', 'viewport', '390', '340')
  await command('set', 'media', ...media)
  await command('reload')
  await wait(`document.querySelector('${demoSelector}')?.disabled === false`)
  return { command, evaluate, wait }
}

test('Radar mobile avant la synthèse, départ visible, séquence, passage et relecture', async t => {
  const { command, evaluate, wait } = await open(t)
  await command('click', demoSelector)
  const radar = `document.querySelector('${radarSelector}')`
  const state = radar + '.dataset.radarState'
  await wait(state + " === 'waiting'")
  const order = await evaluate(`(() => {
    const radar = ${radar};
    const summary = document.querySelector('.bfas-summary');
    return [radar.nextElementSibling === summary, radar.getBoundingClientRect().bottom < summary.getBoundingClientRect().top];
  })()`)
  assert.deepEqual(order, [true, true])
  await evaluate(`(() => {
    const rect = ${radar}.querySelector('svg').getBoundingClientRect();
    window.scrollBy({top: rect.top - innerHeight + rect.height * 0.3, behavior: 'instant'});
  })()`)
  await sleep(2200)
  assert.equal(await evaluate(state), 'waiting')

  const timing = await evaluate(`new Promise(resolve => {
    const radar = ${radar};
    const plot = radar.querySelector('svg');
    const timings = {};
    const observer = new MutationObserver(() => {
      if (radar.dataset.radarState === 'playing') {
        timings.start = performance.now();
        timings.delays = [...plot.querySelectorAll('.bfas-dot,.bfas-outline,.bfas-area')]
          .map(element => getComputedStyle(element).animationDelay);
      }
      if (radar.dataset.radarState !== 'complete') return;
      observer.disconnect();
      resolve({ delays: timings.delays, duration: performance.now() - timings.start });
    });
    observer.observe(radar, { attributes: true, attributeFilter: ['data-radar-state'] });
    plot.scrollIntoView({ block: 'center', behavior: 'instant' });
  })`)
  assert.deepEqual(timing.delays, ['1.9s', '1.2s', '0.2s', '0.4s', '0.6s', '0.8s', '1s'])
  assert.ok(timing.duration >= 2050 && timing.duration <= 2400, JSON.stringify(timing))

  const original = await evaluate(radar + ".querySelector('.bfas-axis-list').textContent")
  const replay = await evaluate(`new Promise(resolve => {
    const radar = ${radar};
    const control = radar.querySelector('button');
    const observer = new MutationObserver(() => {
      if (radar.dataset.radarState !== 'playing') return;
      observer.disconnect();
      control.click();
      requestAnimationFrame(() => resolve({
        state: radar.dataset.radarState,
        focus: document.activeElement === control,
        scores: radar.querySelector('.bfas-axis-list').textContent,
        draft: localStorage.getItem('${draftKey}'),
        analytics: typeof window.gtag
      }));
    });
    observer.observe(radar, { attributes: true, attributeFilter: ['data-radar-state'] });
    control.focus({ preventScroll: true });
    control.click();
  })`)
  assert.deepEqual(replay, { state: 'complete', focus: true, scores: original, draft: null, analytics: 'undefined' })
})

test('Mouvement réduit sur mobile, valeurs immédiates et contrôle absent', async t => {
  const { command, evaluate, wait } = await open(t, ['dark', 'reduced-motion'])
  await command('click', demoSelector)
  await wait(`document.querySelector('${radarSelector}')?.dataset.radarState === 'complete'`)
  assert.deepEqual(await evaluate(`(() => {
    const radar = document.querySelector('${radarSelector}');
    return [radar.querySelectorAll('button').length, radar.querySelectorAll('.bfas-axis-score').length,
      getComputedStyle(radar.querySelector('.bfas-area')).opacity];
  })()`), [0, 5, '1'])
})

test('Le navigateur confirme la suppression ciblée du brouillon V2 et signale son échec', async t => {
  const { command, evaluate, wait } = await open(t)
  await evaluate(`localStorage.setItem('${draftKey}', JSON.stringify({version:'bfas40_v2',answers:{BF01:3}}));
    localStorage.setItem('bigfive-progress','exemple V1');`)
  await command('reload')
  await wait("!!document.querySelector('.bfas-hero .bfas-text-button')")
  await evaluate(`window.confirm = () => true;
    const remove = Storage.prototype.removeItem;
    Storage.prototype.removeItem = () => { throw Error('suppression indisponible') };
    document.querySelector('.bfas-hero .bfas-text-button').click();
    Storage.prototype.removeItem = remove;`)
  await wait("document.querySelector('.bfas-hero [role=status]')?.textContent.includes('n’a pas permis')")
  assert.ok(await evaluate(`localStorage.getItem('${draftKey}')`))
  await command('click', '.bfas-hero .bfas-text-button')
  await wait("document.querySelector('.bfas-hero [role=status]')?.textContent === 'Sauvegarde effacée.'")
  assert.deepEqual(await evaluate(`[localStorage.getItem('${draftKey}'),localStorage.getItem('bigfive-progress')]`), [null,'exemple V1'])
})
