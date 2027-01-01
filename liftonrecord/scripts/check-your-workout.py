"""Checks Your workout, step 3 of Pick exercises, and the Standard sets and reps panel (GYM-90, GYM-89, GYM-137, GYM-138, GYM-192)
in a real browser.

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8102
Then run, once per size, with how many times to repeat:
    GYM_BASE=http://localhost:8102 python3 scripts/check-your-workout.py phone 1
Prints the number of checks and every failure.
"""
import re
import os
import asyncio, sys, json
from playwright.async_api import async_playwright

from keep_typed import keep_typed
from last_exercise import workout_going

BASE = os.environ.get('GYM_BASE', 'http://localhost:8102')
SIZES = {'phone': (390, 844), 'narrow': (320, 640), 'tablet': (1024, 768), 'desktop': (1440, 900)}
HISTORY = {'barbell-bench-press', 'push-up', 'barbell-deadlift', 'dumbbell-bench-press', 'pull-up', 'barbell-full-squat'}
BENCH = 'barbell-bench-press'
STEP = '[data-testid="screen-4"] [data-testid="pick-workout-step"]'
PANEL = '[data-testid="standard-panel"]'
fails = []; checks = 0

def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)

async def go(pg, q=''):
    # The page is switched off in the app (GYM-327); test builds still show it with ?yourWorkout=on.
    await pg.goto(BASE + '/pick-exercises' + (q + '&' if q else '?') + 'yourWorkout=on', wait_until='networkidle'); await pg.wait_for_timeout(600)

async def path(pg): return await pg.evaluate('location.pathname')
async def on(pg, p, wait=2500):
    waited = 0
    while await path(pg) != p:
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120
    return True

def sel(tid, scope='[data-testid="screen-4"]'): return f'{scope} [data-testid="{tid}"]'
async def el(pg, tid, scope='[data-testid="screen-4"]'): return await pg.query_selector(sel(tid, scope))
async def center(e):
    # The bottom bar floats over the end of the page, so bring each control to the middle before using it.
    await e.evaluate("""e=>{
      e.scrollIntoView({block:'center'});
      // Also move the nearest scrolling box by hand, so the control sits in the top third of the window.
      let p=e.parentElement;
      while(p&&!(p.scrollHeight>p.clientHeight+1&&['auto','scroll'].includes(getComputedStyle(p).overflowY)))p=p.parentElement;
      if(p){const r=e.getBoundingClientRect();p.scrollTop+=r.top-innerHeight*0.33;}
    }""")
    # A press that starts while the page is still scrolling is cancelled, as on a real phone: let it settle.
    await asyncio.sleep(0.25)

async def tap(pg, tid, scope='[data-testid="screen-4"]'):
    e = await el(pg, tid, scope)
    if not e: return False
    # A set that is already open stays open (the one up next opens by itself, GYM-343).
    if re.fullmatch(r'set-\d+', tid) and await e.get_attribute('aria-expanded') == 'true': return True
    await center(e); await e.click(); await keep_typed(pg, tid); await pg.wait_for_timeout(180); return True
async def ptap(pg, tid): return await tap(pg, tid, PANEL)
async def txt(pg, tid, scope='[data-testid="screen-4"]'):
    e = await el(pg, tid, scope)
    return (await e.inner_text()).strip() if e else None
async def attr(pg, tid, a, scope='[data-testid="screen-4"]'):
    e = await el(pg, tid, scope)
    return await e.get_attribute(a) if e else None
async def val(pg, tid, scope='[data-testid="screen-4"]'):
    e = await el(pg, tid, scope)
    return await e.input_value() if e else None
async def typein(pg, tid, value, scope='[data-testid="screen-4"]'):
    e = await el(pg, tid, scope)
    if not e: return False
    await center(e); await e.click(); await e.fill(value); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200)
    return True
async def present(pg, tid, scope='[data-testid="screen-4"]'):
    e = await el(pg, tid, scope)
    return bool(e) and await e.is_visible()
async def off(pg, tid):
    e = await el(pg, tid)
    return await e.evaluate("e=>e.disabled===true||e.getAttribute('aria-disabled')==='true'") if e else None

async def cards(pg):
    return await pg.evaluate(f"""()=>[...document.querySelectorAll('{STEP} [data-testid^="yw-card-toggle-"]')].map(e=>({{id:e.dataset.testid.slice(15),open:e.getAttribute('aria-expanded')}}))""")
async def rows(pg, id):
    return await pg.evaluate(f"""()=>[...document.querySelectorAll('{STEP} [data-testid^="yw-set-text-{id}-"]')].map(e=>e.innerText.trim())""")
async def halves(pg, id):
    return await pg.evaluate(f"""()=>[...document.querySelectorAll('{STEP} [data-testid^="yw-half-{id}-"]')].map(e=>e.dataset.testid)""")
async def sets_value(pg, id): return await val(pg, f'yw-sets-{id}-value')

async def setup(pg, extra=''):
    """Picks the bench press (done before) and two never done Chest exercises, then opens Your workout."""
    await go(pg, '?selected=Chest&step=exercises&noAds=1' + extra)
    ids = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="ex-pick-"]')].map(e=>e.dataset.testid.slice(8))""")
    fresh = [i for i in ids if i not in HISTORY][:2]
    picks = [BENCH] + fresh
    for i in picks: await tap(pg, f'ex-pick-{i}')
    await tap(pg, 'lets-go')
    return picks

async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
        for rep in range(reps):
            # 1 nothing picked: the step, the empty message, Start workout off
            await go(pg, '?step=workout')
            ok(await present(pg, 'pick-workout-step'), f'{size} no Your workout step')
            ok(await attr(pg, 'step-workout', 'aria-selected') == 'true', f'{size} step 3 not selected')
            ok(await present(pg, 'workout-empty'), f'{size} no empty message')
            ok(await off(pg, 'start-workout-pick'), f'{size} Start workout on with nothing picked')
            ok(await present(pg, 'open-5'), f'{size} test-only open-5 missing')
            await tap(pg, 'open-5'); ok(await on(pg, '/workout'), f'{size} open-5 went to {await path(pg)}')

            # 2 picked: cards in pick order, first open, starting numbers
            picks = await setup(pg)
            fresh = picks[1]
            ok(await present(pg, 'pick-workout-step'), f'{size} Lets go did not open Your workout')
            c = await cards(pg)
            ok([x['id'] for x in c] == picks, f'{size} card order {c}')
            ok([x['open'] for x in c] == ['true', 'false', 'false'], f'{size} first card not the only open one {c}')
            ok(await txt(pg, 'workout-count') == "3 exercises in today's workout", f'{size} count {await txt(pg,"workout-count")!r}')
            ok(await present(pg, 'standard-gear'), f'{size} no gear')
            r = await rows(pg, BENCH)
            ok(r == ['155 lb x 8'] * 4, f'{size} bench starts with last time: {r}')
            ok('Last time: 155 lb x 8' in (await txt(pg, f'yw-row-{BENCH}-0') or ''), f'{size} last time line {await txt(pg, f"yw-row-{BENCH}-0")!r}')
            ok(await sets_value(pg, BENCH) == '4', f'{size} sets number {await sets_value(pg, BENCH)!r}')
            ok(await txt(pg, f'yw-summary-{fresh}') == '4 sets: 0 x 10, 0 x 10, 0 x 10, 0 x 10', f'{size} closed summary {await txt(pg, f"yw-summary-{fresh}")!r}')

            # 3 one card open at a time, numbers kept, a card can be closed
            await tap(pg, f'yw-card-toggle-{fresh}')
            c = await cards(pg)
            ok([x['open'] for x in c] == ['false', 'true', 'false'], f'{size} opening card 2 {c}')
            ok(await txt(pg, f'yw-summary-{BENCH}') == '4 sets: 155 x 8, 155 x 8, 155 x 8, 155 x 8', f'{size} bench summary {await txt(pg, f"yw-summary-{BENCH}")!r}')
            ok('Last time: none' in (await txt(pg, f'yw-row-{fresh}-0') or ''), f'{size} never done last time')
            await tap(pg, f'yw-card-toggle-{fresh}')
            ok([x['open'] for x in await cards(pg)] == ['false', 'false', 'false'], f'{size} card did not close')
            await tap(pg, f'yw-card-toggle-{BENCH}')

            # 4 set editor: one at a time, weight and reps steps and limits, Close and Done
            await tap(pg, f'yw-set-{BENCH}-0')
            ok(await present(pg, f'yw-editor-{BENCH}-0'), f'{size} editor did not open')
            await tap(pg, f'yw-set-{BENCH}-1')
            ok(await present(pg, f'yw-editor-{BENCH}-1') and not await present(pg, f'yw-editor-{BENCH}-0'), f'{size} two editors open')
            await tap(pg, f'yw-weight-{BENCH}-1-more')
            ok((await rows(pg, BENCH))[1] == '160 lb x 8' and (await rows(pg, BENCH))[0] == '155 lb x 8', f'{size} More weight {await rows(pg, BENCH)}')
            await tap(pg, f'yw-weight-{BENCH}-1-less'); await tap(pg, f'yw-weight-{BENCH}-1-less')
            ok((await rows(pg, BENCH))[1] == '150 lb x 8', f'{size} Less weight {await rows(pg, BENCH)}')
            await tap(pg, f'yw-reps-{BENCH}-1-more')
            ok((await rows(pg, BENCH))[1] == '150 lb x 9', f'{size} More reps {await rows(pg, BENCH)}')
            await typein(pg, f'yw-weight-{BENCH}-1-value', '47.55')
            ok((await rows(pg, BENCH))[1] == '47.5 lb x 9', f'{size} typed 47.55 {await rows(pg, BENCH)}')
            await tap(pg, f'yw-weight-{BENCH}-1-more')
            ok((await rows(pg, BENCH))[1] == '52.5 lb x 9', f'{size} plus kept the decimal {await rows(pg, BENCH)}')
            await typein(pg, f'yw-weight-{BENCH}-1-value', '10000')
            ok(await txt(pg, f'yw-message-{BENCH}') == 'The most is 9,999 lb.', f'{size} weight limit message {await txt(pg, f"yw-message-{BENCH}")!r}')
            ok((await rows(pg, BENCH))[1] == '52.5 lb x 9', f'{size} over limit changed the weight')
            await typein(pg, f'yw-weight-{BENCH}-1-value', '9995'); await tap(pg, f'yw-weight-{BENCH}-1-more'); await tap(pg, f'yw-weight-{BENCH}-1-more')
            ok((await rows(pg, BENCH))[1] == '9,999 lb x 9', f'{size} plus to 9,999 {await rows(pg, BENCH)}')
            ok(not await present(pg, f'yw-message-{BENCH}'), f'{size} message stayed after a good change')
            await typein(pg, f'yw-weight-{BENCH}-1-value', '.')
            ok((await rows(pg, BENCH))[1] == '9,999 lb x 9', f'{size} lone point changed weight')
            await typein(pg, f'yw-weight-{BENCH}-1-value', '2.5'); await tap(pg, f'yw-weight-{BENCH}-1-less')
            ok((await rows(pg, BENCH))[1] == '0 lb x 9', f'{size} weight stops at 0 {await rows(pg, BENCH)}')
            # validation GYM-90: a typed minus says why instead of being dropped silently
            await typein(pg, f'yw-weight-{BENCH}-1-value', '-5')
            ok(await txt(pg, f'yw-message-{BENCH}') == "Weight can't be below 0.", f'{size} negative weight message {await txt(pg, f"yw-message-{BENCH}")!r}')
            ok((await rows(pg, BENCH))[1] == '0 lb x 9', f'{size} negative weight changed the weight {await rows(pg, BENCH)}')
            await tap(pg, f'yw-weight-{BENCH}-1-less')
            ok((await rows(pg, BENCH))[1] == '0 lb x 9', f'{size} weight under 0')
            await typein(pg, f'yw-reps-{BENCH}-1-value', '1000')
            ok(await txt(pg, f'yw-message-{BENCH}') == 'The most is 999 reps.', f'{size} reps limit {await txt(pg, f"yw-message-{BENCH}")!r}')
            await typein(pg, f'yw-reps-{BENCH}-1-value', '1.5'); await tap(pg, f'yw-reps-{BENCH}-1-less')
            ok((await rows(pg, BENCH))[1] == '0 lb x 1.5', f'{size} reps under 1 from 1.5 {await rows(pg, BENCH)}')
            await typein(pg, f'yw-reps-{BENCH}-1-value', '7.5'); await tap(pg, f'yw-reps-{BENCH}-1-more')
            ok((await rows(pg, BENCH))[1] == '0 lb x 8.5', f'{size} reps plus kept decimal {await rows(pg, BENCH)}')
            await typein(pg, f'yw-reps-{BENCH}-1-value', '1'); await tap(pg, f'yw-reps-{BENCH}-1-less')
            ok((await rows(pg, BENCH))[1] == '0 lb x 1', f'{size} reps stop at 1 {await rows(pg, BENCH)}')
            await typein(pg, f'yw-reps-{BENCH}-1-value', '999'); await typein(pg, f'yw-weight-{BENCH}-1-value', '9999')
            ok((await rows(pg, BENCH))[1] == '9,999 lb x 999', f'{size} tops accepted {await rows(pg, BENCH)}')
            await tap(pg, f'yw-close-set-{BENCH}-1')
            ok(not await present(pg, f'yw-editor-{BENCH}-1'), f'{size} Close set')
            await tap(pg, f'yw-set-{BENCH}-2'); await tap(pg, f'yw-weight-{BENCH}-2-more'); await tap(pg, f'yw-done-set-{BENCH}-2')
            ok(not await present(pg, f'yw-editor-{BENCH}-2') and (await rows(pg, BENCH))[2] == '160 lb x 8', f'{size} Done with set {await rows(pg, BENCH)}')
            # keyboard: Enter opens a set row
            e = await el(pg, f'yw-set-{BENCH}-3'); await e.focus(); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200)
            ok(await present(pg, f'yw-editor-{BENCH}-3'), f'{size} Enter did not open the editor')
            await tap(pg, f'yw-close-set-{BENCH}-3')

            # 5 sets: plus copies the row before, minus and back returns its numbers, 1 to 10, halves
            await tap(pg, f'yw-sets-{BENCH}-more')
            r = await rows(pg, BENCH)
            ok(len(r) == 5 and r[4] == r[3] == '155 lb x 8', f'{size} new set copies the one before {r}')
            await tap(pg, f'yw-set-{BENCH}-4'); await typein(pg, f'yw-weight-{BENCH}-4-value', '200'); await tap(pg, f'yw-close-set-{BENCH}-4')
            await tap(pg, f'yw-sets-{BENCH}-less')
            ok(len(await rows(pg, BENCH)) == 4, f'{size} One fewer set')
            await tap(pg, f'yw-sets-{BENCH}-more')
            ok((await rows(pg, BENCH))[4] == '200 lb x 8', f'{size} removed set did not return with its numbers {await rows(pg, BENCH)}')
            for _ in range(18): await tap(pg, f'yw-sets-{BENCH}-more')
            ok(len(await rows(pg, BENCH)) == 20 and await sets_value(pg, BENCH) == '20', f'{size} sets stop at 20: {len(await rows(pg, BENCH))}')
            for _ in range(22): await tap(pg, f'yw-sets-{BENCH}-less')
            ok(len(await rows(pg, BENCH)) == 1, f'{size} sets stop at 1: {len(await rows(pg, BENCH))}')
            await typein(pg, f'yw-sets-{BENCH}-value', '4.5')
            r = await rows(pg, BENCH); hv = await halves(pg, BENCH)
            ok(len(r) == 5 and hv == [f'yw-half-{BENCH}-4'], f'{size} 4.5 sets: {len(r)} rows, halves {hv}')
            ok((await txt(pg, f'yw-row-{BENCH}-4') or '').find('Half set') >= 0, f'{size} half set label')
            await tap(pg, f'yw-sets-{BENCH}-more')
            ok(await sets_value(pg, BENCH) == '5.5' and await halves(pg, BENCH) == [f'yw-half-{BENCH}-5'], f'{size} plus on 4.5: {await sets_value(pg, BENCH)} {await halves(pg, BENCH)}')
            await tap(pg, f'yw-sets-{BENCH}-less'); await tap(pg, f'yw-sets-{BENCH}-less')
            ok(await sets_value(pg, BENCH) == '3.5' and len(await rows(pg, BENCH)) == 4, f'{size} minus on 5.5 twice: {await sets_value(pg, BENCH)}')
            await typein(pg, f'yw-sets-{BENCH}-value', '4.3')
            ok(await txt(pg, f'yw-message-{BENCH}') == 'Sets can be a whole number or a half.', f'{size} 4.3 sets message {await txt(pg, f"yw-message-{BENCH}")!r}')
            ok(await sets_value(pg, BENCH) == '3.5', f'{size} 4.3 changed the sets')
            await typein(pg, f'yw-sets-{BENCH}-value', '21')
            ok(await txt(pg, f'yw-message-{BENCH}') == 'The most is 20 sets.', f'{size} 21 sets message')
            await typein(pg, f'yw-sets-{BENCH}-value', '1.5'); await tap(pg, f'yw-sets-{BENCH}-less')
            ok(await sets_value(pg, BENCH) == '1.5', f'{size} minus on 1.5 did something: {await sets_value(pg, BENCH)}')
            await typein(pg, f'yw-sets-{BENCH}-value', '5')
            ok(len(await rows(pg, BENCH)) == 5 and await halves(pg, BENCH) == [], f'{size} whole number has a half row')
            r = await rows(pg, BENCH)
            await tap(pg, f'yw-card-toggle-{fresh}')
            want = '5 sets: ' + ', '.join(x.replace(' lb', '') for x in r)
            ok(await txt(pg, f'yw-summary-{BENCH}') == want, f'{size} summary {await txt(pg, f"yw-summary-{BENCH}")!r} vs {want!r}')

            # 6 the name and the numbers survive Back, Add more and the step switch
            await pg.fill(sel('workout-name', STEP), 'Push day'); await pg.wait_for_timeout(150)
            await tap(pg, 'back-to-exercises')
            ok(await present(pg, 'pick-exercises-step'), f'{size} Back to Pick exercises')
            ok(await txt(pg, 'picked-count') == '3 exercises picked', f'{size} picks lost going back')
            await tap(pg, 'step-workout')
            ok(await val(pg, 'workout-name') == 'Push day', f'{size} name lost {await val(pg, "workout-name")!r}')
            ok(await txt(pg, f'yw-summary-{BENCH}') == want, f'{size} numbers lost going back')
            await tap(pg, 'add-more')
            ok(await present(pg, 'pick-exercises-step') and await txt(pg, 'picked-count') == '3 exercises picked', f'{size} Add more')
            await tap(pg, 'lets-go')
            ph = await attr(pg, 'workout-name', 'placeholder')
            ok(ph is not None and ph.startswith('Chest, '), f'{size} unnamed placeholder {ph!r}')

            # close every card so both summaries show later
            if [x['open'] for x in await cards(pg)][1] == 'true': await tap(pg, f'yw-card-toggle-{fresh}')
            elif [x['open'] for x in await cards(pg)][0] == 'true': await tap(pg, f'yw-card-toggle-{BENCH}')
            # 7 the panel: switches, both cannot be off, standard steps and limits, set to standard, Done
            await tap(pg, 'standard-gear')
            ok(await present(pg, 'standard-panel', 'body'), f'{size} gear did not open the panel')
            ok(await attr(pg, 'use-last-time', 'aria-checked', PANEL) == 'true' and await attr(pg, 'use-standard', 'aria-checked', PANEL) == 'true', f'{size} switches start on')
            ok(await txt(pg, 'standard-sets-value', PANEL) is not None and await val(pg, 'standard-sets-value', PANEL) == '4', f'{size} standard sets start at 4')
            ok(await val(pg, 'standard-reps-value', PANEL) == '10', f'{size} standard reps start at 10')
            await ptap(pg, 'use-last-time')
            ok(await attr(pg, 'use-last-time', 'aria-checked', PANEL) == 'false', f'{size} last time did not turn off')
            await ptap(pg, 'use-standard')
            ok(await attr(pg, 'use-standard', 'aria-checked', PANEL) == 'true' and await present(pg, 'standard-message', PANEL), f'{size} both turned off')
            e = await el(pg, 'use-last-time', PANEL); await e.focus(); await pg.keyboard.press('Space'); await pg.wait_for_timeout(200)
            ok(await attr(pg, 'use-last-time', 'aria-checked', PANEL) == 'true', f'{size} Space did not flip the switch')
            await ptap(pg, 'use-standard')
            ok(await attr(pg, 'use-standard', 'aria-checked', PANEL) == 'false', f'{size} standard did not turn off with last time on')
            await ptap(pg, 'use-last-time')
            ok(await attr(pg, 'use-last-time', 'aria-checked', PANEL) == 'true', f'{size} last box turned off')
            await ptap(pg, 'use-standard')
            for _ in range(8): await ptap(pg, 'standard-sets-more')
            ok(await val(pg, 'standard-sets-value', PANEL) == '10', f'{size} standard sets top {await val(pg, "standard-sets-value", PANEL)}')
            for _ in range(11): await ptap(pg, 'standard-sets-less')
            ok(await val(pg, 'standard-sets-value', PANEL) == '1', f'{size} standard sets bottom')
            await typein(pg, 'standard-sets-value', '4.3', PANEL)
            ok(await txt(pg, 'standard-message', PANEL) == 'Sets can be a whole number or a half.', f'{size} standard 4.3 message')
            await typein(pg, 'standard-sets-value', '3.5', PANEL)
            ok(await val(pg, 'standard-sets-value', PANEL) == '3.5' and not await present(pg, 'standard-message', PANEL), f'{size} standard 3.5')
            await ptap(pg, 'standard-sets-more')
            ok(await val(pg, 'standard-sets-value', PANEL) == '4.5', f'{size} standard half kept')
            # Ryan 2026-12-08: standard reps are typed too, whole numbers 1 to 100, plus and minus kept
            ok(await pg.query_selector(f'{PANEL} input[data-testid="standard-reps-value"]'), f'{size} standard reps not typeable')
            await typein(pg, 'standard-reps-value', '98', PANEL)
            ok(await val(pg, 'standard-reps-value', PANEL) == '98' and not await present(pg, 'standard-message', PANEL), f'{size} typed 98 standard reps {await val(pg, "standard-reps-value", PANEL)}')
            for _ in range(4): await ptap(pg, 'standard-reps-more')
            ok(await val(pg, 'standard-reps-value', PANEL) == '100', f'{size} standard reps top {await val(pg, "standard-reps-value", PANEL)}')
            await typein(pg, 'standard-reps-value', '101', PANEL)
            ok(await val(pg, 'standard-reps-value', PANEL) == '100' and await txt(pg, 'standard-message', PANEL) == 'The most is 100 standard reps.', f'{size} 101 standard reps: {await txt(pg, "standard-message", PANEL)!r}')
            await typein(pg, 'standard-reps-value', '7.5', PANEL)
            ok(await val(pg, 'standard-reps-value', PANEL) == '100' and await txt(pg, 'standard-message', PANEL) == 'Standard reps are a whole number.', f'{size} 7.5 standard reps: {await txt(pg, "standard-message", PANEL)!r}')
            await typein(pg, 'standard-reps-value', '0', PANEL)
            ok(await val(pg, 'standard-reps-value', PANEL) == '100' and await txt(pg, 'standard-message', PANEL) == 'The least is 1 standard rep.', f'{size} 0 standard reps: {await txt(pg, "standard-message", PANEL)!r}')
            await typein(pg, 'standard-reps-value', '2', PANEL)
            ok(await val(pg, 'standard-reps-value', PANEL) == '2' and not await present(pg, 'standard-message', PANEL), f'{size} typed 2 did not clear the message')
            # validation GYM-90: "-3" typed key by key keeps the message and the old number until a valid number is typed
            async def keys(seq, then_enter=True):
                e = await el(pg, 'standard-reps-value', PANEL); await center(e); await e.click(); await pg.keyboard.press('Control+a')
                for k in seq: await pg.keyboard.press(k); await pg.wait_for_timeout(60)
                if then_enter: await pg.keyboard.press('Enter')
                await pg.wait_for_timeout(200)
            await keys(['-', '3'])
            e = await el(pg, 'standard-reps-value', PANEL); await center(e); await e.click(); await pg.keyboard.type('-3'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200)
            ok(await val(pg, 'standard-reps-value', PANEL) == '2' and await txt(pg, 'standard-message', PANEL) == 'The least is 1 standard rep.', f'{size} fast -3: {await val(pg, "standard-reps-value", PANEL)} {await txt(pg, "standard-message", PANEL)!r}')
            ok(await val(pg, 'standard-reps-value', PANEL) == '2' and await txt(pg, 'standard-message', PANEL) == 'The least is 1 standard rep.', f'{size} -3 key by key: {await val(pg, "standard-reps-value", PANEL)} {await txt(pg, "standard-message", PANEL)!r}')
            await keys(['-', 'Backspace', '5'])
            ok(await val(pg, 'standard-reps-value', PANEL) == '5' and not await present(pg, 'standard-message', PANEL), f'{size} minus deleted then 5: {await val(pg, "standard-reps-value", PANEL)} {await txt(pg, "standard-message", PANEL)!r}')
            # validation GYM-90: plus, minus, or the number already shown typed again clear an old message
            await typein(pg, 'standard-reps-value', '0', PANEL); await ptap(pg, 'standard-reps-more')
            ok(await val(pg, 'standard-reps-value', PANEL) == '6' and not await present(pg, 'standard-message', PANEL), f'{size} plus did not clear the message')
            await typein(pg, 'standard-reps-value', '0', PANEL); await keys(['6'])
            ok(await val(pg, 'standard-reps-value', PANEL) == '6' and not await present(pg, 'standard-message', PANEL), f'{size} retyping 6 did not clear the message')
            await typein(pg, 'standard-reps-value', '0', PANEL); await ptap(pg, 'standard-reps-less')
            ok(await val(pg, 'standard-reps-value', PANEL) == '5' and not await present(pg, 'standard-message', PANEL), f'{size} minus did not clear the message')
            await typein(pg, 'standard-sets-value', '11', PANEL); await ptap(pg, 'standard-sets-less'); await ptap(pg, 'standard-sets-more')
            ok(not await present(pg, 'standard-message', PANEL), f'{size} sets plus or minus did not clear the message')
            for _ in range(5): await ptap(pg, 'standard-reps-less')
            ok(await val(pg, 'standard-reps-value', PANEL) == '1', f'{size} standard reps bottom')
            for _ in range(11): await ptap(pg, 'standard-reps-more')
            # never done exercises follow the standard until they are changed
            await ptap(pg, 'standard-done')
            ok(not await present(pg, 'standard-panel', 'body'), f'{size} Done did not close')
            ok(await txt(pg, f'yw-summary-{fresh}') == '4.5 sets: ' + ', '.join(['0 x 12'] * 5), f'{size} never done follows standard {await txt(pg, f"yw-summary-{fresh}")!r}')
            await tap(pg, 'standard-gear'); await ptap(pg, 'set-to-standard')
            ok(await present(pg, 'set-to-standard-done', PANEL), f'{size} no confirm after set to standard')
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
            ok(not await present(pg, 'standard-panel', 'body'), f'{size} Escape did not close the panel')
            bench = await txt(pg, f'yw-summary-{BENCH}')
            ok(bench is not None and bench.startswith('4.5 sets: ') and bench.count('x 12') == 5 and bench.split(': ')[1].split(', ')[:4] == [x.split(' x ')[0] + ' x 12' for x in want.split(': ')[1].split(', ')][:4], f'{size} set to standard: {bench!r} from {want!r}')
            # the style line opens Workout settings
            await tap(pg, 'standard-gear'); await ptap(pg, 'open-workout-settings')
            ok(await on(pg, '/workout-settings'), f'{size} Workout settings link went to {await path(pg)}')

            # 8 the last time switch decides where a done exercise starts
            picks = await setup(pg)
            await tap(pg, 'standard-gear'); await ptap(pg, 'use-last-time'); await ptap(pg, 'standard-done')
            ok(await rows(pg, BENCH) == ['0 lb x 10'] * 4, f'{size} last time off: bench {await rows(pg, BENCH)}')

            # 9 Start workout: in progress, exact sets, opens the Workout screen
            await tap(pg, f'yw-sets-{BENCH}-more')
            ok(not await off(pg, 'start-workout-pick'), f'{size} Start workout off with picks')
            await tap(pg, 'start-workout-pick')
            ok(await on(pg, '/workout'), f'{size} Start workout went to {await path(pg)}')
            # validation GYM-90: Start writes every set unchecked (the Workout screen shows no check mark)
            try: await pg.wait_for_selector('[data-testid="screen-5"] [data-testid^="set-row-"]', state='visible', timeout=5000)
            except Exception: pass
            done_marks = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-5"] [data-testid^="set-row-"]')].filter(e=>e.innerText.includes('\u2713')).length""")
            rows_shown = await pg.evaluate("""()=>document.querySelectorAll('[data-testid="screen-5"] [data-testid^="set-row-"]').length""")
            ok(rows_shown > 0 and done_marks == 0, f'{size} Start did not write every set unchecked: {done_marks} of {rows_shown} checked')
            await tap(pg, 'main-home', 'body'); await on(pg, '/'); await tap(pg, 'main-workout', 'body')
            ok(await on(pg, '/workout'), f'{size} Workout button after Start did not open the workout in progress: {await path(pg)}')

            # 9b Ryan 2026-12-08: Start workout while a workout is going asks Add to my workout, Start new, or Cancel
            W = '[data-testid="screen-5"]'
            marks = lambda: pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-5"] [data-testid^="set-row-"]')].filter(e=>e.innerText.includes('\u2713')).length""")
            await tap(pg, 'set-1', W); await tap(pg, 'set-done-1', W)
            ok(await marks() == 1, f'{size} could not check a set on the Workout screen')
            async def pick_one_more():
                await tap(pg, 'back-button', 'body'); await on(pg, '/pick-exercises')
                if not await present(pg, 'pick-exercises-step'): await tap(pg, 'back-to-exercises')
                more = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="ex-pick-"]')].filter(e=>e.getBoundingClientRect().height>0&&e.getAttribute('aria-checked')!=='true'&&e.getAttribute('aria-selected')!=='true'&&e.getAttribute('aria-pressed')!=='true').map(e=>e.dataset.testid.slice(8))""")
                more = [i for i in more if i not in picks]
                if more:
                    await tap(pg, f'ex-pick-{more[0]}'); picks.append(more[0])
                await tap(pg, 'lets-go')
                return bool(more)
            ok(await pick_one_more(), f'{size} nothing left to add to the running workout')
            await tap(pg, 'start-workout-pick')
            ask = await txt(pg, 'start-ask', '[data-testid="workout-bar"]') or ''
            ok('You have a workout going. Add these to it, or start a new one?' in ask, f'{size} no ask when Start pressed during a workout: {ask!r}')
            ok(await path(pg) == '/pick-exercises', f'{size} Start during a workout left without asking: {await path(pg)}')
            await tap(pg, 'start-ask-cancel', '[data-testid="workout-bar"]')
            ok(not await present(pg, 'start-ask', '[data-testid="workout-bar"]') and await path(pg) == '/pick-exercises', f'{size} Cancel did not close the ask')
            focused = lambda: pg.evaluate("document.activeElement&&document.activeElement.dataset.testid")
            await pg.wait_for_timeout(150)
            ok(await focused() == 'start-workout-pick', f'{size} focus after Cancel on {await focused()!r}')
            # validation GYM-90: Escape closes the question like Cancel
            await tap(pg, 'start-workout-pick')
            ok(await present(pg, 'start-ask', '[data-testid="workout-bar"]'), f'{size} ask did not open again')
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(250)
            ok(not await present(pg, 'start-ask', '[data-testid="workout-bar"]') and await path(pg) == '/pick-exercises', f'{size} Escape did not close the ask')
            ok(await focused() == 'start-workout-pick', f'{size} focus after Escape on {await focused()!r}')
            await tap(pg, 'start-workout-pick'); await tap(pg, 'start-ask-add', '[data-testid="workout-bar"]')
            ok(await on(pg, '/workout'), f'{size} Add to my workout went to {await path(pg)}')
            await pg.wait_for_timeout(300)
            ok(await marks() == 1, f'{size} Add to my workout lost the checked set: {await marks()}')
            count = await txt(pg, 'strip-count', W) or ''
            ok(count.endswith(f'of {len(picks)}'), f'{size} Add to my workout did not merge the new pick: {count!r} for {len(picks)} picks')
            ok(not await txt(pg, 'test-last-finished', W), f'{size} Add to my workout finished the old workout')
            ok(await pick_one_more(), f'{size} nothing left for Start new')
            await tap(pg, 'start-workout-pick'); await tap(pg, 'start-ask-new', '[data-testid="workout-bar"]')
            ok(await on(pg, '/workout'), f'{size} Start new went to {await path(pg)}')
            await pg.wait_for_timeout(300)
            ok(await marks() == 0, f'{size} Start new kept checked sets: {await marks()}')
            saved = (await txt(pg, 'test-last-finished', W) or '').split()
            ok(len(saved) == 1 and saved[0].startswith(f'{BENCH}:1/'), f'{size} Start new did not save the old workout first: {saved}')
            count = await txt(pg, 'strip-count', W) or ''
            ok(count == f'Exercise 1 of {len(picks)}' and await workout_going(pg), f'{size} Start new did not start with every pick: {count!r}')

        # 10 layout: no sideways scroll, touch targets, at every width with a card and an editor open
        for rw in (320, 390, 480, 600, 768, 1024, 1280, 1440):
            await pg.set_viewport_size({'width': rw, 'height': 800})
            await setup(pg)
            await tap(pg, f'yw-set-{BENCH}-0'); await typein(pg, f'yw-weight-{BENCH}-0-value', '9999'); await typein(pg, f'yw-reps-{BENCH}-0-value', '999')
            ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{size} at {rw} sideways scroll')
            small = await pg.evaluate(f"""()=>[...document.querySelectorAll('{STEP} [role=button], {STEP} input, [data-testid="workout-bar"] [role=button]')].filter(e=>e.offsetParent).map(e=>{{const r=e.getBoundingClientRect();return [e.dataset.testid||e.getAttribute('aria-label'),Math.round(r.width),Math.round(r.height)]}}).filter(x=>x[1]<44||x[2]<44)""")
            ok(not small, f'{size} at {rw} small targets {small[:4]}')
            clipped = await pg.evaluate(f"""()=>{{const e=document.querySelector('{STEP} [data-testid="yw-set-text-{BENCH}-0"]');return e?e.scrollWidth>e.clientWidth+1:true}}""")
            ok(not clipped, f'{size} at {rw} 9,999 x 999 cut off')
            await tap(pg, 'standard-gear')
            ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{size} at {rw} panel sideways scroll')
            await ptap(pg, 'standard-done')
        ok(not errs, f'{size} errors: {errs[:3]}')
        await b.close()
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))

asyncio.run(run(sys.argv[1], int(sys.argv[2])))
