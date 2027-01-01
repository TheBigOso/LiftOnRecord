"""Checks Fix sets on a finished workout and Add a workout on a missed day (GYM-912, issue 912).

1. Unit tests, with `node --test`, in three time zones.
2. In Chrome, with saving on (`?save=on`) and the page's clock set: log a workout, fix its sets from Home's calendar and
   from Workout history, undo, a number that cannot be read, leaving without saving, and a workout on a missed day.
Not covered: a phone's own keyboard over the boxes.

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8341
Then, once per size, with how many times to repeat, and optionally a folder for screenshots:
    GYM_BASE=http://localhost:8341 python3 scripts/check-past-workouts.py phone 1
"""
import asyncio
import datetime as dt
import os
import re
import shutil
import subprocess
import sys
import tempfile
from zoneinfo import ZoneInfo

from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
TESTS = ['workout/past-workout.test.ts']
BASE = os.environ.get('GYM_BASE', 'http://localhost:8341')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
ZONE = 'America/Los_Angeles'
H, P, W, S, HI = (f'[data-testid="screen-{n}"]' for n in ('3', '4', '5', '6', '3a'))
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
    out = tempfile.mkdtemp(prefix='gym-past-')
    try:
        r = subprocess.run(['node', os.path.join(ROOT, 'node_modules/typescript/bin/tsc'), '--target', 'es2022', '--module', 'commonjs', '--noCheck', '--ignoreConfig',
                            '--skipLibCheck', '--rootDir', SRC, '--outDir', out] + [os.path.join(SRC, t) for t in TESTS], capture_output=True, text=True, cwd=ROOT)
        ok(r.returncode == 0, 'compile failed: ' + r.stdout[-1500:])
        for zone in (ZONE, 'Pacific/Auckland', 'Asia/Kolkata'):
            r = subprocess.run(['node', '--test', '--test-reporter=tap'] + [os.path.join(out, t[:-3] + '.js') for t in TESTS], capture_output=True, text=True, env={**os.environ, 'TZ': zone})
            got = int((re.search(r'^# pass (\d+)', r.stdout, re.M) or [0, 0])[1])
            checks += got
            ok(r.returncode == 0 and got > 0, f'unit tests in {zone}:\n' + r.stdout[-3000:])
    finally:
        shutil.rmtree(out, ignore_errors=True)


async def el(pg, tid, root='', wait=4000):
    e = pg.locator(f'{root} [data-testid="{tid}"]' if root else f'[data-testid="{tid}"]').locator('visible=true').last
    try:
        await e.wait_for(timeout=wait)
        return e
    except Exception:
        return None


async def tap(pg, tid, root=''):
    e = await el(pg, tid, root)
    ok(e is not None, f'there is no {tid} to tap')
    if e:
        await e.click()
        await pg.wait_for_timeout(300)


async def text(pg, tid, root='', wait=4000):
    e = await el(pg, tid, root, wait)
    return (await e.inner_text()).strip() if e else ''


async def go(pg, where, query=''):
    await pg.goto(f'{BASE}{where}?save=on&history=0{"&" + query if query else ""}', wait_until='networkidle')
    await pg.wait_for_timeout(600)


async def start_and_log(pg):
    await go(pg, '/pick-exercises', 'selected=Chest&step=exercises&noAds=1')
    first = await pg.evaluate("""()=>document.querySelector('[data-testid="screen-4"] [data-testid^="ex-pick-"]').dataset.testid""")
    await tap(pg, first, P)
    await tap(pg, 'lets-go', P)
    if await (await el(pg, 'set-1', W)).get_attribute('aria-expanded') != 'true':
        await tap(pg, 'set-1', W)
    await (await el(pg, 'set-weight-1', W)).fill('155')
    await (await el(pg, 'set-reps-1', W)).fill('8')
    await tap(pg, 'set-done-1', W)
    await pg.wait_for_timeout(900)  # the copy on the device is written a moment later


async def on_day(pg, key):
    """What Workout history shows on a day, after opening the app again."""
    await go(pg, '/history', f'day={key}')
    return await text(pg, 'day-detail')


async def fill(pg, tid, value):
    e = await el(pg, tid)
    ok(e is not None, f'there is no {tid} to type in')
    if e:
        await e.fill(value)


async def run(size, reps, shots):
    w, h = SIZES[size]
    now = dt.datetime(2026, 12, 16, 17, 0, tzinfo=ZoneInfo(ZONE))
    day, missed = '2026-12-16', '2026-12-14'
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox'], executable_path=os.environ.get('GYM_CHROME') or None, channel=None if os.environ.get('GYM_CHROME') else 'chrome')
        errs = []
        for _ in range(reps):
            ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if shots else 1, timezone_id=ZONE)
            pg = await ctx.new_page()
            await pg.clock.install(time=now)
            pg.on('pageerror', lambda e: errs.append(str(e)[:300]))

            async def shot(name, tid=None):
                if shots:
                    if tid and (e := await el(pg, tid)):
                        await e.evaluate("e => e.scrollIntoView({block: 'end'})")
                    await pg.wait_for_timeout(500)
                    await pg.screenshot(path=os.path.join(shots, f'{name}-{size}.png'))

            await start_and_log(pg)
            await tap(pg, 'finish-workout', W)
            await tap(pg, 'stats-done')
            await pg.wait_for_timeout(900)
            ok('155' in await on_day(pg, day), 'the workout is not on its day')

            # ---- fix it, from Workout history
            ok(await el(pg, 'day-add', HI, 300) is None, 'today offers a missed workout')
            await shot('01-day', 'day-fix-0')
            await tap(pg, 'day-fix-0', HI)
            ok(await (await el(pg, 'past-weight-0-1')).input_value() == '155', 'the box does not have the weight')
            ok(await el(pg, 'past-weight-0-2', wait=300) is None, 'sets never checked off are in boxes')
            await fill(pg, 'past-weight-0-1', '165')
            await tap(pg, 'past-more-0')
            await fill(pg, 'past-weight-0-2', '17..5')
            await tap(pg, 'past-save')
            ok(await el(pg, 'past-problem') is not None, 'a number that cannot be read was saved')
            await fill(pg, 'past-weight-0-2', '175')
            await fill(pg, 'past-reps-0-2', '5')
            await shot('02-fix-sets')
            await tap(pg, 'past-close')
            ok('not saved' in await text(pg, 'past-message'), 'closing with changes does not say they are not saved')
            await shot('03-not-saved')
            await tap(pg, 'past-save')
            ok(await el(pg, 'past-workout', wait=300) is None, 'the sheet stays open after Save')
            there = await text(pg, 'day-detail', HI)
            ok('2 sets' in there and '175 lb x 5' in there and '2,195 lb moved' in there, f'after the fix: {there!r}')
            await shot('04-fixed', 'day-fix-0')
            await pg.wait_for_timeout(900)
            there = await on_day(pg, day)
            ok('175 lb x 5' in there, f'after opening the app again: {there!r}')
            ok(await el(pg, 'day-fix-0-undo', HI, 300) is None, 'Undo is there after opening the app again')

            # ---- undo, and leaving without saving
            await tap(pg, 'day-fix-0', HI)
            await tap(pg, 'past-less-0-2')
            await tap(pg, 'past-save')
            ok('175' not in await text(pg, 'day-detail', HI), 'the removed set is still there')
            await tap(pg, 'day-fix-0-undo', HI)
            ok('175' in await text(pg, 'day-detail', HI), 'Undo did not bring the set back')
            await tap(pg, 'day-fix-0', HI)
            await fill(pg, 'past-weight-0-1', '999')
            await tap(pg, 'past-close')
            await tap(pg, 'past-leave')
            ok('999' not in await text(pg, 'day-detail', HI), 'left without saving, but it was saved')
            await tap(pg, 'day-fix-0', HI)
            await tap(pg, 'past-less-0-1')
            await tap(pg, 'past-less-0-1')
            ok(await el(pg, 'past-less-0-1', wait=300) is None, 'a set is left')
            remove = pg.locator('[data-testid^="past-remove-"]')
            for _ in range(await remove.count()):
                await remove.first.click()
            await tap(pg, 'past-save')
            ok('at least one set' in await text(pg, 'past-message'), 'an empty workout can be saved')
            await tap(pg, 'past-close')
            await tap(pg, 'past-leave')

            # ---- a missed day, from Home's calendar
            await go(pg, '/')
            await tap(pg, 'week-day-0', H)
            if await el(pg, 'day-sheet', wait=1500) is None:
                await go(pg, '/history', f'day={missed}')
            await shot('05-missed-day', 'day-add')
            await tap(pg, 'day-add')
            await fill(pg, 'change-find', 'barbell bench press')
            await pg.wait_for_timeout(300)
            await shot('06-add-exercise')
            await tap(pg, 'change-to-barbell-bench-press')
            await shot('07-new-sets')
            boxes = await pg.locator('[data-testid^="past-weight-0-"]').count()
            ok(boxes > 0, 'the new exercise has no sets')
            values = [await pg.locator(f'[data-testid="past-weight-0-{i + 1}"]').input_value() for i in range(boxes)]
            if '' in values:
                await tap(pg, 'past-save')
                ok('0 for bodyweight' in await text(pg, 'past-problem'), 'an empty weight was saved')
            for _ in range(boxes - 2):
                await tap(pg, 'past-less-0-1')
            for i in (1, 2):
                await fill(pg, f'past-weight-0-{i}', '135')
                await fill(pg, f'past-reps-0-{i}', '10')
            # a time-only one beside it
            await tap(pg, 'past-add')
            await fill(pg, 'change-find', 'sauna')
            await pg.wait_for_timeout(300)
            await tap(pg, 'change-to-sauna')
            await fill(pg, 'past-minutes-1-1', '20')
            await shot('08-missed-ready')
            await tap(pg, 'past-save')
            there = await text(pg, 'day-detail')
            ok('Workout added' in there and '2 x 10' in there and '135 lb' in there and '20 min' in there, f'the missed day: {there!r}')
            await shot('09-added', 'day-fix-0')
            await pg.wait_for_timeout(900)
            there = await on_day(pg, missed)
            ok('135 lb' in there and 'Workout 1 of' not in there, f'the missed day after opening the app again: {there!r}')
            ok('135 lb' not in await on_day(pg, day), 'it is also on another day')
            ok(await el(pg, 'day-add', HI, 300) is None, 'today offers a missed workout')

            # ---- a second one that day, and its Undo takes only that one away
            await on_day(pg, missed)
            await tap(pg, 'day-add', HI)
            await fill(pg, 'change-find', 'barbell bench press')
            await pg.wait_for_timeout(300)
            await tap(pg, 'change-to-barbell-bench-press')
            ok(await (await el(pg, 'past-weight-0-1')).input_value() == '165', 'last time does not fill in the sets')
            await tap(pg, 'past-save')
            ok('Workout 2 of 2' in await text(pg, 'day-detail', HI), 'the second one is not there')
            await pg.locator('[data-testid$="-undo"]').locator('visible=true').first.click()
            await pg.wait_for_timeout(300)
            there = await text(pg, 'day-detail', HI)
            ok('135 lb' in there and 'Workout 2 of 2' not in there, f'after Undo: {there!r}')
            await ctx.close()
        ok(not errs, f'errors on the page: {errs[:3]}')
        await b.close()


if __name__ == '__main__':
    size = sys.argv[1] if len(sys.argv) > 1 else 'phone'
    unit_tests()
    if size != 'unit':
        if len(sys.argv) > 3:
            os.makedirs(sys.argv[3], exist_ok=True)
        asyncio.run(run(size, int(sys.argv[2]) if len(sys.argv) > 2 else 1, sys.argv[3] if len(sys.argv) > 3 else None))
    print(f'{size}: {checks} checks, {len(fails)} failed')
    sys.exit(1 if fails else 0)
