"""Checks how a saved workout opens (GYM-362), in a real browser, against a test export.

  1 Home: a saved workout opens in place with every exercise and its sets, one at a time, and closes again.
  2 Load workout: the Muscle group page with its groups on, then Next: its exercises first, already picked. Then the
    workout starts with the saved sets. Taking a muscle off, or adding one, keeps the saved exercises picked.
  3 It asks before replacing picks, and says so when a workout is going.
  4 Edit goes back to Home with the change; Remove asks first; See all opens the rest in place.
  5 The first page of Pick exercises is hidden from every way in, and ?pickFirst=on (test builds) still shows it.
  6 Finish, name it, Save as a workout, Home, tap it, Load: the steps Ryan took on 2026-12-23.

    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 9570
    GYM_BASE=http://localhost:9570 python3 scripts/check-saved-on-home.py phone 1 [screenshots folder]
"""
import asyncio, os, sys
from urllib.parse import urlparse
from playwright.async_api import async_playwright

from keep_typed import keep_typed
from last_exercise import to_last_exercise

BASE = os.environ.get('GYM_BASE', 'http://localhost:9570')
SIZES = {'phone': (390, 844), 'narrow': (320, 640), 'tablet': (1024, 768), 'desktop': (1440, 900)}
SHOTS = sys.argv[3] if len(sys.argv) > 3 else None
PUSH = ['barbell-bench-press', 'dumbbell-bench-press', 'dumbbell-lateral-raise', 'cable-pushdown']
fails = []; checks = 0; n = 0


def ok(c, m):
    global checks; checks += 1
    if not c: fails.append(m); print('FAIL', m)


def T(t): return f'[data-testid="{t}"]:visible'
async def count(pg, t): return await pg.locator(T(t)).count()
async def text(pg, t): return await pg.locator(T(t)).last.inner_text() if await count(pg, t) else ''
async def tap(pg, t): await pg.locator(T(t)).last.click(timeout=5000); await keep_typed(pg, t); await pg.wait_for_timeout(500)
def path(pg): return urlparse(pg.url).path
async def go(pg, p): await pg.goto(BASE + p, wait_until='networkidle'); await pg.wait_for_timeout(600)


async def picks(pg):
    """The exercise rows from the top, and which are picked."""
    return await pg.evaluate("""()=>{const r=[...document.querySelectorAll('[data-testid^="ex-pick-"]')].filter(e=>e.getBoundingClientRect().width>0);
      return {rows:r.slice(0,8).map(e=>e.dataset.testid.slice(8)), on:r.filter(e=>e.getAttribute('aria-checked')==='true').map(e=>e.dataset.testid.slice(8))}}""")


async def groups_on(pg):
    return (await text(pg, 'groups-list')).upper()


async def plain(pg, label):
    ok(await pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), f'{label}: sideways scroll')
    small = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="home-saved"] [role="button"]')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&(b.width<43.5||b.height<43.5)}).map(e=>e.dataset.testid)""")
    ok(not small, f'{label}: touch targets under 44 px {small}')
    body = await pg.evaluate("document.querySelector('[data-testid=\"home-saved\"]')?.innerText||''")
    ok(not any(ord(c) in (0x2013, 0x2014, 0xa7) for c in body), f'{label}: a long dash or the section symbol')


async def shot(pg, name, size):
    global n
    if SHOTS: n += 1; os.makedirs(SHOTS, exist_ok=True); await pg.wait_for_timeout(700); await pg.screenshot(path=f'{SHOTS}/{n:02d}-{name}-{size}.png')


async def one(pg, size):
    # 1 opens in place
    await go(pg, '/?noAds=1')
    await pg.locator(T('home-saved-saved-push-day')).scroll_into_view_if_needed()
    await tap(pg, 'home-saved-saved-push-day')
    ok(path(pg) == '/', f'{size} tapping a saved workout left Home for {path(pg)}')
    ok(await pg.locator('[data-testid^="saved-open-exercise-"]:visible').count() == 4, f'{size} not all four exercises shown')
    ok('4 sets of 8 at 155 lb' in await text(pg, 'saved-open-exercise-barbell-bench-press'), f'{size} no sets on the bench press')
    ok(await pg.get_attribute(T('home-saved-saved-push-day'), 'aria-expanded') == 'true', f'{size} the row does not say it is open')
    await plain(pg, f'{size} open row')
    await tap(pg, 'home-saved-saved-back-legs')
    ok(await count(pg, 'saved-open') == 1 and await count(pg, 'saved-open-exercise-pull-up') == 1, f'{size} two rows open at once')
    await tap(pg, 'home-saved-saved-back-legs')
    ok(await count(pg, 'saved-open') == 0, f'{size} a second tap does not close it')

    # 2 load: muscles, Next, its exercises picked, start
    await tap(pg, 'home-saved-saved-push-day'); await tap(pg, 'saved-open-load')
    ok(path(pg) == '/muscle-group', f'{size} Load went to {path(pg)}')
    on = await groups_on(pg)
    ok(all(g in on for g in ('CHEST', 'SHOULDERS', 'ARMS')) and '3 muscle groups' in await text(pg, 'groups-count'), f'{size} groups on: {on}')
    await tap(pg, 'next-pick')
    ok(path(pg) == '/pick-exercises', f'{size} Next went to {path(pg)}')
    got = await picks(pg)
    ok(got['rows'][:4] == PUSH and sorted(got['on']) == sorted(PUSH), f'{size} the exercise list starts {got}')
    # Muscles goes back to the Muscle group page. One off, one on: the saved exercises stay.
    await tap(pg, 'change-muscles')
    ok(path(pg) == '/muscle-group', f'{size} Muscles went to {path(pg)}')
    await tap(pg, 'group-Arms'); await tap(pg, 'group-Back'); await tap(pg, 'next-pick')
    got = await picks(pg)
    ok(got['rows'][:4] == PUSH and sorted(got['on']) == sorted(PUSH), f'{size} after changing the muscles the list starts {got}')
    await tap(pg, 'lets-go')
    ok(path(pg) == '/workout' and '1 of 4' in await pg.inner_text('body'), f'{size} the workout did not start with four exercises: {path(pg)}')
    ok('155' in await pg.locator('[data-testid="screen-5"]:visible').last.inner_text(), f'{size} the saved weight is not in the workout')

    # 3 blocked during a workout, asks before replacing
    await go(pg, '/?noAds=1&workout=1')
    await tap(pg, 'home-saved-saved-push-day'); await tap(pg, 'saved-open-load')
    ok(await text(pg, 'saved-open-message') == 'Finish or stop your workout first.' and path(pg) == '/', f'{size} not blocked by a workout in progress')
    await go(pg, '/pick-exercises?noAds=1&selected=Chest&step=exercises')
    await pg.locator('[data-testid^="ex-pick-"]:visible').first.click(); await tap(pg, 'main-home')
    await tap(pg, 'home-saved-saved-back-legs'); await tap(pg, 'saved-open-load')
    ok('1 exercise' in await text(pg, 'saved-open-ask-replace'), f'{size} did not ask before replacing')
    await plain(pg, f'{size} replace question')
    await tap(pg, 'saved-open-replace-cancel'); ok(path(pg) == '/', f'{size} Cancel left Home')
    await tap(pg, 'saved-open-load'); await tap(pg, 'saved-open-replace')
    on = await groups_on(pg)
    ok(path(pg) == '/muscle-group' and 'BACK' in on and 'CHEST' not in on, f'{size} Replace: {path(pg)} {on}')

    # 4 edit, remove, see all
    await go(pg, '/?noAds=1')
    await tap(pg, 'home-saved-saved-push-day'); await tap(pg, 'saved-open-edit')
    ok(path(pg) == '/saved-workout-edit', f'{size} Edit went to {path(pg)}')
    await pg.locator(T('saved-edit-name')).last.fill('Heavy push'); await tap(pg, 'saved-edit-save')
    ok(path(pg) == '/' and 'Heavy push' in await text(pg, 'home-saved-saved-push-day'), f'{size} Save in Edit: {path(pg)}')
    if not await count(pg, 'saved-open'): await tap(pg, 'home-saved-saved-push-day')
    await tap(pg, 'saved-open-remove'); ok(await count(pg, 'saved-open-ask-remove') == 1, f'{size} Remove does not ask')
    await plain(pg, f'{size} remove question')
    await tap(pg, 'saved-open-remove-cancel'); ok(await count(pg, 'home-saved-saved-push-day') == 1, f'{size} Cancel removed it')
    await tap(pg, 'saved-open-remove'); await tap(pg, 'saved-open-remove-confirm')
    ok(await count(pg, 'home-saved-saved-push-day') == 0, f'{size} Remove did not remove it')

    # 5 the first page is hidden from every way in
    for way in ('main-workout', 'line-exercises', 'line-saved-workouts'):
        await go(pg, '/stats?noAds=1')
        if way.startswith('line-') and size != 'desktop': await tap(pg, 'menu-button')
        await tap(pg, way); await pg.wait_for_timeout(500)
        want = '/' if way == 'line-saved-workouts' else '/muscle-group'
        ok(path(pg) == want, f'{size} {way} went to {path(pg)}')
        ok(await count(pg, 'start-workout-flow') == 0 and await count(pg, 'saved-workouts') == 0, f'{size} {way} still shows the first page')
        if want == '/':
            top = (await pg.locator(T('home-saved')).last.bounding_box())['y']
            ok(0 <= top < SIZES[size][1] - 60, f'{size} the Menu line does not scroll to Saved workouts: {top}')
    await go(pg, '/pick-exercises?noAds=1')
    ok(await count(pg, 'start-workout-flow') == 0 and await count(pg, 'pick-exercises-step') == 1, f'{size} the address still shows the first page')
    await tap(pg, 'change-muscles'); ok(path(pg) == '/muscle-group', f'{size} Change went to {path(pg)}')
    await go(pg, '/pick-exercises?noAds=1&pickFirst=on')
    ok(await count(pg, 'start-workout-flow') == 1 and await count(pg, 'saved-workouts') == 1, f'{size} ?pickFirst=on does not show the hidden page')

    # 6 Ryan's own steps
    await go(pg, '/pick-exercises?selected=Shoulders&step=exercises&noAds=1&saved=0')
    ids = [i for i in ('dumbbell-upright-row', 'landmine-press', 'smith-standing-military-press') if await count(pg, f'ex-pick-{i}')]
    if len(ids) < 3: ids = (await picks(pg))['rows'][-3:]
    for i in ids: await tap(pg, f'ex-pick-{i}')
    await tap(pg, 'lets-go'); await pg.locator(T('set-weight-1')).last.fill('25'); await tap(pg, 'set-done-1'); await to_last_exercise(pg); await tap(pg, 'finish-workout')
    await pg.locator(T('stats-save-name')).last.fill('test one'); await tap(pg, 'stats-save'); await tap(pg, 'stats-done')
    row = pg.locator('[data-testid^="home-saved-saved-"]:visible').first
    ok('test one' in await row.inner_text(), f'{size} test one is not on Home')
    await row.scroll_into_view_if_needed(); await row.click(); await pg.wait_for_timeout(300)
    await pg.locator(T('home-saved')).last.evaluate('e=>e.scrollIntoView({block:"start"})'); await shot(pg, 'home-open', size)
    ok('25 lb' in await text(pg, f'saved-open-exercise-{ids[0]}'), f'{size} the weight done is not shown')
    await tap(pg, 'saved-open-load'); await shot(pg, 'muscles', size)
    ok(path(pg) == '/muscle-group' and 'SHOULDERS' in await groups_on(pg), f'{size} test one: {path(pg)} {await groups_on(pg)}')
    await tap(pg, 'next-pick'); await shot(pg, 'picked', size)
    got = await picks(pg); ok(got['rows'][:3] == ids and sorted(got['on']) == sorted(ids), f'{size} test one picks {got}, not {ids}')
    await tap(pg, 'lets-go'); await shot(pg, 'workout', size)
    ok(path(pg) == '/workout', f"{size} Let's go went to {path(pg)}")


async def main():
    sizes = ['phone', 'tablet', 'desktop'] if len(sys.argv) < 2 or sys.argv[1] == 'all' else sys.argv[1].split(',')
    runs = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    async with async_playwright() as p:
        b = await p.chromium.launch(channel=os.environ.get('GYM_CHANNEL', 'chrome'), args=['--no-sandbox'])
        for size in sizes:
            for _ in range(runs):
                w, h = SIZES[size]
                pg = await (await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if SHOTS else 1)).new_page()
                errs = []; pg.set_default_timeout(6000); pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
                await one(pg, size); ok(not errs, f'{size} errors {errs[:3]}'); await pg.context.close()
        await b.close()
    print(f'{checks} checks, {len(fails)} failed'); sys.exit(1 if fails else 0)


asyncio.run(main())
