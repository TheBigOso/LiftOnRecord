"""Checks catching wrong numbers (GYM-917, issue 917).

1. Unit tests, with `node --test` (src/numbers/trusted.test.ts).
2. In Chrome: the question about a set's typed weight far off last time (Done, the keyboard's key, keep, change, a done
   set, plus and minus), a decimal comma, and the same for a weigh-in on Profile.

Build a TEST build and serve it first (see check-change-exercise.py), then once per size:
    GYM_BASE=http://localhost:8343 python3 scripts/check-wrong-numbers.py phone 1 [folder for screenshots]
"""
import asyncio, os, re, shutil, subprocess, sys, tempfile

from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
TEST = 'numbers/trusted.test'
BASE = os.environ.get('GYM_BASE', 'http://localhost:8343')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
W = '[data-testid="screen-5"]'
checks = 0
fails = []


def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg)
        print('FAIL', msg, flush=True)


def unit_tests():
    global checks
    out = tempfile.mkdtemp(prefix='gym-numbers-')
    try:
        r = subprocess.run(['node', os.path.join(ROOT, 'node_modules/typescript/bin/tsc'), '--target', 'es2022', '--module', 'commonjs', '--noCheck', '--ignoreConfig',
                            '--skipLibCheck', '--rootDir', SRC, '--outDir', out, os.path.join(SRC, TEST + '.ts')], capture_output=True, text=True, cwd=ROOT)
        ok(r.returncode == 0, 'compile failed: ' + r.stdout[-1500:])
        r = subprocess.run(['node', '--test', '--test-reporter=tap', os.path.join(out, TEST + '.js')], capture_output=True, text=True)
        got = int((re.search(r'^# pass (\d+)', r.stdout, re.M) or [0, 0])[1])
        checks += got
        ok(r.returncode == 0 and got > 0, 'unit tests:\n' + r.stdout[-3000:])
    finally:
        shutil.rmtree(out, ignore_errors=True)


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
            wait = lambda ms=300: pg.wait_for_timeout(ms)

            async def tap(tid):
                await at(tid).click()
                await wait()

            async def shot(name, tid):
                if shots:
                    os.makedirs(shots, exist_ok=True)
                    await pg.locator(f'[data-testid="{tid}"]').locator('visible=true').last.evaluate("e => e.scrollIntoView({block: 'center'})")
                    await wait(500)
                    await pg.screenshot(path=os.path.join(shots, f'{name}-{size}.png'))

            async def start():
                """Barbell Bench Press on the Workout page."""
                await pg.goto(f'{BASE}/pick-exercises?save=on&history=0&selected=Chest&step=exercises&noAds=1', wait_until='networkidle')
                await wait(500)
                await pg.locator('[data-testid="screen-4"] [data-testid="ex-pick-barbell-bench-press"]').click()
                await pg.locator('[data-testid="screen-4"] [data-testid="lets-go"]').click()
                await wait(600)

            async def asks(n):
                return (await at(f'set-question-{n}').inner_text()) if await at(f'set-question-{n}').count() else ''

            numbers = lambda n: at(f'set-numbers-{n}').inner_text()
            done = lambda n: at(f'set-uncheck-{n}').count()

            async def open_set(n):
                if await at(f'set-{n}').get_attribute('aria-expanded') != 'true':
                    await tap(f'set-{n}')

            # ---- never done before: nothing to compare with, so nothing is asked
            await start()
            await open_set(1)
            await at('set-weight-1').fill('155')
            await tap('set-done-1')
            ok(await done(1) == 1 and await asks(1) == '', 'a first time was asked about')
            for n in (2, 3):
                await open_set(n)
                await at(f'set-weight-{n}').fill('155')
                await tap(f'set-done-{n}')
            await pg.evaluate("document.querySelectorAll('[data-testid=\"finish-workout\"]').forEach((e) => e.scrollIntoView())")
            finish = pg.locator('[data-testid="finish-workout"]').locator('visible=true').last
            await finish.click()
            await wait(1200)

            # ---- the next workout has 155 as last time
            await start()
            await open_set(1)
            ok('155' in await at('set-row-1').inner_text(), f'last time is missing: {await at("set-row-1").inner_text()}')
            await at('set-weight-1').fill('1550')
            await wait()
            ok(await asks(1) == '', 'asked while typing')
            await tap('set-done-1')
            ok(await asks(1) == '1,550 lb is 900% more than last time, 155 lb. Keep it?', f'the question: {await asks(1)}')
            ok(await done(1) == 0 and await at('set-done-1').count() == 0, 'the set was done before the answer')
            await wait(700)
            ask, finish = await at('set-ask-1').bounding_box(), await pg.locator('[data-testid="finish-workout"]').locator('visible=true').last.bounding_box()
            ok(size != 'phone' or ask['y'] + ask['height'] <= finish['y'], f'the question is under Finish workout: {ask} {finish}')
            await shot('ask', 'set-ask-1')
            await tap('set-fix-1')
            ok(await asks(1) == '' and await pg.evaluate("document.activeElement.dataset.testid") == 'set-weight-1', 'Change it does not go to the weight')
            await pg.keyboard.type('155,5')
            await wait()
            await tap('set-done-1')
            ok(await done(1) == 1 and await asks(1) == '' and '155.5 lb' in await numbers(1), f'decimal comma: {await numbers(1)}')

            # ---- the keyboard's key asks too; Keep it finishes the set and opens the next
            await open_set(2)
            await at('set-weight-2').fill('200')
            await at('set-weight-2').press('Enter')
            await wait()
            ok(await pg.evaluate("document.activeElement.dataset.testid") == 'set-reps-2', 'the key did not go to the reps')
            await pg.keyboard.press('Enter')
            await wait()
            ok('29% more' in await asks(2) and await done(2) == 0, f'the key did not ask: {await asks(2)}')
            await tap('set-keep-2')
            ok(await done(2) == 1 and '200 lb' in await numbers(2), 'Keep it did not finish the set')
            ok(await at('set-3').get_attribute('aria-expanded') == 'true', 'Keep it did not open the next set')
            # ---- the same level again today is not asked about
            await at('set-weight-3').fill('205')
            await tap('set-done-3')
            ok(await done(3) == 1 and await asks(3) == '', 'asked again at a level already kept today')

            # ---- a set that is done already is asked about on leaving the weight, and keeps what was typed
            await open_set(3)
            await at('set-weight-3').fill('20')
            await at('set-weight-3').press('Enter')
            await wait()
            ok('87% less' in await asks(3), f'a done set: {await asks(3)}')
            await tap('set-keep-3')
            ok(await asks(3) == '' and '20 lb' in await numbers(3) and await done(3) == 1, 'keeping on a done set')
            await open_set(3)
            await at('set-weight-3').fill('2000')
            await at('set-weight-3').press('Enter')
            await wait()
            await tap('set-weight-less-3')
            ok(await asks(3) == '', 'plus or minus did not take the question away')

            # ---- plus and minus alone never ask
            await tap('sets-more')
            await open_set(4)
            for _i in range(12):
                await at('set-weight-less-4').click()
            await wait()
            await tap('set-done-4')
            ok(await done(4) == 1 and await asks(4) == '', 'plus and minus were asked about')

            # ---- a weigh-in
            await pg.goto(f'{BASE}/profile?save=on&history=0&noAds=1', wait_until='networkidle')
            await wait(600)
            box, on = pg.locator('[data-testid="weight-box"]'), lambda tid: pg.locator(f'[data-testid="{tid}"]')
            for typed in ('178', '17,8'):
                await box.fill(typed)
                await on('log-weight').click()
                await wait()
                if typed == '178' and await on('weight-ask').count():
                    await on('weight-keep').click()
                    await wait()
            ok('17.8 lb is 90% less than your last weigh-in, 178 lb' in await on('weight-question').inner_text(), 'no weigh-in question')
            await shot('weigh-in', 'weight-ask')
            ok('178 lb' in await on('latest-weigh-in').inner_text(), 'saved before the answer')
            await on('weight-fix').click()
            await wait()
            ok(await on('weight-ask').count() == 0 and await box.input_value() == '17,8', 'Change it on a weigh-in')
            await box.fill('178,5')
            await on('log-weight').click()
            await wait()
            ok('178.5 lb' in await on('latest-weigh-in').inner_text(), 'a weigh-in with a comma')
        ok(not errs, f'page errors {errs[:3]}')
        await b.close()


unit_tests()
asyncio.run(run(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1, sys.argv[3] if len(sys.argv) > 3 else None))
print(f'{sys.argv[1]}: {checks} checks, {len(fails)} failed')
sys.exit(1 if fails else 0)
