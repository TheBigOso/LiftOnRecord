"""Checks the Muscle group checkboxes on Pick exercises (GYM-347), and that a picked exercise brings its muscle group
into the day (GYM-348), in a real browser.

  1 Today's muscles start checked. Checking another adds its exercises to the list and does not change the day.
  2 Picking one of them makes the day both, in the top row and on the Muscle groups step; taking it off undoes that.
  3 Unchecking takes a muscle off the day unless it has a pick; nothing checked is every exercise (GYM-372); closing the filters, and a search with the checks untouched and changed.
  5 Select all picks every muscle group, and takes them off again (GYM-396).
  4 The finished workout is recorded under both muscles, and Home shows it.

Build a TEST build and serve it first (see check-your-workout.py), then once per size:
    GYM_BASE=http://localhost:8102 python3 scripts/check-pick-muscles.py phone 1 [folder for screenshots]
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8102')
SIZES = {'phone': (390, 844), 'narrow': (320, 640), 'tablet': (1024, 768), 'desktop': (1440, 900)}
SHOTS = sys.argv[3] if len(sys.argv) > 3 else None
P = '[data-testid="screen-4"] '
SEVEN = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core']
fails = []; checks = 0
def T(t): return f'{P}[data-testid="{t}"]'
def ok(c, m):
    global checks; checks += 1
    if not c: fails.append(m)
async def shot(pg, n, size):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); await pg.wait_for_timeout(500); await pg.screenshot(path=f'{SHOTS}/{n}-{size}.png')
async def tap(pg, t): await pg.click(T(t)); await pg.wait_for_timeout(250)
async def checked(pg): return [g for g in SEVEN if await pg.get_attribute(T(f'filter-group-{g}'), 'aria-checked') == 'true']
async def listed(pg):
    """The muscle groups of every row in the list, after opening all of it."""
    while await pg.locator(T('show-more')).count(): await tap(pg, 'show-more')
    return set(await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="ex-pick-"]')].map(e=>e.getAttribute('aria-label').split('. ').pop().split(',')[0])"""))
def row(group): return f'{P}[data-testid^="ex-pick-"][aria-label*=". {group},"]'
async def day(pg): return (await pg.inner_text(T('today-bar-line'))).strip()

async def select_all(pg, size):
    """5 The Select all tile (GYM-396) on Pick exercises and on the Muscle group page."""
    for path, n in (('/pick-exercises', '4'), ('/muscle-group', '14')):
        await pg.goto(BASE + path + '?noAds=1&selected=Legs', wait_until='networkidle'); await pg.wait_for_timeout(500)
        S = lambda t: f'[data-testid="screen-{n}"] [data-testid="{t}"]'
        on = lambda: pg.evaluate("n=>[...document.querySelectorAll(`[data-testid=\"screen-${n}\"] [data-testid^=\"group-\"]`)].filter(e=>e.getAttribute('aria-checked')==='true').length", n)
        async def press(t): await pg.click(S(t)); await pg.wait_for_timeout(200)
        ok(await on() == 1 and await pg.get_attribute(S('select-all-groups'), 'aria-checked') == 'false', f'{size} {path} Select all is on at the start')
        await shot(pg, f'all-{n}-before', size)
        await press('select-all-groups')
        ok(await on() == 9 and await pg.get_attribute(S('select-all-groups'), 'aria-checked') == 'true', f'{size} {path} Select all picked {await on()}')
        ok(await pg.inner_text(S('groups-count')) == '9 muscle groups picked' and await pg.inner_text(S('groups-list')) == 'All muscle groups', f'{size} {path} the bar does not say all')
        await shot(pg, f'all-{n}-on', size)
        await press('group-Chest')
        ok(await on() == 8 and await pg.get_attribute(S('select-all-groups'), 'aria-checked') == 'false', f'{size} {path} taking one off left Select all on')
        await press('select-all-groups'); await press('select-all-groups')
        ok(await on() == 0, f'{size} {path} a second tap left {await on()} on')
        await press('select-all-groups'); await press('next-pick'); await pg.wait_for_timeout(500)
        ok(await day(pg) == 'All muscle groups', f'{size} {path} the exercise list says {await day(pg)!r}')
        ok(len(await listed(pg)) == 7 if n == '14' else True, f'{size} {path} the list does not have all seven groups')
        await shot(pg, f'all-{n}-next', size)

async def one(pg, size):
    await pg.goto(BASE + '/pick-exercises?noAds=1&step=exercises&selected=Shoulders', wait_until='networkidle'); await pg.wait_for_timeout(500)
    await tap(pg, 'filters-toggle')
    ok((await pg.inner_text(T('filter-groups-text'))).strip() == 'Shoulders', f'{size} the closed drop-down does not say Shoulders')
    await tap(pg, 'filter-groups')
    ok(await checked(pg) == ['Shoulders'], f'{size} starts with {await checked(pg)} checked')
    ok(await pg.locator(T('filter-group-Cardio')).count() == 0, f'{size} Cardio is offered but has no exercises')
    ok(await listed(pg) == {'Shoulders'}, f'{size} the list starts with {await listed(pg)}')
    # check another: more exercises, same day
    await tap(pg, 'filter-group-Chest')
    ok(await pg.locator(T('filter-groups-options')).count() == 1, f'{size} the drop-down closed after one check')
    ok(await checked(pg) == ['Chest', 'Shoulders'] and await day(pg) == 'Shoulders', f'{size} after checking Chest: {await checked(pg)}, day {await day(pg)}')
    ok('1 on' in await pg.inner_text(T('filters-toggle')), f'{size} a changed check does not count as on')
    ok(await pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), f'{size} sideways scroll')
    await shot(pg, 'muscles-open', size)
    ok(await listed(pg) == {'Shoulders', 'Chest'}, f'{size} checking Chest lists {await listed(pg)}')
    await tap(pg, 'filter-groups')
    ok('Chest' in await pg.inner_text(T('filter-groups-text')) and 'Shoulders' in await pg.inner_text(T('filter-groups-text')), f'{size} closed, it does not name both')
    # pick a chest exercise: the day is both; take it off: shoulders again; pick again
    chest = pg.locator(row('Chest')).first
    await chest.click(); await pg.wait_for_timeout(250)
    ok(await day(pg) == 'Shoulders and Chest', f'{size} picking a chest exercise left the day at {await day(pg)}')
    await pg.evaluate("document.querySelector('[data-testid=\"screen-4\"] [data-testid=\"today-bar\"]').scrollIntoView()"); await shot(pg, 'muscles-picked', size)
    await chest.click(); await pg.wait_for_timeout(250)
    ok(await day(pg) == 'Shoulders', f'{size} taking it off left the day at {await day(pg)}')
    await chest.click(); await pg.locator(row('Shoulders')).first.click(); await pg.wait_for_timeout(250)
    await tap(pg, 'clear-picks'); ok(await day(pg) == 'Shoulders', f'{size} Clear left the day at {await day(pg)}')
    # unchecking takes a muscle off the day, checking it again puts it back; a picked one stays (GYM-372)
    await tap(pg, 'filter-groups'); await tap(pg, 'filter-group-Shoulders')
    ok(await day(pg) == 'No muscle groups picked yet' and await listed(pg) == {'Chest'}, f'{size} unchecking Shoulders: day {await day(pg)}')
    await tap(pg, 'filter-group-Shoulders'); ok(await day(pg) == 'Shoulders', f'{size} checking it again: day {await day(pg)}')
    await pg.locator(row('Shoulders')).first.click(); await tap(pg, 'filter-group-Shoulders')
    ok(await day(pg) == 'Shoulders', f'{size} a muscle with a picked exercise left the day')
    await tap(pg, 'clear-picks')
    # nothing checked is everything
    await tap(pg, 'filter-group-Shoulders'); await tap(pg, 'filter-group-Shoulders'); await tap(pg, 'filter-group-Chest')
    ok(await checked(pg) == [] and await pg.get_attribute(T('filter-group-all'), 'aria-checked') == 'true', f'{size} nothing checked does not check All muscle groups')
    ok(await day(pg) == 'All muscle groups' and await listed(pg) >= set(SEVEN), f'{size} nothing checked: day {await day(pg)}, lists {await listed(pg)}')
    await shot(pg, 'muscles-none', size)
    await tap(pg, 'filter-group-Back'); await tap(pg, 'filter-group-all')
    ok(await checked(pg) == [] and await listed(pg) >= set(SEVEN), f'{size} All muscle groups does not uncheck the rest')
    # with no muscle from the start, a pick names the day and the list stays whole
    await pg.goto(BASE + '/pick-exercises?noAds=1&step=exercises', wait_until='networkidle'); await pg.wait_for_timeout(500)
    ok(await day(pg) == 'All muscle groups', f'{size} no muscle picked: day {await day(pg)}')
    await shot(pg, 'muscles-everything', size)
    await pg.locator(row('Chest')).first.click(); await pg.wait_for_timeout(250)
    ok(await day(pg) == 'Chest' and await listed(pg) >= set(SEVEN), f'{size} a pick from everything: day {await day(pg)}')
    await tap(pg, 'filters-toggle'); await tap(pg, 'filter-groups')
    # a search keeps to the checks once they are changed
    await tap(pg, 'filter-group-Back'); await pg.fill(T('find-exercise'), 'row'); await pg.wait_for_timeout(300)
    ok(await listed(pg) == {'Back'}, f'{size} search ignores the checks: {await listed(pg)}')
    # untouched checks: a search covers everything, and a pick from it joins the day
    await pg.goto(BASE + '/pick-exercises?noAds=1&step=exercises&selected=Shoulders', wait_until='networkidle'); await pg.wait_for_timeout(500)
    await tap(pg, 'filters-toggle'); await pg.fill(T('find-exercise'), 'bench press'); await pg.wait_for_timeout(300)
    ok((await pg.inner_text(T('filter-groups-text'))).strip() == 'All muscle groups', f'{size} while searching it says {await pg.inner_text(T("filter-groups-text"))}')
    await pg.locator(row('Chest')).first.click(); await pg.fill(T('find-exercise'), ''); await pg.wait_for_timeout(300)
    ok(await day(pg) == 'Shoulders and Chest', f'{size} a searched pick left the day at {await day(pg)}')
    await tap(pg, 'filter-groups'); ok(await checked(pg) == ['Chest', 'Shoulders'], f'{size} Chest was not checked by the pick: {await checked(pg)}')
    await tap(pg, 'filter-groups'); await pg.locator(row('Shoulders')).first.click()
    # the Muscle groups step has both chosen
    await tap(pg, 'today-bar-change')
    ok(await pg.get_attribute(T('group-Chest'), 'aria-checked') == 'true' or await pg.get_attribute(T('group-Chest'), 'aria-pressed') == 'true', f'{size} Chest is not chosen on Muscle groups')
    await tap(pg, 'next-pick')
    # recorded under both
    await pg.click(T('lets-go')); await pg.wait_for_timeout(900)
    await pg.locator('[data-testid="screen-5"] [data-testid*="finish"]:visible').first.click(); await pg.wait_for_timeout(900)
    await pg.locator('[data-testid="main-home"]:visible').first.click(); await pg.wait_for_timeout(900)
    home = await pg.evaluate("document.body.innerText")
    ok('Chest and Shoulders' in home or 'Shoulders and Chest' in home, f'{size} Home does not show the day as both')
    await shot(pg, 'muscles-home', size)

async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        for _ in range(reps):
            pg = await (await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if SHOTS else 1)).new_page(); pg.set_default_timeout(6000)
            errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await one(pg, size); await select_all(pg, size); ok(not errs, f'{size} page errors {errs[:3]}')
        await b.close()
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))
asyncio.run(run(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1))
sys.exit(1 if fails else 0)
