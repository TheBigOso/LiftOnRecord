"""Checks one-tap sets, plus and minus on every set row, and the screen staying on (GYM-916, issue 916).

Build a TEST build and serve it first (see check-change-exercise.py), then once per size:
    GYM_BASE=http://localhost:8343 python3 scripts/check-one-tap-sets.py phone 1 [folder for screenshots]
"""
import asyncio, os, sys

from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8343')
SIZES = {'narrow': (320, 700), 'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
W = '[data-testid="screen-5"]'
# Counts who holds the screen on, in place of the browser's own.
LOCK = """() => { window.held = 0; Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => {
  window.held++; let on = true; return { release: async () => { if (on) window.held--; on = false; }, addEventListener() {}, removeEventListener() {} }; } } }); }"""
checks = 0
fails = []


def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg)
        print('FAIL', msg, flush=True)


async def run(size, reps, shots):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox'], executable_path=os.environ.get('GYM_CHROME') or None, channel=None if os.environ.get('GYM_CHROME') else 'chrome')
        errs = []
        for _ in range(reps):
            pg = await (await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if shots else 1)).new_page()
            pg.set_default_timeout(6000)
            pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            await pg.add_init_script(f'({LOCK})()')
            seen = lambda tid: pg.locator(f'[data-testid="{tid}"]').locator('visible=true')
            at = lambda tid: pg.locator(f'{W} [data-testid="{tid}"]')

            async def tap(tid):
                await at(tid).click()
                await pg.wait_for_timeout(300)

            async def numbers(n): return (await at(f'set-numbers-{n}').inner_text()).strip()
            async def total(): return (await at('sets-summary').inner_text()).split(' sets')[0]
            async def is_open(n): return await at(f'set-editor-{n}').count() == 1
            async def typing(): return await pg.evaluate("document.activeElement?.tagName === 'INPUT'")
            held = lambda: pg.evaluate('window.held')

            async def shot(name):
                if shots: await pg.screenshot(path=os.path.join(shots, f'{name}-{size}.png'))

            async def start():
                await seen('ex-pick-barbell-bench-press').last.click()
                await seen('lets-go').last.click()
                await pg.wait_for_timeout(600)

            await pg.goto(f'{BASE}/pick-exercises?save=on&history=0&selected=Chest&step=exercises&noAds=1', wait_until='networkidle')
            await pg.wait_for_timeout(500)
            ok(await held() == 0, f'{size} the screen is held on with no workout')
            await start()
            ok(await held() == 1, f'{size} the screen is not held on in a workout: {await held()}')

            # The buttons: on every closed set that is not done, big enough, inside the row.
            count = await at('sets-card').locator('[data-testid^="set-row-"]').count()
            ok(count >= 4 and await is_open(1) and not await at('set-quick-1').count(), f'{size} {count} sets, or the open set has the row buttons too')
            for n in range(2, count + 1):
                row = await at(f'set-row-{n}').bounding_box()
                for part in ('tick', 'quick-weight-less', 'quick-weight-more', 'quick-reps-less', 'quick-reps-more'):
                    box = await at(f'set-{part}-{n}').bounding_box()
                    ok(box['width'] >= 43.5 and box['height'] >= 43.5 and box['x'] >= row['x'] and box['x'] + box['width'] <= row['x'] + row['width'], f'{size} set {n} {part}: {box} in {row}')

            # Plus and minus on a closed set: nothing opens, closes or moves, so a second tap lands on the same button.
            first = await numbers(1)
            await at('set-row-3').evaluate("e => e.scrollIntoView({block: 'center'})")
            before = await at('set-quick-weight-more-3').bounding_box()
            for _i in range(2): await tap('set-quick-weight-more-3')
            await tap('set-quick-weight-less-3'); await tap('set-quick-reps-more-3'); await tap('set-quick-reps-more-3'); await tap('set-quick-reps-less-3')
            after = await at('set-quick-weight-more-3').bounding_box()
            ok(await numbers(3) == '5 lb × 11', f'{size} plus and minus on set 3: {await numbers(3)}')
            ok(await is_open(1) and not await is_open(3) and await numbers(1) == first and abs(before['y'] - after['y']) < 1, f'{size} plus on set 3 changed something else')
            ok(not await typing(), f'{size} plus leaves the cursor in a box')

            # One tap on the open set, with a weight just typed.
            await at('set-weight-1').fill('135')
            await tap('set-tick-1')
            ok(await at('set-uncheck-1').count() == 1 and await numbers(1) == '135 lb × 10' and await total() == f'1 of {count}', f'{size} one tap on set 1: {await numbers(1)}, {await total()}')
            ok(await is_open(2) and not await typing(), f'{size} after one tap: set 2 open {await is_open(2)}, typing {await typing()}')
            ok(not await at('set-quick-1').count(), f'{size} a done set has plus and minus')
            await at('sets-card').evaluate("e => e.scrollIntoView({block: 'start'})")
            await shot('1-one-tap')

            # One tap on a closed set further down: logged as shown, and the set up next stays open.
            shown = await numbers(4)
            await tap('set-tick-4')
            ok(await at('set-uncheck-4').count() == 1 and await numbers(4) == shown and await is_open(2) and not await is_open(4), f'{size} one tap on set 4: {await numbers(4)}')
            await tap('set-uncheck-4')
            ok(await at('set-tick-4').count() == 1 and await total() == f'1 of {count}', f'{size} the green check does not take it back: {await total()}')

            # Tapping the set itself still opens it, with the cursor in the weight.
            await tap('set-3')
            ok(await is_open(3) and await typing(), f'{size} tapping set 3 does not open it')
            await tap('set-3')
            await at('set-row-2').evaluate("e => e.scrollIntoView({block: 'start'})")
            await shot('2-rows')
            for n in range(2, count + 1): await tap(f'set-tick-{n}')
            ok(await total() == f'{count} of {count}', f'{size} four taps: {await total()}')

            # Finish lets the screen sleep.
            await seen('finish-workout').last.click()
            await pg.wait_for_timeout(1200)
            ok(await held() == 0, f'{size} the screen is still held on after Finish')

            # Next time: the same sets in one tap each, and a typed weight far off is still asked about.
            await pg.goto(f'{BASE}/pick-exercises?save=on&history=0&selected=Chest&step=exercises&noAds=1', wait_until='networkidle')
            await pg.wait_for_timeout(500)
            await start()
            ok(await numbers(1) == '135 lb × 10', f'{size} next time set 1 starts at {await numbers(1)}')
            await at('set-weight-1').fill('1350')
            await tap('set-tick-1')
            ok(await at('set-ask-1').count() == 1 and await total() == 'No', f'{size} 1,350 is not asked about: {await total()}')
            await tap('set-keep-1')
            ok(await at('set-uncheck-1').count() == 1 and not await typing() and await is_open(2), f'{size} Keep it after one tap: typing {await typing()}')
            await tap('set-tick-2')
            ok(await at('set-uncheck-2').count() == 1, f'{size} set 2 is asked about without typing')
            await pg.goto(f'{BASE}/workout?save=on&history=0&noAds=1', wait_until='networkidle')
            await pg.wait_for_timeout(600)
            ok(await held() == 1, f'{size} the screen is not held on after a restart in a workout: {await held()}, {pg.url}, timer {await seen("workout-timer").count()}')
            ok(await pg.evaluate('document.documentElement.scrollWidth <= innerWidth'), f'{size} the page scrolls sideways')
            await pg.context.close()
        ok(not errs, f'{size} page errors: {errs[:3]}')
        await b.close()


if __name__ == '__main__':
    size = sys.argv[1] if len(sys.argv) > 1 else 'phone'
    reps = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    asyncio.run(run(size, reps, sys.argv[3] if len(sys.argv) > 3 else None))
    print(f'{checks} checks, {len(fails)} failed')
    sys.exit(1 if fails else 0)
