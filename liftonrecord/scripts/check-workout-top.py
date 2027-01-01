"""Checks what Ryan asked for on the Workout page on 2026-12-23 (GYM-349 to GYM-358) in a real browser.

- Swiping right to left opens the next exercise and left to right the one before, with a tug at both ends; scrolling,
  the 3D figure and a number still being typed are left alone (GYM-349).
- The orange Add more exercises button, with the page's name under it on a phone (GYM-350).
- Today: ... under the sets (GYM-351), no Finish in the Previous and Next row (GYM-352), no Picked for today (GYM-357).
- The star shows as on, starred on Pick exercises or here (GYM-353). The Android side of that bug does not show in a browser.
- A done set's check mark is green (GYM-354); the next exercise's button waits for every set (GYM-356).
- Finish workout is white and never moves while the page scrolls (GYM-355).
- Your stats follows the range for an exercise with no history (GYM-358).

Serve a TEST build first (see check-exercise-order.py), then:
    GYM_BASE=http://localhost:8104 python3 scripts/check-workout-top.py phone 1 [screenshots folder]
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright

from keep_typed import keep_typed
from last_exercise import to_last_exercise, workout_going

BASE = os.environ.get('GYM_BASE', 'http://localhost:8104')
SIZES = {'narrow': (320, 700), 'phone': (390, 844), 'tablet': (1024, 768), 'desktop': (1440, 900)}
ORANGE, WHITE, GREEN = 'rgb(255, 122, 26)', 'rgb(255, 255, 255)', 'rgb(52, 199, 106)'
NEW = 'dumbbell-floor-fly'
IDS = ['barbell-bench-press', 'dumbbell-pendlay-row', NEW]
fails = []; checks = 0


def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)


def T(tid): return f'[data-testid="screen-5"] [data-testid="{tid}"]'


async def run(size, reps, shots):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        for rep in range(reps):
            ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=True)
            pg = await ctx.new_page()
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            cdp = await ctx.new_cdp_session(pg)

            async def count(): return (await pg.inner_text(T('strip-count'))).strip()
            async def shown(sel): return await pg.locator(sel).locator('visible=true').count() > 0
            async def style(sel, prop): return await pg.locator(sel).locator('visible=true').first.evaluate(f'e => getComputedStyle(e).{prop}')
            async def shift(): return await pg.locator(T('workout-swipe')).evaluate('e => new DOMMatrix(getComputedStyle(e).transform).m41')
            async def shot(name):
                if shots and rep == 0:
                    os.makedirs(shots, exist_ok=True); await pg.screenshot(path=os.path.join(shots, f'{name}-{size}.png'))

            async def drag(x0, y0, x1, y1, mid=None, steps=8):
                """One finger from one point to another; `mid` runs before it lifts."""
                await cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x0, 'y': y0}]})
                for i in range(1, steps + 1):
                    await cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x0 + (x1 - x0) * i / steps, 'y': y0 + (y1 - y0) * i / steps}]})
                    await pg.wait_for_timeout(16)
                got = await mid() if mid else None
                await cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
                await pg.wait_for_timeout(900)
                return got

            async def sets_y(): return (await pg.locator(T('sets-card')).bounding_box())['y'] + 24
            async def ends():
                """Where a swipe starts and stops: across the sets, because on a wide screen the 3D figure is beside them."""
                if size in ('phone', 'narrow'): return w * .3, w * .8
                card = await pg.locator(T('sets-card')).bounding_box()
                return card['x'] + card['width'] * .1, card['x'] + card['width'] * .9
            async def left(y, mid=None):
                a, z = await ends(); return await drag(z, y, a, y + 6, mid)
            async def right(y, mid=None):
                a, z = await ends(); return await drag(a, y, z, y + 6, mid)

            await pg.goto(f'{BASE}/workout?exercises={",".join(IDS)}&selected=Chest,Back&noAds=1', wait_until='networkidle')
            await pg.wait_for_timeout(700)
            # The top (GYM-350, GYM-352, GYM-357, GYM-351)
            back = pg.locator('[data-testid="back-button"]').locator('visible=true').first
            ok((await back.inner_text()).strip() == 'Add more exercises', f'{size} back button reads {(await back.inner_text())!r}')
            ok(await back.evaluate('e => getComputedStyle(e).backgroundColor') == ORANGE, f'{size} the button is not orange')
            ok(await back.locator('img').count() == 1, f'{size} the arrow is gone')
            ok(await back.evaluate('e => [...e.querySelectorAll("*")].every(n => n.scrollWidth <= n.clientWidth + 1)'), f'{size} Add more exercises is cut off')
            if size in ('phone', 'narrow'):
                title, box = await pg.locator('[data-testid="title-below"]').bounding_box(), await back.bounding_box()
                ok(title and title['y'] >= box['y'] + box['height'], f'{size} Workout is not under the button row')
            for gone in ('strip-finish', 'today-tiles', 'logbar', 'sets-next', 'sets-add', 'finish-workout'):
                ok(not await shown(T(gone)), f'{size} {gone} shows')
            ok((await pg.locator(T('today-plan')).bounding_box())['y'] > (await pg.locator(T('sets-card')).bounding_box())['y'], f'{size} Today is still above the sets')
            await pg.click(T('workout-start')); await pg.wait_for_timeout(300)
            ok(not await shown(T('finish-workout')), f'{size} Finish workout shows on the first exercise (GYM-374)')
            await shot('1-top')

            # Swipes (GYM-349)
            y = await sets_y()
            ok(await count() == 'Exercise 1 of 3', f'{size} starts on {await count()}')
            tug = await right(y, shift)
            ok(0 < tug <= 36, f'{size} the tug at the first exercise is {tug}')
            ok(await count() == 'Exercise 1 of 3' and abs(await shift()) < 1, f'{size} swiping back from the first went to {await count()}')
            follow = await left(y, shift)
            a, z = await ends(); ok(follow < -(z - a) * .8, f'{size} the page does not follow the finger: {follow}')
            ok(await count() == 'Exercise 2 of 3' and abs(await shift()) < 1, f'{size} right to left went to {await count()}, page at {await shift()}')
            ok(not await shown(T('finish-workout')), f'{size} Finish workout shows on the second exercise (GYM-374)')
            await left(await sets_y()); ok(await count() == 'Exercise 3 of 3', f'{size} a second swipe went to {await count()}')
            tug = await left(await sets_y(), shift)
            ok(-36 <= tug < 0 and await count() == 'Exercise 3 of 3', f'{size} no tug at the last exercise: {tug}, {await count()}')
            await right(await sets_y()); await right(await sets_y())
            ok(await count() == 'Exercise 1 of 3', f'{size} swiping back twice went to {await count()}')
            await drag(w * .6, h * .75, w * .6 - 60, h * .35)
            ok(await count() == 'Exercise 1 of 3', f'{size} a slanted scroll changed the exercise')
            # A swipe that starts on a button does not press it, and a number being typed is kept
            await pg.locator(T('set-weight-1')).scroll_into_view_if_needed()
            await pg.fill(T('set-weight-1'), '185')
            plus = await pg.locator(T('set-weight-more-1')).bounding_box()
            await drag(plus['x'] + 20, plus['y'] + 20, plus['x'] + 20 - w * .5, plus['y'] + 22)
            ok(await count() == 'Exercise 2 of 3', f'{size} a swipe from the plus button went to {await count()}')
            await pg.click(T('strip-previous')); await pg.wait_for_timeout(300)
            ok((await pg.inner_text(T('set-numbers-1'))).startswith('185 lb'), f'{size} the typed weight became {await pg.inner_text(T("set-numbers-1"))}')
            # The mouse, on a computer
            y = await sets_y()
            a, z = await ends()
            await pg.mouse.move(z, y); await pg.mouse.down(); await pg.mouse.move(a, y, steps=8); await pg.mouse.up(); await pg.wait_for_timeout(700)
            ok(await count() == 'Exercise 2 of 3', f'{size} a mouse drag went to {await count()}')
            await pg.click(T('strip-previous')); await pg.wait_for_timeout(300)
            # The 3D figure keeps its own drag
            figure = pg.locator(T('model-drag'))
            try: await figure.wait_for(state='visible', timeout=20000)
            except Exception: pass
            ok(await figure.count() == 1, f'{size} the 3D figure did not load')
            if await figure.count():
                await figure.scroll_into_view_if_needed(); f = await figure.bounding_box()
                mid = f['y'] + min(f['height'], h - f['y'] - 120) / 2
                await drag(f['x'] + f['width'] * .8, mid, f['x'] + f['width'] * .2, mid)
                ok(await count() == 'Exercise 1 of 3', f'{size} turning the figure changed the exercise')

            # Finish workout is on the last exercise only (GYM-374), stays put there and is white (GYM-355)
            async def scroll_to(part):
                await pg.evaluate("""(part) => { let n = document.querySelector('[data-testid="screen-5"] [data-testid="sets-card"]');
                  while (n && !(n.scrollHeight > n.clientHeight + 4 && ['auto', 'scroll'].includes(getComputedStyle(n).overflowY))) n = n.parentElement; if (n) n.scrollTop = n.scrollHeight * part; }""", part)
                await pg.wait_for_timeout(300)
            ok(await to_last_exercise(pg) == 2 and await count() == 'Exercise 3 of 3', f'{size} Finish workout first shows on {await count()}')
            places = []
            for part in (0, .4, 1):
                await scroll_to(part); places.append(await pg.locator(T('finish-workout')).bounding_box())
            await shot('4-end')
            ok(places[0] == places[1] == places[2], f'{size} Finish workout moves: {places}')
            ok(await style(T('finish-workout'), 'backgroundColor') == WHITE, f'{size} Finish workout is not white')
            await scroll_to(0)
            for _ in range(2): await pg.click(T('strip-previous')); await pg.wait_for_timeout(300)

            # A typed number counts at once: a phone's keyboard can close without leaving the box
            box = T('set-weight-1'); was = await pg.input_value(box)
            await pg.fill(box, '45'); ok((await pg.inner_text(T('set-numbers-1'))).startswith('45 lb'), f'{size} 45 is not saved while typing')
            await pg.fill(box, ''); ok((await pg.inner_text(T('set-numbers-1'))).startswith(was), f'{size} an emptied box did not put {was} back')
            await pg.fill(box, was); await pg.evaluate('document.activeElement.blur()')

            # Green check mark (GYM-354) and Next only when every set is checked (GYM-356)
            # A done set's mark is a button of its own, beside the one that opens the set (GYM-468).
            mark = lambda n: pg.locator(f'{T(f"set-uncheck-{n}")}, {T(f"set-{n}")}').first.evaluate('e => getComputedStyle(e.firstElementChild).backgroundColor')
            ok(await mark(1) != GREEN, f'{size} set 1 is green before it is done')
            n = await pg.locator('[data-testid="screen-5"] [data-testid^="set-row-"]').count()
            for i in range(1, n + 1):
                ok(not await shown(T('sets-next')), f'{size} Next shows with {n - i + 1} sets left')
                await pg.click(T(f'set-done-{i}')); await keep_typed(pg, 'set-done-'); await pg.wait_for_timeout(120)
                ok(await mark(i) == GREEN, f'{size} the check mark of set {i} is {await mark(i)}')
            ok(await shown(T('sets-next')), f'{size} no Next with every set done')
            ok(await pg.locator(T('sets-next')).evaluate('e => [...e.querySelectorAll("*")].every(n => n.scrollWidth <= n.clientWidth + 1)'), f'{size} Next is cut off')
            await shot('2-sets-done')
            await pg.click(T('sets-more')); ok(not await shown(T('sets-next')), f'{size} Next stays with a new set to do')

            # The star, tapped here (GYM-353)
            star = lambda: pg.locator(T('exercise-star')).evaluate('e => e.innerHTML')
            named = lambda: pg.get_attribute(T('exercise-star'), 'aria-label')
            looks = {}; solid = {}
            for _ in range(2):
                solid[(await named()).split()[0]] = 'star-on' in await star()
                looks[(await named()).split()[0]] = await star()
                await pg.click(T('exercise-star')); await pg.wait_for_timeout(300)
            ok(solid == {'Add': False, 'Remove': True}, f'{size} the star is solid: {solid}')
            ok(set(looks) == {'Add', 'Remove'} and looks['Add'] != looks['Remove'], f'{size} the star does not change when tapped: {list(looks)}')

            # Your stats on an exercise with no history (GYM-358)
            await pg.click(T('strip-previous')); await pg.wait_for_timeout(300)
            week = await pg.locator('[data-testid="screen-5"] [data-testid="stats-chart-label"]').all_inner_texts()
            ok(len(week) == 7 and week[6] == 'Today' and not any('reps' in d for d in week), f'{size} 7 days with nothing logged shows {week}')
            ok(not await shown(T('stats-chart-empty')), f'{size} 7 days with nothing logged shows words, not a blank')
            await pg.locator(T('your-stats')).scroll_into_view_if_needed(); await shot('3-stats-empty-week')
            for i in (1, 2):
                await pg.fill(T(f'set-weight-{i}'), str(20 + 5 * i)); await pg.click(T(f'set-done-{i}')); await keep_typed(pg, 'set-done-'); await pg.wait_for_timeout(120)
            labels = lambda: pg.locator('[data-testid="screen-5"] [data-testid="stats-chart-label"]').all_inner_texts()
            ok(await pg.get_attribute(T('range-slider'), 'aria-valuetext') == 'Last 7 days', f'{size} the stats do not open on 7 days')
            await pg.click(T('range-1d')); one = await labels()
            await pg.click(T('range-7d')); seven = await labels()
            ok(one == ['Set 1', 'Set 2'] and len(seven) == 7 and seven[6].startswith('Today') and not any('reps' in d for d in seven[:6]), f'{size} 1 day shows {one}, 7 days shows {seven}')
            await pg.locator(T('your-stats')).scroll_into_view_if_needed(); await shot('3-stats-7-days')
            await pg.click(T('range-5y')); five = await labels()
            ok(five == ['Today'], f'{size} 5 years shows {five}')
            # The last exercise ends with Add workout (GYM-373), also only when every set is checked (GYM-356)
            for i in (3, 4):
                ok(not await shown(T('sets-add')), f'{size} Add workout shows before set {i} is done')
                # Tapping Your stats closed the open set (GYM-377)
                if not await shown(T(f'set-done-{i}')): await pg.click(T(f'set-{i}'))
                await pg.click(T(f'set-done-{i}')); await keep_typed(pg, 'set-done-'); await pg.wait_for_timeout(120)
            ok(await shown(T('sets-add')) and (await pg.inner_text(T('sets-add'))).strip() == 'Add workout', f'{size} no Add workout with every set done')
            ok(await style(T('sets-add'), 'backgroundColor') == ORANGE, f'{size} Add workout is not orange')
            ok(await shown(T('finish-workout')), f'{size} no Finish workout beside Add workout')
            await pg.locator(T('sets-add')).scroll_into_view_if_needed(); await shot('7-last-exercise-done')
            # Finish workout finishes it, and Undo on Stats reopens it with its sets (moved here from check-workout.py)
            await pg.click(T('finish-workout')); await pg.wait_for_timeout(900)
            ok(pg.url.split('?')[0].endswith('/stats'), f'{size} Finish workout went to {pg.url}')
            await pg.locator('[data-testid="stats-undo"]').locator('visible=true').first.click(); await pg.wait_for_timeout(900)
            ok(await workout_going(pg), f'{size} Undo did not reopen the workout, at {pg.url}')
            # With sets left it opens at the first exercise that has some; the last exercise still has every set done
            while await count() != 'Exercise 3 of 3': await pg.click(T('strip-next')); await pg.wait_for_timeout(400)
            ok(await shown(T('sets-add')), f'{size} the sets of the last exercise were lost by Finish and Undo')
            # An exercise with history: one bar for every time it was done, more of them on a longer range
            await pg.click(T('strip-next')); await pg.wait_for_timeout(300)
            many = []
            for r in ('30d', '90d', '1y'):
                await pg.click(T(f'range-{r}')); many.append((await pg.locator(T('stats-chart-bar')).count(), int((await pg.inner_text(T('stats-sessions'))).split()[-1])))
            ok(all(bars == sessions for bars, sessions in many) and many[0][0] <= many[1][0] <= many[2][0] and many[2][0] > 1, f'{size} bars and sessions: {many}')
            await pg.locator(T('your-stats')).scroll_into_view_if_needed(); await shot('3-stats-year')

            # Starred on Pick exercises, the star is on here (GYM-353), and the button leads to the list with the picks kept
            await back.click(); await pg.wait_for_timeout(700)
            ok(pg.url.split('?')[0].endswith('/pick-exercises'), f'{size} Add more exercises went to {pg.url}')
            ok('3' in await pg.locator('[data-testid="picked-count"]').locator('visible=true').first.inner_text(), f'{size} the picks are not kept')
            await shot('5-add-more')
            # Add workout leads to the same list, and an exercise picked there joins the same workout with its sets kept (GYM-373)
            await pg.locator('[data-testid="main-workout"]').locator('visible=true').first.click(); await pg.wait_for_timeout(700)
            while await count() != 'Exercise 3 of 3': await pg.click(T('strip-next')); await pg.wait_for_timeout(400)
            await pg.click(T('sets-add')); await pg.wait_for_timeout(700)
            ok(pg.url.split('?')[0].endswith('/pick-exercises'), f'{size} Add workout went to {pg.url}')
            rows = pg.locator('[data-testid="screen-4"] [data-testid^="ex-pick-"]').locator('visible=true')
            taken = [f'ex-pick-{i}' for i in IDS]
            fresh = next(t for t in [await rows.nth(i).get_attribute('data-testid') for i in range(await rows.count())] if t not in taken)
            await pg.locator(f'[data-testid="screen-4"] [data-testid="{fresh}"]').locator('visible=true').first.click(); await pg.wait_for_timeout(300)
            await pg.locator('[data-testid="screen-4"] [data-testid="lets-go"]').locator('visible=true').first.click(); await pg.wait_for_timeout(400)
            await pg.locator('[data-testid="screen-4"] [data-testid="start-ask-add"]').locator('visible=true').first.click(); await pg.wait_for_timeout(700)
            ok((await count()).endswith('of 4'), f'{size} the added exercise is not in the workout: {await count()}')
            while not (await count()).startswith('Exercise 3 '): await pg.click(T('strip-next')); await pg.wait_for_timeout(400)
            ok(await shown(T('sets-next')) and not await shown(T('sets-add')) and not await shown(T('finish-workout')), f'{size} the third exercise still ends the workout')
            await pg.click(T('strip-next')); await pg.wait_for_timeout(400)
            ok(await shown(T('finish-workout')), f'{size} no Finish workout on the added exercise')
            # Closed and opened in the middle of a workout, the button still leads to exercises, not to an empty list (GYM-350)
            await pg.goto(f'{BASE}/workout?save=on&noAds=1&selected=Chest&workout=1&exercises=barbell-bench-press', wait_until='networkidle')
            await pg.fill(T('set-weight-1'), '95'); await pg.wait_for_timeout(700)
            await pg.goto(f'{BASE}/workout?save=on&noAds=1', wait_until='networkidle'); await pg.wait_for_timeout(700)
            ok(await count() == 'Exercise 1 of 1', f'{size} the workout is not there after reopening: {await count()}')
            await back.click(); await pg.wait_for_timeout(700)
            listed = await pg.locator('[data-testid="screen-4"] [data-testid^="ex-pick-"]').locator('visible=true').count()
            ok(listed > 1, f'{size} Add more exercises lists {listed} exercises after reopening')
            await shot('6-add-more-reopened')
            ok(await pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), f'{size} sideways scroll')
            ok(not errs, f'{size} page errors {errs[:3]}')
            await ctx.close()
        await b.close()


if __name__ == '__main__':
    size = sys.argv[1] if len(sys.argv) > 1 else 'phone'
    asyncio.run(run(size, int(sys.argv[2]) if len(sys.argv) > 2 else 10, sys.argv[3] if len(sys.argv) > 3 else None))
    print(json.dumps({'size': size, 'checks': checks, 'fails': fails}, indent=1))
    sys.exit(1 if fails else 0)
