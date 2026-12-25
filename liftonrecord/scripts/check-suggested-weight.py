"""Checks the suggested weight on each set (GYM-282, #972, fixes GYM-282.1) in a real browser, `times` times at each size.

Ryan, 2026-12-11: "Can we put like a suggested weight and a suggested reps. We have reps of 10, but let's do weight."
Each set shows "Suggested" with a weight beside the reps, adjusted by the goal and the style in Workout settings:
the style gives each set its own reps (a pyramid 10, 8, 6, 4, 2), and the weight is worked out from the person's own
last time for those reps and the goal's effort, so every set of a pyramid gets its own weight. With no last time the
weight is the words "No weight yet", never a made-up number and never a long dash (house rule). Changing a set's own
weight leaves the suggestion as it was.

Build a TEST build and serve it first (the App proof workflow does this and sets GYM_BASE):
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web && node node_modules/expo/bin/cli serve --port 8104
    GYM_BASE=http://localhost:8104 python3 scripts/check-suggested-weight.py 10
Sizes can be given as GYM_SIZES=390x844,820x1180,1440x900 (the default is 320, 390, 1024 and 1440 px wide).
"""
import asyncio, json, os, re, sys
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8104')
DEFAULT_SIZES = {'narrow': (320, 700), 'phone': (390, 844), 'tablet': (1024, 768), 'desktop': (1440, 900)}


def sizes_from_env():
    text = os.environ.get('GYM_SIZES', '').strip()
    if not text:
        return DEFAULT_SIZES
    out = {}
    for part in text.split(','):
        w, h = part.strip().lower().split('x')
        out[f'{w}x{h}'] = (int(w), int(h))
    return out


SIZES = sizes_from_env()
# Barbell bench press has a last time in the test history; close-grip dumbbell press has none.
WITH = '/workout?exercises=barbell-bench-press&noAds=1'
WITHOUT = '/workout?exercises=close-grip-dumbbell-press&noAds=1'
NO_HISTORY = '/workout?exercises=barbell-bench-press&noAds=1&history=0'
# A bodyweight exercise: the suggestion reads "Bodyweight" and must keep its reps on the same line (GYM-282.1).
BODYWEIGHT = '/workout?exercises=push-up&noAds=1'
ROOT = '[data-testid="screen-5"]'
LONG_DASHES = '–—'
fails = []; checks = 0

def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)

READ = """() => {
  const root = document.querySelector('[data-testid="screen-5"]');
  const rows = [...root.querySelectorAll('[data-testid^="set-row-"]')].filter(e => /^set-row-\\d+$/.test(e.dataset.testid));
  return rows.map((row, i) => {
    const n = i + 1;
    const q = (t) => root.querySelector(`[data-testid="${t}-${n}"]`);
    const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return {l: r.left, r: r.right, t: r.top, w: r.width}; };
    const rb = box(row);
    return {
      weight: q('set-suggested-weight')?.innerText ?? null, reps: q('set-suggested-reps')?.innerText ?? null,
      numbers: q('set-numbers')?.innerText ?? null, last: row.innerText.match(/Last time: ([^\\n]+)/)?.[1] ?? null,
      notBefore: row.innerText.includes('Not done before'), sameAsLast: row.innerText.includes('Same as last time'),
      text: row.innerText,
      wb: box(q('set-suggested-weight')), rb: box(q('set-suggested-reps')), row: rb,
    };
  });
}"""

async def read(pg):
    """Every set, each read while it is open: a closed set is one line without its suggestion (GYM-343)."""
    out = []
    for n in range(1, len(await pg.evaluate(READ)) + 1):
        e = await pg.query_selector(f'{ROOT} [data-testid="set-{n}"]')
        if await e.get_attribute('aria-expanded') != 'true':
            await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(150)
        out.append((await pg.evaluate(READ))[n - 1])
    e = await pg.query_selector(f'{ROOT} [data-testid="set-1"]')
    if e and await e.get_attribute('aria-expanded') != 'true': await e.click(); await pg.wait_for_timeout(150)
    return out

async def load(pg, path):
    await pg.goto(BASE + path, wait_until='networkidle'); await pg.wait_for_timeout(700)
    return await read(pg)

async def shown(pg, tid, wait=2500):
    waited = 0
    while True:
        for e in await pg.query_selector_all(f'[data-testid="{tid}"]'):
            if await e.is_visible(): return True
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120

async def click(pg, tid):
    if not await shown(pg, tid): return False
    # Screens stay mounted underneath each other, so the one on top is the last in the page.
    for e in reversed(await pg.query_selector_all(f'[data-testid="{tid}"]')):
        if await e.is_visible():
            await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(350); return True
    return False

def layout(tag, rows):
    for i, r in enumerate(rows, 1):
        if not (r['wb'] and r['rb']): ok(False, f'{tag}: set {i} has no suggested weight or reps'); continue
        # The weight and the reps stay on one line: same top, weight first (GYM-282.1, problem 3 at 320 px).
        ok(abs(r['wb']['t'] - r['rb']['t']) < 3 and r['wb']['r'] <= r['rb']['l'], f'{tag}: set {i} weight not beside reps {r["wb"]} {r["rb"]}')
        ok(r['wb']['l'] >= r['row']['l'] - 0.5 and r['rb']['r'] <= r['row']['r'] + 0.5, f'{tag}: set {i} suggestion cut off')

def no_long_dash(tag, rows):
    for i, r in enumerate(rows, 1):
        ok(not any(d in (r['text'] or '') for d in LONG_DASHES), f'{tag}: set {i} has a long dash in {r["text"]!r}')

def reps_numbers(rows):
    return [re.sub(r' reps?$', '', r['reps'] or '') for r in rows]

def weight_numbers(tag, rows):
    out = []
    for i, r in enumerate(rows, 1):
        text = r['weight'] or ''
        m = re.match(r'^([\d,]+(?:\.\d)?) (lb|kg)$', text)
        ok(bool(m), f'{tag}: set {i} suggested weight {text!r} is not a weight')
        out.append(float(m.group(1).replace(',', '')) if m else None)
    return out

async def settings(pg, goal, style):
    """The gear on Sets and reps, Workout settings, pick a goal and a style, Save (back to Workout)."""
    if not await click(pg, 'sets-gear'): return 'no gear'
    if not await click(pg, 'open-workout-settings'): return 'no Workout settings link'
    if not await shown(pg, 'screen-11'): return 'Workout settings did not open'
    if not await click(pg, f'goal-{goal}'): return f'no goal {goal}'
    if not await click(pg, f'style-{style}'): return f'no style {style}'
    if not await click(pg, 'settings-save'): return 'no Save'
    waited = 0
    while await pg.evaluate('location.pathname') != '/workout':
        if waited >= 3000: return f'Save landed on {await pg.evaluate("location.pathname")}'
        await pg.wait_for_timeout(120); waited += 120
    await pg.wait_for_timeout(500)
    return ''

async def one(pg, size, run):
    tag = f'{size} run {run}'
    # With history: a suggestion on every set, the reps of the saved style (Straight sets at the start) and a
    # weight worked out from last time, not a copy of it.
    rows = await load(pg, WITH)
    ok(len(rows) > 0, f'{tag}: no sets'); layout(tag + ' with history', rows); no_long_dash(tag + ' with history', rows)
    straight = weight_numbers(tag + ' with history', rows)
    ok(reps_numbers(rows) == ['10'] * len(rows), f'{tag}: straight sets reps {reps_numbers(rows)}')
    for i, r in enumerate(rows, 1):
        ok(r['weight'] != 'No weight yet', f'{tag}: set {i} has no weight with history')
        ok((straight[i - 1] or 0) % 5 == 0, f'{tag}: set {i} weight {straight[i - 1]} is not on 5 lb plates')
        # The screen says each thing once: an untouched row says "Same as last time" instead of repeating its numbers.
        ok(r['sameAsLast'] and r['last'] is None, f'{tag}: set {i} repeats last time {r["text"]!r}')
        row_weight = (r['numbers'] or '').split(' × ')[0]
        ok(r['weight'] != row_weight, f'{tag}: set {i} suggestion {r["weight"]!r} only repeats the row {row_weight!r}')
    # Changing the weight leaves the suggestion as it was, and then the row says what last time was.
    before = rows[0]['weight']
    e = await pg.query_selector(f'{ROOT} [data-testid="set-1"]'); await e.scroll_into_view_if_needed()
    ok(await e.get_attribute('aria-expanded') == 'true', f'{tag}: set 1 is not open')
    more = await pg.query_selector(f'{ROOT} [data-testid="set-weight-more-1"]'); await more.click(); await pg.wait_for_timeout(250)
    after = await read(pg)
    ok(after[0]['weight'] == before and after[0]['numbers'] != rows[0]['numbers'], f'{tag}: suggestion moved with the typed weight ({before!r} -> {after[0]["weight"]!r})')
    ok(after[0]['last'] is not None and not after[0]['sameAsLast'], f'{tag}: a changed row does not show last time {after[0]["text"]!r}')

    # Changing the style updates the suggestion: a pyramid gives each set its own reps and its own weight.
    rows = await load(pg, WITH)
    problem = await settings(pg, 'muscle-size', 'pyramid')
    ok(problem == '', f'{tag} pyramid: {problem}')
    pyramid = await read(pg)
    ok(len(pyramid) == len(rows), f'{tag} pyramid: {len(pyramid)} sets, wanted {len(rows)}')
    layout(f'{tag} pyramid', pyramid)
    want = ['10', '8', '6', '4', '2'][:len(pyramid)]
    ok(reps_numbers(pyramid) == want, f'{tag} pyramid: reps {reps_numbers(pyramid)}, wanted {want}')
    heavy = weight_numbers(f'{tag} pyramid', pyramid)
    ok(len(set(heavy)) == len(heavy), f'{tag} pyramid: one weight on every set {heavy}')
    ok(all(heavy[i] > heavy[i - 1] for i in range(1, len(heavy))), f'{tag} pyramid: weights do not rise as the reps fall {heavy}')
    ok(heavy != straight, f'{tag} pyramid: the suggestion did not change with the style {heavy}')

    # Changing the goal alone updates the suggested weight and leaves the reps as the style set them.
    problem = await settings(pg, 'endurance', 'pyramid')
    ok(problem == '', f'{tag} endurance: {problem}')
    light = await read(pg)
    layout(f'{tag} endurance', light)
    ok(reps_numbers(light) == want, f'{tag} endurance: reps {reps_numbers(light)}, wanted {want}')
    lighter = weight_numbers(f'{tag} endurance', light)
    ok(all(a is not None and b is not None and a < b for a, b in zip(lighter, heavy)), f'{tag} endurance: weights {lighter} not under {heavy}')
    problem = await settings(pg, 'one-rep-max', 'pyramid')
    ok(problem == '', f'{tag} one-rep max: {problem}')
    top = weight_numbers(f'{tag} one-rep max', await read(pg))
    ok(all(a is not None and b is not None and a > b for a, b in zip(top, heavy)), f'{tag} one-rep max: weights {top} not over {heavy}')

    # A bodyweight exercise: "Bodyweight" and its reps stay on one line, at 320 px too (GYM-282.1, problem 3).
    rows = await load(pg, BODYWEIGHT)
    ok(len(rows) > 0, f'{tag} bodyweight: no sets'); layout(f'{tag} bodyweight', rows); no_long_dash(f'{tag} bodyweight', rows)
    for i, r in enumerate(rows, 1):
        ok(r['weight'] == 'Bodyweight', f'{tag} bodyweight: set {i} suggested weight {r["weight"]!r}')
        ok(r['reps'] is not None and re.match(r'^\d[\d,.]* reps?$', r['reps']), f'{tag} bodyweight: set {i} reps {r["reps"]!r}')

    # No history: words, never a number and never a long dash.
    for path, what in ((WITHOUT, 'never done'), (NO_HISTORY, 'history cleared')):
        rows = await load(pg, path)
        ok(len(rows) > 0, f'{tag} {what}: no sets'); layout(f'{tag} {what}', rows); no_long_dash(f'{tag} {what}', rows)
        for i, r in enumerate(rows, 1):
            ok(r['weight'] == 'No weight yet', f'{tag} {what}: set {i} suggested weight {r["weight"]!r}, wanted "No weight yet"')
            ok(r['reps'] is not None and re.match(r'^\d[\d,.]* reps?$', r['reps']), f'{tag} {what}: set {i} reps {r["reps"]!r}')
            ok(r['notBefore'], f'{tag} {what}: set {i} lacks "Not done before"')
    ok(await pg.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), f'{tag}: page scrolls sideways')

async def main():
    times = int(sys.argv[1]) if len(sys.argv) > 1 else 10
    async with async_playwright() as p:
        # Playwright's own Chromium where it is installed, else the Chrome on the machine (as the App proof box has).
        try:
            b = await p.chromium.launch(args=['--no-sandbox'])
        except Exception:  # noqa: BLE001
            b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        for size, (w, h) in SIZES.items():
            ctx = await b.new_context(viewport={'width': w, 'height': h})
            pg = await ctx.new_page()
            for run in range(1, times + 1):
                try:
                    await one(pg, size, run)
                except Exception as err:  # noqa: BLE001
                    ok(False, f'{size} run {run}: {err}')
            await ctx.close()
        await b.close()
    print(json.dumps({'checks': checks, 'runs': times, 'sizes': list(SIZES), 'failed': len(fails)}))
    for f in fails[:40]:
        print('FAIL:', f)
    sys.exit(1 if fails else 0)

asyncio.run(main())
