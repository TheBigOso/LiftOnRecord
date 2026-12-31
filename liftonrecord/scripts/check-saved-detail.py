"""Checks the saved workout detail screen (screen 4b) and its Edit page (screen 4c) in a real browser (GYM-249).

Build a TEST build (switch off) and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 9110
Then run, once per size, with how many times to repeat:
    GYM_BASE=http://localhost:9110 python3 scripts/check-saved-detail.py phone 1
Set SHOTS=<folder> to also save proof screenshots there. Prints the number of checks and every failure.
"""
import os, datetime
import asyncio, sys, json
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:9110')
SHOTS = os.environ.get('SHOTS', '')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
fails = []; checks = 0

def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)

S4 = '[data-testid="screen-4"]'
SD = '[data-testid="screen-4b"]'
SE = '[data-testid="screen-4c"]'

async def path(pg): return await pg.evaluate('location.pathname')
async def on(pg, p, wait=3000):
    waited = 0
    while await path(pg) != p:
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120
    return True
async def go(pg, p, q=''):
    # The first page of Pick exercises is hidden (GYM-362); this keeps its checks running until it is removed.
    await pg.goto(BASE + p + q + ('&' if '?' in p + q else '?') + 'pickFirst=on', wait_until='networkidle'); await pg.wait_for_timeout(700)
async def el(pg, scope, tid):
    for e in reversed(await pg.query_selector_all(f'{scope} [data-testid="{tid}"]')):
        if await e.is_visible(): return e
    return None
async def shown(pg, scope, tid, wait=2500):
    waited = 0
    while True:
        if await el(pg, scope, tid): return True
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120
async def tap(pg, scope, tid):
    if not await shown(pg, scope, tid): return False
    e = await el(pg, scope, tid)
    await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(250); return True
async def day(pg):
    """Today's muscles, as Change beside the title says them to a screen reader (GYM-424)."""
    e = pg.locator('[data-testid="change-muscles"]:visible').last
    return (await e.get_attribute('aria-label')).split('Today: ')[1] if await e.count() else None
async def text(pg, scope, tid):
    e = await el(pg, scope, tid)
    return (await e.inner_text()).strip() if e else None
async def attr(pg, scope, tid, a):
    e = await el(pg, scope, tid)
    return await e.get_attribute(a) if e else None
async def rect(pg, scope, tid):
    e = await el(pg, scope, tid)
    return await e.bounding_box() if e else None
async def ids(pg, scope, prefix):
    return await pg.evaluate("""([s,p])=>[...document.querySelectorAll(`${s} [data-testid^="${p}"]`)].filter(e=>e.offsetParent!==null).map(e=>e.dataset.testid.slice(p.length))""", [scope, prefix])
async def shot(pg, size, name):
    if SHOTS:
        os.makedirs(SHOTS, exist_ok=True)
        await pg.screenshot(path=os.path.join(SHOTS, f'{size}-{name}.png'), full_page=False)
async def no_sideways(pg): return not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1')

async def open_detail(pg, wid, q=''):
    await go(pg, '/pick-exercises', q)
    await tap(pg, S4, f'saved-load-{wid}')
    return await on(pg, '/saved-workout') and await shown(pg, SD, 'saved-start')

async def checks_once(pg, size, first):
    today = datetime.date.today(); today_text = f'{today.day} {MONTHS[today.month - 1]}'
    # 1 a row opens the detail screen (it no longer loads at once) with everything about the workout
    ok(await open_detail(pg, 'saved-push-day'), f'{size} row did not open the detail screen: {await path(pg)}')
    ok(await text(pg, SD, 'saved-detail-name') == 'Push day', f'{size} name {await text(pg, SD, "saved-detail-name")}')
    ok(await text(pg, SD, 'saved-detail-groups') == 'Chest, Shoulders, Arms', f'{size} groups {await text(pg, SD, "saved-detail-groups")}')
    meta = await text(pg, SD, 'saved-detail-meta') or ''
    ok('4 exercises' in meta and 'Last done 5 Dec' in meta and 'Saved 1 Dec' in meta, f'{size} meta {meta}')
    ok(await ids(pg, SD, 'saved-detail-exercise-') == ['barbell-bench-press', 'dumbbell-bench-press', 'dumbbell-lateral-raise', 'cable-pushdown'], f'{size} exercise order {await ids(pg, SD, "saved-detail-exercise-")}')
    row = await text(pg, SD, 'saved-detail-exercise-barbell-bench-press') or ''
    ok('4 sets of 8 at 155 lb' in row, f'{size} sets line {row}')
    for tid in ('saved-start', 'saved-edit', 'saved-share', 'back-button'):
        r = await rect(pg, SD if tid != 'back-button' else '', tid)
        ok(r and r['height'] >= 44 and r['width'] >= 44, f'{size} {tid} too small {r}')
    ok(await attr(pg, '', 'back-button', 'aria-label') == 'Back to Pick exercises', f'{size} back label {await attr(pg, "", "back-button", "aria-label")}')
    ok(await no_sideways(pg), f'{size} sideways scroll on the detail screen')
    if first: await shot(pg, size, '1-detail')
    # 2 Back returns to Pick exercises, nothing loaded
    await tap(pg, '', 'back-button')
    ok(await on(pg, '/pick-exercises') and await shown(pg, S4, 'saved-workouts'), f'{size} back did not return to Pick exercises: {await path(pg)}')
    # 3 the unnamed workout shows its groups and date as its name, and Not done yet
    await open_detail(pg, 'saved-back-legs')
    ok(await text(pg, SD, 'saved-detail-name') == 'Back, Legs, Glutes, 3 Dec', f'{size} unnamed title {await text(pg, SD, "saved-detail-name")}')
    ok(await text(pg, SD, 'saved-detail-last-done') == 'Not done yet', f'{size} never done {await text(pg, SD, "saved-detail-last-done")}')
    ok('3 sets of 8, bodyweight' in (await text(pg, SD, 'saved-detail-exercise-pull-up') or ''), f'{size} bodyweight line')
    # 4 the coach workout: tag, saved in kg. The slim app (GYM-314) hides the AI coach, so its saved row never
    # fills; nothing was deleted, so ?slim=off puts that switch aside and the row and its tag are still checked.
    await open_detail(pg, 'coach', '?coach=1&slim=off')
    ok(await shown(pg, SD, 'saved-detail-name'), f'{size} the coach workout did not open: {await path(pg)}')
    ok('From your AI coach' in (await pg.inner_text(SD) if await shown(pg, SD, 'saved-detail-name') else ''), f'{size} coach tag missing')
    # 5 Edit: rename, reorder, remove, add, Save returns to the detail screen with the changes
    await open_detail(pg, 'saved-push-day')
    await tap(pg, SD, 'saved-edit')
    ok(await on(pg, '/saved-workout-edit') and await shown(pg, SE, 'saved-edit-name'), f'{size} Edit did not open: {await path(pg)}')
    ok(await attr(pg, '', 'back-button', 'aria-label') == 'Back to Saved workout', f'{size} edit back label {await attr(pg, "", "back-button", "aria-label")}')
    ok(await attr(pg, SE, 'saved-edit-up-barbell-bench-press', 'aria-disabled') == 'true', f'{size} first Up not disabled')
    ok(await attr(pg, SE, 'saved-edit-down-cable-pushdown', 'aria-disabled') == 'true', f'{size} last Down not disabled')
    for tid in ('saved-edit-up-dumbbell-bench-press', 'saved-edit-remove-dumbbell-bench-press', 'saved-edit-save', 'saved-edit-cancel'):
        r = await rect(pg, SE, tid); ok(r and r['height'] >= 44 and r['width'] >= 44, f'{size} {tid} too small {r}')
    name = await el(pg, SE, 'saved-edit-name'); await name.fill('Push day heavy')
    await tap(pg, SE, 'saved-edit-down-barbell-bench-press')
    ok((await ids(pg, SE, 'saved-edit-row-'))[:2] == ['dumbbell-bench-press', 'barbell-bench-press'], f'{size} move down {await ids(pg, SE, "saved-edit-row-")}')
    await tap(pg, SE, 'saved-edit-up-cable-pushdown')
    await tap(pg, SE, 'saved-edit-remove-dumbbell-lateral-raise')
    box = await el(pg, SE, 'saved-edit-search'); await box.fill('push up'); await pg.wait_for_timeout(300)
    ok(await shown(pg, SE, 'saved-edit-add-push-up'), f'{size} search found no push-up {await ids(pg, SE, "saved-edit-add-")}')
    await tap(pg, SE, 'saved-edit-add-push-up')
    ok(await attr(pg, SE, 'saved-edit-add-push-up', 'aria-disabled') == 'true', f'{size} added exercise can be added twice')
    if first: await shot(pg, size, '2-edit')
    await box.fill('')
    ok(await ids(pg, SE, 'saved-edit-row-') == ['dumbbell-bench-press', 'barbell-bench-press', 'cable-pushdown', 'push-up'], f'{size} edit list {await ids(pg, SE, "saved-edit-row-")}')
    ok(await no_sideways(pg), f'{size} sideways scroll on Edit')
    await tap(pg, SE, 'saved-edit-save')
    ok(await on(pg, '/saved-workout') and await text(pg, SD, 'saved-detail-name') == 'Push day heavy', f'{size} save did not return with the new name: {await path(pg)} {await text(pg, SD, "saved-detail-name")}')
    ok(await ids(pg, SD, 'saved-detail-exercise-') == ['dumbbell-bench-press', 'barbell-bench-press', 'cable-pushdown', 'push-up'], f'{size} saved order {await ids(pg, SD, "saved-detail-exercise-")}')
    # an added exercise starts with the standard sets and reps (Workout settings) at weight 0
    ok(', bodyweight' in (await text(pg, SD, 'saved-detail-exercise-push-up') or ''), f'{size} added sets {await text(pg, SD, "saved-detail-exercise-push-up")}')
    ok(await text(pg, SD, 'saved-detail-groups') == 'Chest, Arms', f'{size} groups after edit {await text(pg, SD, "saved-detail-groups")}')
    if first: await shot(pg, size, '3-after-edit')
    # the list shows the new name too
    await tap(pg, '', 'back-button'); await on(pg, '/pick-exercises')
    ok('Push day heavy' in (await text(pg, S4, 'saved-row-saved-push-day') or ''), f'{size} list not renamed')
    # 6 Cancel and the back button drop the changes and return to the detail screen
    await tap(pg, S4, 'saved-load-saved-push-day'); await tap(pg, SD, 'saved-edit')
    await (await el(pg, SE, 'saved-edit-name')).fill('Throw away'); await tap(pg, SE, 'saved-edit-cancel')
    ok(await on(pg, '/saved-workout') and await text(pg, SD, 'saved-detail-name') == 'Push day heavy', f'{size} cancel kept changes')
    await tap(pg, SD, 'saved-edit'); await tap(pg, SE, 'saved-edit-remove-push-up'); await tap(pg, '', 'back-button')
    ok(await on(pg, '/saved-workout') and 'push-up' in await ids(pg, SD, 'saved-detail-exercise-'), f'{size} back from Edit kept changes or went to {await path(pg)}')
    # 7 Save with nothing left says so and stays
    await tap(pg, SD, 'saved-edit')
    for wid in list(await ids(pg, SE, 'saved-edit-row-')):
        await tap(pg, SE, f'saved-edit-remove-{wid}')
    ok(await shown(pg, SE, 'saved-edit-empty'), f'{size} no empty line in Edit')
    await tap(pg, SE, 'saved-edit-save')
    ok(await shown(pg, SE, 'saved-edit-message') and await path(pg) == '/saved-workout-edit', f'{size} empty save was allowed')
    await tap(pg, SE, 'saved-edit-cancel')
    # 8 Share: copies the text (this browser has no share sheet), with no weights in it
    await go(pg, '/saved-workout', '?id=saved-push-day')
    await tap(pg, SD, 'saved-share')
    msg = await text(pg, SD, 'saved-message') or ''
    ok('Weights are left out' in msg, f'{size} share message {msg}')
    if 'Copied' in msg:
        clip = await pg.evaluate('navigator.clipboard.readText()')
        ok(clip.startswith('Push day') and 'Barbell Bench Press: 4 sets of 8' in clip and ' lb' not in clip, f'{size} shared text {clip[:200]}')
    if first: await shot(pg, size, '4-share')
    # 9 Start loads it as the row used to and marks it done today
    await go(pg, '/pick-exercises')
    await tap(pg, S4, 'saved-load-saved-back-legs'); await tap(pg, SD, 'saved-start')
    # GYM-327: the Workout page, not started, instead of Your workout.
    ok(await on(pg, '/workout'), f'{size} Start did not open the Workout page: {await path(pg)}')
    ok(await shown(pg, '[data-testid="screen-5"]', 'workout-start'), f'{size} no Start workout on the loaded workout')
    await tap(pg, '', 'main-workout'); await on(pg, '/pick-exercises'); await tap(pg, S4, 'next-pick')
    await shown(pg, '', 'change-muscles')
    ok(await day(pg) == 'Back, Legs and Glutes', f'{size} Start groups {await day(pg)}')
    await tap(pg, '', 'change-muscles')
    ok(f'Last done {today_text}' in (await text(pg, S4, 'saved-row-saved-back-legs') or ''), f'{size} last done not today {await text(pg, S4, "saved-row-saved-back-legs")}')
    # 10 missing and empty states
    await go(pg, '/saved-workout', '?id=not-a-workout')
    ok(await shown(pg, SD, 'saved-detail-missing'), f'{size} no missing state')
    if first: await shot(pg, size, '5-missing')
    await tap(pg, SD, 'saved-detail-to-list')
    ok(await on(pg, '/pick-exercises'), f'{size} missing button went to {await path(pg)}')
    await go(pg, '/saved-workout', '?saved=0')
    ok(await shown(pg, SD, 'saved-detail-missing'), f'{size} nothing saved: no missing state')
    await go(pg, '/saved-workout-edit', '?id=gone')
    ok(await shown(pg, SE, 'saved-edit-missing'), f'{size} edit missing state')

async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': w, 'height': h})
        await ctx.grant_permissions(['clipboard-read', 'clipboard-write'], origin=BASE)
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
        for rep in range(reps):
            await checks_once(pg, size, rep == 0)
        for rw in (320, 360, 600, 1024, 1440):
            await pg.set_viewport_size({'width': rw, 'height': 800})
            await go(pg, '/saved-workout', '?id=saved-push-day')
            ok(await no_sideways(pg), f'{size} at {rw} sideways scroll on the detail screen')
            await go(pg, '/saved-workout-edit', '?id=saved-push-day')
            ok(await no_sideways(pg), f'{size} at {rw} sideways scroll on Edit')
        ok(not errs, f'{size} errors: {errs[:3]}')
        await b.close()
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))

asyncio.run(run(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1))
