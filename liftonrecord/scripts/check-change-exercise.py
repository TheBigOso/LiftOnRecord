"""Checks changing an exercise to the right one with its sets kept (GYM-463, issue 1214).

1. Unit tests, with `node --test`.
2. In Chrome, with saving on (`?save=on`): during a workout (cancel, change, undo, restart, one already in the workout),
   on the page after Finish, and from the workout's day on Workout history.

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8343
Then, once per size, with how many times to repeat, and optionally a folder for screenshots:
    GYM_BASE=http://localhost:8343 python3 scripts/check-change-exercise.py phone 1
"""
import asyncio
import os
import re
import shutil
import subprocess
import sys
import tempfile

from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
TEST = 'workout/change-exercise.test'
BASE = os.environ.get('GYM_BASE', 'http://localhost:8343')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
P, W, HI = (f'[data-testid="screen-{n}"]' for n in ('4', '5', '3a'))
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
    out = tempfile.mkdtemp(prefix='gym-change-')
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
        await pg.wait_for_timeout(350)


async def text(pg, tid, root='', wait=4000):
    e = await el(pg, tid, root, wait)
    return (await e.inner_text()).strip() if e else ''


async def go(pg, where, query=''):
    await pg.goto(f'{BASE}{where}?save=on&history=0{"&" + query if query else ""}', wait_until='networkidle')
    await pg.wait_for_timeout(600)


async def kept(pg):
    """The copy kept on the device: the sets and picks of the workout going on, and the finished workouts."""
    await pg.wait_for_timeout(900)
    return await pg.evaluate("""()=>{const look=(v,depth)=>{if(depth>5)return null;
        if(typeof v==='string'){if(!/^[{\\["]/.test(v))return null;try{return look(JSON.parse(v),depth+1)}catch{return null}}
        if(!v||typeof v!=='object')return null;
        if(v.workout&&v.session)return {sets:v.workout.sets,picks:v.session.pickedExercises,finished:v.workout.finished};
        for(const x of Object.values(v)){const got=look(x,depth+1);if(got)return got}return null};
        return look({...localStorage},0)}""")


def brief(rows):
    return [(r['weight'], r['reps'], r['done']) for r in rows or []]


async def change_to(pg, exercise, name):
    await (await el(pg, 'change-find')).fill(name)
    await pg.wait_for_timeout(200)
    await tap(pg, f'change-to-{exercise}')


async def log(pg, number, weight, reps, done=True):
    if await (await el(pg, f'set-{number}', W)).get_attribute('aria-expanded') != 'true':
        await tap(pg, f'set-{number}', W)
    await (await el(pg, f'set-weight-{number}', W)).fill(weight)
    await (await el(pg, f'set-reps-{number}', W)).fill(reps)
    if done:
        await tap(pg, f'set-done-{number}', W)


async def run(size, reps, shots):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox'], executable_path=os.environ.get('GYM_CHROME') or None, channel=None if os.environ.get('GYM_CHROME') else 'chrome')
        errs = []

        async def shot(pg, name, tid=None):
            if shots:
                if tid and (e := await el(pg, tid)):
                    await e.evaluate("e => e.scrollIntoView({block: 'center'})")
                await pg.wait_for_timeout(500)
                await pg.screenshot(path=os.path.join(shots, f'{name}-{size}.png'))

        for _ in range(reps):
            ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if shots else 1)
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            await go(pg, '/pick-exercises', 'selected=Chest&step=exercises&noAds=1')
            ids = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="ex-pick-"]')].map(e=>e.dataset.testid.slice(8))""")
            wrong, other = ids[0], ids[1]
            await tap(pg, f'ex-pick-{wrong}', P)
            await tap(pg, f'ex-pick-{other}', P)
            await tap(pg, 'lets-go', P)
            wrong_name = await text(pg, 'exercise-name', W)
            await log(pg, 1, '155', '8')
            await log(pg, 2, '165', '6')
            await log(pg, 3, '170', '5', done=False)
            was = await kept(pg)
            ok(brief(was['sets'][wrong])[:3] == [(155, 8, True), (165, 6, True), (170, 5, False)], f'logged: {brief(was["sets"].get(wrong))}')
            await pg.evaluate("document.querySelector('[data-testid=\"screen-5\"] [data-testid=\"exercise-change\"]').scrollIntoView({block:'center'})")
            await shot(pg, '01-exercise-page', 'exercise-name')

            # ---- closing the list changes nothing
            await tap(pg, 'exercise-change', W)
            ok(await el(pg, f'change-to-{wrong}', wait=300) is None, 'the wrong exercise itself is in the list')
            await shot(pg, '02-pick-the-right-one')
            await (await el(pg, 'change-find')).fill('zzzz')
            ok('No exercises match' in await text(pg, 'change-none'), 'no line when nothing matches')
            await tap(pg, 'change-close')
            now = await kept(pg)
            ok(now['sets'] == was['sets'] and now['picks'] == was['picks'], 'closing the list changed the workout')

            # ---- change, found by its name
            await tap(pg, 'exercise-change', W)
            await el(pg, 'change-scroll')
            offered = await pg.evaluate("()=>[...document.querySelectorAll('[data-testid^=\"change-to-\"]')].map(e=>e.dataset.testid.slice(10))")
            right = next(i for i in offered if i not in (wrong, other))
            right_name = (await (await el(pg, f'change-to-{right}')).get_attribute('aria-label')).split('. ')[0]
            await (await el(pg, 'change-find')).fill(right_name)
            await tap(pg, f'change-to-{right}')
            ok(await text(pg, 'exercise-name', W) == right_name, 'the page does not show the right exercise')
            now = await kept(pg)
            ok(now['picks'] == [right, other], f'picks after the change: {now["picks"]}')
            ok(now['sets'].get(right) == was['sets'][wrong] and wrong not in now['sets'], f'sets after the change: {now["sets"]}')
            ok(now['sets'].get(other) == was['sets'].get(other), 'the other exercise changed')
            ok(wrong_name in await text(pg, 'exercise-changed', W), 'no line says what changed')
            await pg.evaluate("document.querySelector('[data-testid=\"screen-5\"] [data-testid=\"exercise-name\"]').scrollIntoView({block:'center'})")
            await shot(pg, '03-changed', 'exercise-name')

            # ---- Undo, then again; a set logged after it takes Undo away
            await tap(pg, 'exercise-changed-undo', W)
            now = await kept(pg)
            ok(now['picks'] == was['picks'] and now['sets'] == was['sets'], 'Undo did not put everything back')
            ok(await text(pg, 'exercise-name', W) == wrong_name, 'Undo does not show the exercise again')
            await tap(pg, 'exercise-change', W)
            await change_to(pg, right, right_name)
            await log(pg, 3, '170', '5')
            ok(await el(pg, 'exercise-changed', W, 300) is None, 'Undo is still there after a new set')

            # ---- still there after opening the app again
            await kept(pg)
            await go(pg, '/workout')
            ok(await text(pg, 'exercise-name', W) == right_name, 'after a restart: ' + await text(pg, 'exercise-name', W))
            ok(brief((await kept(pg))['sets'][right])[:3] == [(155, 8, True), (165, 6, True), (170, 5, True)], 'the sets after a restart')

            # ---- one that is already in the workout: asks, then puts them together
            await tap(pg, 'strip-next', W)
            await log(pg, 1, '50', '12')
            await tap(pg, 'exercise-change', W)
            await change_to(pg, right, right_name)
            await shot(pg, '04-already-there')
            await tap(pg, 'change-join-no')
            ok(await el(pg, 'change-find') is not None, 'Pick another exercise does not go back to the list')
            await change_to(pg, right, right_name)
            await tap(pg, 'change-join-yes')
            now = await kept(pg)
            ok(now['picks'] == [right], f'picks after joining: {now["picks"]}')
            ok([r[0] for r in brief(now['sets'][right]) if r[2]] == [155, 165, 170, 50], f'sets after joining: {brief(now["sets"][right])}')
            await tap(pg, 'exercise-changed-undo', W)
            ok((await kept(pg))['picks'] == [right, other], 'Undo after joining')

            # ---- Finish, then change one on that page
            if await el(pg, 'finish-workout', W, 500) is None:
                await tap(pg, 'strip-next', W)
            await tap(pg, 'finish-workout', W)
            await pg.wait_for_timeout(500)
            done = (await kept(pg))['finished'][0]
            ok([e['id'] for e in done['exercises']] == [right, other], f'finished: {[e["id"] for e in done["exercises"]]}')
            await shot(pg, '05-after-finish', 'stats-change-exercise')
            await tap(pg, 'stats-change-exercise')
            await shot(pg, '06-which-one')
            await tap(pg, f'change-from-{right}')
            await change_to(pg, wrong, wrong_name)
            now = (await kept(pg))['finished']
            ok(len(now) == 1 and [e['id'] for e in now[0]['exercises']] == [wrong, other] and now[0]['exercises'][0]['sets'] == done['exercises'][0]['sets'], f'finished workout after the change: {now}')
            ok(now[0]['exercises'][0]['name'] == wrong_name and now[0]['finishedAt'] == done['finishedAt'], 'its name or its date')
            await tap(pg, 'stats-change-exercise-changed-undo')
            ok((await kept(pg))['finished'][0] == done, 'Undo on a finished workout')

            # ---- Reopen after a change: the sets come back under the right one
            await tap(pg, 'stats-change-exercise')
            await tap(pg, f'change-from-{right}')
            await change_to(pg, wrong, wrong_name)
            await tap(pg, 'stats-reopen')
            now = await kept(pg)
            ok(now['picks'] == [wrong, other] and now['sets'][wrong] == done['exercises'][0]['sets'], f'reopened: {now["picks"]}')
            if await el(pg, 'finish-workout', W, 500) is None:
                await tap(pg, 'strip-next', W)
            await tap(pg, 'finish-workout', W)
            await tap(pg, 'stats-done')

            # ---- later, from its day on Workout history
            await kept(pg)
            day = await pg.evaluate("()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}")
            await go(pg, '/history', f'day={day}')
            await tap(pg, 'day-change-exercise-0', HI)
            await tap(pg, f'change-from-{wrong}')
            await change_to(pg, right, right_name)
            await shot(pg, '07-on-its-day', 'day-change-exercise-0')
            await kept(pg)
            await go(pg, '/history', f'day={day}')
            there = await text(pg, 'day-detail', HI)
            ok(right_name in there and wrong_name not in there.split('\n'), f'its day after a restart: {there!r}')

            # ---- "last time" follows: the right exercise starts with those sets, the wrong one without
            await go(pg, '/pick-exercises', 'selected=Chest&step=exercises&noAds=1')
            await (await el(pg, 'find-exercise', P)).fill(right_name)
            await tap(pg, f'ex-pick-{right}', P)
            await (await el(pg, 'find-exercise', P)).fill(wrong_name)
            await tap(pg, f'ex-pick-{wrong}', P)
            await tap(pg, 'lets-go', P)
            now = (await kept(pg))['sets']
            ok([r[0] for r in brief(now[right])][:3] == [155, 165, 170], f'last time of the right one: {brief(now[right])}')
            ok(all(r[0] == 0 for r in brief(now[wrong])), f'last time of the wrong one: {brief(now[wrong])}')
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
