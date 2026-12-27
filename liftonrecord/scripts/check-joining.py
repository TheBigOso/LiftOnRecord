"""Checks the joining pass (wave 2) in a real browser: the hookups between screens built by different streams.

Flows walked:
  1 Home -> Pick exercises -> Let's go -> Workout -> Finish -> Stats (time measured from the start)
    -> Save as a workout (Menu count goes up) -> Done -> Leaderboard after a workout (Back to Stats, no Resume bar)
    -> Ask the AI coach (critique card) -> Use this next time -> Saved workouts coach row "From your AI coach".
  2 Resume bar on another screen, clear of the bottom bar, Resume back to the Workout screen; Ask the coach fills "About".
  3 Back goes to where the person came from (Leaderboard -> Profile -> Back to Leaderboard), fixed back on a fresh load.
  4 Leaderboard privacy switch and opening sort are Profile's (one source).
  5 Locked card -> Go Pro?from= -> buy (test build) lands back; Menu plan line names the plan.
  6 Workout settings ?from=: Menu line -> Save -> Menu with "Workout settings saved."; Home has no goal row (GYM-302).
  7 Profile Recently removed restores into Saved workouts. ?proEnds=0 reads "Pro ends today."
  8 Tablet and desktop: search box in the top bar on 2a, 7, 8, 10, 11; desktop side menu lines at least 44 px.

Build a test build and serve it, then once per size:
    GYM_BASE=http://localhost:8130 python3 scripts/check-joining.py phone 1
"""
import re
import asyncio
import json
import os
import sys

from playwright.async_api import async_playwright
from last_exercise import to_last_exercise, workout_going

BASE = os.environ.get('GYM_BASE', 'http://localhost:8130')
SIZES = {'phone': (390, 844), 'tablet': (1024, 768), 'desktop': (1440, 900)}
fails = []; checks = 0


def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)


VISIBLE = """(sel)=>{const els=[...document.querySelectorAll(sel)].filter(e=>{const r=e.getBoundingClientRect();if(r.width<=0||r.height<=0)return false;let n=e;while(n){const s=getComputedStyle(n);if(s.display==='none'||s.visibility==='hidden')return false;n=n.parentElement}return true});return els.length}"""


def S(tid, root=None):
    return f'[data-testid="{root}"] [data-testid="{tid}"]' if root else f'[data-testid="{tid}"]'


async def el(pg, sel, wait=3000):
    waited = 0
    while True:
        for e in reversed(await pg.query_selector_all(sel)):
            if await e.is_visible(): return e
        if waited >= wait: return None
        await pg.wait_for_timeout(150); waited += 150


async def tap(pg, sel, wait=3000):
    if 'finish-workout' in sel: await to_last_exercise(pg)
    e = await el(pg, sel, wait)
    if not e: return False
    # A set that is already open stays open (the one up next opens by itself, GYM-343).
    if re.search(r'"set-\d+"\]$', sel) and await e.get_attribute('aria-expanded') == 'true': return True
    await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(350)
    return True


async def shown(pg, sel, wait=2500):
    return await el(pg, sel, wait) is not None


async def text(pg, sel, wait=2500):
    e = await el(pg, sel, wait)
    return (await e.inner_text()).strip() if e else None


async def attr(pg, sel, a, wait=2500):
    e = await el(pg, sel, wait)
    return await e.get_attribute(a) if e else None


async def path(pg): return await pg.evaluate('location.pathname')
async def search(pg): return await pg.evaluate('location.search')


async def on(pg, p, wait=3000):
    waited = 0
    while await path(pg) != p and waited < wait:
        await pg.wait_for_timeout(150); waited += 150
    await pg.wait_for_timeout(250)
    return await path(pg) == p


# The slim app (Ryan, 2026-12-19, GYM-314) switches areas off. Nothing here was deleted, so every page below is
# opened with ?slim=off, which puts that switch aside in a test build: everything this check was written for is
# still checked, ready for the day one line in src/slim/slim-loop.ts brings an area back. scripts/check-slim.py
# checks the other side of it: that none of the hidden areas is reachable while the switch is on.
SLIM_OFF = 'slim=off'

async def go(pg, p, q='', free=False):
    # Everyone is Pro for now (GYM-278, GYM-289), so a page opens as a live account reads today.
    # A check written for the Free plan asks for it: free=True, or ?plan=free in the address (#936).
    if free and 'plan=' not in p + q and 'proEnds=' not in p + q: q += ('&' if '?' in p + q else '?') + 'plan=free'
    if SLIM_OFF not in p + q: q += ('&' if '?' in p + q else '?') + SLIM_OFF
    # The first page of Pick exercises is hidden (GYM-362); this keeps its checks running until it is removed.
    await pg.goto(BASE + p + q + ('&' if '?' in p + q else '?') + 'pickFirst=on', wait_until='networkidle'); await pg.wait_for_timeout(800)


async def open_menu(pg, size):
    if size != 'desktop': await tap(pg, S('menu-button'))


async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        for rep in range(reps):
            # 1 the whole way through, Pro
            # Home has no muscle group picker since GYM-302: the flow starts on the Muscle group page (GYM-308).
            await go(pg, '/muscle-group', '?plan=pro')
            ok(await tap(pg, S('group-Chest', 'screen-14')), f'{size} no Chest on the Muscle group page')
            ok(await tap(pg, S('next-pick')), f'{size} no Next: pick your exercises')
            ok(await on(pg, '/pick-exercises') and await shown(pg, S('pick-exercises-step', 'screen-4')), f'{size} Next did not open the exercise step: {await path(pg)}')
            picks = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="ex-pick-"]')].filter(e=>e.getBoundingClientRect().height>0).slice(0,2).map(e=>e.dataset.testid)""")
            ok(len(picks) == 2, f'{size} fewer than two exercises to pick: {picks}')
            for t in picks: await tap(pg, S(t, 'screen-4'))
            ok(await tap(pg, S('lets-go', 'screen-4')), f'{size} no Let us go to the workout')
            ok(await on(pg, '/workout'), f'{size} Start went to {await path(pg)}')
            ok(not await shown(pg, S('resume-bar'), 400), f'{size} Resume bar on the Workout screen')
            await tap(pg, S('set-1', 'screen-5')); await tap(pg, S('set-done-1', 'screen-5'))
            ok(await tap(pg, S('finish-workout', 'screen-5')), f'{size} no Finish workout')
            ok(await on(pg, '/stats'), f'{size} Finish went to {await path(pg)}')
            # Ryan 2026-12-08: "Workout finished. Undo" on Stats after Finish; Undo reopens the workout as it was (Pro)
            bar = await text(pg, S('stats-undo-bar', 'screen-6')) or ''
            ok('unfinished' in bar and 'Back to the workout' in bar, f'{size} no unfinished sets and Back to the workout on Stats: {bar!r}')
            ok(await tap(pg, S('stats-undo', 'screen-6')), f'{size} no Undo on Stats')
            ok(await on(pg, '/workout'), f'{size} Undo went to {await path(pg)}')
            # Finish is pressed on the last exercise, and that is the one it opens again (GYM-374)
            await tap(pg, S('strip-previous', 'screen-5'))
            done_marks = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-5"] [data-testid^="set-row-"]')].filter(e=>e.getBoundingClientRect().height>0&&e.innerText.includes('\u2713')).length""")
            ok(done_marks == 1 and await workout_going(pg), f'{size} Undo did not reopen the workout with its checked set: {done_marks}')
            ok(await tap(pg, S('finish-workout', 'screen-5')), f'{size} no Finish workout after Undo')
            ok(await on(pg, '/stats'), f'{size} Finish after Undo went to {await path(pg)}')
            time_tile = await text(pg, S('stats-tile-time', 'screen-6')) or ''
            # One checked set without a start would read 3 min (2.5 a set); measured from the start it is 0 or 1 min.
            ok(('0 min' in time_tile or '1 min' in time_tile) and '3 min' not in time_tile, f'{size} time training not measured from the start: {time_tile!r}')
            # Save as a workout goes into Saved workouts: the Menu count goes from 2 to 3
            save = await el(pg, '[data-testid="screen-6"] [aria-label="Save as a workout"], [data-testid="screen-6"] [data-testid="stats-save"]', 1500)
            if save:
                await save.click(); await pg.wait_for_timeout(400)
                await open_menu(pg, size)
                ok(await text(pg, S('count-saved-workouts')) == '3', f'{size} Menu saved count after Save as a workout: {await text(pg, S("count-saved-workouts"))}')
                if size != 'desktop': await tap(pg, S('menu-close'))
            else:
                ok(False, f'{size} no Save as a workout on Stats')
            ok(await tap(pg, S('stats-done', 'screen-6')), f'{size} no Done on Stats')
            ok(await on(pg, '/leaderboard'), f'{size} Done went to {await path(pg)}')
            ok(await shown(pg, S('back-to-stats', 'screen-7')), f'{size} Leaderboard not in after-workout mode (no Back to Stats)')
            ok(not await shown(pg, S('resume-bar'), 400), f'{size} Resume bar on the Leaderboard after Finish')
            ok(await tap(pg, S('ask-coach', 'screen-7')), f'{size} no Ask the AI coach on the Leaderboard')
            ok(await on(pg, '/ai-coach'), f'{size} Ask the AI coach went to {await path(pg)}')
            ok(await shown(pg, S('coach-critique', 'screen-10')), f'{size} coach opened without the critique')
            ok(await tap(pg, S('coach-accept', 'screen-10')), f'{size} no Use this next time')
            await tap(pg, S('main-workout'))
            await on(pg, '/pick-exercises')
            if not await shown(pg, S('saved-workouts', 'screen-4'), 800):
                await tap(pg, S('today-bar-back', 'screen-4'), 800);
            row = await text(pg, S('saved-row-coach', 'screen-4')) or ''
            ok('From your AI coach' in row, f'{size} coach row not in Saved workouts: {row!r}')

            # 2 Resume bar from another screen, and Ask the coach fills About
            await go(pg, '/muscle-group', '?plan=pro')
            await tap(pg, S('group-Back', 'screen-14')); await tap(pg, S('next-pick'))
            await pg.locator('[data-testid="screen-4"] [data-testid^="ex-pick-"]').locator('visible=true').first.wait_for()  # a busy computer draws the list late
            first = await pg.evaluate("""()=>{const e=[...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="ex-pick-"]')].find(e=>e.getBoundingClientRect().height>0);return e?e.dataset.testid:null}""")
            if first: await tap(pg, S(first, 'screen-4'))
            await tap(pg, S('lets-go', 'screen-4')); await on(pg, '/workout')
            await tap(pg, S('profile-button')) if size != 'desktop' else await tap(pg, S('line-profile'))
            await on(pg, '/profile')
            ok(await shown(pg, S('resume-bar')), f'{size} no Resume bar on Profile during a workout')
            clear = await pg.evaluate("""()=>{const v=t=>[...document.querySelectorAll('[data-testid="'+t+'"]')].find(n=>n.getBoundingClientRect().height>0);const r=v('resume-bar'),b=v('bottom-bar');if(!r)return false;if(!b)return true;return r.getBoundingClientRect().bottom<=b.getBoundingClientRect().top+1}""")
            ok(clear, f'{size} Resume bar overlaps the bottom bar')
            ok(await tap(pg, S('resume-bar-resume')), f'{size} no Resume on the bar')
            ok(await on(pg, '/workout'), f'{size} Resume went to {await path(pg)}')
            ok(await tap(pg, S('ask-coach', 'screen-5')), f'{size} no Ask the coach on the Workout screen')
            # GYM-251: during a workout the coach opens as a sheet over the Exercise page
            ok(await shown(pg, S('workout-sheet-coach')) and await on(pg, '/workout'), f'{size} Ask the coach did not open the coach sheet ({await path(pg)})')
            box = await pg.evaluate("""()=>{const e=[...document.querySelectorAll('[data-testid="coach-input"]')].find(n=>n.getBoundingClientRect().height>0);return e?e.value:null}""")
            ok(box is not None and box.startswith('About '), f'{size} Ask the coach box {box!r}')
            await tap(pg, S('workout-sheet-close'))

            # 3 Back goes where the person came from; the fixed back place on a fresh load
            await go(pg, '/leaderboard', '?plan=pro')
            await tap(pg, S('profile-button')) if size != 'desktop' else await tap(pg, S('line-profile'))
            await on(pg, '/profile')
            ok(await attr(pg, S('back-button'), 'aria-label') == 'Back to Leaderboard', f'{size} back label after Leaderboard: {await attr(pg, S("back-button"), "aria-label")}')
            await tap(pg, S('back-button')); ok(await on(pg, '/leaderboard'), f'{size} back went to {await path(pg)}')
            await go(pg, '/profile', free=True)
            ok(await attr(pg, S('back-button'), 'aria-label') == 'Back to Home', f'{size} fresh-load back label {await attr(pg, S("back-button"), "aria-label")}')

            # 4 Leaderboard privacy and opening sort come from Profile
            await go(pg, '/profile', '?plan=pro')
            await tap(pg, S('world-world', 'screen-9'))
            ok(await attr(pg, S('world-world', 'screen-9'), 'aria-checked') == 'true', f'{size} Profile world switch did not turn on')
            await tap(pg, S('leaderboard-sort-ratio', 'screen-9'))
            await tap(pg, S('main-leaderboard')); await on(pg, '/leaderboard')
            ok(await attr(pg, S('privacy-world', 'screen-7'), 'aria-checked') == 'true', f'{size} Leaderboard world switch not from Profile')
            await tap(pg, S('privacy-ratio', 'screen-7'))
            chip = await pg.evaluate("""()=>{const e=[...document.querySelectorAll('[data-testid="screen-7"] [data-testid^="compare-"]')].find(n=>!['compare-all','compare-section','compare-buttons'].includes(n.dataset.testid)&&n.getBoundingClientRect().height>0);return e?e.dataset.testid:null}""")
            if chip: await tap(pg, S(chip, 'screen-7'))
            ok('divided by body weight' in (await text(pg, S('summary-text', 'screen-7')) or ''), f'{size} opening sort from Profile not used: {await text(pg, S("summary-text", "screen-7"))}')
            if size != 'desktop': await tap(pg, S('profile-button'))
            else: await tap(pg, S('line-profile'))
            await on(pg, '/profile')
            ok(await attr(pg, S('world-ratio', 'screen-9'), 'aria-checked') == 'true', f'{size} Leaderboard ratio switch did not reach Profile')

            # 5 Locked card -> Go Pro?from= -> buy lands back; plan line
            # Everyone is Pro for now (GYM-289), so the locked card is the hidden Free plan: ?plan=free (#936).
            await go(pg, '/leaderboard', '?plan=free')
            ok(await tap(pg, S('locked-go-pro', 'screen-7')), f'{size} no Go Pro on the locked Leaderboard')
            ok(await on(pg, '/go-pro') and 'from=%2Fleaderboard' in await search(pg) or 'from=/leaderboard' in await search(pg), f'{size} Go Pro not opened with from: {await search(pg)}')
            await tap(pg, S('plan-yearly', 'screen-2a'), 800)
            ok(await tap(pg, S('go-pro-buy', 'screen-2a')), f'{size} no buy button')
            ok(await on(pg, '/leaderboard'), f'{size} buyer landed on {await path(pg)}')
            ok(await shown(pg, S('privacy-section', 'screen-7')), f'{size} Leaderboard still locked after buying')
            await open_menu(pg, size)
            ok(await text(pg, S('line-plan')) == 'Pro, yearly', f'{size} plan line after buying yearly: {await text(pg, S("line-plan"))}')

            # 6 Workout settings from= the Menu, the saved note, no goal row on Home
            await go(pg, '/', free=True)
            await open_menu(pg, size)
            ok(await tap(pg, S('line-workout-settings')), f'{size} no Workout settings line')
            ok(await on(pg, '/workout-settings'), f'{size} line went to {await path(pg)}')
            want_from = '/menu' if size != 'desktop' else '/'
            ok(f'from={want_from}' in (await search(pg)).replace('%2F', '/'), f'{size} Workout settings from {await search(pg)}')
            await tap(pg, S('goal-strength', 'screen-11')); await tap(pg, S('settings-save', 'screen-11'))
            if size != 'desktop':
                ok(await shown(pg, S('screen-13')), f'{size} Save did not go back to the Menu: {await path(pg)}')
                ok((await text(pg, S('workout-settings-saved-note', 'screen-13')) or '').startswith('Workout settings saved.'), f'{size} no saved note in the Menu')
                await tap(pg, S('menu-close'))
            await go(pg, '/', free=True)
            # GYM-302 (2026-12-14) took the goal and its Change link off Home; Workout settings is reached from the Menu
            ok(await shown(pg, S('home-stats', 'screen-3')) and not await shown(pg, S('goal-change', 'screen-3'), 400), f'{size} the goal row is back on Home')
            await go(pg, '/profile', free=True)
            await tap(pg, S('open-11', 'screen-9')); await on(pg, '/workout-settings')
            await tap(pg, S('goal-endurance', 'screen-11')); await tap(pg, S('settings-save', 'screen-11'))
            ok(await on(pg, '/profile'), f'{size} Save from Profile went to {await path(pg)}')
            ok((await text(pg, S('workout-settings-saved-note', 'screen-9')) or '').startswith('Workout settings saved.'), f'{size} no saved note on Profile')

            # 7 Recently removed restores into Saved workouts; Pro ends today
            await go(pg, '/profile', free=True)
            await tap(pg, S('recently-removed', 'screen-9')); await tap(pg, S('restore-rw-1', 'screen-9'))
            await open_menu(pg, size)
            ok(await text(pg, S('count-saved-workouts')) == '3', f'{size} restored workout not counted: {await text(pg, S("count-saved-workouts"))}')
            await go(pg, '/', '?proEnds=0')
            ok(await text(pg, S('pro-ends-text', 'screen-3')) == 'Pro ends today.', f'{size} proEnds=0 reads {await text(pg, S("pro-ends-text", "screen-3"))!r}')

            # 9 Social hookups: Allow contacts turns the Profile switch on; a saved copy shows in Saved workouts;
            #   Choose what to share and the Privacy line open Profile at its privacy part
            await go(pg, '/consent', free=True)
            await tap(pg, S('consent-allow'))
            await tap(pg, S('profile-button')) if size != 'desktop' else await tap(pg, S('line-profile'))
            await on(pg, '/profile')
            ok(await attr(pg, S('contacts-switch', 'screen-9'), 'aria-checked') == 'true', f'{size} Allow contacts did not turn on the Profile switch')
            await go(pg, '/social', '?saved=0', free=True)
            ok(await tap(pg, S('save-p4', 'screen-8')), f'{size} no Save a copy on the shared routine')
            await tap(pg, S('main-workout')); await on(pg, '/pick-exercises')
            listed = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="saved-row-"]')].map(e=>e.innerText).join(' | ')""")
            ok('Pull day' in listed, f'{size} saved copy not in Saved workouts: {listed!r}')
            await go(pg, '/consent', '?kind=share', free=True)
            await tap(pg, S('consent-allow'))
            ok(await on(pg, '/profile') and 'part=privacy' in await search(pg), f'{size} Choose what to share went to {await path(pg)}{await search(pg)}')
            await pg.wait_for_timeout(500)
            top = await pg.evaluate("""()=>{const e=[...document.querySelectorAll('[data-testid="profile-privacy-part"]')].find(n=>n.getBoundingClientRect().height>0);return e?e.getBoundingClientRect().top:null}""")
            ok(top is not None and top < h * 0.5, f'{size} privacy part not scrolled into view (top {top})')
            await go(pg, '/', free=True)
            await open_menu(pg, size)
            await tap(pg, S('line-privacy'))
            ok(await on(pg, '/profile') and 'part=privacy' in await search(pg), f'{size} Privacy line went to {await path(pg)}{await search(pg)}')

            # 9 Ryan 2026-12-08: Free gets the Undo too, from the Finish, and it goes away after about 8 seconds
            await go(pg, '/muscle-group', '?noAds=1&plan=free')
            await tap(pg, S('group-Chest', 'screen-14')); await tap(pg, S('next-pick')); await on(pg, '/pick-exercises')
            first = await pg.evaluate("""()=>{const e=[...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="ex-pick-"]')].find(e=>e.getBoundingClientRect().height>0);return e?e.dataset.testid:null}""")
            if first: await tap(pg, S(first, 'screen-4'))
            await tap(pg, S('lets-go', 'screen-4')); await on(pg, '/workout')
            ok(await tap(pg, S('finish-workout', 'screen-5')), f'{size} Free: no Finish')
            ok(await on(pg, '/stats'), f'{size} Free: Finish went to {await path(pg)}')
            ok(await shown(pg, S('stats-undo', 'screen-6')), f'{size} Free: no Undo after the Finish')
            await pg.wait_for_timeout(5000)
            ok(await shown(pg, S('stats-undo', 'screen-6'), 200), f'{size} Free: Undo gone before 8 seconds')
            await pg.wait_for_timeout(3600)
            ok(not await shown(pg, S('stats-undo-bar', 'screen-6'), 200), f'{size} Free: Undo still shown after 8 seconds')
            # Free: Undo from the Finish reopens the workout; leaving Stats ends the Undo
            ok(await tap(pg, S('stats-back-to-workout', 'screen-6')) and await on(pg, '/workout'), f'{size} Free: Back to the workout went to {await path(pg)}')
            await tap(pg, S('finish-workout', 'screen-5')); await on(pg, '/stats')
            ok(await tap(pg, S('stats-undo', 'screen-6')) and await on(pg, '/workout'), f'{size} Free: Undo went to {await path(pg)}')
            ok(await workout_going(pg), f'{size} Free: workout not in progress after Undo')
            await tap(pg, S('finish-workout', 'screen-5')); await on(pg, '/stats')
            ok(await shown(pg, S('stats-undo', 'screen-6')), f'{size} Free: no Undo after the second Finish')
            await tap(pg, S('main-home')); await on(pg, '/')
            # See all beside Recent workouts opens Workout history (GYM-305, 2026-12-14); it opened Stats before
            ok(await tap(pg, S('recent-all', 'screen-3')) and await on(pg, '/history'), f'{size} See all on Home went to {await path(pg)}')
            await tap(pg, S('main-home')); await on(pg, '/')
            await open_menu(pg, size)
            await tap(pg, S('line-stats')); await on(pg, '/stats')
            ok(await path(pg) == '/stats' and not await shown(pg, S('stats-undo-bar', 'screen-6'), 600), f'{size} Free: Undo still offered after leaving Stats ({await path(pg)})')

            # 8 top-bar search and side menu line heights
            if size != 'phone':
                for pth in ('/go-pro', '/leaderboard', '/social', '/ai-coach', '/workout-settings'):
                    await go(pg, pth, free=True)
                    ok(await shown(pg, S('search-box', 'top-bar'), 1500), f'{size} no top-bar search on {pth}')
            if size == 'desktop':
                small = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="side-menu"] [data-testid^="line-"], [data-testid="side-menu"] [data-testid^="main-"]')].filter(e=>e.getBoundingClientRect().height>0&&e.getBoundingClientRect().height<44).map(e=>e.dataset.testid)""")
                ok(not small, f'{size} side menu lines under 44 px: {small}')
        ok(not errs, f'{size} page errors: {errs[:3]}')
        await b.close()
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))


asyncio.run(run(sys.argv[1], int(sys.argv[2])))
