/**
 * Downloads never hold up the app (GYM-435), in a real browser: selecting an exercise downloads it
 * without opening it; with a slow connection, a stuck one and none, the app still opens, a set can be logged, the status
 * shows, and Try again works once the connection is back.
 *
 * Serve the models and a build as check-all-exercises.mjs says, then:
 *     GYM_BASE=http://localhost:8398 node scripts/check-slow-download.mjs [phone|tablet|desktop] [--shots DIR]
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.env.GYM_BASE ?? 'http://localhost:8398';
const args = process.argv.slice(2);
const at = args.indexOf('--shots');
const shots = at >= 0 ? args.splice(at, 2)[1] : '';
const size = args.shift() ?? 'phone';
const [width, height] = { phone: [390, 844], tablet: [1024, 768], desktop: [1440, 900] }[size];
const slugs = args.length ? args : ['45-degree-dip', 'advanced-tuck-planche-push-up', 'air-push-up', 'one-two-stick-drill'];
const names = new Map(JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '../src/data/exercise-index.json'), 'utf8')).map(([id, name]) => [id, name]));
const id = (name) => `[data-testid="${name}"]:visible`;
let checks = 0;
const fails = [];
const ok = (good, text) => {
  checks += 1;
  if (!good) fails.push(text);
};

const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const files = /\/(models|library)\/[^/]*\.(glb|mask)/;
const list = '/pick-exercises?selected=Chest&step=exercises&noAds=1';
const shows = (locator, timeout = 8000) => locator.first().waitFor({ timeout }).then(() => true, () => false);

/** One phone with its own connection. `network` decides what happens to a model file: 'ok', 'slow', 'stuck' or 'none'. */
async function phone(name, network, slug, run) {
  const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 })).newPage();
  page.on('pageerror', (e) => fails.push(`${name}: page error: ${e.message.slice(0, 200)}`));
  const state = { network };
  await page.route(files, async (route) => {
    if (state.network === 'none') return route.abort('internetdisconnected');
    if (state.network === 'stuck') return undefined;
    if (state.network === 'slow') await new Promise((next) => setTimeout(next, 5000));
    return route.continue().catch(() => {});
  });
  const t = (id_) => page.locator(id(id_));
  const shot = (n) => shots && page.screenshot({ path: path.join(shots, `${n}-${size}.png`) });
  try {
    await page.goto(base + list);
    ok(await shows(t('exercise-list'), 15000), `${name}: the app does not open`);
    await page.locator('input:visible').first().fill(names.get(slug));
    await t(`ex-pick-${slug}`).click();
    await run({ page, state, t, shot, square: t(`ex-status-${slug}`) });
  } catch (e) {
    ok(false, `${name}: ${e.message.slice(0, 300)}`);
  }
  await page.context().close();
}
/** Add exercise opens the workout at once and a set can be logged, whatever the download does. */
async function logSet(name, { page, t }) {
  const start = Date.now();
  await t('lets-go').click();
  ok(await shows(t('exercise-name'), 3000), `${name}: the workout does not open within 3 seconds`);
  await page.getByText('Set 1 done', { exact: true }).locator('visible=true').first().click({ timeout: 3000 });
  ok(await shows(page.getByText('Set 2 done', { exact: true }).locator('visible=true'), 3000), `${name}: the first set was not logged`);
  return Date.now() - start;
}
const player = (page, wanted, timeout) =>
  page.waitForFunction((w) => [...document.querySelectorAll('[data-testid="model-player"]')].at(-1)?.dataset.state === w, wanted, { timeout }).then(() => true, () => false);

const times = {};
await Promise.all([
  phone('selected only', 'ok', slugs[0], async ({ page, state, square, t, shot }) => {
    // Its status goes once it is saved, and it then opens with no connection.
    await page.waitForTimeout(3000);
    ok((await square.count()) === 0, 'selected only: the download does not finish without opening it');
    state.network = 'none';
    await t('lets-go').click();
    ok(await player(page, 'paused', 20000), 'selected only: it does not open with no connection');
    await shot('5-selected');
  }),
  phone('slow', 'slow', slugs[1], async (p) => {
    ok(/^\d+%$/.test(await p.square.innerText()), `slow: the square says ${await p.square.innerText()}`);
    await p.shot('6-slow-list');
    times.slow = await logSet('slow', p);
    ok(await player(p.page, 'downloading', 3000), 'slow: the 3D box does not show the download');
    await p.shot('7-slow-workout');
    ok(await player(p.page, 'paused', 30000), 'slow: the model never came');
    ok(await shows(p.page.locator(`${id('exercise-picture')} img`)), 'slow: no picture at the upper left');
  }),
  phone('stuck', 'stuck', slugs[2], async (p) => {
    times.stuck = await logSet('stuck', p);
    ok(await player(p.page, 'error', 40000), 'stuck: it is not given up');
    ok((await p.t('model-error-text').innerText()).includes('too slow'), 'stuck: it does not say why');
    await p.shot('8-stuck');
    p.state.network = 'ok';
    await p.t('model-retry').click();
    ok(await player(p.page, 'paused', 20000), 'stuck: Try again does not work');
  }),
  phone('none', 'none', slugs[3], async (p) => {
    ok(await shows(p.square.filter({ hasText: 'Not saved' })), `none: the square says ${await p.square.innerText()}`);
    await p.shot('9-none-list');
    times.none = await logSet('none', p);
    ok(await player(p.page, 'offline', 5000), 'none: the page does not say so');
    p.state.network = 'ok';
    await p.t('model-retry').click();
    ok(await player(p.page, 'paused', 20000), 'none: Try again does not work');
  }),
]);
await browser.close();
console.log(JSON.stringify({ size, checks, openAndLogMs: times, failed: fails.length }));
for (const fail of fails) console.log('FAIL', fail);
process.exit(fails.length ? 1 : 0);
