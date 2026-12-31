/**
 * The two things a download shows (GYM-435), each on its own, in a real browser:
 *   percent   selecting an exercise shows how far its download is, on its picture in the list and on the Workout page: the
 *             number climbs, never falls and is never ahead of what the server has sent.
 *   retry     Try again after a download that failed at the start, and after one cut off halfway: while there is still no
 *             connection it says so again, once the connection is back it finishes, and two quick taps download once.
 *
 * This script is the server of the models too, on the address the build points at, so it knows what was really sent.
 * Make and serve a build as check-all-exercises.mjs says, but without storage-stand-in.py. Then:
 *     GYM_BASE=http://localhost:8398 node scripts/check-download-status.mjs [phone|tablet|desktop] [--shots DIR] [--models DIR] [--only percent|retry]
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
const only = option('--only', '');
const folder = path.resolve(option('--models', path.join(import.meta.dirname, '../../new-models')));
const size = args.shift() ?? 'phone';
const [width, height] = { phone: [390, 844], tablet: [1024, 768], desktop: [1440, 900] }[size];
// A big file (2 MB), so there is a percent to watch.
const slug = 'jump-rope-wheel-switch';
const list = `${base}/pick-exercises?selected=Cardio&step=exercises&noAds=1`;
const read = (name) => JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '../src/data', name), 'utf8'));
const [, modelBytes, , maskBytes] = read('exercise-models.json')[slug];
const name = read('exercise-index.json').find((row) => row[0] === slug)[1];
const total = modelBytes + maskBytes;

let checks = 0;
const fails = [];
const ok = (good, text) => {
  checks += 1;
  if (!good) fails.push(text);
};

// The server. up: false drops every connection. rate: bytes a second. cutAt: drops the connection after so many bytes.
const net = { up: true, rate: Infinity, cutAt: Infinity, sent: 0, asked: 0 };
const server = http.createServer(async (request, response) => {
  if (!net.up) return request.socket.destroy();
  const file = path.join(folder, new URL(request.url, 'http://x').pathname);
  if (!/\/(models|library)\/[a-z0-9-]+\.(glb|mask)$/.test(file) || !fs.existsSync(file)) return response.writeHead(404).end();
  if (file.endsWith('.glb')) net.asked += 1;
  const data = fs.readFileSync(file);
  response.writeHead(200, { 'access-control-allow-origin': '*', 'content-type': 'application/octet-stream', 'content-length': data.length });
  const piece = net.rate === Infinity ? data.length : Math.ceil(net.rate / 20);
  for (let at = 0; at < data.length && !response.destroyed; at += piece) {
    if (!net.up || net.sent >= net.cutAt) return request.socket.destroy();
    const part = data.subarray(at, at + piece);
    net.sent += part.length;
    response.write(part);
    if (net.rate !== Infinity) await new Promise((next) => setTimeout(next, 50));
  }
  response.end();
});
await new Promise((ready) => server.listen(Number(process.env.MODELS_PORT ?? 8399), ready));

const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const id = (key) => `[data-testid="${key}"]:visible`;

/** A fresh phone with nothing saved, on the list with the exercise searched for. */
async function phone(title, settings, run) {
  Object.assign(net, { up: true, rate: Infinity, cutAt: Infinity, sent: 0, asked: 0 }, settings);
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  page.on('pageerror', (e) => fails.push(`${title}: page error: ${e.message.slice(0, 200)}`));
  const t = (key) => page.locator(id(key)).first();
  const state = (wanted, timeout) =>
    page.waitForFunction((w) => [...document.querySelectorAll('[data-testid="model-player"]')].at(-1)?.dataset.state === w, wanted, { timeout }).then(() => true, () => false);
  const shot = (key) => shots && page.screenshot({ path: path.join(shots, `${key}-${size}.png`) });
  try {
    await page.goto(list);
    await page.locator('input:visible').first().fill(name);
    await t(`ex-pick-${slug}`).waitFor({ timeout: 15000 });
    await run({ page, t, state, shot, select: () => t(`ex-pick-${slug}`).click() });
  } catch (e) {
    ok(false, `${title}: ${e.message.slice(0, 300)}`);
  }
  await context.close();
}

/** Reads a percent until it is gone, with what the server had sent by then. */
async function watch(locator, shotAt) {
  const seen = [];
  for (let gone = 0; gone < 8; ) {
    const text = await locator.innerText({ timeout: 250 }).catch(() => '');
    const said = /(\d+)%/.exec(text);
    if (said) {
      seen.push({ said: Number(said[1]), sent: Math.floor((net.sent / total) * 100) });
      gone = 0;
      await shotAt?.(Number(said[1]));
    } else gone += 1;
    await new Promise((next) => setTimeout(next, 120));
  }
  return seen;
}
function judge(title, seen) {
  const numbers = seen.map((one) => one.said);
  const different = [...new Set(numbers)];
  ok(different.length >= 8, `${title}: only ${different.length} different numbers: ${different}`);
  ok(numbers.every((n, i) => i === 0 || n >= numbers[i - 1]), `${title}: it goes down: ${different}`);
  ok(seen.every((one) => one.said <= one.sent + 1), `${title}: ahead of what was sent: ${JSON.stringify(seen.find((one) => one.said > one.sent + 1))}`);
  ok((numbers.at(-1) ?? 0) >= 85, `${title}: the last number is ${numbers.at(-1)}`);
  return different;
}
/** One shot, the first time the percent is past the middle. */
const halfway = (shot, key) => {
  let done = false;
  return async (n) => {
    if (n < 45 || done) return;
    done = true;
    await shot(key);
  };
};

const report = {};
if (only !== 'retry') {
  await phone('percent in the list', { rate: 250000 }, async ({ page, t, shot, select }) => {
    const square = page.locator(id(`ex-status-${slug}`));
    ok((await square.count()) === 0, 'percent in the list: a status before it is selected');
    await select();
    report.list = judge('percent in the list', await watch(square, halfway(shot, 'percent-list')));
    ok((await square.count()) === 0, 'percent in the list: the status stays after the download');
    ok(await page.locator(`${id(`ex-picture-${slug}`)} img`).isVisible(), 'percent in the list: no picture');
    ok(net.asked === 1, `percent in the list: downloaded ${net.asked} times`);
  });
  await phone('percent on the page', { rate: 250000 }, async ({ t, state, shot, select }) => {
    await select();
    await t('lets-go').click();
    report.page = judge('percent on the page', await watch(t('model-download-progress'), halfway(shot, 'percent-page')));
    ok(await state('paused', 20000), 'percent on the page: the model does not come');
    ok(net.asked === 1, `percent on the page: downloaded ${net.asked} times`);
  });
}
if (only !== 'percent') {
  await phone('retry, no connection', { up: false }, async ({ page, t, state, shot, select }) => {
    await select();
    ok(await page.locator(id(`ex-status-${slug}`)).filter({ hasText: 'Not saved' }).waitFor({ timeout: 8000 }).then(() => true, () => false), 'retry, no connection: the picture does not say Not saved');
    await t('lets-go').click();
    ok(await state('offline', 8000), 'retry, no connection: the page does not say so');
    await t('model-retry').click();
    await page.waitForTimeout(1500);
    ok(await state('offline', 8000), 'retry, no connection: after Try again without a connection it does not say so again');
    ok(await t('model-retry').isVisible(), 'retry, no connection: Try again is gone after a second failure');
    await shot('retry-failed');
    Object.assign(net, { up: true, rate: 400000, sent: 0 });
    await t('model-retry').dblclick();
    report.retry = judge('retry, no connection', await watch(t('model-download-progress')));
    ok(await state('paused', 20000), 'retry, no connection: Try again does not finish');
    ok(net.asked === 1, `retry, no connection: two quick taps downloaded ${net.asked} times`);
    ok(await page.locator(`${id('exercise-picture')} img`).waitFor({ timeout: 8000 }).then(() => true, () => false), 'retry, no connection: no picture at the upper left');
    await shot('retry-worked');
    net.up = false;
    // Opened anew, the app starts at Home or the list: pick it again.
    await page.goto(list);
    await page.locator('input:visible').first().fill(name);
    await select();
    await t('lets-go').click();
    ok(await state('paused', 20000), 'retry, no connection: not kept, it does not open again offline');
  });
  await phone('retry, cut off halfway', { rate: 400000, cutAt: total * 0.5 }, async ({ t, state, select }) => {
    await select();
    await t('lets-go').click();
    ok((await state('offline', 20000)) || (await state('error', 100)), 'retry, cut off halfway: the page does not say so');
    report.cutMessage = (await t('model-error').innerText()).replace(/\s*\n+\s*/g, ' | ');
    Object.assign(net, { cutAt: Infinity, sent: 0 });
    await t('model-retry').click();
    judge('retry, cut off halfway', await watch(t('model-download-progress')));
    ok(await state('paused', 20000), 'retry, cut off halfway: Try again does not finish');
  });
}
await browser.close();
server.closeAllConnections();
server.close();
console.log(JSON.stringify({ size, checks, failed: fails.length, ...report }));
for (const fail of fails) console.log('FAIL', fail);
process.exit(fails.length ? 1 : 0);
