"""Checks that the page after Finish shows the workout just finished and nothing else (GYM-488, issue 1239, and GYM-489,
issue 1240): time, weight, sets, also with another workout the same day and with the slider left on 7 days.

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8103
Then, once per size, with how many times to repeat, and optionally a folder for screenshots:
    GYM_BASE=http://localhost:8103 python3 scripts/check-finish-totals.py phone 1
"""
import asyncio, json, os, sys, time
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8103')
SIZES = {'phone': (412, 892), 'tablet': (820, 1180), 'desktop': (1440, 900)}
KEY, LIFT, MIN = 'gymbro.save.meta', 'barbell-curl', 60000
fails, checks = [], 0


def ok(good, what):
    global checks
    checks += 1
    if not good: fails.append(what); print('FAIL', what, flush=True)


def sets(count, weight): return [{'weight': weight, 'reps': 10, 'done': True} for _ in range(count)]


# A time zone where it is about noon now, so the earlier workout is always today.
SHIFT = 12 - time.gmtime().tm_hour
ZONE = f'Etc/GMT{-SHIFT:+d}' if SHIFT else 'Etc/GMT'


async def run(size, reps, shots):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        for _ in range(reps):
            ctx = await b.new_context(viewport={'width': w, 'height': h}, timezone_id=ZONE, has_touch=size == 'phone')
            ctx.set_default_timeout(12000)
            pg = await ctx.new_page(); errors = []
            pg.on('pageerror', lambda e: errors.append(str(e)[:200]))
            def all_(tid): return pg.locator(f'[data-testid="{tid}"]').locator('visible=true')
            async def tap(tid): await all_(tid).first.click(); await pg.wait_for_timeout(500)
            async def go(path):
                await pg.goto(f'{BASE}{path}{"&" if "?" in path else "?"}save=on&noAds=1', wait_until='networkidle'); await pg.wait_for_timeout(500)
            async def put(change):
                outer = json.loads(await pg.evaluate('k => localStorage.getItem(k)', KEY)); loop = json.loads(outer['loop'])
                change(loop['workout']); outer['loop'] = json.dumps(loop)
                await pg.goto(BASE + '/favicon.ico'); await pg.evaluate('([k, v]) => localStorage.setItem(k, v)', [KEY, json.dumps(outer)])
            async def tiles():
                return ' '.join((await all_('stats-tiles').first.inner_text()).split())
            async def says(what, *parts):
                text = await tiles()
                for part in parts: ok(part.lower() in text.lower(), f'{size} {what}: no {part!r} in {text!r}')
            async def shot(name):
                if shots: os.makedirs(shots, exist_ok=True); await pg.screenshot(path=f'{shots}/{name}-{size}.png')

            try:
                # A workout earlier today (2 h 30 min, 7,000 lb), then one going for 2 h 15 min with 8,000 lb checked off.
                now = int(time.time() * 1000)
                earlier = {'name': '', 'groups': ['Arms'], 'finishedAt': now - 150 * MIN, 'startedAt': now - 300 * MIN, 'units': 'lb',
                           'exercises': [{'id': LIFT, 'name': 'Barbell Curl', 'sets': sets(10, 70)}]}
                await go(f'/workout?selected=Biceps&exercises={LIFT}'); await tap('workout-start')
                await put(lambda workout: workout.update(finished=[earlier], startedAt=now - 135 * MIN, sets={LIFT: sets(10, 80)}))
                await go('/workout'); await tap('finish-workout')
                await says('second workout of the day', '8,000 lb', '2 h 15 min', 'Workouts 1', 'Sets done 10')
                ok(await all_('stats-range-word').first.inner_text() == 'This workout', f'{size}: the slider says This workout')
                await shot('after-finish')
                # One exercise on its own: this workout's session only.
                await tap('stats-show-for')
                await all_(f'stats-show-for-{LIFT}').first.click() if await all_(f'stats-show-for-{LIFT}').count() else await pg.get_by_text('Barbell Curl', exact=True).locator('visible=true').last.click()
                await pg.wait_for_timeout(400)
                await says('the exercise on its own', '80 lb', 'Sessions 1')
                await tap('stats-show-for')
                await pg.get_by_text('Total workout', exact=True).locator('visible=true').last.click(); await pg.wait_for_timeout(400)
                # Longer ranges still add up, both workouts of today included.
                await tap('stats-stop-7d')
                ok(await all_('stats-range-word').first.inner_text() == 'Last 7 days', f'{size}: 7 days is still there')
                ok('8,000 lb' not in await tiles(), f'{size}: 7 days adds up more than this workout')
                # Back to the workout and Finish again, without a restart: the slider was on 7 days.
                await tap('stats-reopen' if await all_('stats-reopen').count() else 'stats-undo')
                await tap('finish-workout')
                await says('the slider was left on 7 days', '8,000 lb', '2 h 15 min', 'Workouts 1')
                ok(await all_('stats-range-word').first.inner_text() == 'This workout', f'{size}: the slider starts over')
                # Stats from the menu is about the day, as before.
                await go('/stats')
                await says('Stats from the menu', '15,000 lb', '4 h 45 min', 'Workouts 2')
                ok(await all_('stats-range-word').first.inner_text() == 'Today', f'{size}: the menu page says Today')
                ok(not errors, errors)
            except Exception as e:
                ok(False, f'{size} stopped: {str(e)[:400]}'); await shot('stopped')
            await ctx.close()
        await b.close()

size = sys.argv[1] if len(sys.argv) > 1 else 'phone'
asyncio.run(run(size, int(sys.argv[2]) if len(sys.argv) > 2 else 1, sys.argv[3] if len(sys.argv) > 3 else ''))
print(f'{size}: {checks} checks, {len(fails)} failed')
sys.exit(1 if fails else 0)
