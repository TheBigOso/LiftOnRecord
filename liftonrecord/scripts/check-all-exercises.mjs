/**
 * Checks every exercise's place in the app in a real browser (GYM-417): search finds exercises by name and by other
 * names, Cardio and Stretching have lists, and 3D models download, play, are kept, and open again with no network.
 *
 * Serve the models and a test build that points at them (from liftonrecord/):
 *     python3 scripts/storage-stand-in.py --port 8399
 *     EXPO_PUBLIC_TEST_BUILD=1 EXPO_PUBLIC_MODELS_URL=http://localhost:8399 npx expo export -p web --clear
 *     node node_modules/expo/bin/cli serve --port 8398
 * Then:
 *     GYM_BASE=http://localhost:8398 node scripts/check-all-exercises.mjs [phone|tablet|desktop] [how many models] [--shots DIR] [ids...]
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
const many = Number(args.shift() ?? 20);
const [width, height] = { phone: [390, 844], tablet: [1024, 768], desktop: [1440, 900] }[size];
const read = (name) => JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '../src/data', name), 'utf8'));
const index = read('exercise-index.json');
const others = Object.entries(read('other-names.json'));
const steps = read('exercise-steps.json');
const models = read('exercise-models.json');
const fromLibrary = (slug) => models[slug][0] === 1 || String(models[slug][0]).startsWith('library/');
const names = new Map(index.map(([id, name]) => [id, name]));
/** `count` items spread evenly over a list. */
const spread = (list, count) => Array.from({ length: Math.min(count, list.length) }, (_, i) => list[Math.floor((i * list.length) / count)]);

let checks = 0;
const fails = [];
const ok = (good, text) => {
  checks += 1;
  if (!good) fails.push(text);
};
const ignored = ['THREE.Clock', 'GL Driver Message', 'GPU stall'];
const browser = await chromium.launch({ args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function open(url) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  page.problems = [];
  page.on('pageerror', (e) => page.problems.push(`page error: ${e.message.slice(0, 200)}`));
  page.on('console', (m) => m.type() === 'error' && !ignored.some((word) => m.text().includes(word)) && page.problems.push(m.text().slice(0, 200)));
  await page.goto(base + url, { waitUntil: 'load' });
  return page;
}
const id = (name) => `[data-testid="${name}"]:visible`;

async function search() {
  const page = await open('/search-exercises?noAds=1');
  const label = await page.locator(id('sa-label')).innerText();
  ok(/Search all 12,0\d\d exercises/.test(label), `label: ${label}`);
  const box = page.locator(id('sa-search'));
  const wanted = [
    ...spread(index, 25).map(([slug, name]) => [slug, name]),
    ...spread(others, 25).map(([slug, list]) => [slug, list[0]]),
  ];
  let slowest = 0;
  for (const [slug, text] of wanted) {
    await box.fill(text);
    const start = Date.now();
    const found = await page.locator(`[data-testid*="${slug}"]:visible`).first().waitFor({ timeout: 4000 }).then(() => true, () => false);
    slowest = Math.max(slowest, Date.now() - start);
    ok(found, `search "${text}" does not show ${slug}`);
  }
  if (shots) {
    await box.fill('double under');
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(shots, `search-${size}.png`) });
  }
  ok(page.problems.length === 0, `search: ${page.problems[0]}`);
  await page.context().close();
  return { searched: wanted.length, slowestMs: slowest };
}

async function groups() {
  for (const group of ['Cardio', 'Stretching']) {
    const page = await open(`/pick-exercises?selected=${group}&step=exercises&noAds=1`);
    await page.locator(id('exercise-list')).waitFor({ timeout: 10000 }).catch(() => {});
    const rows = await page.locator('[data-testid^="ex-row-"]:visible').count();
    ok(rows >= 40, `${group} lists ${rows} rows`);
    ok(!(await page.locator('body').innerText()).includes('coming soon'), `${group} still says coming soon`);
    if (shots) await page.screenshot({ path: path.join(shots, `${group}-${size}.png`) });
    ok(page.problems.length === 0, `${group}: ${page.problems[0]}`);
    await page.context().close();
  }
}

async function model(slug) {
  const page = await open(`/workout?exercises=${slug}&noAds=1`);
  const player = page.locator(id('model-player'));
  const state = () => player.getAttribute('data-state');
  const ready = () => page.waitForFunction(() => ['paused', 'error', 'offline'].includes([...document.querySelectorAll('[data-testid="model-player"]')].at(-1)?.dataset.state), null, { timeout: 60000 }).then(state, state);
  let now = await ready();
  ok(now === 'paused', `${slug}: ${now} ${await page.locator(id('model-error-text')).innerText({ timeout: 500 }).catch(() => '')}`);
  if (now === 'paused') {
    ok((await page.locator(id('exercise-name')).first().innerText()).trim().length > 0, `${slug}: no name`);
    await player.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    const still = await player.screenshot();
    if (shots) fs.writeFileSync(path.join(shots, `${slug}-${size}.png`), still);
    await page.locator(id('model-play')).click();
    await page.waitForTimeout(1200);
    ok(!still.equals(await player.screenshot()), `${slug}: Play does not move it`);
    const muscles = await page.locator(id('muscles-main')).innerText();
    // The library's exercises show their own, finer list.
    ok(!steps[slug]?.[0] || fromLibrary(slug) || muscles.includes(steps[slug][0]), `${slug}: muscles ${muscles}`);
    // Kept on the device: with the models' address blocked it opens again.
    await page.route(/\.(glb|mask)(\?|$)/, (route) => (/\/(models|library)\//.test(route.request().url()) ? route.abort() : route.continue()));
    await page.reload();
    now = await ready();
    ok(now === 'paused', `${slug}: ${now} when opened again with no network`);
  }
  ok(page.problems.length === 0, `${slug}: ${page.problems[0]}`);
  await page.context().close();
}

const slugs = args.length > 0 ? args : spread([...names.keys()], many);
const queue = [...slugs];
const [found] = await Promise.all([args.length > 0 ? null : search(), args.length > 0 ? null : groups(), ...[1, 2, 3].map(async () => { while (queue.length) { const slug = queue.shift(); await model(slug).catch((e) => ok(false, `${slug}: ${e.message.slice(0, 200)}`)); } })]);
await browser.close();
console.log(JSON.stringify({ size, checks, models: slugs.length, ...found, failed: fails.length }));
for (const fail of fails) console.log('FAIL', fail);
process.exit(fails.length ? 1 : 0);
