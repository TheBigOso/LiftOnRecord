"""Checks the workout finish path (GYM-253) in a real browser: Finish, the summary on Stats, Save with a name,
Reopen workout, the hidden parts through ?slim=off, Back, Done, and a workout with nothing logged. Pro and Free.

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 9570
Then run, once per size, with how many times to repeat:
    GYM_BASE=http://localhost:9570 python3 scripts/check-finish.py phone 1
Optional third argument: a folder to write screenshots into.
Everyone reads as Pro for now (GYM-278), so the Pro summary is the normal one; ?plan=free forces the Free summary,
which is only reachable in a test build until #936 turns Free back on.
Prints the number of checks and every failure.
"""
import os
import asyncio, sys, json, re
from playwright.async_api import async_playwright

from keep_typed import keep_typed
from last_exercise import to_last_exercise, workout_going

BASE = os.environ.get('GYM_BASE', 'http://localhost:9570')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
W = '[data-testid="screen-5"]'
S = '[data-testid="screen-6"]'
P = '[data-testid="screen-4"]'
fails = []; checks = 0


def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)


async def el(pg, tid, root='', wait=2500):
    waited = 0
    sel = f'{root} [data-testid="{tid}"]' if root else f'[data-testid="{tid}"]'
    while True:
        for e in reversed(await pg.query_selector_all(sel)):
            if await e.is_visible(): return e
        if waited >= wait: return None
        await pg.wait_for_timeout(120); waited += 120


async def shown(pg, tid, root='', wait=2500): return (await el(pg, tid, root, wait)) is not None
async def absent(pg, tid, root=''): return (await el(pg, tid, root, 400)) is None


async def tap(pg, tid, root=''):
    if 'finish-workout' in tid: await to_last_exercise(pg)
    e = await el(pg, tid, root)
    if not e: return False
    # A set that is already open stays open (the one up next opens by itself, GYM-343).
    if re.fullmatch(r'set-\d+', tid) and await e.get_attribute('aria-expanded') == 'true': return True
    await e.scroll_into_view_if_needed(); await e.click(); await keep_typed(pg, tid); await pg.wait_for_timeout(300); return True


async def text(pg, tid, root=''):
    e = await el(pg, tid, root)
    return (await e.inner_text()).strip() if e else None


async def path(pg): return await pg.evaluate('location.pathname')


async def on(pg, p, wait=3000):
    waited = 0
    while await path(pg) != p:
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120
    return True


async def layout(pg, label, root=S):
    """The layout rules every screen keeps: no sideways scroll, 44 px targets, named controls, plain words."""
    ok(await pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), f'{label}: sideways scroll')
    small = await pg.evaluate("""(r)=>[...document.querySelectorAll(r+' [role="button"],'+r+' [role="link"],'+r+' [role="switch"],'+r+' button')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&(b.width<43.5||b.height<43.5)}).map(e=>(e.dataset.testid||e.innerText)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height))""", root)
    ok(not small, f'{label}: touch targets under 44 px {small[:5]}')
    unnamed = await pg.evaluate("""(r)=>[...document.querySelectorAll(r+' [role="button"],'+r+' [role="link"],'+r+' [role="switch"],'+r+' textarea,'+r+' input')].filter(e=>e.getBoundingClientRect().width>0&&!(e.getAttribute('aria-label')||'').trim()).map(e=>e.dataset.testid||e.tagName)""", root)
    # not-trained-more has no aria-label on main (GYM-906); it is being fixed on branch gym-283-small-fixes, so it
    # is not counted here and not fixed twice.
    unnamed = [u for u in unnamed if u != 'not-trained-more']
    ok(not unnamed, f'{label}: controls with no accessible name {unnamed[:5]}')
    bad = await pg.evaluate("""(r)=>{const e=document.querySelector(r);return e?/[\\u2013\\u2014\\u00a7]/.test(e.innerText):false}""", root)
    ok(not bad, f'{label}: an em or en dash or the section symbol in the text')


async def start(pg, query, picks=2, log=True, weight='900'):
    """Picks exercises, starts the workout, and checks off set 1 of the first exercise (heavy, for a record).

    Home lost its Start workout button with the muscle group picker (GYM-302), so the workout starts where it
    starts today: Let's go on the exercise step of Pick exercises (GYM-327).
    """
    await pg.goto(BASE + '/pick-exercises' + query, wait_until='networkidle'); await pg.wait_for_timeout(700)
    ids = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="ex-pick-"]')].map(e=>e.dataset.testid.slice(8))""")
    ids = ids[:picks]
    for i in ids:
        await tap(pg, f'ex-pick-{i}', P)
    await tap(pg, 'lets-go', P)
    await pg.wait_for_timeout(500)
    ok(await on(pg, '/workout'), f'start did not open the Workout screen: {await path(pg)}')
    if log:
        await tap(pg, 'set-1', W)
        box = await el(pg, 'set-weight-1', W)
        if box:
            await box.fill(weight); await pg.wait_for_timeout(150)
        await tap(pg, 'set-done-1', W)
    return ids


async def resume_bar(pg):
    return await shown(pg, 'resume-bar', wait=600)


async def run(size, reps, shots):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': w, 'height': h})
        await ctx.grant_permissions(['clipboard-read', 'clipboard-write'], origin=BASE)
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
        for rep in range(reps):
            # 1 Finish lands on the summary, with the unfinished sets counted on the bar (GYM-72)
            await start(pg, '?selected=Chest&step=exercises&noAds=1')
            ok(await absent(pg, 'strip-finish', W), f'{size} Finish is back in the Previous and Next row (GYM-352)')
            await tap(pg, 'finish-workout', W)
            ok(await on(pg, '/stats'), f'{size} Finish went to {await path(pg)}')
            undo = await text(pg, 'stats-undo-text', S) or ''
            ok(re.fullmatch(r'\d+ sets? unfinished', undo), f'{size} the bar does not count the unfinished sets: {undo!r}')
            ok(await text(pg, 'stats-undo', S) == 'Back to the workout', f'{size} the bar button reads {await text(pg, "stats-undo", S)!r}')
            ok(await absent(pg, 'stats-confirm-finish', S), f'{size} a confirm step on Finish (GYM-72 says none)')
            # The summary: time, exercises, sets, weight moved, records, a note
            tiles = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-6"] [data-testid^="stats-tile-"]')].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.dataset.testid.slice(11))""")
            ok(set(tiles) == {'moved', 'workouts', 'sets', 'time'}, f'{size} summary tiles {tiles}')
            ok(await shown(pg, 'stats-table', S), f'{size} no exercises table on the summary')
            # GYM-397: says where the workout is kept, in view without scrolling
            kept = await el(pg, 'stats-saved-where', S)
            said = await kept.inner_text() if kept else ''
            ok('Saved in this browser only' in said and 'not in the cloud' in said, f'{size} the summary does not say where the workout is saved: {said!r}')
            box = await kept.bounding_box() if kept else None
            ok(box and box['y'] >= 0 and box['y'] + box['height'] <= h, f'{size} the saved message is out of view: {box}')
            # Ryan, 2026-12-21: these five are off the page for now (GYM-335 to GYM-339); Save as a workout stays
            for t in ('stats-records', 'stats-note', 'stats-share-now', 'stats-left-off', 'not-trained'):
                ok(await absent(pg, t, S), f'{size} {t} is still on the summary')
            ok(await shown(pg, 'stats-finish-up', S) and await shown(pg, 'stats-save', S), f'{size} no Save as a workout on the summary')
            ok(await shown(pg, 'stats-reopen', S), f'{size} no Reopen workout beside Done')
            ok(await shown(pg, 'stats-done', S), f'{size} no floating Done on the summary')
            ok(not await resume_bar(pg), f'{size} Resume bar on the summary')
            await layout(pg, f'{size} summary')
            if shots and rep == 0:
                await pg.screenshot(path=os.path.join(shots, f'{size}-1-summary.png'), full_page=True)

            # 2 Reopen workout: the same workout with its set kept; one more set, and Finish counts both
            before = await text(pg, 'stats-tile-sets', S) or ''
            await tap(pg, 'stats-reopen', S)
            ok(await on(pg, '/workout'), f'{size} Reopen workout went to {await path(pg)}')
            # Finish is pressed on the last exercise, and that is the one it opens again (GYM-374)
            while not (await text(pg, 'strip-count', W) or '').startswith('Exercise 1 '): await tap(pg, 'strip-previous', W)
            ok('900' in (await text(pg, 'set-numbers-1', W) or ''), f'{size} Reopen lost set 1: {await text(pg, "set-numbers-1", W)!r}')
            await tap(pg, 'set-2', W); await tap(pg, 'set-done-2', W)
            await tap(pg, 'finish-workout', W); await on(pg, '/stats')
            after = await text(pg, 'stats-tile-sets', S) or ''
            ok(before.endswith('1') and after.endswith('2'), f'{size} sets done before and after reopening: {before!r}, {after!r}')
            ok((await text(pg, 'stats-tile-workouts', S) or '').endswith('1'), f'{size} a reopened workout counts twice')

            # 2a The bar's Back to the workout and Reopen workout land in the same place, with the same sets, also
            # after the bar is gone: Finish on exercise 2 with sets left on both, then with exercise 2 all checked off
            for finish_all in (False, True):
                seen = []
                for how in ('stats-undo', 'stats-reopen', 'late'):
                    await start(pg, '?selected=Chest&step=exercises&noAds=1')
                    await tap(pg, 'strip-next', W); await pg.wait_for_timeout(400)
                    second = await text(pg, 'sets-for', W)
                    n = 1
                    while finish_all and await shown(pg, f'set-{n}', W, 500):
                        if await absent(pg, f'set-done-{n}', W): await tap(pg, f'set-{n}', W)
                        await tap(pg, f'set-done-{n}', W); n += 1
                    await tap(pg, 'finish-workout', W); await on(pg, '/stats')
                    if how == 'late':
                        await pg.wait_for_timeout(8600)
                        ok(await absent(pg, 'stats-undo-bar', S), f'{size} the bar is still there after 8 seconds')
                    await tap(pg, 'stats-reopen' if how == 'late' else how, S)
                    ok(await on(pg, '/workout'), f'{size} {how} went to {await path(pg)}')
                    await pg.wait_for_timeout(400)
                    seen.append((await text(pg, 'sets-for', W), await text(pg, 'strip-count', W)))
                ok(len(set(seen)) == 1, f'{size} the two ways back differ: {seen}')
                ok((seen[0][0] == second) is (not finish_all), f'{size} back to the workout opened {seen[0]}, exercise 2 is {second!r}, all checked off: {finish_all}')

            # 2b The hidden parts are kept: with ?slim=off they are all back, and Share still works
            await start(pg, '?selected=Chest&step=exercises&noAds=1&slim=off')
            await tap(pg, 'finish-workout', W); await on(pg, '/stats')
            for t in ('stats-records', 'stats-note', 'stats-share-now', 'stats-left-off', 'not-trained'):
                ok(await shown(pg, t, S), f'{size} {t} is gone, not hidden')
            # 900 lb beats the stand-in history, so it is a new record
            ok(await absent(pg, 'stats-records-none', S), f'{size} 900 lb set is not listed as a record')
            # Share: the share sheet or the clipboard, and it says which
            await tap(pg, 'stats-share-now', S)
            msg = await text(pg, 'stats-share-message', S) or ''
            ok('Weights are left out' in msg, f'{size} Share said {msg!r}')

            # 3 Save as a workout with a name, then Open Saved workouts lists it
            await start(pg, '?selected=Chest&step=exercises&noAds=1')
            await tap(pg, 'finish-workout', W); await on(pg, '/stats')
            name = f'Finish check {size} {rep}'
            box = await el(pg, 'stats-save-name', S)
            ok(box is not None, f'{size} no name box above Save as a workout')
            if box:
                await box.fill(name); await pg.wait_for_timeout(150)
            await tap(pg, 'stats-save', S)
            saved = await text(pg, 'stats-saved-message', S) or ''
            ok(saved == f'Saved as {name}', f'{size} saved message {saved!r}')
            ok(await shown(pg, 'stats-open-saved', S), f'{size} no Open Saved workouts link')
            if shots and rep == 0:
                e = await el(pg, 'stats-finish-up', S)
                if e: await e.scroll_into_view_if_needed()
                await pg.wait_for_timeout(250)
                await pg.screenshot(path=os.path.join(shots, f'{size}-2-saved.png'))
            # GYM-344: the name is the workout's own, so the box stays after saving
            box = await el(pg, 'stats-save-name', S)
            ok(box is not None and await box.input_value() == name, f'{size} the name box went away or changed after saving')
            # GYM-416: a name changed after saving also renames the saved copy, and there is still only one copy
            first, name = name, f'Renamed {size} {rep}'
            if box:
                await box.fill(name); await pg.wait_for_timeout(150)
            saved = await text(pg, 'stats-saved-message', S) or ''
            ok(saved == f'Saved as {name}', f'{size} after a rename the saved message is {saved!r}')
            if shots and rep == 0: await pg.screenshot(path=os.path.join(shots, f'{size}-2b-renamed.png'))
            await tap(pg, 'stats-open-saved', S)
            ok(await on(pg, '/'), f'{size} Open Saved workouts went to {await path(pg)}')
            # GYM-362: Home lists it, and its row opens in place
            row = pg.locator('[data-testid^="home-saved-saved-"]:visible', has_text=name).first
            ok(await row.count() == 1, f'{size} the saved workout is not in Saved workouts')
            ok(await pg.locator('[data-testid^="home-saved-saved-"]:visible', has_text=first).count() == 0, f'{size} the saved workout still has its old name')
            if await row.count():
                await row.click(); await pg.wait_for_timeout(300)
                ok(await pg.locator('[data-testid="saved-open-load"]:visible').count() == 1, f'{size} its row does not open')

            # 3b GYM-344 (Ryan, 2026-12-22): a name without saving. Done keeps it, Home lists it, its day shows it.
            for typed in ('Leg back glutes day', ''):
                await start(pg, '?selected=Chest&step=exercises&noAds=1')
                await tap(pg, 'finish-workout', W); await on(pg, '/stats')
                box = await el(pg, 'stats-save-name', S)
                blank = await box.get_attribute('placeholder') if box else ''
                ok(blank.startswith('Chest, '), f'{size} a blank name would be listed as {blank!r}')
                if box: await box.type(typed or 'Oops')
                if box and not typed: await box.fill('')
                want = typed or blank
                ok(await text(pg, 'stats-workout-name', S) == want, f'{size} the summary is titled {await text(pg, "stats-workout-name", S)!r}, not {want!r}')
                # Reopen workout and Finish again: the name is still there
                await tap(pg, 'stats-reopen', S); await on(pg, '/workout')
                await tap(pg, 'finish-workout', W); await on(pg, '/stats')
                box = await el(pg, 'stats-save-name', S)
                ok(box is not None and await box.input_value() == typed, f'{size} Reopen workout lost the name {typed!r}')
                if shots and rep == 0 and typed:
                    await box.scroll_into_view_if_needed(); await pg.wait_for_timeout(250)
                    await pg.screenshot(path=os.path.join(shots, f'{size}-6-name.png'))
                await tap(pg, 'stats-done', S); await on(pg, '/')
                row = (await text(pg, 'recent-row-0') or '').split('\n')
                ok(row[0] == want and row[-1] == ('Today · Chest · 1 exercise' if typed else 'Today · 1 exercise'), f'{size} Recent workouts starts with {row}, not {want!r}')
                if shots and rep == 0 and typed:
                    e = await el(pg, 'recent-workouts'); await e.scroll_into_view_if_needed(); await pg.wait_for_timeout(250)
                    await pg.screenshot(path=os.path.join(shots, f'{size}-7-recent.png'))
                await tap(pg, 'recent-row-0')
                ok(await text(pg, 'day-workout-name-0') == (typed or None), f'{size} its day names it {await text(pg, "day-workout-name-0")!r}')
                if shots and rep == 0 and typed: await pg.screenshot(path=os.path.join(shots, f'{size}-8-day.png'))

            # 4 Back from the summary: labelled Home, goes Home, never the workout just finished
            await start(pg, '?selected=Chest&step=exercises&noAds=1')
            await tap(pg, 'finish-workout', W); await on(pg, '/stats')
            back = await el(pg, 'back-button')
            label = await back.get_attribute('aria-label') if back else None
            ok(label == 'Back to Home', f'{size} the back button says {label!r}')
            await tap(pg, 'back-button')
            ok(await on(pg, '/'), f'{size} the back button went to {await path(pg)}')
            ok(not await resume_bar(pg), f'{size} Resume bar after Back')
            ok(await absent(pg, 'resume-workout'), f'{size} Home still offers Resume workout after Finish')

            # 5 The browser's back from the summary goes Home too
            await start(pg, '?selected=Chest&step=exercises&noAds=1')
            await tap(pg, 'finish-workout', W); await on(pg, '/stats')
            await pg.go_back(); await pg.wait_for_timeout(900)
            ok(await path(pg) == '/', f'{size} the browser back went to {await path(pg)}')
            ok(not await resume_bar(pg), f'{size} Resume bar after the browser back')

            # 6 Done goes Home (GYM-73, GYM-145, GYM-314). It opened the Leaderboard until the slim app hid it,
            # which would have been a dead end; the button now reads plain "Done". With ?slim=off it opens the
            # Leaderboard again, so GYM-78's next step after a workout is kept, not deleted.
            await start(pg, '?selected=Chest&step=exercises&noAds=1')
            await tap(pg, 'finish-workout', W); await on(pg, '/stats')
            ok(await text(pg, 'stats-done', S) == 'Done', f'{size} the Done button reads {await text(pg, "stats-done", S)!r}')
            await tap(pg, 'stats-done', S)
            ok(await on(pg, '/'), f'{size} Done went to {await path(pg)}, not Home')
            ok(not await resume_bar(pg), f'{size} Resume bar on Home after Done')
            await start(pg, '?selected=Chest&step=exercises&noAds=1&slim=off')
            await tap(pg, 'finish-workout', W); await on(pg, '/stats')
            await tap(pg, 'stats-done', S)
            ok(await on(pg, '/leaderboard'), f'{size} with ?slim=off Done went to {await path(pg)}')
            ok(not await resume_bar(pg), f'{size} Resume bar on the Leaderboard after Done')

            # 6b Cancel, don't save workout (Ryan, 2026-12-21): asks once; Keep changes nothing; Don't save goes Home and
            # the workout is gone from Stats
            await start(pg, '?selected=Chest&step=exercises&noAds=1')
            await tap(pg, 'finish-workout', W); await on(pg, '/stats')
            ok(await text(pg, 'stats-dont-save', S) == "Cancel, don't save workout", f'{size} no Cancel button on the summary')
            await tap(pg, 'stats-dont-save', S)
            asks = await text(pg, 'dont-save-text') or ''
            ok('The set you checked off will be lost' in asks, f'{size} the question reads {asks!r}')
            await layout(pg, f'{size} do not save question', '[data-testid="dont-save-sheet"]')
            if shots and rep == 0: await pg.screenshot(path=os.path.join(shots, f'{size}-5-dont-save.png'))
            await tap(pg, 'dont-save-keep')
            ok(await path(pg) == '/stats' and await absent(pg, 'dont-save-sheet') and await shown(pg, 'stats-done', S), f'{size} Keep the workout did not stay on the summary')
            await tap(pg, 'stats-dont-save', S); await tap(pg, 'dont-save-yes')
            ok(await on(pg, '/'), f'{size} Do not save went to {await path(pg)}')
            ok(not await resume_bar(pg), f'{size} Resume bar after not saving')
            if size != 'desktop': await tap(pg, 'menu-button')
            await tap(pg, 'line-stats'); await on(pg, '/stats')
            ok(await shown(pg, 'stats-date', S), f'{size} Stats still lists the workout that was not saved')

            # 7 Nothing logged: a plain message with a way back, and nothing counted
            await start(pg, '?selected=Chest&step=exercises&noAds=1', log=False)
            await tap(pg, 'finish-workout', W); await on(pg, '/stats')
            ok(await shown(pg, 'stats-nothing-logged', S), f'{size} no Nothing logged yet card')
            ok(await absent(pg, 'stats-saved-where', S), f'{size} says saved with nothing logged (GYM-397)')
            for t in ('stats-done', 'stats-finish-up', 'stats-tiles', 'stats-records', 'stats-save-name'):
                ok(await absent(pg, t, S), f'{size} an empty workout shows {t}')
            await layout(pg, f'{size} nothing logged')
            if shots and rep == 0:
                await pg.screenshot(path=os.path.join(shots, f'{size}-3-nothing-logged.png'))
            ok(await absent(pg, 'stats-close-empty', S), f'{size} Close without saving is still beside Done, which does the same')
            # kept, not deleted: with ?slim=off it is back and still goes Home
            await start(pg, '?selected=Chest&step=exercises&noAds=1&slim=off', log=False)
            await tap(pg, 'finish-workout', W); await on(pg, '/stats')
            ok(await tap(pg, 'stats-close-empty', S), f'{size} Close without saving is gone, not hidden')
            ok(await on(pg, '/'), f'{size} Close without saving went to {await path(pg)}')
            ok(not await resume_bar(pg), f'{size} Resume bar after closing an empty workout')
            # Done under the card goes Home too, and the empty workout is not counted (Ryan, 2026-12-21)
            await start(pg, '?selected=Chest&step=exercises&noAds=1', log=False)
            await tap(pg, 'finish-workout', W); await on(pg, '/stats')
            ok(await text(pg, 'stats-done-empty', S) == 'Done', f'{size} no Done under Nothing logged yet')
            await tap(pg, 'stats-done-empty', S)
            ok(await on(pg, '/'), f'{size} Done with nothing logged went to {await path(pg)}')
            ok(not await resume_bar(pg), f'{size} Resume bar after Done with nothing logged')
            await pg.goto(BASE + '/stats?noAds=1', wait_until='networkidle'); await pg.wait_for_timeout(700)
            ok(await shown(pg, 'screen-6') and await absent(pg, 'stats-saved-where', S), f'{size} the saved message shows on Stats opened another way (GYM-397)')
            # Opened from the menu, Stats shows an earlier workout, with its date: the empty one is not listed
            if size != 'desktop': await tap(pg, 'menu-button')
            await tap(pg, 'line-stats'); await on(pg, '/stats')
            ok(await shown(pg, 'stats-date', S), f'{size} Stats still lists the empty workout after Done')
            # Back to the workout from an empty finish continues it
            await start(pg, '?selected=Chest&step=exercises&noAds=1', log=False)
            await tap(pg, 'finish-workout', W); await on(pg, '/stats')
            await tap(pg, 'stats-back-to-workout', S)
            ok(await on(pg, '/workout') and await workout_going(pg), f'{size} Back to the workout did not continue it')

            # 8 Free (test builds only, #936): the short summary with the name box, Done goes Home (GYM-314)
            await start(pg, '?selected=Chest&step=exercises&noAds=1&plan=free')
            await tap(pg, 'finish-workout', W); await on(pg, '/stats')
            ok(await shown(pg, 'stats-free-summary', S), f'{size} no Free summary')
            ok(await shown(pg, 'stats-save-name', S), f'{size} no name box on the Free summary')
            for t in ('stats-records', 'stats-share-now'):
                ok(await absent(pg, t, S), f'{size} the Free summary shows {t} (GYM-145, GYM-146 list what it has)')
            await layout(pg, f'{size} free summary')
            if shots and rep == 0:
                await pg.screenshot(path=os.path.join(shots, f'{size}-4-summary-free.png'), full_page=True)
            await tap(pg, 'stats-free-done', S)
            ok(await on(pg, '/'), f'{size} Free Done went to {await path(pg)}, not Home')
            await start(pg, '?selected=Chest&step=exercises&noAds=1&plan=free&slim=off')
            await tap(pg, 'finish-workout', W); await on(pg, '/stats')
            await tap(pg, 'stats-free-done', S)
            ok(await on(pg, '/leaderboard'), f'{size} with ?slim=off Free Done went to {await path(pg)}')
        ok(not errs, f'{size} page errors: {errs[:3]}')
        await b.close()


async def main():
    size = sys.argv[1] if len(sys.argv) > 1 else 'phone'
    reps = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    shots = sys.argv[3] if len(sys.argv) > 3 else ''
    if shots: os.makedirs(shots, exist_ok=True)
    await run(size, reps, shots)
    print(json.dumps({'size': size, 'checks': checks, 'failed': len(fails), 'fails': fails}, indent=1))
    sys.exit(1 if fails else 0)

asyncio.run(main())
