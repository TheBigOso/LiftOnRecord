/**
 * The setting for automatic downloads (GYM-464) and the question before a download (GYM-465, GYM-479), in a real browser. This script is
 * the server of the models too, so it knows what was really downloaded. Make and serve a build as check-all-exercises.mjs
 * says, but without storage-stand-in.py. Then:
 *     GYM_BASE=http://localhost:8398 node scripts/check-auto-download.mjs [phone|tablet|desktop] [--shots DIR] [--models DIR]
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.env.GYM_BASE ?? 'http://localhost:8398';
const args = process.argv.slice(2);
const option = (name, otherwise) => {
  const at = args.indexOf(name);
  return at >= 0 ? args.splice(at, 2)[1] : otherwise;
};
const shots = option('--shots', '');
const folder = path.resolve(option('--models', path.join(import.meta.dirname, '../../new-models')));
const size = args.shift() ?? 'phone';
const [width, height] = { phone: [390, 844], tablet: [1024, 768], desktop: [1440, 900] }[size];
const [A, B, C] = ['barbell-bench-press', 'dumbbell-fly', 'push-up'];

let checks = 0;
const fails = [];
const ok = (good, text) => {
  checks += 1;
  if (!good) fails.push(text);
};

const net = { asked: [], rate: Infinity };
const server = http.createServer(async (request, response) => {
  const file = path.join(folder, new URL(request.url, 'http://x').pathname);
  if (!/\/(models|library)\/[a-z0-9-]+\.(glb|mask)$/.test(file) || !fs.existsSync(file)) return response.writeHead(404).end();
  if (file.endsWith('.glb')) net.asked.push(path.basename(file, '.glb'));
  const data = fs.readFileSync(file);
  response.writeHead(200, { 'access-control-allow-origin': '*', 'content-type': 'application/octet-stream', 'content-length': data.length });
  const piece = net.rate === Infinity ? data.length : Math.ceil(net.rate / 20);
  for (let at = 0; at < data.length && !response.destroyed; at += piece) {
    response.write(data.subarray(at, at + piece));
    if (net.rate !== Infinity) await new Promise((next) => setTimeout(next, 50));
  }
  response.end();
});
await new Promise((ready) => server.listen(Number(process.env.MODELS_PORT ?? 8399), ready));

const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

/** A fresh phone with nothing saved. `type` is what the browser says it is connected with. */
async function phone(title, type, run) {
  Object.assign(net, { asked: [], rate: Infinity });
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 });
  await context.addInitScript((kind) => {
    if (!kind) return;
    const connection = Object.assign(new EventTarget(), { type: kind, effectiveType: '4g', saveData: false });
    Object.defineProperty(navigator, 'connection', { value: connection, configurable: true });
    window.nowOn = (next) => {
      connection.type = next;
      connection.dispatchEvent(new Event('change'));
    };
  }, type);
  const page = await context.newPage();
  page.on('pageerror', (e) => fails.push(`${title}: page error: ${e.message.slice(0, 200)}`));
  const t = (key) => page.locator(`[data-testid="${key}"]:visible`).first();
  const has = (key, timeout = 6000) => t(key).waitFor({ timeout }).then(() => true, () => false);
  const player = (wanted, timeout = 15000) =>
    page.waitForFunction((w) => [...document.querySelectorAll('[data-testid="model-player"]')].filter((e) => e.offsetParent).at(-1)?.dataset.state === w, wanted, { timeout }).then(() => true, () => false);
  const is = async (wanted, text) => {
    for (let i = 0; i < 40 && net.asked.length < wanted.length; i++) await page.waitForTimeout(100);
    await page.waitForTimeout(700);
    ok(JSON.stringify([...net.asked].sort()) === JSON.stringify([...wanted].sort()), `${title}, ${text}: downloaded ${JSON.stringify(net.asked)}, not ${JSON.stringify(wanted)}`);
  };
  const list = (more = '') => page.goto(`${base}/pick-exercises?selected=Chest&step=exercises&noAds=1&save=on${more}`, { waitUntil: 'networkidle' });
  const pick = async (id) => {
    await page.locator('input:visible').first().fill(id.replaceAll('-', ' '));
    await t(`ex-pick-${id}`).click();
  };
  const shot = async (key) => {
    if (!shots) return;
    fs.mkdirSync(shots, { recursive: true });
    await page.screenshot({ path: path.join(shots, `${key}-${size}.png`) });
  };
  /** Nothing in the box sticks out of it or of the screen. */
  const fits = async (key) => {
    const bad = await t(key).evaluate((box) => {
      const outer = box.getBoundingClientRect();
      return [...box.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > outer.right + 1 || r.left < outer.left - 1 || r.bottom > outer.bottom + 1 || r.right > innerWidth || e.scrollWidth > e.clientWidth + 1); }).map((e) => e.textContent);
    });
    ok(bad.length === 0, `${title}: cut off in ${key}: ${bad}`);
  };
  try {
    await run({ page, t, has, player, is, list, pick, shot, fits });
  } catch (e) {
    ok(false, `${title}: ${e.message.slice(0, 300)}`);
  }
  await context.close();
}

await phone('keep this setting', '', async ({ page, t, has, player, is, list, pick, shot, fits }) => {
  await list('&downloads=ask');
  ok(!(await has('data-warning', 800)), 'keep this setting: it asks before anything is picked');
  await pick(A);
  ok(await has('data-warning'), 'keep this setting: it does not ask after the first pick');
  await fits('data-warning');
  await shot('question-list');
  await pick(B);
  ok(await t('data-warning').getByText('these 2').waitFor({ timeout: 4000 }).then(() => true, () => false), 'keep this setting: it does not ask about both');
  await is([], 'not answered');
  await t('lets-go').click();
  ok(await has('data-warning'), 'keep this setting: it is not on the Workout page');
  ok(await player('held'), 'keep this setting: the picture is not held');
  await t('set-done-1').click();
  await t('data-warning').scrollIntoViewIfNeeded();
  await shot('question-workout');
  await is([], 'after a set');
  await t('data-warning-ok').click();
  ok(await player('paused'), 'keep this setting: the model does not come');
  await is([A, B], 'answered');
  await page.waitForTimeout(800);
  await list();
  await pick(C);
  ok(!(await has('data-warning', 800)), 'keep this setting: it asks again after a restart');
  await is([A, B, C], 'after a restart');
});
await phone('ask every time', '', async ({ page, t, has, is, list, pick }) => {
  await list('&downloads=ask');
  await pick(A);
  await t('data-warning-ask').click();
  await is([A], 'the first');
  ok(!(await has('data-warning', 500)), 'ask every time: it stays after the answer');
  await pick(B);
  ok(await has('data-warning'), 'ask every time: it does not ask for the second');
  await t(`ex-pick-${B}`).click();
  ok(await t('data-warning').waitFor({ state: 'hidden', timeout: 3000 }).then(() => true, () => false), 'ask every time: it still asks about an exercise that is unpicked');
  await is([A], 'the second, unpicked');
  await page.goto(`${base}/profile?noAds=1&save=on`, { waitUntil: 'networkidle' });
  ok((await t('auto-download-ask').getAttribute('aria-checked')) === 'true', 'ask every time: Settings does not say so');
});
await phone('cancel', '', async ({ page, t, has, player, is, list, pick, shot, fits }) => {
  await list('&downloads=ask');
  await pick(A);
  await t('data-warning-cancel').click();
  ok(!(await has('data-warning', 800)), 'cancel: it stays after the answer');
  await pick(B);
  ok(await has('data-warning'), 'cancel: it does not ask for the next one');
  await t('data-warning-cancel').click();
  await t('lets-go').click();
  ok(await player('held'), 'cancel: not held');
  ok(!(await has('data-warning', 800)), 'cancel: it asks again on the Workout page');
  ok(!(await has('model-error', 300)) && !(await has('model-retry', 300)), 'cancel: it looks like an error');
  await t('set-done-1').click();
  await shot('cancel-workout');
  await is([], 'canceled');
  await t('download-button').click();
  ok(await player('paused'), 'cancel: the arrow does not bring the model');
  await is([A], 'the arrow');
  await page.waitForTimeout(800);
  // Kept after a restart, and the saved one plays.
  await page.goto(`${base}/workout?noAds=1&save=on&downloads=off`, { waitUntil: 'networkidle' });
  ok(await player('paused'), 'cancel: a saved exercise does not play');
  await page.goto(`${base}/profile?noAds=1&save=on`, { waitUntil: 'networkidle' });
  await t('auto-download-off').click();
  await page.waitForTimeout(900);
  await page.reload({ waitUntil: 'networkidle' });
  await t('auto-download').scrollIntoViewIfNeeded();
  ok((await t('auto-download-off').getAttribute('aria-checked')) === 'true', 'cancel: Settings does not say off after a restart');
  await fits('downloads');
  await shot('settings-off');
  await t('auto-download-on').click();
  await is([A, B], 'on: the missing one of today');
});
await phone('no connection', '', async ({ t, has, player, list, pick, page }) => {
  await list('&downloads=ask');
  await page.route(/\.(glb|mask)$/, (route) => route.abort('internetdisconnected'));
  await pick(A);
  await t('data-warning-ok').click();
  await t('lets-go').click();
  ok(await player('offline'), 'no connection: the page does not say so');
  await t('set-done-1').click();
  await t('finish-workout').click().catch(() => ok(false, 'no connection: no Finish workout'));
  ok(await page.waitForURL(/stats/, { timeout: 8000 }).then(() => true, () => has('stats-workout', 500)), `no connection: the workout does not finish: ${page.url()}`);
});
await phone('details while off', '', async ({ t, player, is, list, page }) => {
  await list('&downloads=off');
  await page.locator('input:visible').first().fill('barbell bench press');
  await t(`ex-details-${A}`).click();
  ok(await player('held'), 'details while off: not held');
  await is([], 'open');
  await t('download-button').click();
  ok(await player('paused'), 'details while off: the arrow does not bring the model');
});
await phone('turned off while waiting', '', async ({ page, t, is, list, pick }) => {
  await list();
  net.rate = 20000;
  for (const id of [A, B, C]) await pick(id);
  // Inside the app, so the downloads go on.
  await page.evaluate(() => { history.pushState(null, '', '/profile'); dispatchEvent(new PopStateEvent('popstate')); });
  await t('auto-download-off').click({ timeout: 8000 });
  net.rate = Infinity;
  await page.waitForTimeout(3000);
  await is([A], 'only the one under way');
});
await phone('Wi-Fi only', 'cellular', async ({ page, t, player, is, list, pick, shot }) => {
  await list('&downloads=wifi');
  await pick(A);
  await pick(B);
  await t('lets-go').click();
  ok(await player('held'), 'Wi-Fi only: not held on mobile data');
  ok(/Wi-Fi/.test(await t('model-held').innerText()), 'Wi-Fi only: it does not say it waits for Wi-Fi');
  await t('model-held').scrollIntoViewIfNeeded();
  await shot('wifi-workout');
  await is([], 'on mobile data');
  await page.evaluate(() => window.nowOn('wifi'));
  ok(await player('paused'), 'Wi-Fi only: the model does not come on Wi-Fi');
  await is([A, B], 'on Wi-Fi');
});
await browser.close();
server.closeAllConnections();
server.close();
console.log(JSON.stringify({ size, checks, failed: fails.length }));
for (const fail of fails) console.log('FAIL', fail);
process.exit(fails.length ? 1 : 0);
