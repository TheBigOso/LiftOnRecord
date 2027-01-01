"""Checks the slim app in a real browser (GYM-314, issue 1035; GYM-145, issue 758).

Ryan, 2026-12-19: "no ads no leaderboard nothing extra ... I want to streamline and slim down this app".

  1 The main buttons are three, in order: Home, Muscle group, Workout. The phone bar, the tablet rail and the
    computer side menu all show the same three and nothing else. Each opens its screen and is the one lit there.
  2 The Menu holds Exercises, Profile, Workout settings, Saved workouts, Stats, Settings, Sign out, and no line
    for the plan, the AI coach, Social, Friends, Privacy or the Developer panel, at every size.
  3 Every hidden screen's address opens Home: /ad, /go-pro, /leaderboard, /weight-class, /social, /consent,
    /ai-coach, /progress-photos, /developer, with a query on it and with a trailing slash too.
  4 No button, menu line or card anywhere on a kept screen points at a hidden area: none of their test ids is in
    the page, and no control is labelled with a hidden area's name.
  5 Home has no Leaderboards block, no banner ad and no Pro card; the small Stats block fills the width.
  6 The whole loop, end to end: Home, Muscle group, pick a group, Next, Pick exercises, pick two exercises,
    Your workout, Start, the Exercise page with reps and weights, on to the next exercise, Finish, the summary,
    Done, back on Home with the workout in Recent workouts and on the week calendar.
  7 GYM-145: the summary's Done reads "Done" and goes Home (it opened the Leaderboard before).
  8 The Exercise page has no Ask the coach link and no banner ad; Pick exercises has no banner ad and no AI
    coach row in Saved workouts; the Exercise page has no jump buttons, Easier harder similar, Watch it done,
    suggestion box or Comments (GYM-330 to GYM-334), and Your stats is still there; the page after Finish has no
    Records, note, Share, Where you left off or Not trained lately (GYM-335 to GYM-339); Profile has no Progress photos card and no sharing cards.
  9 Nothing was deleted: with ?slim=off a test build still opens every hidden screen.
 10 No console error and no sideways scroll anywhere on the loop.

Build a test build and serve it, then once per size, with how many times to repeat:
    GYM_BASE=http://localhost:8321 python3 scripts/check-slim.py phone 10
Add --shots <folder> to save the proof pictures (first repeat only).
Needs Python with Playwright and Chrome. Prints JSON with the number of checks and every failure.
"""
import re
import asyncio
import json
import os
import sys

from playwright.async_api import async_playwright

from keep_typed import keep_typed
from last_exercise import to_last_exercise

BASE = os.environ.get('GYM_BASE', 'http://localhost:8321')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
FRAME = {'phone': 'bottom-bar', 'tablet': 'rail', 'desktop': 'side-menu'}

# The three main buttons of the slim app, in Ryan's order.
# Workout opens the Muscle group page while the first page of Pick exercises is hidden (GYM-362).
BUTTONS = [('main-home', 'Home', '/'), ('main-muscle', 'Muscle group', '/muscle-group'), ('main-workout', 'Workout', '/muscle-group')]
# The main buttons GYM-307 recorded that GYM-314 switches off. Their code stays; the bar must not show them.
GONE_BUTTONS = ['main-leaderboard', 'main-coach', 'main-social']
# The Menu lines of the slim app, in order, and the ones switched off.
MENU_LINES = ['line-exercises', 'line-profile', 'line-workout-settings', 'line-saved-workouts', 'line-stats', 'line-settings', 'line-sign-out']
GONE_LINES = ['line-plan', 'line-coach', 'line-social', 'line-friends', 'line-privacy', 'line-developer']
# Every screen of a hidden area, with the area it belongs to (src/slim/slim-loop.ts holds the same list).
HIDDEN = [('/ad', 'ads'), ('/go-pro', 'pro'), ('/leaderboard', 'leaderboard'), ('/weight-class', 'weightClass'),
          ('/social', 'social'), ('/consent', 'joining'), ('/ai-coach', 'coach'), ('/progress-photos', 'progressPhotos'),
          ('/developer', 'developer')]
# The screens that stay, the ones a person can reach in the slim app.
KEPT = ['/', '/muscle-group', '/pick-exercises', '/workout', '/stats', '/history', '/profile', '/workout-settings', '/menu']
# Test ids that belong to a hidden area. None of them may be in a kept screen.
GONE_IDS = GONE_BUTTONS + GONE_LINES + [
    'home-leaderboard', 'home-leaderboard-locked', 'banner-ad', 'remove-ads', 'pro-ends-card', 'keep-pro',
    'ask-coach', 'leaderboard-locked', 'open-7', 'card-friends', 'card-world', 'card-contacts',
    'profile-privacy-part', 'card-photos', 'saved-row-coach', 'coaches-card', 'leaderboard-card',
    'jump-chips', 'related', 'videos', 'suggestion-box', 'comments',
    'show-qr', 'stats-share', 'leaderboard-sort', 'notice-friendRequest', 'notice-requestAccepted', 'notice-friendRecord',
]
# Words that name a hidden area. No control on a kept screen may be labelled with one.
GONE_WORDS = ['leaderboard', 'ai coach', 'go pro', 'progress photos', 'developer panel', 'weight class',
              'friends', 'social', 'coaches', 'remove ads']
# "Arms" holds no hidden word; these labels do hold one but are part of the core loop and are allowed.
ALLOWED_WITH_WORD: list[str] = []

fails = []
checks = 0
SHOTS = None


def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg)
    return cond


def S(tid, root=None):
    return f'[data-testid="{root}"] [data-testid="{tid}"]' if root else f'[data-testid="{tid}"]'


async def el(pg, sel, wait=3000):
    waited = 0
    while True:
        for e in reversed(await pg.query_selector_all(sel)):
            if await e.is_visible():
                return e
        if waited >= wait:
            return None
        await pg.wait_for_timeout(150)
        waited += 150


async def tap(pg, sel, wait=3000):
    if 'finish-workout' in sel: await to_last_exercise(pg)
    e = await el(pg, sel, wait)
    if not e:
        return False
    # A set that is already open stays open (the one up next opens by itself, GYM-343).
    if re.search(r'"set-\d+"\]$', sel) and await e.get_attribute('aria-expanded') == 'true': return True
    await e.scroll_into_view_if_needed()
    await e.click()
    await keep_typed(pg, sel)
    await pg.wait_for_timeout(400)
    return True


async def shown(pg, sel, wait=2500):
    return await el(pg, sel, wait) is not None


async def text(pg, sel, wait=2500):
    e = await el(pg, sel, wait)
    return (await e.inner_text()).strip() if e else None


async def attr(pg, sel, a, wait=2500):
    e = await el(pg, sel, wait)
    return await e.get_attribute(a) if e else None


async def path(pg):
    return await pg.evaluate('location.pathname')


async def on(pg, p, wait=3000):
    waited = 0
    while await path(pg) != p and waited < wait:
        await pg.wait_for_timeout(150)
        waited += 150
    await pg.wait_for_timeout(300)
    return await path(pg) == p


async def go(pg, p, q=''):
    await pg.goto(BASE + p + q, wait_until='networkidle')
    await pg.wait_for_timeout(900)


async def shot(pg, size, name, rep):
    if SHOTS and rep == 0:
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=os.path.join(SHOTS, f'{name}-{size}.png'))


async def main_buttons(pg, frame):
    """The main buttons in the frame, in reading order, with which one is lit."""
    return await pg.evaluate("""(f)=>[...document.querySelectorAll('[data-testid="'+f+'"] [data-testid^="main-"]')]
      .filter(e=>e.getBoundingClientRect().width>0)
      .sort((a,b)=>{const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();return Math.abs(x.top-y.top)>4?x.top-y.top:x.left-y.left})
      .map(e=>({id:e.dataset.testid,label:e.innerText.trim(),lit:e.getAttribute('aria-current')==='page'}))""", frame)


async def open_menu(pg, size):
    if size == 'desktop':
        return True
    return await tap(pg, S('menu-button'))


async def menu_lines(pg):
    return await pg.evaluate("""()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
      const root=[...document.querySelectorAll('[data-testid="screen-13"]')].find(vis)||[...document.querySelectorAll('[data-testid="side-menu"]')].find(vis);
      if(!root)return [];
      return [...root.querySelectorAll('[data-testid^="line-"]')].filter(vis).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top)
        .map(e=>e.dataset.testid)}""")


async def visible_ids(pg):
    """Every visible test id on the page, the frame included."""
    return await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid]')]
      .filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0})
      .map(e=>e.dataset.testid)""")


async def control_labels(pg):
    """What every control that can be pressed or focused on this page is called."""
    return await pg.evaluate("""()=>[...document.querySelectorAll('[role="button"],[role="link"],[role="tab"],a,button,[tabindex="0"]')]
      .filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0})
      .map(e=>((e.getAttribute('aria-label')||e.innerText||'').trim().replace(/\\s+/g,' ')))
      .filter(t=>t.length>0)""")


async def no_sideways(pg):
    return await pg.evaluate('document.documentElement.scrollWidth<=innerWidth')


async def pick_two(pg):
    return await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="ex-pick-"]')]
      .filter(e=>e.getBoundingClientRect().height>0).slice(0,2).map(e=>e.dataset.testid)""")


async def type_into(pg, sel, value):
    e = await el(pg, sel)
    if not e:
        return False
    await e.scroll_into_view_if_needed()
    await e.click()
    # The box selects its text a moment after the tap; nobody types within 20 ms of it.
    await pg.wait_for_timeout(60)
    await e.fill('')
    await e.type(value)
    await pg.keyboard.press('Tab')
    await pg.wait_for_timeout(250)
    return True


async def run(size, reps):
    w, h = SIZES[size]
    frame = FRAME[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        for rep in range(reps):
            # 1 three main buttons, in order, nothing else
            await go(pg, '/')
            await shot(pg, size, '01-home-three-buttons', rep)
            bar = await main_buttons(pg, frame)
            ok([x['id'] for x in bar] == [t for t, _, _ in BUTTONS], f'{size} 1 main buttons are {[x["id"] for x in bar]}')
            ok([x['label'] for x in bar] == [l for _, l, _ in BUTTONS], f'{size} 1 button labels are {[x["label"] for x in bar]}')
            for gone in GONE_BUTTONS:
                ok(not await shown(pg, S(gone), 300), f'{size} 1 {gone} is still in the frame')
            # each button opens its screen and is the lit one there
            for tid, label, p in BUTTONS:
                ok(await tap(pg, S(tid, frame)), f'{size} 1 could not press {tid}')
                ok(await on(pg, p), f'{size} 1 {tid} opened {await path(pg)}, not {p}')
                lit = [x['id'] for x in await main_buttons(pg, frame) if x['lit']]
                ok(lit == ['main-muscle' if p == '/muscle-group' else tid], f'{size} 1 on {p} the lit button is {lit}')

            # 2 the Menu lines
            await go(pg, '/')
            ok(await open_menu(pg, size), f'{size} 2 could not open the Menu')
            await shot(pg, size, '02-menu-slim', rep)
            lines = await menu_lines(pg)
            ok(lines == MENU_LINES, f'{size} 2 Menu lines are {lines}')
            for gone in GONE_LINES:
                ok(gone not in lines, f'{size} 2 {gone} is still in the Menu')
            if size != 'desktop':
                await tap(pg, S('menu-close'))

            # 3 every hidden address opens Home
            for p, area in HIDDEN:
                for q in ('', '?after=workout', '?kind=share'):
                    await go(pg, p, q)
                    ok(await on(pg, '/'), f'{size} 3 {p}{q} ({area}) opened {await path(pg)}')
                await go(pg, p + '/')
                ok(await on(pg, '/'), f'{size} 3 {p}/ ({area}) opened {await path(pg)}')

            # 4 no control on a kept screen points at a hidden area
            for p in KEPT:
                await go(pg, p)
                ids = set(await visible_ids(pg))
                for gone in GONE_IDS:
                    ok(gone not in ids, f'{size} 4 {gone} is on {p}')
                for label in await control_labels(pg):
                    low = label.lower()
                    if label in ALLOWED_WITH_WORD:
                        continue
                    hit = next((word for word in GONE_WORDS if word in low), None)
                    ok(hit is None, f'{size} 4 a control on {p} is called {label!r} (names the hidden {hit})')
                ok(await no_sideways(pg), f'{size} 4 sideways scroll on {p}')

            # 5 Home: no Leaderboards block, no ad, no Pro card, and Stats fills the width
            await go(pg, '/')
            ok(await shown(pg, S('home-stats', 'screen-3')), f'{size} 5 no small Stats block on Home')
            ok(not await shown(pg, S('home-leaderboard', 'screen-3'), 400), f'{size} 5 the Leaderboards block is still on Home')
            ok(not await shown(pg, S('banner-ad'), 300), f'{size} 5 a banner ad is on Home')
            await go(pg, '/', '?proEnds=3')
            ok(not await shown(pg, S('pro-ends-card'), 400), f'{size} 5 the Pro card is still on Home')
            await go(pg, '/', '?plan=free')
            ok(not await shown(pg, S('banner-ad'), 400), f'{size} 5 the Free plan still shows a banner ad on Home')
            ok(not await shown(pg, S('home-leaderboard-locked'), 300), f'{size} 5 the Free plan still shows the Leaderboards lock')
            await go(pg, '/')
            wide = await pg.evaluate("""()=>{const vis=t=>[...document.querySelectorAll('[data-testid="'+t+'"]')].find(e=>e.getBoundingClientRect().width>0);
              const g=vis('home-glances'),s=vis('home-stats');if(!g||!s)return null;
              return s.getBoundingClientRect().width>=g.getBoundingClientRect().width-2}""")
            ok(wide is True, f'{size} 5 the Stats block does not fill the row where the Leaderboards block was ({wide})')

            # 6 and 7 the whole loop, end to end
            await go(pg, '/', '?history=0')
            ok(await tap(pg, S('main-muscle', frame)), f'{size} 6 no Muscle group button')
            ok(await on(pg, '/muscle-group') and await shown(pg, S('screen-14')), f'{size} 6 Muscle group did not open: {await path(pg)}')
            await shot(pg, size, '03-muscle-group', rep)
            ok(await tap(pg, S('group-Chest', 'screen-14')), f'{size} 6 no Chest on the Muscle group page')
            ok(await tap(pg, S('next-pick')), f'{size} 6 no Next: pick your exercises')
            ok(await on(pg, '/pick-exercises') and await shown(pg, S('pick-exercises-step', 'screen-4')), f'{size} 6 Next did not open the exercise step: {await path(pg)}')
            await shot(pg, size, '04-pick-exercises', rep)
            picks = await pick_two(pg)
            ok(len(picks) == 2, f'{size} 6 fewer than two exercises to pick: {picks}')
            for t in picks:
                await tap(pg, S(t, 'screen-4'))
            ok(await tap(pg, S('lets-go', 'screen-4')), f'{size} 6 no Let us go to the workout')
            ok(await on(pg, '/workout'), f'{size} 6 Start went to {await path(pg)}')
            first_name = await text(pg, S('sets-for', 'screen-5'))
            await shot(pg, size, '06-exercise-page', rep)
            # reps and weights on the first exercise
            ok(await tap(pg, S('set-1', 'screen-5')), f'{size} 6 set 1 did not open')
            ok(await type_into(pg, S('set-weight-1', 'screen-5'), '135'), f'{size} 6 no weight box on set 1')
            ok(await type_into(pg, S('set-reps-1', 'screen-5'), '8'), f'{size} 6 no reps box on set 1')
            numbers = await text(pg, S('set-numbers-1', 'screen-5')) or ''
            ok('135' in numbers and '8' in numbers, f'{size} 6 set 1 did not keep the reps and weight: {numbers!r}')
            for gone in ('today-tiles', 'logbar', 'strip-finish', 'sets-next'):
                ok(await pg.query_selector(S(gone, 'screen-5')) is None, f'{size} 6 {gone} is on the Exercise page (GYM-352 to GYM-357)')
            await shot(pg, size, '07-reps-and-weights', rep)
            ok(await tap(pg, S('set-done-1', 'screen-5')), f'{size} 6 no done button on set 1')
            # on to the next exercise
            ok(await tap(pg, S('strip-next', 'screen-5')), f'{size} 6 no Next exercise button')
            await pg.wait_for_timeout(500)
            second_name = await text(pg, S('sets-for', 'screen-5'))
            ok(second_name is not None and second_name != first_name, f'{size} 6 Next stayed on {first_name!r}')
            ok(await tap(pg, S('set-1', 'screen-5')), f'{size} 6 set 1 of the second exercise did not open')
            ok(await tap(pg, S('set-done-1', 'screen-5')), f'{size} 6 no done button on the second exercise')
            # Finish and the summary
            ok(await tap(pg, S('finish-workout', 'screen-5')), f'{size} 6 no Finish')
            ok(await on(pg, '/stats') and await shown(pg, S('screen-6')), f'{size} 6 Finish went to {await path(pg)}')
            await shot(pg, size, '08-summary', rep)
            # GYM-335 to GYM-339: five parts are off the page after Finish; Save as a workout and its name box stay
            for gone in ('stats-records', 'stats-note', 'stats-share-now', 'stats-left-off', 'not-trained'):
                ok(await pg.query_selector(S(gone, 'screen-6')) is None, f'{size} 7 {gone} is still on the page after Finish')
            for kept in ('stats-save-name', 'stats-save', 'stats-reopen'):
                ok(await shown(pg, S(kept, 'screen-6')), f'{size} 7 {kept} is missing from the page after Finish')
            # 7 GYM-145: Done reads "Done" and goes Home
            done_label = await text(pg, S('stats-done', 'screen-6'))
            ok(done_label == 'Done', f'{size} 7 the summary Done button reads {done_label!r}')
            ok(await tap(pg, S('stats-done', 'screen-6')), f'{size} 7 could not press Done')
            ok(await on(pg, '/'), f'{size} 7 Done went to {await path(pg)}, not Home')
            ok(not await shown(pg, S('resume-bar'), 400), f'{size} 7 a Resume bar is on Home after Done')
            await shot(pg, size, '09-home-after-done', rep)
            # the workout is in Recent workouts and the day is marked on the calendar
            recent = await text(pg, S('recent-workouts', 'screen-3')) or ''
            ok('No workouts yet' not in recent and len(recent) > 0, f'{size} 7 the finished workout is not in Recent workouts: {recent[:120]!r}')
            # tapping today on the calendar shows it
            marked = await pg.evaluate("""()=>{const e=[...document.querySelectorAll('[data-testid^="week-day-"][data-testid$="-dot"]')]
              .find(n=>n.getBoundingClientRect().height>0);return e?e.dataset.testid.replace('-dot',''):null}""")
            ok(marked is not None, f'{size} 7 the finished workout left no mark on the week calendar')
            if marked:
                ok(await tap(pg, S(marked)), f'{size} 7 could not tap the marked day')
                sheet = await text(pg, S('day-sheet')) or ''
                ok('workout' in sheet.lower() or len(sheet) > 0, f'{size} 7 the day sheet did not open on the marked day')
                ok(await shown(pg, S('day-workout-0', 'day-sheet'), 1500), f'{size} 7 the day sheet shows no workout for the day just finished')
                await shot(pg, size, '10-day-sheet-history', rep)
                await tap(pg, S('day-sheet-done'))

            # 8 no coach and no ad on the loop screens; Profile has no hidden cards
            await go(pg, '/workout', '?workout=1&picked=Chest:2')
            if await shown(pg, S('screen-5'), 1200):
                ok(not await shown(pg, S('ask-coach', 'screen-5'), 400), f'{size} 8 Ask the coach is still on the Exercise page')
                ok(not await shown(pg, S('banner-ad'), 300), f'{size} 8 a banner ad is on the Exercise page')
            # GYM-330 to GYM-334, before and during a workout
            for q in ('?exercises=barbell-bench-press,dumbbell-pendlay-row', '?workout=1&exercises=barbell-bench-press,dumbbell-pendlay-row'):
                await go(pg, '/workout', q)
                for kept in ('sets-card', 'why-it-works', 'your-stats'):
                    ok(await shown(pg, S(kept, 'screen-5')), f'{size} 8 {kept} is missing from the Exercise page {q}')
                for gone in ('jump-chips', 'related', 'videos', 'suggestion-box', 'comments'):
                    ok(await pg.query_selector(S(gone, 'screen-5')) is None, f'{size} 8 {gone} is still on the Exercise page {q}')
            await go(pg, '/workout', '?exercises=barbell-bench-press&slim=off')
            for back in ('jump-chips', 'related', 'videos', 'suggestion-box', 'comments'):
                ok(await shown(pg, S(back, 'screen-5')), f'{size} 9 {back} is gone, not hidden')
            await go(pg, '/pick-exercises', '?coach=1')
            ok(not await shown(pg, S('saved-row-coach', 'screen-4'), 500), f'{size} 8 the AI coach row is still in Saved workouts')
            ok(not await shown(pg, S('banner-ad'), 300), f'{size} 8 a banner ad is on Pick exercises')
            await go(pg, '/profile')
            ok(not await shown(pg, S('photos-card', 'screen-9'), 400), f'{size} 8 the Progress photos card is still in Profile')
            ok(not await shown(pg, S('card-friends', 'screen-9'), 300), f'{size} 8 the friends sharing card is still in Profile')
            ok(not await shown(pg, S('card-world', 'screen-9'), 300), f'{size} 8 the world sharing card is still in Profile')
            ok(not await shown(pg, S('card-contacts', 'screen-9'), 300), f'{size} 8 the contacts card is still in Profile')
            ok(await shown(pg, S('card-body', 'screen-9')) or await shown(pg, S('screen-9')), f'{size} 8 Profile itself did not open')

            # 9 nothing was deleted: ?slim=off opens every hidden screen again in a test build.
            # The ad and Go Pro are also hidden by GYM-289 (everyone is Pro), so they need its own escape hatch too.
            for p, area in HIDDEN:
                q = '?slim=off&plan=free' if area in ('ads', 'pro') else '?slim=off'
                await go(pg, p, q)
                ok(await path(pg) == p, f'{size} 9 {p} ({area}) is gone, not hidden: {q} opened {await path(pg)}')

        ok(not errs, f'{size} 10 console errors {errs[:3]}')
        await b.close()


async def main():
    global SHOTS
    args = sys.argv[1:]
    if '--shots' in args:
        i = args.index('--shots')
        SHOTS = args[i + 1]
        del args[i:i + 2]
        os.makedirs(SHOTS, exist_ok=True)
    size = args[0] if args else 'phone'
    reps = int(args[1]) if len(args) > 1 else 1
    await run(size, reps)
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))
    sys.exit(1 if fails else 0)


asyncio.run(main())
