"""Checks up to 20 sets for one exercise (GYM-915, issue 915), in a real browser: reached by plus and by typing, no 21st,
all 20 checked off, kept after a restart, finished, and there again as last time. The standard stays at most 10.

Build a TEST build and serve it first (see check-change-exercise.py), then once per size:
    GYM_BASE=http://localhost:8343 python3 scripts/check-twenty-sets.py phone 1 [folder for screenshots]
"""
import asyncio, os, sys

from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8343')
SIZES = {'phone': (390, 844), 'narrow': (320, 640), 'tablet': (820, 1180), 'desktop': (1440, 900)}
W = '[data-testid="screen-5"]'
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
            at = lambda tid: pg.locator(f'{W} [data-testid="{tid}"]')
            count = lambda: at('sets-count').input_value()
            rows = lambda: pg.locator(f'{W} [data-testid^="set-row-"]').count()
            message = lambda: at('sets-message').inner_text()

            async def tap(tid, ms=200):
                await at(tid).click()
                await pg.wait_for_timeout(ms)

            async def start():
                await pg.goto(f'{BASE}/pick-exercises?save=on&history=0&selected=Chest&step=exercises&noAds=1', wait_until='networkidle')
                await pg.wait_for_timeout(500)
                await pg.locator('[data-testid="screen-4"] [data-testid="ex-pick-barbell-bench-press"]').click()
                await pg.locator('[data-testid="screen-4"] [data-testid="lets-go"]').click()
                await pg.wait_for_timeout(600)

            await start()
            for _i in range(20 - int(await count())):
                await tap('sets-more', 60)
            ok(await count() == '20' and await rows() == 20, f'plus stops at {await count()}')
            await tap('sets-more')
            ok(await rows() == 20 and await message() == 'The most is 20 sets.', f'a 21st set by plus: {await rows()}')
            await tap('sets-add-below')
            ok(await rows() == 20, 'a 21st set by Add a set')
            for typed, want in (('12', 12), ('19.5', 20), ('21', 20), ('20', 20)):
                await at('sets-count').fill(typed)
                await at('sets-count').press('Enter')
                await pg.wait_for_timeout(200)
                ok(await rows() == want, f'{typed} typed gives {await rows()} sets')
                if typed == '19.5':
                    wide = await at('sets-count').evaluate('e => [e.scrollWidth, e.clientWidth]')
                    ok(wide[0] <= wide[1], f'19.5 does not fit its box: {wide}')
            for n in range(1, 21):
                if await at(f'set-done-{n}').count() == 0:
                    await tap(f'set-{n}', 100)
                if n == 18 and shots:
                    os.makedirs(shots, exist_ok=True)
                    await at('sets-count').evaluate("e => e.scrollIntoView({block: 'start'})")
                    await pg.wait_for_timeout(500)
                    await pg.screenshot(path=os.path.join(shots, f'top-{size}.png'))
                await tap(f'set-done-{n}', 100)
            ok((await at('sets-summary').inner_text()).startswith('20 of 20 sets done'), await at('sets-summary').inner_text())
            if shots:
                await at('set-row-20').evaluate("e => e.scrollIntoView({block: 'center'})")
                await pg.wait_for_timeout(500)
                await pg.screenshot(path=os.path.join(shots, f'end-{size}.png'))
            await pg.wait_for_timeout(900)
            await pg.goto(f'{BASE}/workout?save=on&history=0&noAds=1', wait_until='networkidle')
            await pg.wait_for_timeout(600)
            ok((await at('sets-summary').inner_text()).startswith('20 of 20 sets done'), 'not all 20 came back after a restart')
            await pg.locator('[data-testid="finish-workout"]').locator('visible=true').last.click()
            await pg.wait_for_timeout(1300)
            await start()
            ok(await rows() == 20, f'last time gives {await rows()} sets')

            # The standard, used for every exercise, stays at most 10.
            await tap('sets-gear', 500)
            box = pg.locator('[data-testid="standard-sets-value"]').locator('visible=true').last
            await box.fill('11')
            await box.press('Enter')
            await pg.wait_for_timeout(300)
            ok('The most is 10 sets.' in await pg.locator('[data-testid="standard-message"]').locator('visible=true').last.inner_text(), 'the standard takes 11')
        ok(not errs, f'page errors {errs[:3]}')
        await b.close()


asyncio.run(run(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1, sys.argv[3] if len(sys.argv) > 3 else None))
print(f'{sys.argv[1]}: {checks} checks, {len(fails)} failed')
sys.exit(1 if fails else 0)
