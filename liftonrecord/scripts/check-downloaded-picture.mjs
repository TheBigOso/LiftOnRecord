/**
 * The picture of a downloaded exercise (GYM-420) and the Icon square before it (GYM-425), in a real browser: search an
 * exercise with no picture, open Details, let its 3D model download, press back, and the row shows its picture; it stays
 * after a reload with the models' address blocked, and Clear on Profile removes it.
 *
 * Serve the models and a build as check-all-exercises.mjs says, then:
 *     GYM_BASE=http://localhost:8398 node scripts/check-downloaded-picture.mjs [phone|tablet|desktop] [--shots DIR] [ids...]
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

await page.goto(base + list);
for (const slug of slugs) {
  await find(slug);
  ok((await page.locator(id(`ex-no-picture-${slug}`)).innerText().catch(() => '')) === 'Icon', `${slug}: no Icon square before the download`);
  if (slug === slugs[0]) await shot('1-before');
  await page.locator(id(`ex-details-${slug}`)).click();
  await page.waitForFunction(() => ['paused', 'error', 'offline'].includes([...document.querySelectorAll('[data-testid="model-player"]')].at(-1)?.dataset.state), null, { timeout: 60000 });
  if (slug === slugs[0]) await page.waitForTimeout(500).then(() => shot('2-details'));
  await page.locator(id('details-close')).click();
  const picture = page.locator(`${id(`ex-picture-${slug}`)} img`);
  ok(await picture.waitFor({ timeout: 8000 }).then(() => true, () => false), `${slug}: no picture after the download`);
  ok(await picture.evaluate((img) => img.decode().then(() => img.naturalWidth === 192)).catch(() => false), `${slug}: the picture does not open`);
  if (slug === slugs[0]) await page.waitForTimeout(400).then(() => shot('3-after'));
  if (shots) await page.locator(id(`ex-picture-${slug}`)).screenshot({ path: path.join(shots, `row-${slug}.png`) });
}
// Kept on the device: with the models' address blocked and the page loaded anew.
await page.route(/\/(models|library)\/.*\.(glb|mask)/, (route) => route.abort());
await page.goto(base + list);
for (const slug of slugs) {
  await find(slug);
  ok(await page.locator(`${id(`ex-picture-${slug}`)} img`).waitFor({ timeout: 5000 }).then(() => true, () => false), `${slug}: the picture is gone after a reload`);
}
await page.goto(`${base}/profile?noAds=1`);
const clear = page.locator(id('downloads-clear'));
await clear.waitFor({ timeout: 15000 });
await clear.click();
await page.locator(id('downloads-note')).waitFor({ timeout: 5000 });
ok((await page.locator(id('downloads-line')).innerText()).includes('none, 0 MB'), 'Clear leaves something');
await page.goto(base + list);
await find(slugs[0]);
ok(await page.locator(id(`ex-no-picture-${slugs[0]}`)).isVisible(), 'the picture is still there after Clear');

// Add exercise (GYM-426): both picks download at once, and the first one's picture is beside its name.
await page.unroute(/\/(models|library)\/.*\.(glb|mask)/);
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
