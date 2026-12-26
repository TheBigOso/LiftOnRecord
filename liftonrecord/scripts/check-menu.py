"""Checks that the phone Menu, the tablet Menu and the computer side menu are the same menu (GYM-252).

For each size it reads the menu lines in the order drawn, taps every line and records where it lands,
then compares the three sizes: the same lines, the same order, the same words, the same places. It also checks:
- Settings and Privacy open their own parts of Profile, and Stats opens Stats at every size.
- Exactly one control is lit for the screen showing (the computer side menu once lit two on Social).
- Every menu line, main button, the Close button and the identity header are at least 44 px tall.

Build and serve the web app first (test build), then:
    GYM_BASE=http://localhost:9560 python3 scripts/check-menu.py [times] [--shots DIR --tag NAME]
With --shots it saves one picture per size with the menu open: DIR/NAME-phone.png and so on.
Every page is opened with ?plan=free, so the plan line always reads "Go Pro" whatever the
everyone-gets-Pro switch is set to (GYM-94, GYM-278); the menu itself is the same either way.
Needs Python with Playwright and Chrome. Prints JSON with the number of checks and every failure.
"""
import asyncio
import json
import os
import sys

from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8082')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
# The decided order (GYM-188, GYM-190, GYM-95, GYM-02). Social is a line since it left the bottom bar (GYM-307). Developer panel shows for developer accounts (test default).
WANT = ['plan', 'exercises', 'profile', 'workout-settings', 'saved-workouts', 'coach', 'social', 'friends', 'stats',
        'settings', 'privacy', 'developer', 'sign-out']
WANT_PLACE = {'plan': '/go-pro', 'exercises': '/pick-exercises', 'profile': '/profile',
              'workout-settings': '/workout-settings', 'saved-workouts': '/pick-exercises', 'coach': '/ai-coach',
              'social': '/social', 'friends': '/social', 'stats': '/stats', 'settings': '/profile?part=settings',
              'privacy': '/profile?part=privacy', 'developer': '/developer', 'sign-out': '/sign-in'}
# The one lit control per screen. Computer: the main button when the screen is one of the five places, else its line.
# Social has no main button since GYM-307: its line is lit at every size, and no button in the bar or rail.
# Phone and tablet Menu: the line for the screen under it, or none (Home and Leaderboard have no menu line).
LIT_DESKTOP = {'/': 'main-home', '/social': 'line-social', '/muscle-group': 'main-muscle', '/pick-exercises': 'main-workout', '/stats': 'line-stats',
               '/leaderboard': 'main-leaderboard', '/profile': 'line-profile',
               '/profile?part=settings': 'line-settings', '/profile?part=privacy': 'line-privacy',
               '/ai-coach': 'main-coach', '/workout-settings': 'line-workout-settings', '/go-pro': 'line-plan',
               '/developer': 'line-developer'}
LIT_MENU = {'/': None, '/social': 'line-social', '/muscle-group': None, '/pick-exercises': 'line-exercises', '/stats': 'line-stats',
            '/leaderboard': None, '/profile': 'line-profile', '/profile?part=settings': 'line-settings',
            '/profile?part=privacy': 'line-privacy', '/ai-coach': 'line-coach',
            '/workout-settings': 'line-workout-settings', '/go-pro': 'line-plan', '/developer': 'line-developer'}
LIT_BAR = {'/': 'main-home', '/muscle-group': 'main-muscle', '/pick-exercises': 'main-workout',
           '/leaderboard': 'main-leaderboard', '/ai-coach': 'main-coach'}
# The highlight colour of a lit row (colors.accentSoft in src/constants/theme.ts).
LIT_BG = 'rgba(255, 122, 26, 0.12)'

fails = []
checks = 0


def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg)


# The menu in view: the slide-in Menu when open, else the computer side menu.
MENU_ROOT = """()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
  const m=[...document.querySelectorAll('[data-testid="screen-13"]')].find(vis);
  if(m) return m; return [...document.querySelectorAll('[data-testid="side-menu"]')].find(vis)||null}"""


async def menu_items(pg):
    return await pg.evaluate("""(rootFn)=>{const root=eval(rootFn)();if(!root)return [];
      return [...root.querySelectorAll('[data-testid^="line-"],[data-testid^="main-"]')]
        .filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0})
        .map(e=>{const r=e.getBoundingClientRect();return {id:e.dataset.testid,label:e.innerText.trim().split('\\n')[0],
          h:r.height,top:r.top,current:e.getAttribute('aria-current')==='page',bg:getComputedStyle(e).backgroundColor}})}""",
                           '(' + MENU_ROOT + ')')


async def frame_main_items(pg, frame):
    return await pg.evaluate("""(f)=>[...document.querySelectorAll('[data-testid="'+f+'"] [data-testid^="main-"]')]
      .filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0})
      .map(e=>({id:e.dataset.testid,h:e.getBoundingClientRect().height,current:e.getAttribute('aria-current')==='page'}))""",
                           frame)


# The slim app (Ryan, 2026-12-19, GYM-314) switches areas off. Nothing here was deleted, so every page below
# opens with ?slim=off, which puts that switch aside in a test build: everything this check was written for is
# still checked, ready for the day one line in src/slim/slim-loop.ts brings an area back. scripts/check-slim.py
# checks the other side of it: that none of the hidden areas is reachable while the switch is on.
async def goto(pg, p):
    # Free, so the plan line reads "Go Pro" whichever way the everyone-gets-Pro switch is set (GYM-278).
    await pg.goto(BASE + p + ('&' if '?' in p else '?') + 'plan=free&slim=off', wait_until='networkidle')
    await pg.wait_for_timeout(700)


async def tap(pg, tid):
    for _ in range(20):
        for e in await pg.query_selector_all(f'[data-testid="{tid}"]'):
            if await e.is_visible():
                await e.click()
                await pg.wait_for_timeout(450)
                return True
        await pg.wait_for_timeout(150)
    return False


async def open_menu(pg, size):
    if size == 'desktop':
        return True
    return await tap(pg, 'menu-button')


async def place(pg):
    return await pg.evaluate("""()=>{const q=new URLSearchParams(location.search).get('part');
      return location.pathname+(q?'?part='+q:'')}""")


async def height_of(pg, tid):
    return await pg.evaluate("""(t)=>{const e=[...document.querySelectorAll('[data-testid="'+t+'"]')]
      .find(e=>e.getBoundingClientRect().height>0);return e?e.getBoundingClientRect().height:null}""", tid)


async def run_size(size, shots, tag):
    w, h = SIZES[size]
    out = {'lines': [], 'labels': [], 'places': {}}
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        # 1 the lines, in the order drawn
        await goto(pg, '/social')
        ok(await open_menu(pg, size), f'{size} no menu button')
        items = await menu_items(pg)
        lines = sorted([i for i in items if i['id'].startswith('line-')], key=lambda i: i['top'])
        out['lines'] = [i['id'][5:] for i in lines]
        out['labels'] = [i['label'] for i in lines]
        ok(out['lines'] == WANT, f'{size} menu order {out["lines"]}')
        # 2 every line, the Close button, the identity header and the main buttons are at least 44 px tall
        small = [f"{i['id']}={i['h']:.0f}" for i in items if i['h'] < 44]
        for tid in ('menu-close', 'menu-identity', 'account-chip', 'wordmark', 'menu-button', 'profile-button'):
            hh = await height_of(pg, tid)
            if hh is not None and hh < 44:
                small.append(f'{tid}={hh:.0f}')
        frame = {'phone': 'bottom-bar', 'tablet': 'rail', 'desktop': 'side-menu'}[size]
        small += [f"{i['id']}={i['h']:.0f}" for i in await frame_main_items(pg, frame) if i['h'] < 44]
        ok(not small, f'{size} controls under 44 px: {small}')
        if shots:
            await goto(pg, '/social')
            await open_menu(pg, size)
            await pg.wait_for_timeout(400)
            await pg.screenshot(path=os.path.join(shots, f'{tag}-{size}.png'))
        # 3 where every line lands
        for key in out['lines']:
            await goto(pg, '/social')
            await open_menu(pg, size)
            hit = await tap(pg, 'line-' + key)
            ok(hit, f'{size} line {key} not tappable')
            await pg.wait_for_timeout(500)
            out['places'][key] = await place(pg)
            ok(out['places'][key] == WANT_PLACE.get(key), f'{size} line {key} landed on {out["places"][key]}')
            if key == 'stats':
                ok(await pg.evaluate("""()=>!!document.querySelector('[data-testid="screen-6"]')"""),
                   f'{size} Stats line did not show Stats')
            if key in ('settings', 'privacy'):
                await pg.wait_for_timeout(500)
                top = await pg.evaluate("""(t)=>{const e=[...document.querySelectorAll('[data-testid="'+t+'"]')]
                  .find(e=>e.getBoundingClientRect().height>0);return e?e.getBoundingClientRect().top:null}""",
                                        f'profile-{key}-part')
                ok(top is not None and 0 <= top < h * 0.4, f'{size} {key} line did not open at its part (top {top})')
        # 4 exactly one lit control for the screen showing
        for pth in LIT_DESKTOP:
            await goto(pg, pth)
            if size == 'desktop':
                items = await menu_items(pg)
                want = LIT_DESKTOP[pth]
            else:
                bar = await frame_main_items(pg, frame)
                lit_bar = [i['id'] for i in bar if i['current']]
                ok(lit_bar == ([LIT_BAR[pth]] if pth in LIT_BAR else []), f'{size} {pth} bar lit {lit_bar}')
                await open_menu(pg, size)
                items = await menu_items(pg)
                want = LIT_MENU[pth]
            lit = [i['id'] for i in items if i['current']]
            ok(lit == ([want] if want else []), f'{size} {pth} lit {lit}, want {want}')
            # The look matches: only the lit row has the highlight colour (the Go Pro line always has it, GYM-188).
            painted = [i['id'] for i in items if i['bg'] == LIT_BG and i['id'] != 'line-plan']
            ok(painted == ([want] if want and want != 'line-plan' else []), f'{size} {pth} painted {painted}')
        ok(not errs, f'{size} page errors {errs[:3]}')
        await b.close()
    return out


async def main():
    args = sys.argv[1:]
    shots = tag = None
    if '--shots' in args:
        i = args.index('--shots')
        shots = args[i + 1]
        del args[i:i + 2]
        os.makedirs(shots, exist_ok=True)
    if '--tag' in args:
        i = args.index('--tag')
        tag = args[i + 1]
        del args[i:i + 2]
    reps = int(args[0]) if args else 1
    result = {}
    for rep in range(reps):
        result = {size: await run_size(size, shots if rep == 0 else None, tag or 'menu') for size in SIZES}
        # 5 the three menus: the same lines, the same order, the same words, the same places
        ref = result['phone']
        for size in ('tablet', 'desktop'):
            ok(result[size]['lines'] == ref['lines'],
               f'{size} lines differ from phone: {result[size]["lines"]} vs {ref["lines"]}')
            ok(result[size]['labels'] == ref['labels'], f'{size} words differ from phone: {result[size]["labels"]}')
            ok(result[size]['places'] == ref['places'], f'{size} places differ from phone: {result[size]["places"]}')
    print(json.dumps({'checks': checks, 'failed': len(fails), 'fails': fails[:40],
                      'menus': {s: list(zip(r['lines'], [r['places'].get(k) for k in r['lines']]))
                                for s, r in result.items()}},
                     indent=1))
    sys.exit(1 if fails else 0)


asyncio.run(main())
