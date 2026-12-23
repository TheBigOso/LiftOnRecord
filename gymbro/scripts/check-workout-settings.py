"""Checks Workout settings (screen 11: GYM-194, GYM-195, GYM-180, GYM-181, GYM-182, GYM-183) in a real browser.

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8110
Then run, once per size, with how many times to repeat:
    GYM_BASE=http://localhost:8110 python3 scripts/check-workout-settings.py phone 1
Prints the number of checks and every failure.
"""
import os
import asyncio, sys, json
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8110')
SIZES = {'phone': (390, 844), 'narrow': (320, 640), 'tablet': (1024, 768), 'desktop': (1440, 900)}
GOALS = ['strength', 'endurance', 'hiit', 'one-rep-max', 'muscle-size']
GOAL_WORDS = {'strength': 'strength', 'endurance': 'endurance', 'hiit': 'HIIT', 'one-rep-max': 'one-rep max', 'muscle-size': 'muscle size'}
REST = {'strength': '2 to 5 minutes', 'endurance': '30 to 60 seconds', 'hiit': '15 to 30 seconds', 'one-rep-max': '3 to 5 minutes', 'muscle-size': '60 to 90 seconds'}
STYLES = ['straight', 'pyramid', 'reverse-pyramid', 'five-by-five', 'drop', 'super']
STANDARD = {'straight': (4, 10), 'pyramid': (5, 10), 'reverse-pyramid': (5, 2), 'five-by-five': (5, 5), 'drop': (3, 10), 'super': (3, 10)}
LINES = ['Straight sets, 4 sets of 10.', 'Pyramid 10-8-6-4-2, 5 sets of 10, 8, 6, 4, 2.', 'Reverse pyramid, 5 sets of 2, 4, 6, 8, 10.',
         '5x5, 5 sets of 5.', 'Drop sets, 3 sets of 10 with the last set the drop set.', 'Supersets, 3 sets of 10 with exercises paired two by two.']
ROOT = '[data-testid="screen-11"]'
fails = []; checks = 0

def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)

async def shown(pg, tid, wait=2500, root=''):
    waited = 0
    while True:
        for e in await pg.query_selector_all(f'{root} [data-testid="{tid}"]'.strip()):
            if await e.is_visible(): return True
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120

async def click(pg, tid, root=''):
    if not await shown(pg, tid, root=root): return False
    # Home stays mounted underneath other screens, so the screen on top is the last one in the page.
    for e in reversed(await pg.query_selector_all(f'{root} [data-testid="{tid}"]'.strip())):
        if await e.is_visible():
            await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(350); return True
    return False

async def tap(pg, tid): return await click(pg, tid, ROOT)

async def text(pg, tid, root=''):
    for e in reversed(await pg.query_selector_all(f'{root} [data-testid="{tid}"]'.strip())):
        if await e.is_visible(): return (await e.inner_text()).strip()
    return None

async def path(pg): return await pg.evaluate('location.pathname')
async def on(pg, p, wait=3000):
    waited = 0
    while await path(pg) != p:
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120
    return True

async def go(pg, p, q=''):
    await pg.goto(BASE + p + q, wait_until='networkidle'); await pg.wait_for_timeout(700)
async def state(pg): return await pg.evaluate('window.__workoutSettings ? window.__workoutSettings() : null')
async def checked(pg, prefix):
    return await pg.evaluate(f"""()=>[...document.querySelectorAll('{ROOT} [data-testid^="{prefix}-"][role=radio]')].filter(e=>e.getAttribute('aria-checked')==='true').map(e=>e.dataset.testid.slice({len(prefix) + 1}))""")
async def ids(pg, prefix):
    return await pg.evaluate(f"""()=>[...document.querySelectorAll('{ROOT} [data-testid^="{prefix}-"][role=radio]')].map(e=>e.dataset.testid.slice({len(prefix) + 1}))""")

async def from_menu(pg, size):
    """Opens Workout settings the way people do: its line in the Menu, or in the side menu on a computer."""
    if size != 'desktop' and await path(pg) != '/menu': await click(pg, 'menu-button')
    await click(pg, 'line-workout-settings')
    return await on(pg, '/workout-settings') and await shown(pg, 'screen-11')

async def run(size, reps):
    w, h = SIZES[size]
    wide = size in ('tablet', 'desktop')
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
        for rep in range(reps):
            # 1 the screen, its title, back button and words
            await go(pg, '/workout-settings')
            ok(await shown(pg, 'screen-11'), f'{size} no screen 11')
            ok((await text(pg, 'top-bar') or '').find('Workout settings') >= 0, f'{size} title: {await text(pg, "top-bar")!r}')
            ok(await pg.get_attribute('[data-testid="back-button"] >> visible=true', 'aria-label') == 'Back to Profile', f'{size} back button label')
            ok(await text(pg, 'settings-intro', ROOT) == 'Change these anytime.', f'{size} intro {await text(pg, "settings-intro", ROOT)!r}')
            heads = await pg.evaluate(f"""()=>[...document.querySelectorAll('{ROOT} [role=heading]')].map(e=>e.innerText.trim())""")
            ok(heads[:2] == ['What are you looking for?', 'Style'], f'{size} headings {heads}')
            # 2 goal cards: five, in order, default Muscle size, one at a time
            ok(await ids(pg, 'goal') == GOALS, f'{size} goal order {await ids(pg, "goal")}')
            ok(await checked(pg, 'goal') == ['muscle-size'], f'{size} default goal {await checked(pg, "goal")}')
            for g in GOALS:
                await tap(pg, f'goal-{g}')
                ok(await checked(pg, 'goal') == [g], f'{size} goal {g}: checked {await checked(pg, "goal")}')
            # 3 style chips: six, in order, default Straight sets, one at a time, numbers in plain words
            ok(await ids(pg, 'style') == STYLES, f'{size} style order {await ids(pg, "style")}')
            ok(await checked(pg, 'style') == ['straight'], f'{size} default style {await checked(pg, "style")}')
            lines = [await text(pg, f'style-line-{s}', ROOT) for s in STYLES]
            ok(lines == LINES, f'{size} style lines {lines}')
            ok(await text(pg, 'style-note', ROOT) == 'Your style sets your standard sets and reps. You can still change any exercise.', f'{size} style note')
            for s in STYLES:
                await tap(pg, f'style-{s}')
                ok(await checked(pg, 'style') == [s], f'{size} style {s}: checked {await checked(pg, "style")}')
            ok((await state(pg))['writes'] == 0, f'{size} a tap alone wrote: {(await state(pg))["writes"]}')
            # 4 What this changes card: tablet and computer only, follows the picks
            ok(await shown(pg, 'changes-card', 600, ROOT) == wide, f'{size} changes card shown={not wide}')
            if wide:
                await tap(pg, 'goal-muscle-size'); await tap(pg, 'style-straight')
                t = await text(pg, 'changes-text', ROOT)
                ok(t == 'With muscle size and straight sets, every picked exercise starts at 4 sets of 10, with 60 to 90 seconds rest between sets.', f'{size} changes text {t!r}')
                await tap(pg, 'goal-strength'); await tap(pg, 'style-five-by-five')
                ok(await text(pg, 'changes-text', ROOT) == 'With strength and 5x5, every picked exercise starts at 5 sets of 5, with 2 to 5 minutes rest between sets.', f'{size} changes text after picks {await text(pg, "changes-text", ROOT)!r}')
            # rest times from Ryan (2026-12-07): one for every goal
            if wide:
                await tap(pg, 'style-straight')
                for g, rest in REST.items():
                    await tap(pg, f'goal-{g}')
                    want = f'With {GOAL_WORDS[g]} and straight sets, every picked exercise starts at 4 sets of 10' + (f', with {rest} rest between sets.' if rest else '.')
                    ok(await text(pg, 'changes-text', ROOT) == want, f'{size} rest for {g}: {await text(pg, "changes-text", ROOT)!r}')
            names = await pg.evaluate(f"""()=>[...document.querySelectorAll('{ROOT} [data-testid^="goal-"][role=radio]')].map(e=>e.innerText.trim())""")
            ok(names == ['Strength', 'Endurance', 'HIIT', 'One-rep max', 'Muscle size'], f'{size} goal cards carry extra words {names}')
            ok(await text(pg, 'settings-save-note', ROOT) == 'Saved when you tap Save or leave this screen.', f'{size} save note')
            # 5 keyboard: Space and Enter pick
            await pg.focus(f'{ROOT} [data-testid="goal-endurance"]'); await pg.keyboard.press('Space'); await pg.wait_for_timeout(200)
            ok(await checked(pg, 'goal') == ['endurance'], f'{size} Space did not pick a goal')
            await pg.focus(f'{ROOT} [data-testid="style-drop"]'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200)
            ok(await checked(pg, 'style') == ['drop'], f'{size} Enter did not pick a style')
            # 6 sizes: touch targets, names, no sideways scroll
            small = await pg.evaluate(f"""()=>[...document.querySelectorAll('{ROOT} [role=radio], {ROOT} [data-testid="settings-save"]')].filter(e=>{{const r=e.getBoundingClientRect();return r.height<44||r.width<44}}).map(e=>e.dataset.testid)""")
            ok(not small, f'{size} small targets {small}')
            nameless = await pg.evaluate(f"""()=>[...document.querySelectorAll('{ROOT} [role=radio], {ROOT} [role=button]')].filter(e=>!(e.getAttribute('aria-label')||'').trim()).map(e=>e.dataset.testid)""")
            ok(not nameless, f'{size} controls with no name {nameless}')
            ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{size} sideways scroll')
            cut = await pg.evaluate(f"""()=>[...document.querySelectorAll('{ROOT} [role=radio] [dir]')].filter(e=>e.getBoundingClientRect().width>0&&e.scrollWidth>e.clientWidth+0.5).map(e=>e.innerText)""")
            ok(not cut, f'{size} text cut off {cut}')
            # 7 The way in today: the Menu line (the side menu on a computer). GYM-302 took the goal and its Change link off
            # Home. Save goes back there, says so, and the standard is filled
            await go(pg, '/')
            ok(await from_menu(pg, size), f'{size} the Workout settings line opened {await path(pg)}')
            await tap(pg, 'goal-strength'); await tap(pg, 'style-pyramid')
            await tap(pg, 'settings-save')
            home = '/' if size == 'desktop' else '/menu'
            note = 'today-message' if size == 'desktop' else 'workout-settings-saved-note'
            ok(await on(pg, home), f'{size} Save landed on {await path(pg)}')
            ok(await text(pg, note) == 'Workout settings saved. Your workouts are set up this way from now on.', f'{size} saved message {await text(pg, note)!r}')
            st = await state(pg)
            ok(st['goal'] == 'strength' and st['style'] == 'pyramid' and st['writes'] == 1, f'{size} saved {st}')
            ok((st['standardSets'], st['standardReps']) == STANDARD['pyramid'], f'{size} pyramid standard {st}')
            if size == 'desktop':
                ok('Focus: strength' in (await text(pg, 'account-chip') or ''), f'{size} account chip {await text(pg, "account-chip")!r}')
            # reopening shows the saved picks
            await from_menu(pg, size)
            ok(await checked(pg, 'goal') == ['strength'] and await checked(pg, 'style') == ['pyramid'], f'{size} reopen picks {await checked(pg, "goal")} {await checked(pg, "style")}')
            # every style fills its standard, and is the one picked when the page opens again
            for s in STYLES:
                await tap(pg, f'style-{s}'); await tap(pg, 'settings-save'); await on(pg, home)
                st = await state(pg)
                ok(st['style'] == s and (st['standardSets'], st['standardReps']) == STANDARD[s], f'{size} style {s} standard {st}')
                await from_menu(pg, size)
                ok(await checked(pg, 'style') == [s], f'{size} style {s} reopened as {await checked(pg, "style")}')
            # a goal change alone leaves the standard alone; every goal is saved and picked when the page opens again
            prev = 'strength'
            for g in GOALS:
                writes = (await state(pg))['writes']
                await tap(pg, f'goal-{g}'); await tap(pg, 'settings-save'); await on(pg, home)
                st = await state(pg)
                ok(st['goal'] == g, f'{size} goal {g} saved as {st["goal"]}')
                if size == 'desktop':
                    ok(f'Focus: {GOAL_WORDS[g]}' in (await text(pg, 'account-chip') or ''), f'{size} account chip for {g}: {await text(pg, "account-chip")!r}')
                ok((st['standardSets'], st['standardReps']) == STANDARD['super'], f'{size} goal {g} changed the standard {st}')
                ok(st['writes'] == writes + (0 if g == prev else 1), f'{size} goal {g} writes {st["writes"]} after {writes}')
                prev = g
                await from_menu(pg, size)
                ok(await checked(pg, 'goal') == [g], f'{size} goal {g} reopened as {await checked(pg, "goal")}')
            # Save with nothing changed: no write, still lands and says saved
            writes = (await state(pg))['writes']
            await tap(pg, 'settings-save')
            ok(await on(pg, home) and (await state(pg))['writes'] == writes, f'{size} Save with no change wrote or stayed')
            ok(await text(pg, note) == 'Workout settings saved.', f'{size} no change message {await text(pg, note)!r}')
            # 8 Save from Profile lands on Profile
            await go(pg, '/profile')
            ok(await click(pg, 'open-11'), f'{size} no open-11 on Profile')
            ok(await on(pg, '/workout-settings'), f'{size} Profile line opened {await path(pg)}')
            await tap(pg, 'goal-endurance'); await tap(pg, 'settings-save')
            ok(await on(pg, '/profile'), f'{size} Save from Profile landed on {await path(pg)}')
            ok((await state(pg))['goal'] == 'endurance', f'{size} Profile save {await state(pg)}')
            # 9 Back saves, once; no change writes nothing
            await go(pg, '/workout-settings')
            await tap(pg, 'goal-hiit'); await tap(pg, 'style-five-by-five')
            ok(await click(pg, 'back-button'), f'{size} no back button')
            ok(await on(pg, '/profile'), f'{size} Back went to {await path(pg)}')
            st = await state(pg)
            ok(st['goal'] == 'hiit' and st['style'] == 'five-by-five' and st['writes'] == 1, f'{size} Back did not save once {st}')
            await click(pg, 'main-home'); await on(pg, '/')
            ok(await text(pg, 'today-message') == 'Your workouts are set up this way from now on.', f'{size} message after Back {await text(pg, "today-message")!r}')
            await from_menu(pg, size)
            ok(await checked(pg, 'goal') == ['hiit'] and await checked(pg, 'style') == ['five-by-five'], f'{size} picks after Back {await checked(pg, "goal")} {await checked(pg, "style")}')
            await go(pg, '/workout-settings'); await click(pg, 'back-button'); await on(pg, '/profile')
            ok((await state(pg))['writes'] == 0, f'{size} Back with no change wrote {(await state(pg))["writes"]}')
            # changed and changed back: nothing to write
            await go(pg, '/workout-settings'); await tap(pg, 'goal-strength'); await tap(pg, 'goal-muscle-size'); await click(pg, 'back-button'); await on(pg, '/profile')
            ok((await state(pg))['writes'] == 0, f'{size} changed back wrote {(await state(pg))["writes"]}')
            # 10 leaving by a main button saves too
            await go(pg, '/workout-settings'); await tap(pg, 'goal-one-rep-max')
            # The Muscle group button: Social left the bar for the Menu (GYM-307) and the slim app took the
            # Leaderboard and AI coach buttons off it too (GYM-314), so three buttons are left.
            await click(pg, 'main-muscle'); await on(pg, '/muscle-group')
            ok((await state(pg))['goal'] == 'one-rep-max', f'{size} leaving by the Muscle group button did not save {await state(pg)}')
            # 11 Save twice fast: one write
            await go(pg, '/workout-settings'); await tap(pg, 'goal-strength')
            await pg.click(f'{ROOT} [data-testid="settings-save"]', click_count=2, delay=30); await pg.wait_for_timeout(600)
            ok((await state(pg))['writes'] == 1, f'{size} double Save wrote {(await state(pg))["writes"]}')
            # 12 a failed write: stays, says so, keeps the picks, even after leaving
            # (the screen's code loads when the screen first opens, so the test switch goes in its own address)
            await go(pg, '/workout-settings', '?settingsFail=1')
            await tap(pg, 'goal-strength'); await tap(pg, 'style-drop'); await tap(pg, 'settings-save')
            ok(await path(pg) == '/workout-settings', f'{size} failed Save left to {await path(pg)}')
            ok(await text(pg, 'settings-error', ROOT) == 'Not saved: no connection. Your picks are kept. Tap Save to try again.', f'{size} error {await text(pg, "settings-error", ROOT)!r}')
            await click(pg, 'back-button'); await on(pg, '/profile'); await click(pg, 'open-11'); await on(pg, '/workout-settings')
            ok(await checked(pg, 'goal') == ['strength'] and await checked(pg, 'style') == ['drop'], f'{size} failed picks lost {await checked(pg, "goal")} {await checked(pg, "style")}')
            ok(await shown(pg, 'settings-error', 800, ROOT), f'{size} no error after reopening')
            ok((await state(pg))['goal'] == 'muscle-size', f'{size} failed write saved {await state(pg)}')
            # 13 the Menu and the side menu open it
            await go(pg, '/stats')
            if size != 'desktop': await click(pg, 'menu-button')
            ok(await click(pg, 'line-workout-settings'), f'{size} no Workout settings line')
            ok(await on(pg, '/workout-settings') and await shown(pg, 'screen-11'), f'{size} menu line opened {await path(pg)}')
            # 14 an address with from= returns there
            await go(pg, '/workout-settings', '?from=/stats'); await tap(pg, 'goal-hiit'); await tap(pg, 'settings-save')
            ok(await on(pg, '/stats'), f'{size} from=/stats landed on {await path(pg)}')
            await go(pg, '/workout-settings', '?from=/menu'); await tap(pg, 'settings-save')
            ok(await on(pg, '/menu'), f'{size} from=/menu landed on {await path(pg)}')
            # 15 narrow phone: nothing sideways
            if size == 'phone':
                await pg.set_viewport_size({'width': 320, 'height': 640}); await go(pg, '/workout-settings')
                ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), 'phone 320 sideways scroll')
                cut = await pg.evaluate(f"""()=>[...document.querySelectorAll('{ROOT} [role=radio] [dir]')].filter(e=>e.getBoundingClientRect().width>0&&e.scrollWidth>e.clientWidth+0.5).map(e=>e.innerText)""")
                ok(not cut, f'phone 320 text cut off {cut}')
                await pg.set_viewport_size({'width': w, 'height': h})
        ok(not errs, f'{size} console errors {errs[:3]}')
        await b.close()

async def main():
    size = sys.argv[1]; reps = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    await run(size, reps)
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))
asyncio.run(main())
