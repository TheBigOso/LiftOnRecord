"""Exercise details over the exercise list (GYM-389).

  python3 scripts/check-exercise-details.py phone|tablet|desktop [times] [folder for pictures]

Needs a test build served at GYM_BASE (default http://localhost:8102).
  1 From a search with a filter on, far down the list: Details opens with the 3D model, how to do it, articles, videos
    and my stats, and closing it (button, Escape) keeps the words, the filters, the picks and the place in the list.
  2 Picking from Details adds it, and removing takes it off again.
  3 During a workout, looking at one of its exercises does not change the workout.
  4 An exercise with videos shows them; one without says so.
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8102')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
size = sys.argv[1] if len(sys.argv) > 1 else 'phone'
times = int(sys.argv[2]) if len(sys.argv) > 2 else 1
shots = sys.argv[3] if len(sys.argv) > 3 else ''
fails, checks = [], 0

def ok(good, what):
    global checks
    checks += 1
    if not good: fails.append(f'{size} {what}')

L = lambda t: f'[data-testid="screen-4"] [data-testid="{t}"]'
D = lambda t: f'[data-testid="exercise-details"] [data-testid="{t}"]'
SHEET = '[data-testid="exercise-details"]'

async def shot(pg, name):
    if shots: await pg.screenshot(path=f'{shots}/{name}-{size}.png')

async def place(pg, row):
    """The words, how many are picked, how many filters are on, and where the row sits on the screen."""
    return [await pg.input_value(L('find-exercise')), await pg.inner_text(L('picked-count')), await pg.get_attribute(L('starred-only'), 'aria-pressed'),
            await pg.inner_text(L('filter-equipment')), round((await pg.locator(row).bounding_box())['y'])]

async def go(pg, query):
    await pg.goto(f'{BASE}/pick-exercises?step=exercises&noAds=1&{query}', wait_until='networkidle')
    await pg.wait_for_selector(L('exercise-list'))

async def open_details(pg, slug):
    await pg.click(L(f'ex-details-{slug}')); await pg.wait_for_selector(SHEET); await pg.wait_for_timeout(450)

async def closed(pg):
    await pg.wait_for_selector(SHEET, state='detached', timeout=3000); await pg.wait_for_timeout(150)

async def one(pg, rep):
    # 1 the way back
    await go(pg, 'selected=Chest')
    await pg.fill(L('find-exercise'), 'cable'); await pg.wait_for_timeout(300)
    await pg.click(L('filters-toggle')); await pg.click(L('filter-equipment')); await pg.get_by_text('Cable', exact=True).last.click(); await pg.wait_for_timeout(200)
    rows = pg.locator('[data-testid="screen-4"] [data-testid^="ex-pick-"]')
    await rows.nth(0).click()
    slug = (await rows.nth(14).get_attribute('data-testid'))[8:]
    row = L(f'ex-row-{slug}')
    await pg.locator(row).evaluate("e => e.scrollIntoView({block: 'center'})"); await pg.wait_for_timeout(200)
    before = await place(pg, row)
    if rep == 0: await shot(pg, '1-list')
    for way in ('button', 'Escape'):
        await open_details(pg, slug)
        for part in ('model-box', 'how-to-steps', 'why-it-works', 'details-videos', 'your-stats'):
            ok(await pg.locator(D(part)).count() == 1, f'Details has no {part}')
        ok(await pg.evaluate('location.pathname') == '/pick-exercises', 'Details left the page')
        ok(await pg.locator(D('all-stats')).count() == 0, 'Details has a link that would lose the place')
        wide = await pg.evaluate("() => { const e = document.querySelector('[data-testid=\"details-scroll\"]'); return e.scrollWidth > e.clientWidth + 1 }")
        ok(not wide, 'Details scrolls sideways')
        if way == 'button': await pg.click('[data-testid="details-close"]')
        else: await pg.keyboard.press('Escape')
        await closed(pg)
        after = await place(pg, row)
        ok(after[:4] == before[:4] and abs(after[4] - before[4]) <= 2, f'{way} did not return to the same place: {before} then {after}')
    if rep == 0: await shot(pg, '2-back-on-the-list')
    # 2 pick from Details
    await open_details(pg, slug)
    await pg.click(D('details-pick')); await pg.wait_for_timeout(150)
    ok(await pg.inner_text(D('details-pick')) == 'Remove from today', 'picking did not turn the button')
    await pg.click('[data-testid="details-close"]'); await closed(pg)
    ok(await pg.inner_text(L('picked-count')) == '2 exercises picked', f'picked from Details: {await pg.inner_text(L("picked-count"))}')
    await open_details(pg, slug); await pg.click(D('details-pick')); await pg.click('[data-testid="details-close"]'); await closed(pg)
    ok(await pg.inner_text(L('picked-count')) == '1 exercise picked', 'removing from Details did not take it off')
    # 3 a workout's own exercise
    await go(pg, 'selected=Chest')
    ids = [(await rows.nth(i).get_attribute('data-testid'))[8:] for i in (0, 1)]
    for i in ids: await pg.click(L(f'ex-pick-{i}'))
    await pg.click(L('lets-go')); await pg.wait_for_selector('[data-testid="screen-5"] [data-testid="strip-count"]')
    first = await pg.inner_text('[data-testid="screen-5"] [data-testid="exercise-name"]')
    await pg.go_back(); await pg.wait_for_selector(L('exercise-list'))
    await open_details(pg, ids[1])
    if rep == 0:
        await pg.wait_for_timeout(2500); await shot(pg, '3-details-top')
        await pg.locator(D('why-it-works')).evaluate('e => e.scrollIntoView()'); await pg.wait_for_timeout(200); await shot(pg, '4-details-articles')
        await pg.locator(D('your-stats')).evaluate('e => e.scrollIntoView()'); await pg.wait_for_timeout(200); await shot(pg, '5-details-stats')
    await pg.click('[data-testid="details-close"]'); await closed(pg)
    await pg.click(L('lets-go')); await pg.wait_for_selector('[data-testid="screen-5"] [data-testid="strip-count"]')
    ok(await pg.inner_text('[data-testid="screen-5"] [data-testid="exercise-name"]') == first, 'looking at an exercise moved the workout to it')
    # 4 videos and none
    await go(pg, 'selected=Chest')
    for slug, words, many in (('close-grip-dumbbell-press', 'close grip dumbbell press', True), (ids[0], '', False)):
        await pg.fill(L('find-exercise'), words); await pg.wait_for_timeout(300)
        await open_details(pg, slug)
        none = await pg.locator(D('videos-none')).count() == 1
        ok(none != many, f'videos for {slug}: none is {none}')
        if rep == 0 and many: await pg.locator(D('why-it-works')).evaluate('e => e.scrollIntoView()'); await pg.wait_for_timeout(400); await shot(pg, '6-articles-and-videos')
        await pg.click('[data-testid="details-close"]'); await closed(pg)

async def main():
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for rep in range(times):
            pg = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2 if shots else 1)
            errors = []
            pg.on('pageerror', lambda e: errors.append(str(e)[:200]))
            await one(pg, rep)
            ok(not errors, f'page errors {errors[:2]}')
            await pg.close()
        await b.close()
    print(json.dumps({'size': size, 'reps': times, 'checks': checks, 'fails': fails}, indent=1))
    sys.exit(1 if fails else 0)

asyncio.run(main())
