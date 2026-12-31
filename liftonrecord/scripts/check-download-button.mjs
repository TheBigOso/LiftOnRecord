/**
 * The down-arrow button on the Workout page's 3D box (GYM-434), in a real browser: no Save for offline section, the
 * percent while downloading, gray and off once downloaded, orange again when the download fails, and a tap tries again.
 *
 * Serve a build as check-all-exercises.mjs says and the models slowly, so the percent can be seen (a model is about 50 KB):
 *     python3 scripts/storage-stand-in.py --port 8399 --chunk-ms 400 --chunk-kb 4
 * Then:
 *     GYM_BASE=http://localhost:8398 node scripts/check-download-button.mjs [phone|tablet|desktop] [--shots DIR]
 */
import path from 'node:path';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.env.GYM_BASE ?? 'http://localhost:8398';
const args = process.argv.slice(2);
const at = args.indexOf('--shots');
const shots = at >= 0 ? args.splice(at, 2)[1] : '';
const size = args.shift() ?? 'phone';
const [width, height] = { phone: [390, 844], tablet: [1024, 768], desktop: [1440, 900] }[size];
let checks = 0;
const fails = [];
const ok = (good, text) => {
  checks += 1;
  if (!good) fails.push(text);
};
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const files = /\/(models|library)\/.*\.(glb|mask)/;

/** Picks one exercise, taps Add exercise, and gives the button on the Workout page. */
async function start(blocked) {
  const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 })).newPage();
  page.on('pageerror', (e) => fails.push(`page error: ${e.message.slice(0, 200)}`));
  if (blocked) await page.route(files, (route) => route.abort('internetdisconnected'));
  await page.goto(`${base}/pick-exercises?selected=Chest&step=exercises&noAds=1`);
  const pick = page.locator('[data-testid="ex-pick-dumbbell-fly"]:visible');
  await pick.waitFor({ timeout: 20000 });
  await pick.click();
  await page.locator('[data-testid="lets-go"]:visible').click();
  const button = page.locator('[data-testid="download-button"]:visible');
  await button.waitFor({ timeout: 20000 });
  return { page, button };
}
const becomes = async (button, states, ms = 45000) => {
  for (let waited = 0; waited < ms; waited += 50) {
    const state = await button.getAttribute('data-state');
    if (states.includes(state)) return state;
    await new Promise((done) => setTimeout(done, 50));
  }
  return null;
};
const look = (button) => button.evaluate((el) => getComputedStyle(el).backgroundColor);
const shot = async (page, button, name) => {
  await button.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(500);
  if (shots) await page.screenshot({ path: path.join(shots, `${name}-${size}.png`) });
};
const orange = 'rgb(255, 122, 26)';

{
  const { page, button } = await start(false);
  ok(await becomes(button, ['downloading']), 'never showed downloading');
  ok(/^\d+%$/.test(await button.innerText()), `no percent: ${await button.innerText()}`);
  ok(await button.isDisabled(), 'can be tapped while downloading');
  await shot(page, button, 'downloading');
  ok(await becomes(button, ['saved']), 'never turned to downloaded');
  ok((await look(button)) !== orange, 'orange although downloaded');
  ok(await button.isDisabled(), 'can be tapped although downloaded');
  ok((await page.getByText('Save for offline').count()) === 0, 'Save for offline is still on the page');
  const box = await button.boundingBox();
  const player = await page.locator('[data-testid="model-player"]:visible').boundingBox();
  ok(box.width >= 44 && box.height >= 44, `button is ${box.width} by ${box.height}`);
  ok(box.x + box.width <= player.x + player.width && box.y >= player.y, 'the button is outside the 3D box');
  await page.waitForTimeout(1500);
  await shot(page, button, 'saved');
}
{
  const { page, button } = await start(true);
  ok(await becomes(button, ['failed']), `no failed state: ${await button.getAttribute('data-state')}`);
  ok((await look(button)) === orange, `not orange when it failed: ${await look(button)}`);
  await shot(page, button, 'failed');
  await page.unroute(files);
  await button.click();
  ok(await becomes(button, ['saved']), 'a tap did not download it');
  ok(await page.waitForFunction(() => [...document.querySelectorAll('[data-testid="model-player"]')].some((el) => ['paused', 'playing'].includes(el.dataset.state)), null, { timeout: 20000 }).then(() => true, () => false), 'the 3D model did not open after trying again');
}
await browser.close();
console.log(JSON.stringify({ size, checks, failed: fails.length }));
fails.forEach((text) => console.log('FAIL:', text));
process.exit(fails.length ? 1 : 0);
