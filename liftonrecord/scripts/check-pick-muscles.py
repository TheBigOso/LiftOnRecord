"""Checks the Muscle group checkboxes on Pick exercises (GYM-347), and that a picked exercise brings its muscle group
into the day (GYM-348), in a real browser.

  1 Today's muscles start checked. Checking another adds its exercises to the list and does not change the day.
  2 Picking one of them makes the day both, in the top row and on the Muscle groups step; taking it off undoes that.
  3 Unchecking takes a muscle off the day unless it has a pick; nothing checked is every exercise (GYM-372); closing the filters, and a search with the checks untouched and changed.
  5 The All tile is first and on from the start; a group turns it off, and tapping it takes the groups off (GYM-396).
    Its star keeps it first, and without the star it is the very last tile (GYM-445).
  4 The finished workout is recorded under both muscles, and Home shows it.

Build a TEST build and serve it first (see check-your-workout.py), then once per size:
    GYM_BASE=http://localhost:8102 python3 scripts/check-pick-muscles.py phone 1 [folder for screenshots]
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
from last_exercise import to_last_exercise

BASE = os.environ.get('GYM_BASE', 'http://localhost:8102')
SIZES = {'phone': (390, 844), 'narrow': (320, 640), 'tablet': (1024, 768), 'desktop': (1440, 900)}
PART = os.environ.get('PART', '')  # day, none, search or all runs only that part, so the parts can run side by side
SHOTS = sys.argv[3] if len(sys.argv) > 3 else None
P = '[data-testid="screen-4"] '
SEVEN = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core']
ORANGE = 'rgb(255, 122, 26)'
fails = []; checks = 0
def T(t): return f'{P}[data-testid="{t}"]'
def ok(c, m):
    global checks; checks += 1
    if not c: fails.append(m)
async def shot(pg, n, size):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); await pg.wait_for_timeout(500); await pg.screenshot(path=f'{SHOTS}/{n}-{size}.png')
async def tap(pg, t): await pg.click(T(t)); await pg.wait_for_timeout(250)
async def checked(pg): return [g for g in SEVEN if await pg.get_attribute(T(f'filter-group-{g}'), 'aria-checked') == 'true']
async def listed(pg, enough=None):
    """The muscle groups of every row in the list, after opening all of it. With `enough`, stops once those groups are all
    listed: with 12,034 exercises, opening everything takes minutes and says no more."""
    groups = lambda: pg.evaluate("""()=>[...new Set([...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="ex-pick-"]')].map(e=>e.getAttribute('aria-label').split('. ').pop().split(',')[0]))]""")
    while not (enough and set(await groups()) >= set(enough)) and await pg.evaluate("""()=>{const b=document.querySelector('[data-testid="screen-4"] [data-testid="show-more"]'); if(b) b.click(); return !!b}"""): await pg.wait_for_timeout(20)
    return set(await groups())
def row(group): return f'{P}[data-testid^="ex-pick-"][aria-label*=". {group},"]'
# Change, in the top bar, says today's muscles to a screen reader (GYM-424).
CHANGE = '[data-testid="change-muscles"]'
async def day(pg): return (await pg.get_attribute(CHANGE, 'aria-label')).split('Today: ')[1]

async def all_tile(pg, size):
    """5 The All tile (GYM-396) on the Muscle group page and on Pick exercises."""
    for path, n in (('/muscle-group?', '14'), ('/pick-exercises?pickFirst=on&', '4')):
        await pg.goto(BASE + path + 'noAds=1', wait_until='networkidle'); await pg.wait_for_timeout(500)
        S = lambda t: f'[data-testid="screen-{n}"] [data-testid="{t}"]'
        on = lambda: pg.evaluate("n=>[...document.querySelectorAll(`[data-testid=\"screen-${n}\"] [data-testid^=\"group-\"]`)].filter(e=>e.getAttribute('aria-checked')==='true').length", n)
        async def press(t): await pg.click(S(t)); await pg.wait_for_timeout(200)
        async def all_on(): return await pg.get_attribute(S('all-groups'), 'aria-checked') == 'true'
        async def bar(): return await pg.inner_text(S('groups-count'))
        ok(await all_on() and await on() == 0 and await bar() == 'All muscle groups are selected', f'{size} {path} start: {await all_on()} {await on()} {await bar()!r}')
        upper_left = lambda: pg.evaluate("""n=>{const r=t=>document.querySelector(`[data-testid="screen-${n}"] [data-testid="${t}"]`).getBoundingClientRect();
          const a=r('all-groups'); return [...document.querySelectorAll(`[data-testid="screen-${n}"] [data-testid^="group-"]`)].every(e=>{const b=e.getBoundingClientRect(); return a.top<b.top-1||(Math.abs(a.top-b.top)<=1&&a.left<b.left)})}""", n)
        color = lambda t: pg.evaluate("s=>getComputedStyle(document.querySelector(s))['borderTopColor']", S(t))
        ok(await upper_left(), f'{size} {path} All is not in the upper left')
        ok(await color('all-groups') == ORANGE and await color('group-Chest') != ORANGE, f'{size} {path} All has no orange outline at the start: {await color("all-groups")}')
        await pg.locator(S('all-groups')).scroll_into_view_if_needed(); await shot(pg, f'all-{n}-start', size)
        await press('all-groups')
        ok(not await all_on() and await on() == 0 and await upper_left() and await bar() == '0 muscle groups picked' and await color('all-groups') != ORANGE, f'{size} {path} All did not unselect in place: {await bar()!r}')
        await shot(pg, f'all-{n}-off', size)
        await press('all-groups'); ok(await all_on() and await upper_left(), f'{size} {path} All did not select again')
        await press('group-Chest'); await press('group-Back')
        ok(not await all_on() and await on() == 2 and await bar() == '2 muscle groups picked', f'{size} {path} two picked: {await all_on()} {await on()} {await bar()!r}')
        ok(await color('group-Chest') == ORANGE and await color('all-groups') != ORANGE, f'{size} {path} a picked group has no orange outline, or All still is')
        await shot(pg, f'all-{n}-two', size)
        # The star (GYM-445): on, All stays first whatever else is starred; off, it is the very last. It never changes what is selected.
        async def star(): return await pg.get_attribute(S('star-All'), 'aria-label') == 'Unstar All'
        last = lambda: pg.evaluate("""n=>{const e=[...document.querySelectorAll(`[data-testid="screen-${n}"] [data-testid^="group-"],[data-testid="screen-${n}"] [data-testid="all-groups"]`)].filter(e=>e.getAttribute('role')==='checkbox');
          const a=e.find(x=>x.dataset.testid==='all-groups').getBoundingClientRect(); return e.at(-1).dataset.testid==='all-groups'&&e.slice(0,-1).every(x=>{const b=x.getBoundingClientRect(); return b.top<a.top-1||b.left<a.left})}""", n)
        ok(await star(), f'{size} {path} All is not starred at the start')
        await press('star-Shoulders'); await press('star-Stretching'); await press('more-categories'); await press('star-Yoga'); await press('group-Plyometrics')
        ok(await upper_left(), f'{size} {path} starring or More categories moved All')
        await press('star-All')
        ok(await last() and not await star() and await on() == 3, f'{size} {path} unstarring did not move All to the end, or changed the picks')
        await pg.locator(S('all-groups')).evaluate("e=>e.scrollIntoView({block:'center'})"); await shot(pg, f'all-{n}-unstarred', size)
        await press('more-categories'); ok(await last(), f'{size} {path} All is not last with fewer categories')
        await press('all-groups'); ok(await last() and await all_on(), f'{size} {path} selecting All at the end moved it')
        await press('star-All'); ok(await upper_left() and await star() and await all_on(), f'{size} {path} starring again did not bring All back')
        # remembered when the app is opened again (a test build keeps nothing unless asked with save=on)
        async def again(): await pg.wait_for_timeout(1200); await pg.goto(BASE + path + 'save=on&noAds=1', wait_until='networkidle'); await pg.wait_for_timeout(500)
        await again(); ok(await upper_left() and await star(), f'{size} {path} All does not start first in a kept app')
        await press('star-All'); await again(); ok(await last() and not await star() and await all_on(), f'{size} {path} unstarred All was not remembered')
        await press('star-All'); await again(); ok(await upper_left() and await star(), f'{size} {path} starred again was not remembered')
        await press('group-Chest')
        await press('all-groups'); ok(await all_on() and await on() == 0 and await bar() == 'All muscle groups are selected', f'{size} {path} All did not take the picked ones off')
        await press('group-Chest'); await press('group-Chest'); ok(await all_on(), f'{size} {path} taking the last one off did not turn All on')
        await press('next-pick'); await pg.wait_for_timeout(500)
        ok(await day(pg) == 'none picked', f'{size} {path} the exercise list says {await day(pg)!r}')
        ok(await pg.locator(f'{P}[data-testid^="ex-pick-"]').count() > 0, f'{size} {path} the exercise list is empty')
        await shot(pg, f'all-{n}-next', size)

async def one(pg, size):
    await pg.goto(BASE + '/pick-exercises?pickFirst=on&noAds=1&step=exercises&selected=Shoulders', wait_until='networkidle'); await pg.wait_for_timeout(500)
    await tap(pg, 'filters-toggle')
    ok((await pg.inner_text(T('filter-groups-text'))).strip() == 'Shoulders', f'{size} the closed drop-down does not say Shoulders')
    await tap(pg, 'filter-groups')
    ok(await checked(pg) == ['Shoulders'], f'{size} starts with {await checked(pg)} checked')
    ok(await pg.locator(T('filter-group-Cardio')).count() == 1, f'{size} Cardio is not offered')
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
    await pg.evaluate("document.querySelector('[data-testid=\"screen-4\"] [data-testid=\"find-box\"]').scrollIntoView()"); await shot(pg, 'muscles-picked', size)
    await chest.click(); await pg.wait_for_timeout(250)
    ok(await day(pg) == 'Shoulders', f'{size} taking it off left the day at {await day(pg)}')
    await chest.click(); await pg.locator(row('Shoulders')).first.click(); await pg.wait_for_timeout(250)
    await tap(pg, 'clear-picks'); ok(await day(pg) == 'Shoulders', f'{size} Clear left the day at {await day(pg)}')
    # unchecking takes a muscle off the day, checking it again puts it back; a picked one stays (GYM-372)
    await tap(pg, 'filter-groups'); await tap(pg, 'filter-group-Shoulders')
    ok(await day(pg) == 'none picked' and await listed(pg) == {'Chest'}, f'{size} unchecking Shoulders: day {await day(pg)}')
    await tap(pg, 'filter-group-Shoulders'); ok(await day(pg) == 'Shoulders', f'{size} checking it again: day {await day(pg)}')
    await pg.locator(row('Shoulders')).first.click(); await tap(pg, 'filter-group-Shoulders')
    ok(await day(pg) == 'Shoulders', f'{size} a muscle with a picked exercise left the day')
    await tap(pg, 'clear-picks')
    # nothing checked is everything
    await tap(pg, 'filter-group-Shoulders'); await tap(pg, 'filter-group-Shoulders'); await tap(pg, 'filter-group-Chest')
    ok(await checked(pg) == [] and await pg.get_attribute(T('filter-group-all'), 'aria-checked') == 'true', f'{size} nothing checked does not check All muscle groups')
    ok(await day(pg) == 'none picked' and await listed(pg, SEVEN) >= set(SEVEN), f'{size} nothing checked: day {await day(pg)}, lists {await listed(pg)}')
    await shot(pg, 'muscles-none', size)
    await tap(pg, 'filter-group-Back'); await tap(pg, 'filter-group-all')
    ok(await checked(pg) == [] and await listed(pg, SEVEN) >= set(SEVEN), f'{size} All muscle groups does not uncheck the rest')

async def two(pg, size):
    # with no muscle from the start, a pick names the day and the list stays whole
    await pg.goto(BASE + '/pick-exercises?noAds=1&step=exercises', wait_until='networkidle'); await pg.wait_for_timeout(500)
    ok(await day(pg) == 'none picked', f'{size} no muscle picked: day {await day(pg)}')
    await shot(pg, 'muscles-everything', size)
    await pg.locator(row('Chest')).first.click(); await pg.wait_for_timeout(250)
    ok(await day(pg) == 'Chest' and await listed(pg, SEVEN) >= set(SEVEN), f'{size} a pick from everything: day {await day(pg)}')
    await tap(pg, 'filters-toggle'); await tap(pg, 'filter-groups')
    # a search keeps to the checks once they are changed
    await tap(pg, 'filter-group-Back'); await pg.fill(T('find-exercise'), 'row'); await pg.wait_for_timeout(300)
    ok(await listed(pg) == {'Back'}, f'{size} search ignores the checks: {await listed(pg)}')

async def three(pg, size):
    # untouched checks: a search covers everything, and a pick from it joins the day
    await pg.goto(BASE + '/pick-exercises?pickFirst=on&noAds=1&step=exercises&selected=Shoulders', wait_until='networkidle'); await pg.wait_for_timeout(500)
    await tap(pg, 'filters-toggle'); await pg.fill(T('find-exercise'), 'bench press'); await pg.wait_for_timeout(300)
    ok((await pg.inner_text(T('filter-groups-text'))).strip() == 'All muscle groups', f'{size} while searching it says {await pg.inner_text(T("filter-groups-text"))}')
    await pg.locator(row('Chest')).first.click(); await pg.fill(T('find-exercise'), ''); await pg.wait_for_timeout(300)
    ok(await day(pg) == 'Shoulders and Chest', f'{size} a searched pick left the day at {await day(pg)}')
    await tap(pg, 'filter-groups'); ok(await checked(pg) == ['Chest', 'Shoulders'], f'{size} Chest was not checked by the pick: {await checked(pg)}')
    await tap(pg, 'filter-groups'); await pg.locator(row('Shoulders')).first.click()
    # the Muscle groups step has both chosen
    await pg.click(CHANGE); await pg.wait_for_timeout(250)
    ok(await pg.get_attribute(T('group-Chest'), 'aria-checked') == 'true' or await pg.get_attribute(T('group-Chest'), 'aria-pressed') == 'true', f'{size} Chest is not chosen on Muscle groups')
    await tap(pg, 'next-pick')
    # recorded under both
    await pg.click(T('lets-go')); await pg.wait_for_timeout(900)
    await to_last_exercise(pg)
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
            for name, part in (('day', one), ('none', two), ('search', three), ('all', all_tile)):
                if PART in ('', name): await part(pg, size)
            ok(not errs, f'{size} page errors {errs[:3]}')
        await b.close()
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))
asyncio.run(run(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1))
sys.exit(1 if fails else 0)
