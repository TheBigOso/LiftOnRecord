"""Checks exercises logged by time only: swimming and cardio (GYM-471). In Chrome, with saving on (`?save=on`).

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8102
Then, once per size, with how many times to repeat, and optionally a folder for screenshots:
    GYM_BASE=http://localhost:8102 python3 scripts/check-time-only.py phone 1
"""
import asyncio, json, os, sys, time
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8102')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
SWIM, CURL, KEY, DAY = 'swimming-breaststroke', 'barbell-curl', 'gymbro.save.meta', 86400000
fails, checks = [], 0


def ok(good, what):
    global checks
    checks += 1
    if not good: fails.append(what); print('FAIL', what, flush=True)


async def run(size, reps, shots):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])

        async def scenario(name, body):
            ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=size == 'phone', accept_downloads=True)
            ctx.set_default_timeout(12000)
            pg = await ctx.new_page(); errors = []
            pg.on('pageerror', lambda e: errors.append(str(e)[:200]))

            class A:
                page = pg
                def one(self, tid): return pg.locator(f'[data-testid="{tid}"]').locator('visible=true').first
                async def count(self, tid): return await pg.locator(f'[data-testid="{tid}"]').locator('visible=true').count()
                async def tap(self, tid): await self.one(tid).click(); await pg.wait_for_timeout(450)
                async def text(self, tid): return ' '.join((await self.one(tid).inner_text()).split())
                async def go(self, path='/'):
                    await pg.goto(f'{BASE}{path}{"&" if "?" in path else "?"}save=on&noAds=1', wait_until='networkidle'); await pg.wait_for_timeout(500)
                async def kept(self): return json.loads(json.loads(await pg.evaluate('k => localStorage.getItem(k)', KEY))['loop'])
                async def put(self, change):
                    outer = json.loads(await pg.evaluate('k => localStorage.getItem(k)', KEY)); loop = json.loads(outer['loop'])
                    change(loop); outer['loop'] = json.dumps(loop)
                    await pg.goto(BASE + '/favicon.ico'); await pg.evaluate('([k, v]) => localStorage.setItem(k, v)', [KEY, json.dumps(outer)])
                async def by_hand(self):
                    await self.go(); await self.tap('main-muscle'); await self.tap('group-Cardio'); await self.tap('next-pick')
                    await self.one('find-exercise').fill('swimming breaststroke'); await pg.wait_for_timeout(600)
                    list_ = pg.locator('[data-testid="screen-4"]')
                    await list_.locator(f'[data-testid="ex-pick-{SWIM}"]').locator('visible=true').first.click(); await pg.wait_for_timeout(450)
                    await list_.locator('[data-testid="lets-go"]').locator('visible=true').first.click(); await pg.wait_for_timeout(450)
                async def shot(self, what):
                    if shots: os.makedirs(shots, exist_ok=True); await pg.screenshot(path=f'{shots}/{what}-{size}.png')
                def ok(self, good, what): ok(good, f'{size} {name}: {what}')

            a = A()
            try:
                await body(a)
                a.ok(not errors, errors)
            except Exception as e:
                a.ok(False, f'stopped: {str(e)[:300]}'); await a.shot('stopped-' + name.replace(' ', '-'))
            await ctx.close()

        open_swim = f'/workout?selected=Cardio&workout=1&exercises={SWIM}'

        async def log_a_swim(a):
            await a.go(open_swim)
            a.ok(await a.count('time-card') == 1 and await a.count('sets-card') == 0, 'a swim shows the time card, not sets')
            a.ok(await a.count('set-weight-1') + await a.count('set-reps-1') + await a.count('sets-count') == 0, 'no sets, weight or reps')
            a.ok(await a.one('set-minutes-1').input_value() == '30', 'starts at 30')
            await a.shot('1-open')
            await a.tap('set-minutes-more-1'); a.ok(await a.one('set-minutes-1').input_value() == '35', 'plus is 5')
            await a.tap('set-minutes-less-1'); await a.tap('set-minutes-less-1'); a.ok(await a.one('set-minutes-1').input_value() == '25', 'minus is 5')
            await a.one('set-minutes-1').fill('0'); a.ok((await a.kept())['workout']['sets'][SWIM][0]['minutes'] == 25, 'zero is refused')
            await a.one('set-minutes-1').fill('45'); await a.tap('time-done-1')
            a.ok('45 min done' in await a.text('time-saved-1'), 'done says 45 min')
            await a.shot('2-done')
            await a.go('/workout'); a.ok('45 min done' in await a.text('time-saved-1'), 'still there after a restart')
            await a.one('set-minutes-1').fill('50'); await a.page.wait_for_timeout(300)
            await a.tap('finish-workout')
            row = await a.text('stats-row-' + SWIM)
            a.ok('50 min' in row and 'Bodyweight' not in row and 'Sets' not in row, f'Stats row: {row}')
            a.ok('50 min' in await a.text('stats-tile-time'), 'time training counts the swim')
            await a.one('stats-row-' + SWIM).scroll_into_view_if_needed(); await a.shot('3-finished')
            sets = (await a.kept())['workout']['finished'][0]['exercises'][0]['sets']
            # When it was checked off is kept too since GYM-484.
            a.ok([{k: v for k, v in row.items() if k != 'doneAt'} for row in sets] == [{'weight': 0, 'reps': 0, 'minutes': 50, 'done': True}], f'saved as {sets}')
            await a.tap('stats-done')
            await a.by_hand()
            a.ok(await a.one('set-minutes-1').input_value() == '50' and await a.text('time-last') == 'Last time: 50 min', 'next time starts at 50')
            await a.one('your-stats').scroll_into_view_if_needed(); text = await a.text('your-stats')
            a.ok('50 min' in text and 'reps' not in text and 'one-rep' not in text, f'Your stats: {text}'); await a.shot('4-your-stats')

        async def beside_sets(a):
            await a.go(f'/workout?selected=Cardio,Arms&workout=1&exercises={SWIM},{CURL}')
            await a.tap('time-done-1'); await a.tap('sets-next')
            a.ok(await a.count('sets-card') == 1 and await a.count('time-card') == 0, 'a curl still has sets')
            await a.one('set-weight-1').fill('50'); await a.tap('set-done-1'); await a.tap('finish-workout')
            a.ok('30 min' in await a.text('stats-row-' + SWIM), 'the swim is in Stats'); a.ok('50 lb × 10' in await a.text('stats-row-' + CURL), 'the curl is in Stats')
            a.ok(await a.text('stats-tile-sets') == 'Sets done 1', f'one set done: {await a.text("stats-tile-sets")}')

        async def old_swims(a):
            await a.go(open_swim); await a.tap('time-done-1')
            now = int(time.time() * 1000); old = [{'weight': 0, 'reps': 45, 'done': True}]
            def change(loop):
                loop['workout'].update(sets={}, startedAt=0, finished=[{'name': '', 'groups': ['Cardio'], 'finishedAt': now - DAY, 'startedAt': now - DAY - 3600000, 'units': 'lb', 'exercises': [{'id': SWIM, 'name': 'Swimming Breaststroke', 'sets': old}]}])
                loop['session'].update(workoutInProgress=False, pickedExercises=[], pickedToday={})
            await a.put(change); await a.by_hand()
            a.ok(await a.one('set-minutes-1').input_value() == '30', 'a swim logged as sets before does not break the next one')
            a.ok((await a.kept())['workout']['finished'][0]['exercises'][0]['sets'] == old, 'the old swim is not changed')
            def going(loop):
                loop['workout'].update(sets={SWIM: old + [{'weight': 0, 'reps': 10, 'done': False}]}, startedAt=now - 600000, lastEntryAt=now - 300000, currentExercise=SWIM); loop['session'].update(workoutInProgress=True, pickedExercises=[SWIM])
            await a.put(going); await a.go('/workout')
            a.ok(await a.text('set-numbers-1') == 'Bodyweight × 45', 'a swim half logged as sets when the app was updated keeps its set')

        async def saved_and_changed(a):
            await a.go(open_swim); await a.one('set-minutes-1').fill('40'); await a.tap('time-done-1'); await a.tap('finish-workout')
            await a.tap('stats-save'); await a.tap('stats-done'); await a.go('/')
            a.ok((await a.kept())['saved']['saved'][0]['exercises'][0]['sets'][0].get('minutes') == 40, 'a saved workout keeps the time')
            await a.tap(f'week-day-{time.localtime().tm_wday}')
            line = await a.text('day-exercise-' + SWIM); a.ok('40 min' in line and 'x' not in line.split('Breaststroke')[-1], f'the day on Home: {line}')
            await a.shot('5-home-day')

        cases = [('log a swim', log_a_swim), ('beside sets', beside_sets), ('old swims', old_swims), ('saved', saved_and_changed)]
        for _ in range(reps): await asyncio.gather(*[scenario(*c) for c in cases])
        await b.close()


asyncio.run(run(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1, sys.argv[3] if len(sys.argv) > 3 else ''))
print(json.dumps({'size': sys.argv[1], 'checks': checks, 'fails': fails}, indent=1, ensure_ascii=False))
