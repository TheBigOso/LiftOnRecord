"""Checks GYM-226 on the screens in a real browser: the record message after a checked set and the "compared with last
time" line in Your stats on the Workout screen, and the "Vs last time" cells on Stats, with the switch off (stand-in,
unchanged) and with the test build's stand-in server (`?server=stand-in`, which answers like set_records and
compare_with_last from the copy on the device).

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8104
Then run with the size (phone, tablet or desktop) and how many times to repeat (GYM-100: 10):
    GYM_BASE=http://localhost:8104 python3 scripts/check-records-screens.py phone 10
Prints the number of checks and every failure.
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8104')
SIZES = {'phone': (390, 844), 'tablet': (1024, 768), 'desktop': (1440, 900)}
W5 = '[data-testid="screen-5"]'
W6 = '[data-testid="screen-6"]'
BENCH = '/workout?exercises=barbell-bench-press,push-up&noAds=1&plan=pro'
fails = []; checks = 0

def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)

async def find(pg, tid, root, wait=2500):
    waited = 0
    while True:
        for e in reversed(await pg.query_selector_all(f'{root} [data-testid="{tid}"]')):
            if await e.is_visible(): return e
        if waited >= wait: return None
        await pg.wait_for_timeout(120); waited += 120

async def tap(pg, tid, root=W5):
    e = await find(pg, tid, root)
    if not e: return False
    await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(250); return True

async def text(pg, tid, root=W5, wait=2500):
    e = await find(pg, tid, root, wait)
    return (await e.inner_text()).strip() if e else None

async def go(pg, url):
    await pg.goto(BASE + url, wait_until='networkidle'); await pg.wait_for_timeout(700)

async def log_set(pg, n, steps=0):
    """Opens set n, moves its weight `steps` taps (5 lb each, minus is lighter), and checks it off."""
    await tap(pg, f'set-{n}')
    for _ in range(abs(steps)):
        await tap(pg, f'set-weight-{"more" if steps > 0 else "less"}-{n}')
    await tap(pg, f'set-done-{n}')
    await pg.wait_for_timeout(400)

async def rows(pg):
    return await pg.evaluate(f"""()=>[...document.querySelectorAll('{W5} [data-testid^="set-numbers-"]')].map(e=>e.innerText)""")

async def no_overflow(pg, tid, root):
    box = await pg.evaluate(f"""()=>{{const b=[...document.querySelectorAll('{root} [data-testid="{tid}"]')].find(e=>e.getBoundingClientRect().height>0);if(!b)return null;const r=b.getBoundingClientRect();return {{left:r.left,right:r.right,vw:innerWidth}}}}""")
    return bool(box) and box['left'] >= -1 and box['right'] <= box['vw'] + 1

async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
        for rep in range(reps):
            tag = f'{size} run {rep + 1}'
            # 1 Switch off: no record message, the comparison line from the device (stand-in).
            await go(pg, BENCH)
            first = (await rows(pg))[:1]
            ok(first and first[0].startswith('155 lb × 8'), f'{tag}: bench starts at last time (155 lb × 8), got {first}')
            ok(await text(pg, 'stats-compare-last', wait=300) is None, f'{tag}: a comparison line before any set is checked')
            await log_set(pg, 1)
            ok(await find(pg, 'record-message', W5, 600) is None, f'{tag}: switch off showed a record message')
            ok(await text(pg, 'stats-compare-last') == 'Compared with last time: the same weight moved, set for set.', f'{tag}: equal line {await text(pg, "stats-compare-last")!r}')
            await log_set(pg, 2, 1)
            ok(await text(pg, 'stats-compare-last') == 'Compared with last time: 40 lb more weight moved, set for set.', f'{tag}: heavier line {await text(pg, "stats-compare-last")!r}')
            await log_set(pg, 3, -4)
            ok(await text(pg, 'stats-compare-last') == 'Compared with last time: 120 lb less weight moved, set for set.', f'{tag}: lighter line {await text(pg, "stats-compare-last")!r}')
            ok(await no_overflow(pg, 'stats-compare-last', W5), f'{tag}: comparison line runs off the screen')
            # A bodyweight exercise done before (push-up, 3 x 15 last time): reps are compared.
            await tap(pg, 'tile-push-up')
            await log_set(pg, 1)
            ok(await text(pg, 'stats-compare-last') == 'Compared with last time: the same reps, set for set.', f'{tag}: bodyweight line {await text(pg, "stats-compare-last")!r}')

            # 2 First time doing an exercise: no record, no comparison.
            await go(pg, '/workout?exercises=dumbbell-floor-fly&noAds=1&plan=pro&server=stand-in')
            await log_set(pg, 1)
            ok(await find(pg, 'record-message', W5, 800) is None, f'{tag}: first time showed a record message')
            ok(await text(pg, 'stats-compare-last', wait=600) is None, f'{tag}: first time showed a comparison line')

            # 3 Stand-in server: a heavier set beats best ever; a tie shows nothing new.
            await go(pg, BENCH + '&server=stand-in')
            await log_set(pg, 1)
            ok(await find(pg, 'record-message', W5, 800) is None, f'{tag}: a tie with last time showed a record message')
            await log_set(pg, 2, 1)
            ok(await text(pg, 'record-message-text') == 'New record for you: heaviest weight, 160 lb (was 155 lb).', f'{tag}: record headline {await text(pg, "record-message-text")!r}')
            ok(await no_overflow(pg, 'record-message', W5), f'{tag}: record message runs off the screen')
            ok(await find(pg, 'set-up-next-3', W5) is not None, f'{tag}: the record message hid the next set')
            ok(await text(pg, 'stats-compare-last') == 'Compared with last time: 40 lb more weight moved, set for set.', f'{tag}: server line {await text(pg, "stats-compare-last")!r}')
            await tap(pg, 'record-message-close')
            ok(await find(pg, 'record-message', W5, 300) is None, f'{tag}: record message did not close')

            # 4 Stats after Finish: switch off keeps the stand-in; the stand-in server compares set for set.
            await go(pg, '/stats?finished=all&from=finish&plan=pro')
            off = await text(pg, 'stats-row-barbell-bench-press', W6) or ''
            ok('+912.4 lb vs last time' in off, f'{tag}: Stats stand-in changed: {off!r}')
            await go(pg, '/stats?finished=all&from=finish&plan=pro&server=stand-in')
            await pg.wait_for_timeout(600)
            on = await text(pg, 'stats-row-barbell-bench-press', W6) or ''
            ok('-437.6 lb vs last time' in on, f'{tag}: Stats server comparison {on!r}')
            ok('-3 reps vs last time' in (await text(pg, 'stats-row-push-up', W6) or ''), f'{tag}: Stats push-up {await text(pg, "stats-row-push-up", W6)!r}')
            ok(await no_overflow(pg, 'stats-table', W6), f'{tag}: Stats table runs off the screen')
            ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{tag}: sideways scroll on Stats')
        ok(not errs, f'{size} errors: {errs[:3]}')
        await b.close()
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'failed': len(fails), 'fails': fails[:20]}, indent=1))
    sys.exit(1 if fails else 0)

asyncio.run(run(sys.argv[1] if len(sys.argv) > 1 else 'phone', int(sys.argv[2]) if len(sys.argv) > 2 else 10))
