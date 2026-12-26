"""The week calendar checks (GYM-272, GYM-280). Two modes.

Unit mode compiles src/home/calendar.ts, swipe.ts and calendar.test.ts to plain JavaScript in a temporary folder and
runs the test with `node --test`, `times` times (default 10, per GYM-100). Each run uses another time zone (UTC, Los
Angeles, Auckland, Kolkata, New York), so local dates are checked on both sides of UTC and across daylight saving
changes.

Browser mode drives the week strip on Home in a real browser with real touch events (not only a mouse), which is
what the GYM-280 validation run asked for. It would have caught, and now guards, the four defects it found:
  1 a tap on any day with a touch screen jumped to next week, and swipes only ever went forward
  2 on a phone the tapped day's card sat about 1,300 px below the fold, so nothing seemed to happen
    (since GYM-306, 2026-12-14, a tapped day opens in a sheet over Home, and the check is that the sheet is on screen)
  3 Home opened on the last day trained (yesterday) instead of today
  5 the picked day carried no aria-selected, so a screen reader could not tell which day was picked

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web && node node_modules/expo/bin/cli serve --port 8082
Usage (from liftonrecord/):
    python3 scripts/check-calendar.py [times]                  the unit test
    python3 scripts/check-calendar.py browser <size> [reps]    the browser checks (phone, tablet, desktop)
Prints JSON with the number of checks and every failure.
"""
import json, os, re, shutil, subprocess, sys, tempfile

ZONES = ['UTC', 'America/Los_Angeles', 'Pacific/Auckland', 'Asia/Kolkata', 'America/New_York']
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')


def main():
    times = int(sys.argv[1]) if len(sys.argv) > 1 else 10
    fails, checks, passed_total = [], 0, 0
    out = tempfile.mkdtemp(prefix='calendar-')
    try:
        config = {
            'compilerOptions': {
                'target': 'es2022', 'module': 'nodenext', 'moduleResolution': 'nodenext', 'rootDir': SRC, 'outDir': out,
                'noCheck': True, 'isolatedModules': True, 'skipLibCheck': True, 'esModuleInterop': True,
            },
            'files': [os.path.join(SRC, 'home', 'calendar.test.ts')],
        }
        path = os.path.join(out, 'tsconfig.json')
        with open(path, 'w') as f:
            json.dump(config, f)
        r = subprocess.run(['node', os.path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc'), '-p', path], capture_output=True, text=True, cwd=ROOT)
        checks += 1
        if r.returncode != 0:
            fails.append('compile failed: ' + r.stdout[-2000:] + r.stderr[-2000:])
        else:
            test_file = os.path.join(out, 'home', 'calendar.test.js')
            for i in range(times):
                r = subprocess.run(['node', '--test', '--test-reporter=tap', test_file], capture_output=True, text=True, cwd=out, env={**os.environ, 'TZ': ZONES[i % len(ZONES)]})
                passed = int((re.search(r'^# pass (\d+)', r.stdout, re.M) or [0, 0])[1])
                failed = int((re.search(r'^# fail (\d+)', r.stdout, re.M) or [0, 0])[1])
                passed_total += passed
                checks += 1
                if r.returncode != 0 or failed or not passed:
                    fails.append(f'run {i + 1} ({ZONES[i % len(ZONES)]}): {failed} failed\n' + r.stdout[-3000:] + r.stderr[-1000:])
    finally:
        shutil.rmtree(out, ignore_errors=True)
    print(json.dumps({'checks': checks, 'runs': times, 'unit_tests_passed': passed_total, 'failed': len(fails)}))
    for f in fails:
        print('FAIL:', f)
    sys.exit(1 if fails else 0)


# ----- browser mode (GYM-280): real touch events on the week strip ---------------------------------------------
BASE = os.environ.get('GYM_BASE', 'http://localhost:8082')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']


async def browser_mode(size, reps):
    from playwright.async_api import async_playwright
    w, h = SIZES[size]
    fails, checks = [], 0

    def ok(good, msg):
        nonlocal checks
        checks += 1
        if not good:
            fails.append(msg)

    async with async_playwright() as play:
        browser = await play.chromium.launch(channel='chrome', args=['--no-sandbox'])
        # has_touch, so the page gets real touch events and Playwright can send them.
        context = await browser.new_context(viewport={'width': w, 'height': h}, has_touch=True)
        page = await context.new_page()
        errs = []
        page.on('pageerror', lambda e: errs.append(str(e)[:200]))
        page.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
        cdp = await context.new_cdp_session(page)

        async def shown(tid, wait=3000):
            waited = 0
            while True:
                for e in await page.query_selector_all(f'[data-testid="{tid}"]'):
                    if await e.is_visible():
                        return True
                if waited >= wait:
                    return False
                await page.wait_for_timeout(120)
                waited += 120

        async def home(query=''):
            await page.goto(BASE + '/' + query, wait_until='networkidle')
            await page.wait_for_timeout(700)
            await shown('screen-3')

        async def text(tid):
            for e in await page.query_selector_all(f'[data-testid="{tid}"]'):
                if await e.is_visible():
                    return (await e.inner_text()).strip()
            return None

        async def box(tid):
            for e in await page.query_selector_all(f'[data-testid="{tid}"]'):
                if await e.is_visible():
                    return await e.bounding_box()
            return None

        async def aria(tid):
            return await page.get_attribute(f'[data-testid="{tid}"]', 'aria-selected')

        async def touch_tap(tid):
            """A real touch tap on an element, after bringing it into view: on a phone a tap on a day scrolls
            Home down to the day's card, so the strip has to be scrolled back to first, as a person would."""
            for e in await page.query_selector_all(f'[data-testid="{tid}"]'):
                if await e.is_visible():
                    await e.scroll_into_view_if_needed()
                    await page.wait_for_timeout(500)
                    b = await e.bounding_box()
                    if not b:
                        return False
                    await page.touchscreen.tap(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2)
                    await page.wait_for_timeout(600)
                    return True
            return False

        async def touch_move(tid, dx, dy, steps=6):
            """A real touch swipe over an element: touchStart, touchMove, touchEnd through the browser itself."""
            for e in await page.query_selector_all(f'[data-testid="{tid}"]'):
                if await e.is_visible():
                    await e.scroll_into_view_if_needed()
                    await page.wait_for_timeout(300)
                    break
            b = await box(tid)
            if not b:
                return False
            x, y = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
            await cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
            for step in range(1, steps + 1):
                await cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x + dx * step / steps, 'y': y + dy * step / steps}]})
                await page.wait_for_timeout(16)
            await cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
            await page.wait_for_timeout(450)
            return True

        async def mouse_drag(tid, dx, dy):
            for e in await page.query_selector_all(f'[data-testid="{tid}"]'):
                if await e.is_visible():
                    await e.scroll_into_view_if_needed()
                    await page.wait_for_timeout(300)
                    break
            b = await box(tid)
            if not b:
                return False
            x, y = b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
            await page.mouse.move(x, y)
            await page.mouse.down()
            for step in range(1, 7):
                await page.mouse.move(x + dx * step / 6, y + dy * step / 6)
            await page.mouse.up()
            await page.wait_for_timeout(450)
            return True

        async def close_sheet():
            """Closes the day's sheet with its X (a real touch tap) and waits for it to go."""
            if not await touch_tap('day-sheet-close-x'):
                return False
            for _ in range(20):
                if await box('day-sheet') is None:
                    return True
                await page.wait_for_timeout(120)
            return False

        async def in_view(tid):
            """Is the card on screen: its top inside the window and at least 40 px of it showing?"""
            b = await box(tid)
            if not b:
                return None
            return await page.evaluate('([t, bo]) => t >= -1 && t <= innerHeight - 40', [b['y'], b['height']])

        for rep in range(reps):
            await home()
            now = await page.evaluate('()=>{const d=new Date();return [d.getFullYear(), d.getMonth(), d.getDate(), d.getDay()]}')
            year, month, dom, dow = now
            today_long = f'{WEEKDAYS[dow]}, {MONTHS[month]} {dom}'
            today_index = (dow + 6) % 7  # the strip starts on Monday

            # GYM-303, GYM-306 (Ryan, 2026-12-14): Home has no day section under the calendar any more, and a day
            # opens in a sheet only when it is tapped. Defect 3 (Home opens on today) is the mark checked below.
            ok(await box('day-detail') is None and await box('day-sheet') is None, f'{size} a day is showing on Home before any tap')

            # Defect 5: the picked day says so in the page, and only one day does.
            marks = [await aria(f'week-day-{i}') for i in range(7)]
            ok(all(m is not None for m in marks), f'{size} a day cell has no aria-selected: {marks}')
            ok(marks.count('true') == 1, f'{size} aria-selected is not on exactly one day: {marks}')
            ok(marks[today_index] == 'true', f'{size} today is not the day marked: {marks} today {today_index}')
            ok(await aria('recent-day-0') is not None and await aria('recent-day-1') is not None,
               f'{size} the last two days have no aria-selected')

            # Defect 1: a tap with a touch screen picks the day it is on and never pages the week.
            for index in range(7):
                day = await page.get_attribute(f'[data-testid="week-day-{index}"]', 'aria-disabled')
                if day == 'true':
                    continue
                ok(await touch_tap(f'week-day-{index}'), f'{size} day {index} not there to tap')
                ok(await text('week-title-text') == 'This week', f'{size} a touch tap on day {index} moved the week to {await text("week-title-text")!r}')
                ok(await aria(f'week-day-{index}') == 'true', f'{size} a touch tap on day {index} did not pick it')
                ok([await aria(f'week-day-{i}') for i in range(7)].count('true') == 1, f'{size} touch tap on day {index} left two days picked')

                # Defect 2: what the tap opened is on screen, wherever the person tapped: the day's sheet (GYM-306).
                ok(await in_view('day-sheet') is True, f'{size} after a touch tap on day {index} the day sheet is off screen ({await box("day-sheet")})')
                opened = await text('day-detail-title')
                if index == today_index:
                    ok(opened is not None and opened.startswith(today_long), f'{size} today opened as {opened!r}, wanted {today_long!r}')
                else:
                    ok(opened is not None and opened.startswith(WEEKDAYS[(index + 1) % 7]), f'{size} day {index} opened as {opened!r}')
                ok(await close_sheet(), f'{size} the sheet of day {index} did not close')

            # Defect 1: a swipe moves one week the way it was made, and a short or an up and down move moves nothing.
            await home()
            ok(await touch_move('week-strip', -140, 0), f'{size} could not swipe the strip')
            ok(await text('week-title-text') == 'Next week', f'{size} a swipe left gave {await text("week-title-text")!r}, wanted Next week')
            await touch_move('week-strip', 140, 0)
            ok(await text('week-title-text') == 'This week', f'{size} a swipe right from next week gave {await text("week-title-text")!r}')
            await touch_move('week-strip', 140, 0)
            ok(await text('week-title-text') == 'Last week', f'{size} a swipe right gave {await text("week-title-text")!r}, wanted Last week')
            await touch_move('week-strip', -140, 0)
            ok(await text('week-title-text') == 'This week', f'{size} a swipe left from last week gave {await text("week-title-text")!r}')
            await touch_move('week-strip', 20, 0)
            ok(await text('week-title-text') == 'This week', f'{size} a 20 px touch move paged to {await text("week-title-text")!r}')
            await touch_move('week-strip', 0, 120)
            ok(await text('week-title-text') == 'This week', f'{size} an up and down touch move paged to {await text("week-title-text")!r}')
            await touch_move('week-strip', 30, 150)
            ok(await text('week-title-text') == 'This week', f'{size} a mostly up and down touch move paged to {await text("week-title-text")!r}')

            # The same with a mouse: a click picks the day, a clear drag pages, a small drag does not.
            await home()
            b = await box('week-day-0')
            await page.mouse.click(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2)
            await page.wait_for_timeout(400)
            ok(await text('week-title-text') == 'This week', f'{size} a mouse click paged to {await text("week-title-text")!r}')
            ok(await aria('week-day-0') == 'true', f'{size} a mouse click did not pick Monday')
            ok(await box('day-sheet') is not None and await close_sheet(), f'{size} a mouse click on Monday did not open its sheet, or it did not close')
            await mouse_drag('week-strip', 20, 0)
            ok(await text('week-title-text') == 'This week', f'{size} a 20 px mouse drag paged to {await text("week-title-text")!r}')
            # A 20 px mouse drag ends as a click on the day under it, which opens that day's sheet (GYM-306): close it.
            if await box('day-sheet') is not None:
                ok(await close_sheet(), f'{size} the sheet opened by a small mouse drag did not close')
            await mouse_drag('week-strip', 160, 0)
            ok(await text('week-title-text') == 'Last week', f'{size} a mouse drag right gave {await text("week-title-text")!r}')
            await mouse_drag('week-strip', -160, 0)
            ok(await text('week-title-text') == 'This week', f'{size} a mouse drag left gave {await text("week-title-text")!r}')

            # Defect 2: the two last-two-days buttons also bring their card into view.
            for index in (0, 1):
                await home()
                ok(await touch_tap(f'recent-day-{index}'), f'{size} last two days button {index} not there')
                ok(await aria(f'recent-day-{index}') == 'true', f'{size} last two days button {index} not marked picked')
                ok(await in_view('day-sheet') is True, f'{size} after tapping last two days button {index} the day sheet is off screen ({await box("day-sheet")})')

            # The order Ryan asked for on 2026-12-14: the calendar, then Stats and Leaderboards under it; no picker.
            await home()
            tops = await page.evaluate("""()=>['week-strip','home-stats','home-leaderboard','muscle-groups'].map(t=>{const e=[...document.querySelectorAll('[data-testid="'+t+'"]')].find(x=>x.offsetParent);return e?Math.round(e.getBoundingClientRect().top+scrollY):null})""")
            ok(tops[0] is not None and tops[1] is not None and tops[2] is not None and tops[0] < tops[1] <= tops[2] and tops[3] is None, f'{size} Home order changed: {tops}')
            ok(not await page.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{size} sideways scroll')

        ok(not errs, f'{size} errors: {errs[:3]}')
        await browser.close()
    print(json.dumps({'mode': 'browser', 'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'browser':
        import asyncio
        asyncio.run(browser_mode(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 3))
    else:
        main()
