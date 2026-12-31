/**
 * The five sizes of the exercise list (GYM-448, issue 1198), in a real browser: choosing one in Workout settings, that it
 * is kept after a reload, and in every size picking, unpicking, Details, and starred exercises first, also in a search.
 *
 * Make a test build and serve it (from liftonrecord/), then run this:
 *     EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web && node node_modules/expo/bin/cli serve --port 8398
 *     GYM_BASE=http://localhost:8398 node scripts/check-list-sizes.mjs [phone|narrow|tablet|desktop] [--shots DIR]
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.env.GYM_BASE ?? 'http://localhost:8398';
const args = process.argv.slice(2);
const at = args.indexOf('--shots');
const shots = at >= 0 ? args.splice(at, 2)[1] : '';
if (shots) fs.mkdirSync(shots, { recursive: true });
const size = args.shift() ?? 'phone';
const [width, height] = { phone: [412, 860], narrow: [320, 640], tablet: [1024, 768], desktop: [1440, 900] }[size];
const across = { phone: 2, narrow: 2, tablet: 4, desktop: 5 }[size];
const id = (name) => `[data-testid="${name}"]:visible`;
const list = `${base}/pick-exercises?selected=Chest&step=exercises&noAds=1`;
const sizes = ['thin', 'small', 'medium', 'large', 'tiles'];

let checks = 0;
const fails = [];
const ok = (good, text) => {
  checks += 1;
  if (!good) fails.push(`${size} ${text}`);
};

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 });
const page = await context.newPage();
page.setDefaultTimeout(10000);
// No model can be downloaded here, so a thin row has a download status to show.
await page.route(/\.(glb|mask)(\?|$)/, (route) => route.abort());
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
const shot = async (name) => {
  if (!shots) return;
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(shots, `${name}-${size}.png`) });
};
const rows = page.locator('[data-testid^="ex-row-"]:visible');
const order = () => rows.evaluateAll((all) => all.map((row) => row.dataset.testid.slice(7)));

// Workout settings: Small is on from the start, a tap changes it at once, and it survives a reload.
await page.goto(`${base}/workout-settings?save=on`, { waitUntil: 'networkidle' });
const chosen = () => page.locator('[data-testid="list-size-chips"] [aria-checked="true"]').evaluateAll((all) => all.map((chip) => chip.dataset.testid));
ok((await chosen()).join() === 'list-size-small', `the first choice is ${await chosen()}`);
for (const key of sizes) {
  await page.click(id(`list-size-${key}`));
  ok((await chosen()).join() === `list-size-${key}`, `tapping ${key} chose ${await chosen()}`);
}
await page.locator(id('list-size-section')).scrollIntoViewIfNeeded();
await shot('settings');
await page.waitForTimeout(1500);
await page.goto(`${list}&save=on`, { waitUntil: 'networkidle' });
const first = await rows.first().boundingBox();
const second = await rows.nth(1).boundingBox();
ok(first.y === second.y, 'Tiles was not kept after a reload');

const heights = {};
for (const key of sizes) {
  await page.goto(`${list}&listSize=${key}`, { waitUntil: 'networkidle' });
  await rows.first().waitFor();
  const before = await order();
  const starred = await page.locator('[data-testid^="ex-star-"][aria-label^="Remove"]:visible').count();

  // Starring one far down brings it up among the starred ones; the rest keep their order.
  const target = before[11];
  await page.click(id(`ex-star-${target}`));
  await page.waitForTimeout(150);
  let now = await order();
  ok(now.indexOf(target) <= starred, `${key}: a new favorite is at ${now.indexOf(target)}, after ${starred} others`);
  ok((await page.locator(id(`ex-pick-${target}`)).getAttribute('aria-checked')) === 'false', `${key}: the star also picked it`);
  await page.evaluate(() => document.querySelectorAll('*').forEach((part) => (part.scrollTop = 0)));

  // Tap to pick and unpick.
  const pick = now[2];
  await page.click(id(`ex-pick-${pick}`), { position: { x: 60, y: key === 'tiles' ? 90 : 24 } });
  ok((await page.locator(id(`ex-pick-${pick}`)).getAttribute('aria-checked')) === 'true', `${key}: a tap did not pick`);
  if (key === 'thin') {
    const status = page.locator(id(`ex-status-${pick}`));
    ok(await status.waitFor({ timeout: 5000 }).then(() => true, () => false), 'thin: no download status on a picked row');
  }
  await shot(key);
  await page.click(id(`ex-pick-${pick}`), { position: { x: 60, y: key === 'tiles' ? 90 : 24 } });
  ok((await page.locator(id(`ex-pick-${pick}`)).getAttribute('aria-checked')) === 'false', `${key}: a second tap did not unpick`);

  // Layout: nothing runs out of its row, buttons are big enough, and no name is cut in the middle of a word.
  const layout = await rows.evaluateAll((all) =>
    all.map((row) => {
      const box = row.getBoundingClientRect();
      const slug = row.dataset.testid.slice(7);
      const part = (name) => row.querySelector(`[data-testid="${name}${slug}"]`)?.getBoundingClientRect();
      const words = [...row.querySelectorAll('[data-testid^="ex-pick-"] [dir]')];
      const picture = part('ex-picture-') ?? part('ex-no-picture-');
      return {
        slug,
        x: box.x,
        height: box.height,
        inside: box.left >= 0 && box.right <= innerWidth,
        targets: [part('ex-star-'), part('ex-details-')].every((b) => b.width >= 44 && b.height >= 44 && b.right <= box.right + 1 && b.bottom <= box.bottom + 1),
        cut: words.some((word) => word.scrollHeight > word.clientHeight + 2 || word.scrollWidth > word.clientWidth + 1),
        picture: picture?.width ?? 0,
      };
    })
  );
  heights[key] = layout;
  ok(layout.every((row) => row.inside), `${key}: a row runs off the screen`);
  ok(layout.every((row) => row.targets), `${key}: a star or Details is small or outside its row: ${layout.find((row) => !row.targets)?.slug}`);
  const cut = layout.filter((row) => row.cut).map((row) => row.slug);
  ok(cut.length === 0, `${key}: text is cut off in ${cut.length} rows, such as ${cut.slice(0, 3)}`);
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${key}: sideways scroll`);
  if (key === 'tiles') ok(new Set(layout.map((row) => Math.round(row.x))).size === across, `tiles: not ${across} across`);

  // Details opens over the list and closes back to it.
  await page.click(id(`ex-details-${now[1]}`));
  const details = page.locator('[data-testid="exercise-details"]:visible');
  ok(await details.waitFor({ timeout: 5000 }).then(() => true, () => false), `${key}: Details did not open`);
  await page.click(id('details-close'));
  ok(await details.waitFor({ state: 'hidden', timeout: 5000 }).then(() => true, () => false), `${key}: Details did not close`);

  // A search lists the starred match first.
  await page.locator(id('find-exercise')).fill('press');
  await page.waitForTimeout(400);
  now = await order();
  const late = now[14];
  await page.click(id(`ex-star-${late}`));
  await page.waitForTimeout(200);
  now = await order();
  const stars = await rows.evaluateAll((all) => all.map((row) => row.querySelector('[data-testid^="ex-star-"]').getAttribute('aria-label').startsWith('Remove')));
  ok(now.indexOf(late) < 14 && stars.lastIndexOf(true) === stars.filter(Boolean).length - 1, `${key}: a starred match is not first in the search`);
}
const side = (key) => heights[key][0].picture;
ok(side('thin') === 0 && side('small') === 64 && side('small') < side('medium') && side('medium') < side('large'), `the pictures do not grow: ${sizes.map(side)}`);
ok(heights.thin[0].height < heights.small[0].height, 'a thin row is not lower than a small one');
ok(errors.length === 0, `errors on the page: ${errors.slice(0, 3)}`);

await browser.close();
console.log(`${size}: ${checks - fails.length} of ${checks} passed. Pictures ${sizes.map((key) => `${key} ${Math.round(side(key))}`).join(', ')}; rows ${sizes.map((key) => `${key} ${Math.round(heights[key][0].height)}`).join(', ')}`);
for (const fail of fails) console.log('FAIL', fail);
process.exitCode = fails.length ? 1 : 0;
