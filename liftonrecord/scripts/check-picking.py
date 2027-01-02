"""Going back to the exercise list, picking from Details, the picked names and the exercise numbers (GYM-480 to GYM-483).

  python3 scripts/check-picking.py phone|narrow|tablet|desktop [times] [folder for pictures]

Needs a test build served at GYM_BASE (default http://localhost:8102).
  1 The search, a filter, Show more and the place in the list are the same after the Workout page, the muscle groups, Home,
    Search all and the browser's back. The search goes at Add exercise and not before; Finish starts over.
  2 Details: pick, see that it is picked, remove, add from there, also during a workout.
  3 Two or more picked: the names, +N more, all of them with Remove, and how many the button adds; during a workout only
    the new ones.
  4 Numbers on the list and Details, and a search for #2, #12001, one that is not there, and names with digits.
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8102')
SIZES = {'phone': (390, 844), 'narrow': (320, 640), 'tablet': (820, 1180), 'desktop': (1440, 900)}
size = sys.argv[1] if len(sys.argv) > 1 else 'phone'
times = int(sys.argv[2]) if len(sys.argv) > 2 else 1
shots = sys.argv[3] if len(sys.argv) > 3 else ''
fails, checks = [], 0

def ok(good, what):
    global checks
    checks += 1
    if not good: fails.append(f'{size} {what}')

P = '[data-testid="screen-4"]:visible '
L = lambda t: f'{P}[data-testid="{t}"]'
D = lambda t: f'[data-testid="exercise-details"] [data-testid="{t}"]'
V = lambda t: f'[data-testid="{t}"]:visible'
ROWS = P + '[data-testid^="ex-pick-"]'

async def shot(pg, name):
    if shots: os.makedirs(shots, exist_ok=True); await pg.wait_for_timeout(400); await pg.screenshot(path=f'{shots}/{name}-{size}.png')
async def text(pg, sel): return (await pg.locator(sel).first.inner_text()).strip()
async def slugs(pg, n=5): return await pg.evaluate("""n => { const s = [...document.querySelectorAll('[data-testid="screen-4"]')].find(e => e.offsetParent || e.getClientRects().length);
    return [...s.querySelectorAll('[data-testid^="ex-pick-"]')].slice(0, n).map(e => e.dataset.testid.slice(8)) }""", n)
SCROLLER = """const s = [...document.querySelectorAll('[data-testid="screen-4"]')].find(e => e.getClientRects().length);
    const box = [...s.querySelectorAll('div')].find(e => e.scrollHeight > e.clientHeight + 100 && getComputedStyle(e).overflowY !== 'visible');"""
async def scroll(pg, y): await pg.evaluate('y => {' + SCROLLER + 'box.scrollTop = y }', y); await pg.wait_for_timeout(300)
async def down(pg): return await pg.evaluate('() => {' + SCROLLER + 'return box ? Math.round(box.scrollTop) : 0 }')
async def place(pg):
    await pg.wait_for_selector(L('exercise-list')); await pg.wait_for_timeout(500)
    return [await pg.input_value(L('find-exercise')), await text(pg, L('filters-toggle')), await pg.locator(ROWS).count(), await slugs(pg, 999), await down(pg)]
def same(a, b): return a[:4] == b[:4] and abs(a[4] - b[4]) <= 2
def told(a): return [a[0], a[1], a[2], a[3][:2], a[4]]

async def start(pg, query=''):
    await pg.goto(f'{BASE}/pick-exercises?step=exercises&noAds=1&{query}', wait_until='networkidle'); await pg.wait_for_selector(L('exercise-list'))
async def pick(pg, n): await pg.locator(ROWS).nth(n).click(); await pg.wait_for_timeout(120)
async def find(pg, words): await pg.fill(L('find-exercise'), words); await pg.wait_for_timeout(350)
async def on_workout(pg): await pg.wait_for_selector('[data-testid="screen-5"]:visible [data-testid="strip-count"]'); await pg.wait_for_timeout(300)

async def far_down(pg, words='cable'):
    """A search of its own, a filter, one pick, Show more, and far down."""
    await find(pg, words)
    if await pg.locator(L('filters-area')).count() == 0: await pg.click(L('filters-toggle'))
    await pg.click(L('filter-equipment')); await pg.get_by_text('Cable', exact=True).last.click(); await pg.wait_for_timeout(200)
    await pick(pg, 2); await pg.click(L('show-more')); await pg.wait_for_timeout(300)
    await scroll(pg, 2500)
    at = await place(pg)
    ok(at[0] == words and at[2] == 80 and at[4] > 2000, f'could not get far down: {told(at)}')
    return at

async def going_back(pg):
    # By way of the muscle groups, the way the app does it, with an arms exercise on a chest day.
    await pg.goto(f'{BASE}/?noAds=1', wait_until='networkidle'); await pg.get_by_text('Build a workout').locator('visible=true').first.click()
    await pg.click(V('group-Chest')); await pg.click(V('next-pick'))
    await pg.wait_for_selector(L('exercise-list'))
    await find(pg, 'curl'); order = await slugs(pg, 40); await pick(pg, 3)
    ok(await slugs(pg, 40) == order, 'picking an exercise moved the results')
    await pg.click(L('clear-picks')) if await pg.locator(L('clear-picks')).count() else await pick(pg, 3)
    before = await far_down(pg)
    await pg.click(V('change-muscles')); await pg.wait_for_selector(V('next-pick')); await pg.wait_for_timeout(400); await pg.click(V('next-pick'))
    after = await place(pg); ok(same(before, after), f'muscle groups and Next: {told(before)} then {told(after)}')
    await pg.locator(L('filters-toggle')).scroll_into_view_if_needed(); await pg.wait_for_timeout(200)
    await pg.click(L('search-all')); await pg.click(V('sheet-close')); await pg.wait_for_timeout(300)
    after = await place(pg); ok(after[:4] == before[:4], f'Search all: {told(before)} then {told(after)}')
    await scroll(pg, 2300); before = await place(pg)
    await pg.click(V('main-home')); await pg.wait_for_timeout(500); await pg.click(V('main-workout')); await pg.wait_for_timeout(600)
    if await pg.locator(L('exercise-list')).count() == 0: await pg.get_by_text('Add more exercises').locator('visible=true').first.click()
    after = await place(pg); ok(same(before, after), f'Home and the Workout button: {told(before)} then {told(after)}')
    await pg.click(V('main-home')); await pg.wait_for_timeout(400); await pg.click(V('main-muscle')); await pg.wait_for_selector(V('next-pick')); await pg.click(V('next-pick'))
    after = await place(pg); ok(same(before, after), f'Home, the muscle groups and Next: {told(before)} then {told(after)}')
    # Other muscle groups: the search stays, the list starts at its top.
    await pg.click(V('change-muscles')); await pg.wait_for_selector(V('next-pick')); await pg.click(V('group-Back')); await pg.click(V('next-pick'))
    after = await place(pg); ok(after[0] == 'cable' and after[4] == 0, f'another muscle group: {told(after)}')
    # Add exercise clears the search, and only the search.
    await pg.click(L('lets-go')); await on_workout(pg)
    for way in ('back', 'add more'):
        if way == 'back': await pg.go_back()
        else: await pg.get_by_text('Add more exercises').locator('visible=true').first.click()
        after = await place(pg); ok(after[0] == '' and after[4] == (0 if way == 'back' else 900) and '1 on' in after[1], f'after Add exercise, {way}: {told(after)}')
        # A new search during the workout is kept when nothing was added.
        await find(pg, 'fly'); await scroll(pg, 700); before = await place(pg)
        await pg.click(L('lets-go')); await on_workout(pg); await pg.go_back()
        after = await place(pg); ok(same(before, after), f'Back to workout and back, {way}: {told(before)} then {told(after)}')
        await find(pg, '')
        await scroll(pg, 900); before = await place(pg); await pg.click(L('lets-go')); await on_workout(pg)
    await pg.go_back(); after = await place(pg); ok(same(before, after), f'no search, Back to workout and back: {told(before)} then {told(after)}')
    await find(pg, 'fly'); await pg.click(L('lets-go')); await on_workout(pg)
    await pg.click(V('finish-workout')); await pg.wait_for_timeout(900)
    await pg.click(V('main-muscle')); await pg.wait_for_selector(V('next-pick')); await pg.click(V('next-pick'))
    after = await place(pg); ok(after[0] == '' and ' on' not in after[1] and after[4] == 0, f'after Finish: {told(after)}')

async def details(pg, rep):
    await start(pg, 'selected=Chest')
    await find(pg, 'total abdominal crunch'); slug = (await slugs(pg))[0]
    await pg.click(L(f'ex-details-{slug}')); await pg.wait_for_selector(D('details-pick')); await pg.wait_for_timeout(500)
    ok(await text(pg, D('details-pick')) == 'Pick this exercise' and await pg.locator(D('lets-go')).count() == 0, 'Details does not start unpicked')
    if rep == 0: await pg.wait_for_timeout(1500); await shot(pg, '1-details')
    await pg.click(D('details-pick')); await pg.wait_for_timeout(200)
    ok('Picked for today' in await text(pg, D('details-picked')) and await text(pg, D('lets-go')) == 'Add exercise', 'picking in Details does not show')
    ok(await text(pg, D('details-line')) != '' and (await text(pg, D('details-line'))).startswith('#'), 'no number in Details')
    w, h = SIZES[size]
    bar = await pg.locator(D('details-select')).bounding_box(); ok(bar['y'] + bar['height'] <= h + 1 and bar['height'] < 160, f'the bar in Details is off: {bar}')
    if rep == 0: await shot(pg, '2-details-picked')
    await pg.click(D('details-pick')); await pg.wait_for_timeout(150)
    ok(await text(pg, D('details-pick')) == 'Pick this exercise', 'Remove in Details does not work')
    await pg.click(D('details-pick')); await pg.click(V('details-close')); await pg.wait_for_timeout(500)
    ok(await pg.input_value(L('find-exercise')) == 'total abdominal crunch' and await text(pg, L('picked-count')) == '1 exercise picked', 'closing Details lost the search or the pick')
    await pg.click(L(f'ex-details-{slug}')); await pg.wait_for_selector(D('lets-go')); await pg.wait_for_timeout(400); await pg.click(D('lets-go')); await on_workout(pg)
    ok(await pg.locator('[data-testid="exercise-details"]').count() == 0 and 'Crunch' in await text(pg, V('exercise-name')), 'Add exercise in Details did not open the workout on it')
    # During the workout: one of its own, and a new one with the question.
    await pg.go_back(); await pg.wait_for_selector(L('exercise-list'))
    ok(await pg.input_value(L('find-exercise')) == '', 'the search stayed after adding from Details')
    await find(pg, 'total abdominal crunch'); await pg.click(L(f'ex-details-{slug}')); await pg.wait_for_selector(D('details-picked'))
    ok('In your workout' in await text(pg, D('details-picked')) and await text(pg, D('lets-go')) == 'Back to workout', 'an exercise of the workout does not say so')
    await pg.click(V('details-close')); await pg.wait_for_timeout(400); await find(pg, 'goblet squat'); new = (await slugs(pg))[0]
    await pg.click(L(f'ex-details-{new}')); await pg.click(D('details-pick')); await pg.wait_for_timeout(150); await pg.click(D('lets-go'))
    ok(await pg.locator(D('start-ask')).count() == 1, 'no question in Details during a workout')
    if rep == 0: await shot(pg, '3-details-during-workout')
    await pg.click(D('start-ask-add')); await on_workout(pg)
    ok('Goblet' in await text(pg, V('exercise-name')), 'Add to my workout in Details did not open the new one')

async def names(pg, rep):
    await start(pg, 'selected=Chest'); count = lambda: text(pg, L('picked-count')); button = lambda: text(pg, L('lets-go'))
    ok(await count() == '0 exercises picked' and await pg.locator(L('picked-names')).count() == 0, 'none picked')
    await pick(pg, 0); ok(await count() == '1 exercise picked' and await button() == 'Add exercise' and await pg.locator(L('picked-names')).count() == 0, 'one picked')
    await pick(pg, 1); listed = [await pg.locator(ROWS).nth(i).get_attribute('aria-label') for i in range(10)]; listed = [n.split('. ')[0] for n in listed]
    shown = await text(pg, L('picked-names'))
    ok(listed[0] in shown and listed[1] in shown and 'more' not in shown and await button() == 'Add 2 exercises', f'two picked: {shown!r} {await button()!r}')
    if rep == 0: await shot(pg, '4-two-picked')
    for n in range(2, 10): await pick(pg, n)
    shown = await text(pg, L('picked-names')); ok('+8 more' in shown and await button() == 'Add 10 exercises', f'ten picked: {shown!r}')
    await pg.click(L('picked-names')); await pg.wait_for_timeout(150); everyone = await text(pg, L('picked-list'))
    ok(all(n in everyone for n in listed), 'the open list misses a name')
    bar = await pg.locator(L('exercise-bar')).bounding_box(); ok(bar['y'] > 60 and bar['height'] < 420, f'the open bar is {bar}')
    if rep == 0: await shot(pg, '5-ten-picked-open')
    gone = (await slugs(pg))[0]; await pg.click(L(f'picked-remove-{gone}')); await pg.wait_for_timeout(150)
    ok(await button() == 'Add 9 exercises' and await pg.locator(L(f'ex-pick-{gone}')).get_attribute('aria-checked') == 'false', 'Remove in the list')
    await pg.click(L('picked-names')); ok(await pg.locator(L('picked-list')).count() == 0, 'the list does not close')
    await find(pg, 'cable'); bar = await pg.locator(L('exercise-bar')).bounding_box(); ok(bar['height'] <= 72 and '+8 more' in await text(pg, L('picked-names')), f'slim bar {bar}')
    wide = await pg.evaluate("""() => { const b = [...document.querySelectorAll('[data-testid="exercise-bar"]')].find(e => e.getClientRects().length), r = b.getBoundingClientRect();
        return [...b.querySelectorAll('*')].some(e => e.getBoundingClientRect().right > r.right + 1) }""")
    ok(not wide, 'the slim bar runs out of its box')
    if rep == 0: await shot(pg, '6-searching')
    await pg.click(L('lets-go')); await on_workout(pg); await pg.go_back(); await pg.wait_for_selector(L('exercise-list')); await pg.wait_for_timeout(300)
    ok(await button() == 'Back to workout' and await pg.locator(L('picked-names')).count() == 0, 'nothing new during a workout')
    await find(pg, 'squat'); await pick(pg, 0); ok(await count() == '1 new exercise picked' and await button() == 'Add exercise', f'one new: {await count()!r}')
    await pick(pg, 1); ok(await count() == '2 new exercises picked' and await button() == 'Add 2 exercises' and '+1 more' in await text(pg, L('picked-names')), f'two new: {await count()!r}')
    await pg.click(L('lets-go')); ok('Add these 2 to it' in await text(pg, L('start-ask')), 'the question does not say how many')
    if rep == 0: await shot(pg, '7-question')
    await pg.click(L('start-ask-add')); await on_workout(pg); ok('11' in await text(pg, V('strip-count')), f'not eleven in the workout: {await text(pg, V("strip-count"))!r}')

async def numbers(pg, rep):
    await start(pg); first = await text(pg, ROWS); ok('#1 ·' in first, f'the first row has no #1: {first!r}')
    async def label(n=0): return await pg.locator(ROWS).nth(n).get_attribute('aria-label')
    await find(pg, '#2'); ok((await label()).endswith('number 2') and (await label(1)).endswith('number 20'), f'#2 finds {await label()}')
    await find(pg, '#12001'); ok((await label()).endswith('number 12001') and await pg.locator(ROWS).count() == 1, f'#12001 finds {await label()}')
    if rep == 0: await shot(pg, '8-number-search')
    await find(pg, '#99999'); ok(await pg.locator(L('nothing-matches')).count() == 1, '#99999 finds something')
    await find(pg, '10 meter'); ok('10 Meter' in await label(), f'a name with digits: {await label()}')
    for look in ('thin', 'tiles', 'large'):
        await start(pg, f'listSize={look}')
        if rep == 0: await shot(pg, f'9-{look}')

async def main():
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for rep in range(times):
            async def part(job, *more):
                pg = await b.new_page(viewport={'width': w, 'height': h}); pg.set_default_timeout(6000)
                errors = []; pg.on('pageerror', lambda e: errors.append(str(e)[:200]))
                try: await job(pg, *more)
                except Exception as e: ok(False, f'{job.__name__} stopped: {str(e)[:400]}'); await pg.screenshot(path=f'/tmp/stopped-{job.__name__}.png')
                ok(not errors, f'{job.__name__} page errors {errors[:2]}'); await pg.close()
            await asyncio.gather(part(going_back), part(details, rep), part(names, rep), part(numbers, rep))
        await b.close()
    print(json.dumps({'size': size, 'reps': times, 'checks': checks, 'fails': fails}, indent=1))
    sys.exit(1 if fails else 0)

asyncio.run(main())
