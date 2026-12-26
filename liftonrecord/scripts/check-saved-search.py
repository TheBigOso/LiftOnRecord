"""Checks the Saved workouts list on Pick exercises (screen 4) and the Search all exercises sheet (screen 4a)
in a real browser (GYM-249 detail screen: a row opens it and Start loads; GYM-70, GYM-81.4, GYM-125, GYM-126, GYM-127, GYM-128, GYM-129, GYM-130, GYM-131, GYM-177).

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8103
Then run, once per size, with how many times to repeat:
    GYM_BASE=http://localhost:8103 python3 scripts/check-saved-search.py phone 1
Prints the number of checks and every failure.
"""
import os
import asyncio, sys, json
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8103')
SIZES = {'phone': (390, 844), 'tablet': (1024, 768), 'desktop': (1440, 900), 'tablet820': (820, 1180)}
# tablet820: the away-brief tablet size (820x1180); 'tablet' keeps the script's own 1024x768.
ALL = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core', 'Cardio', 'Stretching']
fails = []; checks = 0

def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)

S4 = '[data-testid="screen-4"]'
SA = '[data-testid="screen-4a"]'
SD = '[data-testid="screen-4b"]'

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
async def gone(pg, scope, tid, wait=1500):
    waited = 0
    while True:
        if not await el(pg, scope, tid): return True
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120
async def tap(pg, scope, tid):
    if not await shown(pg, scope, tid): return False
    e = await el(pg, scope, tid)
    await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(250); return True
async def text(pg, scope, tid):
    e = await el(pg, scope, tid)
    return (await e.inner_text()).strip() if e else None
async def attr(pg, scope, tid, a):
    e = await el(pg, scope, tid)
    return await e.get_attribute(a) if e else None
async def rect(pg, scope, tid):
    e = await el(pg, scope, tid)
    return await e.bounding_box() if e else None

async def step(pg):
    return await pg.evaluate("""()=>['muscle-groups','pick-exercises-step'].find(t=>document.querySelector(`[data-testid="screen-4"] [data-testid="${t}"]`))||null""")
async def saved_rows(pg):
    return await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="saved-row-"]')].map(e=>({id:e.dataset.testid.slice(10),text:e.innerText}))""")
async def picked_count(pg):
    # Next needs a muscle group when nothing is picked; there is no step line to go round it (GYM-341).
    if (await text(pg, S4, 'groups-count') or '').startswith('0 '): await tap(pg, S4, 'group-Chest')
    await tap(pg, S4, 'next-pick')
    return await text(pg, S4, 'picked-count')
async def sheet_rows(pg, part=None):
    sel = f'{SA} [data-testid="{part}"] [data-testid^="sa-pick-"]' if part else f'{SA} [data-testid^="sa-pick-"]'
    return await pg.evaluate("""(s)=>[...document.querySelectorAll(s)].map(e=>({id:e.dataset.testid.slice(8),label:e.getAttribute('aria-label'),checked:e.getAttribute('aria-checked')}))""", sel)
async def group_of(label):
    # "Pick Name. Group, Equipment"
    return label.rsplit('. ', 1)[1].split(',')[0]
async def open_groups(pg):
    if await attr(pg, SA, 'sa-groups', 'aria-expanded') != 'true': await tap(pg, SA, 'sa-groups')
async def checked_groups(pg):
    return await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-4a"] [data-testid^="sa-group-"][role=checkbox]')].map(e=>[e.dataset.testid.slice(9),e.getAttribute('aria-checked')==='true'])""")
async def type_search(pg, value):
    e = await el(pg, SA, 'sa-search')
    await e.fill(value); await pg.wait_for_timeout(350)

async def start_saved(pg, wid):
    # GYM-249: the row opens the detail screen; Start there loads it as the row tap used to.
    await tap(pg, S4, f'saved-load-{wid}')
    if not await shown(pg, SD, 'saved-start'): return False
    await tap(pg, SD, 'saved-start'); return True

async def loaded(pg):
    """A loaded plan opens the Workout page, not started (GYM-327). Then back to Pick exercises through its main button."""
    if not await on(pg, '/workout') or not await shown(pg, '[data-testid="screen-5"]', 'workout-start'): return False
    await tap(pg, '', 'main-workout'); await on(pg, '/pick-exercises'); return True

async def saved_checks(pg, size):
    # 1 the list sits above the muscle group tiles, with two stand-in workouts and no coach row
    await go(pg, '/pick-exercises')
    ok(await shown(pg, S4, 'saved-workouts'), f'{size} no Saved workouts list')
    a, b = await rect(pg, S4, 'saved-workouts'), await rect(pg, S4, 'muscle-groups')
    ok(a and b and a['y'] + a['height'] <= b['y'] + 1, f'{size} saved list not above the tiles {a} {b}')
    rows = await saved_rows(pg)
    ok([r['id'] for r in rows] == ['saved-push-day', 'saved-back-legs'], f'{size} saved rows {rows}')
    ok(rows and 'Push day' in rows[0]['text'] and '4 exercises' in rows[0]['text'], f'{size} named row text {rows[:1]}')
    ok(len(rows) > 1 and 'Back, Legs, Glutes, 3 Dec' in rows[1]['text'], f'{size} unnamed row shows groups and date {rows[1:]}')
    ok(not await el(pg, S4, 'saved-empty'), f'{size} empty line shows with workouts saved')
    for tid in ('saved-load-saved-push-day', 'saved-remove-saved-push-day'):
        r = await rect(pg, S4, tid); ok(r and r['height'] >= 44 and r['width'] >= 44, f'{size} {tid} too small {r}')
    lbl = await attr(pg, S4, 'saved-remove-saved-push-day', 'aria-label'); ok(lbl == 'Remove Push day', f'{size} remove label {lbl}')
    # 2 nothing saved: the heading stays with a short line
    await go(pg, '/pick-exercises', '?saved=0')
    ok(await shown(pg, S4, 'saved-workouts') and 'Save as a workout' in (await text(pg, S4, 'saved-empty') or ''), f'{size} empty line missing')
    # 3 the AI coach row comes first
    await go(pg, '/pick-exercises', '?coach=1')
    rows = await saved_rows(pg)
    ok(rows and rows[0]['id'] == 'coach' and 'From your AI coach' in rows[0]['text'] and len(rows) == 3, f'{size} coach row {rows}')
    await start_saved(pg, 'coach')
    ok(await loaded(pg), f'{size} coach load did not open the Workout page: {await path(pg)}')
    ok(await picked_count(pg) == '3 exercises picked', f'{size} coach load count {await text(pg, S4, "picked-count")}')
    # remove the coach row, asking first
    await go(pg, '/pick-exercises', '?coach=1')
    await tap(pg, S4, 'saved-remove-coach'); ok(await shown(pg, S4, 'saved-ask-remove'), f'{size} coach remove did not ask')
    await tap(pg, S4, 'saved-remove-confirm'); ok(await gone(pg, S4, 'saved-row-coach'), f'{size} coach row not removed')
    # 4 load with nothing picked: at once, the Workout page opens, picks and groups replaced
    await go(pg, '/pick-exercises')
    await start_saved(pg, 'saved-push-day')
    ok(not await el(pg, SD, 'saved-ask-replace'), f'{size} asked with nothing picked')
    ok(await loaded(pg), f'{size} load did not open the Workout page: {await path(pg)}')
    ok(await picked_count(pg) == '4 exercises picked', f'{size} load count {await text(pg, S4, "picked-count")}')
    ok(await text(pg, S4, 'today-bar-line') == 'Chest, Shoulders and Arms', f'{size} load groups {await text(pg, S4, "today-bar-line")}')
    # 5 with picks: asks first, Cancel changes nothing, Replace replaces
    await tap(pg, S4, 'today-bar-back')
    await start_saved(pg, 'saved-back-legs')
    ok(await shown(pg, SD, 'saved-ask-replace'), f'{size} no replace question')
    ok('4 exercises' in (await text(pg, SD, 'saved-ask-replace') or ''), f'{size} question does not say how many: {await text(pg, SD, "saved-ask-replace")}')
    ok(await path(pg) == '/saved-workout', f'{size} question left the detail screen')
    await tap(pg, SD, 'saved-replace-cancel')
    ok(await gone(pg, SD, 'saved-ask-replace'), f'{size} cancel did not close the question')
    await tap(pg, '', 'back-button'); await on(pg, '/pick-exercises')
    ok(await picked_count(pg) == '4 exercises picked', f'{size} cancel changed picks {await text(pg, S4, "picked-count")}')
    await tap(pg, S4, 'today-bar-back'); await start_saved(pg, 'saved-back-legs'); await tap(pg, SD, 'saved-replace')
    ok(await loaded(pg), f'{size} replace did not open the Workout page: {await path(pg)}')
    ok(await picked_count(pg) == '3 exercises picked', f'{size} replace count {await text(pg, S4, "picked-count")}')
    ok(await text(pg, S4, 'today-bar-line') == 'Back, Legs and Glutes', f'{size} replace groups {await text(pg, S4, "today-bar-line")}')
    # 6 blocked while a workout is in progress
    await go(pg, '/pick-exercises', '?workout=1')
    await start_saved(pg, 'saved-push-day')
    ok(await text(pg, SD, 'saved-message') == 'Finish or stop your workout first.', f'{size} not blocked: {await text(pg, SD, "saved-message")}')
    ok(await path(pg) == '/saved-workout', f'{size} blocked Start left the detail screen')
    # 7 remove asks first; Cancel keeps it; Remove takes it off and never loads
    await go(pg, '/pick-exercises')
    await tap(pg, S4, 'saved-remove-saved-push-day')
    ok('Push day' in (await text(pg, S4, 'saved-ask-remove') or ''), f'{size} remove question does not name it')
    await tap(pg, S4, 'saved-remove-cancel')
    ok(await gone(pg, S4, 'saved-ask-remove') and len(await saved_rows(pg)) == 2, f'{size} remove cancel changed the list')
    await tap(pg, S4, 'saved-remove-saved-push-day'); await tap(pg, S4, 'saved-remove-confirm')
    ok([r['id'] for r in await saved_rows(pg)] == ['saved-back-legs'], f'{size} remove left {await saved_rows(pg)}')
    ok(await step(pg) == 'muscle-groups', f'{size} remove loaded the workout')
    await tap(pg, S4, 'saved-remove-saved-back-legs'); await tap(pg, S4, 'saved-remove-confirm')
    ok(await shown(pg, S4, 'saved-empty'), f'{size} empty line did not come back')
    ok(await picked_count(pg) == '0 exercises picked', f'{size} remove changed picks')
    # 8 keyboard: Enter loads
    await go(pg, '/pick-exercises')
    await (await el(pg, S4, 'saved-load-saved-push-day')).focus(); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)
    ok(await on(pg, '/saved-workout'), f'{size} Enter did not open the detail screen')
    await shown(pg, SD, 'saved-start'); await (await el(pg, SD, 'saved-start')).focus(); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)
    ok(await loaded(pg), f'{size} Enter on Start did not load')

async def sheet_checks(pg, size):
    # 9 opens from the exercise step, frame covered
    await go(pg, '/pick-exercises', '?selected=Chest,Back&step=exercises&noAds=1')
    await tap(pg, S4, 'filters-toggle'); await tap(pg, S4, 'search-all')
    ok(await on(pg, '/search-exercises') and await shown(pg, '', 'screen-4a'), f'{size} sheet did not open: {await path(pg)}')
    if size == 'phone':
        ok(not await el(pg, '', 'bottom-bar'), f'{size} bottom bar shows over the sheet')
    else:
        ok(await shown(pg, '', 'frame-covered'), f'{size} frame not covered')
    ok(await text(pg, SA, 'sa-label') == 'Search all 2,871 exercises', f'{size} label {await text(pg, SA, "sa-label")}')
    ok(await text(pg, SA, 'sa-groups-text') == 'Chest, Back', f'{size} drop-down text {await text(pg, SA, "sa-groups-text")}')
    # 10 drop-down: All, today's groups first and tagged, others unchecked
    await open_groups(pg)
    cg = await checked_groups(pg)
    ok([g for g, _ in cg] == ['all', 'Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core', 'Cardio', 'Stretching'], f'{size} group order {cg}')
    ok(dict(cg) == {'all': False, 'Chest': True, 'Back': True, **{g: False for g in ALL[2:]}}, f'{size} starting checks {cg}')
    tag = await attr(pg, SA, 'sa-group-Chest', 'aria-label'); ok(tag == 'Chest, Picked for today', f'{size} today tag {tag}')
    # 11 the three parts
    star, rec, rest = await sheet_rows(pg, 'sa-starred'), await sheet_rows(pg, 'sa-recent'), await sheet_rows(pg, 'sa-all')
    ok([r['id'] for r in star] == ['barbell-bench-press', 'pull-up'], f'{size} starred {star}')
    ok([r['id'] for r in rec] == ['push-up', 'dumbbell-bench-press'], f'{size} recent {rec}')
    groups = {await group_of(r['label']) for r in star + rec + rest}
    ok(groups <= {'Chest', 'Back'}, f'{size} other groups listed {groups}')
    names = [r['label'][5:].rsplit('. ', 1)[0] for r in rest]
    ok(names and names[0].lower() <= names[-1].lower(), f'{size} A to Z not in order {names[:1]} {names[-1:]}')
    ok(len(rest) == 50 and not {r['id'] for r in rest} & {r['id'] for r in star + rec}, f'{size} A to Z page {len(rest)}')
    head = await pg.evaluate("""()=>{const e=document.querySelector('[data-testid="screen-4a"] [data-testid="sa-all"] [role=heading]');return e?e.innerText:null}""")
    ok(head == 'All 2,871 exercises, A to Z', f'{size} A to Z heading {head}')
    await tap(pg, SA, 'sa-show-more'); ok(len(await sheet_rows(pg, 'sa-all')) == 100, f'{size} show more')
    # 12 All checks every group; unchecking it empties the list; checking each group checks All again
    await open_groups(pg); await tap(pg, SA, 'sa-group-all')
    ok(all(v for _, v in await checked_groups(pg)) and await text(pg, SA, 'sa-groups-text') == 'All muscle groups', f'{size} All did not check every group')
    rec = [r['id'] for r in await sheet_rows(pg, 'sa-recent')]
    ok(rec == ['push-up', 'barbell-deadlift', 'dumbbell-bench-press', 'barbell-full-squat'], f'{size} recent with all groups {rec}')
    await tap(pg, SA, 'sa-group-all')
    ok(not any(v for _, v in await checked_groups(pg)) and await shown(pg, SA, 'sa-empty'), f'{size} unchecking All did not empty')
    ok(await text(pg, SA, 'sa-groups-text') == 'No muscle group checked', f'{size} empty drop-down text')
    await tap(pg, SA, 'sa-group-Legs')
    groups = {await group_of(r['label']) for r in await sheet_rows(pg)}
    ok(groups == {'Legs'}, f'{size} Legs only shows {groups}')
    for g in ALL:
        if g != 'Legs': await tap(pg, SA, f'sa-group-{g}')
    ok(dict(await checked_groups(pg)).get('all') is True, f'{size} All did not check itself')
    await tap(pg, SA, 'sa-group-Chest')
    cg = dict(await checked_groups(pg))
    ok(cg['all'] is False and cg['Chest'] is False, f'{size} unchecking one did not uncheck All')
    ok('Chest' not in {await group_of(r['label']) for r in await sheet_rows(pg)}, f'{size} Chest still listed')
    # Space ticks a checkbox
    await (await el(pg, SA, 'sa-group-Chest')).focus(); await pg.keyboard.press(' '); await pg.wait_for_timeout(250)
    ok(dict(await checked_groups(pg))['Chest'] is True, f'{size} Space did not tick')
    await tap(pg, SA, 'sa-groups'); ok(not await el(pg, SA, 'sa-groups-options'), f'{size} drop-down did not close')
    # 13 search narrows, muscle words match, nothing matches, clear brings it back
    await type_search(pg, 'bench press')
    rows = await sheet_rows(pg)
    ok(rows and all('bench' in r['label'].lower() or 'press' in r['label'].lower() for r in rows), f'{size} search bench press rows {rows[:3]}')
    ok(await text(pg, SA, 'sa-label') == 'Search all 2,871 exercises', f'{size} label changed while searching')
    await type_search(pg, 'pecs')
    groups = {await group_of(r['label']) for r in await sheet_rows(pg)}
    ok('Chest' in groups, f'{size} pecs found {groups}')
    await type_search(pg, 'zzzzqx'); ok(await shown(pg, SA, 'sa-empty'), f'{size} no nothing-matches message')
    ok((await text(pg, SA, 'sa-empty')) == 'No exercise matches. Try another word or muscle group.', f'{size} empty text')
    await tap(pg, SA, 'sa-search-clear'); ok(await gone(pg, SA, 'sa-empty') and len(await sheet_rows(pg)) > 50, f'{size} clear did not bring the list back')
    # 14 tap adds and removes, count moves by one, mark shows
    first = (await sheet_rows(pg, 'sa-all'))[0]['id']
    second = (await sheet_rows(pg, 'sa-all'))[1]['id']
    ok((await text(pg, SA, 'sa-count')).startswith('0 picked for today.'), f'{size} start count {await text(pg, SA, "sa-count")}')
    await tap(pg, SA, f'sa-pick-{first}')
    ok(await attr(pg, SA, f'sa-pick-{first}', 'aria-checked') == 'true' and await shown(pg, SA, f'sa-picked-{first}'), f'{size} pick not marked')
    ok((await text(pg, SA, 'sa-count')) == '1 picked for today. Tap an exercise to add or remove it.', f'{size} count after pick {await text(pg, SA, "sa-count")}')
    await tap(pg, SA, f'sa-pick-{first}')
    ok(await attr(pg, SA, f'sa-pick-{first}', 'aria-checked') == 'false' and (await text(pg, SA, 'sa-count')).startswith('0 '), f'{size} unpick')
    await (await el(pg, SA, f'sa-pick-{first}')).focus(); await pg.keyboard.press(' '); await pg.wait_for_timeout(250)
    ok((await text(pg, SA, 'sa-count')).startswith('1 '), f'{size} Space did not pick')
    await tap(pg, SA, f'sa-pick-{second}')
    ok((await text(pg, SA, 'sa-count')).startswith('2 '), f'{size} second pick')
    # 15 star moves a row to Starred and never picks; the star never covers the name
    third = (await sheet_rows(pg, 'sa-all'))[2]['id']
    n = await pg.evaluate("""(id)=>{const r=document.querySelector('[data-testid="screen-4a"] [data-testid="sa-pick-'+id+'"] [dir]');const s=document.querySelector('[data-testid="screen-4a"] [data-testid="sa-star-'+id+'"]');if(!r||!s)return null;return [r.getBoundingClientRect().right,s.getBoundingClientRect().left,s.getBoundingClientRect().width,s.getBoundingClientRect().height]}""", third)
    ok(n and n[0] <= n[1] + 0.5 and n[2] >= 44 and n[3] >= 44, f'{size} star covers name or is small {n}')
    await tap(pg, SA, f'sa-star-{third}')
    ok(third in [r['id'] for r in await sheet_rows(pg, 'sa-starred')] and await attr(pg, SA, f'sa-pick-{third}', 'aria-checked') == 'false', f'{size} star did not move it or picked it')
    await tap(pg, SA, f'sa-star-{third}')
    ok(third not in [r['id'] for r in await sheet_rows(pg, 'sa-starred')], f'{size} unstar did not move it back')
    for tid in ('sheet-close', 'sa-done', 'sa-groups', 'sa-search'):
        r = await rect(pg, SA, tid); ok(r and r['height'] >= 44, f'{size} {tid} too small {r}')
    ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{size} sideways scroll in the sheet')
    # 16 Done goes back with the picks on the exercise step
    await tap(pg, SA, 'sa-done')
    ok(await on(pg, '/pick-exercises'), f'{size} Done went to {await path(pg)}')
    ok(await step(pg) == 'pick-exercises-step', f'{size} Done landed on {await step(pg)}')
    ok(await text(pg, S4, 'picked-count') == '2 exercises picked', f'{size} picks after Done {await text(pg, S4, "picked-count")}')
    # 17 Close keeps picks too, and reopening shows them picked
    await tap(pg, S4, 'filters-toggle'); await tap(pg, S4, 'search-all'); await on(pg, '/search-exercises'); await shown(pg, '', 'screen-4a'); await pg.wait_for_timeout(600)
    ok((await text(pg, SA, 'sa-count') or '').startswith('2 '), f'{size} reopened count {await text(pg, SA, "sa-count")}')
    # the two picks were made with every group checked; check them all again to see the same rows
    await open_groups(pg); await tap(pg, SA, 'sa-group-all'); await tap(pg, SA, 'sa-groups')
    marked = [r['id'] for r in await sheet_rows(pg) if r['checked'] == 'true']
    ok(len(marked) == 2, f'{size} reopened sheet shows {marked} picked, wanted 2 ({first}, {second})')
    ok(marked and await tap(pg, SA, f'sa-pick-{marked[-1]}') and (await text(pg, SA, 'sa-count')).startswith('1 '), f'{size} unpick after reopen {await text(pg, SA, "sa-count")}')
    await tap(pg, SA, 'sheet-close')
    ok(await on(pg, '/pick-exercises') and await text(pg, S4, 'picked-count') == '1 exercise picked', f'{size} Close {await text(pg, S4, "picked-count")}')
    # 17b Cardio and Stretching say they are coming soon (Ryan, 2026-12-07)
    await go(pg, '/search-exercises', '?selected=Cardio')
    ok(await text(pg, SA, 'sa-coming-soon') == 'Cardio is coming soon.' and not await el(pg, SA, 'sa-empty') and not await sheet_rows(pg), f'{size} Cardio only: {await text(pg, SA, "sa-coming-soon")}')
    await go(pg, '/search-exercises', '?selected=Stretching,Chest')
    ok(await text(pg, SA, 'sa-coming-soon') == 'Stretching is coming soon.' and len(await sheet_rows(pg)) > 0, f'{size} Stretching and Chest: {await text(pg, SA, "sa-coming-soon")}')
    await open_groups(pg); await tap(pg, SA, 'sa-group-Cardio')
    ok(await text(pg, SA, 'sa-coming-soon') == 'Cardio and Stretching are coming soon.', f'{size} both: {await text(pg, SA, "sa-coming-soon")}')
    await tap(pg, SA, 'sa-group-Cardio'); await tap(pg, SA, 'sa-group-Stretching')
    ok(not await el(pg, SA, 'sa-coming-soon'), f'{size} coming soon stays after unchecking')
    # 19 Escape closes the sheet like Close, picks kept
    await go(pg, '/pick-exercises', '?selected=Chest&step=exercises&noAds=1')
    await tap(pg, S4, 'filters-toggle'); await tap(pg, S4, 'search-all'); await on(pg, '/search-exercises'); await shown(pg, '', 'screen-4a'); await pg.wait_for_timeout(500)
    await tap(pg, SA, 'sa-pick-push-up'); await pg.keyboard.press('Escape')
    ok(await on(pg, '/pick-exercises') and await text(pg, S4, 'picked-count') == '1 exercise picked', f'{size} Escape: {await path(pg)} {await text(pg, S4, "picked-count")}')
    # 18 straight to the address with no groups: the whole library is checked
    await go(pg, '/search-exercises')
    ok(await text(pg, SA, 'sa-groups-text') == 'All muscle groups', f'{size} no groups start {await text(pg, SA, "sa-groups-text")}')
    await tap(pg, SA, 'sheet-close'); ok(await on(pg, '/pick-exercises'), f'{size} close from the address went to {await path(pg)}')

async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
        for rep in range(reps):
            await saved_checks(pg, size)
            await sheet_checks(pg, size)
        # 20 at 320x640 the Replace question scrolls into view and the Next bar steps aside
        await pg.set_viewport_size({'width': 320, 'height': 640})
        await go(pg, '/pick-exercises', '?selected=Chest&step=exercises&noAds=1')
        await tap(pg, S4, 'ex-pick-barbell-bench-press'); await tap(pg, S4, 'today-bar-back')
        ok(await shown(pg, S4, 'next-bar'), f'{size} 320 no Next bar before the question')
        # GYM-249: the Replace question is on the detail screen now; it still scrolls fully into view
        await start_saved(pg, 'saved-back-legs'); await pg.wait_for_timeout(700)
        r = await rect(pg, SD, 'saved-ask-replace')
        ok(r and r['y'] >= 0 and r['y'] + r['height'] <= 640, f'{size} 320 question not fully in view {r}')
        await tap(pg, SD, 'saved-replace-cancel'); await tap(pg, '', 'back-button'); await on(pg, '/pick-exercises')
        ok(await shown(pg, S4, 'next-bar'), f'{size} 320 Next bar did not come back')
        await tap(pg, S4, 'saved-remove-saved-push-day'); await pg.wait_for_timeout(700)
        r = await rect(pg, S4, 'saved-ask-remove')
        ok(r and r['y'] >= 0 and r['y'] + r['height'] <= 640 and await gone(pg, S4, 'next-bar'), f'{size} 320 remove question {r}')
        await pg.set_viewport_size({'width': w, 'height': h})
        for rw in (320, 360, 480, 600, 768, 1024, 1280, 1440):
            await pg.set_viewport_size({'width': rw, 'height': 800})
            await go(pg, '/pick-exercises', '?coach=1')
            ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{size} at {rw} sideways scroll on Pick exercises')
            await go(pg, '/search-exercises', '?selected=Chest')
            ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{size} at {rw} sideways scroll on the sheet')
            r = await rect(pg, SA, 'sa-done')
            ok(r and r['y'] + r['height'] <= 800 + 1, f'{size} at {rw} Done is off screen {r}')
        ok(not errs, f'{size} errors: {errs[:3]}')
        await b.close()
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))

asyncio.run(run(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1))
