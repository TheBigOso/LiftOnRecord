// GYM-28.1: proof pictures for a change. Reads a shots.json, opens each screen of the served web build at
// phone (390), tablet (1024) and desktop (1440) sizes, runs the listed steps and saves a screenshot, and
// a short video when "record" is true. Run by .github/workflows/app-proof.yml; also runs locally with a browser.
//   node liftonrecord/scripts/proof/shots.mjs <shots.json> <out dir> <prefix: before|after> [base url]
// shots.json: { "shots": [ { "name": "home", "path": "/", "steps": [ {"click": "testid"}, {"fill": ["testid", "text"]},
//   {"press": "Enter"}, {"wait": 500}, {"scroll": "testid"}, {"waitFor": "testid"}, {"goto": "/stats"} ],
//   "sizes": ["phone", "tablet", "desktop"], "fullPage": false, "record": false } ], "checks": ["python3 scripts/check-home.py phone 1"] }
// Playwright comes from the repo root (installed by the App proof workflow), not from liftonrecord/.
// eslint-disable-next-line import/no-unresolved
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const [specFile, outDir, prefix = 'after', base = 'http://localhost:8082'] = process.argv.slice(2);
if (!specFile || !outDir) { console.error('usage: shots.mjs <shots.json> <out dir> [before|after] [base url]'); process.exit(2); }
const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
// tablet820 is the 820x1180 tablet the away-run rules and the newer check scripts use; "tablet" stays 1024x768
// so older shots.json files keep their sizes. A shots.json can list either or both.
const SIZES = { phone: [390, 844], tablet: [1024, 768], tablet820: [820, 1180], desktop: [1440, 900] };
fs.mkdirSync(outDir, { recursive: true });

const sel = (tid) => `[data-testid="${tid}"] >> visible=true`;
async function step(page, s) {
  if (s.goto) await page.goto(base + s.goto, { waitUntil: 'networkidle' });
  if (s.click) await page.locator(sel(s.click)).first().click();
  if (s.clickText) await page.getByText(s.clickText, { exact: false }).first().click();
  if (s.fill) await page.locator(sel(s.fill[0])).first().fill(s.fill[1]);
  if (s.press) await page.keyboard.press(s.press);
  if (s.scroll) await page.locator(sel(s.scroll)).first().scrollIntoViewIfNeeded();
  if (s.waitFor) await page.locator(sel(s.waitFor)).first().waitFor({ timeout: 8000 });
  if (s.drag) { const b = await page.locator(sel(s.drag[0])).first().boundingBox(); if (b) { const x = b.x + b.width / 2, y = b.y + b.height / 2; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + (s.drag[1] || 120), y, { steps: 12 }); await page.mouse.up(); } }
  await page.waitForTimeout(s.wait ?? 350);
}

// PW_CHANNEL=chrome uses the browser already on the machine, for a sandbox with no downloaded Playwright browser.
const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL, args: ['--no-sandbox'] } : {});
let failed = 0;
for (const shot of spec.shots || []) {
  for (const size of shot.sizes || Object.keys(SIZES)) {
    const [width, height] = SIZES[size];
    const videoDir = path.join(outDir, '.video');
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1,
      ...(shot.record && prefix === 'after' ? { recordVideo: { dir: videoDir, size: { width, height } } } : {}) });
    const page = await context.newPage();
    const file = path.join(outDir, `${prefix}-${shot.name}-${size}.png`);
    try {
      await page.goto(base + (shot.path || '/'), { waitUntil: 'networkidle' });
      await page.waitForTimeout(shot.settle ?? 900);
      for (const s of shot.steps || []) await step(page, s);
      await page.screenshot({ path: file, fullPage: !!shot.fullPage });
      console.log('saved', file);
    } catch (e) {
      failed++; console.error(`FAILED ${prefix} ${shot.name} ${size}: ${e.message.split('\n')[0]}`);
      await page.screenshot({ path: file, fullPage: !!shot.fullPage }).catch(() => {});
    }
    const video = page.video();
    await context.close();
    if (video) { const v = await video.path(); fs.renameSync(v, path.join(outDir, `${prefix}-${shot.name}-${size}.webm`)); }
  }
}
await browser.close();
fs.rmSync(path.join(outDir, '.video'), { recursive: true, force: true });
if (failed && prefix === 'after') { console.error(`${failed} shot(s) failed`); process.exit(1); }
