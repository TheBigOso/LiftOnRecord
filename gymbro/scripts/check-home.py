"""Checks Home slices 1 to 3B (GYM-05) and the Home order (GYM-280, GYM-254) in a real browser: the goal tag, the Today card, the nine muscle group tiles and their pictures (GYM-236), the search box, Favorites, Recent workouts, the banner ad, Last session, the Pro ends card and the Unfinished workout card.

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web && node node_modules/expo/bin/cli serve --port 8082
Then run, once per size, with how many times to repeat:
    python3 scripts/check-home.py phone 5
    python3 scripts/check-home.py tablet 5
    python3 scripts/check-home.py desktop 5
Prints the number of checks and every failure.
"""
import os
import asyncio, sys, json, datetime
from playwright.async_api import async_playwright
from tile_pictures import check_tile_pictures

BASE = os.environ.get('GYM_BASE', 'http://localhost:8082')
SIZES = {'phone': (390, 844), 'narrow': (360, 740), 'tablet': (1024, 768), 'desktop': (1440, 900)}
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
    for e in await pg.query_selector_all(f'[data-testid="{tid}"]'):
        if await e.is_visible():
            await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(300); return True
    return False

async def text(pg, tid):
    for e in await pg.query_selector_all(f'[data-testid="{tid}"]'):
        if await e.is_visible(): return (await e.inner_text()).strip()
    return None

async def path(pg): return await pg.evaluate('location.pathname')
async def on(pg, p, wait=2500):
    waited = 0
    while await path(pg) != p:
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120
    return True

KIT = json.load(open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src', 'data', 'exercise-kit.json')))['ex']

def hidden_by_kit(exercise_id, missing):
    """My gym's rule (src/pick/kit.ts hiddenBy): hidden when every choice of one of the exercise's needs is turned off."""
    for need in KIT.get(exercise_id, [0])[1:]:
        if (need in missing) if isinstance(need, int) else all(c in missing for c in need): return True
    return False

async def home(pg, q=''):
    await pg.goto(BASE + '/' + q, wait_until='networkidle'); await pg.wait_for_timeout(700)
    await shown(pg, 'screen-3')

async def checked(pg, g): return await pg.get_attribute(f'[data-testid="group-{g}"]', 'aria-checked')

async def order(pg):
    return await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid^="group-"]')].map(e=>e.dataset.testid.slice(6))""")

async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
        # GYM-254: wider screens use the width, so tablet and computer take up to five tiles a row.
        cols = 2 if size in ('phone', 'narrow') else 5
        for rep in range(reps):
            # 1 the screen: goal tag, Change, nine tiles in the starred-first order
            await home(pg)
            ok(await text(pg, 'goal-tag') == 'Your goal: muscle size', f'{size} goal tag {await text(pg,"goal-tag")!r}')
            ok(await order(pg) == GROUPS, f'{size} tile order {await order(pg)}')
            ok(await text(pg, 'groups-count') == '0 muscle groups picked', f'{size} count {await text(pg,"groups-count")!r}')
            ok(await shown(pg, 'next-pick'), f'{size} no Next button')
            ok(not await shown(pg, 'start-workout', 300), f'{size} Start workout showing with nothing picked')
            ok(not await shown(pg, 'workout-in-progress', 300), f'{size} in-progress card showing')
            # tiles per row and no sideways scroll
            xs = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid^="group-"]')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]})""")
            row0 = [x for x in xs if x[1] == xs[0][1]]
            ok(len(row0) == cols, f'{size} {len(row0)} tiles in the first row, expected {cols}')
            ok(all(x[2] >= 100 for x in xs), f'{size} a tile is narrower than 100: {min(x[2] for x in xs)}')
            ok(all(x[3] >= 44 for x in xs), f'{size} a tile is shorter than 44')
            ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{size} sideways scroll')
            # 1b each tile shows its muscle group picture (GYM-236), as decoration
            await check_tile_pictures(pg, '[data-testid="screen-3"]', GROUPS, ok, f'{size} Home')
            # 2 select, unselect, several, Clear
            await click(pg, 'group-Legs')
            ok(await checked(pg, 'Legs') == 'true', f'{size} Legs not selected')
            ok(await text(pg, 'groups-count') == '1 muscle group picked', f'{size} count after one {await text(pg,"groups-count")!r}')
            ok(await path(pg) == '/', f'{size} a tile opened {await path(pg)}')
            await click(pg, 'group-Core'); await click(pg, 'group-Chest')
            # the pictures stay on selected tiles, clear of the tick (GYM-236)
            await check_tile_pictures(pg, '[data-testid="screen-3"]', GROUPS, ok, f'{size} Home selected')
            ok(await text(pg, 'groups-count') == '3 muscle groups picked', f'{size} count after three {await text(pg,"groups-count")!r}')
            ok('Legs' in (await text(pg, 'groups-list') or '') and 'Core' in (await text(pg, 'groups-list') or ''), f'{size} list {await text(pg,"groups-list")!r}')
            await click(pg, 'group-Legs')
            ok(await checked(pg, 'Legs') == 'false', f'{size} Legs not unselected')
            await click(pg, 'clear-groups')
            ok(all([await checked(pg, g) == 'false' for g in GROUPS]), f'{size} Clear left something selected')
            ok(await text(pg, 'groups-count') == '0 muscle groups picked', f'{size} count after Clear')
            # 3 star: moves to the top, does not select, unstar puts it back
            await click(pg, 'star-Legs')
            o = await order(pg)
            ok(o[:3] == ['Chest', 'Back', 'Legs'], f'{size} starred Legs order {o}')
            ok(await checked(pg, 'Legs') == 'false', f'{size} star selected the tile')
            ok(await path(pg) == '/', f'{size} star opened {await path(pg)}')
            await click(pg, 'star-Chest')
            o = await order(pg)
            ok(o[:2] == ['Back', 'Legs'] and o[2] == 'Chest', f'{size} unstarred Chest order {o}')
            await click(pg, 'star-Legs'); await click(pg, 'star-Chest')
            ok(await order(pg) == GROUPS, f'{size} order after restoring {await order(pg)}')
            # 4 keyboard: a tile is a checkbox that Space toggles
            await pg.focus('[data-testid="group-Arms"]'); await pg.keyboard.press('Space'); await pg.wait_for_timeout(250)
            ok(await checked(pg, 'Arms') == 'true', f'{size} Space did not select Arms')
            await pg.keyboard.press('Space'); await pg.wait_for_timeout(250)
            ok(await checked(pg, 'Arms') == 'false', f'{size} Space did not unselect Arms')
            await pg.focus('[data-testid="group-Arms"]'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(250)
            ok(await checked(pg, 'Arms') == 'true', f'{size} Enter did not select Arms: {await checked(pg,"Arms")}')
            await pg.keyboard.press('Enter'); await pg.wait_for_timeout(250)
            ok(await checked(pg, 'Arms') == 'false', f'{size} Enter did not unselect Arms')
            # 5 Next opens Pick exercises and the picks stay when coming back
            await click(pg, 'group-Back'); await click(pg, 'next-pick')
            ok(await on(pg, '/pick-exercises'), f'{size} Next went to {await path(pg)}')
            await pg.go_back(); await pg.wait_for_timeout(700)
            ok(await on(pg, '/'), f'{size} Back did not return Home: {await path(pg)}')
            ok(await checked(pg, 'Back') == 'true', f'{size} the pick was lost coming back')
            # 6 Change opens Workout settings
            await click(pg, 'goal-change')
            ok(await on(pg, '/workout-settings'), f'{size} Change went to {await path(pg)}')
            # 7 Start workout: shows with picks, starts straight away when nothing is missing
            await home(pg, '?picked=Chest:2,Back:1&selected=Chest')
            ok(await shown(pg, 'start-workout'), f'{size} no Start workout with picks')
            await click(pg, 'start-workout')
            ok(await on(pg, '/workout'), f'{size} Start workout went to {await path(pg)}')
            await pg.go_back(); await pg.wait_for_timeout(700)
            ok(await shown(pg, 'workout-in-progress'), f'{size} no in-progress card after starting')
            ok(not await shown(pg, 'start-workout', 300), f'{size} Start workout still showing during a workout')
            # 8 a selected group with nothing picked asks first
            await home(pg, '?picked=Chest:2&selected=Legs')
            await click(pg, 'start-workout')
            q = await text(pg, 'add-exercises-ask') or ''
            ok('Add exercises first?' in q and 'You selected Legs. Add exercises for it before you start?' in q, f'{size} question text {q!r}')
            ok(not await shown(pg, 'start-workout', 300), f'{size} Start workout showing under the question')
            await click(pg, 'ask-cancel')
            ok(not await shown(pg, 'add-exercises-ask', 300), f'{size} Cancel left the question')
            ok(await shown(pg, 'start-workout'), f'{size} Cancel did not bring Start workout back')
            ok(await path(pg) == '/' and not await shown(pg, 'workout-in-progress', 200), f'{size} Cancel started something')
            await click(pg, 'start-workout'); await click(pg, 'ask-add-exercises')
            ok(await on(pg, '/pick-exercises'), f'{size} Add exercises went to {await path(pg)}')
            ok(True, '')
            await home(pg, '?picked=Chest:2&selected=Legs')
            await click(pg, 'start-workout'); await click(pg, 'ask-start-now')
            ok(await on(pg, '/workout'), f'{size} Start now went to {await path(pg)}')
            await home(pg, '?picked=Chest:2&selected=Legs,Core')
            await click(pg, 'start-workout')
            q = await text(pg, 'add-exercises-ask') or ''
            ok('You selected Legs and Core. Add exercises for them before you start?' in q, f'{size} two groups question {q!r}')
            await home(pg, '?picked=Chest:2&selected=Chest,Legs')
            await click(pg, 'start-workout')
            q = await text(pg, 'add-exercises-ask') or ''
            ok('You selected Legs.' in q and 'Chest' not in q.split('Add exercises for')[0].replace('Add exercises first?', ''), f'{size} only the missing group named: {q!r}')
            # 8b the question follows the selection, and survives a resize
            await home(pg, '?picked=Chest:2&selected=Legs')
            await click(pg, 'start-workout'); ok(await shown(pg, 'add-exercises-ask'), f'{size} question did not open')
            await click(pg, 'group-Legs')
            ok(not await shown(pg, 'add-exercises-ask', 300), f'{size} question stayed after unselecting the missing group')
            ok(await shown(pg, 'start-workout'), f'{size} Start workout not back after unselecting')
            await click(pg, 'group-Legs'); await click(pg, 'start-workout')
            for (rw, rh) in ((1100, 800), (390, 844), (700, 900), (w, h)):
                await pg.set_viewport_size({'width': rw, 'height': rh}); await pg.wait_for_timeout(500)
                ok(await shown(pg, 'add-exercises-ask'), f'{size} question lost at {rw} wide')
            # 8b2 after the question closed, selecting a missing group again does not reopen it
            await home(pg, '?picked=Chest:2&selected=Legs,Glutes')
            await click(pg, 'start-workout'); await click(pg, 'group-Legs'); await click(pg, 'group-Glutes')
            await click(pg, 'group-Legs')
            ok(not await shown(pg, 'add-exercises-ask', 300), f'{size} question reopened without pressing Start')
            # 8c Cardio and Stretching only: no question, the plan starts, a line says why
            await home(pg, '?picked=Chest:2&selected=Cardio')
            await click(pg, 'start-workout')
            ok(await on(pg, '/workout'), f'{size} Cardio only start went to {await path(pg)}')
            await pg.go_back(); await pg.wait_for_timeout(700)
            ok(await text(pg, 'today-message') == 'Cardio and Stretching are coming soon.', f'{size} cardio line {await text(pg,"today-message")!r}')
            await home(pg, '?picked=Chest:2&selected=Legs,Cardio')
            await click(pg, 'start-workout')
            q = await text(pg, 'add-exercises-ask') or ''
            ok('You selected Legs. Add exercises for it' in q, f'{size} mixed question {q!r}')
            # 8d with picks the card says Your workout today and the count
            await home(pg, '?picked=Chest:2,Back:1')
            ok('Your workout today' in (await text(pg, 'today-card') or ''), f'{size} card heading with picks')
            ok(await text(pg, 'today-sub') == 'Chest and Back: 3 exercises', f'{size} card summary {await text(pg,"today-sub")!r}')
            # 8e a stopped message does not stay under the next workout card
            await home(pg, '?workout=1')
            await click(pg, 'stop-workout'); ok((await text(pg, 'today-message') or '').startswith('Workout stopped.'), f'{size} stop line')
            await click(pg, 'group-Chest')
            ok(not (await text(pg, 'today-message')), f'{size} stop line stayed after the next tap: {await text(pg,"today-message")!r}')
            # 9 workout in progress: Resume, Stop with its message, Next question
            await home(pg, '?workout=1')
            ok(await shown(pg, 'workout-in-progress'), f'{size} no in-progress card with ?workout=1')
            ok('Workout in progress' in (await text(pg, 'workout-in-progress') or ''), f'{size} in-progress words')
            await click(pg, 'resume-workout')
            ok(await on(pg, '/workout'), f'{size} Resume went to {await path(pg)}')
            await home(pg, '?workout=1')
            await click(pg, 'stop-workout')
            ok(not await shown(pg, 'workout-in-progress', 300), f'{size} Stop left the in-progress card')
            ok(await text(pg, 'today-message') == 'Workout stopped. No sets were checked off, so nothing was saved.', f'{size} stop message {await text(pg,"today-message")!r}')
            ok(await path(pg) == '/', f'{size} Stop moved to {await path(pg)}')
            await home(pg, '?workout=1&selected=Back')
            await click(pg, 'next-pick')
            ok(await shown(pg, 'resume-or-stop-ask'), f'{size} no resume or stop question')
            ok(await path(pg) == '/', f'{size} Next opened a screen during a workout')
            await click(pg, 'ask-resume-cancel')
            ok(not await shown(pg, 'resume-or-stop-ask', 300) and await shown(pg, 'next-pick'), f'{size} question Cancel')
            ok(await shown(pg, 'workout-in-progress'), f'{size} question Cancel stopped the workout')
            await click(pg, 'next-pick'); await click(pg, 'ask-resume')
            ok(await on(pg, '/workout'), f'{size} Resume my workout went to {await path(pg)}')
            await home(pg, '?workout=1&selected=Back')
            await click(pg, 'next-pick'); await click(pg, 'ask-stop')
            ok(await on(pg, '/pick-exercises'), f'{size} Stop it and pick went to {await path(pg)}')
            await pg.go_back(); await pg.wait_for_timeout(700)
            ok(not await shown(pg, 'workout-in-progress', 400), f'{size} workout still going after Stop it')
            ok(await checked(pg, 'Back') == 'true', f'{size} selection lost after Stop it')
            # 9b GYM-92.2: Stop workout saves the sets already checked off to Stats (and only those)
            await pg.goto(BASE + '/pick-exercises?selected=Chest&step=exercises&noAds=1&plan=pro', wait_until='networkidle'); await pg.wait_for_timeout(700)
            await click(pg, 'ex-pick-barbell-bench-press'); await click(pg, 'step-workout'); await click(pg, 'open-5')
            ok(await on(pg, '/workout'), f'{size} 9b did not reach the Workout screen: {await path(pg)}')
            await click(pg, 'workout-start')
            await click(pg, 'set-1'); await click(pg, 'set-done-1'); await click(pg, 'set-2'); await click(pg, 'set-done-2')
            await click(pg, 'main-home'); ok(await on(pg, '/'), f'{size} 9b Home button went to {await path(pg)}')
            ok(await shown(pg, 'workout-in-progress'), f'{size} 9b no in-progress card after checking sets')
            ok(await checked(pg, 'Chest') == 'true', f'{size} 9b Chest not selected during the workout')
            await click(pg, 'stop-workout')
            ok(await text(pg, 'today-message') == 'Workout stopped. 2 checked sets saved to Stats.', f'{size} 9b stop message {await text(pg,"today-message")!r}')
            ok(not await shown(pg, 'workout-in-progress', 300) and not await shown(pg, 'resume-bar', 300), f'{size} 9b workout still going after Stop')
            ok(await checked(pg, 'Chest') == 'true', f'{size} 9b Chest not kept selected after Stop')
            await click(pg, 'see-stats'); ok(await on(pg, '/stats'), f'{size} 9b See stats went to {await path(pg)}')
            row = await pg.get_attribute('[data-testid="stats-row-barbell-bench-press"]', 'aria-label') or ''
            ok(row.startswith('Barbell Bench Press. 2 sets.'), f'{size} 9b Stats row after Stop {row!r}')
            ok('Exercises today' in (await text(pg, 'stats-table') or ''), f'{size} 9b Stats is not showing today\'s stopped workout')
            # 11 search (slice 2): results as you type, groups first, then exercises
            await home(pg)
            box = '[data-testid="home-search"]'
            ok(await shown(pg, 'home-search'), f'{size} no search box')
            ok(await pg.get_attribute(box, 'aria-label') == 'Search muscle groups and exercises', f'{size} search label')
            ok(not await shown(pg, 'search-results', 300), f'{size} results shown before typing')
            await pg.fill(box, 'che'); await pg.wait_for_timeout(300)
            ok(await shown(pg, 'result-group-Chest'), f'{size} Chest not found for che')
            await pg.fill(box, 'curl'); await pg.wait_for_timeout(300)
            kinds = await pg.evaluate("()=>[...document.querySelectorAll('[data-testid^=\"result-\"]')].map(e=>e.dataset.testid.split('-')[1])")
            ok('exercise' in kinds, f'{size} no exercise for curl')
            ok(kinds == sorted(kinds, key=lambda k: 0 if k == 'group' else 1), f'{size} groups not first {kinds[:4]}')
            await pg.fill(box, 'zzqxj'); await pg.wait_for_timeout(300)
            ok(await text(pg, 'search-none') == 'Nothing found', f'{size} nothing-found {await text(pg,"search-none")!r}')
            await click(pg, 'search-clear')
            ok(not await shown(pg, 'search-results', 300), f'{size} Clear left results')
            for g in GROUPS:
                await pg.fill(box, g.lower()); await pg.wait_for_timeout(200)
                ok(await shown(pg, f'result-group-{g}', 800), f'{size} group {g} not findable')
            # a group result adds to the groups already picked and opens Pick exercises
            await home(pg, '?selected=Legs')
            await pg.fill(box, 'shoulders'); await click(pg, 'result-group-Shoulders')
            ok(await on(pg, '/pick-exercises'), f'{size} group result went to {await path(pg)}')
            await pg.go_back(); await pg.wait_for_timeout(700)
            ok(await checked(pg, 'Legs') == 'true' and await checked(pg, 'Shoulders') == 'true', f'{size} group result replaced picks')
            # today's picks and a workout in progress are kept
            await home(pg, '?workout=1&picked=Chest:2&selected=Chest')
            await pg.fill(box, 'back'); await click(pg, 'result-group-Back')
            await pg.go_back(); await pg.wait_for_timeout(700)
            ok(await shown(pg, 'workout-in-progress'), f'{size} search stopped the workout')
            ok(await checked(pg, 'Chest') == 'true' and await checked(pg, 'Back') == 'true', f'{size} workout selection lost')
            # an exercise result opens the Workout screen
            await home(pg)
            await pg.fill(box, 'curl')
            ex = await pg.query_selector('[data-testid^="result-exercise-"]')
            await ex.click(); await pg.wait_for_timeout(400)
            ok(await on(pg, '/workout'), f'{size} exercise result went to {await path(pg)}')
            # 12 Favorites and Recent workouts (slice 3A)
            await home(pg)
            ok(await shown(pg, 'favorites') and await shown(pg, 'recent-workouts'), f'{size} no Favorites or Recent workouts')
            ok('Yesterday: 4 sets of 8 at 70 kg' in (await text(pg, 'fav-row-barbell-bench-press') or ''), f'{size} fav line {await text(pg,"fav-row-barbell-bench-press")!r}')
            ok('Not done in 9 days' in (await text(pg, 'fav-row-pull-up') or ''), f'{size} fav old line {await text(pg,"fav-row-pull-up")!r}')
            ok('Not done yet' in (await text(pg, 'fav-row-dumbbell-lateral-raise') or ''), f'{size} fav never line')
            ok('Yesterday: 3 sets of 15, bodyweight' in (await text(pg, 'recent-row-push-up') or ''), f'{size} recent line {await text(pg,"recent-row-push-up")!r}')
            ok(await shown(pg, 'recent-row-barbell-full-squat'), f'{size} last recent row missing')
            await click(pg, 'fav-unstar-pull-up')
            ok(not await shown(pg, 'fav-row-pull-up', 300) and await path(pg) == '/', f'{size} unstar left the row or opened {await path(pg)}')
            ok(await shown(pg, 'recent-row-pull-up'), f'{size} unstar removed it from Recent')
            await click(pg, 'recent-star-pull-up')
            ok(await shown(pg, 'fav-row-pull-up') and await path(pg) == '/', f'{size} recent star did not add the favorite or opened {await path(pg)}')
            await click(pg, 'recent-row-push-up')
            ok(await on(pg, '/workout'), f'{size} recent row went to {await path(pg)}')
            await home(pg); await click(pg, 'fav-row-barbell-bench-press')
            ok(await on(pg, '/workout'), f'{size} favorite row went to {await path(pg)}')
            await home(pg); await click(pg, 'all-history')
            ok(await on(pg, '/stats'), f'{size} All history went to {await path(pg)}')
            await home(pg, '?history=0')
            # GYM-254: a brand new person gets one first workout card instead of empty boxes
            ok(await shown(pg, 'home-welcome') and await shown(pg, 'recent-empty'), f'{size} no first workout card for a new person')
            ok('Your first workout' in (await text(pg, 'home-welcome') or ''), f'{size} first workout card words {await text(pg,"home-welcome")!r}')
            ok(not await shown(pg, 'favorites', 300) and not await shown(pg, 'recent-workouts', 300), f'{size} new person sees empty Favorites or Recent workouts boxes')
            ok(await shown(pg, 'home-saved'), f'{size} new person with saved workouts does not see them')
            ok(await shown(pg, 'group-Chest'), f'{size} new person lost the tiles')
            await home(pg, '?history=0&saved=0')
            ok(await shown(pg, 'home-welcome') and not await shown(pg, 'home-saved', 300), f'{size} new person with nothing saved sees an empty Saved box')
            ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{size} sideways scroll for a new person')
            # GYM-254: Saved workouts on Home open the Saved workouts list on Pick exercises
            await home(pg)
            ok(await shown(pg, 'home-saved') and 'Push day' in (await text(pg, 'home-saved-saved-push-day') or ''), f'{size} no Push day on Home')
            ok('3 exercises: Back, Legs, Glutes' in (await text(pg, 'home-saved-saved-back-legs') or ''), f'{size} saved line {await text(pg,"home-saved-saved-back-legs")!r}')
            await click(pg, 'home-saved-saved-push-day')
            ok(await on(pg, '/pick-exercises') and await shown(pg, 'saved-workouts'), f'{size} saved row went to {await path(pg)} without the list')
            await home(pg); await click(pg, 'home-saved-all')
            ok(await on(pg, '/pick-exercises') and await shown(pg, 'saved-workouts'), f'{size} See all went to {await path(pg)}')
            await home(pg, '?saved=0')
            ok(await shown(pg, 'home-saved-empty') and not await shown(pg, 'home-saved-all', 200), f'{size} no empty Saved line')
            # GYM-280 order (Ryan, 2026-12-11) with GYM-254 inside it: calendar, tiles, the picked day, Today card,
            # then Favorites before Recent workouts, then the Last session glance. Orange only on what can be tapped.
            await home(pg, '?plan=pro')
            box_of = "(t)=>{const e=[...document.querySelectorAll('[data-testid=\"'+t+'\"]')].find(x=>x.offsetParent);if(!e)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.width]}"
            ws = await pg.evaluate(box_of, 'week-strip'); mg = await pg.evaluate(box_of, 'muscle-groups')
            dd = await pg.evaluate(box_of, 'day-detail'); tc = await pg.evaluate(box_of, 'today-card')
            fv = await pg.evaluate(box_of, 'favorites')
            rw_ = await pg.evaluate(box_of, 'recent-workouts'); ls_ = await pg.evaluate(box_of, 'last-session')
            ok(ws and mg and ws[1] < mg[1], f'{size} calendar not above the tiles {ws} {mg}')
            ok(mg and dd and mg[1] < dd[1], f'{size} picked day not under the tiles {mg} {dd}')
            if size == 'desktop':
                ok(tc and mg and tc[0] > mg[0] + mg[2] - 1, f'{size} Today card not beside the calendar and tiles {tc} {mg}')
            else:
                ok(tc and dd and tc[1] > dd[1], f'{size} Today card not under the picked day {tc} {dd}')
            ok(rw_ and dd and rw_[1] > dd[1], f'{size} Recent workouts not under the picked day {rw_} {dd}')
            if fv and rw_:
                ok(fv[1] < rw_[1] or (fv[0] < rw_[0] and abs(fv[1] - rw_[1]) < 40), f'{size} Favorites not before Recent workouts {fv} {rw_}')
            ok(ls_ and rw_ and ls_[1] >= rw_[1], f'{size} Last session not after the lists {ls_} {rw_}')
            bg = await pg.evaluate("()=>getComputedStyle(document.querySelector('[data-testid=\"goal-tag\"]').parentElement).backgroundColor")
            ok(bg in ('rgba(0, 0, 0, 0)', 'transparent'), f'{size} goal tag is coloured {bg}')
            cnt = await pg.evaluate("()=>getComputedStyle(document.querySelector('[data-testid=\"groups-count\"]')).color")
            ok(cnt == 'rgb(255, 255, 255)', f'{size} groups count colour {cnt}')
            ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{size} sideways scroll with lists')
            # 13 slice 3B: banner ad, Last session, Pro ends card, Unfinished workout card
            # Everyone reads as Pro for now (GYM-94, #936), so the Free checks ask for Free.
            await home(pg, '?plan=free')
            ok(await shown(pg, 'banner-ad') and 'Ad' in (await text(pg, 'banner-ad') or ''), f'{size} no banner ad on Free')
            await click(pg, 'remove-ads')
            ok(await on(pg, '/go-pro'), f'{size} Remove ads went to {await path(pg)}')
            await home(pg, '?plan=pro')
            ok(not await shown(pg, 'banner-ad', 300), f'{size} banner ad shown to Pro')
            await home(pg, '?noAds=1')
            ok(not await shown(pg, 'banner-ad', 300), f'{size} banner ad on the first day')
            await home(pg, '?plan=free')
            ok(await shown(pg, 'last-session-locked') and not await shown(pg, 'last-session-numbers', 200) and not await shown(pg, 'see-stats', 200), f'{size} Free Last session not locked')
            ok(not any(ch.isdigit() for ch in (await text(pg, 'last-session-locked') or '')), f'{size} locked card shows numbers')
            await click(pg, 'last-session-go-pro')
            ok(await on(pg, '/go-pro'), f'{size} locked Go Pro went to {await path(pg)}')
            await home(pg, '?plan=pro')
            ok(await text(pg, 'last-session-numbers') == '7 sets, 2,240 kg moved', f'{size} last session numbers {await text(pg,"last-session-numbers")!r}')
            ok(await text(pg, 'last-session-change') == '+590 kg from last time', f'{size} last session change {await text(pg,"last-session-change")!r}')
            await click(pg, 'see-stats')
            ok(await on(pg, '/stats'), f'{size} See stats went to {await path(pg)}')
            await home(pg, '?history=0')
            ok(not await shown(pg, 'last-session-locked', 300) and not await shown(pg, 'last-session', 300), f'{size} new person sees Last session')
            await home(pg)
            ok(not await shown(pg, 'pro-ends-card', 300), f'{size} Pro ends card without a cancelled Pro')
            await home(pg, '?plan=pro')
            ok(not await shown(pg, 'pro-ends-card', 300), f'{size} Pro ends card on a normal Pro')
            await home(pg, '?proEnds=9')
            d = datetime.date.today() + datetime.timedelta(days=9)
            want = f'Pro ends on {d.day} {d.strftime("%B")}. 9 days left.'
            ok(await text(pg, 'pro-ends-text') == want, f'{size} Pro ends text {await text(pg,"pro-ends-text")!r} want {want!r}')
            await click(pg, 'keep-pro')
            ok(await path(pg) == '/' and await shown(pg, 'keep-pro-note'), f'{size} Keep Pro went to {await path(pg)}')
            await home(pg, '?proEnds=1')
            ok('1 day left' in (await text(pg, 'pro-ends-text') or ''), f'{size} one day wording {await text(pg,"pro-ends-text")!r}')
            ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{size} sideways scroll with cards')
            await home(pg, '?unfinished=1')
            ok(await shown(pg, 'unfinished-card') and not await shown(pg, 'start-workout', 200), f'{size} no Unfinished workout card')
            ok(await shown(pg, 'goal-tag'), f'{size} Unfinished card lost the goal tag')
            await click(pg, 'unfinished-finish')
            ok(not await shown(pg, 'unfinished-card', 300) and 'Build' in (await text(pg, 'today-card') or ''), f'{size} Finish it now did not bring back Build today')
            await home(pg, '?unfinished=1')
            await click(pg, 'unfinished-resume')
            ok(await on(pg, '/workout'), f'{size} Unfinished Resume went to {await path(pg)}')
            await home(pg, '?unfinished=1&workout=1')
            ok(await shown(pg, 'workout-in-progress') and not await shown(pg, 'unfinished-card', 200), f'{size} both cards at once')
            # 14 small fixes: Escape, leaving Home clears the box, title never wraps, results fit a short window
            await home(pg)
            await pg.fill(box, 'che'); await pg.focus(box); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
            ok(not await shown(pg, 'search-results', 300) and await pg.input_value(box) == '', f'{size} Escape did not empty the box')
            await pg.fill(box, 'che'); await click(pg, 'search-clear')
            ok(await pg.evaluate("document.activeElement&&document.activeElement.dataset.testid")=='home-search', f'{size} focus not back in the box after Clear')
            await pg.fill(box, 'che')
            await pg.goto(BASE + '/', wait_until='networkidle')
            await shown(pg, 'screen-3')
            await pg.fill(box, 'che')
            await click(pg, 'result-group-Chest'); await on(pg, '/pick-exercises')
            await pg.go_back(); await pg.wait_for_timeout(600)
            ok(await pg.input_value(box) == '', f'{size} box not empty after coming back')
            # 15 My gym (GYM-910, validation F2): with Dumbbells turned off (kit 1) the Home search lists no exercise that
            # needs them, the same as the exercise lists; the words typed are the ones the validator used.
            for word in ('dumbbell fly', 'dumbbell', 'curl', 'fly'):
                await home(pg, '?noKit=1'); await pg.fill(box, word); await pg.wait_for_timeout(400)
                listed = await pg.evaluate("()=>[...document.querySelectorAll('[data-testid^=\"result-exercise-\"]')].map(e=>e.dataset.testid.slice(16))")
                bad = [i for i in listed if hidden_by_kit(i, {1})]
                ok(not bad, f'{size} 15 Home search "{word}" with Dumbbells off still lists {bad[:4]}')
                ok(not any('dumbbell' in i for i in listed), f'{size} 15 Home search "{word}" with Dumbbells off lists a dumbbell exercise {listed[:4]}')
                if word in ('curl', 'fly'):
                    ok(len(listed) > 0, f'{size} 15 Home search "{word}" with Dumbbells off lists nothing')
            await home(pg, '?noKit=1'); await pg.fill(box, 'dumbbell fly'); await pg.wait_for_timeout(400)
            ok(await shown(pg, 'search-none', 300) or not any('dumbbell' in i for i in await pg.evaluate("()=>[...document.querySelectorAll('[data-testid^=\"result-exercise-\"]')].map(e=>e.dataset.testid)")), f'{size} 15 "dumbbell fly" with Dumbbells off')
            # with nothing turned off the same words do list dumbbell exercises (so the check above can fail)
            await home(pg); await pg.fill(box, 'dumbbell fly'); await pg.wait_for_timeout(400)
            listed = await pg.evaluate("()=>[...document.querySelectorAll('[data-testid^=\"result-exercise-\"]')].map(e=>e.dataset.testid.slice(16))")
            ok(any('dumbbell' in i for i in listed), f'{size} 15 Home search "dumbbell fly" lists no dumbbell exercise with My gym untouched {listed[:4]}')
            # 10 tapping Home in the frame keeps the screen healthy
            ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{size} sideways scroll at the end')
        # every width: names never break, nothing cut off
        for rw in (600, 640, 700, 740, 768, 820, 900, 1000, 1024, 1040, 1100, 1280, 1440):
            await pg.set_viewport_size({'width': rw, 'height': 800}); await home(pg, '?selected=Stretching')
            m = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid^="group-"]')].map(e=>{const r=e.getBoundingClientRect();const t=e.querySelector('div,span')||e;const lh=[...e.querySelectorAll('*')].filter(x=>x.children.length==0&&x.textContent.trim().length>2).map(x=>x.getBoundingClientRect().height);return [Math.round(r.width),Math.max(0,...lh)]})""")
            ok(all(x[0] >= 100 for x in m), f'{size} at {rw} a tile is only {min(x[0] for x in m)} wide')
            ok(all(x[1] < 34 for x in m), f'{size} at {rw} a tile name wraps (height {max(x[1] for x in m)})')
            ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{size} at {rw} sideways scroll')
        if size in ('tablet', 'desktop'):
            for rw in (600, 605, 609, 700):
                await pg.set_viewport_size({'width': rw, 'height': 800}); await home(pg)
                t = await pg.evaluate("()=>{const e=document.querySelector('[role=heading]');return e?e.getBoundingClientRect().height:0}")
                ok(t < 40, f'{size} at {rw} the Home title wraps (height {t})')
            await pg.set_viewport_size({'width': w, 'height': 500}); await home(pg)
            await pg.fill('[data-testid="home-search"]', 'curl'); await pg.wait_for_timeout(400)
            bottom = await pg.evaluate("()=>{const e=document.querySelector('[data-testid=\"search-results\"]');const r=e.getBoundingClientRect();return [r.bottom,innerHeight]}")
            ok(bottom[0] <= bottom[1], f'{size} results run past a short window {bottom}')
        ok(not errs, f'{size} errors: {errs[:3]}')
        await b.close()
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))

asyncio.run(run(sys.argv[1], int(sys.argv[2])))
