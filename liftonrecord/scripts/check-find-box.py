"""Checks the search box and the double back arrow on the exercise step of Pick exercises (GYM-329), in a real browser.

  1 The search bar is in sight from the start and is the only one. One tap only types; the filters stay minimized
    (GYM-421) until their own line under the bar is tapped, which also puts the keyboard away (GYM-422).
  2 Typing narrows the list to matches from the whole library, today's groups first; a result is picked in place.
    Picking or unpicking closes the keyboard, and the word and the results stay (GYM-428).
    A tap anywhere outside the search box does the same (GYM-433).
  3 Clear, Escape, no match, the equipment and muscle group filters, Picked only, and no muscle group chosen.
  4 Change, beside the title (GYM-424), goes back to the muscle groups; the Workout page keeps its double arrow.

Build a TEST build and serve it first (see check-your-workout.py), then once per size:
    GYM_BASE=http://localhost:8102 python3 scripts/check-find-box.py phone 1 [folder for screenshots]
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8102')
SIZES = {'phone': (390, 844), 'narrow': (320, 640), 'tablet': (1024, 768), 'desktop': (1440, 900)}
SHOTS = sys.argv[3] if len(sys.argv) > 3 else None
P = '[data-testid="screen-4"] '
fails = []; checks = 0
def T(t): return f'{P}[data-testid="{t}"]'
def ok(c, m):
    global checks; checks += 1
    if not c: fails.append(m)
# The other search box, on this page or in the top bar (Home stays loaded underneath with its own).
async def main_boxes(pg): return await pg.locator(P + '[data-testid="home-search"]:visible, [data-testid="top-bar"] [data-testid="home-search"]:visible').count()
async def rows(pg): return await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="ex-pick-"]')].map(e=>e.getAttribute('aria-label'))""")
async def typed(pg, text): await pg.fill(T('find-exercise'), text); await pg.wait_for_timeout(300)
async def shot(pg, n, size):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); await pg.wait_for_timeout(500); await pg.screenshot(path=f'{SHOTS}/{n}-{size}.png')

async def one(pg, size):
    go = lambda q: pg.goto(BASE + '/pick-exercises?pickFirst=on&noAds=1&step=exercises' + q, wait_until='networkidle')
    await go('&selected=Chest,Back'); await pg.wait_for_timeout(500)
    area = pg.locator(T('filters-area')); toggle = pg.locator(T('filters-toggle'))
    typing = lambda: pg.evaluate("document.activeElement?.dataset?.testid === 'find-exercise'")
    ok(await pg.locator(T('find-box')).count() == 1 and await area.count() == 0, f'{size} the bar is hidden or the filters start open')
    await shot(pg, 'find-0', size)
    await pg.click(T('find-exercise')); await pg.wait_for_timeout(200)
    ok(await typing() and await area.count() == 0, f'{size} one tap on search does not type, or opens the filters')
    await shot(pg, 'find-typing', size)
    await toggle.click(); await pg.wait_for_timeout(200)
    ok(not await typing() and await area.count() == 1 and await toggle.get_attribute('aria-expanded') == 'true', f'{size} the Filters line does not open the filters and put the keyboard away')
    await pg.click(T('find-exercise')); await pg.wait_for_timeout(200)
    ok(await typing() and await area.count() == 1, f'{size} tapping search changes open filters')
    await toggle.click(); await pg.wait_for_timeout(200)
    ok(not await typing() and await area.count() == 0, f'{size} the Filters line does not close the filters')
    await toggle.click(); await pg.wait_for_timeout(200)
    box = await pg.locator(T('find-box')).bounding_box(); line = await toggle.bounding_box(); filters = await area.bounding_box()
    ok(box['y'] + box['height'] <= line['y'] and line['height'] >= 44 and 0 <= filters['y'] - line['y'] - line['height'] <= 24, f'{size} the order is not search, Filters line, filters')
    ok(await main_boxes(pg) == 0, f'{size} a second search box shows')
    ok(await pg.locator('[data-testid="top-bar"] [data-testid="change-muscles"]:visible').count() == 1, f'{size} no Change beside the title')
    await shot(pg, 'find-1', size)
    before = await rows(pg)
    await typed(pg, 'curl'); found = await rows(pg)
    named = ['curl' in r.rsplit('. ', 1)[0].lower() for r in found]
    ok(named and named[0] and named == sorted(named, reverse=True), f'{size} name matches are not first {found[:3]}')
    ok(any('Arms' in r for r in found), f'{size} curl stays inside Chest and Back')
    await typed(pg, 'dumbbell press'); found = await rows(pg)
    groups = [r.rsplit('. ', 1)[1].split(',')[0] in ('Chest', 'Back') for r in found if all(w in r.rsplit('. ', 1)[0].lower() for w in ('dumbbell', 'press'))]
    ok(True in groups and groups == sorted(groups, reverse=True), f'{size} today\'s groups are not first')
    await typed(pg, 'hammer curl'); await pg.locator(P + '[data-testid^="ex-pick-"]').first.click()
    ok((await pg.inner_text(T('picked-count'))).startswith('1 '), f'{size} result was not picked')
    # Picking closes the keyboard and keeps the search (GYM-428). A phone tap leaves the box focused, a mouse click does not,
    # so the click is sent from the page itself.
    await pg.focus(T('find-exercise')); second = pg.locator(P + '[data-testid^="ex-pick-"]').nth(1); listed = await rows(pg)
    for picked in ('true', 'false'):
        await pg.focus(T('find-exercise')); await second.evaluate('e => e.click()'); await pg.wait_for_timeout(200)
        ok(await second.get_attribute('aria-checked') == picked and not await typing(), f'{size} the keyboard stays open after a tap on a result (checked {picked})')
    ok(await pg.input_value(T('find-exercise')) == 'hammer curl' and await rows(pg) == listed, f'{size} picking changed the search')
    # So does a tap anywhere outside the search box, the top bar too, but not one on the box (GYM-433). Sent as a bare touch:
    # a browser's own tap would move the focus by itself, which a phone does not do.
    touch = '''e => { const t = new Touch({ identifier: 1, target: e, clientX: 5, clientY: 5 });
        e.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, cancelable: true, touches: [t], targetTouches: [t], changedTouches: [t] }));
        e.dispatchEvent(new TouchEvent('touchend', { bubbles: true, cancelable: true, touches: [], targetTouches: [], changedTouches: [t] })); }'''
    star = P + '[data-testid^="ex-star-"] >> nth=0'
    for name, spot, stays in (('the search box', T('find-exercise'), True), ('Clear', T('find-clear'), True), ('the page', T('pick-exercises-step'), False), ('a filter', T('starred-only'), False),
                              ('a star', star, False), ('the list', T('exercise-list'), False), ('the title', '[data-testid="top-bar"]', False)):
        await pg.focus(T('find-exercise')); await pg.locator(spot).first.evaluate(touch); await pg.wait_for_timeout(150)
        ok(await typing() == stays, f"{size} a tap on {name} {'closes' if stays else 'does not close'} the keyboard")
    ok(await pg.input_value(T('find-exercise')) == 'hammer curl' and await rows(pg) == listed, f'{size} tapping away changed the search')
    bar = await pg.locator(T('exercise-bar')).bounding_box(); first = await pg.locator(P + '[data-testid^="ex-pick-"]').first.bounding_box()
    ok(bar['height'] <= 72, f"{size} the bar is {bar['height']} px high while searching")
    if size != 'narrow': ok(first['y'] + first['height'] <= bar['y'], f'{size} the bar covers the first result')
    await shot(pg, 'find-2', size)
    await pg.click(T('find-clear')); await pg.wait_for_timeout(200)
    ok((await pg.locator(T('exercise-bar')).bounding_box())['height'] > 100 and await pg.locator(T('clear-picks')).count() == 1, f'{size} the full bar did not come back')
    # The picked curl brought Arms into the day (GYM-348), so the list is today's two groups and Arms.
    after = await rows(pg)
    ok({r.rsplit('. ', 1)[1].split(',')[0] for r in after} == {'Chest', 'Back', 'Arms'}, f'{size} Clear did not bring the list back')
    ok(before[0] == after[0], f'{size} the first exercise changed after Clear')
    await typed(pg, 'zzzz')
    ok('zzzz' in await pg.inner_text(T('nothing-matches')) and not await rows(pg), f'{size} no-match words')
    await pg.focus(T('find-exercise')); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
    ok(await pg.input_value(T('find-exercise')) == '', f'{size} Escape did not clear')
    await pg.click(T('picked-only')); await typed(pg, 'hammer'); ok(len(await rows(pg)) == 1, f'{size} Picked only with a search')
    await typed(pg, ''); await pg.click(T('picked-only'))
    await pg.click(T('filter-groups')); await pg.click(T('filter-group-Chest')); await pg.click(T('filter-group-Arms')); await typed(pg, 'row'); found = await rows(pg)
    ok(found and all('. Back,' in r for r in found), f'{size} the muscle group filter is ignored {found[:2]}')
    await pg.click('[data-testid="change-muscles"]'); await pg.wait_for_timeout(300)
    ok(await pg.locator(T('muscle-groups')).count() == 1, f'{size} Back did not go back')
    ok(await main_boxes(pg) == 1, f'{size} the main search box is gone from step 1')
    await go(''); await typed(pg, 'squat'); ok(len(await rows(pg)) > 0, f'{size} no results without a muscle group')
    await pg.locator(P + '[data-testid^="ex-pick-"]').first.click(); await pg.click(T('lets-go')); await pg.wait_for_timeout(600)
    ok(await pg.locator('[data-testid="today-plan-back"] img').count() == 1, f'{size} no arrow on the Workout page')

async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h}); pg.set_default_timeout(6000)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        for _ in range(reps): await one(pg, size)
        ok(not errs, f'{size} page errors {errs[:3]}'); await b.close()
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))
asyncio.run(run(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1))
sys.exit(1 if fails else 0)
