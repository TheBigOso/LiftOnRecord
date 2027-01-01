"""The core loop gate (GYM-368): one workout, start to finish, and every number has to be right.

This is the one check that must pass before any pull request is merged. .github/workflows/core-loop.yml runs it on
every pull request, and a wrong or lost number turns that job red. The other check scripts go wider; this one stays
short on purpose, so it is quick, and so a failure always means a person would lose something they logged.

It goes through the app only by tapping and typing, the way a person does:
  1 Home, Muscle group, Chest, Next, pick two exercises, Let's go.
  2 Type a weight and reps on two sets, and check them off. Each set and the running total must match.
  3 Close the app in the middle of the workout and open it again. Both sets must still be there.
  4 Next exercise, log a set, Finish. The summary's sets and weight moved must match.
  5 Done. Today on the Home calendar must list both exercises with the right numbers.
  6 Close the app and open it again. Today must say exactly the same.
Every number is different, so two sets swapped with each other also fails.

It also tries bugs that are already ticketed (KNOWN_BUGS). Those are printed and do not turn the job red. When the fix
is merged, take the ticket out of KNOWN_BUGS and that bug can never come back unnoticed.

Build a TEST build and serve it (or use one already served), then once per size, with how many times to repeat:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --output-dir /tmp/loop && echo '{}' > /tmp/loop/package.json
    node node_modules/expo/bin/cli serve /tmp/loop --port 8341
    GYM_BASE=http://localhost:8341 python3 scripts/check-core-loop.py phone 1 [--shots <folder>]
Needs Python with Playwright, and Chrome.
"""
import argparse
import asyncio
import os
import sys

from playwright.async_api import async_playwright, expect

from keep_typed import keep_typed

BASE = os.environ.get('GYM_BASE', 'http://localhost:8341')
SIZES = {'phone': (390, 844), 'tablet': (1024, 768), 'desktop': (1440, 900)}
FRAME = {'phone': 'bottom-bar', 'tablet': 'rail', 'desktop': 'side-menu'}
WAIT = 10_000

# Tickets for bugs that are open today. Take one out as soon as its fix is merged.
KNOWN_BUGS = set()

FIRST = [(135, 8), (140, 6)]
SECOND = [(95, 12)]


def moved(sets):
    return sum(weight * reps for weight, reps in sets)


class Loop:
    def __init__(self, page, size, shots):
        self.page, self.size, self.shots = page, size, shots
        self.step = 'opening the app'

    def at(self, test_id, inside=''):
        """The visible control with this test id. Screens left open behind this one are not visible."""
        root = f'[data-testid="{inside}"] ' if inside else ''
        return self.page.locator(f'{root}[data-testid="{test_id}"]:visible').last

    async def tap(self, test_id, inside=''):
        await self.at(test_id, inside).click()
        await keep_typed(self.page, test_id)

    async def open(self, where='/'):
        """Opens the app from scratch, with saving on. On the web a full load is closing the app and opening it."""
        await self.page.goto(f'{BASE}{where}?save=on', wait_until='networkidle')

    async def saved(self):
        await self.page.wait_for_timeout(700)  # the app writes to the device 200 ms after a change

    async def shot(self, name):
        if self.shots:
            await self.page.wait_for_timeout(400)
            await self.page.screenshot(path=os.path.join(self.shots, f'{name}-{self.size}.png'))

    async def open_set(self, n):
        row = self.at(f'set-{n}', 'screen-5')
        if await row.get_attribute('aria-expanded') != 'true':
            await row.click()

    async def type_in(self, test_id, number):
        """Taps the box, waits a moment and types, the way a person does. The box selects its old number just after the
        tap, so keys sent within about 20 ms of it can be lost, which no person is quick enough to do."""
        await self.at(test_id, 'screen-5').click()
        await self.page.wait_for_timeout(300)
        await expect(self.at(test_id, 'screen-5')).to_be_focused()
        await self.page.keyboard.type(str(number), delay=40)

    async def log(self, n, weight, reps):
        self.step = f'logging set {n} as {weight} lb x {reps}'
        await self.open_set(n)
        await self.type_in(f'set-weight-{n}', weight)
        await self.type_in(f'set-reps-{n}', reps)
        await self.tap(f'set-done-{n}', 'screen-5')
        await self.set_reads(n, weight, reps)
        await self.page.wait_for_timeout(300)  # the app moves the cursor to the next set 50 ms after a set is done

    async def set_reads(self, n, weight, reps):
        await expect(self.at(f'set-numbers-{n}', 'screen-5')).to_have_text(f'{weight} lb × {reps}')

    async def total_reads(self, sets):
        await expect(self.at('sets-summary', 'screen-5')).to_contain_text(f'{len(sets)} of ')
        await expect(self.at('sets-summary', 'screen-5')).to_contain_text(f'{moved(sets):,} lb moved')

    async def start(self):
        """Home to a started workout with two chest exercises. Gives back their ids."""
        self.step = 'starting a workout from Home'
        await self.open()
        await self.tap('main-muscle', FRAME[self.size])
        await self.tap('group-Chest', 'screen-14')
        await self.tap('next-pick')
        rows = self.page.locator('[data-testid="screen-4"] [data-testid^="ex-pick-"]:visible')
        await expect(rows.nth(1)).to_be_visible()
        ids = [(await rows.nth(i).get_attribute('data-testid')).removeprefix('ex-pick-') for i in (0, 1)]
        for i in ids:
            await self.tap(f'ex-pick-{i}', 'screen-4')
        await self.tap('lets-go', 'screen-4')
        await expect(self.at('sets-card', 'screen-5')).to_be_visible()
        return ids

    async def today_reads(self, ids):
        await self.page.locator('[data-testid^="week-day-"][aria-label*=", today,"]:visible').first.click()
        sheet = self.at('day-sheet')
        await expect(sheet).to_contain_text(f'{moved(FIRST + SECOND):,} lb moved')
        rows = sheet.locator('[data-testid^="day-exercise-"]')
        await expect(rows).to_have_count(2)
        weight, reps = max(FIRST)
        await expect(sheet.locator(f'[data-testid="day-exercise-{ids[0]}"]')).to_contain_text(
            f'{len(FIRST)} sets · top {weight} lb x {reps}')
        weight, reps = SECOND[0]
        await expect(sheet.locator(f'[data-testid="day-exercise-{ids[1]}"]')).to_contain_text(f'1 x {reps} · {weight} lb')

    async def walk(self):
        ids = await self.start()
        for n, (weight, reps) in enumerate(FIRST, 1):
            await self.log(n, weight, reps)
        await self.total_reads(FIRST)
        await self.shot('1-two-sets-logged')

        self.step = 'closing and opening the app in the middle of a workout'
        await self.saved()
        await self.open('/workout')
        for n, (weight, reps) in enumerate(FIRST, 1):
            await self.set_reads(n, weight, reps)
        await self.total_reads(FIRST)

        self.step = 'going on to the next exercise'
        first = await self.at('sets-for', 'screen-5').inner_text()
        await self.tap('strip-next', 'screen-5')
        await expect(self.at('sets-for', 'screen-5')).not_to_have_text(first)
        for n, (weight, reps) in enumerate(SECOND, 1):
            await self.log(n, weight, reps)

        self.step = 'finishing the workout'
        await self.tap('finish-workout', 'screen-5')
        await expect(self.at('stats-tile-moved', 'screen-6')).to_contain_text(f'{moved(FIRST + SECOND):,} lb')
        await expect(self.at('stats-tile-sets', 'screen-6')).to_contain_text(str(len(FIRST + SECOND)))
        await self.shot('2-finished')

        self.step = 'finding the workout on today in the Home calendar'
        await self.tap('stats-done', 'screen-6')
        await self.today_reads(ids)

        self.step = 'closing and opening the app after the workout'
        await self.saved()
        await self.open()
        await self.today_reads(ids)
        await self.shot('3-still-there-after-reopening')

    async def keyboard_closed(self):
        """GYM-363: on Android, closing the keyboard leaves the box "being typed in", so Set done has to keep the number
        without the box being left first. A click sent straight to the button does the same thing in a browser."""
        await self.start()
        self.step = 'GYM-363: Set done with the weight box still being typed in'
        await self.open_set(1)
        await self.type_in('set-reps-1', 5)
        await self.type_in('set-weight-1', 45)
        await self.at('set-done-1', 'screen-5').evaluate('button => button.click()')
        await self.set_reads(1, 45, 5)


async def attempt(browser, size, shots, ticket, name):
    """Runs one walk in a fresh browser profile. Gives back what went wrong, or None."""
    width, height = SIZES[size]
    context = await browser.new_context(viewport={'width': width, 'height': height})
    context.set_default_timeout(WAIT)
    page = await context.new_page()
    crashes = []
    page.on('pageerror', lambda e: crashes.append(str(e)[:300]))
    loop = Loop(page, size, shots)
    try:
        await getattr(loop, name)()
        return f'the page crashed: {crashes[0]}' if crashes else None
    except Exception as e:  # any stop on the way is a broken loop, whatever the reason
        if shots and ticket not in KNOWN_BUGS:
            await page.screenshot(path=os.path.join(shots, f'FAILED-{name}-{size}.png'))
        return f'{loop.step}\n{str(e)[:900]}'
    finally:
        await context.close()


async def main():
    ask = argparse.ArgumentParser()
    ask.add_argument('size', nargs='?', default='phone', choices=SIZES)
    ask.add_argument('times', nargs='?', type=int, default=1)
    ask.add_argument('--shots', default='')
    a = ask.parse_args()
    if a.times < 1:
        ask.error('times must be 1 or more')
    if a.shots:
        os.makedirs(a.shots, exist_ok=True)
    expect.set_options(timeout=WAIT)
    failed = 0
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        for run in range(1, a.times + 1):
            for ticket, name in (('GYM-368', 'walk'), ('GYM-363', 'keyboard_closed')):
                wrong = await attempt(browser, a.size, a.shots if run == 1 else '', ticket, name)
                label = f'{a.size} run {run} {name}'
                if not wrong:
                    fixed = ' (fixed: take it out of KNOWN_BUGS)' if ticket in KNOWN_BUGS else ''
                    print(f'PASS  {label}{fixed}')
                elif ticket in KNOWN_BUGS:
                    print(f'KNOWN {label}: {ticket} is still open')
                else:
                    failed += 1
                    print(f'FAIL  {label}: {wrong}')
        await browser.close()
    print(f'{"FAILED" if failed else "PASSED"}: core loop, {a.size}, {a.times} run(s), {failed} failed')
    sys.exit(1 if failed else 0)


asyncio.run(main())
