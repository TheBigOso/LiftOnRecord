"""Checks Pick exercises (GYM-06, slice 1: the frame, the step switch and the muscle groups step) in a real browser.

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8082
Then run, once per size, with how many times to repeat:
    python3 scripts/check-pick.py phone 3
Prints the number of checks and every failure.
"""
import os
import asyncio, sys, json
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8082')
SIZES = {'phone': (390, 844), 'narrow': (360, 740), 'tablet': (1024, 768), 'desktop': (1440, 900), 'tablet820': (820, 1180)}
# tablet820: the away-brief tablet size (820x1180); 'tablet' keeps the script's own 1024x768.
GROUPS = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core', 'Cardio', 'Stretching']
fails = []; checks = 0

def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)

async def shown(pg, tid, wait=2500):
    waited = 0
    while True:
        for e in await pg.query_selector_all(f'[data-testid="{tid}"]'):
            if await e.is_visible(): return True
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120

async def click(pg, tid):
    if not await shown(pg, tid): return False
    # Home stays mounted underneath other screens, so the screen on top is the last one in the page.
    for e in reversed(await pg.query_selector_all(f'[data-testid="{tid}"]')):
        if await e.is_visible():
            await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(300); return True
    return False

async def day(pg):
    """Today's muscles, as Change beside the title says them to a screen reader (GYM-424)."""
    e = pg.locator('[data-testid="change-muscles"]:visible').last
    return (await e.get_attribute('aria-label')).split('Today: ')[1] if await e.count() else None
async def text(pg, tid):
    for e in reversed(await pg.query_selector_all(f'[data-testid="{tid}"]')):
        if await e.is_visible(): return (await e.inner_text()).strip()
    return None

async def path(pg): return await pg.evaluate('location.pathname')
async def on(pg, p, wait=2500):
    waited = 0
    while await path(pg) != p:
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120
    return True

async def go(pg, p, q=''):
    # The first page of Pick exercises is hidden (GYM-362); this keeps its checks running until it is removed.
    await pg.goto(BASE + p + q + ('&' if '?' in p + q else '?') + 'pickFirst=on', wait_until='networkidle'); await pg.wait_for_timeout(700)
async def selected(pg, tab):
    part = {'groups': 'muscle-groups', 'exercises': 'pick-exercises-step'}[tab]
    if not await shown(pg, part, 800): return 'false'
    return 'true' if await pg.query_selector(f'[data-testid="screen-4"] [data-testid="{part}"]') else 'false'
async def checked(pg, g): return await pg.get_attribute(f'[data-testid="group-{g}"]', 'aria-checked')
async def boxes(pg): return len([1 for e in await pg.query_selector_all('[data-testid="screen-4"] [data-testid="home-search"], [data-testid="top-bar"] [data-testid="home-search"]') if await e.is_visible()])


async def rows(pg):
    return await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="ex-pick-"]')].map(e=>({id:e.dataset.testid.slice(8),label:e.getAttribute('aria-label'),checked:e.getAttribute('aria-checked'),text:e.innerText}))""")
async def tap(pg, tid):
    el = await pg.query_selector(f'[data-testid="screen-4"] [data-testid="{tid}"]')
    if not el: return False
    await el.scroll_into_view_if_needed(); await el.click(); await pg.wait_for_timeout(250); return True
async def off(pg, tid):
    el = await pg.query_selector(f'[data-testid="screen-4"] [data-testid="{tid}"]')
    return await el.evaluate("e=>e.disabled===true||e.getAttribute('aria-disabled')==='true'") if el else None
async def inner(pg, tid):
    el = await pg.query_selector(f'[data-testid="screen-4"] [data-testid="{tid}"]')
    return (await el.inner_text()).strip() if el else None
async def attr(pg, tid, a):
    el = await pg.query_selector(f'[data-testid="screen-4"] [data-testid="{tid}"]')
    return await el.get_attribute(a) if el else None

async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
        for rep in range(reps):
            # 1 the screen
            await go(pg, '/pick-exercises')
            ok(await shown(pg, 'screen-4'), f'{size} no screen 4')
            ok(not await shown(pg, 'step-switch', 300), f'{size} the Groups and Exercises line is still there (GYM-341)')
            ok(await selected(pg, 'groups') == 'true' and await selected(pg, 'exercises') == 'false', f'{size} first step not selected')
            order = await pg.evaluate("()=>[...document.querySelectorAll('[data-testid=\"screen-4\"] [data-testid^=\"group-\"]')].map(e=>e.dataset.testid.slice(6))")
            ok(order == GROUPS, f'{size} tile order {order}')
            ok(await boxes(pg) == 1, f'{size} search boxes shown: {await boxes(pg)}')
            ok(await text(pg, 'groups-count') == 'All muscle groups are selected', f'{size} count {await text(pg,"groups-count")!r}')
            # 2 Next with nothing picked shows every exercise (GYM-372)
            ok(await text(pg, 'groups-none') == 'Next shows every exercise', f'{size} no word on what Next does with none')
            await click(pg, 'next-pick')
            ok(await selected(pg, 'exercises') == 'true' and await day(pg) == 'none picked', f'{size} Next with none: {await day(pg)!r}')
            await click(pg, 'change-muscles')
            # 3 select, star, clear
            await click(pg, 'group-Legs'); await click(pg, 'group-Core')
            ok(await checked(pg, 'Legs') == 'true' and await checked(pg, 'Core') == 'true', f'{size} select')
            ok(await text(pg, 'groups-count') == '2 muscle groups picked', f'{size} count after select {await text(pg,"groups-count")!r}')
            await click(pg, 'star-Core')
            order = await pg.evaluate("()=>[...document.querySelectorAll('[data-testid=\"screen-4\"] [data-testid^=\"group-\"]')].map(e=>e.dataset.testid.slice(6))")
            ok(order[:3] == ['Chest', 'Back', 'Core'], f'{size} star order {order[:4]}')
            ok(await checked(pg, 'Core') == 'true', f'{size} star changed selection')
            await click(pg, 'clear-groups')
            ok(await text(pg, 'groups-count') == 'All muscle groups are selected', f'{size} Clear')
            # 4 Next with groups opens the exercise step, nothing lost
            await click(pg, 'group-Chest'); await click(pg, 'group-Back')
            await click(pg, 'next-pick')
            ok(await shown(pg, 'pick-exercises-step') and await selected(pg, 'exercises') == 'true', f'{size} Next did not open the exercise step')
            ok('Chest' in (await text(pg, 'pick-exercises-step') or '') and 'Back' in (await text(pg, 'pick-exercises-step') or ''), f'{size} step does not name groups')
            ok(not await pg.query_selector('[data-testid="screen-4"] [data-testid="next-pick"]'), f'{size} group bar still on exercise step')
            await click(pg, 'change-muscles')
            ok(await selected(pg, 'groups') == 'true' and await checked(pg, 'Chest') == 'true' and await checked(pg, 'Back') == 'true', f'{size} Back to Muscle groups lost groups')
            # 5 Next and Back move freely
            await click(pg, 'next-pick')
            ok(await shown(pg, 'pick-exercises-step'), f'{size} back to exercises')
            await click(pg, 'change-muscles')
            ok(await checked(pg, 'Chest') == 'true', f'{size} selection lost after steps')
            # 6 the stand-in buttons still open the sheet and the workout screen
            await click(pg, 'next-pick'); await click(pg, 'filters-toggle'); await click(pg, 'search-all')
            ok(await on(pg, '/search-exercises'), f'{size} Search all exercises went to {await path(pg)}')
            await go(pg, '/pick-exercises', '?step=workout'); await click(pg, 'open-5')
            ok(await on(pg, '/workout'), f'{size} Open workout went to {await path(pg)}')
            # 7 leaving puts it back on the first step, keeps the groups.
            # The picker left Home with GYM-302, so Next is pressed on the Muscle group page (GYM-308).
            await go(pg, '/muscle-group', '?selected=Legs')
            await click(pg, 'next-pick')
            ok(await on(pg, '/pick-exercises') and await shown(pg, 'pick-exercises-step'), f'{size} Muscle group Next with a group did not open the exercise step')
            await click(pg, 'main-home') if size == 'phone' else await click(pg, 'main-home')
            await on(pg, '/'); await click(pg, 'main-workout')
            ok(await on(pg, '/pick-exercises') and await selected(pg, 'groups') == 'true', f'{size} Workout button did not open the first step')
            ok(await checked(pg, 'Legs') == 'true', f'{size} group lost after leaving')
            # 8 Next with no group on the Muscle group page shows every exercise (GYM-372; Home's own Next bar
            # went with the picker in GYM-302). Search and Add exercises still open the exercise step.
            await go(pg, '/muscle-group')
            await click(pg, 'next-pick')
            ok(await on(pg, '/pick-exercises') and await day(pg) == 'none picked', f'{size} Next with none: {await path(pg)} {await day(pg)!r}')
            await go(pg, '/pick-exercises', '?selected=Chest')
            await pg.fill('[data-testid="screen-4"] [data-testid="home-search"], [data-testid="top-bar"] [data-testid="home-search"]', 'back'); await click(pg, 'result-group-Back')
            ok(await on(pg, '/pick-exercises') and await selected(pg, 'exercises') == 'true', f'{size} group result did not open the exercise step')
            await click(pg, 'change-muscles')
            ok(await checked(pg, 'Chest') == 'true' and await checked(pg, 'Back') == 'true', f'{size} group result replaced groups')
            # GYM-302 took Home's Today card down to the Resume card, and the "add exercises to the workout you
            # are doing" question (ask-add-exercises) went with it. Its code is still in src/home/today-card.tsx
            # but nothing shows it, so there is no way to reach that step today. This records that plainly until
            # Ryan says where the question should live. With a workout going, Next on the Muscle group page asks
            # the resume-or-stop question instead (GYM-92), and Stop opens the exercise step.
            await go(pg, '/muscle-group', '?selected=Chest&picked=Back:1&workout=1')
            await click(pg, 'next-pick')
            ok(await pg.evaluate("""()=>![...document.querySelectorAll('[data-testid="ask-add-exercises"]')].some(e=>e.getBoundingClientRect().height>0)"""), f'{size} ask-add-exercises is reachable again: point this check back at it')
            ok(await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="resume-or-stop-ask"]')].some(e=>e.getBoundingClientRect().height>0)"""), f'{size} Next with a workout going did not ask resume or stop')
            await click(pg, 'ask-stop')
            ok(await on(pg, '/pick-exercises') and await selected(pg, 'exercises') == 'true', f'{size} Stop and pick new exercises went to {await path(pg)}')
            # 9 search on this screen
            await go(pg, '/pick-exercises')
            await pg.fill('[data-testid="screen-4"] [data-testid="home-search"], [data-testid="top-bar"] [data-testid="home-search"]', 'curl')
            ok(await shown(pg, 'search-results'), f'{size} no results on Pick')
            await pg.keyboard.press('Escape')
            ok(not await shown(pg, 'search-results', 300), f'{size} Escape on Pick')
            # An exercise result opens that exercise (this was checked on Home until GYM-346 took its search box off).
            await pg.fill('[data-testid="screen-4"] [data-testid="home-search"], [data-testid="top-bar"] [data-testid="home-search"]', 'curl')
            await (await pg.query_selector('[data-testid^="result-exercise-"]')).click(); await pg.wait_for_timeout(400)
            ok(await on(pg, '/workout'), f'{size} an exercise result went to {await path(pg)}')
            await go(pg, '/pick-exercises')
            ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{size} sideways scroll')
            # 10 the exercise list (slice 2)
            await go(pg, '/pick-exercises', '?selected=Chest,Back&step=exercises&noAds=1')
            r = await rows(pg)
            ok(len(r) == 40, f'{size} first page rows {len(r)}')
            ok(await inner(pg, 'picked-count') == '0 exercises picked', f'{size} count {await inner(pg,"picked-count")!r}')
            ok(await off(pg, 'lets-go'), f'{size} Lets go enabled with nothing picked')
            ok(await inner(pg, 'lets-go') == 'Add exercise', f'{size} button says {await inner(pg, "lets-go")!r} (GYM-385)')
            try: await (await pg.query_selector('[data-testid="screen-4"] [data-testid="lets-go"]')).click(force=True, timeout=1500)
            except Exception: pass
            ok(await shown(pg, 'exercise-bar') and not await shown(pg, 'pick-workout-step', 300), f'{size} Lets go worked with nothing picked')
            ok(all(('Chest' in x['label'] or 'Back' in x['label']) for x in r), f'{size} rows outside the groups')
            ok(await day(pg) == 'Chest and Back', f'{size} today bar {await day(pg)!r}')
            # pick, unpick
            first = r[0]['id']
            await tap(pg, f'ex-pick-{first}')
            ok((await rows(pg))[0]['checked'] == 'true' and 'Picked for today' in (await rows(pg))[0]['text'], f'{size} pick did not mark the row')
            ok(await inner(pg, 'picked-count') == '1 exercise picked', f'{size} count after pick {await inner(pg,"picked-count")!r}')
            ok(not await off(pg, 'lets-go'), f'{size} Lets go still off with one pick')
            await tap(pg, f'ex-pick-{first}')
            ok((await rows(pg))[0]['checked'] == 'false' and await inner(pg, 'picked-count') == '0 exercises picked', f'{size} unpick failed')
            # keyboard: Space picks
            el = await pg.query_selector(f'[data-testid="screen-4"] [data-testid="ex-pick-{first}"]')
            await el.focus(); await pg.keyboard.press('Space'); await pg.wait_for_timeout(250)
            ok((await rows(pg))[0]['checked'] == 'true', f'{size} Space did not pick')
            await pg.keyboard.press('Enter'); await pg.wait_for_timeout(250)
            ok((await rows(pg))[0]['checked'] == 'false', f'{size} Enter did not unpick')
            # star moves to the top and does not pick
            fifth = r[4]['id']
            await tap(pg, f'ex-star-{fifth}')
            r2 = await rows(pg)
            # Starred rows come first; among them the usual order holds (the top 50 by rank, GYM-235, then A to Z).
            top_ids = [x['id'] for x in r2[:3]]
            ok(fifth in top_ids and next(x for x in r2 if x['id'] == fifth)['checked'] == 'false', f'{size} star: {fifth} not with the starred rows at the top {top_ids}')
            ok('Remove' in (await attr(pg, f'ex-star-{fifth}', 'aria-label') or ''), f'{size} star label')
            await tap(pg, f'ex-star-{fifth}')
            ok((await rows(pg))[4]['id'] == fifth or (await rows(pg))[0]['id'] != fifth, f'{size} unstar did not move it back')
            # the filters start closed (GYM-341)
            ok(not await shown(pg, 'picked-only', 300), f'{size} the filters start open')
            await tap(pg, 'filters-toggle')
            # picked only
            await tap(pg, 'picked-only')
            ok(await inner(pg, 'nothing-matches') == 'Nothing picked yet.', f'{size} picked only empty: {await inner(pg,"nothing-matches")!r}')
            await tap(pg, 'picked-only')
            ids = [x['id'] for x in (await rows(pg))[:3]]
            for i in ids: await tap(pg, f'ex-pick-{i}')
            await tap(pg, 'filter-groups'); await tap(pg, 'filter-group-Back')  # leaves Chest checked (GYM-347)
            await tap(pg, 'picked-only')
            got = [x['id'] for x in await rows(pg)]
            ok(sorted(got) == sorted(ids), f'{size} picked only shows {len(got)} not 3 (group filter must not hide picks)')
            await tap(pg, 'picked-only')
            # group filter
            await tap(pg, 'filter-groups'); await tap(pg, 'filter-group-Back'); await tap(pg, 'filter-group-Chest')
            ok(all('Back' in x['label'] for x in await rows(pg)) and len(await rows(pg)) > 0, f'{size} group filter')
            await tap(pg, 'filter-group-Chest'); await tap(pg, 'filter-groups')
            # equipment filter
            await tap(pg, 'filter-equipment'); await tap(pg, 'filter-equipment-0')
            rr = await rows(pg)
            ok(len(rr) > 0 and all('Barbell' in x['label'] for x in rr), f'{size} equipment filter {len(rr)}')
            # starred only with equipment that matches nothing
            await tap(pg, 'starred-only')
            ok(await attr(pg, 'starred-only', 'aria-pressed') == 'true', f'{size} starred only off')
            rs = await rows(pg)
            await tap(pg, 'filter-equipment'); await tap(pg, 'filter-equipment-2')
            ok(await inner(pg, 'nothing-matches') == 'No exercises match these filters.', f'{size} nothing matches: {await inner(pg,"nothing-matches")!r}')
            await tap(pg, 'filter-equipment'); await tap(pg, 'filter-equipment-all')
            await tap(pg, 'starred-only')
            # picks survive filters, Lets go, Back, Clear
            ok(await inner(pg, 'picked-count') == '3 exercises picked', f'{size} picks lost by filters: {await inner(pg,"picked-count")!r}')
            await tap(pg, 'lets-go')
            ok(await on(pg, '/workout'), f'{size} Lets go did not open the Workout page (GYM-327): {await path(pg)}')
            await pg.go_back(); await on(pg, '/pick-exercises'); await shown(pg, 'exercise-bar')
            ok(await inner(pg, 'picked-count') == '3 exercises picked', f'{size} picks lost going to the Workout page and back')
            await tap(pg, 'clear-picks')
            ok(await inner(pg, 'picked-count') == '0 exercises picked' and await day(pg) == 'Chest and Back', f'{size} Clear picks')
            # show more
            await go(pg, '/pick-exercises', '?selected=Legs&step=exercises&noAds=1')
            n1 = len(await rows(pg)); await tap(pg, 'show-more'); n2 = len(await rows(pg))
            ok(n1 == 40 and n2 == 80, f'{size} show more {n1} then {n2}')
            # Cardio and Stretching have their own lists (GYM-417)
            await go(pg, '/pick-exercises', '?selected=Cardio&step=exercises&noAds=1')
            ok(not await shown(pg, 'coming-soon') and len(await rows(pg)) == 40 and await off(pg, 'lets-go'), f'{size} Cardio only')
            await go(pg, '/pick-exercises', '?selected=Core,Stretching&step=exercises&noAds=1')
            ok(not await shown(pg, 'coming-soon') and len(await rows(pg)) == 40, f'{size} Core and Stretching')
            # Details opens over the list without picking (GYM-389); check-exercise-details.py looks inside it
            hid = (await rows(pg))[0]['id']
            await tap(pg, f'ex-details-{hid}')
            ok(await pg.locator('[data-testid="exercise-details"]').is_visible() and await on(pg, '/pick-exercises'), f'{size} Details did not open over the list: {await path(pg)}')
            await pg.click('[data-testid="details-close"]'); await pg.wait_for_timeout(500)
            # picks stay after leaving and coming back
            await go(pg, '/pick-exercises', '?selected=Arms&step=exercises&noAds=1')
            pid = (await rows(pg))[0]['id']; await tap(pg, f'ex-pick-{pid}')
            await click(pg, 'main-home'); await on(pg, '/'); await click(pg, 'main-workout')
            await on(pg, '/pick-exercises'); await click(pg, 'next-pick')
            ok(await inner(pg, 'picked-count') == '1 exercise picked', f'{size} pick lost after leaving: {await inner(pg,"picked-count")!r}')
            # banner ad shows on Free and not on Pro. Everyone reads as Pro while GYM-278 is on, so this asks for the
            # Free plan in the address, the same fix check-stats and check-home needed (GYM-279 validation, failure 1).
            # The slim app (GYM-314) hides the banner everywhere; nothing is deleted, so ?slim=off still shows it.
            await go(pg, '/pick-exercises', '?selected=Arms&step=exercises&plan=free')
            ok(not await shown(pg, 'banner-ad'), f'{size} the slim app still shows a banner on Pick exercises')
            await go(pg, '/pick-exercises', '?selected=Arms&step=exercises&plan=free&slim=off')
            ok(await shown(pg, 'banner-ad'), f'{size} no banner on Free with ?slim=off')
            await go(pg, '/pick-exercises', '?selected=Arms&step=exercises&plan=pro')
            ok(not await pg.query_selector('[data-testid="screen-4"] [data-testid="banner-ad"]'), f'{size} banner on Pro')
        for rw in (360, 480, 600, 640, 700, 768, 900, 1024, 1280, 1440):
            await pg.set_viewport_size({'width': rw, 'height': 800}); await go(pg, '/pick-exercises')
            ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{size} at {rw} sideways scroll')
            m = await pg.evaluate("()=>[...document.querySelectorAll('[data-testid^=\"step-\"][role=tab]')].map(e=>{const r=e.getBoundingClientRect();const t=e.querySelectorAll('div');return [Math.round(r.width),Math.round(r.height)]})")
            ok(all(x[1] <= 52 for x in m), f'{size} at {rw} a step tab wraps {m}')
        ok(not errs, f'{size} errors: {errs[:3]}')
        await b.close()
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))

asyncio.run(run(sys.argv[1], int(sys.argv[2])))
