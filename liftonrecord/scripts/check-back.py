"""Checks GYM-248 in a real browser: Back goes where the person came from, everywhere, and names it.

Walks every screen that has a back button and every sheet, and asserts the back button's words and where it lands:
  1 Fresh load of each address (no history): the fixed back place, named (Home, Exercises, Profile...).
  2 How to do it from the exercise list -> Workout -> Back says "Exercises" and lands on the exercise list, not on
    Muscle groups (the app tester's bug). The browser back does the same.
  3 Start workout from Your workout -> Workout -> Back says "Your workout" and lands on Your workout.
  4 Search all exercises -> Close lands on the exercise list.
  5 Came from: Stats from Home and from the Leaderboard; Profile from the Workout screen; Workout settings from
    Profile and from the Leaderboard (Menu); Progress photos from Profile; Developer panel from Social.
  6 The trail names the screen really came from (Leaderboard -> Profile -> Stats -> Profile says Stats), and Back
    walks it back without looping (Stats, then Leaderboard).
  7 Go Pro always goes back Home (GYM-113), from a locked card too.
  8 Sheets: consent from Profile's Contacts switch goes back to Profile, from Social to Social; Weight class to the Leaderboard.

Build a test build and serve it, then once per size:
    GYM_BASE=http://localhost:9100 python3 scripts/check-back.py phone 1
Add --shots <folder> to save a screenshot of each Back target (proof).
"""
import asyncio
import json
import os
import sys

from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:9100')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
fails = []; checks = 0
SHOTS = None


def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)
    return c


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
    e = await el(pg, sel, wait)
    if not e: return False
    await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(400)
    return True


async def shown(pg, sel, wait=2500):
    return await el(pg, sel, wait) is not None


async def attr(pg, sel, a, wait=2500):
    e = await el(pg, sel, wait)
    return await e.get_attribute(a) if e else None


async def path(pg): return await pg.evaluate('location.pathname')


async def on(pg, p, wait=3000):
    waited = 0
    while await path(pg) != p and waited < wait:
        await pg.wait_for_timeout(150); waited += 150
    await pg.wait_for_timeout(300)
    return await path(pg) == p


# The slim app (Ryan, 2026-12-19, GYM-314) switches areas off, so Go Pro, Progress photos, the Developer panel,
# the Leaderboard, Social, Consent and the AI coach open Home. Nothing was deleted, so every page below opens
# with ?slim=off, which puts that switch aside in a test build and keeps GYM-248's back rules checked for every
# screen. scripts/check-slim.py checks that none of those screens is reachable while the switch is on.
async def go(pg, p, q=''):
    if 'slim=' not in p + q: q += ('&' if '?' in p + q else '?') + 'slim=off'
    # The first page of Pick exercises is hidden (GYM-362); this keeps its checks running until it is removed.
    await pg.goto(BASE + p + q + ('&' if '?' in p + q else '?') + 'pickFirst=on', wait_until='networkidle'); await pg.wait_for_timeout(900)


async def menu_line(pg, size, line):
    if size != 'desktop': await tap(pg, S('menu-button'))
    return await tap(pg, S(f'line-{line}'))


async def to_profile(pg, size):
    await (tap(pg, S('line-profile')) if size == 'desktop' else tap(pg, S('profile-button')))
    return await on(pg, '/profile')


ADD_MORE = 'Add more exercises'


async def label(pg):
    return await attr(pg, S('back-button'), 'aria-label', 2000)


async def shot(pg, size, name):
    if SHOTS:
        os.makedirs(SHOTS, exist_ok=True)
        await pg.screenshot(path=os.path.join(SHOTS, f'{name}-{size}.png'))


async def back_is(pg, size, where, want_label, want_path, then=None, name=None):
    """The back button reads `Back to <want_label>` (or just "Add more exercises" on the Workout page, GYM-350), and pressing it lands on `want_path` (and `then` shows)."""
    got = await label(pg)
    ok(got == (want_label if want_label == ADD_MORE else f'Back to {want_label}'), f'{size} {where}: back label {got!r}, wanted {want_label!r}')
    if name: await shot(pg, size, name)
    ok(await tap(pg, S('back-button')), f'{size} {where}: no back button')
    ok(await on(pg, want_path), f'{size} {where}: back went to {await path(pg)}, wanted {want_path}')
    if then: ok(await shown(pg, then), f'{size} {where}: after back, {then} not shown')


async def to_exercise_list(pg):
    # Home has no muscle group picker since GYM-302: pick the group on the Muscle group page (GYM-308).
    await go(pg, '/muscle-group', '?plan=pro')
    await tap(pg, S('group-Chest', 'screen-14')); await tap(pg, S('next-pick'))
    await on(pg, '/pick-exercises')
    return await shown(pg, S('pick-exercises-step', 'screen-4'))


async def first_visible(pg, prefix):
    return await pg.evaluate("""(p)=>{const e=[...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="'+p+'"]')].find(e=>e.getBoundingClientRect().height>0);return e?e.dataset.testid:null}""", prefix)


async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        for rep in range(reps):
            # 1 Fresh loads: no history, so the fixed back place, named
            # Go Pro is the hidden Free plan while everyone is Pro (GYM-289), so it opens with ?plan=free (#936).
            fresh = [('/go-pro', '?plan=free', 'Home', '/'), ('/workout', '', 'Exercises', '/pick-exercises'), ('/stats', '?plan=pro', 'Home', '/'),
                     ('/profile', '', 'Home', '/'), ('/progress-photos', '?plan=pro', 'Profile', '/profile'),
                     ('/workout-settings', '', 'Profile', '/profile'), ('/developer', '', 'Home', '/')]
            for route, q, want, dest in fresh:
                await go(pg, route, q)
                await back_is(pg, size, f'fresh {route}', want, dest, name=f'fresh-{route.strip("/")}' if rep == 0 and route in ('/workout', '/progress-photos') else None)
            # Main places have no back button (they are reached from the main buttons)
            for route in ('/', '/pick-exercises', '/leaderboard', '/social', '/ai-coach'):
                await go(pg, route)
                ok(await label(pg) is None, f'{size} {route} has a back button: {await label(pg)!r}')
            # Fresh sheets close to their parent
            await go(pg, '/consent'); await tap(pg, S('consent-not-now', 'screen-8a'))
            ok(await on(pg, '/social'), f'{size} fresh consent Not now went to {await path(pg)}')
            await go(pg, '/weight-class', '?plan=pro'); await tap(pg, S('sheet-close', 'screen-7a'))
            ok(await on(pg, '/leaderboard'), f'{size} fresh Weight class Close went to {await path(pg)}')
            await go(pg, '/search-exercises'); await tap(pg, S('sheet-close'))
            ok(await on(pg, '/pick-exercises'), f'{size} fresh Search all Close went to {await path(pg)}')

            # 2 How to do it -> Back lands on the exercise list (the app tester's bug), with the button and the browser
            ok(await to_exercise_list(pg), f'{size} could not reach the exercise list')
            how = await first_visible(pg, 'ex-how-')
            ok(how is not None and await tap(pg, S(how, 'screen-4')), f'{size} no How to do it on the exercise list')
            ok(await on(pg, '/workout'), f'{size} How to do it went to {await path(pg)}')
            await back_is(pg, size, 'How to do it', 'Exercises', '/pick-exercises', S('pick-exercises-step', 'screen-4'), name='how-to-back' if rep == 0 else None)
            if rep == 0: await shot(pg, size, 'how-to-landed')
            ok(not await shown(pg, S('next-bar', 'screen-4'), 300), f'{size} How to do it Back landed on Muscle groups')
            how = await first_visible(pg, 'ex-how-')
            await tap(pg, S(how, 'screen-4')); await on(pg, '/workout')
            await pg.go_back(); await on(pg, '/pick-exercises')
            ok(await shown(pg, S('pick-exercises-step', 'screen-4')), f'{size} browser back from How to do it did not land on the exercise list')

            # 3 Let's go starts the workout -> Back says Add more exercises (GYM-350) and lands on the exercise step (GYM-327)
            pick = await first_visible(pg, 'ex-pick-')
            if pick: await tap(pg, S(pick, 'screen-4'))
            await tap(pg, S('lets-go', 'screen-4'))
            if await shown(pg, S('start-ask'), 400): await tap(pg, '[data-testid="start-ask"] [role="button"]')
            ok(await on(pg, '/workout'), f'{size} Start workout went to {await path(pg)}')
            await back_is(pg, size, 'Start workout', ADD_MORE, '/pick-exercises', S('pick-exercises-step', 'screen-4'))

            # 4 Search all exercises from the exercise list -> Close lands on the exercise list
            ok(await to_exercise_list(pg), f'{size} could not reach the exercise list (search)')
            await tap(pg, S('filters-toggle', 'screen-4')); await tap(pg, S('search-all', 'screen-4')); await on(pg, '/search-exercises')
            await tap(pg, S('sheet-close'))
            ok(await on(pg, '/pick-exercises') and await shown(pg, S('pick-exercises-step', 'screen-4')), f'{size} Search all Close did not land on the exercise list')

            # 5 Came from
            await go(pg, '/', '?plan=pro'); await menu_line(pg, size, 'stats'); await on(pg, '/stats')
            await back_is(pg, size, 'Stats from Home', 'Home', '/')
            await go(pg, '/leaderboard', '?plan=pro'); await menu_line(pg, size, 'stats'); await on(pg, '/stats')
            await back_is(pg, size, 'Stats from Leaderboard', 'Leaderboard', '/leaderboard', name='stats-from-leaderboard' if rep == 0 else None)
            await go(pg, '/', '?plan=pro&workout=1'); await tap(pg, S('main-workout')); await on(pg, '/workout')
            await to_profile(pg, size)
            await back_is(pg, size, 'Profile from Workout', 'Workout', '/workout', name='profile-from-workout' if rep == 0 else None)
            await go(pg, '/profile', '?plan=pro'); await tap(pg, S('workout-settings-link', 'screen-9')); await on(pg, '/workout-settings')
            await back_is(pg, size, 'Workout settings from Profile', 'Profile', '/profile')
            await go(pg, '/leaderboard', '?plan=pro'); await menu_line(pg, size, 'workout-settings'); await on(pg, '/workout-settings')
            await back_is(pg, size, 'Workout settings from Leaderboard', 'Leaderboard', '/leaderboard')
            await go(pg, '/profile', '?plan=pro'); await tap(pg, S('compare-last', 'screen-9')); await on(pg, '/progress-photos')
            await back_is(pg, size, 'Progress photos from Profile', 'Profile', '/profile')
            await go(pg, '/social'); await menu_line(pg, size, 'developer'); await on(pg, '/developer')
            await back_is(pg, size, 'Developer panel from Social', 'Social', '/social')

            # 6 The screen really came from, then Back twice walks the trail back
            await go(pg, '/leaderboard', '?plan=pro'); await to_profile(pg, size)
            await menu_line(pg, size, 'stats'); await on(pg, '/stats')
            await to_profile(pg, size)
            await back_is(pg, size, 'Profile after Stats', 'Stats', '/stats')
            await back_is(pg, size, 'Stats after going back', 'Leaderboard', '/leaderboard')

            # 7 Go Pro always goes back Home (GYM-113), even from a locked card
            await go(pg, '/leaderboard', '?plan=free')
            ok(await tap(pg, S('locked-go-pro', 'screen-7')), f'{size} no Go Pro on the locked Leaderboard')
            await on(pg, '/go-pro')
            await back_is(pg, size, 'Go Pro from the Leaderboard', 'Home', '/')

            # 8 Sheets go back to where they were opened from
            await go(pg, '/profile'); await tap(pg, S('contacts-switch', 'screen-9')); await on(pg, '/consent')
            if rep == 0: await shot(pg, size, 'consent-from-profile')
            await tap(pg, S('consent-not-now', 'screen-8a'))
            ok(await on(pg, '/profile'), f'{size} consent from Profile Not now went to {await path(pg)}')
            await go(pg, '/social'); await tap(pg, S('open-8a', 'screen-8')); await on(pg, '/consent')
            await tap(pg, S('consent-not-now', 'screen-8a'))
            ok(await on(pg, '/social'), f'{size} consent from Social Not now went to {await path(pg)}')
            await go(pg, '/leaderboard', '?plan=pro'); await tap(pg, S('open-7a', 'screen-7')); await on(pg, '/weight-class')
            await tap(pg, S('sheet-close', 'screen-7a'))
            ok(await on(pg, '/leaderboard'), f'{size} Weight class Close went to {await path(pg)}')
        ok(not errs, f'{size} page errors: {errs[:3]}')
        await b.close()


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if '--shots' in sys.argv:
        SHOTS = sys.argv[sys.argv.index('--shots') + 1]
        args = [a for a in args if a != SHOTS]
    size = args[0] if args else 'phone'
    reps = int(args[1]) if len(args) > 1 else 1
    asyncio.run(run(size, reps))
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'failed': len(fails), 'fails': fails[:40]}, indent=1))
    sys.exit(1 if fails else 0)
