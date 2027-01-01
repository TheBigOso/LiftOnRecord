"""Checks the top of the exercise step of Pick exercises and that nothing starts selected (GYM-341), in a real browser.

  1 Change sits right after the title, on its line (GYM-424); no row of today's muscles, no Muscles button, no step line.
  2 The search bar is in sight and the filters start closed; opening shows the filters, closing keeps them on, says how many, and shows results.
  3 Picked only, Starred only and Search all sit on one line.
  4 Finishing or stopping a workout leaves nothing picked for the next one; Back to the workout brings the picks back.
  5 REAL=http://... (an export WITHOUT EXPO_PUBLIC_TEST_BUILD): no star and no pick at first, on
    exercises or muscle groups; both kinds of star survive a reload.

    GYM_BASE=http://localhost:8102 REAL=http://localhost:8103 python3 scripts/check-pick-top.py phone 1 [screenshots folder]
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
from last_exercise import to_last_exercise

BASE = os.environ.get('GYM_BASE', 'http://localhost:8102'); REAL = os.environ.get('REAL')
SIZES = {'phone': (390, 844), 'narrow': (320, 640), 'tablet': (1024, 768), 'desktop': (1440, 900)}
SHOTS = sys.argv[3] if len(sys.argv) > 3 else None
CHANGE = '[data-testid="top-bar"] [data-testid="change-muscles"]'
fails = []; checks = 0
def T(t, screen='4'): return f'[data-testid="screen-{screen}"] [data-testid="{t}"]'
def ok(c, m):
    global checks; checks += 1
    if not c: fails.append(m)
async def shot(pg, n, size):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); await pg.wait_for_timeout(500); await pg.screenshot(path=f'{SHOTS}/{n}-{size}.png')
async def box(pg, t): return await pg.locator(T(t)).bounding_box()
async def checked(pg): return await pg.locator('[data-testid="screen-4"] [data-testid^="ex-pick-"][aria-checked="true"]').count()
async def to_exercises(pg):
    """From wherever the app is, without a reload: the Workout button, then the exercise step."""
    await pg.locator('[data-testid="main-workout"]:visible').first.click(); await pg.wait_for_timeout(700)
    if await pg.locator(T('next-pick')).count(): await pg.click(T('next-pick')); await pg.wait_for_timeout(300)

async def one(pg, size):
    go = lambda q: pg.goto(BASE + '/pick-exercises?pickFirst=on&noAds=1&step=exercises' + q, wait_until='networkidle')
    await go('&selected=Chest,Back'); await pg.wait_for_timeout(500)
    ok(await pg.locator(T('step-switch')).count() == 0, f'{size} the step line is still there')
    title, change = await pg.locator('[data-testid="top-bar"] [role="heading"]').bounding_box(), await pg.locator(CHANGE).bounding_box()
    gap = change['x'] - title['x'] - title['width']
    ok(0 <= gap <= 16 and change['y'] <= title['y'] + title['height'] / 2 <= change['y'] + change['height'], f'{size} Change is not right after the title: {title} {change}')
    ok(change['height'] >= 44 and change['width'] >= 44, f'{size} Change is a small target {change}')
    ok(await pg.inner_text(CHANGE) == 'Change' and await pg.get_attribute(CHANGE, 'aria-label') == 'Change muscle groups. Today: Chest and Back', f"{size} Change says {await pg.get_attribute(CHANGE, 'aria-label')}")
    ok(await pg.locator(T('today-bar')).count() == 0, f'{size} the row of muscles is still there')
    if size in ('phone', 'narrow'):
        face = await pg.locator('[data-testid="top-bar"] [data-testid="profile-button"]').bounding_box()
        ok(change['x'] + change['width'] <= face['x'] and face['x'] + face['width'] <= SIZES[size][0], f'{size} Change runs into the profile picture')
    ok(await checked(pg) == 0 and (await pg.inner_text(T('picked-count'))).startswith('0 '), f'{size} something starts picked')
    first = await pg.locator('[data-testid="screen-4"] [data-testid^="ex-pick-"]').first.bounding_box()
    ok(first['y'] < 270, f"{size} the first exercise is {first['y']} px down")
    await shot(pg, 'top-closed', size)
    await pg.click(T('filters-toggle'))
    chips = [await box(pg, t) for t in ('picked-only', 'starred-only', 'never-tried')]
    if size != 'narrow': ok(len({round(c['y']) for c in chips}) == 1, f'{size} the three filter buttons are not on one line')
    ok(await pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), f'{size} sideways scroll')
    await shot(pg, 'top-open', size)
    await pg.fill(T('find-exercise'), 'hammer curl'); await pg.click(T('starred-only')); await pg.click(T('starred-only'))
    await pg.click(T('filters-toggle')); await pg.wait_for_timeout(200)
    ok(await pg.locator(T('filters-area')).count() == 0 and await pg.input_value(T('find-exercise')) == 'hammer curl', f'{size} closing lost the search words')
    ok('Hammer Curl' in await pg.locator('[data-testid="screen-4"] [data-testid^="ex-pick-"]').first.inner_text(), f'{size} closing lost the search')
    await pg.click(CHANGE); await pg.wait_for_timeout(300)
    ok(await pg.locator(T('muscle-groups')).count() == 1 and await pg.locator(CHANGE).count() == 0, f'{size} Change did not open the muscles, or shows there too')
    await pg.click(T('next-pick')); await pg.click(CHANGE); await pg.wait_for_timeout(300)
    ok(await pg.locator(T('muscle-groups')).count() == 1, f'{size} Change did not open the muscles a second time')
    # finish: nothing picked next time, and Back to the workout brings them back
    await pg.click(T('next-pick'))
    for i in range(2): await pg.locator('[data-testid="screen-4"] [data-testid^="ex-pick-"]').nth(i).click()
    ok(await checked(pg) == 2, f'{size} two taps did not pick two')
    await pg.click(T('lets-go')); await pg.wait_for_timeout(800)
    await to_last_exercise(pg)
    await pg.locator('[data-testid="screen-5"] [data-testid*="finish"]:visible').first.click(); await pg.wait_for_timeout(900)
    ok('/stats' in pg.url, f'{size} Finish went to {pg.url}')
    await pg.locator('[data-testid="stats-back-to-workout"]:visible, [aria-label^="Back to the workout"]:visible').first.click(); await pg.wait_for_timeout(800)
    ok('/workout' in pg.url and await pg.locator('[data-testid="screen-5"] [data-testid*="finish"]:visible').count() > 0, f'{size} Back to the workout lost it: {pg.url}')
    await to_last_exercise(pg)
    await pg.locator('[data-testid="screen-5"] [data-testid*="finish"]:visible').first.click(); await pg.wait_for_timeout(900)
    await to_exercises(pg)
    ok(await pg.locator(T('picked-count')).count() == 1 and (await pg.inner_text(T('picked-count'))).startswith('0 ') and await checked(pg) == 0, f'{size} picks left after Finish')

async def real(pg, size):
    await pg.goto(REAL + '/pick-exercises', wait_until='networkidle'); await pg.wait_for_timeout(600)
    group_stars = lambda: pg.locator('[data-testid="screen-4"] [data-testid^="star-"][aria-label^="Unstar"]').count()
    ok(await pg.locator(T('star-Legs')).count() == 1 and await group_stars() == 0, f'{size} real build starts with {await group_stars()} starred muscle groups')
    await pg.click(T('star-Legs')); await pg.wait_for_timeout(200)
    ok(await group_stars() == 1, f'{size} starring Legs did not show')
    await shot(pg, 'real-groups', size)
    async def open_chest():
        await pg.click(T('group-Chest')); await pg.click(T('group-Back')); await pg.click(T('next-pick')); await pg.wait_for_timeout(400)
    stars = lambda: pg.locator('[data-testid="screen-4"] [data-testid^="ex-star-"][aria-label^="Remove"]').count()
    await open_chest()
    ok(await stars() == 0 and await checked(pg) == 0, f'{size} real build starts with {await stars()} stars and {await checked(pg)} picks')
    bar = await box(pg, 'find-box'); ok(0 <= bar['y'] < 200, f"{size} the step opens scrolled down: the top row is at {bar['y']}")
    await shot(pg, 'real-start', size)
    third = pg.locator('[data-testid="screen-4"] [data-testid^="ex-star-"]').nth(3); name = await third.get_attribute('data-testid'); await third.click()
    await pg.wait_for_timeout(700); await pg.reload(wait_until='networkidle'); await pg.wait_for_timeout(700)
    first = await pg.locator('[data-testid="screen-4"] [data-testid^="group-"]').first.get_attribute('data-testid')
    ok(await group_stars() == 1 and first == 'group-Legs', f'{size} the starred muscle group did not survive a reload at the top: {first}')
    await open_chest()
    ok(await stars() == 1 and await pg.locator('[data-testid="screen-4"] [data-testid^="ex-star-"]').first.get_attribute('data-testid') == name, f'{size} the star did not survive a reload at the top')

async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        for _ in range(reps):
            for job in ([one, real] if REAL else [one]):
                pg = await (await b.new_context(viewport={'width': w, 'height': h})).new_page(); pg.set_default_timeout(6000)
                errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
                await job(pg, size); ok(not errs, f'{size} page errors {errs[:3]}')
        await b.close()
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))
asyncio.run(run(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1))
sys.exit(1 if fails else 0)
