"""Checks the navigation Ryan set on 2026-12-14 in a real browser (GYM-307, GYM-308, GYM-309, GYM-310).

  1 GYM-307: the five main buttons in order (Home, Muscle group, Workout, Leaderboard, AI coach) in the phone bar,
    the tablet rail and the computer side menu; no Social button; each button opens its screen and is the one lit.
  2 GYM-307: Social is a Menu line beside Friends, opens Social at every size, and is the one control lit there.
  3 GYM-308: the Muscle group page is titled "Muscle group", lists every muscle group (Chest, Back, Shoulders, Arms,
    Legs, Glutes, Core) with its picture, has no back button when opened from its main button, asks for a group when
    Next is pressed with none picked, and Next with a group picked opens Pick exercises on that group's exercises.
    Back there returns to the Muscle group page. Several groups can be picked. No sideways scroll.
  4 GYM-309: the Workout screen has Start workout above Give me a workout. It opens the Muscle group page, then
    Pick exercises, then Your workout, and Back returns one step each time, down to the Workout screen.
    With a workout in progress the existing "resume or stop" question still shows (GYM-92, not a new flow).
  5 GYM-310: Social holds Coaches marked "Coming soon": not a button, not focusable, a tap opens nothing, and its
    words are plain text a screen reader reads in order.
  6 GYM-289: none of this shows a Go Pro line or a paid screen.

Build a test build and serve it, then once per size, with how many times to repeat:
    GYM_BASE=http://localhost:8302 python3 scripts/check-nav.py phone 10
Add --shots <folder> to save the proof pictures (first repeat only).
Needs Python with Playwright and Chrome. Prints JSON with the number of checks and every failure.
"""
import asyncio
import json
import os
import sys

from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8302')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
FRAME = {'phone': 'bottom-bar', 'tablet': 'rail', 'desktop': 'side-menu'}
BUTTONS = [('main-home', 'Home', '/'), ('main-muscle', 'Muscle group', '/muscle-group'), ('main-workout', 'Workout', '/pick-exercises'),
           ('main-leaderboard', 'Leaderboard', '/leaderboard'), ('main-coach', 'AI coach', '/ai-coach')]
# The seven everyday muscle groups Ryan named. The picker also shows Cardio and Stretching, as it did on Home.
GROUPS = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core']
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
    e = await el(pg, sel, wait)
    if not e:
        return False
    await e.scroll_into_view_if_needed()
    await e.click()
    await pg.wait_for_timeout(400)
    return True


async def shown(pg, sel, wait=2500):
    return await el(pg, sel, wait) is not None


async def day(pg):
    """Today's muscles, as Change beside the title says them to a screen reader (GYM-424)."""
    e = pg.locator('[data-testid="change-muscles"]:visible').last
    return (await e.get_attribute('aria-label')).split('Today: ')[1] if await e.count() else None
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


# The slim app (Ryan, 2026-12-19, GYM-314) switches areas off. Nothing here was deleted, so every page below
# opens with ?slim=off, which puts that switch aside in a test build: everything this check was written for is
# still checked, ready for the day one line in src/slim/slim-loop.ts brings an area back. scripts/check-slim.py
# checks the other side of it: that none of the hidden areas is reachable while the switch is on.
async def go(pg, p, q=''):
    if 'slim=' not in p + q: q += ('&' if '?' in p + q else '?') + 'slim=off'
    # The first page of Pick exercises is hidden (GYM-362); this keeps its checks running until it is removed.
    await pg.goto(BASE + p + q + ('&' if '?' in p + q else '?') + 'pickFirst=on', wait_until='networkidle')
    await pg.wait_for_timeout(900)


async def shot(pg, size, name, rep):
    if SHOTS and rep == 0:
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=os.path.join(SHOTS, f'{name}-{size}.png'))


async def title(pg):
    return await pg.evaluate("""()=>{const h=[...document.querySelectorAll('[data-testid="top-bar"] [role="heading"]')]
      .find(e=>e.getBoundingClientRect().width>0);return h?h.innerText.trim():null}""")


async def main_buttons(pg, frame):
    """The main buttons in the frame, in reading order, with which one is lit."""
    return await pg.evaluate("""(f)=>[...document.querySelectorAll('[data-testid="'+f+'"] [data-testid^="main-"]')]
      .filter(e=>e.getBoundingClientRect().width>0)
      .sort((a,b)=>{const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();return Math.abs(x.top-y.top)>4?x.top-y.top:x.left-y.left})
      .map(e=>{const r=e.getBoundingClientRect();const t=[...e.querySelectorAll('[dir]')].find(n=>n.children.length===0);
        return {id:e.dataset.testid,label:e.innerText.trim(),lit:e.getAttribute('aria-current')==='page',w:r.width,h:r.height,
          cut:t?(t.scrollWidth>t.clientWidth+0.5):false,role:e.getAttribute('role'),name:e.getAttribute('aria-label')}})""", frame)


async def open_menu(pg, size):
    if size == 'desktop':
        return True
    return await tap(pg, S('menu-button'))


async def menu_lines(pg):
    return await pg.evaluate("""()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
      const root=[...document.querySelectorAll('[data-testid="screen-13"]')].find(vis)||[...document.querySelectorAll('[data-testid="side-menu"]')].find(vis);
      if(!root)return [];
      return [...root.querySelectorAll('[data-testid^="line-"]')].filter(vis).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top)
        .map(e=>({id:e.dataset.testid,label:e.innerText.trim().split('\\n')[0],lit:e.getAttribute('aria-current')==='page',h:e.getBoundingClientRect().height}))}""")


async def step_on(pg):
    """Which step of Pick exercises is selected."""
    for step, part in (('groups', 'muscle-groups'), ('exercises', 'pick-exercises-step')):
        if await shown(pg, S(part, 'screen-4'), 600):
            return step
    return None


async def no_sideways(pg):
    return await pg.evaluate('document.documentElement.scrollWidth<=innerWidth')


async def run(size, reps):
    w, h = SIZES[size]
    frame = FRAME[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
        for rep in range(reps):
            # 1 GYM-307: the five buttons, in order, no Social, each opens its screen and is the one lit
            await go(pg, '/', '?noAds=1')
            bar = await main_buttons(pg, frame)
            ok([i['label'] for i in bar] == [x[1] for x in BUTTONS], f'{size} 1 main buttons {[i["label"] for i in bar]}')
            ok([i['id'] for i in bar] == [x[0] for x in BUTTONS], f'{size} 1 main button ids {[i["id"] for i in bar]}')
            ok(not await shown(pg, S('main-social'), 300), f'{size} 1 Social is still a main button')
            ok(all(i['w'] >= 44 and i['h'] >= 44 for i in bar), f'{size} 1 a main button is under 44 px: {[(i["id"], round(i["w"]), round(i["h"])) for i in bar]}')
            ok(not any(i['cut'] for i in bar), f'{size} 1 a main button label is cut off: {[i["label"] for i in bar if i["cut"]]}')
            ok(all(i['role'] == 'button' and i['name'] == i['label'] for i in bar), f'{size} 1 a main button has no role or name: {bar}')
            await shot(pg, size, '01-home-five-buttons', rep)
            for tid, label, target in BUTTONS:
                await go(pg, '/stats', '?noAds=1')
                ok(await tap(pg, S(tid, frame)), f'{size} 1 no {tid}')
                ok(await on(pg, target), f'{size} 1 {label} opened {await path(pg)}')
                lit = [i['id'] for i in await main_buttons(pg, frame) if i['lit']]
                ok(lit == [tid], f'{size} 1 after {label} the lit buttons are {lit}')
            # every size has only one set of main buttons in view (one menu, GYM-252)
            others = [f for f in FRAME.values() if f != frame]
            for other in others:
                ok(not await shown(pg, S(other), 200), f'{size} 1 {other} shows as well as {frame}')

            # 2 GYM-307: Social is a Menu line beside Friends, opens Social, and is the one lit control there
            await go(pg, '/', '?noAds=1')
            ok(await open_menu(pg, size), f'{size} 2 no menu button')
            lines = await menu_lines(pg)
            labels = [i['label'] for i in lines]
            ok('Social' in labels, f'{size} 2 no Social line in the menu: {labels}')
            for beside in ('Profile', 'Workout settings', 'Saved workouts', 'Friends'):
                ok(beside in labels, f'{size} 2 the menu lost {beside}: {labels}')
            ok('Social' in labels and 'Friends' in labels and labels.index('Social') + 1 == labels.index('Friends'), f'{size} 2 Social is not beside Friends: {labels}')
            ok(all(i['h'] >= 44 for i in lines), f'{size} 2 a menu line is under 44 px')
            # 6 nothing paid shows (GYM-289)
            ok('Go Pro' not in labels and not any(x.startswith('Pro,') for x in labels), f'{size} 6 a paid line shows: {labels[:2]}')
            await shot(pg, size, '02-menu-social-line', rep)
            ok(await tap(pg, S('line-social')), f'{size} 2 Social line not tappable')
            ok(await on(pg, '/social') and await shown(pg, S('screen-8')), f'{size} 2 Social line opened {await path(pg)}')
            ok(not await shown(pg, S('screen-13'), 300), f'{size} 2 the Menu stayed open after Social')
            ok(await title(pg) == 'Social', f'{size} 2 Social title {await title(pg)!r}')
            lit = [i['id'] for i in await main_buttons(pg, frame) if i['lit']]
            ok(lit == [], f'{size} 2 a main button is lit on Social: {lit}')
            await open_menu(pg, size)
            lit = [i['id'] for i in await menu_lines(pg) if i['lit']]
            ok(lit == ['line-social'], f'{size} 2 lit menu lines on Social: {lit}')
            # the keyboard reaches it too
            await go(pg, '/stats', '?noAds=1')
            await open_menu(pg, size)
            await pg.focus(S('line-social') + ' >> visible=true')
            await pg.keyboard.press('Enter')
            ok(await on(pg, '/social'), f'{size} 2 Enter on the Social line opened {await path(pg)}')

            # 3 GYM-308: the Muscle group page
            await go(pg, '/', '?noAds=1')
            ok(await tap(pg, S('main-muscle', frame)), f'{size} 3 no Muscle group button')
            ok(await on(pg, '/muscle-group') and await shown(pg, S('screen-14')), f'{size} 3 Muscle group opened {await path(pg)}')
            ok(await title(pg) == 'Muscle group', f'{size} 3 title {await title(pg)!r}')
            ok(not await shown(pg, S('back-button'), 300), f'{size} 3 a back button shows when opened from the main button')
            for group in GROUPS:
                ok(await shown(pg, S('group-' + group, 'screen-14'), 600), f'{size} 3 no {group} tile')
                ok(await attr(pg, S('group-' + group, 'screen-14'), 'role', 600) == 'checkbox' and await attr(pg, S('group-' + group, 'screen-14'), 'aria-label', 600) == group, f'{size} 3 {group} tile role or name')
                ok(await shown(pg, S('muscle-picture-' + group, 'screen-14'), 600), f'{size} 3 no picture on {group}')
                ok(await shown(pg, S('star-' + group, 'screen-14'), 600), f'{size} 3 no star on {group}')
            sizes = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-14"] [data-testid^="group-"]')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]})""")
            ok(len(sizes) == 9 and all(x >= 44 and y >= 44 for x, y in sizes), f'{size} 3 tiles {sizes}')
            ok(await no_sideways(pg), f'{size} 3 sideways scroll on the Muscle group page')
            # the "how long since you trained it" card that sat with Home's picker
            ok(await shown(pg, S('not-trained', 'screen-14')), f'{size} 3 no Not trained lately card')
            await shot(pg, size, '03-muscle-group-page', rep)
            # Next with none picked shows every exercise (GYM-372), and Muscles comes back here
            ok(await text(pg, S('groups-count', 'screen-14')) == 'All muscle groups are selected', f'{size} 3 count {await text(pg, S("groups-count", "screen-14"))!r}')
            await tap(pg, S('next-pick', 'screen-14'))
            ok(await path(pg) == '/pick-exercises' and await day(pg) == 'none picked', f'{size} 3 Next with none picked: {await path(pg)}')
            await tap(pg, S('change-muscles'))
            ok(await path(pg) == '/muscle-group', f'{size} 3 Muscles did not come back: {await path(pg)}')
            # pick one: it is ticked, Next opens its exercises
            await tap(pg, S('group-Chest', 'screen-14'))
            ok(await attr(pg, S('group-Chest', 'screen-14'), 'aria-checked') == 'true', f'{size} 3 Chest not ticked')
            # several can be picked, as on Home
            await tap(pg, S('group-Back', 'screen-14'))
            ok(await text(pg, S('groups-count', 'screen-14')) == '2 muscle groups picked', f'{size} 3 two picked reads {await text(pg, S("groups-count", "screen-14"))!r}')
            await tap(pg, S('group-Back', 'screen-14'))
            ok(await text(pg, S('groups-count', 'screen-14')) == '1 muscle group picked', f'{size} 3 one picked reads {await text(pg, S("groups-count", "screen-14"))!r}')
            await shot(pg, size, '04-muscle-group-chest-picked', rep)
            ok(await tap(pg, S('next-pick', 'screen-14')), f'{size} 3 no Next')
            ok(await on(pg, '/pick-exercises') and await step_on(pg) == 'exercises', f'{size} 3 Next opened {await path(pg)} step {await step_on(pg)}')
            ok(await day(pg) == 'Chest', f'{size} 3 exercises are for {await day(pg)!r}')
            rows = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="ex-row-"]')].filter(e=>e.getBoundingClientRect().height>0).length""")
            ok(rows > 0, f'{size} 3 no exercise rows for Chest')
            await shot(pg, size, '05-chest-exercises', rep)
            # Back returns to the Muscle group page, Chest still ticked, and still no back button there
            ok(await tap(pg, S('change-muscles')), f'{size} 3 no Back on the exercise step')
            ok(await on(pg, '/muscle-group') and await shown(pg, S('screen-14')), f'{size} 3 Back from exercises opened {await path(pg)}')
            ok(await attr(pg, S('group-Chest', 'screen-14'), 'aria-checked') == 'true', f'{size} 3 Chest lost its tick after Back')
            ok(not await shown(pg, S('back-button'), 300), f'{size} 3 a back button shows outside the Start workout flow')
            # a group under Not trained lately opens that group's exercises, and Back returns here
            first = await pg.evaluate("""()=>{const e=[...document.querySelectorAll('[data-testid="screen-14"] [data-testid^="not-trained-"]')].find(e=>e.getAttribute('role')==='button'&&e.getBoundingClientRect().height>0);return e?e.dataset.testid:null}""")
            if ok(first is not None, f'{size} 3 no group row under Not trained lately'):
                await tap(pg, S(first, 'screen-14'))
                ok(await on(pg, '/pick-exercises') and await step_on(pg) == 'exercises', f'{size} 3 {first} opened {await path(pg)} step {await step_on(pg)}')
                await tap(pg, S('change-muscles'))
                ok(await on(pg, '/muscle-group'), f'{size} 3 Back from {first} opened {await path(pg)}')
            # the Workout button's own Muscle groups step still goes back to itself, not to the page
            await tap(pg, S('main-workout', frame))
            ok(await on(pg, '/pick-exercises') and await step_on(pg) == 'groups', f'{size} 3 Workout button opened {await path(pg)} step {await step_on(pg)}')
            await tap(pg, S('next-pick', 'screen-4'))
            ok(await step_on(pg) == 'exercises', f'{size} 3 Next on the Workout screen: step {await step_on(pg)}')
            await tap(pg, S('change-muscles'))
            ok(await path(pg) == '/pick-exercises' and await step_on(pg) == 'groups', f'{size} 3 Back on the Workout screen went to {await path(pg)} step {await step_on(pg)}')
            # by address, and a star still moves a group first
            await go(pg, '/muscle-group', '?noAds=1')
            ok(await shown(pg, S('screen-14')) and await title(pg) == 'Muscle group', f'{size} 3 the address did not open the page')
            order = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-14"] [data-testid^="group-"]')].map(e=>e.dataset.testid.slice(6))""")
            ok(order[:2] == ['Chest', 'Back'] and set(GROUPS) <= set(order), f'{size} 3 tile order {order}')
            await tap(pg, S('star-Legs', 'screen-14'))
            order = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-14"] [data-testid^="group-"]')].map(e=>e.dataset.testid.slice(6))""")
            ok(order[:3] == ['Chest', 'Back', 'Legs'], f'{size} 3 starring Legs gave {order}')
            # the keyboard: Space ticks a tile
            await pg.focus(S('group-Core', 'screen-14') + ' >> visible=true')
            await pg.keyboard.press('Space')
            await pg.wait_for_timeout(300)
            ok(await attr(pg, S('group-Core', 'screen-14'), 'aria-checked') == 'true', f'{size} 3 Space did not tick Core')

            # 4 GYM-309: Start workout, above Give me a workout, and Back at every step
            await go(pg, '/pick-exercises', '?noAds=1')
            ok(await text(pg, S('start-workout-flow', 'screen-4')) == 'Start workout', f'{size} 4 no Start workout button')
            ok(await attr(pg, S('start-workout-flow', 'screen-4'), 'role') == 'button', f'{size} 4 Start workout has no button role')
            tops = await pg.evaluate("""()=>{const t=(id)=>{const e=[...document.querySelectorAll('[data-testid="screen-4"] [data-testid="'+id+'"]')].find(e=>e.getBoundingClientRect().height>0);return e?e.getBoundingClientRect():null};
              const a=t('start-workout-flow'),b=t('give-me-workout-card');return a&&b?[a.bottom,b.top,a.height,a.width]:null}""")
            ok(tops is not None and tops[0] <= tops[1] and tops[2] >= 44 and tops[3] >= 44, f'{size} 4 Start workout is not above Give me a workout: {tops}')
            # black bold on the orange (Ryan, 2026-12-12)
            look = await pg.evaluate("""()=>{const e=[...document.querySelectorAll('[data-testid="screen-4"] [data-testid="start-workout-flow"]')].find(e=>e.getBoundingClientRect().height>0);
              const t=e.querySelector('[dir]');const s=getComputedStyle(t);return [getComputedStyle(e).backgroundColor,s.color,s.fontFamily+' '+s.fontWeight]}""")
            ok(look[0] == 'rgb(255, 122, 26)' and look[1] == 'rgb(0, 0, 0)' and 'bold' in look[2].lower().replace('700', 'bold'), f'{size} 4 Start workout look {look}')
            # the rest of the Workout screen is as it was
            for part in ('give-me-workout-card', 'muscle-groups', 'next-bar'):
                ok(await shown(pg, S(part, 'screen-4'), 800), f'{size} 4 the Workout screen lost {part}')
            await shot(pg, size, '06-workout-start-workout', rep)
            ok(await tap(pg, S('start-workout-flow', 'screen-4')), f'{size} 4 Start workout not tappable')
            ok(await on(pg, '/muscle-group') and await shown(pg, S('screen-14')), f'{size} 4 Start workout opened {await path(pg)}')
            ok(await attr(pg, S('back-button'), 'aria-label') == 'Back to Workout', f'{size} 4 back button on the Muscle group page: {await attr(pg, S("back-button"), "aria-label", 300)!r}')
            lit = [i['id'] for i in await main_buttons(pg, frame) if i['lit']]
            ok(lit == ['main-muscle'], f'{size} 4 lit on the Muscle group page: {lit}')
            await shot(pg, size, '07-start-flow-muscle-group', rep)
            await tap(pg, S('group-Legs', 'screen-14'))
            ok(await tap(pg, S('next-pick', 'screen-14')), f'{size} 4 no Next')
            ok(await on(pg, '/pick-exercises') and await step_on(pg) == 'exercises', f'{size} 4 Next opened {await path(pg)} step {await step_on(pg)}')
            ok(await day(pg) == 'Legs', f'{size} 4 exercises are for {await day(pg)!r}')
            await shot(pg, size, '08-start-flow-pick-exercises', rep)
            # pick the first exercise; there is no step line (GYM-341)
            row = await pg.evaluate("""()=>{const e=[...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="ex-pick-"]')].find(e=>e.getBoundingClientRect().height>0);return e?e.dataset.testid:null}""")
            picked = row is not None and await tap(pg, S(row, 'screen-4'))
            ok(picked, f'{size} 4 no exercise row to pick ({row})')
            ok(not await shown(pg, S('step-switch', 'screen-4'), 300), f'{size} 4 the step line is still there')
            # Let's go starts the workout; Back returns to the exercise step
            ok(await tap(pg, S('lets-go', 'screen-4')) and await on(pg, '/workout'), f'{size} 4 Lets go opened {await path(pg)}')
            await shot(pg, size, '09-start-flow-workout', rep)
            ok(await tap(pg, S('back-button')), f'{size} 4 no back button on the Workout page')
            ok(await on(pg, '/pick-exercises') and await step_on(pg) == 'exercises', f'{size} 4 Back from the Workout page: {await path(pg)} step {await step_on(pg)}')
            ok(await tap(pg, S('change-muscles')), f'{size} 4 no Back on Pick exercises')
            ok(await on(pg, '/muscle-group') and await shown(pg, S('screen-14')), f'{size} 4 Back from Pick exercises opened {await path(pg)}')
            ok(await attr(pg, S('group-Legs', 'screen-14'), 'aria-checked') == 'true', f'{size} 4 Legs lost its tick')
            ok(await attr(pg, S('back-button'), 'aria-label') == 'Back to Workout', f'{size} 4 the Muscle group page lost its back button after one round')
            ok(await tap(pg, S('back-button')), f'{size} 4 no back button')
            ok(await on(pg, '/pick-exercises') and await step_on(pg) == 'groups' and await shown(pg, S('start-workout-flow', 'screen-4')), f'{size} 4 Back from the Muscle group page: {await path(pg)} step {await step_on(pg)}')
            ok(not await shown(pg, S('back-button'), 300), f'{size} 4 the Workout screen has a back button')
            # going back never loops: the Muscle group button now opens the page with no back button
            await tap(pg, S('main-muscle', frame))
            ok(await on(pg, '/muscle-group') and not await shown(pg, S('back-button'), 300), f'{size} 4 the page keeps a back button after the flow ended')
            # Start workout a second time opens the page again
            await tap(pg, S('main-workout', frame))
            # Let's go started a workout above (GYM-327), so the button opens it; its Back to muscle groups opens Pick exercises
            ok(await on(pg, '/workout'), f'{size} 4 Workout button with a workout going opened {await path(pg)}')
            await tap(pg, S('today-plan-back', 'screen-5'))
            await on(pg, '/pick-exercises')
            await tap(pg, S('start-workout-flow', 'screen-4'))
            ok(await on(pg, '/muscle-group'), f'{size} 4 second Start workout opened {await path(pg)}')
            # The browser's own back button from the Muscle group page is not pinned here: the main places share one
            # tab history (GYM-02), so it follows that rule and not the Start workout flow. See "left" in the change note.
            # a workout in progress: the existing question, no new flow
            await go(pg, '/pick-exercises', '?workout=1&selected=Chest&noAds=1')
            ok(await text(pg, S('start-workout-flow', 'screen-4')) == 'Start workout', f'{size} 4 Start workout wording with a workout in progress')
            await tap(pg, S('start-workout-flow', 'screen-4'))
            ok(await on(pg, '/muscle-group'), f'{size} 4 Start workout with a workout in progress opened {await path(pg)}')
            await tap(pg, S('next-pick', 'screen-14'))
            ok(await shown(pg, S('resume-or-stop-ask', 'screen-14')) and await path(pg) == '/muscle-group', f'{size} 4 no resume or stop question')
            await tap(pg, S('ask-resume', 'screen-14'))
            ok(await on(pg, '/workout'), f'{size} 4 Resume my workout opened {await path(pg)}')

            # 5 GYM-310: Coaches, coming soon
            await go(pg, '/social', '?noAds=1')
            card = S('coaches-card', 'screen-8')
            ok(await shown(pg, card), f'{size} 5 no Coaches entry on Social')
            words = (await text(pg, card) or '').split('\n')
            ok(words[0] == 'Coaches' and words[-1] == 'Coming soon', f'{size} 5 Coaches words {words}')
            ok(await text(pg, S('coaches-soon', 'screen-8')) == 'Coming soon', f'{size} 5 no Coming soon tag')
            facts = await pg.evaluate("""()=>{const c=[...document.querySelectorAll('[data-testid="screen-8"] [data-testid="coaches-card"]')].find(e=>e.getBoundingClientRect().height>0);
              const inside=[c,...c.querySelectorAll('*')];
              const tag=c.querySelector('[data-testid="coaches-soon"]');const t=tag.querySelector('[dir]');
              const top=(id)=>{const e=[...document.querySelectorAll('[data-testid="screen-8"] [data-testid="'+id+'"]')].find(e=>e.getBoundingClientRect().height>0);return e?e.getBoundingClientRect().top:null};
              return {roles:inside.map(e=>e.getAttribute('role')).filter(Boolean),tab:inside.filter(e=>e.tabIndex>=0).length,
                hidden:inside.filter(e=>e.getAttribute('aria-hidden')==='true').length,cursor:getComputedStyle(c).cursor,
                bg:getComputedStyle(tag).backgroundColor,color:getComputedStyle(t).color,weight:getComputedStyle(t).fontFamily+' '+getComputedStyle(t).fontWeight,
                fits:t.scrollWidth<=t.clientWidth+0.5,inView:c.getBoundingClientRect().right<=innerWidth,
                leaderboardTop:top('leaderboard-card'),top:c.getBoundingClientRect().top}}""")
            ok(not any(r in ('button', 'link') for r in facts['roles']) and facts['tab'] == 0, f'{size} 5 Coaches looks tappable to a screen reader or the keyboard: {facts["roles"]}, {facts["tab"]} focusable')
            ok(facts['hidden'] == 0, f'{size} 5 part of Coaches is hidden from screen readers')
            ok(facts['cursor'] != 'pointer', f'{size} 5 Coaches shows a pointer')
            ok(facts['bg'] == 'rgb(255, 122, 26)' and facts['color'] == 'rgb(0, 0, 0)' and 'bold' in facts['weight'].lower().replace('700', 'bold'), f'{size} 5 Coming soon is not black bold on orange: {facts["bg"]} {facts["color"]} {facts["weight"]}')
            ok(facts['fits'] and facts['inView'], f'{size} 5 Coming soon is cut off')
            ok(facts['leaderboardTop'] is not None and facts['top'] > facts['leaderboardTop'], f'{size} 5 Coaches is not under the Leaderboard card')
            await shot(pg, size, '10-social-coaches-coming-soon', rep)
            # a tap opens nothing
            before = await pg.evaluate('location.href')
            e = await el(pg, card)
            await e.scroll_into_view_if_needed()
            await e.click()
            await pg.wait_for_timeout(500)
            ok(await pg.evaluate('location.href') == before and await shown(pg, S('screen-8')), f'{size} 5 a tap on Coaches went to {await path(pg)}')
            dialogs = await pg.evaluate("""()=>[...document.querySelectorAll('[role="dialog"],[aria-modal="true"]')].filter(e=>e.getBoundingClientRect().height>0).length""")
            ok(dialogs == 0, f'{size} 5 a tap on Coaches opened something')
            # nothing about hiring or paying
            body = (await text(pg, S('screen-8')) or '').lower()
            ok(not any(word in body for word in ('$', 'price', 'pay ', 'payment', 'subscribe', 'book a coach')), f'{size} 5 Social mentions payment')
            ok(await no_sideways(pg), f'{size} 5 sideways scroll on Social')
            # the Leaderboard card and Find friends are still there
            ok(await shown(pg, S('leaderboard-card', 'screen-8')) and await shown(pg, S('find-friends', 'screen-8')) and await shown(pg, S('activity', 'screen-8')), f'{size} 5 Social lost a part')
            # 6 paid screens stay hidden: their addresses still open Home
            for paid in ('/go-pro', '/ad'):
                await go(pg, paid)
                ok(await on(pg, '/'), f'{size} 6 {paid} opened {await path(pg)}')
        ok(not errs, f'{size} console errors {errs[:3]}')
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
