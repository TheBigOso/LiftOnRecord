"""Checks the time between sets (GYM-484, issue 1235), the time of each exercise (GYM-487, issue 1238) and changing a
finished workout's times (GYM-485, issue 1236). In Chrome, with saving on (`?save=on`).

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8104
Then, once per size, with how many times to repeat, and optionally a folder for screenshots:
    GYM_BASE=http://localhost:8104 python3 scripts/check-workout-times.py pixel 1
All three timers against the real clock, for so many seconds (Ryan: "moving at the same rate"):
    GYM_BASE=http://localhost:8104 REAL=300 python3 scripts/check-workout-times.py pixel
"""
import asyncio, json, os, subprocess, sys, tempfile
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8104')
REAL = int(os.environ.get('REAL', 0))
SIZES = {'narrow': (360, 740), 'pixel': (412, 892), 'tablet': (820, 1180), 'desktop': (1440, 900)}
KEY, A, B, SWIM = 'gymbro.save.meta', 'barbell-curl', 'barbell-bench-press', 'swimming-crawl-style'
MIN = 60000
TIMERS = ('workout-timer', 'exercise-timer', 'set-timer')
fails, checks = [], 0


def ok(good, what):
    global checks
    checks += 1
    if not good: fails.append(what); print('FAIL', what, flush=True)


def secs(text):
    total = 0
    for part in text.split(':'): total = total * 60 + int(part)
    return total


async def run(size, reps, shots):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])

        async def scenario(name, body, clock=True):
            ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=size in ('narrow', 'pixel'), timezone_id='America/Los_Angeles')
            ctx.set_default_timeout(12000)
            pg = await ctx.new_page(); errors = []
            pg.on('pageerror', lambda e: errors.append(str(e)[:200]))
            # Just after noon on a Monday, the first day of Home's week, so nothing crosses midnight by accident.
            if clock: await pg.clock.install(time='2027-01-04T20:00:00.400Z')

            class S:
                page = pg
                def all(self, tid): return pg.locator(f'[data-testid="{tid}"]').locator('visible=true')
                async def count(self, tid): return await self.all(tid).count()
                async def text(self, tid): return await self.all(tid).first.inner_text()
                async def tap(self, tid): await self.all(tid).first.click(); await pg.wait_for_timeout(350)
                async def type(self, tid, text): await self.all(tid).first.fill(text)
                async def go(self, path='/'):
                    await pg.goto(f'{BASE}{path}{"&" if "?" in path else "?"}save=on&noAds=1', wait_until='networkidle'); await pg.wait_for_timeout(500)
                async def later(self, seconds): await pg.clock.fast_forward(seconds * 1000); await pg.wait_for_timeout(150)
                async def kept(self):
                    await pg.wait_for_timeout(900)
                    return json.loads(json.loads(await pg.evaluate('k => localStorage.getItem(k)', KEY))['loop'])['workout']
                async def put(self, change):
                    outer = json.loads(await pg.evaluate('k => localStorage.getItem(k)', KEY)); loop = json.loads(outer['loop'])
                    change(loop['workout']); outer['loop'] = json.dumps(loop)
                    await pg.goto(BASE + '/favicon.ico'); await pg.evaluate('([k, v]) => localStorage.setItem(k, v)', [KEY, json.dumps(outer)])
                async def near(self, tid, want, what, off=12):
                    text = await self.text(tid); self.ok(0 <= secs(text) - want <= off, f'{what}: {text}, not about {want} seconds')
                async def fits(self, what):
                    self.ok(await pg.evaluate('document.documentElement.scrollWidth <= innerWidth'), f'{what}: nothing scrolls sideways')
                    for tid in TIMERS + ('set-time-2', 'set-time-3'):
                        if await self.count(tid) == 0: continue
                        box = await self.all(tid).first.bounding_box()
                        self.ok(box['x'] >= 0 and box['x'] + box['width'] <= w, f'{what}: {tid} is on the screen')
                        self.ok(await self.all(tid).first.evaluate('e => e.scrollWidth <= e.clientWidth + 1'), f'{what}: {tid} is not cut')
                    clear = await pg.evaluate('''() => { const seen = (t) => [...document.querySelectorAll(`[data-testid="${t}"]`)].find((e) => e.offsetParent);
                        const hit = (a, b) => { if (!a || !b) return false; const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(); return p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1; };
                        return !hit(seen('exercise-timer'), seen('sets-gear')) && !hit(seen('exercise-timer'), seen('sets-for')) && [1, 2, 3, 4].every((n) => !hit(seen('set-timer'), seen(`set-numbers-${n}`)) && !hit(seen('set-timer'), seen(`set-up-next-${n}`))); }''')
                    self.ok(clear, f'{what}: no timer covers anything')
                async def shot(self, what):
                    if shots: os.makedirs(shots, exist_ok=True); await pg.screenshot(path=f'{shots}/{what}-{size}.png')
                def ok(self, good, what): ok(good, f'{size} {name}: {what}')

            s = S()
            try:
                await body(s); s.ok(not errors, errors)
            except Exception as e:
                s.ok(False, f'stopped: {str(e)[:400]}'); await s.shot('stopped-' + name.replace(' ', '-'))
            await ctx.close()

        async def begin(s, exercises=f'{A},{B}'):
            await s.go(f'/workout?selected=Biceps&exercises={exercises}')
            s.ok(await s.count('exercise-timer') == 0, 'no exercise timer before the workout starts')
            await s.tap('workout-start')

        async def going(s):
            await begin(s)
            s.ok(await s.count('exercise-timer') == 1 and await s.count('set-timer') == 0, 'the exercise timer runs, and none between sets before the first set')
            await s.later(60); await s.tap('set-tick-1')
            s.ok(await s.count('set-time-1') == 0, 'the first set has no time')
            await s.near('set-timer', 0, 'starts at the first set'); await s.near('exercise-timer', 60, 'the exercise goes on')
            await s.later(135); await s.fits('between sets'); await s.shot('1-going')
            before = await s.text('set-numbers-2'); await s.tap('set-timer')
            s.ok(await s.text('set-numbers-2') == before and await s.count('set-timer') == 1, 'a tap on a running time changes nothing')
            await s.tap('set-tick-2'); await s.near('set-time-2', 135, 'set 2 keeps its time')
            stands = await s.text('set-time-2'); await s.later(30)
            s.ok(await s.text('set-time-2') == stands, 'a done set stands still')
            # Not done after all, then done again: counted again from set 1.
            await s.tap('set-uncheck-2'); s.ok(await s.count('set-time-2') == 0, 'an unchecked set has no time')
            await s.near('set-timer', 165, 'it runs on from set 1'); await s.tap('set-tick-2'); await s.near('set-time-2', 165, 'checked again')
            # The walk to the next exercise is the next one's.
            at = secs(await s.text('exercise-timer')); await s.later(40); await s.tap('strip-next')
            await s.near('exercise-timer', 40, 'the next exercise starts at the last set'); s.ok(await s.count('set-timer') == 0, 'its first set has no time')
            await s.later(20); await s.tap('set-tick-1'); await s.tap('strip-previous')
            await s.near('exercise-timer', at - 3, 'going back goes on from the time it had')
            await s.later(50); await s.near('exercise-timer', at + 50, 'and adds to it')
            # A restart in the middle.
            was = {tid: secs(await s.text(tid)) for tid in TIMERS}
            await s.page.wait_for_timeout(900); await s.go('/workout')
            for tid in TIMERS: await s.near(tid, was[tid], f'{tid} after a restart')
            await s.tap('strip-next'); await s.later(10); await s.tap('finish-workout')
            done = (await s.kept())['finished'][0]; took = {e['id']: e.get('tookMs', 0) for e in done['exercises']}
            whole = done['finishedAt'] // 1000 - done['startedAt'] // 1000
            s.ok(sum(took.values()) == whole * 1000, f'the exercises add up to the workout: {took}, {whole}')
            s.ok(-3 <= took[A] / 1000 - at <= 12, f'{A} kept its time: {took[A]}')

            # The page after Finish.
            await s.tap('stats-change-times'); await s.shot('2-change-times')
            s.ok(await s.page.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'the sheet fits')
            s.ok(await s.count('times-set-0-1-big') == 0 and await s.count('times-set-0-2-big') == 1, 'boxes for set 2 and not for set 1')
            for big, small, say in (('1', '75', 'go up to 59'), ('0', '0', 'how long'), ('', '', 'how long'), ('25', '0', '24 hours')):
                await s.type('times-total-big', big); await s.type('times-total-small', small); await s.tap('times-save')
                s.ok(say in await s.text('times-problem'), f'{big}:{small} is refused')
            await s.type('times-total-big', '2'); await s.type('times-total-small', '15')
            await s.type('times-set-0-2-big', '99'); await s.type('times-set-0-2-small', '99'); await s.tap('times-save')
            s.ok('go up to 59' in await s.text('times-problem'), '99:99 is refused'); await s.shot('3-wrong')
            await s.type('times-set-0-2-big', '1'); await s.type('times-set-0-2-small', '30'); await s.tap('times-save')
            s.ok(await s.count('change-times') == 0, 'saved and closed')
            s.ok('2 h 15 min' in ' '.join((await s.text('stats-tiles')).split()), 'Stats shows the new total')
            new = (await s.kept())['finished'][0]
            s.ok(new['finishedAt'] - new['startedAt'] == 135 * MIN and new['finishedAt'] == done['finishedAt'], 'the finish stays')
            s.ok(new['exercises'][0]['sets'][1]['betweenMs'] == 90000, 'the set has the typed time')
            s.ok([e.get('tookMs') for e in new['exercises']] == [e.get('tookMs') for e in done['exercises']], 'the exercises stay as they were')
            s.ok([[(r['weight'], r['reps'], r['done']) for r in e['sets']] for e in new['exercises']] == [[(r['weight'], r['reps'], r['done']) for r in e['sets']] for e in done['exercises']], 'the sets stay as they were')
            await s.tap('stats-change-times-undo'); s.ok((await s.kept())['finished'][0] == done, 'Undo puts every time back')
            await s.tap('stats-change-times'); await s.type('times-total-big', '2'); await s.type('times-total-small', '15'); await s.tap('times-save')

            # Later, from its day on Home, after a restart.
            await s.page.wait_for_timeout(900); await s.go('/'); await s.tap('week-day-0')
            s.ok('135 min' in await s.text('day-total-0'), f'the day shows the total: {await s.text("day-total-0")}')
            s.ok(await s.count(f'day-time-{A}') == 1, 'and the time of an exercise, at its right'); await s.all('day-detail').first.scroll_into_view_if_needed(); await s.shot('4-day')
            await s.tap('day-times-0'); await s.type('times-exercise-0-big', '12'); await s.type('times-exercise-0-small', '5')
            await s.page.keyboard.press('Escape'); await s.page.wait_for_timeout(300)
            s.ok('not saved' in await s.text('times-message'), 'leaving asks first')
            await s.type('times-exercise-1-big', ''); await s.type('times-exercise-1-small', ''); await s.tap('times-save')
            s.ok(await s.text(f'day-time-{A}') == '12:05' and await s.count(f'day-time-{B}') == 0, 'one time changed and one taken away')
            await s.go('/'); last = (await s.kept())['finished'][0]
            s.ok(last['exercises'][0]['tookMs'] == 725000 and 'tookMs' not in last['exercises'][1] and last['finishedAt'] - last['startedAt'] == 135 * MIN, 'still there after a restart')

        async def reopened(s):
            await begin(s); await s.later(60); await s.tap('set-tick-1'); await s.later(60); await s.tap('set-tick-2'); await s.tap('strip-next'); await s.later(5); await s.tap('finish-workout')
            await s.tap('stats-change-times'); await s.type('times-exercise-0-big', '10'); await s.type('times-exercise-0-small', '0'); await s.type('times-set-0-2-big', '3'); await s.type('times-set-0-2-small', '0'); await s.tap('times-save')
            await s.tap('stats-reopen' if await s.count('stats-reopen') else 'stats-undo')
            while await s.count('strip-previous') and A != (await s.kept())['currentExercise']: await s.tap('strip-previous')
            await s.near('exercise-timer', 600, 'goes on from the typed time', 20)
            s.ok(await s.text('set-time-2') == '3:00', 'the typed set time stays')
            s.ok(await s.count('stats-change-times') == 0, 'no editing while it is going')
            await s.later(30); await s.tap('set-tick-3'); await s.tap('strip-next'); await s.tap('finish-workout')
            done = (await s.kept())['finished']; s.ok(len(done) == 1 and 630 <= done[0]['exercises'][0]['tookMs'] / 1000 <= 655, f'the new time is added: {done[0]["exercises"][0].get("tookMs")}')
            # Another day: the times go along.
            await s.tap('stats-change-day'); await s.tap('stats-change-day-2027-01-03')
            moved = (await s.kept())['finished'][0]; by = done[0]['finishedAt'] - moved['finishedAt']
            s.ok(by == 86400000 and moved['startedAt'] == done[0]['startedAt'] - by and moved['exercises'][0]['sets'][0]['doneAt'] == done[0]['exercises'][0]['sets'][0]['doneAt'] - by, 'moved to the day before, with its sets')
            s.ok(moved['exercises'][0]['tookMs'] == done[0]['exercises'][0]['tookMs'], 'and the same times')

        async def older(s):
            # Saved before the app kept these times, one with a long swim typed in and one with no start.
            await begin(s, A); now = await s.page.evaluate('Date.now()')
            sets = [{'weight': 50, 'reps': 10, 'done': True}] * 3
            old = lambda ago, **more: {'name': '', 'groups': ['Arms'], 'finishedAt': now - ago * MIN, 'units': 'lb', 'exercises': [{'id': A, 'name': 'Barbell Curl', 'sets': sets}], **more}
            swim = old(30, startedAt=now - 40 * MIN); swim['exercises'] = swim['exercises'] + [{'id': SWIM, 'name': 'Swim', 'sets': [{'weight': 0, 'reps': 0, 'done': True, 'minutes': 50}]}]
            await s.put(lambda work: (work.update(finished=[swim, old(200)], startedAt=now - 20 * MIN, lastEntryAt=now - 2 * MIN, sets={A: sets[:2] + [{'weight': 50, 'reps': 10, 'done': False}]}), work.pop('exerciseClock', None)))
            await s.go('/workout'); await s.near('exercise-timer', 120, 'a workout going at the update counts from its last set', 20)
            s.ok(await s.count('set-timer') == 0 and await s.count('set-time-2') == 0, 'and its sets show no made-up times')
            await s.go('/'); await s.tap('week-day-0')
            s.ok(await s.count(f'day-time-{A}') == 0, 'older workouts show no made-up times')
            totals = [await s.text('day-total-0'), await s.text('day-total-1')]; s.ok('50 min' in totals[0], f'the swim counts: {totals}')
            await s.tap('day-times-0'); s.ok(await s.all('times-total-small').first.input_value() == '50' and await s.all('times-exercise-0-big').first.input_value() == '', 'the total it shows, and empty boxes')
            await s.type('times-total-small', '20'); await s.tap('times-save'); s.ok('20 min' in await s.text('day-total-0'), 'a typed total is shown as typed')
            await s.tap('day-times-1'); s.ok(await s.all('times-total-big').first.input_value() == '', 'never timed: empty')
            await s.type('times-set-0-2-small', '45'); await s.tap('times-save')
            s.ok(await s.text('day-total-1') == totals[1] and (await s.kept())['finished'][1]['exercises'][0]['sets'][1].get('betweenMs') == 45000, 'a missing time typed in, and the total stays')

        async def away(s):
            await begin(s); await s.later(30); await s.tap('set-tick-1'); await s.later(10)
            await s.page.evaluate("Object.defineProperty(document, 'visibilityState', {configurable: true, get: () => window.away ? 'hidden' : 'visible'}); window.away = true; document.dispatchEvent(new Event('visibilitychange'))")
            was = [secs(await s.text(t)) for t in TIMERS]; await s.page.clock.run_for(5000)
            s.ok([secs(await s.text(t)) for t in TIMERS] == was, 'all stand still in the background'); await s.page.clock.fast_forward(600000)
            await s.page.evaluate("window.away = false; document.dispatchEvent(new Event('visibilitychange'))"); await s.page.wait_for_timeout(200)
            went = [secs(await s.text(t)) - n for t, n in zip(TIMERS, was)]; s.ok(len(set(went)) == 1 and 605 <= went[0] <= 620, f'all right on coming back: {went}')
            await s.later(3600); await s.fits('past an hour'); await s.shot('5-past-an-hour')

        async def same_rate(s, length):
            # Every change of every timer, with the moment it was drawn, on the real clock.
            await begin(s); await s.page.wait_for_timeout(1300); await s.tap('set-tick-1'); await s.page.wait_for_timeout(700)
            await s.page.evaluate('''(ids) => { window.seen = Object.fromEntries(ids.map((id) => [id, []]));
                for (const id of ids) { const e = [...document.querySelectorAll(`[data-testid="${id}"]`)].find((x) => x.offsetParent); window.seen[id].push([Date.now(), e.textContent]);
                new MutationObserver(() => window.seen[id].push([Date.now(), e.textContent])).observe(e, {characterData: true, childList: true, subtree: true}); } }''', list(TIMERS))
            await s.page.wait_for_timeout(length * 1000)
            seen = await s.page.evaluate('window.seen'); ticks = {t: seen[t][1:] for t in TIMERS}
            n = min(len(v) for v in ticks.values())
            s.ok(n >= length - 1 and len({len(v) for v in ticks.values()}) == 1, f'the same number of ticks in {length} seconds: {[len(v) for v in ticks.values()]}')
            for t in TIMERS:
                steps = [secs(b[1]) - secs(a[1]) for a, b in zip(seen[t], seen[t][1:])]; s.ok(set(steps) == {1}, f'{t}: one second at a time')
                real = (ticks[t][n - 1][0] - ticks[t][0][0]) / 1000; moved = secs(ticks[t][n - 1][1]) - secs(ticks[t][0][1])
                s.ok(abs(real - moved) < 0.3, f'{t} moved {moved} in {real} real seconds'); print(f'{t}: {moved} seconds in {real:.2f} real seconds')
            apart = max(max(ticks[t][i][0] for t in TIMERS) - min(ticks[t][i][0] for t in TIMERS) for i in range(n)); s.ok(apart <= 50, f'they change together: at most {apart} ms apart'); print(f'at most {apart} ms apart')

        for _ in range(reps):
            if REAL: await scenario('same rate', lambda s: same_rate(s, REAL), clock=False); continue
            jobs = [scenario('going', going), scenario('reopened', reopened), scenario('older', older), scenario('away', away), scenario('same rate', lambda s: same_rate(s, 20), clock=False)]
            await asyncio.gather(*jobs[:3]); await asyncio.gather(*jobs[3:])
        await b.close()


def unit():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); src = os.path.join(root, 'src')
    with tempfile.TemporaryDirectory() as out:
        subprocess.run(['node', os.path.join(root, 'node_modules/typescript/bin/tsc'), '--target', 'es2022', '--module', 'commonjs', '--noCheck', '--ignoreConfig', '--skipLibCheck',
                        '--rootDir', src, '--outDir', out, os.path.join(src, 'workout/times.test.ts')], cwd=root)
        r = subprocess.run(['node', '--test', os.path.join(out, 'workout/times.test.js')], capture_output=True, text=True)
        ok(r.returncode == 0, 'unit test: ' + r.stdout[-800:])


if not REAL: unit()
size = sys.argv[1] if len(sys.argv) > 1 else 'pixel'
asyncio.run(run(size, int(sys.argv[2]) if len(sys.argv) > 2 else 1, sys.argv[3] if len(sys.argv) > 3 else ''))
print(f'{size}: {checks} checks, {len(fails)} failed')
sys.exit(1 if fails else 0)
