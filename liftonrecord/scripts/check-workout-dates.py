"""Checks changing a finished workout's date (GYM-461, issue 1212) and closing a workout left open (GYM-462, issue 1213).

1. Unit tests, with `node --test`, in three time zones.
2. In Chrome, with saving on (`?save=on`) and the page's clock moved: Finish the next day and move the workout to
   yesterday (page after Finish, then again from its day on Workout history), and a workout left open overnight that
   closes by itself, both after opening the app again and while it stays open.
Not covered, because a browser has neither: a phone stopping the app in the background, and coming back to the front.

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8341
Then, once per size, with how many times to repeat, and optionally a folder for screenshots:
    GYM_BASE=http://localhost:8341 python3 scripts/check-workout-dates.py phone 1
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

from keep_typed import keep_typed

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
TESTS = ['workout/auto-close.test.ts', 'stats/move-day.test.ts', 'workout/stop.test.ts']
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
    out = tempfile.mkdtemp(prefix='gym-dates-')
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
        await keep_typed(pg, tid)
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


async def run(size, reps, shots):
    w, h = SIZES[size]
    zone = ZoneInfo(ZONE)
    # `history=0` takes away the example workouts a test build shows (src/home/history.ts).
    first = dt.datetime(2026, 12, 16, 17, 0, tzinfo=zone)
    day1, day2 = '2026-12-16', '2026-12-17'

    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox'], executable_path=os.environ.get('GYM_CHROME') or None, channel=None if os.environ.get('GYM_CHROME') else 'chrome')
        errs = []

        async def device(at):
            ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if shots else 1, timezone_id=ZONE)
            pg = await ctx.new_page()
            await pg.clock.install(time=at)
            pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            return ctx, pg

        async def shot(pg, name, tid=None):
            if shots:
                if tid and (e := await el(pg, tid)):
                    await e.evaluate("e => e.scrollIntoView({block: 'center'})")
                    await pg.wait_for_timeout(200)
                await pg.screenshot(path=os.path.join(shots, f'{name}-{size}.png'))

        for _ in range(reps):
            # ---- Finish pressed the next morning, inside the 8 hours: 11:30 PM, then 7 AM
            ctx, pg = await device(first.replace(hour=23, minute=30))
            await start_and_log(pg)
            await pg.clock.set_system_time(first + dt.timedelta(hours=14))
            await tap(pg, 'finish-workout', W)
            await pg.wait_for_timeout(500)
            ok('Dec 17' in await text(pg, 'stats-saved-day') or 'December 17' in await text(pg, 'stats-saved-day'), 'the page after Finish does not name today: ' + await text(pg, 'stats-saved-day'))
            await shot(pg, '01-after-finish', 'stats-day-card')
            await tap(pg, 'stats-save')
            saved_as = await text(pg, 'stats-saved-message')
            await tap(pg, 'stats-change-day')
            await shot(pg, '02-pick-a-day', 'stats-change-day-calendar')
            tomorrow = await el(pg, 'stats-change-day-2026-12-18')
            ok(tomorrow is not None and await tomorrow.is_disabled(), 'a day still to come can be tapped')
            await tap(pg, f'stats-change-day-{day1}')
            ok('16' in await text(pg, 'stats-saved-day'), 'the date on the page did not change: ' + await text(pg, 'stats-saved-day'))
            ok(saved_as and await text(pg, 'stats-saved-message') == saved_as, 'Saved as was lost with the date')
            await shot(pg, '03-changed', 'stats-day-card')
            # Reopen and finish again still work, and it is counted once
            await tap(pg, 'stats-reopen')
            ok(await el(pg, 'finish-workout', W) is not None, 'Reopen workout does not work after a date change')
            await tap(pg, 'finish-workout', W)
            await tap(pg, 'stats-change-day')
            await tap(pg, f'stats-change-day-{day1}')
            await tap(pg, 'stats-done')
            await pg.wait_for_timeout(900)
            there, gone = await on_day(pg, day1), await on_day(pg, day2)
            ok('155' in there and 'Workout 1 of' not in there, f'yesterday after a restart: {there!r}')
            ok('155' not in gone, f'it is still on the day it was finished: {gone!r}')
            # From its own day, one month back
            await go(pg, '/history', f'day={day1}')
            await tap(pg, 'day-change-0', HI)
            await tap(pg, 'day-change-0-earlier', HI)
            await shot(pg, '04-from-history', 'day-change-0-calendar')
            await tap(pg, 'day-change-0-2026-11-30', HI)
            ok('Nov 30' in await text(pg, 'day-moved', HI), 'no line says where it went: ' + await text(pg, 'day-moved', HI))
            await pg.wait_for_timeout(900)
            ok('155' in await on_day(pg, '2026-11-30') and '155' not in await on_day(pg, day1), 'moving from Workout history')
            await ctx.close()

            # ---- left open, the app opened again 22 hours later
            ctx, pg = await device(first)
            await start_and_log(pg)
            await pg.clock.set_system_time(first + dt.timedelta(hours=7))
            await go(pg, '/')
            ok(await el(pg, 'workout-in-progress', H) is not None, 'it closed before 8 hours')
            await pg.clock.set_system_time(first + dt.timedelta(hours=22))
            await go(pg, '/')
            said = await text(pg, 'today-card', H)
            ok('left open' in said and '1 checked set is saved on Wednesday, Dec 16' in said, f'Home after it closed: {said!r}')
            ok(await el(pg, 'workout-in-progress', H, 300) is None, 'the workout is still open')
            await shot(pg, '05-closed-by-itself', 'today-card')
            await pg.wait_for_timeout(900)
            there = await on_day(pg, day1)
            ok('155' in there and re.search(r'\b1[56] min', there), f'the day it was done: {there!r}')
            ok('155' not in await on_day(pg, day2), 'it is also on the next day')
            await ctx.close()

            # ---- left open on the Exercise page, the app never closed
            ctx, pg = await device(first)
            await start_and_log(pg)
            await pg.clock.fast_forward(int(dt.timedelta(hours=8, minutes=2).total_seconds() * 1000))
            await pg.wait_for_timeout(1500)
            said = await text(pg, 'today-card', H)
            ok('left open' in said, f'while the app stays open: {said!r}')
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
