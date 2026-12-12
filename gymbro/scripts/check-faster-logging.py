"""Checks faster logging on the Exercise page (GYM-916, #916) in a real browser, `times` times at each size.

Ryan approved on 2026-12-12: a tick box and plus and minus right on each set row, so an unchanged set is one tap;
each set opens at last time's weight and reps for that same set, with a "Last time" line.
- With last time known set by set (?lastSets=1: bench 135x10, 145x8, 155x6, 155x6), set 3 opens at 155 lb x 6, not
  set 1's 135 lb x 10, and each "Last time" line and suggested weight is that same set's.
- One tap on a set's tick checks it off at the numbers shown; the tick goes, the next set is up next.
- Plus and minus on the row change only that set's weight or reps; the editor stays closed.
- Without per-set history the sets start as before (every set at last time's heaviest set).
- Ticks and row buttons are at least 44 px, sit inside their row, and nothing scrolls sideways.
- Keep the screen awake during a workout (Ryan, 2026-12-12): the app asks for it only while a workout is in progress
  (checking the first set starts one), the switch in Workout settings is on at first and turns it off and on right
  away, and with it off the phone sleeps as normal. Read through the test build's window.__keepAwake().

Build a TEST build and serve it first (the App proof workflow does this and sets GYM_BASE):
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web && node node_modules/expo/bin/cli serve --port 8104
    GYM_BASE=http://localhost:8104 python3 scripts/check-faster-logging.py 10
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8104')
SIZES = {'narrow': (320, 700), 'phone': (390, 844), 'tablet': (1024, 768), 'desktop': (1440, 900)}
PER_SET = '/workout?exercises=barbell-bench-press&noAds=1&lastSets=1'
SUMMARY = '/workout?exercises=barbell-bench-press&noAds=1'
ROOT = '[data-testid="screen-5"]'
WANT = ['135 lb × 10', '145 lb × 8', '155 lb × 6', '155 lb × 6']
fails = []; checks = 0

def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)

READ = """() => {
  const root = document.querySelector('[data-testid="screen-5"]');
  const q = (t) => root.querySelector(`[data-testid="${t}"]`);
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return {l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height}; };
  const rows = [...root.querySelectorAll('[data-testid^="set-row-"]')].filter(e => /^set-row-\\d+$/.test(e.dataset.testid));
  return {
    summary: q('sets-summary')?.innerText ?? null,
    rows: rows.map((row, i) => {
      const n = i + 1;
      return {
        numbers: q(`set-numbers-${n}`)?.innerText ?? null,
        last: q(`set-last-${n}`)?.innerText ?? null,
        suggested: q(`set-suggested-weight-${n}`)?.innerText ?? null,
        upNext: !!q(`set-up-next-${n}`),
        checked: !!q(`set-checked-${n}`),
        editor: !!q(`set-editor-${n}`),
        row: box(row), tick: box(q(`set-tick-${n}`)),
        quick: ['weight-less', 'weight-more', 'reps-less', 'reps-more'].map(k => box(q(`set-quick-${k}-${n}`))),
      };
    }),
  };
}"""

async def load(pg, path):
    await pg.goto(BASE + path, wait_until='networkidle'); await pg.wait_for_timeout(700)
    return await pg.evaluate(READ)

async def click(pg, tid):
    e = await pg.query_selector(f'{ROOT} [data-testid="{tid}"]')
    if not e: raise RuntimeError(f'no {tid}')
    await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(250)

async def awake(pg):
    """Whether the app is asking for the screen to stay awake (test builds expose it)."""
    return await pg.evaluate('() => (typeof window.__keepAwake === "function" ? window.__keepAwake() : null)')

SWITCH = '[data-testid="screen-11"] [data-testid="keep-awake-switch"]'

async def switch(pg):
    return await pg.evaluate("""(sel) => { const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().height > 0); if (!e) return null;
      const r = e.getBoundingClientRect(); return {checked: e.getAttribute('aria-checked'), label: e.getAttribute('aria-label'), h: r.height, r: r.right, vw: window.innerWidth}; }""", SWITCH)

async def tap_switch(pg):
    for e in await pg.query_selector_all(SWITCH):
        if await e.is_visible():
            await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(250); return

def layout(tag, rows):
    for i, r in enumerate(rows, 1):
        if r['checked']: continue
        t = r['tick']
        ok(t is not None, f'{tag}: set {i} has no tick')
        if t:
            ok(t['w'] >= 43.5 and t['h'] >= 43.5, f'{tag}: set {i} tick is {t["w"]}x{t["h"]}, under 44 px')
            ok(t['l'] >= r['row']['l'] - 0.5 and t['r'] <= r['row']['r'] + 0.5, f'{tag}: set {i} tick outside its row')
        for k, b in zip(['weight-less', 'weight-more', 'reps-less', 'reps-more'], r['quick']):
            ok(b is not None, f'{tag}: set {i} has no {k} button on the row')
            if b:
                ok(b['w'] >= 43.5 and b['h'] >= 43.5, f'{tag}: set {i} {k} is {b["w"]}x{b["h"]}, under 44 px')
                ok(b['l'] >= r['row']['l'] - 0.5 and b['r'] <= r['row']['r'] + 0.5 and b['b'] <= r['row']['b'] + 0.5, f'{tag}: set {i} {k} outside its row')

async def one(pg, size, run):
    tag = f'{size} run {run}'
    # Each set opens at last time's same set; the Last time line and the suggestion are that set's.
    s = await load(pg, PER_SET)
    rows = s['rows']
    ok([r['numbers'] for r in rows] == WANT, f'{tag}: sets open at {[r["numbers"] for r in rows]}, wanted {WANT}')
    ok([r['last'] for r in rows] == [f'Last time: {w}' for w in WANT], f'{tag}: last time lines {[r["last"] for r in rows]}')
    ok([r['suggested'] for r in rows] == [w.split(' × ')[0] for w in WANT], f'{tag}: suggested weights {[r["suggested"] for r in rows]}')
    ok(len(rows) == 4 and rows[2]['numbers'] != rows[0]['numbers'], f'{tag}: set 3 opened like set 1')
    ok(rows and rows[0]['upNext'] and not any(r['checked'] for r in rows), f'{tag}: set 1 not up next, or a set already checked')
    layout(tag, rows)
    ok(await pg.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), f'{tag}: page scrolls sideways')

    # Keep the screen awake: not asked for before the workout starts; checking the first set starts it.
    ok(await awake(pg) is False, f'{tag}: the screen is kept awake before a workout started')

    # One tap on set 1's tick logs it at the numbers shown.
    await click(pg, 'set-tick-1')
    ok(await awake(pg) is True, f'{tag}: the screen is not kept awake after the first set was checked')
    s = await pg.evaluate(READ); rows = s['rows']
    ok(rows[0]['checked'] and rows[0]['tick'] is None, f'{tag}: set 1 not checked after one tap')
    ok(rows[0]['numbers'] == WANT[0], f'{tag}: set 1 logged at {rows[0]["numbers"]}, wanted {WANT[0]}')
    ok(not rows[0]['editor'], f'{tag}: the tick opened the editor')
    ok(rows[1]['upNext'] and not rows[1]['checked'], f'{tag}: set 2 not up next after set 1')
    ok((s['summary'] or '').startswith('1 of 4 sets done'), f'{tag}: summary {s["summary"]!r}')
    ok(all(q is None for q in rows[0]['quick']), f'{tag}: a checked set still shows plus and minus')

    # Plus and minus on set 2's row change only set 2, with no editor; then one tap logs the changed numbers.
    await click(pg, 'set-quick-weight-more-2')
    await click(pg, 'set-quick-reps-less-2')
    s = await pg.evaluate(READ); rows = s['rows']
    ok(rows[1]['numbers'] == '150 lb × 7', f'{tag}: set 2 after plus weight and minus reps is {rows[1]["numbers"]!r}')
    ok(not rows[1]['editor'], f'{tag}: plus or minus opened the editor')
    ok([r['numbers'] for r in rows[2:]] == WANT[2:], f'{tag}: other sets changed {[r["numbers"] for r in rows]}')
    ok(rows[1]['suggested'] == '145 lb' and rows[1]['last'] == 'Last time: 145 lb × 8', f'{tag}: suggestion or last time moved with the row')
    await click(pg, 'set-quick-weight-less-3')
    await click(pg, 'set-quick-reps-more-3')
    s = await pg.evaluate(READ); rows = s['rows']
    ok(rows[2]['numbers'] == '150 lb × 7', f'{tag}: set 3 after minus weight and plus reps is {rows[2]["numbers"]!r}')
    await click(pg, 'set-tick-2')
    s = await pg.evaluate(READ); rows = s['rows']
    ok(rows[1]['checked'] and rows[1]['numbers'] == '150 lb × 7', f'{tag}: set 2 not logged at 150 lb × 7')
    ok((s['summary'] or '').startswith('2 of 4 sets done'), f'{tag}: summary after two ticks {s["summary"]!r}')

    # Tapping the set itself still opens its editor.
    await click(pg, 'set-4')
    s = await pg.evaluate(READ)
    ok(s['rows'][3]['editor'] and all(q is None for q in s['rows'][3]['quick']), f'{tag}: set 4 editor not open, or row buttons still shown with it')

    # Without per-set history, sets start as before: every set at last time's heaviest set.
    s = await load(pg, SUMMARY)
    nums = [r['numbers'] for r in s['rows']]
    ok(len(nums) == 4 and len(set(nums)) == 1, f'{tag}: summary history sets {nums}')
    ok(all(r['last'] == f'Last time: {nums[0]}' for r in s['rows']), f'{tag}: summary history last time lines {[r["last"] for r in s["rows"]]}')
    layout(tag + ' summary history', s['rows'])

    # Keep the screen awake during a workout: the switch in Workout settings, on at first, changes right away.
    await pg.goto(BASE + '/workout-settings', wait_until='networkidle'); await pg.wait_for_timeout(600)
    sw = await switch(pg)
    ok(sw is not None and sw['checked'] == 'true', f'{tag}: keep awake switch is not on at first: {sw}')
    ok(sw is not None and sw['h'] >= 43.5 and sw['r'] <= sw['vw'] + 0.5, f'{tag}: keep awake switch is under 44 px or off the screen: {sw}')
    ok(sw is not None and 'awake' in (sw['label'] or '').lower(), f'{tag}: keep awake switch has no name: {sw}')
    ok(await awake(pg) is False, f'{tag}: the screen is kept awake with no workout in progress')
    await pg.goto(BASE + '/workout-settings?workout=1', wait_until='networkidle'); await pg.wait_for_timeout(600)
    ok(await awake(pg) is True, f'{tag}: the screen is not kept awake during a workout')
    await tap_switch(pg)
    sw = await switch(pg)
    ok(sw is not None and sw['checked'] == 'false' and await awake(pg) is False, f'{tag}: switch off did not let the screen sleep: {sw}')
    await tap_switch(pg)
    sw = await switch(pg)
    ok(sw is not None and sw['checked'] == 'true' and await awake(pg) is True, f'{tag}: switch back on did not keep the screen awake: {sw}')
    ok(await pg.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), f'{tag}: Workout settings scrolls sideways')
    # Off stays off on the Exercise page of a workout in progress.
    await pg.goto(BASE + '/workout?exercises=barbell-bench-press&noAds=1&workout=1&keepAwake=0', wait_until='networkidle'); await pg.wait_for_timeout(600)
    ok(await awake(pg) is False, f'{tag}: the screen is kept awake with the setting off')
    await pg.goto(BASE + '/workout?exercises=barbell-bench-press&noAds=1&workout=1', wait_until='networkidle'); await pg.wait_for_timeout(600)
    ok(await awake(pg) is True, f'{tag}: the screen is not kept awake on the Exercise page during a workout')

async def main():
    times = int(sys.argv[1]) if len(sys.argv) > 1 else 10
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox'])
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
    print(json.dumps({'checks': checks, 'runs': times, 'failed': len(fails)}))
    for f in fails[:40]:
        print('FAIL:', f)
    sys.exit(1 if fails else 0)

asyncio.run(main())
