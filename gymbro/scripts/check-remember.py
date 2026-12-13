"""Checks that everything set is remembered on the device with the server switch off (GYM-257, GYM-258).

Two parts.

1. Unit tests (no browser, no server): compiles src/sync/remember/remember.test.ts to plain JavaScript and runs it
   with `node --test`: save and load round trips on all three local stores (memory, the web's key-value store, the
   phones' SQLite store on a real database file), broken data, data versions, last time's numbers, and coming back
   to a workout.
       python3 scripts/check-remember.py unit [times]

2. A real browser. Build a TEST build with the switch off and serve it first:
       env -u EXPO_PUBLIC_USE_SERVER EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear
       node node_modules/expo/bin/cli serve --port 8257
   Then run, once per size, with how many times to repeat:
       GYM_BASE=http://localhost:8257 python3 scripts/check-remember.py phone 1
       GYM_BASE=http://localhost:8257 python3 scripts/check-remember.py tablet 1
       GYM_BASE=http://localhost:8257 python3 scripts/check-remember.py desktop 1
   Add --video DIR to record the run (one .webm per browser tab, in the order opened).

   What the browser part does, the way a person would: ticks muscle groups, picks exercises, sets weight and reps
   on several sets, reloads; starts the workout, checks sets off, closes the tab and opens the app again (lands back
   on the workout); finishes; opens the app again and looks for the workout on Home and Stats; opens the next
   workout and reads its starting numbers; changes the goal, style and unit; leaves a workout overnight; opens the
   app on a new day (yesterday's picks clear, an unfinished workout keeps its picks until Finish it now); breaks the
   saved data; pretends a newer app wrote it; and erases everything on this phone from Settings. Last, it proves the other check scripts still get a fresh start on
   every load (a test build driven by a test tool only remembers when the address says ?remember=1).

Prints the number of checks and every failure. Exit code 1 when anything failed.
"""
import asyncio, json, os, re, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
BASE = os.environ.get('GYM_BASE', 'http://localhost:8257')
SIZES = {'phone': (390, 844), 'tablet': (1024, 768), 'desktop': (1440, 900)}
BENCH, INCLINE, PUSHUP = 'barbell-bench-press', 'incline-dumbbell-press', 'push-up'
STATE_KEY = 'gymbro.sync.rows.phone_state'
FINISHED_KEY = 'gymbro.sync.rows.phone_finished'
META_KEY = 'gymbro.sync.meta'
fails = []; checks = 0
# Yesterday as YYYY-MM-DD in the browser's own time zone (a JavaScript function, for page.evaluate).
YESTERDAY = "() => { const d = new Date(Date.now() - 86400000); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; }"


def ok(cond, msg):
    global checks; checks += 1
    if not cond: fails.append(msg)
    return bool(cond)


# ---- part 1: unit tests ---------------------------------------------------------------------------------------------

def unit(times):
    out = tempfile.mkdtemp(prefix='gym-remember-test-')
    passed_total = 0
    try:
        config = {
            'compilerOptions': {
                'target': 'es2022', 'module': 'nodenext', 'moduleResolution': 'nodenext', 'rootDir': SRC, 'outDir': out,
                'noCheck': True, 'isolatedModules': True, 'skipLibCheck': True, 'esModuleInterop': True,
            },
            'files': [os.path.join(SRC, 'sync', 'remember', 'remember.test.ts')],
        }
        path = os.path.join(out, 'tsconfig.json')
        with open(path, 'w') as f:
            json.dump(config, f)
        tsc = os.path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc')
        r = subprocess.run(['node', tsc, '-p', path], capture_output=True, text=True, cwd=ROOT)
        if not ok(r.returncode == 0, 'compile failed: ' + r.stdout[-2000:] + r.stderr[-2000:]):
            return 0
        test_file = os.path.join(out, 'sync', 'remember', 'remember.test.js')
        for i in range(times):
            r = subprocess.run(['node', '--test', '--test-reporter=tap', test_file], capture_output=True, text=True, cwd=out)
            passed = int((re.search(r'^# pass (\d+)', r.stdout, re.M) or [0, 0])[1])
            failed = int((re.search(r'^# fail (\d+)', r.stdout, re.M) or [0, 0])[1])
            passed_total += passed
            ok(r.returncode == 0 and failed == 0 and passed > 0, f'unit tests run {i + 1}: {failed} failed\n' + r.stdout[-4000:] + r.stderr[-2000:])
            global checks
            checks += passed
    finally:
        shutil.rmtree(out, ignore_errors=True)
    return passed_total


# ---- part 2: the browser --------------------------------------------------------------------------------------------

def sel(tid):
    return f'[data-testid="{tid}"]'


async def find(pg, tid, wait=4000):
    """The visible element with this test id (the last one drawn, as sheets sit on top), or None."""
    waited = 0
    while True:
        for e in reversed(await pg.query_selector_all(sel(tid))):
            if await e.is_visible():
                return e
        if waited >= wait:
            return None
        await pg.wait_for_timeout(120); waited += 120


async def tap(pg, tid, wait=4000):
    e = await find(pg, tid, wait)
    if not e:
        return False
    # The bottom bar floats over the end of the page: bring the control to the middle first, and let it settle.
    await e.evaluate("e => e.scrollIntoView({block: 'center'})")
    await pg.wait_for_timeout(250)
    await e.click(); await pg.wait_for_timeout(250)
    return True


async def typein(pg, tid, value):
    e = await find(pg, tid)
    if not e:
        return False
    await e.evaluate("e => e.scrollIntoView({block: 'center'})")
    await pg.wait_for_timeout(200)
    await e.click(); await e.fill(value); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(250)
    return True


async def text(pg, tid, wait=4000):
    e = await find(pg, tid, wait)
    return (await e.inner_text()).strip() if e else None


async def attr(pg, tid, name):
    e = await find(pg, tid)
    return await e.get_attribute(name) if e else None


async def path(pg):
    return await pg.evaluate('location.pathname')


async def on_path(pg, want, wait=5000):
    waited = 0
    while await path(pg) != want:
        if waited >= wait:
            return False
        await pg.wait_for_timeout(120); waited += 120
    return True


async def remembered(pg):
    """What the stores hold now, after every write asked for so far has reached the device."""
    await pg.evaluate('window.__remember.idle()')
    return await pg.evaluate('JSON.parse(JSON.stringify(window.__remember.state()))')


async def start_info(pg):
    return await pg.evaluate('({on: window.__remember.on(), loaded: window.__remember.loaded(), status: window.__remember.status()})')


async def yw_rows(pg, exercise):
    return await pg.evaluate(f"""() => [...document.querySelectorAll('[data-testid^="yw-set-text-{exercise}-"]')].filter(e => e.offsetParent).map(e => e.innerText.trim())""")


async def set_rows(pg):
    """The Workout screen's set rows: [numbers, checked]."""
    await find(pg, 'set-row-1')
    return await pg.evaluate("""() => [...document.querySelectorAll('[data-testid^="set-numbers-"]')].filter(e => e.offsetParent).map(e => {
      const row = e.closest('[data-testid^="set-row-"]');
      const done = [...row.querySelectorAll('[role="button"]')].some(b => /, done\\./.test(b.getAttribute('aria-label') || ''));
      return [e.innerText.trim(), done];
    })""")


async def check_off(pg, number, weight=None):
    """Checks one set off on the Workout screen through its editor, typing a new weight first when given.
    The editor may already be open (the next set can open by itself after one is checked off)."""
    if await find(pg, f'set-editor-{number}', 500) is None:
        await tap(pg, f'set-{number}')
    if weight is not None:
        if not await typein(pg, f'set-weight-{number}', weight):
            return False
        # GYM-917 asks "did you mean that?" after a big jump in weight: keep the typed number.
        if await find(pg, f'set-odd-jump-keep-{number}', 400) is not None:
            await tap(pg, f'set-odd-jump-keep-{number}')
    if await find(pg, f'set-editor-{number}', 500) is None:
        await tap(pg, f'set-{number}')
    return await tap(pg, f'set-done-{number}')


class Run:
    def __init__(self, browser, size, video):
        self.browser, self.size, self.video = browser, size, video
        self.errors = []
        self.ctx = None

    async def context(self):
        width, height = SIZES[self.size]
        options = {'viewport': {'width': width, 'height': height}}
        if self.video:
            options['record_video_dir'] = self.video
            options['record_video_size'] = {'width': width, 'height': height}
        return await self.browser.new_context(**options)

    async def open(self, where='/', remember=True, ctx=None):
        """A new tab on the same device: what opening the app again is on the web."""
        pg = await (ctx or self.ctx).new_page()
        pg.on('pageerror', lambda e: self.errors.append(f'page error: {e}'[:300]))
        pg.on('console', lambda m: self.errors.append(f'console error: {m.text}'[:300]) if m.type == 'error' and 'favicon' not in m.text and 'Failed to load resource' not in m.text else None)
        mark = ('&' if '?' in where else '?') + 'remember=1' if remember else ''
        await pg.goto(BASE + where + mark, wait_until='networkidle')
        await pg.wait_for_timeout(900)
        return pg

    async def pick_step(self, pg, step):
        """Opens Pick exercises on one of its three steps, through the app's own buttons."""
        if await path(pg) != '/pick-exercises':
            await pg.goto(BASE + '/pick-exercises', wait_until='networkidle'); await pg.wait_for_timeout(700)
        await tap(pg, f'step-{step}')
        await pg.wait_for_timeout(400)


async def flow(run):
    s = run.size
    run.ctx = await run.context()

    # -- A. A brand new device: nothing saved yet --------------------------------------------------------------------
    pg = await run.open('/')
    if not await pg.evaluate('typeof window.__remember === "object"'):
        ok(False, f'{s} this build has no on-phone memory (GYM-257 is not in it), or it is not a test build with the server switch off')
        await run.ctx.close()
        return
    info = await start_info(pg)
    fresh_settings = (await remembered(pg))['settings']
    ok(info['on'] is True, f'{s} A remembering is not on with ?remember=1')
    ok(info['loaded'] and info['loaded']['status'] == 'fresh', f"{s} A a new device did not start fresh: {info['loaded']}")
    ok(await path(pg) == '/', f'{s} A a new device did not open on Home: {await path(pg)}')

    # 1. Pick muscle groups (and star one).
    ok(await tap(pg, 'group-Chest') and await tap(pg, 'group-Back'), f'{s} A could not tick Chest and Back')
    ok(await tap(pg, 'star-Legs'), f'{s} A could not star Legs')
    ok(await attr(pg, 'group-Chest', 'aria-checked') == 'true', f'{s} A Chest not ticked')
    # 2. Pick exercises in those groups (and star one).
    ok(await tap(pg, 'next-pick') and await on_path(pg, '/pick-exercises'), f'{s} A Next did not open Pick exercises')
    for exercise in (BENCH, INCLINE, PUSHUP):
        ok(await tap(pg, f'ex-pick-{exercise}'), f'{s} A could not pick {exercise}')
    ok(await tap(pg, f'ex-star-{INCLINE}'), f'{s} A could not star {INCLINE}')
    ok(await tap(pg, 'lets-go'), f'{s} A no Let us go button')
    # 3. Set the weight and reps of several sets, and name the workout.
    ok(await find(pg, f'yw-card-{BENCH}') is not None, f'{s} A Your workout did not list the bench press')
    if await attr(pg, f'yw-card-toggle-{BENCH}', 'aria-expanded') != 'true':
        await tap(pg, f'yw-card-toggle-{BENCH}')
    for index, (weight, reps) in enumerate([('185', '8'), ('195', '6'), ('205.5', '4')]):
        await tap(pg, f'yw-set-{BENCH}-{index}')
        ok(await typein(pg, f'yw-weight-{BENCH}-{index}-value', weight) and await typein(pg, f'yw-reps-{BENCH}-{index}-value', reps), f'{s} A could not set bench set {index + 1}')
        await tap(pg, f'yw-done-set-{BENCH}-{index}')
    await tap(pg, f'yw-card-toggle-{INCLINE}')
    for index, (weight, reps) in enumerate([('60', '12'), ('65', '10')]):
        await tap(pg, f'yw-set-{INCLINE}-{index}')
        ok(await typein(pg, f'yw-weight-{INCLINE}-{index}-value', weight) and await typein(pg, f'yw-reps-{INCLINE}-{index}-value', reps), f'{s} A could not set incline set {index + 1}')
        await tap(pg, f'yw-done-set-{INCLINE}-{index}')
    name = await find(pg, 'workout-name')
    if name:
        await name.fill('Remember test'); await pg.wait_for_timeout(200)
    incline_rows = await yw_rows(pg, INCLINE)
    ok(incline_rows[:2] == ['60 lb x 12', '65 lb x 10'], f'{s} A incline rows before the reload: {incline_rows}')
    before = await remembered(pg)
    ok(before['session']['selectedGroups'] == ['Chest', 'Back'], f"{s} A groups: {before['session']['selectedGroups']}")
    ok(before['session']['pickedExercises'] == [BENCH, INCLINE, PUSHUP], f"{s} A picks: {before['session']['pickedExercises']}")
    ok([(r['weight'], r['reps']) for r in before['today']['sets'].get(BENCH, [])][:3] == [(185, 8), (195, 6), (205.5, 4)], f"{s} A bench sets: {before['today']['sets'].get(BENCH)}")
    status = (await start_info(pg))['status']
    ok(status['writes'] > 0 and status['errors'] == 0, f'{s} A writes {status}')
    version = await pg.evaluate(f"JSON.parse(localStorage.getItem('{META_KEY}') || '{{}}')['phone.version']")
    ok(version == '1', f'{s} A the data version was not saved: {version!r}')

    # -- B. Reload the page before starting: everything set is still there --------------------------------------------
    await pg.reload(wait_until='networkidle'); await pg.wait_for_timeout(900)
    info = await start_info(pg)
    ok(info['loaded']['status'] == 'loaded' and info['loaded']['problems'] == [], f"{s} B after reload: {info['loaded']}")
    after = await remembered(pg)
    for key in ('selectedGroups', 'starredGroups', 'starredExercises', 'pickedExercises'):
        ok(after['session'][key] == before['session'][key], f"{s} B {key} changed over a reload: {before['session'][key]} -> {after['session'][key]}")
    ok('Legs' in after['session']['starredGroups'] and INCLINE in after['session']['starredExercises'], f'{s} B stars lost')
    ok(after['today']['sets'] == before['today']['sets'], f"{s} B sets changed over a reload: {after['today']['sets']}")
    ok(after['today']['name'] == 'Remember test', f"{s} B the workout name was lost: {after['today']['name']!r}")
    # And on the screens: Your workout lists the same three exercises with the same numbers; Home has the groups ticked.
    await run.pick_step(pg, 'workout')
    if await attr(pg, f'yw-card-toggle-{INCLINE}', 'aria-expanded') != 'true':
        await tap(pg, f'yw-card-toggle-{INCLINE}')
    ok((await yw_rows(pg, INCLINE))[:2] == ['60 lb x 12', '65 lb x 10'], f'{s} B incline rows after the reload: {await yw_rows(pg, INCLINE)}')
    await tap(pg, f'yw-card-toggle-{BENCH}')
    ok((await yw_rows(pg, BENCH))[:3] == ['185 lb x 8', '195 lb x 6', '205.5 lb x 4'], f'{s} B bench rows after the reload: {await yw_rows(pg, BENCH)}')
    ok((await pg.input_value(sel('workout-name'))) == 'Remember test', f'{s} B the name box is empty after the reload')

    # -- C. Start the workout and check sets off ----------------------------------------------------------------------
    ok(await tap(pg, 'start-workout-pick') and await on_path(pg, '/workout'), f'{s} C Start workout did not open the Workout screen')
    for number in (1, 2):
        ok(await check_off(pg, number), f'{s} C could not check off bench set {number}')
    ok(await check_off(pg, 3, '210'), f'{s} C could not check off bench set 3')
    rows = await set_rows(pg)
    ok([r[1] for r in rows[:4]] == [True, True, True, False] and rows[2][0].startswith('210 lb'), f'{s} C bench rows: {rows}')
    ok(await tap(pg, 'strip-next'), f'{s} C no Next exercise')
    ok('Incline' in (await text(pg, 'exercise-name') or ''), f"{s} C the second exercise did not open: {await text(pg, 'exercise-name')}")
    ok(await check_off(pg, 1), f'{s} C could not check off incline set 1')
    mid = await remembered(pg)
    ok(mid['session']['workoutInProgress'] is True and mid['today']['startedAt'] > 0, f'{s} C no workout in progress')
    ok(mid['today']['currentExercise'] == INCLINE, f"{s} C open exercise: {mid['today']['currentExercise']}")

    # -- D. Close the app in the middle of the workout and open it again (GYM-258) ------------------------------------
    await pg.close()
    pg = await run.open('/')
    ok(await on_path(pg, '/workout'), f'{s} D opening the app mid-workout did not go back to the workout: {await path(pg)}')
    ok('Incline' in (await text(pg, 'exercise-name') or ''), f"{s} D not on the exercise that was open: {await text(pg, 'exercise-name')}")
    back = await remembered(pg)
    ok(back['today']['sets'] == mid['today']['sets'], f"{s} D sets changed while the app was closed: {back['today']['sets']}")
    ok(back['today']['startedAt'] == mid['today']['startedAt'] and back['session']['workoutInProgress'] is True, f'{s} D the workout in progress was lost')
    rows = await set_rows(pg)
    ok(len(rows) >= 2 and rows[0] == ['60 lb × 12', True] and rows[1][1] is False, f'{s} D incline rows after reopening: {rows}')
    await tap(pg, 'strip-previous')
    rows = await set_rows(pg)
    ok([r[1] for r in rows[:4]] == [True, True, True, False] and rows[0][0].startswith('185 lb') and rows[2][0].startswith('210 lb'), f'{s} D bench rows after reopening: {rows}')
    # A plain reload on the Workout screen stays there, with the same ticks.
    await pg.reload(wait_until='networkidle'); await pg.wait_for_timeout(900)
    ok(await path(pg) == '/workout' and (await remembered(pg))['today']['sets'] == mid['today']['sets'], f'{s} D a reload on the Workout screen lost something')

    # -- E. Finish the workout ----------------------------------------------------------------------------------------
    ok(await tap(pg, 'finish-workout') and await on_path(pg, '/stats'), f'{s} E Finish did not open Stats')
    done = await remembered(pg)
    ok(len(done['today']['finished']) == 1 and done['session']['workoutInProgress'] is False, f"{s} E finished list: {len(done['today']['finished'])}")
    ok(await find(pg, 'stats-back-to-workout') is not None, f"{s} E no Back to the workout on Stats for today's workout")
    first = done['today']['finished'][0] if done['today']['finished'] else {'exercises': []}
    checked = {e['id']: [(r['weight'], r['reps']) for r in e['sets'] if r['done']] for e in first['exercises']}
    ok(checked.get(BENCH) == [(185, 8), (195, 6), (210, 4)] and checked.get(INCLINE) == [(60, 12)] and checked.get(PUSHUP) == [], f'{s} E checked sets in the finished workout: {checked}')
    stats_name = await text(pg, 'stats-workout-name')
    await pg.wait_for_timeout(600)

    # -- F. Open the app again: the finished workout is in Stats and on Home, and no workout is in progress -----------
    await pg.close()
    pg = await run.open('/')
    ok(await path(pg) == '/', f'{s} F with no workout in progress the app did not open on Home: {await path(pg)}')
    again = await remembered(pg)
    ok(again['today']['finished'] == done['today']['finished'], f'{s} F the finished workout changed while the app was closed')
    ok(again['session']['workoutInProgress'] is False and again['today']['sets'] == {}, f'{s} F a workout is in progress after Finish')
    ok(again['session']['pickedExercises'] == [BENCH, INCLINE, PUSHUP] and again['session']['selectedGroups'] == ['Chest', 'Back'], f'{s} F picks or groups lost after Finish')
    ok(await find(pg, 'workout-in-progress', 300) is None and await find(pg, 'unfinished-card', 300) is None, f'{s} F Home shows a workout in progress')
    recent = await text(pg, f'recent-row-{INCLINE}')
    ok(recent is not None and 'Today: 1 set of 12' in recent, f'{s} F Home recent workouts has no line for the incline press: {recent!r}')
    recent = await text(pg, f'recent-row-{BENCH}')
    ok(recent is not None and 'Today: 3 sets of 4 at 210 lb' in recent, f'{s} F Home recent line for the bench press (in pounds, as typed): {recent!r}')
    last = await text(pg, 'last-session-numbers') or ''
    # 185 x 8 + 195 x 6 + 210 x 4 + 60 x 12, checked sets only; no earlier real workout, so no "from last time".
    ok(last == '4 sets, 4,210 lb moved' and await find(pg, 'last-session-change', 300) is None, f"{s} F Home's Last session card: {last!r} {await text(pg, 'last-session-change', 300)!r}")
    fav = await text(pg, f'fav-row-{INCLINE}')
    ok(fav is not None and 'Today: 1 set of 12 at 60 lb' in fav, f'{s} F Home favorite line for the incline press: {fav!r}')
    lines = await pg.evaluate("""() => [...document.querySelectorAll('[data-testid^="recent-row-"]')].map(e => e.dataset.testid)""")
    ok(len(lines) == len(set(lines)), f'{s} F an exercise is listed twice in Recent workouts: {lines}')
    await pg.goto(BASE + '/stats', wait_until='networkidle'); await pg.wait_for_timeout(900)
    ok(await find(pg, 'stats-empty', 300) is None, f'{s} F Stats is empty after reopening')
    ok(await text(pg, 'stats-workout-name') == stats_name and stats_name is not None, f"{s} F Stats shows {await text(pg, 'stats-workout-name')!r}, not {stats_name!r}")
    body = await pg.inner_text('body')
    ok('Barbell Bench Press' in body and 'Incline Dumbbell Press' in body, f'{s} F Stats does not list the exercises of the finished workout')

    # -- G. The next workout starts from last time's numbers ----------------------------------------------------------
    await run.pick_step(pg, 'workout')
    if await attr(pg, f'yw-card-toggle-{INCLINE}', 'aria-expanded') != 'true':
        await tap(pg, f'yw-card-toggle-{INCLINE}')
    ok(await yw_rows(pg, INCLINE) == ['60 lb x 12'], f'{s} G the incline press does not start from last time (1 set of 12 at 60 lb): {await yw_rows(pg, INCLINE)}')
    await tap(pg, f'yw-card-toggle-{BENCH}')
    bench = await yw_rows(pg, BENCH)
    # On main every set starts at last time's heaviest set; with GYM-916 merged each set starts at that same set.
    ok(bench in (['210 lb x 4'] * 3, ['185 lb x 8', '195 lb x 6', '210 lb x 4']), f'{s} G the bench press does not start from last time: {bench}')
    history = {line['id']: line for line in (await remembered(pg))['history']}
    ok(history.get(BENCH, {}).get('onPhone') is True and history[BENCH]['weight'] == 210 and history[BENCH]['sets'] == 3, f'{s} G last time for the bench press: {history.get(BENCH)}')
    ok(PUSHUP in history and not history[PUSHUP].get('onPhone'), f'{s} G an exercise with no checked set got a last time from this phone')

    # -- H. Workout settings and the unit -----------------------------------------------------------------------------
    await pg.goto(BASE + '/workout-settings', wait_until='networkidle'); await pg.wait_for_timeout(700)
    ok(await tap(pg, 'goal-strength') and await tap(pg, 'style-pyramid') and await tap(pg, 'settings-save'), f'{s} H could not save Workout settings')
    await pg.wait_for_timeout(500)
    await pg.goto(BASE + '/profile', wait_until='networkidle'); await pg.wait_for_timeout(700)
    ok(await tap(pg, 'units-kg'), f'{s} H could not switch to kg')
    await remembered(pg)
    await pg.close()
    pg = await run.open('/')
    kept = await remembered(pg)
    ok(kept['settings'] == {'goal': 'strength', 'style': 'pyramid'}, f"{s} H goal and style after reopening: {kept['settings']}")
    ok(kept['today']['units'] == 'kg', f"{s} H unit after reopening: {kept['today']['units']}")
    ok(kept['today']['standardSets'] == 5 and kept['today'].get('standardRepsPerSet') == [10, 8, 6, 4, 2], f"{s} H the style's standard sets after reopening: {kept['today']['standardSets']} {kept['today'].get('standardRepsPerSet')}")
    ok('strength' in (await text(pg, 'goal-tag') or ''), f"{s} H Home's goal after reopening: {await text(pg, 'goal-tag')!r}")
    recent = await text(pg, f'recent-row-{BENCH}') or ''
    ok(re.search(r'at [\d.]+ kg', recent) is not None and ' lb' not in recent, f"{s} H Home's recent line is not in kg after switching to kg: {recent!r}")
    last = await text(pg, 'last-session-numbers') or ''
    ok(last == '4 sets, 1,909.6 kg moved', f"{s} H Home's Last session card after switching to kg (4,210 lb): {last!r}")
    await pg.goto(BASE + '/workout-settings', wait_until='networkidle'); await pg.wait_for_timeout(700)
    ok(await attr(pg, 'goal-strength', 'aria-checked') == 'true' and await attr(pg, 'style-pyramid', 'aria-checked') == 'true', f'{s} H Workout settings does not show the saved goal and style')
    await pg.goto(BASE + '/profile', wait_until='networkidle'); await pg.wait_for_timeout(700)
    ok(await attr(pg, 'units-kg', 'aria-checked') == 'true', f'{s} H Profile does not show kg')
    await tap(pg, 'units-lb'); await remembered(pg)

    # -- I. A workout left overnight (GYM-258, GYM-93) ----------------------------------------------------------------
    await run.pick_step(pg, 'workout')
    ok(await tap(pg, 'start-workout-pick') and await on_path(pg, '/workout'), f'{s} I could not start the second workout')
    ok(await check_off(pg, 1), f'{s} I could not check off a set in the second workout')
    night = await remembered(pg)
    # Yesterday: move the saved start and the saved day back one day, as if the phone had slept through midnight.
    await pg.evaluate(f"""() => {{
      const table = JSON.parse(localStorage.getItem('{STATE_KEY}'));
      const day = new Date(Date.now() - 86400000);
      const pad = n => String(n).padStart(2, '0');
      table.session.body.workoutDay = `${{day.getFullYear()}}-${{pad(day.getMonth() + 1)}}-${{pad(day.getDate())}}`;
      table.session.body.picksDay = table.session.body.workoutDay;
      table.today.body.startedAt -= 86400000;
      localStorage.setItem('{STATE_KEY}', JSON.stringify(table));
    }}""")
    await pg.close()
    pg = await run.open('/')
    ok(await path(pg) == '/', f'{s} I the next day the app did not stay on Home: {await path(pg)}')
    ok(await find(pg, 'unfinished-card') is not None, f'{s} I no Unfinished workout card the next day')
    late = await remembered(pg)
    ok(late['session']['unfinishedEarlier'] is True and late['session']['workoutInProgress'] is False, f"{s} I flags the next day: {late['session']}")
    ok(late['today']['sets'] == night['today']['sets'], f'{s} I the unfinished workout lost its sets')
    # Ryan, 2026-12-12: picks clear each new day, but not the picks of a workout that is still open.
    ok(late['session']['pickedExercises'] == night['session']['pickedExercises'] and late['session']['selectedGroups'] == night['session']['selectedGroups'], f"{s} I the unfinished workout's picks were cleared: {late['session']['pickedExercises']}")
    # Closed and opened again without answering: the card is still there.
    await pg.close(); pg = await run.open('/')
    ok(await find(pg, 'unfinished-card') is not None and await path(pg) == '/', f'{s} I the Unfinished workout card did not stay')
    ok(await tap(pg, 'unfinished-resume') and await on_path(pg, '/workout'), f'{s} I Resume workout did not open the workout')
    rows = await set_rows(pg)
    ok(len(rows) > 0 and rows[0][1] is True, f'{s} I the resumed workout lost its checked set: {rows}')
    await remembered(pg)
    # Resumed today, so opening the app again goes straight back to it.
    await pg.close(); pg = await run.open('/')
    ok(await on_path(pg, '/workout'), f'{s} I a workout resumed today did not come back on reopening: {await path(pg)}')
    ok(await tap(pg, 'finish-workout') and await on_path(pg, '/stats'), f'{s} I could not finish the resumed workout')
    two = await remembered(pg)
    ok(len(two['today']['finished']) == 2, f"{s} I finished workouts: {len(two['today']['finished'])}")
    saved_rows = await pg.evaluate(f"Object.keys(JSON.parse(localStorage.getItem('{FINISHED_KEY}')))")
    ok(len(saved_rows) == 2, f'{s} I finished workouts are not one row each: {saved_rows}')

    # -- I2. A new day clears the picks (Ryan, 2026-12-12) ------------------------------------------------------------
    await pg.goto(BASE + '/', wait_until='networkidle'); await pg.wait_for_timeout(700)
    kept_before = await remembered(pg)
    ok(kept_before['session']['pickedExercises'] != [] and kept_before['session']['picksDay'] == await pg.evaluate(YESTERDAY.replace('86400000', '0')), f"{s} I2 today's picks are not marked as today's: {kept_before['session']['picksDay']!r}")
    await pg.evaluate(f"() => {{ const t = JSON.parse(localStorage.getItem('{STATE_KEY}')); t.session.body.picksDay = ({YESTERDAY})(); localStorage.setItem('{STATE_KEY}', JSON.stringify(t)); }}")
    await pg.close(); pg = await run.open('/')
    fresh = await remembered(pg)
    ok(fresh['session']['selectedGroups'] == [] and fresh['session']['pickedExercises'] == [], f"{s} I2 yesterday's groups or picks did not clear: {fresh['session']['selectedGroups']} {fresh['session']['pickedExercises']}")
    ok(fresh['today']['sets'] == {} and fresh['today']['name'] == '', f"{s} I2 yesterday's planned sets or name did not clear: {fresh['today']['sets']} {fresh['today']['name']!r}")
    ok(await attr(pg, 'group-Chest', 'aria-checked') == 'false', f'{s} I2 Home still shows Chest ticked on a new day')
    ok(len(fresh['today']['finished']) == 2, f"{s} I2 a new day lost finished workouts: {len(fresh['today']['finished'])}")
    ok('Legs' in fresh['session']['starredGroups'] and INCLINE in fresh['session']['starredExercises'], f'{s} I2 a new day lost the stars')
    ok(fresh['settings'] == {'goal': 'strength', 'style': 'pyramid'} and fresh['today']['units'] == 'lb', f"{s} I2 a new day lost the settings: {fresh['settings']} {fresh['today']['units']}")
    history = {line['id']: line for line in fresh['history']}
    ok(history.get(BENCH, {}).get('onPhone') is True, f"{s} I2 a new day lost last time's numbers: {history.get(BENCH)}")
    # The clear is saved: opening again the same day does not bring yesterday's picks back.
    await pg.close(); pg = await run.open('/')
    again = await remembered(pg)
    ok(again['session']['pickedExercises'] == [] and again['session']['picksDay'] == kept_before['session']['picksDay'], f"{s} I2 the cleared picks came back: {again['session']['pickedExercises']}")
    # Finish it now on an older unfinished workout saves its checked sets, then clears its picks.
    ok(await tap(pg, 'group-Chest') and await tap(pg, 'next-pick') and await on_path(pg, '/pick-exercises'), f'{s} I2 could not pick Chest again')
    ok(await tap(pg, f'ex-pick-{BENCH}') and await tap(pg, 'lets-go') and await tap(pg, 'start-workout-pick') and await on_path(pg, '/workout'), f'{s} I2 could not start a third workout')
    ok(await check_off(pg, 1), f'{s} I2 could not check off a set in the third workout')
    await remembered(pg)
    await pg.evaluate(f"""() => {{
      const t = JSON.parse(localStorage.getItem('{STATE_KEY}'));
      t.session.body.workoutDay = t.session.body.picksDay = ({YESTERDAY})();
      t.today.body.startedAt -= 86400000;
      localStorage.setItem('{STATE_KEY}', JSON.stringify(t));
    }}""")
    await pg.close(); pg = await run.open('/')
    ok(await find(pg, 'unfinished-card') is not None, f'{s} I2 no Unfinished workout card for the third workout')
    ok((await remembered(pg))['session']['pickedExercises'] == [BENCH], f'{s} I2 the open workout lost its picks on a new day')
    ok(await tap(pg, 'unfinished-finish'), f'{s} I2 no Finish it now')
    closed = await remembered(pg)
    ok(len(closed['today']['finished']) == 3 and closed['session']['unfinishedEarlier'] is False, f"{s} I2 Finish it now did not save the older workout: {len(closed['today']['finished'])}")
    ok(closed['session']['pickedExercises'] == [] and closed['session']['selectedGroups'] == [] and closed['today']['sets'] == {}, f"{s} I2 Finish it now left yesterday's picks: {closed['session']['pickedExercises']} {closed['session']['selectedGroups']}")
    message = await text(pg, 'today-message', 1500)
    ok(message is not None and 'Workout finished.' in message and 'saved' in message, f'{s} I2 the message after Finish it now: {message!r}')

    # -- S. Stats offers Back to the workout only for today's workout (Ryan, 2026-12-12) ------------------------------
    await pg.goto(BASE + '/stats?from=finish', wait_until='networkidle'); await pg.wait_for_timeout(900)
    ok(await find(pg, 'stats-back-to-workout') is not None, f"{s} S no Back to the workout for today's workout")
    # Every finished workout moved back one day, as if they were all from yesterday.
    await pg.evaluate(f"""() => {{
      const t = JSON.parse(localStorage.getItem('{FINISHED_KEY}'));
      const moved = {{}};
      for (const row of Object.values(t)) {{
        row.workout.finishedAt -= 86400000; if (row.workout.startedAt) row.workout.startedAt -= 86400000;
        row.id = String(row.workout.finishedAt); moved[row.id] = row;
      }}
      localStorage.setItem('{FINISHED_KEY}', JSON.stringify(moved));
    }}""")
    await pg.close(); pg = await run.open('/stats?from=finish')
    ok(await find(pg, 'stats-empty', 300) is None and await find(pg, 'stats-workout-name') is not None, f'{s} S Stats did not show the older workout')
    ok(await find(pg, 'stats-back-to-workout', 800) is None, f'{s} S Back to the workout shows for a workout from an earlier day')
    ok(await find(pg, 'stats-pick-up', 300) is None, f'{s} S Pick up where you left off shows for a workout from an earlier day')

    # -- J. Broken saved data never stops the app ---------------------------------------------------------------------
    good_finished = await pg.evaluate(f"localStorage.getItem('{FINISHED_KEY}')")
    await pg.evaluate(f"""() => localStorage.setItem('{STATE_KEY}', '{{"session":{{"id":"session","body":{{"pickedExercises":["barbell-be')""")
    await pg.close(); pg = await run.open('/')
    ok(await find(pg, 'group-Chest') is not None, f'{s} J the app did not open with a cut-off record')
    info = await start_info(pg)
    broke = await remembered(pg)
    ok(info['loaded']['status'] == 'loaded' and info['loaded']['finished'] == 3, f"{s} J the finished workouts were lost with the other record broken: {info['loaded']}")
    ok(broke['session']['pickedExercises'] == [] and broke['session']['selectedGroups'] == [], f'{s} J the broken record did not start fresh')
    for bad in ('not json at all', '{"a":', '[1,2,3]', 'null'):
        await pg.evaluate(f"""bad => {{ localStorage.setItem('{STATE_KEY}', bad); localStorage.setItem('{FINISHED_KEY}', bad); localStorage.setItem('{META_KEY}', bad); }}""", bad)
        await pg.close(); pg = await run.open('/')
        ok(await find(pg, 'group-Chest') is not None and await path(pg) == '/', f'{s} J the app did not open with saved data {bad!r}')
        info = await start_info(pg)
        ok(info['loaded']['status'] == 'fresh', f"{s} J saved data {bad!r} did not start fresh: {info['loaded']}")
        # It keeps going: a pick made now is saved and comes back.
        await tap(pg, 'group-Legs'); await remembered(pg)
        await pg.reload(wait_until='networkidle'); await pg.wait_for_timeout(900)
        ok((await remembered(pg))['session']['selectedGroups'] == ['Legs'], f'{s} J nothing is remembered after starting fresh from {bad!r}')

    # -- K. Data saved by a newer app is left alone -------------------------------------------------------------------
    await pg.evaluate(f"""good => {{
      localStorage.setItem('{FINISHED_KEY}', good);
      const meta = JSON.parse(localStorage.getItem('{META_KEY}')); meta['phone.version'] = '99';
      localStorage.setItem('{META_KEY}', JSON.stringify(meta));
    }}""", good_finished)
    state_text = await pg.evaluate(f"localStorage.getItem('{STATE_KEY}')")
    await pg.close(); pg = await run.open('/')
    info = await start_info(pg)
    ok(info['loaded']['status'] == 'newer' and info['loaded']['version'] == 99, f"{s} K newer data: {info['loaded']}")
    ok(await find(pg, 'group-Chest') is not None, f'{s} K the app did not open over newer data')
    await tap(pg, 'group-Core'); await remembered(pg)
    ok(await pg.evaluate(f"localStorage.getItem('{STATE_KEY}')") == state_text and await pg.evaluate(f"localStorage.getItem('{FINISHED_KEY}')") == good_finished, f'{s} K newer data was written over')

    # -- M. Erase everything on this phone (Settings, Ryan 2026-12-12) ------------------------------------------------
    # Back to this app's version, so everything saved is read again first.
    await pg.evaluate(f"""() => {{ const meta = JSON.parse(localStorage.getItem('{META_KEY}')); meta['phone.version'] = '1'; localStorage.setItem('{META_KEY}', JSON.stringify(meta)); }}""")
    await pg.close(); pg = await run.open('/')
    ok(await tap(pg, 'star-Arms'), f'{s} M could not star Arms')
    await remembered(pg)
    await pg.goto(BASE + '/profile', wait_until='networkidle'); await pg.wait_for_timeout(900)
    full = await remembered(pg)
    ok(len(full['today']['finished']) == 3 and 'Arms' in full['session']['starredGroups'], f"{s} M the saved data did not come back before erasing: {len(full['today']['finished'])} {full['session']['starredGroups']}")
    ok(await tap(pg, 'erase-phone'), f'{s} M no Erase everything on this phone button in Settings')
    confirm = await text(pg, 'erase-phone-confirm')
    ok(confirm is not None and 'Erase everything on this phone?' in confirm and "This removes your workouts, history, stars and settings from this phone. It can't be undone." in confirm, f'{s} M the confirm wording: {confirm!r}')
    sizes = await pg.evaluate("""() => ['erase-phone-cancel', 'erase-phone-yes'].map(id => { const r = [...document.querySelectorAll(`[data-testid="${id}"]`)].find(e => e.offsetParent).getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; })""")
    ok(sizes[0] == sizes[1] and sizes[0][0] >= 44 and sizes[0][1] >= 44, f'{s} M Cancel and Erase are not two equal-sized buttons: {sizes}')
    ok(await text(pg, 'erase-phone-cancel') == 'Cancel' and await text(pg, 'erase-phone-yes') == 'Erase', f'{s} M the button words')
    # Cancel changes nothing.
    ok(await tap(pg, 'erase-phone-cancel') and await find(pg, 'erase-phone-confirm', 300) is None, f'{s} M Cancel did not close the confirm step')
    ok(len((await remembered(pg))['today']['finished']) == 3 and await pg.evaluate(f"localStorage.getItem('{FINISHED_KEY}')") is not None, f'{s} M Cancel erased something')
    # Erase: a fresh start on Home.
    ok(await tap(pg, 'erase-phone') and await tap(pg, 'erase-phone-yes'), f'{s} M could not press Erase')
    ok(await on_path(pg, '/'), f'{s} M after Erase the app did not open Home: {await path(pg)}')
    message = await text(pg, 'today-message', 1500)
    ok(message == 'Everything on this phone is erased.', f'{s} M the message after Erase: {message!r}')
    gone = await remembered(pg)
    ok(gone['today']['finished'] == [] and gone['today']['sets'] == {} and gone['session']['workoutInProgress'] is False, f"{s} M workouts left after Erase: {len(gone['today']['finished'])}")
    ok(gone['session']['starredGroups'] == ['Chest', 'Back'] and gone['session']['selectedGroups'] == [] and gone['session']['pickedExercises'] == [], f"{s} M stars or picks not back to a fresh start: {gone['session']['starredGroups']}")
    ok(not any(line.get('onPhone') for line in gone['history']), f'{s} M the history from this phone is still shown after Erase')
    ok(gone['settings'] == fresh_settings and gone['today']['units'] == 'lb', f"{s} M settings not back to a fresh start: {gone['settings']} {gone['today']['units']}")
    ok(await find(pg, 'unfinished-card', 300) is None and await find(pg, 'workout-in-progress', 300) is None, f'{s} M Home shows a workout after Erase')
    keys = await pg.evaluate("Object.keys(localStorage).filter(key => key.startsWith('gymbro.sync'))")
    ok(keys == [], f'{s} M something is still saved after Erase: {keys}')
    # Opening the app again is a brand new device; and it remembers again from there.
    await pg.close(); pg = await run.open('/')
    info = await start_info(pg)
    ok(info['loaded']['status'] == 'fresh', f"{s} M opening after Erase is not a fresh start: {info['loaded']}")
    await tap(pg, 'group-Arms'); await remembered(pg)
    await pg.close(); pg = await run.open('/')
    ok((await remembered(pg))['session']['selectedGroups'] == ['Arms'], f'{s} M nothing is remembered after Erase')
    await pg.close()
    await run.ctx.close()

    # -- T. Home's Last session card pins the validator's numbers (validation of GYM-257.1, 2026-12-12) ----------------
    run.ctx = await run.context()
    pg = await run.open('/')
    async def bench_workout(sets_typed, check):
        ok(await tap(pg, 'group-Chest') and await tap(pg, 'next-pick') and await on_path(pg, '/pick-exercises'), f'{s} T could not open Pick exercises')
        if await attr(pg, f'ex-pick-{BENCH}', 'aria-checked') != 'true' and await attr(pg, f'ex-pick-{BENCH}', 'aria-pressed') != 'true' and await find(pg, f'yw-card-{BENCH}', 300) is None:
            await tap(pg, f'ex-pick-{BENCH}')
        await tap(pg, 'lets-go', 1500)
        if await find(pg, f'yw-card-{BENCH}', 1500) is None:
            await run.pick_step(pg, 'workout')
        if await attr(pg, f'yw-card-toggle-{BENCH}', 'aria-expanded') != 'true':
            await tap(pg, f'yw-card-toggle-{BENCH}')
        for index, (weight, reps) in enumerate(sets_typed):
            await tap(pg, f'yw-set-{BENCH}-{index}')
            ok(await typein(pg, f'yw-weight-{BENCH}-{index}-value', weight) and await typein(pg, f'yw-reps-{BENCH}-{index}-value', reps), f'{s} T could not set bench set {index + 1}')
            await tap(pg, f'yw-done-set-{BENCH}-{index}')
        ok(await tap(pg, 'start-workout-pick') and await on_path(pg, '/workout'), f'{s} T could not start')
        for number in check:
            ok(await check_off(pg, number), f'{s} T could not check off set {number}')
        ok(await tap(pg, 'finish-workout') and await on_path(pg, '/stats'), f'{s} T could not finish')
        await remembered(pg)
    await bench_workout([('135', '10'), ('145', '8')], [1, 2])
    await pg.goto(BASE + '/', wait_until='networkidle'); await pg.wait_for_timeout(900)
    ok(await text(pg, 'last-session-numbers') == '2 sets, 2,510 lb moved' and await find(pg, 'last-session-change', 300) is None, f"{s} T Last session after the first workout: {await text(pg, 'last-session-numbers')!r} {await text(pg, 'last-session-change', 300)!r}")
    # That workout moves to yesterday; today only 135 x 10 is checked off: 1,160 lb less than last time.
    await pg.evaluate(f"""() => {{
      const t = JSON.parse(localStorage.getItem('{FINISHED_KEY}'));
      const moved = {{}};
      for (const row of Object.values(t)) {{
        row.workout.finishedAt -= 86400000; if (row.workout.startedAt) row.workout.startedAt -= 86400000;
        row.id = String(row.workout.finishedAt); moved[row.id] = row;
      }}
      localStorage.setItem('{FINISHED_KEY}', JSON.stringify(moved));
    }}""")
    await pg.close(); pg = await run.open('/')
    ok(await text(pg, 'last-session-numbers') == '2 sets, 2,510 lb moved', f"{s} T Last session from yesterday: {await text(pg, 'last-session-numbers')!r}")
    await bench_workout([('135', '10')], [1])
    await pg.goto(BASE + '/', wait_until='networkidle'); await pg.wait_for_timeout(900)
    ok(await text(pg, 'last-session-numbers') == '1 set, 1,350 lb moved', f"{s} T Last session after the second workout: {await text(pg, 'last-session-numbers')!r}")
    ok(await text(pg, 'last-session-change') == '-1,160 lb from last time', f"{s} T from last time: {await text(pg, 'last-session-change')!r}")
    await pg.close()

    # -- U. A slow or broken storage never loses saved data silently (validation of GYM-257.1, risks 1 and 2) --------
    # Slow: the storage answers 7 s late, after the app has opened (it waits at most 5 s).
    pg = await run.open('/?rememberDelay=7000')
    ok(await find(pg, 'group-Chest', 8000) is not None, f'{s} U the app did not open while the storage was slow')
    ok(await find(pg, 'save-trouble', 2000) is not None and (await text(pg, 'save-trouble') or '').strip() == "Can't save on this phone right now", f"{s} U no notice while the storage was slow: {await text(pg, 'save-trouble', 300)!r}")
    waiting = await pg.evaluate('JSON.parse(JSON.stringify(window.__remember.state()))')
    ok(waiting['today']['finished'] == [], f"{s} U saved workouts were shown before the storage answered")
    ok(await tap(pg, 'star-Arms'), f'{s} U could not star Arms while waiting')
    await pg.wait_for_function('window.__remember.loaded() !== null', timeout=12000)
    await pg.wait_for_timeout(600)
    ok(await find(pg, 'save-trouble', 500) is None, f'{s} U the notice stayed after the storage answered')
    late = await remembered(pg)
    ok(len(late['today']['finished']) == 2, f"{s} U the saved workouts did not come back when the storage answered late: {len(late['today']['finished'])}")
    ok('Arms' in late['session']['starredGroups'], f'{s} U the star set while waiting was lost: {late["session"]["starredGroups"]}')
    ok(await text(pg, 'last-session-numbers') == '1 set, 1,350 lb moved', f"{s} U Last session after the late answer: {await text(pg, 'last-session-numbers')!r}")
    await pg.close(); pg = await run.open('/')
    again = await remembered(pg)
    ok(len(again['today']['finished']) == 2 and 'Arms' in again['session']['starredGroups'], f"{s} U after the late answer, saving did not start or wrote over saved data: {len(again['today']['finished'])} {again['session']['starredGroups']}")
    ok(await find(pg, 'save-trouble', 300) is None, f'{s} U the notice shows with a working storage')
    await pg.close()
    # Broken: the storage never answers. The notice stays, and Erase says honestly that nothing was erased.
    pg = await run.open('/?rememberFail=1')
    ok(await find(pg, 'group-Chest', 8000) is not None, f'{s} U the app did not open with a broken storage')
    await pg.wait_for_timeout(1500)
    ok(await find(pg, 'save-trouble', 500) is not None, f'{s} U no notice with a broken storage')
    rows_before = await pg.evaluate(f"localStorage.getItem('{FINISHED_KEY}')")
    await pg.goto(BASE + '/profile', wait_until='networkidle')
    await find(pg, 'erase-phone', 8000)
    ok(await tap(pg, 'erase-phone') and await tap(pg, 'erase-phone-yes'), f'{s} U could not press Erase with a broken storage')
    failed = await text(pg, 'erase-phone-failed', 8000)
    ok(failed == "Nothing was erased. This phone's storage isn't answering right now. Try again in a moment.", f'{s} U Erase with a broken storage said: {failed!r}')
    ok(await path(pg) == '/profile' and await pg.evaluate(f"localStorage.getItem('{FINISHED_KEY}')") == rows_before, f'{s} U Erase with a broken storage changed something')
    await pg.close()
    pg = await run.open('/')
    ok(len((await remembered(pg))['today']['finished']) == 2, f'{s} U the saved workouts were lost after the broken run')
    await pg.close()
    await run.ctx.close()

    # -- L. The other check scripts keep their fresh start ------------------------------------------------------------
    ctx = await run.context()
    pg = await run.open('/', remember=False, ctx=ctx)
    ok(await pg.evaluate('window.__remember.on()') is False, f'{s} L a test build driven by a test tool remembers without being asked')
    await tap(pg, 'group-Chest')
    await pg.wait_for_timeout(300)
    keys = await pg.evaluate("Object.keys(localStorage).filter(key => key.startsWith('gymbro.sync'))")
    ok(keys == [], f'{s} L something was saved without ?remember=1: {keys}')
    await pg.reload(wait_until='networkidle'); await pg.wait_for_timeout(900)
    ok(await attr(pg, 'group-Chest', 'aria-checked') == 'false', f'{s} L a reload without ?remember=1 did not start fresh')
    # ?remember=1 holds for the tab; ?remember=0 turns it off again.
    await pg.goto(BASE + '/?remember=1', wait_until='networkidle'); await pg.wait_for_timeout(700)
    await tap(pg, 'group-Back'); await remembered(pg)
    await pg.goto(BASE + '/', wait_until='networkidle'); await pg.wait_for_timeout(700)
    ok(await attr(pg, 'group-Back', 'aria-checked') == 'true', f'{s} L ?remember=1 did not hold for the tab')
    await pg.goto(BASE + '/?remember=0', wait_until='networkidle'); await pg.wait_for_timeout(700)
    ok(await attr(pg, 'group-Back', 'aria-checked') == 'false' and await pg.evaluate('window.__remember.on()') is False, f'{s} L ?remember=0 did not turn remembering off')
    await pg.close()
    await ctx.close()

    ok(run.errors == [], f'{s} errors in the browser: {run.errors[:5]}')


async def browser(size, times, video):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for _ in range(times):
            await flow(Run(b, size, video))
        await b.close()


def main():
    args = sys.argv[1:]
    video = None
    if '--video' in args:
        i = args.index('--video'); video = os.path.abspath(args[i + 1]); del args[i:i + 2]
    what = args[0] if args else 'unit'
    times = int(args[1]) if len(args) > 1 else 1
    if what == 'unit':
        passed = unit(times)
        print(json.dumps({'part': 'unit', 'checks': checks, 'unit_tests_passed': passed, 'runs': times, 'failed': len(fails)}))
    elif what in SIZES:
        asyncio.run(browser(what, times, video))
        print(json.dumps({'part': 'browser', 'size': what, 'runs': times, 'checks': checks, 'failed': len(fails)}))
    else:
        print('usage: check-remember.py unit [times] | phone|tablet|desktop [times] [--video DIR]'); sys.exit(2)
    for f in fails:
        print('FAIL:', f)
    sys.exit(1 if fails else 0)


main()
