"""Checks the workout timer beside the profile icon (GYM-473, issue 1224). In Chrome, with saving on (`?save=on`).

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8102
Then, once per size, with how many times to repeat, and optionally a folder for screenshots:
    GYM_BASE=http://localhost:8102 python3 scripts/check-workout-timer.py pixel 1
"""
import asyncio, json, os, subprocess, sys, tempfile, time
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8102')
SIZES = {'narrow': (360, 740), 'pixel': (412, 892), 'tablet': (820, 1180), 'desktop': (1440, 900)}
KEY, LIFT = 'gymbro.save.meta', 'barbell-curl'
MIN, HOUR = 60000, 3600000
fails, checks = [], 0


def seconds(text):
    total = 0
    for part in text.split(':'): total = total * 60 + int(part)
    return total


async def run(size, reps, shots):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])

        async def scenario(name, body):
            ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=size in ('narrow', 'pixel'))
            ctx.set_default_timeout(12000)
            pg = await ctx.new_page(); errors = []
            pg.on('pageerror', lambda e: errors.append(str(e)[:200]))

            class A:
                page = pg
                def all(self, tid): return pg.locator(f'[data-testid="{tid}"]').locator('visible=true')
                async def count(self, tid): return await self.all(tid).count()
                async def tap(self, tid): await self.all(tid).first.click(); await pg.wait_for_timeout(450)
                async def go(self, path='/'):
                    await pg.goto(f'{BASE}{path}{"&" if "?" in path else "?"}save=on&noAds=1', wait_until='networkidle'); await pg.wait_for_timeout(500)
                async def time(self): return await self.all('workout-timer').first.inner_text()
                async def kept(self): return json.loads(json.loads(await pg.evaluate('k => localStorage.getItem(k)', KEY))['loop'])
                async def put(self, change):
                    outer = json.loads(await pg.evaluate('k => localStorage.getItem(k)', KEY)); loop = json.loads(outer['loop'])
                    change(loop); outer['loop'] = json.dumps(loop)
                    await pg.goto(BASE + '/favicon.ico'); await pg.evaluate('([k, v]) => localStorage.setItem(k, v)', [KEY, json.dumps(outer)])
                async def started(self, ago, last=None):
                    now = int(time.time() * 1000)
                    await self.put(lambda loop: loop['workout'].update(startedAt=now - ago, lastEntryAt=0 if last is None else now - last))
                async def near(self, ago, what):
                    text = await self.time()
                    self.ok(0 <= seconds(text) - ago / 1000 <= 20, f'{what}: {text}')
                async def fits(self, what):
                    self.ok(await pg.evaluate('document.documentElement.scrollWidth <= innerWidth'), f'{what}: nothing scrolls sideways')
                    clock = await self.all('workout-timer').first.bounding_box()
                    self.ok(clock['x'] + clock['width'] <= w, f'{what}: the timer is on the screen')
                    for tid in ('profile-button', 'back-button', 'change-muscles', 'menu-button'):
                        bar = pg.locator(f'[data-testid="top-bar"] [data-testid="{tid}"]').locator('visible=true')
                        if await bar.count() == 0: continue
                        box = await bar.first.bounding_box()
                        self.ok(box['x'] + box['width'] <= clock['x'] + 0.5 or clock['x'] + clock['width'] <= box['x'] + 0.5, f'{what}: the timer is clear of {tid}')
                        if tid == 'profile-button': self.ok(0 <= box['x'] - clock['x'] - clock['width'] <= 12, f'{what}: right beside the icon')
                        cut = await bar.first.evaluate('e => [...e.querySelectorAll("*")].some(x => x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).textOverflow === "ellipsis")')
                        self.ok(not cut, f'{what}: the words of {tid} are not cut')
                async def shot(self, what):
                    if shots: os.makedirs(shots, exist_ok=True); await pg.screenshot(path=f'{shots}/{what}-{size}.png')
                def ok(self, good, what):
                    global checks
                    checks += 1
                    if not good: fails.append(what); print('FAIL', f'{size} {name}: {what}', flush=True)

            a = A()
            try:
                await body(a)
                a.ok(not errors, errors)
            except Exception as e:
                a.ok(False, f'stopped: {str(e)[:300]}'); await a.shot('stopped-' + name.replace(' ', '-'))
            await ctx.close()

        ready = f'/workout?selected=Biceps&exercises={LIFT}'

        async def begin(a):
            await a.go(ready); await a.tap('workout-start')

        async def start_to_finish(a):
            await a.go(ready)
            a.ok(await a.count('workout-timer') == 0, 'no timer before the workout starts')
            await a.tap('workout-start')
            a.ok(await a.count('workout-timer') == 1, 'one timer once it starts')
            first = seconds(await a.time()); a.ok(first <= 3, f'starts at zero, not {first}')
            await a.page.wait_for_timeout(3000)
            went = seconds(await a.time()) - first; a.ok(2 <= went <= 4, f'3 seconds later it moved {went}')
            await a.fits('just started'); await a.shot('1-started')
            await a.started(42 * MIN + 18000); await a.go('/workout')
            await a.near(42 * MIN + 18000, 'goes on from the real start after a restart'); await a.fits('42 minutes'); await a.shot('2-42-minutes')
            a.ok(await a.all('workout-timer').first.get_attribute('aria-label') == 'Workout time, 42 minutes', 'a screen reader hears minutes')
            await a.started(72 * MIN + 34000); await a.go('/workout')
            await a.near(72 * MIN + 34000, 'past an hour'); await a.fits('past an hour'); await a.shot('3-past-an-hour')
            await a.go('/'); await a.near(72 * MIN + 34000, 'on Home'); await a.fits('Home'); await a.shot('4-home')
            await a.go('/workout')
            if await a.count('back-button'):
                await a.tap('back-button'); await a.near(72 * MIN + 34000, 'on Pick exercises'); await a.fits('Pick exercises'); await a.shot('5-pick')
            await a.go('/workout'); await a.tap('finish-workout')
            a.ok(await a.count('workout-timer') == 0, 'gone after Finish')
            await a.go('/'); a.ok(await a.count('workout-timer') == 0, 'still gone on Home after a restart')

        async def closes_by_itself(a):
            await begin(a); await a.started(9 * HOUR, 7 * HOUR); await a.go('/workout')
            await a.near(9 * HOUR, 'past 8 hours, last set 7 hours ago, it goes on')
            await a.started(9 * HOUR, 8 * HOUR + MIN); await a.go('/')
            a.ok(await a.count('workout-timer') == 0 and not (await a.kept())['session']['workoutInProgress'], 'gone when the workout closed by itself')

        async def clock_moved(a):
            await begin(a); await a.started(-5 * MIN); await a.go('/workout')
            a.ok(await a.time() == '0:00', 'a clock moved back shows 0:00')

        async def coming_back(a):
            # The phone is locked for 10 minutes: no seconds run, and it is right at once on coming back.
            await a.page.clock.install(); await begin(a)
            await a.page.evaluate("Object.defineProperty(document, 'visibilityState', {configurable: true, get: () => window.away ? 'hidden' : 'visible'}); window.away = true; document.dispatchEvent(new Event('visibilitychange'))")
            before = await a.time(); await a.page.clock.run_for(5000); a.ok(await a.time() == before, 'stands still in the background')
            await a.page.clock.fast_forward(10 * MIN)
            await a.page.evaluate("window.away = false; document.dispatchEvent(new Event('visibilitychange'))"); await a.page.wait_for_timeout(200)
            a.ok(10 * 60 <= seconds(await a.time()) <= 10 * 60 + 15, f'right on coming back: {await a.time()}')

        for _ in range(reps):
            await scenario('start to finish', start_to_finish)
            await scenario('closes by itself', closes_by_itself)
            await scenario('clock moved back', clock_moved)
            await scenario('coming back', coming_back)
        await b.close()


def unit():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); src = os.path.join(root, 'src')
    with tempfile.TemporaryDirectory() as out:
        subprocess.run(['node', os.path.join(root, 'node_modules/typescript/bin/tsc'), '--target', 'es2022', '--module', 'commonjs', '--noCheck', '--ignoreConfig', '--skipLibCheck',
                        '--rootDir', src, '--outDir', out, os.path.join(src, 'workout/workout-time.test.ts')], cwd=root)
        r = subprocess.run(['node', '--test', os.path.join(out, 'workout/workout-time.test.js')], capture_output=True, text=True)
        ok(r.returncode == 0, 'unit test: ' + r.stdout[-800:])


def ok(good, what):
    global checks
    checks += 1
    if not good: fails.append(what); print('FAIL', what, flush=True)


unit()
size = sys.argv[1] if len(sys.argv) > 1 else 'pixel'
asyncio.run(run(size, int(sys.argv[2]) if len(sys.argv) > 2 else 1, sys.argv[3] if len(sys.argv) > 3 else ''))
print(f'{size}: {checks} checks, {len(fails)} failed')
sys.exit(1 if fails else 0)
