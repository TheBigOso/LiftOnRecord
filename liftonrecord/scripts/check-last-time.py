"""Checks that an exercise opens with last time's sets, weight and reps, also from a saved workout (GYM-470, issue 1221).
In Chrome, with saving on (`?save=on`): the copy kept on the device is filled in first, then the app is used by hand.

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8102
Then, once per size, with how many times to repeat, and optionally a folder for screenshots:
    GYM_BASE=http://localhost:8102 python3 scripts/check-last-time.py phone 1
"""
import asyncio, json, os, sys, time
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8102')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
# Neither is in the test build's made-up history.
DONE, NEW = 'dumbbell-lateral-raise', 'barbell-curl'
KEY = 'gymbro.save.meta'
DAY = 86400000
fails, checks = [], 0


def ok(good, what):
    global checks
    checks += 1
    if not good: fails.append(what)


def rows(*numbers):
    return [{'weight': w, 'reps': r, 'done': d} for w, r, d in numbers]


FIVE = rows((40, 12, True), (45, 10, True), (50, 8, True), (50, 8, True), (55, 6, True))
LAST = ['40 lb × 12', '45 lb × 10', '50 lb × 8', '50 lb × 8', '55 lb × 6']
PLAN, PLANNED = rows(*[(30, 10, False)] * 3), ['30 lb × 10'] * 3


async def run(size, reps, shots):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])

        async def scenario(name, fill, act, want):
            ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=size == 'phone')
            ctx.set_default_timeout(12000)
            pg = await ctx.new_page(); errors = []
            pg.on('pageerror', lambda e: errors.append(str(e)[:200]))
            one = lambda tid, root='': pg.locator(f'{root} [data-testid="{tid}"]').locator('visible=true').first

            async def tap(tid, root=''): await one(tid, root).click(); await pg.wait_for_timeout(450)
            async def go(path='/'):
                await pg.goto(f'{BASE}{path}{"&" if "?" in path else "?"}save=on&noAds=1', wait_until='networkidle'); await pg.wait_for_timeout(500)
            async def numbers():
                await one('sets-card', '[data-testid="screen-5"]').wait_for()
                n = await pg.locator('[data-testid="screen-5"] [data-testid^="set-row-"]').locator('visible=true').count()
                return [(await one(f'set-numbers-{i + 1}').inner_text()).strip() for i in range(n)]
            async def by_hand(group='Shoulders', exercise=DONE):
                await tap('main-muscle'); await tap(f'group-{group}'); await tap('next-pick')
                if exercise == NEW: await one('find-exercise').fill('barbell curl'); await pg.wait_for_timeout(600)  # Far down the list.
                await tap(f'ex-pick-{exercise}', '[data-testid="screen-4"]'); await tap('lets-go', '[data-testid="screen-4"]')
                return await numbers()
            async def load():
                await tap('home-saved-mine')
                await one('saved-open').get_by_text('Load workout').first.click(); await pg.wait_for_timeout(600)
            async def from_saved():
                await load(); await tap('next-pick'); await tap('lets-go', '[data-testid="screen-4"]')
                first = await numbers()
                if shots: os.makedirs(shots, exist_ok=True); await pg.screenshot(path=f'{shots}/{name.replace(" ", "-")}-first-{size}.png')
                await tap('strip-next')
                return first, await numbers()
            async def cleared():
                await load(); await tap('next-pick')
                for exercise in (DONE, NEW): await tap(f'ex-pick-{exercise}', '[data-testid="screen-4"]')
                await go(); return await by_hand('Arms', NEW)
            async def as_left(): await go('/workout'); return await numbers()

            try:
                # A real copy first, so the shape is the app's own.
                await go(f'/workout?selected=Shoulders&workout=1&exercises={DONE}'); await tap('set-done-1'); await pg.wait_for_timeout(500)
                outer = json.loads(await pg.evaluate('k => localStorage.getItem(k)', KEY)); loop = json.loads(outer['loop'])
                now = int(time.time() * 1000)
                loop['workout'].update(sets={}, startedAt=0, currentExercise='', name='', finished=[
                    {'name': '', 'groups': ['Shoulders'], 'finishedAt': now - 2 * DAY, 'startedAt': now - 2 * DAY - 3600000, 'units': 'lb',
                     'exercises': [{'id': DONE, 'name': DONE, 'sets': FIVE}]}])
                loop['session'].update(workoutInProgress=False, pickedExercises=[], pickedToday={})
                loop['saved']['saved'] = [{'id': 'mine', 'name': 'Mine', 'groups': ['Shoulders', 'Arms'], 'savedOn': '2026-12-20', 'units': 'lb',
                                           'exercises': [{'id': DONE, 'sets': PLAN}, {'id': NEW, 'sets': PLAN}]}]
                fill(loop, now); outer['loop'] = json.dumps(loop)
                await pg.goto(BASE + '/favicon.ico')
                await pg.evaluate('([k, v]) => localStorage.setItem(k, v)', [KEY, json.dumps(outer)]); await go()
                got = await {'hand': by_hand, 'saved': from_saved, 'cleared': cleared, 'left': as_left}[act]()
                ok(got == want, f'{size} {name}: {got}, not {want}')
                ok(not errors, f'{size} {name}: {errors}')
            except Exception as e:
                ok(False, f'{size} {name} stopped: {str(e)[:300]}')
            if shots: os.makedirs(shots, exist_ok=True); await pg.screenshot(path=f'{shots}/{name.replace(" ", "-")}-{size}.png')
            await ctx.close()

        def nothing(loop, now): pass
        def last_off(loop, now): loop['workout'].update(useLastTime=False, useStandard=True)
        def waiting(loop, now):
            loop['workout']['sets'] = {DONE: PLAN}; loop['savedAt'] = now - DAY
            loop['session'].update(pickedExercises=[DONE], pickedToday={'Shoulders': 1})
        def going(loop, now):
            waiting(loop, now); loop['workout'].update(startedAt=now - 3600000, currentExercise=DONE); loop['session']['workoutInProgress'] = True
            loop['workout']['sets'] = {DONE: [{**PLAN[0], 'done': True}, *PLAN[1:]]}

        cases = [
            ('picked by hand', nothing, 'hand', LAST),
            ('from a saved workout', nothing, 'saved', (LAST, PLANNED)),
            ('saved with last time off', last_off, 'saved', (PLANNED, PLANNED)),
            ('loaded then unpicked', nothing, 'cleared', ['Bodyweight × 10'] * 4),
            ('loaded yesterday never started', waiting, 'hand', LAST),
            ('workout in progress stays', going, 'left', PLANNED),
        ]
        for _ in range(reps):
            for i in range(0, len(cases), 3): await asyncio.gather(*[scenario(*c) for c in cases[i:i + 3]])
        await b.close()


asyncio.run(run(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1, sys.argv[3] if len(sys.argv) > 3 else ''))
print(json.dumps({'size': sys.argv[1], 'checks': checks, 'fails': fails}, indent=1, ensure_ascii=False))
