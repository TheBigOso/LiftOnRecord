/**
 * The built-in picture of every exercise (GYM-446), in a real browser: every row has one before anything is downloaded and
 * with the models out of reach, the Exercise page shows it when the 3D model can't come, and Clear leaves it. Also that Add
 * exercise downloads the picks at once (GYM-426) and that starred exercises come first in the search (GYM-427).
 *
 * Serve the models and a build as check-all-exercises.mjs says, then:
 *     GYM_BASE=http://localhost:8398 node scripts/check-pictures.mjs [phone|tablet|desktop] [--shots DIR] [ids...]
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
const slugs = args.length ? args : ['45-degree-dip', 'advanced-tuck-planche-push-up', 'air-push-up'];
const names = new Map(JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '../src/data/exercise-index.json'), 'utf8')).map(([id, name]) => [id, name]));
const id = (name) => `[data-testid="${name}"]:visible`;
let checks = 0;
const fails = [];
const ok = (good, text) => {
  checks += 1;
  if (!good) fails.push(text);
};

const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 })).newPage();
page.on('pageerror', (e) => fails.push(`page error: ${e.message.slice(0, 200)}`));
const list = '/pick-exercises?selected=Chest&step=exercises&noAds=1';
const find = async (slug) => {
  await page.locator(id('exercise-list')).waitFor({ timeout: 15000 });
  await page.locator('input:visible').first().fill(names.get(slug));
  await page.locator(id(`ex-row-${slug}`)).waitFor({ timeout: 5000 });
};
const shot = (name) => shots && page.screenshot({ path: path.join(shots, `${name}-${size}.png`) });

// No model can be downloaded: what shows comes from the app itself.
const models = /\/(models|library)\/.*\.(glb|mask)/;
await page.route(models, (route) => route.abort());
const shown = async (slug, when) => {
  const picture = page.locator(`${id(`ex-picture-${slug}`)} img`);
  ok(await picture.waitFor({ timeout: 8000 }).then(() => true, () => false), `${slug}: no picture ${when}`);
  ok(await picture.evaluate((img) => img.decode().then(() => img.naturalWidth === 256 && img.naturalHeight === 256)).catch(() => false), `${slug}: the picture does not open ${when}`);
};
await page.goto(base + list);
await page.locator(id('exercise-list')).waitFor({ timeout: 15000 });
await page.waitForTimeout(1500);
const rows = await page.locator('[data-testid^="ex-row-"]:visible').count();
const pictures = await page.locator('[data-testid^="ex-picture-"]:visible img').count();
ok(rows >= 20 && rows === pictures, `${rows} rows in the list, ${pictures} with a picture`);
await shot('1-list');
for (const slug of slugs) {
  await find(slug);
  ok((await page.locator(id(`ex-status-${slug}`)).count()) === 0, `${slug}: a download status before it is selected`);
  await shown(slug, 'before any download');
  if (shots) await page.locator(id(`ex-picture-${slug}`)).screenshot({ path: path.join(shots, `row-${slug}.png`) });
}
// The Exercise page with nothing saved and no connection: the exercise's own picture, and one at the upper left.
await page.locator(id(`ex-pick-${slugs.at(-1)}`)).click();
ok(await page.locator(id(`ex-status-${slugs.at(-1)}`)).getByText('Not saved').waitFor({ timeout: 8000 }).then(() => true, () => false), 'the picture does not say Not saved');
await shot('2-not-saved');
await page.locator(id('lets-go')).click();
for (const part of ['exercise-picture', 'model-error-picture']) {
  ok(await page.locator(`${id(part)} img`).first().waitFor({ timeout: 10000 }).then(() => true, () => false), `no ${part} on the Exercise page`);
}
await page.locator(id('model-error-picture')).first().scrollIntoViewIfNeeded();
await shot('3-exercise-page');
// Clear downloaded exercises does not touch the pictures.
await page.unroute(models);
await page.goto(base + list);
await find(slugs[0]);
await page.locator(id(`ex-details-${slugs[0]}`)).click();
await page.waitForFunction(() => [...document.querySelectorAll('[data-testid="model-player"]')].at(-1)?.dataset.state === 'paused', null, { timeout: 60000 });
await page.goto(`${base}/profile?noAds=1`);
const clear = page.locator(id('downloads-clear'));
await clear.waitFor({ timeout: 15000 });
await clear.click();
await page.locator(id('downloads-note')).waitFor({ timeout: 5000 });
ok((await page.locator(id('downloads-line')).innerText()).includes('none, 0 MB'), 'Clear leaves something');
await page.goto(base + list);
await find(slugs[0]);
await shown(slugs[0], 'after Clear');

// Add exercise (GYM-426): both picks download at once, and the first one's picture is beside its name.
const fetched = new Set();
page.on('request', (r) => /\.mask(\?|$)/.test(r.url()) && fetched.add(path.basename(r.url()).split('.')[0]));
await page.goto(base + list);
for (const slug of slugs.slice(0, 2)) {
  await find(slug);
  await page.locator(id(`ex-pick-${slug}`)).click();
}
await page.locator(id('lets-go')).click();
ok(await page.locator(`${id('exercise-picture')} img`).waitFor({ timeout: 60000 }).then(() => true, () => false), 'no picture at the upper left of the workout');
await page.waitForTimeout(1500);
ok(slugs.slice(0, 2).every((slug) => fetched.has(slug)), `Add exercise downloaded only ${[...fetched]}`);
await shot('4-workout');
// Starred first while searching (GYM-427): one from another muscle group, among today's chest exercises.
await page.goto(base + list);
await find('dumbbell-lying-femoral');
await page.locator(id('ex-star-dumbbell-lying-femoral')).click();
await page.locator('input:visible').first().fill('dumbbell lying');
await page.waitForTimeout(500);
const first = await page.locator('[data-testid^="ex-row-"]:visible').first().getAttribute('data-testid');
ok(first === 'ex-row-dumbbell-lying-femoral', `a starred exercise is not first in the search: ${first}`);
await browser.close();
console.log(JSON.stringify({ size, checks, exercises: slugs.length, failed: fails.length }));
for (const fail of fails) console.log('FAIL', fail);
process.exit(fails.length ? 1 : 0);
