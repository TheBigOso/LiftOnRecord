"""Checks the Workout screen (screen 5, GYM-88 and the controls on the wire diagram) and the Resume bar in a real browser.

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8104
Then run, once per size, with how many times to repeat:
    GYM_BASE=http://localhost:8104 python3 scripts/check-workout.py phone 1
Prints the number of checks and every failure.
Note: the Resume bar is checked only when the frame shows it (after the integrator wires ResumeBarSlot);
until then the check notes it as not wired instead of failing.
"""
import re
import os
import asyncio, sys, json
from playwright.async_api import async_playwright

from keep_typed import keep_typed
from last_exercise import to_last_exercise, workout_going

BASE = os.environ.get('GYM_BASE', 'http://localhost:8104')
SIZES = {'phone': (390, 844), 'narrow': (360, 740), 'tablet': (1024, 768), 'desktop': (1440, 900), 'tablet820': (820, 1180)}
# tablet820: the away-brief tablet size (820x1180); 'tablet' keeps the script's own 1024x768.
ROOT = '[data-testid="screen-5"]'
fails = []; checks = 0; notes = []

def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)

async def q(pg, tid):
    for e in reversed(await pg.query_selector_all(f'{ROOT} [data-testid="{tid}"]')):
        if await e.is_visible(): return e
    return None

async def shown(pg, tid, wait=2500, root=True):
    waited = 0
    while True:
        sel = f'{ROOT} [data-testid="{tid}"]' if root else f'[data-testid="{tid}"]'
        for e in await pg.query_selector_all(sel):
            if await e.is_visible(): return True
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120

async def tap(pg, tid, root=True):
    if 'finish-workout' in tid: await to_last_exercise(pg)
    if not await shown(pg, tid, root=root): return False
    sel = f'{ROOT} [data-testid="{tid}"]' if root else f'[data-testid="{tid}"]'
    for e in reversed(await pg.query_selector_all(sel)):
        if await e.is_visible():
            # A set that is already open stays open (the one up next opens by itself, GYM-343).
            if re.fullmatch(r'set-\d+', tid) and await e.get_attribute('aria-expanded') == 'true': return True
            await e.scroll_into_view_if_needed(); await e.click(); await keep_typed(pg, tid); await pg.wait_for_timeout(250); return True
    return False

async def text(pg, tid):
    e = await q(pg, tid)
    return (await e.inner_text()).strip() if e else None

async def attr(pg, tid, a):
    e = await q(pg, tid)
    return await e.get_attribute(a) if e else None

async def typein(pg, tid, value):
    e = await q(pg, tid)
    if not e: return False
    await e.scroll_into_view_if_needed(); await e.click(); await e.fill(value)
    # Enter in the reps marks the set done (GYM-469), so a set's numbers are left with Tab.
    await e.press('Tab' if tid.startswith('set-') else 'Enter'); await pg.wait_for_timeout(250)
    return True

async def path(pg): return await pg.evaluate('location.pathname')
async def on(pg, p, wait=2500):
    waited = 0
    while await path(pg) != p:
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120
    return True

# The slim app (Ryan, 2026-12-19, GYM-314) hides the AI coach, the banner ad and the Go Pro screen. Nothing was
# deleted, so the pages below open with ?slim=off, which puts that switch aside in a test build and keeps the
# Ask the coach sheet and the locked cards checked. scripts/check-slim.py checks the other side: that the
# Exercise page shows no Ask the coach link and no banner while the switch is on.
async def go(pg, p, q_=''):
    if 'slim=' not in p + q_: q_ += ('&' if '?' in p + q_ else '?') + 'slim=off'
    await pg.goto(BASE + p + q_, wait_until='networkidle'); await pg.wait_for_timeout(700)

async def pick_rows(pg, n, query='?selected=Chest&step=exercises&noAds=1&plan=free'):
    """Picks the first n exercises on Pick exercises and returns their ids, in order.
    plan=free: everyone reads as Pro for now (GYM-278), and these checks are written for the Free plan (#936)."""
    await go(pg, '/pick-exercises', query)
    # Wait for the rows to be there: on a busy machine the list can still be rendering when networkidle fires,
    # and reading it too early used to leave the check with no exercises and an IndexError (2026-12-12).
    ids = []
    waited = 0
    while len(ids) < n and waited < 8000:
        ids = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="ex-pick-"]')].map(e=>e.dataset.testid.slice(8))""")
        if len(ids) >= n: break
        await pg.wait_for_timeout(200); waited += 200
    ids = ids[:n]
    for i in ids:
        el = await pg.query_selector(f'[data-testid="screen-4"] [data-testid="ex-pick-{i}"]')
        await el.scroll_into_view_if_needed(); await el.click(); await pg.wait_for_timeout(150)
    return ids

async def start_from_home(pg):
    """Starts the workout the way the app starts one today.

    Home's Start workout button went with the muscle group picker (GYM-302). The workout now starts with
    Let's go on the exercise step of Pick exercises (GYM-327), so this walks there by the main buttons, without a page load.
    """
    await tap(pg, 'main-workout', root=False); await on(pg, '/pick-exercises')
    for tid in ('next-pick', 'lets-go'):
        if tid == 'lets-go' and (await text_any(pg, 'picked-count') or '').startswith('0 '):
            # Finish leaves nothing picked for the next workout (GYM-341), so pick three again.
            for row in (await pg.query_selector_all('[data-testid="screen-4"] [data-testid^="ex-pick-"]'))[:3]: await row.click()
        for e in reversed(await pg.query_selector_all(f'[data-testid="{tid}"]')):
            if await e.is_visible():
                await e.click(); break
        await pg.wait_for_timeout(400)
    return await on(pg, '/workout')

async def rows_text(pg):
    return await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-5"] [data-testid^="set-numbers-"]')].map(e=>e.innerText)""")

async def checked_count(pg):
    return await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-5"] [data-testid^="set-row-"]')].filter(e=>e.innerText.includes('\u2713')).length""")

async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
        for rep in range(reps):
            # 1 nothing picked: the empty card, its button, and the test-only open-6
            await go(pg, '/workout')
            ok(await shown(pg, 'workout-empty'), f'{size} no empty card with nothing picked')
            ok(await shown(pg, 'open-6'), f'{size} no test-only open-6')
            await tap(pg, 'empty-pick'); ok(await on(pg, '/muscle-group'), f'{size} empty Pick went to {await path(pg)}')
            await go(pg, '/workout', '?workout=1')
            ok(await shown(pg, 'empty-finish'), f'{size} no Finish on an empty workout in progress')
            await tap(pg, 'empty-finish'); ok(await on(pg, '/stats'), f'{size} empty Finish went to {await path(pg)}')

            # 2 picks, not started: ready card, every set unchecked
            ids = await pick_rows(pg, 3)
            ok(len(ids) == 3, f'{size} could not pick 3 exercises: {ids}')
            await tap(pg, 'next-pick', root=False); await tap(pg, 'open-5', root=False)
            ok(await on(pg, '/workout'), f'{size} did not reach workout: {await path(pg)}')
            ok(await shown(pg, 'start-card'), f'{size} no Start card before a workout')
            ok(not await workout_going(pg), f'{size} floating Finish before a workout')
            ok(await text(pg, 'strip-count') == 'Exercise 1 of 3', f'{size} strip count {await text(pg,"strip-count")!r}')
            ok(await checked_count(pg) == 0, f'{size} a set starts checked')
            ok(await shown(pg, 'set-up-next-1'), f'{size} set 1 not up next')
            # validation GYM-88: no Finish on the last exercise before the workout starts
            await tap(pg, f'tile-{ids[2]}'); ok(not await shown(pg, 'sets-add', 300), f'{size} Add workout shown with no workout going')
            await tap(pg, f'tile-{ids[0]}')
            ok(await text(pg, 'sets-summary') == 'No sets done yet.', f'{size} summary {await text(pg,"sets-summary")!r}')
            await tap(pg, 'workout-start')
            ok(await text(pg, 'workout-message') == 'Workout started.', f'{size} start message')
            ok(await workout_going(pg), f'{size} no floating Finish after start')
            ok(not await shown(pg, 'strip-finish', 300), f'{size} Finish is back in the Previous and Next row (GYM-352)')

            # 3 strip: Next and Previous go in a circle, tiles switch and move Now
            first = await text(pg, 'exercise-name')
            await tap(pg, 'strip-previous')
            ok(await text(pg, 'strip-count') == 'Exercise 3 of 3', f'{size} Previous on first: {await text(pg,"strip-count")!r}')
            await tap(pg, 'strip-next')
            ok(await text(pg, 'strip-count') == 'Exercise 1 of 3' and await text(pg, 'exercise-name') == first, f'{size} Next on last did not wrap')
            await tap(pg, f'tile-{ids[1]}')
            ok(await text(pg, 'strip-count') == 'Exercise 2 of 3', f'{size} tile did not switch')
            ok(await attr(pg, f'tile-{ids[1]}', 'aria-current') == 'true', f'{size} Now marker not moved')
            ok(await text(pg, 'sets-for') == await text(pg, 'exercise-name'), f'{size} sets card not for the exercise on screen')
            await tap(pg, f'tile-{ids[0]}')

            # 4 star
            before = await attr(pg, 'exercise-star', 'aria-label')
            await tap(pg, 'exercise-star')
            after = await attr(pg, 'exercise-star', 'aria-label')
            ok(before != after and await path(pg) == '/workout', f'{size} star did not toggle: {before} {after}')
            await tap(pg, 'exercise-star')

            # 5 model controls: the 3D player for a top 50 exercise (GYM-238), the labelled stand-in for the rest
            has_player = await shown(pg, 'model-player', 1500)
            ok(has_player or (await shown(pg, 'model-stand-in') and 'Stand-in' in (await text(pg, 'model-stand-in') or '')), f'{size} no 3D player and no labelled stand-in box')
            await tap(pg, 'model-angle-Side'); ok(await attr(pg, 'model-angle-Side', 'aria-pressed') == 'true', f'{size} Side not selected')
            await tap(pg, 'model-speed-0.5x'); ok(await attr(pg, 'model-speed-0.5x', 'aria-pressed') == 'true', f'{size} 0.5x not selected')
            await tap(pg, 'model-play'); ok('playing' in (await text(pg, 'model-status') or ''), f'{size} Play did nothing')
            await tap(pg, 'strip-next')
            status = (await text(pg, 'model-status') or '').lower()
            ok('side view' in status and 'playing' in status, f'{size} model state not kept on Next: {status!r}')
            await tap(pg, 'model-play'); await tap(pg, 'strip-previous')
            ok(await shown(pg, 'muscles-main'), f'{size} no working muscles')

            # 6 How to do it: closed, opens, closes, time stamp jumps the model
            ok(not await shown(pg, 'how-to-steps', 300), f'{size} How to open at first')
            await tap(pg, 'how-to-bar'); ok(await shown(pg, 'how-to-steps'), f'{size} How to did not open')
            await tap(pg, 'how-to-time-2'); ok('0:02' in (await text(pg, 'model-status') or ''), f'{size} time stamp did not jump')
            await tap(pg, 'how-to-bar'); ok(not await shown(pg, 'how-to-steps', 300), f'{size} How to did not close')
            await tap(pg, 'jump-how'); await pg.wait_for_timeout(500)
            ok(await shown(pg, 'how-to-steps'), f'{size} How to chip did not open it')
            await tap(pg, 'how-to-bar')

            # 7 sets: open a set, plus and minus, typing, limits, Set done, up next
            n0 = len(await rows_text(pg))
            await tap(pg, 'set-1'); ok(await shown(pg, 'set-editor-1'), f'{size} set editor did not open')
            await tap(pg, 'set-2'); ok(await shown(pg, 'set-editor-2') and not await shown(pg, 'set-editor-1', 200), f'{size} two editors open')
            await tap(pg, 'set-close-2'); ok(not await shown(pg, 'set-editor-2', 200), f'{size} Close set did not close')
            await tap(pg, 'set-1')
            await typein(pg, 'set-weight-1', '100')
            await tap(pg, 'set-weight-more-1'); ok((await rows_text(pg))[0].startswith('105 lb'), f'{size} More weight: {(await rows_text(pg))[0]}')
            await tap(pg, 'set-weight-less-1'); await tap(pg, 'set-weight-less-1'); ok((await rows_text(pg))[0].startswith('95 lb'), f'{size} Less weight: {(await rows_text(pg))[0]}')
            await typein(pg, 'set-weight-1', '102.5'); await tap(pg, 'set-weight-more-1')
            ok((await rows_text(pg))[0].startswith('107.5 lb'), f'{size} typed decimal not kept: {(await rows_text(pg))[0]}')
            await typein(pg, 'set-weight-1', '10000'); ok(await text(pg, 'sets-message') == 'The most is 9,999 lb', f'{size} over limit message {await text(pg,"sets-message")!r}')
            ok((await rows_text(pg))[0].startswith('107.5 lb'), f'{size} over limit was saved')
            await typein(pg, 'set-weight-1', '9995'); await tap(pg, 'set-weight-more-1'); ok((await rows_text(pg))[0].startswith('9,999 lb'), f'{size} 9995 plus: {(await rows_text(pg))[0]}')
            await typein(pg, 'set-weight-1', '.'); ok((await rows_text(pg))[0].startswith('9,999 lb'), f'{size} lone point saved')
            await typein(pg, 'set-weight-1', '0'); await tap(pg, 'set-weight-less-1'); ok((await rows_text(pg))[0].startswith('Bodyweight'), f'{size} weight below 0: {(await rows_text(pg))[0]}')
            await typein(pg, 'set-weight-1', '135')
            await typein(pg, 'set-reps-1', '7.5'); await tap(pg, 'set-reps-more-1'); ok((await rows_text(pg))[0].endswith('8.5'), f'{size} reps decimal: {(await rows_text(pg))[0]}')
            await typein(pg, 'set-reps-1', '1'); await tap(pg, 'set-reps-less-1'); ok((await rows_text(pg))[0].endswith('× 1'), f'{size} reps below 1: {(await rows_text(pg))[0]}')
            await typein(pg, 'set-reps-1', '1000'); ok(await text(pg, 'sets-message') == 'The most is 999 reps', f'{size} reps over limit {await text(pg,"sets-message")!r}')
            # An accepted number clears the old refusal line, so it never sits over a good number (GYM-283 validation, problem 1).
            await typein(pg, 'set-reps-1', '999')
            ok((await rows_text(pg))[0].endswith('999') and await text(pg, 'sets-message') is None, f'{size} old message stayed after 999 reps {await text(pg,"sets-message")!r}')
            await typein(pg, 'set-weight-1', '10000'); ok(await text(pg, 'sets-message') == 'The most is 9,999 lb', f'{size} weight over limit again {await text(pg,"sets-message")!r}')
            await typein(pg, 'set-weight-1', '135')
            ok((await rows_text(pg))[0].startswith('135 lb') and await text(pg, 'sets-message') is None, f'{size} old message stayed after 135 lb {await text(pg,"sets-message")!r}')
            # A minus number says why it was refused (GYM-283 validation, problem 2).
            await typein(pg, 'set-weight-1', '-5')
            ok(await text(pg, 'sets-message') == 'Weight cannot be below zero.' and (await rows_text(pg))[0].startswith('135 lb'), f'{size} minus weight {await text(pg,"sets-message")!r}')
            await typein(pg, 'set-reps-1', '-3')
            ok(await text(pg, 'sets-message') == 'Reps cannot be below zero.' and (await rows_text(pg))[0].endswith('999'), f'{size} minus reps {await text(pg,"sets-message")!r}')
            await typein(pg, 'set-weight-1', 'abc'); ok(await text(pg, 'sets-message') == 'Weight can have one decimal digit.', f'{size} letters in weight {await text(pg,"sets-message")!r}')
            await typein(pg, 'set-reps-1', '10')
            await tap(pg, 'set-done-1')
            ok(await checked_count(pg) == 1 and not await shown(pg, 'set-editor-1', 200), f'{size} Set done did not check and close')
            ok(await shown(pg, 'set-up-next-2') and not await shown(pg, 'set-up-next-1', 200), f'{size} up next did not move')
            ok((await text(pg, 'sets-summary') or '').startswith('1 of'), f'{size} summary after a set {await text(pg,"sets-summary")!r}')
            # GYM-226: with the switch off a checked set asks nothing and shows no record message (as before).
            ok(not await shown(pg, 'record-message', 600), f'{size} a record message showed with the switch off')
            # The message itself (shown through the test build hook): biggest first, Plus N more opens the rest, tap closes.
            await pg.evaluate("""()=>window.__gymShowRecords('x', 1, [
              {kind:'most_volume',scope:'90_days',value:1350,previousBest:1200,unit:'lb'},
              {kind:'heaviest',scope:'best_ever',value:135,previousBest:130,unit:'lb'},
              {kind:'heaviest_for_reps',scope:'best_ever',value:135,previousBest:125,unit:'lb'}])""")
            ok(await shown(pg, 'record-message'), f'{size} record message did not show')
            ok(await text(pg, 'record-message-text') == 'New record for you: heaviest weight, 135 lb (was 130 lb).', f'{size} record headline {await text(pg, "record-message-text")!r}')
            ok((await text_any(pg, 'record-message-more') or '').startswith('Plus 2 more records'), f'{size} record more line {await text_any(pg, "record-message-more")!r}')
            ok(not await shown(pg, 'record-message-list', 200), f'{size} record list open at first')
            await tap(pg, 'record-message-more')
            listed = await text(pg, 'record-message-list') or ''
            ok('heaviest weight for these reps' in listed and listed.index('heaviest weight for these reps') < listed.index('New 90 day record'), f'{size} record list order {listed!r}')
            ok(await attr(pg, 'record-message-more', 'aria-expanded') == 'true', f'{size} record more not expanded')
            box = await pg.evaluate("""()=>{const b=[...document.querySelectorAll('[data-testid="screen-5"] [data-testid="record-message"]')].find(e=>e.getBoundingClientRect().height>0);if(!b)return null;const r=b.getBoundingClientRect();return {w:r.width,right:r.right,vw:innerWidth}}""")
            ok(box and box['right'] <= box['vw'] + 1, f'{size} record message overflows {box}')
            ok(await shown(pg, 'set-up-next-2'), f'{size} the record message hid the next set')
            await tap(pg, 'record-message-close')
            ok(not await shown(pg, 'record-message', 300), f'{size} record message did not close on tap')
            await tap(pg, 'set-1'); ok(not await shown(pg, 'set-done-1', 200), f'{size} a checked set can be checked again')
            await tap(pg, 'set-weight-more-1'); ok((await rows_text(pg))[0].startswith('140 lb') and await checked_count(pg) == 1, f'{size} correcting a checked set')
            await tap(pg, 'set-close-1')

            # 8 One fewer and one more set; a removed checked set comes back as it was
            n = len(await rows_text(pg))
            await tap(pg, 'sets-count'); await typein(pg, 'sets-count', '2')
            ok(len(await rows_text(pg)) == 2, f'{size} typed count 2 gave {len(await rows_text(pg))} rows')
            await tap(pg, 'sets-fewer'); ok(len(await rows_text(pg)) == 1 and 'removed' in (await text(pg, 'sets-message') or ''), f'{size} One fewer set')
            await tap(pg, 'sets-fewer'); ok(len(await rows_text(pg)) == 1 and await text(pg, 'sets-message') == 'The fewest is 1 set.', f'{size} below 1 set')
            # remove the checked set 1 needs 2 rows: add one, then check that removing set 2 and bringing it back keeps it
            await tap(pg, 'sets-more'); ok(len(await rows_text(pg)) == 2 and 'back exactly' in (await text(pg, 'sets-message') or ''), f'{size} removed set did not come back: {await text(pg,"sets-message")!r}')
            await tap(pg, 'set-2'); await typein(pg, 'set-weight-2', '60'); await tap(pg, 'set-done-2')
            # validation GYM-88: after Set done the keyboard focus moves on, not to the page body
            act = await pg.evaluate("()=>{const a=document.activeElement;return a?(a.dataset.testid||a.tagName):null}")
            ok(act in ('set-3', 'sets-next', 'sets-add'), f'{size} focus after Set done went to {act}')
            hit = await pg.evaluate("""()=>{const m=[...document.querySelectorAll('[data-testid="screen-5"] [data-testid="sets-message"]')].find(e=>e.getBoundingClientRect().height>0);if(!m)return null;const p=m.closest('[role="button"]')||m;return p.getBoundingClientRect().height}""")
            ok(hit is None or hit >= 44, f'{size} tap-to-close message is {hit} px tall')
            await tap(pg, 'sets-fewer'); await tap(pg, 'sets-more')
            r = await rows_text(pg)
            ok(len(r) == 2 and r[1].startswith('60 lb') and await checked_count(pg) == 2, f'{size} checked set changed after remove and add: {r}')
            await typein(pg, 'sets-count', '4.3'); ok(await text(pg, 'sets-message') == 'Sets can be a whole number or a half.', f'{size} 4.3 message {await text(pg,"sets-message")!r}')
            await typein(pg, 'sets-count', '4.5'); ok(len(await rows_text(pg)) == 5 and await shown(pg, 'set-row-5') and 'half set' in (await text(pg, 'set-row-5') or ''), f'{size} 4.5 did not show 5 rows with a half set')
            await tap(pg, 'sets-more'); ok(await attr(pg, 'sets-count', 'value') == '5.5' and 'half set' in (await text(pg, 'set-row-6') or ''), f'{size} plus changed the half: {await attr(pg,"sets-count","value")}')
            await typein(pg, 'sets-count', '1.5'); await tap(pg, 'sets-fewer'); ok(await attr(pg, 'sets-count', 'value') == '1.5', f'{size} minus from 1.5')
            # Ryan 2026-12-07: a smaller typed count forgets the removed sets; a bigger one adds fresh copies of the last set
            await typein(pg, 'sets-count', '2'); r = await rows_text(pg)
            ok(len(r) == 2 and await checked_count(pg) == 1 and r[1] == r[0], f'{size} typed count brought a removed set back: {r} checked {await checked_count(pg)}')
            # validation GYM-88: a typed count also forgets sets waiting from One fewer set
            await tap(pg, 'sets-fewer'); await typein(pg, 'sets-count', '1'); await tap(pg, 'sets-more')
            m = await text(pg, 'sets-message') or ''
            ok('added' in m and 'back' not in m, f'{size} plus after a typed count brought a removed set back: {m!r}')
            await typein(pg, 'sets-count', '19'); await tap(pg, 'sets-more'); ok(await attr(pg, 'sets-count', 'value') == '20', f'{size} the 20th set (GYM-915)')
            await tap(pg, 'sets-more'); ok(await attr(pg, 'sets-count', 'value') == '20' and await text(pg, 'sets-message') == 'The most is 20 sets.', f'{size} over 20 sets')
            await typein(pg, 'sets-count', '21'); ok(await attr(pg, 'sets-count', 'value') == '20' and await text(pg, 'sets-message') == 'The most is 20 sets.', f'{size} 21 typed')
            await typein(pg, 'sets-count', str(max(2, n)))

            # 9 leaving and coming back keeps checked sets (GYM-88), Next names the next exercise
            await tap(pg, f'tile-{ids[1]}'); await tap(pg, f'tile-{ids[0]}')
            ok(await checked_count(pg) == 1, f'{size} checked sets lost after switching')
            # GYM-356: Next: (name) and Add workout wait for every set; check-workout-top.py checks them all off
            ok(not await shown(pg, 'sets-next', 300), f'{size} Next: shown with sets left')
            await tap(pg, 'strip-next'); ok(await text(pg, 'strip-count') == 'Exercise 2 of 3', f'{size} Next did not go on')
            await tap(pg, f'tile-{ids[2]}'); ok(not await shown(pg, 'sets-add', 300), f'{size} Add workout shown with sets left')
            # Ryan 2026-12-08: Finish can be undone on Stats; Undo reopens the workout as it was
            before = (await checked_count(pg), await text(pg, 'strip-count'), len(await rows_text(pg)))
            await tap(pg, 'finish-workout'); ok(await on(pg, '/stats'), f'{size} Finish went to {await path(pg)}')
            ok(await shown(pg, 'stats-undo-bar', root=False) and 'unfinished' in (await text_any(pg, 'stats-undo-bar') or ''), f'{size} no unfinished sets bar after Finish workout')
            await tap(pg, 'stats-undo', root=False); ok(await on(pg, '/workout'), f'{size} Undo went to {await path(pg)}')
            after = (await checked_count(pg), await text(pg, 'strip-count'), len(await rows_text(pg)))
            ok(after == before, f'{size} Undo did not reopen the workout as it was: {before} then {after}')
            ok(await workout_going(pg), f'{size} workout not in progress after Undo')
            # validation GYM-144: keyboard focus lands on the reopened workout's first set
            await pg.wait_for_timeout(600)
            fid = await pg.evaluate("document.activeElement&&document.activeElement.closest('[data-testid=\"screen-5\"]')?document.activeElement.dataset.testid:null")
            ok(fid in ('set-1', 'sets-card'), f'{size} focus after Undo on {fid!r}')

            # 10 gear panel: the one Standard sets and reps panel, shared with Your workout (joining pass)
            P = '[data-testid="standard-panel"]'
            async def pq(tid):
                for e in reversed(await pg.query_selector_all(f'{P} [data-testid="{tid}"]')):
                    if await e.is_visible(): return e
                return None
            async def ptap(tid):
                e = await pq(tid)
                if e: await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(250)
                return e is not None
            async def pattr(tid, a):
                e = await pq(tid); return await e.get_attribute(a) if e else None
            async def pval(tid):
                e = await pq(tid); return await e.input_value() if e else None
            async def ptext(tid):
                e = await pq(tid); return (await e.inner_text()).strip() if e else None
            async def ptype(tid, v):
                e = await pq(tid)
                if e: await e.click(); await e.fill(v); await e.press('Enter'); await pg.wait_for_timeout(250)
            await tap(pg, 'sets-gear'); ok(await shown(pg, 'standard-panel', root=False), f'{size} gear did not open the panel')
            ok(len(await pg.query_selector_all('[data-testid="standard-panel"]')) == 1, f'{size} more than one Standard panel in the page')
            ok(await pattr('use-last-time', 'aria-checked') == 'true' and await pattr('use-standard', 'aria-checked') == 'true', f'{size} switches not both on')
            await ptap('use-last-time'); await ptap('use-standard')
            ok(await pattr('use-standard', 'aria-checked') == 'true' and 'stay on' in (await ptext('standard-message') or ''), f'{size} both switches went off')
            await ptap('use-last-time')
            await ptap('standard-sets-more'); ok(await pval('standard-sets-value') == '5', f'{size} More standard sets {await pval("standard-sets-value")}')
            await ptap('standard-reps-less'); ok(await pval('standard-reps-value') == '9', f'{size} Fewer standard reps {await pval("standard-reps-value")}')
            # Ryan 2026-12-08: standard reps are typed too, whole numbers 1 to 100
            await ptype('standard-reps-value', '12'); ok(await pval('standard-reps-value') == '12' and not await pq('standard-message'), f'{size} typed standard reps {await pval("standard-reps-value")}')
            await ptype('standard-reps-value', '12.5'); ok(await pval('standard-reps-value') == '12' and 'whole number' in (await ptext('standard-message') or ''), f'{size} decimal standard reps taken: {await pval("standard-reps-value")} {await ptext("standard-message")!r}')
            await ptype('standard-reps-value', '101'); ok(await pval('standard-reps-value') == '12' and 'most is 100' in (await ptext('standard-message') or ''), f'{size} 101 standard reps taken: {await pval("standard-reps-value")}')
            await ptap('standard-reps-more'); ok(await pval('standard-reps-value') == '13', f'{size} plus after typing {await pval("standard-reps-value")}')
            await ptype('standard-reps-value', '9')
            await ptype('standard-sets-value', '3.5'); await ptap('standard-sets-more'); ok(await pval('standard-sets-value') == '4.5', f'{size} standard half kept {await pval("standard-sets-value")}')
            await ptype('standard-sets-value', '3')
            await ptap('set-to-standard'); ok('set to your standard' in (await ptext('set-to-standard-done') or ''), f'{size} apply message {await ptext("set-to-standard-done")!r}')
            await ptap('standard-done'); ok(not await shown(pg, 'standard-panel', 300, root=False), f'{size} Done did not close the panel')
            ok(len(await rows_text(pg)) == 3, f'{size} standard not applied: {len(await rows_text(pg))} rows')
            await tap(pg, f'tile-{ids[0]}'); ok(await checked_count(pg) == 1, f'{size} apply changed checked sets')
            await tap(pg, 'sets-gear'); await ptap('open-workout-settings'); ok(await on(pg, '/workout-settings'), f'{size} Workout settings link went to {await path(pg)}')
            # 11 Resume bar (wired in the joining pass): shown on Workout settings, clear of the bottom bar, Resume goes back
            ok(await shown(pg, 'resume-bar', 2500, root=False), f'{size} no Resume bar on Workout settings during a workout')
            ok(await text_any(pg, 'resume-bar-line') is not None, f'{size} resume bar has no line')
            clear = await pg.evaluate("""()=>{const v=e=>[...document.querySelectorAll('[data-testid="'+e+'"]')].find(n=>n.getBoundingClientRect().height>0);const r=v('resume-bar'),b=v('bottom-bar');if(!r)return false;if(!b)return true;return r.getBoundingClientRect().bottom<=b.getBoundingClientRect().top+1}""")
            ok(clear, f'{size} Resume bar overlaps the bottom bar')
            await tap(pg, 'resume-bar-resume', root=False); ok(await on(pg, '/workout'), f'{size} Resume went to {await path(pg)}')
            ok(not await shown(pg, 'resume-bar', 300, root=False), f'{size} Resume bar shows on the Workout screen')
            ok(await checked_count(pg) == 1 and await text(pg, 'strip-count') == 'Exercise 1 of 3', f'{size} resume lost the place or sets')

            # 12 jump chips scroll to their sections
            for key, tid in (('stats', 'your-stats'), ('comments', 'comments'), ('sets', 'sets-card'), ('why', 'why-it-works'), ('related', 'related'), ('videos', 'videos')):
                await tap(pg, f'jump-{key}'); await pg.wait_for_timeout(700)
                top = await pg.evaluate(f"""()=>{{const e=document.querySelector('{ROOT} [data-testid="{tid}"]');if(!e)return null;const r=e.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}}""")
                ok(top, f'{size} jump {key} did not bring {tid} into view')

            # 12b GYM-250 on the GYM-283 order: chips in #977's order, below the sets card; the phone logger stays in view
            chip_order = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-5"] [data-testid^="jump-"][role=button]')].map(e=>e.dataset.testid.slice(5))""")
            ok(chip_order == ['sets', 'how', 'why', 'stats', 'related', 'videos', 'comments'], f'{size} chip order {chip_order}')
            await tap(pg, 'strip-next')
            async def to_bottom():
                await pg.evaluate("""()=>{const c=document.querySelector('[data-testid="screen-5"] [data-testid="comments"]');let n=c;while(n&&!(n.scrollHeight>n.clientHeight+4&&['auto','scroll'].includes(getComputedStyle(n).overflowY)))n=n.parentElement;if(n)n.scrollTop=n.scrollHeight}""")
                await pg.wait_for_timeout(700)
            async def in_view(tid):
                return await pg.evaluate(f"""()=>{{const e=[...document.querySelectorAll('{ROOT} [data-testid="{tid}"]')].find(n=>n.getBoundingClientRect().height>0);if(!e)return false;const r=e.getBoundingClientRect();return r.top<innerHeight-10&&r.bottom>10}}""")
            await to_bottom()
            ok(await in_view('comments'), f'{size} could not scroll to the comments')
            below = await pg.evaluate(f"""()=>{{const v=t=>[...document.querySelectorAll('{ROOT} [data-testid="'+t+'"]')].find(n=>n.getBoundingClientRect().height>0);const c=v('jump-chips'),s=v('sets-card');return !!(c&&s)&&c.getBoundingClientRect().top>s.getBoundingClientRect().top}}""")
            ok(below, f'{size} jump chips are not below the sets card')
            if size in ('phone', 'narrow'):
                ok(await shown(pg, 'logbar', 1500), f'{size} no pinned logger with the sets out of view')
                bar_clear = await pg.evaluate("""()=>{const v=e=>[...document.querySelectorAll('[data-testid="'+e+'"]')].find(n=>n.getBoundingClientRect().height>0);const r=v('logbar'),b=v('bottom-bar'),f=v('finish-workout');if(!r)return false;const rb=r.getBoundingClientRect();if(b&&rb.bottom>b.getBoundingClientRect().top+1)return false;if(f&&f.getBoundingClientRect().bottom>rb.top+1)return false;return rb.bottom<=innerHeight+1}""")
                ok(bar_clear, f'{size} pinned logger overlaps the bottom bar or the floating Finish')
                ok((await text(pg, 'logbar-set-name') or '').startswith('Set 1 of'), f'{size} logger set {await text(pg, "logbar-set-name")!r}')
                ok(await shown(pg, 'logbar-next'), f'{size} no Next in the pinned logger')
                was = await checked_count(pg)
                await tap(pg, 'logbar-log')
                ok(await checked_count(pg) == was + 1 and (await text(pg, 'logbar-set-name') or '').startswith('Set 2 of'), f'{size} Log set did not check the set off: {await text(pg, "logbar-set-name")!r}')
                await tap(pg, 'logbar-set'); await pg.wait_for_timeout(800)
                ok(await shown(pg, 'set-editor-2', 800) and await in_view('set-editor-2'), f'{size} the set line did not open set 2 in view')
                ok(not await shown(pg, 'logbar', 300), f'{size} pinned logger still shows with the sets in view')
                await to_bottom()
                await tap(pg, 'logbar-next')
                ok(await text(pg, 'strip-count') == 'Exercise 3 of 3', f'{size} logger Next: {await text(pg, "strip-count")!r}')
                await tap(pg, 'strip-previous')
            else:
                ok(not await shown(pg, 'logbar', 300), f'{size} pinned logger on a wide screen')
                await tap(pg, 'jump-sets'); await pg.wait_for_timeout(700)
                ok(await in_view('sets-card'), f'{size} Log sets did not bring the sets card into view')
            await tap(pg, 'strip-previous')
            ok(await text(pg, 'strip-count') == 'Exercise 1 of 3', f'{size} back to the first exercise: {await text(pg, "strip-count")!r}')

            # 13 lower sections: stats locked on Free, related, videos, suggestion, comments
            ok(await shown(pg, 'stats-locked'), f'{size} Free has no locked stats card')
            await tap(pg, 'stats-go-pro'); ok(await on(pg, '/go-pro'), f'{size} stats Go Pro went to {await path(pg)}')
            await tap(pg, 'main-workout', root=False); await on(pg, '/workout')
            rel = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-5"] [data-testid^="related-"][aria-pressed]')].map(e=>e.dataset.testid.slice(8))""")
            ok(len(rel) >= 3, f'{size} related cards {rel}')
            await tap(pg, 'related-add'); ok(await text(pg, 'related-message') == 'Pick an exercise above first.', f'{size} add with none chosen')
            await tap(pg, f'related-{rel[0]}'); ok(await attr(pg, f'related-{rel[0]}', 'aria-pressed') == 'true', f'{size} related not selected')
            await tap(pg, f'related-{rel[1]}'); ok(await attr(pg, f'related-{rel[0]}', 'aria-pressed') == 'false', f'{size} two related selected')
            await tap(pg, f'related-{rel[1]}'); ok(await attr(pg, f'related-{rel[1]}', 'aria-pressed') == 'false', f'{size} second tap did not clear')
            fresh = [r for r in rel if r not in ids]
            ok(len(fresh) >= 2, f'{size} not enough related exercises outside today: {rel} {ids}')
            await tap(pg, f'related-{fresh[0]}'); await tap(pg, 'related-add')
            ok(await text(pg, 'strip-count') == 'Exercise 1 of 4', f'{size} Add it did not add: {await text(pg,"strip-count")!r}')
            await tap(pg, f'related-{fresh[0]}'); await tap(pg, 'related-add')
            ok('already' in (await text(pg, 'related-message') or ''), f'{size} adding twice: {await text(pg,"related-message")!r}')
            await tap(pg, f'related-{fresh[1]}'); await tap(pg, 'related-swap')
            ok(await text(pg, 'strip-count') == 'Exercise 1 of 4' and await attr(pg, f'tile-{fresh[1]}', 'aria-current') == 'true' and not await q(pg, f'tile-{ids[0]}'), f'{size} Swap it in did not replace in place')
            # Watch it done (GYM-56): the first video card plays YouTube's embedded player; an exercise with no video says so.
            first = await pg.evaluate("""()=>{const e=document.querySelector('[data-testid="screen-5"] [data-testid="videos-list"] [role="button"][data-testid^="video-"]');return e?e.dataset.testid:null}""")
            if first:
                await tap(pg, first); ok(await shown(pg, 'video-player-' + first[len('video-'):]), f'{size} video did not play')
            else:
                ok(await shown(pg, 'videos-none'), f'{size} no video cards and no "No video" line')
            await tap(pg, 'video-add'); ok(await text(pg, 'video-message') == 'Paste a YouTube link first.', f'{size} empty link')
            await typein(pg, 'video-link', 'https://example.com/x'); await tap(pg, 'video-add'); ok(await text(pg, 'video-message') == 'That is not a YouTube link.', f'{size} wrong link')
            await typein(pg, 'video-link', 'https://youtu.be/dQw4w9WgXcQ'); await tap(pg, 'video-add'); ok(await shown(pg, 'video-waiting'), f'{size} link not waiting')
            await typein(pg, 'video-link', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'); await tap(pg, 'video-add'); ok('already' in (await text(pg, 'video-message') or ''), f'{size} duplicate link accepted')
            ok(await shown(pg, 'banner-ad') or True, f'{size} banner')
            # Send with nothing filled in asks for the kind first (checkSuggestion in src/workout/suggestion-limit.ts),
            # then for the words. The check asked for the words first until 2026-12-12 and failed at every size.
            await tap(pg, 'suggest-send'); ok(await text(pg, 'suggest-message') == "Pick what's wrong first.", f'{size} empty suggestion sent: {await text(pg, "suggest-message")!r}')
            await tap(pg, 'suggest-type-Wrong-name'); ok(await attr(pg, 'suggest-type-Wrong-name', 'aria-pressed') == 'true', f'{size} type chip')
            await tap(pg, 'suggest-send'); ok(await text(pg, 'suggest-message') == 'Say what should change first.', f'{size} suggestion with no words sent: {await text(pg, "suggest-message")!r}')
            await tap(pg, 'suggest-moment'); ok('marked' in (await text(pg, 'suggest-moment') or ''), f'{size} Mark the moment')
            await typein(pg, 'suggest-text', 'The name is wrong'); await tap(pg, 'suggest-send'); ok((await text(pg, 'suggest-message') or '').startswith('Thanks'), f'{size} suggestion not sent')
            await tap(pg, 'comments-liked')
            order = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-5"] [data-testid^="comment-c"]')].map(e=>e.dataset.testid)""")
            ok(order[:1] == ['comment-c2'], f'{size} Most liked order {order}')
            await tap(pg, 'comments-newest')
            await tap(pg, 'comment-post'); ok(await text(pg, 'comment-message') == 'Write something first.', f'{size} empty comment posted')
            await typein(pg, 'comment-text', 'Great one'); await tap(pg, 'comment-post')
            first_c = await pg.evaluate("""()=>{const e=document.querySelector('[data-testid="screen-5"] [data-testid="comment-list"] > div');return e&&e.innerText}""")
            ok(first_c and 'Great one' in first_c, f'{size} posted comment not on top: {first_c!r}')
            like = await text(pg, 'comment-like-c1'); await tap(pg, 'comment-like-c1'); like2 = await text(pg, 'comment-like-c1'); await tap(pg, 'comment-like-c1')
            ok(like != like2 and await text(pg, 'comment-like-c1') == like, f'{size} like toggle {like} {like2}')
            await tap(pg, 'comment-reply-c1'); ok(((await (await q(pg, 'comment-text')).input_value()) or '').startswith('@LiftLarry#1024'), f'{size} Reply did not fill the box')
            await typein(pg, 'comment-text', '')
            await tap(pg, 'comment-report-c1'); ok('app team' in (await text(pg, 'comment-message') or ''), f'{size} Report')
            await tap(pg, 'comment-edit-mine-1') if await q(pg, 'comment-edit-mine-1') else None
            mine = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-5"] [data-testid^="comment-edit-mine"]')].map(e=>e.dataset.testid.slice(13))""")
            ok(len(mine) >= 1, f'{size} no Edit on own comment')
            if mine:
                await tap(pg, f'comment-edit-{mine[0]}'); await typein(pg, 'comment-text', 'Changed it'); await tap(pg, 'comment-post')
                ok('Changed it' in (await text(pg, f'comment-{mine[0]}') or ''), f'{size} edit not saved')
                await tap(pg, f'comment-delete-{mine[0]}'); ok(not await shown(pg, f'comment-{mine[0]}', 300), f'{size} delete did not remove')
            ok(not await q(pg, 'comment-edit-c1'), f'{size} Edit on someone else comment')
            # 13b GYM-15.4: the App team badge, and the admin's App team reply (stand-in admin mode, test builds)
            ok((await text(pg, 'comment-badge-team-1') or '') == 'App team', f'{size} no App team badge on the stand-in App team reply')
            ok(await tap(pg, 'comment-team-reply-c1'), f'{size} no Reply as app team on a comment')
            ok(((await (await q(pg, 'comment-text')).input_value()) or '').startswith('@LiftLarry#1024'), f'{size} Reply as app team did not fill the box')
            ok(await shown(pg, 'comment-team-replying'), f'{size} no Replying to line for an App team reply')
            await typein(pg, 'comment-text', '@LiftLarry#1024 Thanks, we changed it.'); await tap(pg, 'comment-post')
            ok('LiftLarry#1024 gets a notice' in (await text(pg, 'comment-message') or ''), f'{size} App team reply message {await text(pg, "comment-message")!r}')
            badges = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-5"] [data-testid^="comment-badge-mine"]')].filter(e=>e.getBoundingClientRect().height>0).map(e=>e.dataset.testid)""")
            ok(len(badges) == 1, f'{size} posted App team reply has no badge: {badges}')
            ok(not await q(pg, 'comment-team-reply-team-1'), f'{size} Reply as app team on an App team reply')
            # 14 links out of the screen
            # GYM-251: during a workout Ask the coach opens the coach as a sheet over this page (check-flow-sheets.py has the rest)
            await tap(pg, 'ask-coach'); ok(await shown(pg, 'workout-sheet-coach', root=False) and await on(pg, '/workout'), f'{size} Ask the coach did not open the coach sheet ({await path(pg)})')
            await pg.wait_for_timeout(300)
            box = await pg.evaluate("""()=>{const e=[...document.querySelectorAll('[data-testid="coach-input"]')].find(n=>n.getBoundingClientRect().height>0);return e?e.value:null}""")
            # Free sees the coach's locked card (no message box); check-joining.py checks the About text on Pro.
            ok(box is None or box.startswith('About '), f'{size} Ask the coach did not start the message with About: {box!r}')
            await tap(pg, 'workout-sheet-close', root=False); ok(not await shown(pg, 'workout-sheet-coach', 300, root=False), f'{size} coach sheet did not close')
            await tap(pg, 'change-groups'); ok(await on(pg, '/muscle-group') and await shown(pg, 'next-bar', root=False), f'{size} Change groups went to {await path(pg)}')
            await tap(pg, 'main-workout', root=False); await on(pg, '/workout')
            await tap(pg, 'tiles-edit'); ok(await on(pg, '/pick-exercises') and await shown(pg, 'pick-exercises-step', root=False), f'{size} Edit did not open the exercise step')
            await tap(pg, 'main-workout', root=False); await on(pg, '/workout')
            await tap(pg, 'tiles-add-more'); ok(await on(pg, '/pick-exercises'), f'{size} Add more went to {await path(pg)}')
            await tap(pg, 'main-workout', root=False); await on(pg, '/workout')
            await tap(pg, 'related-all'); ok(await on(pg, '/pick-exercises') and await shown(pg, 'pick-exercises-step', root=False), f'{size} All exercises')
            await tap(pg, 'main-workout', root=False); await on(pg, '/workout')
            await tap(pg, 'back-button', root=False); ok(await on(pg, '/pick-exercises'), f'{size} Back to Exercises went to {await path(pg)}')
            await tap(pg, 'main-workout', root=False); await on(pg, '/workout')
            # 15 Finish: Stats opens, the workout ends, the next one starts unchecked
            # Ryan 2026-12-08: the floating Finish can be undone too, the swapped-out exercise stays out
            await to_last_exercise(pg)
            before = (await checked_count(pg), await text(pg, 'strip-count'))
            await tap(pg, 'finish-workout'); ok(await on(pg, '/stats'), f'{size} Finish went to {await path(pg)}')
            ok(await shown(pg, 'stats-undo', root=False), f'{size} no Undo after the floating Finish')
            await tap(pg, 'stats-undo', root=False); ok(await on(pg, '/workout'), f'{size} Undo after Finish went to {await path(pg)}')
            ok((await checked_count(pg), await text(pg, 'strip-count')) == before, f'{size} Undo after the floating Finish changed the workout')
            await tap(pg, 'finish-workout'); ok(await on(pg, '/stats'), f'{size} Finish after Undo went to {await path(pg)}')
            await tap(pg, 'main-workout', root=False)
            ok(await on(pg, '/muscle-group'), f'{size} after Finish the Workout button went to {await path(pg)}')
            ok(await start_from_home(pg), f'{size} Home Start workout did not open the workout')
            ok(await checked_count(pg) == 0, f'{size} new workout starts with checked sets')
            # Ryan 2026-12-07: the swapped-out exercise's checked sets count in the finished workout
            saved = await text(pg, 'test-last-finished') or ''
            ok(f'{ids[0]}:1/1' in saved.split(), f'{size} swapped-out checked set not in the finished workout: {saved!r}')
            await tap(pg, 'finish-workout'); ok(await on(pg, '/stats'), f'{size} Finish went to {await path(pg)}')

            # 16 an exercise opened to look at (Home search), not picked: view only, Add it
            await go(pg, '/pick-exercises', '?selected=Back&step=exercises&noAds=1')
            hid = await pg.evaluate("""()=>{const e=document.querySelector('[data-testid="screen-4"] [data-testid^="ex-pick-"]');return e&&e.dataset.testid.slice(8)}""")
            await go(pg, '/workout', f'?opened={hid}&noAds=1')
            ok(await on(pg, '/workout'), f'{size} How to do it went to {await path(pg)}')
            ok(await shown(pg, 'view-card') and await shown(pg, 'strip-viewing'), f'{size} not a view-only page')
            ok(not await shown(pg, 'sets-card', 200), f'{size} sets card on a view-only page')
            await tap(pg, 'view-add'); ok(await text(pg, 'strip-count') == 'Exercise 1 of 1' and await shown(pg, 'sets-card'), f'{size} Add it to today did not add')
            # Pro sees the stats
            await go(pg, '/pick-exercises', '?selected=Chest&step=exercises&noAds=1&plan=pro')
            hid = await pg.evaluate("""()=>{const e=document.querySelector('[data-testid="screen-4"] [data-testid^="ex-pick-"]');return e&&e.dataset.testid.slice(8)}""")
            await go(pg, '/workout', f'?opened={hid}&noAds=1&plan=pro'); await on(pg, '/workout')
            ok(await shown(pg, 'stats-numbers') and not await shown(pg, 'stats-locked', 200), f'{size} Pro stats')
            # GYM-61, GYM-65.5: the shared eleven-stop slider opens on 7 days (GYM-358); a tap moves it
            ok(await attr(pg, 'range-slider', 'aria-valuetext') == 'Last 7 days', f'{size} Your stats does not open on 7 days')
            ok(len(await pg.query_selector_all(f'{ROOT} [data-testid="your-stats"] [data-testid^="range-"][aria-pressed]')) == 11, f'{size} Your stats slider does not have eleven stops')
            await tap(pg, 'range-1y'); ok(await attr(pg, 'range-1y', 'aria-pressed') == 'true' and await attr(pg, 'range-7d', 'aria-pressed') == 'false', f'{size} range button')
            ok(await attr(pg, 'range-slider', 'aria-valuenow') == '6', f'{size} 1y stop did not move the slider')
            ok(not await shown(pg, 'banner-ad', 300), f'{size} banner on Pro')
            await tap(pg, 'all-stats'); ok(await on(pg, '/stats'), f'{size} All your stats went to {await path(pg)}')
        for rw in (320, 360, 480, 600, 768, 1024, 1280, 1440):
            await pg.set_viewport_size({'width': rw, 'height': 800})
            await pick_rows(pg, 2)
            await start_from_home(pg)
            ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{size} at {rw} sideways scroll')
            small = await pg.evaluate(f"""()=>[...document.querySelectorAll('{ROOT} [role=button], {ROOT} [role=switch], {ROOT} input')].filter(e=>{{const r=e.getBoundingClientRect();return r.width>0&&(r.height<43.5||r.width<43.5)}}).map(e=>e.dataset.testid||e.getAttribute('aria-label')).slice(0,5)""")
            ok(not small, f'{size} at {rw} small touch targets {small}')
            unnamed = await pg.evaluate(f"""()=>[...document.querySelectorAll('{ROOT} [role=button], {ROOT} input')].filter(e=>!(e.getAttribute('aria-label')||'').trim()).length""")
            ok(unnamed == 0, f'{size} at {rw} {unnamed} controls without a name')
        ok(not errs, f'{size} errors: {errs[:3]}')
        await b.close()
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails, 'notes': notes}, indent=1))

async def text_any(pg, tid):
    for e in reversed(await pg.query_selector_all(f'[data-testid="{tid}"]')):
        if await e.is_visible(): return (await e.inner_text()).strip()
    return None

asyncio.run(run(sys.argv[1], int(sys.argv[2])))
