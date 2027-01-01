"""Checks that the loop is kept on the device (GYM-315, issue 1036): close the app, open it again, and the
workout, its sets, reps and weights, the workout in progress, the standard sets and reps and the planned days are
all still there.

Two parts, and the first needs no browser:
1. The shape of what is saved: compiles src/save/saved-shape.test.ts (the way scripts/check-back-trail.py does)
   and runs it with `node --test`.
2. The real proof, in Chrome: a workout is finished, THE PAGE IS OPENED AGAIN FROM SCRATCH, and the workout is
   found on its own day in the Home calendar with the right sets, reps and weights. The same for a workout left in
   progress, for the standard sets and reps, and for a day planned on the calendar. Opening the page again is a
   full document load, so every module starts over and nothing is left in memory: on the web that is closing and
   reopening the app. Every page is opened with `?save=on`, because a build made for the check scripts keeps
   saving off by default so that every check written before GYM-315 still starts on a fresh app.

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8341
Then run, once per size, with how many times to repeat:
    GYM_BASE=http://localhost:8341 python3 scripts/check-save-on-device.py phone 1
Optional third argument: a folder to write screenshots into.
Prints the number of checks and every failure.
"""
import asyncio
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

from playwright.async_api import async_playwright

from keep_typed import keep_typed
from last_exercise import to_last_exercise

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
TESTS = [os.path.join('save', name) for name in ('saved-shape.test.ts', 'saver.test.ts')] + [os.path.join('pick', 'saved', 'samples.test.ts')]

BASE = os.environ.get('GYM_BASE', 'http://localhost:8341')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
H = '[data-testid="screen-1"]'
P = '[data-testid="screen-4"]'
W = '[data-testid="screen-5"]'
S = '[data-testid="screen-6"]'
ON = 'save=on'

checks = 0
fails = []


def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg)


# ---- part 1: the shape of what is saved ---------------------------------------------------------------------


def compile_to(out):
    config = {
        'compilerOptions': {
            'target': 'es2022', 'module': 'nodenext', 'moduleResolution': 'nodenext', 'rootDir': SRC, 'outDir': out,
            'noCheck': True, 'isolatedModules': True, 'skipLibCheck': True, 'esModuleInterop': True,
            'paths': {'@/*': [os.path.join(SRC, '*')]},
        },
        'files': [os.path.join(SRC, t) for t in TESTS],
    }
    path = os.path.join(out, 'tsconfig.json')
    with open(path, 'w') as f:
        json.dump(config, f)
    tsc = os.path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc')
    r = subprocess.run(['node', tsc, '-p', path], capture_output=True, text=True, cwd=ROOT)
    ok(r.returncode == 0, 'compile failed: ' + r.stdout[-2000:] + r.stderr[-2000:])
    if r.returncode == 0:
        unalias(out)
    return r.returncode == 0


def unalias(out):
    """require("@/a/b") becomes a relative path, because node does not know the alias."""
    for folder, _, names in os.walk(out):
        for name in names:
            if not name.endswith('.js'):
                continue
            path = os.path.join(folder, name)
            with open(path) as f:
                text = f.read()

            def swap(m):
                target = os.path.join(out, m.group(2))
                rel = os.path.relpath(target, folder).replace(os.sep, '/')
                return f'{m.group(1)}{rel if rel.startswith(".") else "./" + rel}{m.group(3)}'

            changed = re.sub(r'(require\(["\'])@/([^"\']+)(["\']\))', swap, text)
            if changed != text:
                with open(path, 'w') as f:
                    f.write(changed)


def shape_tests(times):
    global checks
    out = tempfile.mkdtemp(prefix='gym-save-shape-')
    passed = 0
    try:
        if not compile_to(out):
            return 0
        files = [os.path.join(out, t[:-3] + '.js') for t in TESTS]
        for i in range(times):
            r = subprocess.run(['node', '--test', '--test-reporter=tap'] + files, capture_output=True, text=True, cwd=out)
            got = int((re.search(r'^# pass (\d+)', r.stdout, re.M) or [0, 0])[1])
            bad = int((re.search(r'^# fail (\d+)', r.stdout, re.M) or [0, 0])[1])
            passed += got
            checks += got
            ok(r.returncode == 0 and bad == 0 and got > 0, f'shape tests run {i + 1}: {bad} failed\n' + r.stdout[-3000:])
    finally:
        shutil.rmtree(out, ignore_errors=True)
    return passed


# ---- part 2: the real proof, in a browser -------------------------------------------------------------------


async def el(pg, tid, root='', wait=2500):
    waited = 0
    sel = f'{root} [data-testid="{tid}"]' if root else f'[data-testid="{tid}"]'
    while True:
        for e in reversed(await pg.query_selector_all(sel)):
            if await e.is_visible():
                return e
        if waited >= wait:
            return None
        await pg.wait_for_timeout(120)
        waited += 120


async def shown(pg, tid, root='', wait=2500):
    return (await el(pg, tid, root, wait)) is not None


async def absent(pg, tid, root=''):
    return (await el(pg, tid, root, 500)) is None


async def tap(pg, tid, root=''):
    if 'finish-workout' in tid: await to_last_exercise(pg)
    e = await el(pg, tid, root)
    if not e:
        return False
    # A set that is already open stays open (the one up next opens by itself, GYM-343).
    if re.fullmatch(r'set-\d+', tid) and await e.get_attribute('aria-expanded') == 'true': return True
    await e.scroll_into_view_if_needed()
    await e.click()
    await keep_typed(pg, tid)
    await pg.wait_for_timeout(300)
    return True


async def text(pg, tid, root=''):
    e = await el(pg, tid, root)
    return (await e.inner_text()).strip() if e else None


async def path(pg):
    return await pg.evaluate('location.pathname')


async def on(pg, p, wait=3000):
    waited = 0
    while await path(pg) != p:
        if waited >= wait:
            return False
        await pg.wait_for_timeout(120)
        waited += 120
    return True


async def open_app(pg, where='/', query=''):
    """Opens the app from scratch: a full document load, so nothing is left in memory from the last screen.

    On the web this is closing the app and opening it again. Every address carries ?save=on.
    """
    join = '&' if query else ''
    await pg.goto(f'{BASE}{where}?{ON}{join}{query}', wait_until='networkidle')
    await pg.wait_for_timeout(800)


async def settle(pg):
    """Waits past the settle time the saving waits (200 ms), so the copy is written before the app is closed."""
    await pg.wait_for_timeout(700)


async def fill(pg, tid, value, root=''):
    e = await el(pg, tid, root)
    if not e:
        return False
    await e.scroll_into_view_if_needed()
    await e.fill(value)
    await pg.wait_for_timeout(200)
    return True


async def log_set(pg, weight, reps):
    """Opens set 1 of the exercise showing, types a weight and reps, and checks it off."""
    await tap(pg, 'set-1', W)
    await fill(pg, 'set-weight-1', weight, W)
    await fill(pg, 'set-reps-1', reps, W)
    await tap(pg, 'set-done-1', W)


async def pick_and_start(pg, picks=2):
    """Picks exercises and starts the workout, the way the loop runs today (GYM-302, GYM-309)."""
    await open_app(pg, '/pick-exercises', 'selected=Chest&step=exercises&noAds=1')
    # Finish leaves today's picks where they are on purpose (src/workout/store.ts), and now they come back from the
    # device too, so this starts each workout from none picked rather than toggling the same ones off again.
    await tap(pg, 'clear-picks', P)
    ids = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="ex-pick-"]')].map(e=>e.dataset.testid.slice(8))""")
    ids = ids[:picks]
    for i in ids:
        await tap(pg, f'ex-pick-{i}', P)
    await tap(pg, 'lets-go', P)
    await pg.wait_for_timeout(500)
    ok(await on(pg, '/workout'), f'the workout did not start: {await path(pg)}')
    return ids


async def today_cell(pg):
    """Which of the seven week cells is today. Its spoken name is the only one that says ", today,"."""
    return await pg.evaluate("""()=>{const all=[...document.querySelectorAll('[data-testid^="week-day-"]')].filter(e=>/^week-day-\\d+$/.test(e.dataset.testid));const i=all.findIndex(e=>(e.getAttribute('aria-label')||'').includes(', today,'));return i<0?-1:Number(all[i].dataset.testid.split('-')[2])}""")


async def day_has_workout(pg, index):
    """True when that week cell carries the dot that marks a workout done on it."""
    if index < 0:
        return False
    return await pg.evaluate("""(i)=>!!document.querySelector('[data-testid="week-day-'+i+'-dot"]')""", index)


async def planned_cell(pg):
    """The index of the week cell marked as planned."""
    return await pg.evaluate("""()=>{const all=[...document.querySelectorAll('[data-testid^="week-day-"][data-testid$="-planned"]')];return all.length?Number(all[0].dataset.testid.split('-')[2]):-1}""")


async def day_lines(pg, index):
    """Opens a day of the week calendar and gives back what its card says, exercise by exercise."""
    await tap(pg, f'week-day-{index}')
    await pg.wait_for_timeout(400)
    if not await shown(pg, 'day-sheet'):
        return None
    return await pg.evaluate("""()=>{const rows=[...document.querySelectorAll('[data-testid="day-sheet"] [data-testid^="day-exercise-"]')];return rows.map(r=>r.innerText.replace(/\\n+/g,' | '))}""")


async def run(size, reps, shots):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        errs = []
        ctx = None
        for rep in range(reps):
            # Each repeat is a new device: the one before ends with a workout going, and the app would ask about it (GYM-327).
            if ctx:
                await ctx.close()
            ctx = await b.new_context(viewport={'width': w, 'height': h})
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
            # ---- 1 a finished workout, and its day in the Home calendar, survive closing the app -------------
            ids = await pick_and_start(pg, 2)
            await log_set(pg, '135', '8')
            await tap(pg, 'strip-next', W)
            await pg.wait_for_timeout(300)
            await log_set(pg, '95', '12')
            await tap(pg, 'finish-workout', W)
            ok(await on(pg, '/stats'), f'{size} Finish went to {await path(pg)}')
            await tap(pg, 'stats-done', S)
            ok(await on(pg, '/'), f'{size} Done went to {await path(pg)}')
            await settle(pg)
            before_cell = await today_cell(pg)
            ok(before_cell >= 0, f'{size} the week calendar does not say which day is today')
            ok(await day_has_workout(pg, before_cell), f'{size} today is not marked as trained on the calendar before the app is closed')
            before = await day_lines(pg, before_cell) if before_cell >= 0 else None
            ok(before is not None and len(before) == 2, f'{size} the day card before closing lists {before}')

            # Close the app and open it again. Everything below must come back from the device.
            await open_app(pg, '/')
            after_cell = await today_cell(pg)
            ok(after_cell == before_cell, f'{size} after reopening, today is cell {after_cell}, not {before_cell}')
            ok(await day_has_workout(pg, after_cell), f'{size} after reopening, today is no longer marked as trained: the finished workout was lost')
            after = await day_lines(pg, after_cell) if after_cell >= 0 else None
            ok(after is not None and len(after) == 2, f'{size} after reopening the day card lists {after}')
            joined = ' '.join(after or [])
            ok('135' in joined, f'{size} the weight 135 is not on the day card after reopening: {after}')
            ok(' 8' in joined or 'x 8' in joined, f'{size} the 8 reps are not on the day card after reopening: {after}')
            ok('95' in joined, f'{size} the weight 95 is not on the day card after reopening: {after}')
            ok('12' in joined, f'{size} the 12 reps are not on the day card after reopening: {after}')
            for i in ids:
                ok(await shown(pg, f'day-exercise-{i}', '[data-testid="day-sheet"]', 800), f'{size} {i} is not on its calendar day after reopening')
            if shots and rep == 0:
                await pg.screenshot(path=os.path.join(shots, f'01-calendar-day-after-reopening-{size}-{w}x{h}.png'), full_page=True)
            await tap(pg, 'day-sheet-close-x')
            # Recent workouts on Home knows about it too
            recent = await pg.evaluate("""()=>{const e=document.querySelector('[data-testid="recent-workouts"]');return e?e.innerText:''}""")
            ok(recent != '', f'{size} Home has no Recent workouts list after reopening')
            if shots and rep == 0:
                await pg.screenshot(path=os.path.join(shots, f'02-home-after-reopening-{size}-{w}x{h}.png'), full_page=True)

            # ---- 2 a workout left in progress survives closing the app (GYM-92.3) ---------------------------
            await pick_and_start(pg, 2)
            await log_set(pg, '185', '5')
            numbers_before = await text(pg, 'set-numbers-1', W)
            summary_before = await text(pg, 'sets-summary', W)
            ok('1 of' in (summary_before or ''), f'{size} set 1 was not checked off before closing: {summary_before!r}')
            await settle(pg)
            await open_app(pg, '/workout')
            ok(await on(pg, '/workout'), f'{size} the Workout screen did not open after reopening: {await path(pg)}')
            ok(await shown(pg, 'sets-card', W), f'{size} no sets card after reopening a workout in progress')
            numbers_after = await text(pg, 'set-numbers-1', W)
            ok(numbers_after == numbers_before, f'{size} set 1 reads {numbers_after!r} after reopening, not {numbers_before!r}')
            ok('185' in (numbers_after or ''), f'{size} the 185 lb typed into set 1 was lost: {numbers_after!r}')
            summary_after = await text(pg, 'sets-summary', W)
            ok(summary_after == summary_before, f'{size} the sets card reads {summary_after!r} after reopening, not {summary_before!r}: the checked set was lost')
            if shots and rep == 0:
                await pg.screenshot(path=os.path.join(shots, f'03-workout-in-progress-after-reopening-{size}-{w}x{h}.png'), full_page=True)
            # Home offers to carry it on
            await open_app(pg, '/')
            ok(await shown(pg, 'resume-workout', '', 1200) or await shown(pg, 'resume-bar', '', 1200), f'{size} Home does not offer to carry the workout on after reopening')

            # ---- 3 the standard sets and reps survive closing the app (GYM-89.5) ----------------------------
            await open_app(pg, '/workout')
            await tap(pg, 'sets-more', W)
            await pg.wait_for_timeout(200)
            count_before = await text(pg, 'sets-count', W)
            await settle(pg)
            await open_app(pg, '/workout')
            count_after = await text(pg, 'sets-count', W)
            ok(count_after == count_before, f'{size} the number of sets reads {count_after!r} after reopening, not {count_before!r}')

            # ---- 4 a day planned on the calendar survives closing the app (GYM-280.4) -----------------------
            # Finish what is in progress first, so today can be planned again is not needed: a day still to come
            # is planned instead, which is what the week strip's next week is for.
            await open_app(pg, '/')
            await tap(pg, 'week-next')
            await pg.wait_for_timeout(300)
            await tap(pg, 'week-day-2')
            await pg.wait_for_timeout(400)
            ok(await shown(pg, 'day-sheet'), f'{size} tapping a day still to come did not open its sheet')
            ok(await tap(pg, 'plan-group-legs', '[data-testid="day-sheet"]'), f'{size} no Legs chip to plan the day with')
            await pg.wait_for_timeout(300)
            await tap(pg, 'day-sheet-close-x')
            await settle(pg)
            if shots and rep == 0:
                await pg.screenshot(path=os.path.join(shots, f'04-day-planned-{size}-{w}x{h}.png'), full_page=True)
            await open_app(pg, '/')
            await tap(pg, 'week-next')
            await pg.wait_for_timeout(300)
            ok(await planned_cell(pg) == 2, f'{size} the planned day is not marked after reopening (cell {await planned_cell(pg)})')
            await tap(pg, 'week-day-2')
            await pg.wait_for_timeout(400)
            chip = await pg.evaluate("""()=>{const e=document.querySelector('[data-testid="day-sheet"] [data-testid="plan-group-legs"]');return e?(e.getAttribute('aria-checked')||e.getAttribute('aria-selected')||e.className||''):'no chip'}""")
            planned_text = await text(pg, 'day-detail-title', '[data-testid="day-sheet"]') or ''
            ok('Legs' in planned_text, f'{size} the planned Legs is not on the day after reopening: title {planned_text!r}, chip {chip!r}')
            if shots and rep == 0:
                await pg.screenshot(path=os.path.join(shots, f'05-day-planned-after-reopening-{size}-{w}x{h}.png'), full_page=True)
            await tap(pg, 'day-sheet-close-x')

            # ---- 5 the switch is a switch: ?save=off opens a fresh app, as every older check expects --------
            await pg.goto(f'{BASE}/?save=off', wait_until='networkidle')
            await pg.wait_for_timeout(800)
            fresh_today = await today_cell(pg)
            ok(not await day_has_workout(pg, fresh_today), f'{size} with ?save=off a workout saved on the device was still read back')
            ok(await absent(pg, 'resume-workout'), f'{size} with ?save=off the workout in progress was still read back')
            # And the copy is still on the device: it was not thrown away by a run with the switch off.
            await open_app(pg, '/')
            ok(await day_has_workout(pg, await today_cell(pg)), f'{size} opening with ?save=off threw the saved workout away')
        ok(not errs, f'{size} page errors: {errs[:3]}')
        await b.close()


async def main():
    size = sys.argv[1] if len(sys.argv) > 1 else 'phone'
    times = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    shots = sys.argv[3] if len(sys.argv) > 3 else ''
    if shots:
        os.makedirs(shots, exist_ok=True)
    unit = shape_tests(times)
    await run(size, times, shots)
    print(json.dumps({'size': size, 'runs': times, 'shape_tests_passed': unit, 'checks': checks, 'failed': len(fails), 'fails': fails}, indent=1))
    sys.exit(1 if fails else 0)


asyncio.run(main())
