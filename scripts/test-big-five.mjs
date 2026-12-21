// Unit tests: node --test scripts/test-big-five.mjs
// Browser tests: build and preview the site, then set BIG_FIVE_URL to the local preview.
// Chromium tests use the WebSocket API in Node 22+, or Node 20 with --experimental-websocket.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const vite = await createServer({
    root,
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const { calculateScores, firstUnansweredIndex, parseProgress, PROGRESS_KEY, serializeProgress } = await vite.ssrLoadModule('/src/lib/bigFive.ts');
const { QUESTIONS, TRAITS } = await vite.ssrLoadModule('/src/data/bigFiveQuestions.ts');
const { BIG_FIVE_PATH, BIG_FIVE_DESCRIPTION } = await vite.ssrLoadModule('/src/data/bigFiveMetadata.ts');

const neutral = Object.fromEntries(QUESTIONS.map(({ id }) => [id, 3]));
const upper = Object.fromEntries(QUESTIONS.map(({ id, reversed }) => [id, reversed ? 1 : 5]));
const lower = Object.fromEntries(QUESTIONS.map(({ id, reversed }) => [id, reversed ? 5 : 1]));
const uniform = score => Object.fromEntries(TRAITS.map(trait => [trait, score]));

// Une clé indépendante permet de détecter un item recodé ou attribué au mauvais trait.
const scoringKey = {
    Ouverture: [[1, 6, 21], [11, 16, 26]],
    Conscience: [[2, 12, 22], [7, 17, 27]],
    Extraversion: [[3, 13, 23], [8, 18, 28]],
    Agréabilité: [[4, 19, 24], [9, 14, 29]],
    Névrosisme: [[5, 15, 25], [10, 20, 30]],
};

test('Barème inchangé pour les 78 125 combinaisons par trait prises ensemble', () => {
    assert.equal(QUESTIONS.length, 30);
    assert.equal(new Set(QUESTIONS.map(({ id }) => id)).size, 30);
    for (const [trait, [direct, reversed]] of Object.entries(scoringKey)) {
        assert.deepEqual(QUESTIONS.filter(q => q.trait === trait && !q.reversed).map(q => q.id), direct);
        assert.deepEqual(QUESTIONS.filter(q => q.trait === trait && q.reversed).map(q => q.id), reversed);
        for (let fixture = 0; fixture < 5 ** 6; fixture++) {
            let digits = fixture;
            let difference = 0;
            const answers = { ...neutral };
            for (const [index, id] of [...direct, ...reversed].entries()) {
                const value = digits % 5 + 1;
                digits = Math.floor(digits / 5);
                answers[id] = value;
                difference += (index < direct.length ? 1 : -1) * (value - 3);
            }
            const expected = { ...uniform(50), [trait]: Math.round(50 + difference * 25 / 6) };
            assert.deepEqual(calculateScores(answers), expected);
        }
    }
    assert.deepEqual(calculateScores(lower), uniform(0));
    assert.deepEqual(calculateScores(neutral), uniform(50));
    assert.deepEqual(calculateScores(upper), uniform(100));
    assert.deepEqual(calculateScores({ ...neutral, 1: 5, 11: 5 }), uniform(50));
    assert.deepEqual(calculateScores({ ...neutral, 5: 5 }), { ...uniform(50), Névrosisme: 58 });
    assert.deepEqual(calculateScores({ ...neutral, 10: 5 }), { ...uniform(50), Névrosisme: 42 });
    assert.deepEqual(calculateScores({ ...neutral, 30: 5 }), { ...uniform(50), Névrosisme: 42 });
});

test('Validation et migration de la progression par identifiant', () => {
    for (const invalid of [undefined, null, '', '5', 0, 6, -1, 2.5, NaN, Infinity, true, {}]) {
        assert.equal(calculateScores({ ...upper, 30: invalid, 999: 5 }), null);
    }
    const legacy = { step: 'test', index: 30, answers: { 1: 4, 6: '5', 11: 2, 16: 0, 21: 6, 26: 2.5, 999: 5 } };
    const answers = parseProgress(JSON.stringify(legacy));
    assert.deepEqual(answers, { 1: 4, 11: 2 });
    assert.equal(firstUnansweredIndex(answers), 1);
    assert.deepEqual(parseProgress(serializeProgress(answers)), answers);
    for (const broken of ['{', 'null', '[]', '{}', '{"step":"test","answers":null}', '{"step":"test","answers":[]}']) {
        assert.equal(parseProgress(broken), null);
    }
});

const base = process.env.BIG_FIVE_URL;
if (base) {
    const url = new URL(base);
    assert.equal(url.protocol, 'http:');
    assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname), 'Utiliser un serveur local');
}
const browserOptions = { skip: base ? false : 'Définir BIG_FIVE_URL pour tester le build local' };
const screenshots = process.env.BIG_FIVE_SCREENSHOTS;
const blockedHosts = new Map();
const externalResponses = new Set();
let browserPromise;

after(async () => {
    const browser = await browserPromise?.catch(() => undefined);
    await browser?.close();
    if (!base) return;
    console.log('Requêtes externes bloquées par hôte :', Object.fromEntries([...blockedHosts].sort()));
    assert.deepEqual([...externalResponses], [], 'Aucune réponse issue d’un hôte externe');
});
const startLabel = 'Commencer le questionnaire';
const choices = ['', "Pas du tout d'accord", "Plutôt pas d'accord", 'Neutre', "Plutôt d'accord", "Tout à fait d'accord"];
const storage = `localStorage.getItem(${JSON.stringify(PROGRESS_KEY)})`;
const saved = `JSON.parse(${storage})`;
const counter = 'document.querySelector("#big-five-question-number")?.textContent.trim()';
const heading = 'document.querySelector("#big-five-question")';
const start = button(startLabel);

function button(label) {
    return `[...document.querySelectorAll('button')].find(el => el.textContent.trim() === ${JSON.stringify(label)})`;
}

async function waitFor(getValue, condition) {
    const deadline = Date.now() + 25000;
    while (Date.now() < deadline) {
        const value = await getValue();
        if (value) return value;
        await sleep(20);
    }
    throw new Error(`Attente expirée : ${condition}`);
}

async function launchBrowser() {
    const tempRoot = await realpath(tmpdir());
    const profilePrefix = 'siteleveil-big-five-';
    const directory = await realpath(await mkdtemp(path.join(tempRoot, profilePrefix)));
    assert.equal(path.dirname(directory), tempRoot);
    assert.ok(path.basename(directory).startsWith(profilePrefix));
    const chromium = spawn(process.env.CHROMIUM || 'chromium', [
        '--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--disable-background-networking',
        '--no-first-run', '--disable-breakpad', '--disable-crash-reporter',
        '--remote-debugging-address=127.0.0.1', '--remote-debugging-port=0',
        // Chromium contourne le proxy pour loopback. Aucun proxy ne dessert le port 1.
        '--proxy-server=http://127.0.0.1:1', '--proxy-bypass-list=127.0.0.1;localhost;[::1]',
        '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1, EXCLUDE [::1]',
        '--disable-quic', '--force-webrtc-ip-handling-policy=disable_non_proxied_udp',
        `--user-data-dir=${directory}`, 'about:blank',
    ], { stdio: 'ignore' });
    let launchError;
    let debugUrl;
    chromium.on('error', error => { launchError = error; });
    const running = () => chromium.pid && chromium.exitCode === null && chromium.signalCode === null;
    const close = async () => {
        if (running()) {
            const exited = new Promise(resolve => chromium.once('exit', resolve));
            if (debugUrl) {
                const socket = new WebSocket(debugUrl);
                socket.addEventListener('open', () => {
                    socket.send(JSON.stringify({ id: 1, method: 'Browser.close' }));
                }, { once: true });
                socket.addEventListener('error', () => {}, { once: true });
                await Promise.race([exited, sleep(4000, undefined, { ref: false })]);
                socket.close();
            }
            if (running()) chromium.kill();
            await exited;
        }
        await rm(directory, { recursive: true, force: true, maxRetries: 12, retryDelay: 200 });
    };
    try {
        const address = await waitFor(async () => {
            if (launchError) throw launchError;
            if (chromium.exitCode !== null) throw new Error(`Chromium s’est arrêté (${chromium.exitCode})`);
            try {
                const content = await readFile(path.join(directory, 'DevToolsActivePort'), 'utf8');
                if (/^\d+\r?\n\/devtools\/browser\/[\w-]+\s*$/.test(content)) return content;
            } catch (error) {
                if (!['ENOENT', 'EBUSY', 'EPERM', 'EACCES'].includes(error.code)) throw error;
            }
        }, 'port de Chromium');
        const [port, endpoint] = address.trim().split('\n');
        debugUrl = `ws://127.0.0.1:${port}${endpoint}`;
        return { url: debugUrl, close };
    } catch (error) {
        await close();
        throw error;
    }
}

async function openPage(browser, { mobile = false, theme = 'light', seed, noJs = false, noStorage = false, reduced = false } = {}) {
    const socket = new WebSocket(browser.url);
    const pending = new Map();
    const errors = [];
    const externalRequests = new Map();
    const localOrigin = new URL(base).origin;
    let id = 0;
    let sessionId;
    await new Promise((resolve, reject) => {
        socket.addEventListener('open', resolve, { once: true });
        socket.addEventListener('error', reject, { once: true });
    });
    socket.onmessage = ({ data }) => {
        const result = JSON.parse(data);
        if (result.id) {
            const request = pending.get(result.id);
            if (!request) return;
            pending.delete(result.id);
            clearTimeout(request.timer);
            if (result.error) request.reject(new Error(result.error.message));
            else request.resolve(result.result);
        } else if (result.method === 'Network.requestWillBeSent') {
            const { requestId, request } = result.params;
            const url = new URL(request.url);
            if (['http:', 'https:'].includes(url.protocol) && url.origin !== localOrigin) {
                externalRequests.set(requestId, url.hostname);
            }
        } else if (result.method === 'Network.loadingFailed') {
            const host = externalRequests.get(result.params.requestId);
            if (host) blockedHosts.set(host, (blockedHosts.get(host) ?? 0) + 1);
        } else if (result.method === 'Network.responseReceived') {
            const host = externalRequests.get(result.params.requestId);
            if (host) externalResponses.add(host);
        } else if (result.method === 'Runtime.exceptionThrown') {
            errors.push(result.params.exceptionDetails.exception?.description || result.params.exceptionDetails.text);
        } else if (result.method === 'Runtime.consoleAPICalled' && result.params.type === 'error') {
            errors.push(result.params.args.map(arg => arg.value || arg.description).join(' '));
        }
    };
    function send(method, params = {}, browserTarget = false) {
        return new Promise((resolve, reject) => {
            const requestId = ++id;
            const timer = setTimeout(() => {
                pending.delete(requestId);
                reject(new Error(`Chromium ne répond pas à ${method}`));
            }, 25000);
            pending.set(requestId, { resolve, reject, timer });
            socket.send(JSON.stringify({ id: requestId, method, params, sessionId: browserTarget ? undefined : sessionId }));
        });
    }
    const { browserContextId } = await send('Target.createBrowserContext');
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
    ({ sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }));
    await Promise.all(['Page.enable', 'Runtime.enable', 'Network.enable'].map(method => send(method)));
    await send('Page.bringToFront');
    await send('Network.setBlockedURLs', { urls: ['https://*', '*sibforms.com*', '*brevo.com*'] });
    await send('Network.setBypassServiceWorker', { bypass: true });
    await send('Emulation.setDeviceMetricsOverride', {
        width: mobile ? 320 : 1280, height: mobile ? 720 : 960, deviceScaleFactor: 1, mobile,
    });
    if (mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true });
    if (reduced) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await send('Page.addScriptToEvaluateOnNewDocument', {
        source: `
            localStorage.setItem('theme', ${JSON.stringify(theme)});
            if (!sessionStorage.bigFiveSeeded) {
                ${seed === undefined ? '' : `localStorage.setItem(${JSON.stringify(PROGRESS_KEY)}, ${JSON.stringify(seed)});`}
                sessionStorage.bigFiveSeeded = 'yes';
            }
            ${noStorage ? `for (const method of ['getItem', 'setItem', 'removeItem']) {
                const original = Storage.prototype[method];
                Storage.prototype[method] = function(key, ...args) {
                    if (key === ${JSON.stringify(PROGRESS_KEY)}) throw new DOMException('Stockage bloqué', 'SecurityError');
                    return original.call(this, key, ...args);
                };
            }` : ''}
            new MutationObserver((_, observer) => {
                const first = document.querySelector('main h1');
                if (first) {
                    window.initialHeading = first;
                    observer.disconnect();
                }
            }).observe(document, { childList: true, subtree: true });
        `,
    });
    if (noJs) await send('Emulation.setScriptExecutionDisabled', { value: true });
    const evaluate = async expression => {
        const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
        if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
        return result.result.value;
    };
    const wait = expression => waitFor(async () => {
        try {
            return await evaluate(expression);
        } catch (error) {
            if (!/execution context|Cannot find context|Inspected target navigated/i.test(error.message)) throw error;
        }
    }, expression);
    const reload = async () => {
        const origin = await evaluate('performance.timeOrigin');
        await send('Page.reload');
        await wait(`performance.timeOrigin !== ${origin} && document.readyState === 'complete'`);
    };
    const locate = async label => {
        await wait(`!!(${button(label)})`);
        return evaluate(`(() => {
            const b = ${button(label)};
            b.scrollIntoView({ block: 'center', behavior: 'instant' });
            const rect = b.getBoundingClientRect();
            return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
        })()`);
    };
    const mouse = async (label, clicks = 1) => {
        const point = await locate(label);
        for (let n = 1; n <= clicks; n++) {
            await send('Input.dispatchMouseEvent', { ...point, type: 'mousePressed', button: 'left', clickCount: n });
            await send('Input.dispatchMouseEvent', { ...point, type: 'mouseReleased', button: 'left', clickCount: n });
        }
    };
    const touch = async (label, taps = 1) => {
        const point = await locate(label);
        for (let n = 0; n < taps; n++) {
            await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
            await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        }
    };
    const key = async (key, autoRepeat = false) => {
        const code = key === 'Enter' ? 13 : 9;
        const params = { key, code: key, windowsVirtualKeyCode: code, nativeVirtualKeyCode: code };
        await send('Input.dispatchKeyEvent', { ...params, type: 'keyDown', autoRepeat, ...(code === 13 ? { text: '\r' } : {}) });
        await send('Input.dispatchKeyEvent', { ...params, type: 'keyUp' });
    };
    const close = async () => {
        try {
            await send('Target.disposeBrowserContext', { browserContextId }, true);
        } finally {
            socket.close();
        }
    };
    const capture = async name => {
        if (!screenshots) return;
        await mkdir(screenshots, { recursive: true });
        await evaluate('window.scrollTo({top:0,behavior:"instant"})');
        await sleep(1800);
        const { cssContentSize: { width, height } } = await send('Page.getLayoutMetrics');
        const { data } = await send('Page.captureScreenshot', {
            format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width, height, scale: 1 },
        });
        await writeFile(path.join(screenshots, `${name}.png`), Buffer.from(data, 'base64'));
    };
    return { evaluate, wait, reload, mouse, touch, key, close, errors, capture,
        navigate: async pathname => {
            const url = new URL(pathname, base).href;
            const { errorText } = await send('Page.navigate', { url });
            assert.equal(errorText, undefined, `Navigation vers ${url}`);
        },
    };
}

async function startTest(page) {
    await page.wait(`${start}?.disabled === false`);
    await page.mouse(startLabel);
    await checkQuestion(page, 0);
}

async function checkQuestion(page, index) {
    const questionNumber = JSON.stringify(`Question ${index + 1} / 30`);
    await page.wait(`${counter} === ${questionNumber} && ${heading}?.textContent === ${JSON.stringify(QUESTIONS[index].text)}`);
}

async function ready(page, label = 'Neutre') {
    await page.wait(`${button(label)}?.getAttribute('aria-disabled') === 'false'`);
}

async function answer(page, index, value, input) {
    await checkQuestion(page, index);
    const label = choices[value];
    await ready(page, label);
    await input(label);
}

async function checkResults(page, expected) {
    await page.wait(`!!document.querySelector('svg[aria-label^="Radar des résultats"]')`);
    await page.wait(`document.activeElement?.textContent.trim() === 'Votre Profil Big Five'`);
    const actual = await page.evaluate(`(() => {
        const main = document.querySelector('main');
        const radar = main.querySelector('svg[aria-label^="Radar des résultats"]');
        const cards = [...main.querySelectorAll('h3')].slice(0, 5).map(title => {
            const card = title.closest('.relative');
            return { title: title.textContent, score: card.innerText.match(/(\\d+)\\/100/), text: card.innerText };
        });
        return {
            cards, radarLabel: radar.getAttribute('aria-label'),
            points: radar.querySelector('polygon[stroke-width="2"]').getAttribute('points'),
            overflow: document.documentElement.scrollWidth > innerWidth,
            blog: [...main.querySelectorAll('a')].some(a => a.getAttribute('href') === '/blog/'),
            hasPdf: /PDF|Rapport Complet Big Five/.test(main.innerText),
            hasForm: !!main.querySelector('form'),
        };
    })()`);
    const cards = actual.cards.map(card => Number(card.score?.[1]));
    assert.deepEqual(cards, Object.values(expected));
    const radar = actual.points.split(' ').map(point => point.split(',').map(Number));
    for (const [index, score] of cards.entries()) {
        assert.ok(Math.abs(Math.hypot(radar[index][0] - 150, radar[index][1] - 150) - 1.2 * score) < 0.00001);
        const card = actual.cards[index];
        assert.ok(actual.radarLabel.includes(`${card.title} ${score} sur 100`));
        assert.equal(card.text.includes('Milieu de l’échelle'), score === 50);
        assert.doesNotMatch(card.text, /tendance (marquée|modérée)|\d+%/i);
    }
    assert.equal(actual.overflow, false);
    assert.equal(actual.hasPdf, false);
    assert.equal(actual.hasForm, false);
    assert.equal(actual.blog, true);
    await page.wait(`${storage} === null`);
    assert.deepEqual(page.errors, []);
    return actual.cards;
}

function legacy(answers, index = 29) {
    return JSON.stringify({ step: 'test', index, answers });
}

async function withPage(t, options, scenario) {
    const browser = await (browserPromise ??= launchBrowser());
    const page = await openPage(browser, options);
    t.after(() => page.close());
    try {
        await page.navigate(BIG_FIVE_PATH);
        await scenario(page);
    } catch (error) {
        const state = await page.evaluate(`({
            url: location.href,
            ready: document.readyState,
            theme: document.documentElement?.className,
            heading: document.querySelector('main h1, main h2')?.textContent,
        })`).catch(() => undefined);
        console.log('État de la page après échec :', state, page.errors);
        throw error;
    }
}

test('Ordinateur en clair, 30 réponses, doubles clics et rechargement pendant la transition', browserOptions, async t => {
    await withPage(t, {}, async page => {
        await page.wait(`document.documentElement?.classList.contains('light') && !!(${start})`);
        await page.capture('ordinateur-clair-introduction');
        await startTest(page);
        await page.capture('ordinateur-clair-questionnaire');
        await ready(page);
        await page.mouse('Neutre', 2);
        await checkQuestion(page, 1);
        assert.deepEqual(await page.evaluate(`${saved}.answers`), { 1: 3 });
        await page.reload();
        await checkQuestion(page, 1);
        assert.deepEqual(await page.evaluate(`${saved}.answers`), { 1: 3 });
        for (let index = 1; index < 28; index++) await answer(page, index, 3, page.mouse);
        await ready(page);
        await checkQuestion(page, 28);
        await page.mouse('Neutre', 2);
        await checkQuestion(page, 29);
        assert.equal(await page.evaluate(`Object.keys(${saved}.answers).length`), 29);
        await ready(page);
        await page.mouse('Neutre', 2);
        await page.wait(`document.querySelector('main [role="status"]')?.textContent.includes('Calcul des scores')`);
        assert.equal(await page.evaluate(`Object.keys(${saved}.answers).length`), 30);
        await page.reload();
        await checkResults(page, uniform(50));
        await page.capture('ordinateur-clair-resultats');
        await page.mouse('Recommencer le test');
        await page.wait(`document.activeElement === document.querySelector('main h1')`);
        assert.equal(await page.evaluate(storage), null);
        await startTest(page);
        assert.deepEqual(await page.evaluate(`${saved}.answers`), {});
    });
});

test('Mobile tactile en sombre à 320 px, 30 réponses et double-tap', browserOptions, async t => {
    await withPage(t, { mobile: true, theme: 'dark', reduced: true }, async page => {
        await page.wait(`document.documentElement?.classList.contains('dark') && !!(${start})`);
        await page.capture('mobile-sombre-introduction');
        await startTest(page);
        await page.capture('mobile-sombre-questionnaire');
        await ready(page, choices[upper[1]]);
        await page.touch(choices[upper[1]], 2);
        await checkQuestion(page, 1);
        assert.deepEqual(await page.evaluate(`${saved}.answers`), { 1: upper[1] });
        for (const [index, { id }] of QUESTIONS.entries()) {
            if (index !== 0) await answer(page, index, upper[id], page.touch);
        }
        const cards = await checkResults(page, uniform(100));
        assert.match(cards[4].text, /davantage de stress/);
        await page.capture('mobile-sombre-resultats');
    });
});

test('Parcours complet en sombre sur ordinateur et en clair sur mobile', browserOptions, async t => {
    for (const { mobile, theme, name } of [
        { mobile: false, theme: 'dark', name: 'ordinateur-sombre' },
        { mobile: true, theme: 'light', name: 'mobile-clair' },
    ]) {
        await t.test(name, async sub => withPage(sub, { mobile, theme }, async page => {
            await page.wait(`document.documentElement?.classList.contains('${theme}') && !!(${start})`);
            assert.equal(await page.evaluate('document.documentElement.scrollWidth > innerWidth'), false);
            await page.capture(`${name}-introduction`);
            await startTest(page);
            await page.capture(`${name}-questionnaire`);
            for (const [index, { id }] of QUESTIONS.entries()) {
                await answer(page, index, lower[id], mobile ? page.touch : page.mouse);
            }
            await checkResults(page, uniform(0));
            await page.capture(`${name}-resultats`);
        }));
    }
});

test('Clavier, répétition et synchronisation de la question active', browserOptions, async t => {
    await withPage(t, {}, async page => {
        await page.wait(`${start}?.disabled === false`);
        await page.evaluate(`${start}.focus()`);
        await page.key('Enter');
        await checkQuestion(page, 0);
        await page.wait(`document.activeElement === ${heading}`);
        await page.key('Tab');
        assert.equal(await page.evaluate('document.activeElement.textContent.trim()'), choices[1]);
        await ready(page, choices[1]);
        await page.key('Enter');
        await page.key('Enter');
        await checkQuestion(page, 1);
        await page.wait(`document.activeElement === ${heading}`);
        assert.deepEqual(await page.evaluate(`${saved}.answers`), { 1: 1 });
        await page.key('Tab');
        await ready(page, choices[1]);
        await page.key('Enter', true);
        assert.deepEqual(await page.evaluate(`${saved}.answers`), { 1: 1 });
        await page.evaluate(`(() => {
            ${button(choices[2])}.click();
            ${button(choices[4])}.click();
        })()`);
        await checkQuestion(page, 2);
        assert.deepEqual(await page.evaluate(`${saved}.answers`), { 1: 1, 6: 2 });
        assert.deepEqual(page.errors, []);
    });
});

test('Ancienne sauvegarde trouée, index hors limites et dernière réponse inversée', browserOptions, async t => {
    const { 6: missing, ...answers } = { ...neutral, 30: '5', 999: 2 };
    await withPage(t, { seed: legacy(answers, 90) }, async page => {
        await checkQuestion(page, 1);
        assert.equal(await page.evaluate(`Object.keys(${saved}.answers).length`), 28);
        await answer(page, 1, 3, page.mouse);
        await checkQuestion(page, 29);
        assert.equal(await page.evaluate(`Object.keys(${saved}.answers).length`), 29);
        await answer(page, 29, 5, page.mouse);
        const cards = await checkResults(page, { ...uniform(50), Névrosisme: 42 });
        assert.match(cards[4].text, /davantage de calme/);
    });
});

test('Calcul et radar à 0, reprise d’une tentative complète interrompue', browserOptions, async t => {
    await withPage(t, { seed: serializeProgress(lower) }, async page => {
        const cards = await checkResults(page, uniform(0));
        assert.match(cards[4].text, /moins d’inquiétude/);
        await page.reload();
        await page.wait(`!!(${start}) && ${storage} === null`);
    });
});

test('Sauvegarde corrompue et stockage inaccessible', browserOptions, async t => {
    await t.test('JSON corrompu', async sub => withPage(sub, { seed: '{' }, async page => {
        await page.wait(`document.querySelector('main [role="status"]')?.textContent.includes('n’a pas pu être lue')`);
        assert.equal(await page.evaluate(storage), null);
        await startTest(page);
        assert.deepEqual(page.errors, []);
    }));
    await t.test('localStorage bloqué pour le questionnaire', async sub => withPage(sub, { noStorage: true }, async page => {
        await startTest(page);
        await answer(page, 0, 3, page.mouse);
        await checkQuestion(page, 1);
        assert.deepEqual(page.errors, []);
    }));
});

function checkHead(html) {
    const [, head, body] = html.match(/<head[^>]*>([\s\S]*?)<\/head>[\s\S]*?<body[^>]*>([\s\S]*)<\/body>/i);
    for (const key of ['description', 'robots', 'og:title', 'og:description', 'og:url', 'og:image', 'twitter:description']) {
        const needle = new RegExp(`(?:name|property)="${key}"`, 'g');
        assert.equal([...head.matchAll(needle)].length, 1, key);
        assert.doesNotMatch(body, needle);
    }
    assert.equal([...head.matchAll(/rel="canonical"/g)].length, 1);
    assert.match(head, /href="https:\/\/leveilmental\.fr\/test-personnalite-big-five\/"/);
    assert.match(head, /content="index,follow"/);
    assert.doesNotMatch(body, /rel="canonical"|"@type":"Quiz"/);
    assert.match(body, /"@type":"BreadcrumbList"/);
    assert.ok(head.includes(BIG_FIVE_DESCRIPTION));
}

test('HTML pré-rendu, hydratation, sitemap et liens vers le Big Five', browserOptions, async t => {
    for (const pathname of [BIG_FIVE_PATH, '/ressources/', '/sitemap.xml']) {
        const response = await fetch(new URL(pathname, base), { redirect: 'error' });
        assert.equal(response.status, 200);
        const html = await response.text();
        if (pathname === BIG_FIVE_PATH) checkHead(html);
        else assert.ok(html.includes(BIG_FIVE_PATH));
    }
    await withPage(t, {}, async page => {
        await page.wait(`document.readyState === 'complete' && !!window.initialHeading`);
        assert.equal(await page.evaluate(`window.initialHeading === document.querySelector('main h1')`), true);
        checkHead(await page.evaluate('document.documentElement.outerHTML'));
        await page.navigate('/ressources/');
        await page.wait(`!!document.head?.querySelector('link[rel=canonical][href$="/ressources/"]')`);
        assert.equal(await page.evaluate(`(() => {
            const title = [...document.querySelectorAll('main h3')].find(e => e.textContent.includes('Big Five'));
            const card = title.closest('.group');
            return !card.innerText.includes('Nouveau') && !card.innerText.includes('scientifique') && !card.innerText.includes('5/5') && !card.querySelector('.lucide-star');
        })()`), true);
        const originalDescription = await page.evaluate(
            `document.head.querySelector('meta[name=description]:not([data-rh])')?.content`);
        assert.ok(originalDescription);
        await page.evaluate(`document.querySelector('main a[href="${BIG_FIVE_PATH}"]').click()`);
        await page.wait(`location.pathname === '${BIG_FIVE_PATH}' && !!(${start}) && document.head.querySelectorAll('meta[name=description]').length === 1`);
        checkHead(await page.evaluate('document.documentElement.outerHTML'));
        await page.evaluate(`document.querySelector('footer a[href="/ressources/"]').click()`);
        // La mise à jour des balises Helmet précède le nettoyage de l’effet React.
        await page.wait(`location.pathname === '/ressources/'
            && !!document.head.querySelector('link[rel=canonical][href$="/ressources/"]')
            && document.head.querySelector('meta[name=description]:not([data-rh])')?.content
                === ${JSON.stringify(originalDescription)}`);
        assert.deepEqual(page.errors, []);
    });
});

test('Introduction lisible sans JavaScript', browserOptions, async t => {
    await withPage(t, { noJs: true }, async page => {
        await page.wait(`document.readyState === 'complete' && !!document.querySelector('main h1')`);
        assert.equal(await page.evaluate(`(() => {
            let node = document.querySelector('main h1');
            while (node) {
                const style = getComputedStyle(node);
                if (style.opacity === '0' || style.display === 'none' || style.visibility === 'hidden') return false;
                node = node.parentElement;
            }
            return true;
        })()`), true);
        assert.match(await page.evaluate(`document.querySelector('main').innerText`), /Activez JavaScript/);
        assert.equal(await page.evaluate(`${start}.disabled`), true);
        checkHead(await page.evaluate('document.documentElement.outerHTML'));
    });
});

test('La modale d’une ressource propose le téléchargement direct, sans soumission', browserOptions, async t => {
    await withPage(t, {}, async page => {
        await page.navigate('/ressources/');
        await page.wait(`!!document.head?.querySelector('link[rel=canonical][href$="/ressources/"]')`);
        await page.mouse('Télécharger gratuitement');
        // Depuis le remplacement du formulaire Brevo hébergé (sibforms), la modale
        // propose un téléchargement direct et, en option, le formulaire du guide,
        // envoyé à la fonction du site, avec une case newsletter non cochée.
        await page.wait(`!!document.querySelector('input#modal-email')`);
        const modal = await page.evaluate(`(() => {
            const form = document.querySelector('input#modal-email').form;
            const lien = [...document.querySelectorAll('a[download]')].find(a => a.closest('.fixed'));
            return {
                action: form.getAttribute('action'),
                newsletter: document.querySelector('input#modal-newsletter').checked,
                telechargement: lien ? new URL(lien.href).host : null,
                externe: !!document.querySelector('form[action*="sibforms"], form[action*="brevo"]'),
            };
        })()`);
        assert.equal(modal.action, null);
        assert.equal(modal.newsletter, false);
        assert.equal(modal.telechargement, new URL(base).host);
        assert.equal(modal.externe, false);
        await page.evaluate(`document.querySelector('button[aria-label="Fermer"]').click()`);
        await page.wait(`!document.querySelector('input#modal-email')`);
        assert.deepEqual(page.errors, []);
    });
});

test('La carte du Neuro-Journal ouvre le questionnaire sans annoncer de statut simulé', browserOptions, async t => {
    await withPage(t, {}, async page => {
        await page.navigate('/neuro-journal/');
        await page.wait(`!!document.head?.querySelector('link[rel=canonical][href$="/neuro-journal/"]')`);
        await page.evaluate(`document.querySelector('main a[href="/neuro-journal/dashboard/"]').click()`);
        const profileTab = button('Mon Profil');
        await page.wait(`location.pathname === '/neuro-journal/dashboard/' && !!(${profileTab})`);
        await page.evaluate(`${profileTab}.focus()`);
        await page.wait(`document.activeElement === ${profileTab}`);
        await page.key('Enter');
        await page.wait(`!!document.querySelector('main a[href="${BIG_FIVE_PATH}"]')`);
        assert.equal(await page.evaluate(`(() => {
            const link = document.querySelector('main a[href="${BIG_FIVE_PATH}"]');
            return link.textContent.trim() === 'Ouvrir le questionnaire' && !document.querySelector('main').innerText.includes('Test non passé');
        })()`), true);
        await page.evaluate(`document.querySelector('main a[href="${BIG_FIVE_PATH}"]').click()`);
        await page.wait(`location.pathname === '${BIG_FIVE_PATH}' && !!(${start})`);
        assert.deepEqual(page.errors, []);
    });
});
