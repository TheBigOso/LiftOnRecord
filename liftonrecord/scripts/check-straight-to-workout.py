"""Checks that the Your workout page is off and every way in goes straight to the Workout page (GYM-327), in a real browser.

  1 Muscle groups -> exercises -> Let's go: the workout is started and the Workout page opens. Two steps, no third.
  2 A workout idea, a saved workout and Give me a workout open the Workout page NOT started, with Start workout.
  3 With a workout going, Let's go and Use this workout ask first: Cancel changes nothing, Add keeps checked sets,
    Start new saves the old workout and starts with the new exercises.
  4 A loaded plan's name goes with its own workout and never lands on the next one.
  5 Back from the Workout page returns to the exercise step; ?step=workout opens the exercise step.
  6 ?yourWorkout=on (test builds) still shows the page, so it can come back (GYM-326).

Build a TEST build and serve it first (see check-your-workout.py), then once per size:
    GYM_BASE=http://localhost:8102 python3 scripts/check-straight-to-workout.py phone 1 [folder for screenshots]
Prints the number of checks and every failure.
"""
import asyncio, json, os, sys, re
from playwright.async_api import async_playwright
from last_exercise import to_last_exercise, workout_going

BASE = os.environ.get('GYM_BASE', 'http://localhost:8102')
SIZES = {'phone': (390, 844), 'narrow': (320, 640), 'tablet': (1024, 768), 'desktop': (1440, 900)}
SHOTS = sys.argv[3] if len(sys.argv) > 3 else None
fails = []; checks = 0

def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)

def S(tid, screen): return f'[data-testid="screen-{screen}"] [data-testid="{tid}"]'
async def shown(pg, sel, wait=2500):
    try: await pg.wait_for_selector(sel, state='visible', timeout=wait); return True
    except Exception: return False
async def tap(pg, sel):
    if 'finish-workout' in sel: await to_last_exercise(pg)
    if not await shown(pg, sel): fails.append(f'not there to tap: {sel}'); return False
    # A set that is already open stays open (the one up next opens by itself, GYM-343).
    if re.search(r'"set-\d+"\]$', sel) and await pg.get_attribute(sel, 'aria-expanded') == 'true': return True
    await pg.eval_on_selector(sel, "e=>e.scrollIntoView({block:'center'})"); await pg.wait_for_timeout(200)
    await pg.click(sel, timeout=5000); await pg.wait_for_timeout(250); return True
async def on(pg, p):
    try: await pg.wait_for_function('p=>location.pathname===p', arg=p, timeout=4000); return True
    except Exception: return False
async def go(pg, q='', path='/pick-exercises'):
    # The first page of Pick exercises is hidden (GYM-362); this keeps its checks running until it is removed.
    await pg.goto(BASE + path + q + ('&' if '?' in path + q else '?') + 'pickFirst=on', wait_until='networkidle'); await pg.wait_for_timeout(500)
async def text(pg, sel):
    e = await pg.query_selector(sel); return (await e.inner_text()).strip() if e else ''
async def shot(pg, name, size):
    if SHOTS:
        os.makedirs(SHOTS, exist_ok=True); await pg.wait_for_timeout(500); await pg.screenshot(path=f'{SHOTS}/{name}-{size}.png')

async def pick(pg, ids):
    for i in ids: await tap(pg, S(f'ex-pick-{i}', 4))
async def ids_listed(pg):
    return await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="ex-pick-"]')].map(e=>e.dataset.testid.slice(8))""")
async def started(pg): return await shown(pg, S('sets-card', 5), 1500) and await workout_going(pg)
async def count(pg): return await text(pg, S('strip-count', 5))

async def not_started(pg, size, what):
    ok(await on(pg, '/workout'), f'{size} {what}: not on the Workout page')
    ok(await shown(pg, S('workout-start', 5)), f'{size} {what}: no Start workout button')
    ok(not await workout_going(pg), f'{size} {what}: already started')
    box = await (await pg.query_selector(S('workout-start', 5))).bounding_box()
    ok(box and box['y'] + box['height'] <= pg.viewport_size['height'], f'{size} {what}: Start workout is out of sight {box}')

async def finish_name(pg):
    """Finishes the workout on screen after one set, and reads the name the summary fills in ('' for none)."""
    await tap(pg, S('set-1', 5)); await tap(pg, S('set-done-1', 5))
    await tap(pg, S('finish-workout', 5)); await on(pg, '/stats')
    box = '[data-testid="stats-save-name"]'
    return await pg.input_value(box) if await shown(pg, box) else None

async def one(pg, size):
    # 1 pick by hand
    await go(pg, '?selected=Chest&step=exercises&noAds=1')
    ok(await pg.locator(S('step-switch', 4)).count() == 0, f'{size} the step line is still there (GYM-341)')
    three = (await ids_listed(pg))[:3]
    await pick(pg, three[:2]); await shot(pg, '1-pick-exercises', size)
    await tap(pg, S('lets-go', 4))
    ok(await on(pg, '/workout') and await started(pg), f'{size} Lets go did not start the workout')
    ok(await count(pg) == 'Exercise 1 of 2', f'{size} count {await count(pg)!r}')
    await shot(pg, '2-workout-started', size)
    # 5 back
    await pg.go_back(); await pg.wait_for_timeout(500)
    ok(await on(pg, '/pick-exercises') and await shown(pg, S('exercise-bar', 4)), f'{size} Back is not the exercise step')
    # 3 a workout is going: ask
    await pick(pg, three[2:3]); await tap(pg, S('lets-go', 4))
    ok(await shown(pg, S('start-ask', 4)), f'{size} no question with a workout going')
    await shot(pg, '3-already-in-a-workout', size)
    # unchecking is the cancel (GYM-386): the question goes, and the button goes back with nothing added
    ok(await pg.locator(S('start-ask-cancel', 4)).count() == 0, f'{size} the question still has a Cancel button')
    ok(await text(pg, S('lets-go', 4)) == 'Add exercise', f'{size} button with a new pick: {await text(pg, S("lets-go", 4))!r}')
    await pick(pg, three[2:3])
    ok(not await shown(pg, S('start-ask', 4), 300) and await text(pg, S('lets-go', 4)) == 'Back to workout', f'{size} unchecking did not cancel: {await text(pg, S("lets-go", 4))!r}')
    await shot(pg, '3b-unchecked', size)
    await tap(pg, S('lets-go', 4))
    ok(await on(pg, '/workout') and await started(pg) and await count(pg) == 'Exercise 1 of 2', f'{size} Back to workout: {await count(pg)!r}')
    # leave off on exercise 2, with a set done
    await tap(pg, S('strip-next', 5)); await tap(pg, S('set-1', 5)); await tap(pg, S('set-done-1', 5))
    ok(await count(pg) == 'Exercise 2 of 2', f'{size} could not move to exercise 2: {await count(pg)!r}')
    await pg.go_back(); await pg.wait_for_timeout(500)
    ok(await text(pg, S('lets-go', 4)) == 'Back to workout', f'{size} back on the list: {await text(pg, S("lets-go", 4))!r}')
    await tap(pg, S('lets-go', 4))
    ok(await count(pg) == 'Exercise 2 of 2', f'{size} nothing added did not open where it was left: {await count(pg)!r}')
    await pg.go_back(); await pg.wait_for_timeout(500)
    await pick(pg, three[2:3]); await tap(pg, S('lets-go', 4)); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
    ok(not await shown(pg, S('start-ask', 4), 300), f'{size} Escape does not cancel')
    await tap(pg, S('lets-go', 4)); await tap(pg, S('start-ask-add', 4))
    ok(await on(pg, '/workout') and await started(pg) and await count(pg) == 'Exercise 3 of 3', f'{size} Add did not open the new exercise (GYM-387): {await count(pg)!r}')
    await shot(pg, '3c-opened-on-the-new-one', size)
    await pg.go_back(); await pg.wait_for_timeout(500)
    await pick(pg, (await ids_listed(pg))[3:4])
    await tap(pg, S('lets-go', 4)); await tap(pg, S('start-ask-new', 4))
    ok(await on(pg, '/workout') and await started(pg), f'{size} Start new did not start')
    ok(await text(pg, S('test-last-finished', 5)) != '', f'{size} Start new did not save the old workout')

    # 2 and 4 a workout idea, then its name must not reach the next workout
    await go(pg, '?noAds=1')
    idea = await pg.evaluate("""()=>{const e=document.querySelector('[data-testid="screen-4"] [data-testid^="idea-load-"]');return e&&e.dataset.testid}""")
    ok(bool(idea), f'{size} no workout idea to load')
    if idea:
        await tap(pg, S(idea, 4)); await not_started(pg, size, 'idea'); await shot(pg, '4-loaded-plan', size)
        await tap(pg, S('workout-start', 5)); ok(await started(pg), f'{size} idea: Start workout')
        first = await finish_name(pg)
        ok(bool(first), f'{size} idea: no name on the summary')
        await tap(pg, '[data-testid="main-workout"]')
        await tap(pg, S('next-pick', 4)); await tap(pg, S('clear-picks', 4)); await tap(pg, '[data-testid="change-muscles"]'); await tap(pg, S('clear-groups', 4))
        await tap(pg, S('group-Chest', 4)); await tap(pg, S('next-pick', 4)); await pick(pg, three[:1]); await tap(pg, S('lets-go', 4))
        ok(await started(pg), f'{size} second workout did not start')
        second = await finish_name(pg)
        ok(second == '', f'{size} the idea name {first!r} reached the next workout {second!r}')

    # 4 the same with a loaded plan never started: every pick unticked by hand (GYM-344)
    await go(pg, '?noAds=1')
    if idea:
        await tap(pg, S(idea, 4)); await not_started(pg, size, 'idea again')
        await pg.go_back(); await pg.wait_for_timeout(500)
        if await shown(pg, S('next-pick', 4), 400): await tap(pg, S('next-pick', 4))
        await tap(pg, S('filters-toggle', 4)); await tap(pg, S('picked-only', 4))
        ticked = await pg.evaluate("()=>[...document.querySelectorAll('[data-testid=\"screen-4\"] [data-testid^=\"ex-pick-\"][aria-checked=\"true\"]')].map(e=>e.dataset.testid)")
        for t in ticked: await tap(pg, S(t, 4))
        ok(bool(ticked) and (await text(pg, S('picked-count', 4))).startswith('0 '), f'{size} could not untick the loaded plan: {ticked}')
        await tap(pg, S('picked-only', 4)); await pick(pg, (await ids_listed(pg))[:1]); await tap(pg, S('lets-go', 4))
        ok(await started(pg), f'{size} the workout after unticking did not start')
        third = await finish_name(pg)
        ok(third == '', f'{size} an unticked plan gave its name to the next workout: {third!r}')

    # 2 a saved workout
    await go(pg, '?noAds=1')
    row = await pg.evaluate("""()=>{const e=document.querySelector('[data-testid="screen-4"] [data-testid^="saved-load-"]');return e&&e.dataset.testid}""")
    ok(bool(row), f'{size} no saved workout row')
    if row:
        await tap(pg, S(row, 4)); await tap(pg, '[data-testid="saved-start"]'); await not_started(pg, size, 'saved')

    # 2 Give me a workout, not in a workout
    await go(pg, '?noAds=1')
    await tap(pg, S('give-me-workout', 4)); n = await pg.locator('[data-testid^="gmw-row-"]').count()
    await tap(pg, S('gmw-use', 4)); await not_started(pg, size, 'give me a workout')
    ok(await count(pg) == f'Exercise 1 of {n}', f'{size} give me: {await count(pg)!r} for {n}')

    # 3 Give me a workout with one going: nothing moves until the question is answered
    for answer in ('add', 'new'):
        await go(pg, f'?selected=Chest&step=exercises&noAds=1'); await pick(pg, three[:2]); await tap(pg, S('lets-go', 4)); await on(pg, '/workout')
        await pg.go_back(); await pg.wait_for_timeout(500); await tap(pg, '[data-testid="change-muscles"]'); await tap(pg, S('give-me-workout', 4))
        names = await pg.locator('[data-testid^="gmw-row-"]').count()
        await tap(pg, S('gmw-use', 4)); ok(await shown(pg, S('start-ask', 4)), f'{size} give me: no question')
        await tap(pg, S('start-ask-cancel', 4)); await tap(pg, S('next-pick', 4))
        ok((await text(pg, S('picked-count', 4))).startswith('2 '), f'{size} give me: Cancel changed the picks')
        await tap(pg, '[data-testid="change-muscles"]')
        # The card is made again after leaving the step.
        if not await shown(pg, S('gmw-use', 4), 400): await tap(pg, S('give-me-workout', 4)); names = await pg.locator('[data-testid^="gmw-row-"]').count()
        await tap(pg, S('gmw-use', 4)); await tap(pg, S(f'start-ask-{answer}', 4))
        ok(await on(pg, '/workout') and await started(pg), f'{size} give me {answer}: not in a workout')
        total = int((await count(pg)).split(' ')[-1] or 0)
        if answer == 'add': ok(names < total <= names + 2, f'{size} give me add: {total} of {names} and 2')
        else:
            ok(total == names, f'{size} give me new: {total} is not {names}')
            ok(len((await text(pg, S('test-last-finished', 5))).split()) == 2, f'{size} give me new: old workout not saved whole')

    # 5 and 6
    await go(pg, '?selected=Chest&step=workout&noAds=1')
    ok(await shown(pg, S('exercise-bar', 4)) and not await shown(pg, S('pick-workout-step', 4), 300), f'{size} ?step=workout still opens Your workout')
    await go(pg, '?selected=Chest&step=exercises&noAds=1&yourWorkout=on'); await pick(pg, three[:1]); await tap(pg, S('lets-go', 4))
    ok(await shown(pg, S('pick-workout-step', 4)), f'{size} ?yourWorkout=on does not show the page')

async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        for _ in range(reps): await one(pg, size)
        ok(not errs, f'{size} page errors {errs[:3]}')
        await b.close()
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))

asyncio.run(run(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1))
sys.exit(1 if fails else 0)
