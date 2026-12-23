"""Checks the Exercise page opened from a workout (GYM-283, #973; GYM-281, #971) in a real browser, `times` times at
each size. GYM-281: "Today: Chest and Back" and Back to muscle groups sit at the very top.

Order, top to bottom (Ryan, 2026-12-11): sets and reps, Picked for today, the 3D model, How to, Why it works,
Your stats. On a tablet or computer the page has two columns that read left then right. The page opens with
sets and reps in view. A set's weight and reps sit side by side (also at 320 px wide), with nothing cut off.
Sets are orange; weight and reps are white.

Build a TEST build and serve it first (the App proof workflow does this and sets GYM_BASE):
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web && node node_modules/expo/bin/cli serve --port 8104
    GYM_BASE=http://localhost:8104 python3 scripts/check-exercise-order.py 10 [size]
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8104')
SIZES = {'narrow': (320, 700), 'phone': (390, 844), 'tablet': (1024, 768), 'desktop': (1440, 900), 'tablet820': (820, 1180)}
# tablet820: the away-brief tablet size (820x1180); 'tablet' keeps the script's own 1024x768.
PATH = '/workout?exercises=barbell-bench-press,close-grip-dumbbell-press,dumbbell-floor-fly,dumbbell-pendlay-row&noAds=1'
NINE = '/workout?selected=Chest,Back,Shoulders,Arms,Legs,Glutes,Core,Cardio,Stretching&exercises=barbell-bench-press&noAds=1'
ROOT = '[data-testid="screen-5"]'
ORANGE = 'rgb(255, 122, 26)'
WHITE = 'rgb(255, 255, 255)'
# The section order Ryan asked for, by testID. How to is the "How to do it" bar under Picked for today's tiles.
ORDER = ['sets-card', 'today-tiles', 'model', 'how-to', 'why-it-works', 'your-stats']
fails = []; checks = 0

def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)

BOXES = """(ids) => {
  const root = document.querySelector('[data-testid="screen-5"]');
  const box = (sel) => { const e = [...root.querySelectorAll(sel)].find(x => x.offsetParent !== null); if (!e) return null; const r = e.getBoundingClientRect(); return {x: r.left, y: r.top + window.scrollY, top: r.top, w: r.width, h: r.height, right: r.right}; };
  const sel = {
    'sets-card': '[data-testid="sets-card"]', 'today-tiles': '[data-testid="today-tiles"]',
    'model': '[data-testid="model-box"]', 'how-to': '[data-testid="how-to"]',
    'why-it-works': '[data-testid="why-it-works"]', 'your-stats': '[data-testid="your-stats"]', 'jump-chips': '[data-testid="jump-chips"]',
  };
  const out = {}; for (const id of ids) out[id] = box(sel[id]); return out;
}"""

async def color(pg, tid):
    return await pg.evaluate(f"""() => {{ const e = document.querySelector('{ROOT} [data-testid="{tid}"]'); return e ? getComputedStyle(e).color : null; }}""")

async def one(pg, size, run):
    w, h = SIZES[size]
    tag = f'{size} run {run}'
    await pg.goto(BASE + PATH, wait_until='networkidle'); await pg.wait_for_timeout(900)
    boxes = await pg.evaluate(BOXES, ORDER + ['jump-chips'])
    missing = [k for k in ORDER if not boxes.get(k)]
    ok(not missing, f'{tag}: sections missing {missing}')
    if missing: return
    sets = boxes['sets-card']
    ok(sets['top'] < h * 0.6, f'{tag}: sets and reps not in view on opening (top {sets["top"]:.0f} of {h})')
    if size in ('narrow', 'phone'):
        ys = [boxes[k]['y'] for k in ORDER]
        ok(ys == sorted(ys), f'{tag}: order {[k for k, _ in sorted(zip(ORDER, ys), key=lambda p: p[1])]}')
    else:
        first, second = ORDER[:2], ORDER[2:]
        ok(all(boxes[k]['x'] < boxes[second[0]]['x'] for k in first), f'{tag}: sets and Picked for today are not in the first column')
        ok([boxes[k]['y'] for k in first] == sorted(boxes[k]['y'] for k in first), f'{tag}: first column order')
        ok([boxes[k]['y'] for k in second] == sorted(boxes[k]['y'] for k in second), f'{tag}: second column order')
    ok(not boxes.get('jump-chips'), f'{tag}: the jump buttons are back on the page (GYM-330)')
    # Colours: sets orange, weight and reps white.
    ok(await color(pg, 'set-label-1') == ORANGE, f'{tag}: set label colour {await color(pg, "set-label-1")}')
    ok(await color(pg, 'sets-count') == ORANGE, f'{tag}: set count colour {await color(pg, "sets-count")}')
    ok(await color(pg, 'set-numbers-1') == WHITE, f'{tag}: weight and reps colour {await color(pg, "set-numbers-1")}')
    # Minus, the number and plus on one line in the open set, big buttons, nothing cut off (Ryan, 2026-12-23, GYM-343).
    e = await pg.query_selector(f'{ROOT} [data-testid="set-1"]')
    await e.scroll_into_view_if_needed()
    ok(await e.get_attribute('aria-expanded') == 'true', f'{tag}: set 1 is not open when the page opens (GYM-343)')
    pair = await pg.evaluate("""() => {
      const root = document.querySelector('[data-testid="screen-5"]');
      const r = (t) => { const e = root.querySelector(`[data-testid="${t}"]`); return e ? e.getBoundingClientRect() : null; };
      const row = r('set-row-1'), wl = r('set-weight-line-1'), rl = r('set-reps-line-1');
      const parts = ['set-weight-1', 'set-weight-less-1', 'set-weight-more-1', 'set-reps-1', 'set-reps-less-1', 'set-reps-more-1'].map(r);
      return { row: row && {l: row.left, r: row.right}, wl: wl && {l: wl.left, t: wl.top, r: wl.right}, rl: rl && {l: rl.left, t: rl.top, r: rl.right},
               parts: parts.map(p => p && {l: p.left, r: p.right, w: p.width, h: p.height, m: p.top + p.height / 2}) };
    }""")
    ok(pair['wl'] and pair['rl'], f'{tag}: weight or reps missing in the open set')
    if pair['wl'] and pair['rl']:
        for what, (box, less, more) in (('weight', pair['parts'][:3]), ('reps', pair['parts'][3:])):
            ok(abs(less['m'] - box['m']) < 2 and abs(more['m'] - box['m']) < 2, f'{tag}: {what} minus, number and plus not on one line {box} {less} {more}')
            ok(less['r'] <= box['l'] and box['r'] <= more['l'], f'{tag}: {what} is not minus, number, plus in order')
            ok(min(less['w'], less['h'], more['w'], more['h']) >= 48, f'{tag}: {what} buttons are under 48 px')
            ok(box['w'] >= 56, f'{tag}: {what} number box is only {box["w"]:.0f} px wide')
        inside = all(p and p['w'] > 0 and p['l'] >= pair['row']['l'] - 0.5 and p['r'] <= pair['row']['r'] + 0.5 for p in pair['parts'])
        ok(inside, f'{tag}: a weight or reps control is cut off {pair["parts"]} row {pair["row"]}')
    # The page must not scroll sideways.
    ok(await pg.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), f'{tag}: page scrolls sideways')
    await today_plan(pg, tag)
    await nine_groups(pg, tag)

async def today_plan(pg, tag):
    """GYM-281 (#971): "Today: Chest and Back" at the very top with Back to muscle groups on the same row (GYM-343), which opens the
    muscle group step with today's exercises kept."""
    await pg.goto(BASE + PATH, wait_until='networkidle'); await pg.wait_for_timeout(700)
    info = await pg.evaluate("""() => {
      const root = document.querySelector('[data-testid="screen-5"]');
      const r = (t) => { const e = [...root.querySelectorAll(`[data-testid="${t}"]`)].find(x => x.offsetParent !== null); return e ? {top: e.getBoundingClientRect().top + window.scrollY, mid: e.getBoundingClientRect().top + e.getBoundingClientRect().height / 2, h: e.getBoundingClientRect().height, text: e.innerText} : null; };
      return { plan: r('today-plan'), line: r('today-plan-line'), back: r('today-plan-back'), sets: r('sets-card'), strip: r('workout-strip') };
    }""")
    ok(info['plan'] and info['line'] and info['back'], f'{tag}: today plan or its button missing')
    if not (info['plan'] and info['line'] and info['back']): return
    text = info['line']['text'].strip()
    ok(text.startswith('Today: ') and 'Chest' in text and 'Back' in text, f'{tag}: today line reads {text!r}')
    ok(abs(info['line']['mid'] - info['back']['mid']) < 2 and info['back']['top'] < info['sets']['top'], f'{tag}: today line and button not on one row above the sets')
    ok(info['plan']['h'] <= 60, f'{tag}: the today row is {info["plan"]["h"]:.0f} px tall')
    await pg.click(f'{ROOT} [data-testid="today-plan-back"]'); await pg.wait_for_timeout(900)
    on = await pg.evaluate("""() => String([...document.querySelectorAll('[data-testid="screen-4"] [data-testid="muscle-groups"]')].some(e => e.getBoundingClientRect().height > 0))""")
    ok(on == 'true', f'{tag}: Back to muscle groups did not open the muscle group step ({on})')
    kept = await pg.evaluate("""() => { const e = document.querySelector('[data-testid="picked-count"]'); return e ? e.innerText : ''; }""")
    ok('4' in kept or kept == '', f'{tag}: today\'s exercises not kept ({kept!r})')

async def nine_groups(pg, tag):
    """All nine muscle groups in today's line read in full, with no cut off end, at every size (GYM-281 validation,
    finding 1: at 320 px the two line limit hid "and Stretching")."""
    await pg.goto(BASE + NINE, wait_until='networkidle'); await pg.wait_for_timeout(700)
    line = await pg.evaluate("""() => {
      const root = document.querySelector('[data-testid="screen-5"]');
      const e = [...root.querySelectorAll('[data-testid="today-plan-line"]')].find(x => x.offsetParent !== null);
      if (!e) return null;
      return { text: e.innerText.trim(), clipped: e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1 };
    }""")
    ok(line is not None, f'{tag}: nine groups, today line missing')
    if not line: return
    ok(line['text'] == 'Today: Chest, Back, Shoulders, Arms, Legs, Glutes, Core, Cardio and Stretching', f'{tag}: nine groups line reads {line["text"]!r}')
    ok(not line['clipped'], f'{tag}: nine groups line is cut off')
    ok(await pg.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), f'{tag}: nine groups page scrolls sideways')

async def main():
    times = int(sys.argv[1]) if len(sys.argv) > 1 else 10
    # An optional second argument runs one size only, so a run can use the brief's sizes one at a time.
    only = sys.argv[2] if len(sys.argv) > 2 else None
    sizes = {only: SIZES[only]} if only else SIZES
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox'])
        for size, (w, h) in sizes.items():
            pg = await b.new_page(viewport={'width': w, 'height': h})
            for run in range(1, times + 1):
                try:
                    await one(pg, size, run)
                except Exception as err:  # noqa: BLE001
                    ok(False, f'{size} run {run}: {err}')
            await pg.close()
        await b.close()
    print(json.dumps({'checks': checks, 'runs': times, 'failed': len(fails)}))
    for f in fails[:40]:
        print('FAIL:', f)
    sys.exit(1 if fails else 0)

asyncio.run(main())
