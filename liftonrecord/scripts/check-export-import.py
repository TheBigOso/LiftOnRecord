"""Checks exporting and importing the workout history (GYM-429 and GYM-430, issues 1179 and 1180) and that pounds and
kilos keep their weights (GYM-432, issue 1182).

1. Unit tests, with `node --test`, in two time zones: every kind of file there and back, files typed by hand, files with
   something wrong, the safe write, and pounds to kilos.
2. In Chrome, with saving on (`?save=on`): the six Ryan asked for (export JSON, XML, Excel; import JSON, XML, Excel).
   A workout is logged by hand, a history is imported beside it, exported in each format and imported again on a new
   device. History, Stats and the calendar on Home must show it, also after closing and opening the app. The Excel file
   is also opened and saved by LibreOffice, and a log typed by hand is imported from a workbook openpyxl made.
Not covered, because a browser has neither: the phone's own file picker, Save on this phone, and the share sheet.

Needs: pip install openpyxl; LibreOffice (soffice). Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8341
Then, once per size, with how many times to repeat, and optionally a folder for screenshots:
    GYM_BASE=http://localhost:8341 python3 scripts/check-export-import.py phone 1
"""
import asyncio
import datetime as dt
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
from zoneinfo import ZoneInfo

import openpyxl
from playwright.async_api import async_playwright

from keep_typed import keep_typed

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
TESTS = ['history/files/files.test.ts', 'save/saver.test.ts', 'save/saved-shape.test.ts', 'workout/sets.test.ts', 'workout/stop.test.ts', 'exercises/timed.test.ts', 'exercises/recovery.test.ts']
BASE = os.environ.get('GYM_BASE', 'http://localhost:8341')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
FORMATS = ('json', 'xml', 'excel')
W = '[data-testid="screen-5"]'
P = '[data-testid="screen-4"]'
checks = 0
fails = []


def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg)
        print('FAIL', msg, flush=True)


def unit_tests():
    global checks
    # Inside the app's folder, so node finds the zip library.
    out = tempfile.mkdtemp(prefix='.check-export-', dir=ROOT)
    try:
        config = {'compilerOptions': {'target': 'es2022', 'module': 'nodenext', 'moduleResolution': 'nodenext', 'rootDir': SRC, 'outDir': out,
                                      'noCheck': True, 'isolatedModules': True, 'skipLibCheck': True, 'esModuleInterop': True, 'paths': {'@/*': [SRC + '/*']}},
                  'files': [os.path.join(SRC, t) for t in TESTS]}
        with open(os.path.join(out, 'tsconfig.json'), 'w') as f:
            json.dump(config, f)
        r = subprocess.run(['node', os.path.join(ROOT, 'node_modules/typescript/bin/tsc'), '-p', os.path.join(out, 'tsconfig.json')], capture_output=True, text=True, cwd=ROOT)
        ok(r.returncode == 0, 'compile failed: ' + r.stdout[-2000:])
        for folder, _, names in os.walk(out):
            for name in names:
                if name.endswith('.js'):
                    path = os.path.join(folder, name)
                    text = open(path).read()
                    rel = lambda m: m.group(1) + './' + os.path.relpath(os.path.join(out, m.group(2)), folder).replace(os.sep, '/') + m.group(3)
                    open(path, 'w').write(re.sub(r'(require\(["\'])@/([^"\']+)(["\']\))', rel, text))
        total = 0
        for zone in ('America/Los_Angeles', 'Pacific/Auckland'):
            r = subprocess.run(['node', '--test', '--test-reporter=tap'] + [os.path.join(out, t[:-3] + '.js') for t in TESTS], capture_output=True, text=True, cwd=out, env={**os.environ, 'TZ': zone, 'GYM_APP': ROOT})
            got = int((re.search(r'^# pass (\d+)', r.stdout, re.M) or [0, 0])[1])
            total += got
            checks += got
            ok(r.returncode == 0 and got > 0, f'unit tests in {zone}:\n' + '\n'.join(line for line in r.stdout.splitlines() if 'not ok' in line or 'error' in line))
        return total
    finally:
        shutil.rmtree(out, ignore_errors=True)


async def el(pg, tid, root='', wait=4000):
    e = pg.locator(f'{root} [data-testid="{tid}"]' if root else f'[data-testid="{tid}"]').locator('visible=true').last
    try:
        await e.wait_for(timeout=wait)
        return e
    except Exception:
        return None


async def tap(pg, tid, root=''):
    e = await el(pg, tid, root)
    ok(e is not None, f'there is no {tid} to tap')
    if e:
        await e.click()
        await keep_typed(pg, tid)
        await pg.wait_for_timeout(200)


async def text(pg, tid, root='', wait=4000):
    e = await el(pg, tid, root, wait)
    return (await e.inner_text()).strip() if e else ''


async def go(pg, where, query=''):
    await pg.goto(f'{BASE}{where}?save=on{"&" + query if query else ""}', wait_until='networkidle')
    await pg.wait_for_timeout(500)


async def export(pg, kind, folder):
    await go(pg, '/history')
    await tap(pg, 'history-export')
    if kind != 'json':  # JSON is already picked: that is Ryan's default.
        await tap(pg, f'export-format-{kind}')
    async with pg.expect_download() as waiting:
        await tap(pg, 'export-save')
    got = await waiting.value
    ending = 'xlsx' if kind == 'excel' else kind
    ok(re.fullmatch(rf'[\w-]+_\d{{4}}-\d\d-\d\d_\d\d-\d\d-\d\d\.{ending}', got.suggested_filename), f'export {kind}: the file is called {got.suggested_filename}')
    path = os.path.join(folder, got.suggested_filename)
    await got.save_as(path)
    ok(got.suggested_filename in await text(pg, 'export-message'), f'export {kind}: the message does not name the file')
    return path


async def choose(pg, kind, path):
    """Opens Import, picks the format and the file, and gives back the summary (or the message when it can't be read)."""
    await go(pg, '/history')
    await tap(pg, 'history-import')
    if kind != 'json':
        await tap(pg, f'import-format-{kind}')
    async with pg.expect_file_chooser() as waiting:
        await tap(pg, 'import-choose')
    await (await waiting.value).set_files(path)
    await pg.wait_for_timeout(500)
    return await text(pg, 'import-summary', wait=2500) or await text(pg, 'import-message')


async def bring_in(pg, kind, path):
    said = await choose(pg, kind, path)
    await tap(pg, 'import-add')
    done = await text(pg, 'import-message')
    ok('imported' in done, f'import {kind}: it says {done!r}')
    return said


async def saved(pg):
    """The finished workouts as they are kept on this device, read after opening the app again."""
    await go(pg, '/history')
    path = tempfile.mktemp(suffix='.json')
    await tap(pg, 'history-export')
    async with pg.expect_download() as waiting:
        await tap(pg, 'export-save')
    await (await waiting.value).save_as(path)
    with open(path) as f:
        return json.load(f)['workouts']


async def five_years(pg):
    """How many workouts Stats counts over 5 years."""
    await go(pg, '/stats')
    await pg.get_by_text('5y', exact=True).last.click()
    await pg.wait_for_timeout(400)
    found = re.search(r'\bWorkouts\s+(\d+)', await pg.inner_text('body'))
    return int(found.group(1)) if found else -1


async def log_one(pg):
    """A workout logged by hand on this device, finished."""
    await go(pg, '/pick-exercises', 'selected=Chest&step=exercises&noAds=1')
    await tap(pg, 'clear-picks', P) if await el(pg, 'clear-picks', P, 500) else None
    first = await pg.evaluate("""()=>document.querySelector('[data-testid="screen-4"] [data-testid^="ex-pick-"]').dataset.testid""")
    await tap(pg, first, P)
    await tap(pg, 'lets-go', P)
    if await (await el(pg, 'set-1', W)).get_attribute('aria-expanded') != 'true':
        await tap(pg, 'set-1', W)
    await (await el(pg, 'set-weight-1', W)).fill('155')
    await (await el(pg, 'set-reps-1', W)).fill('8')
    await tap(pg, 'set-done-1', W)
    await tap(pg, 'finish-workout', W)
    await pg.wait_for_timeout(500)
    await tap(pg, 'stats-done')
    await pg.wait_for_timeout(700)


def workbook(path, rows, titles=('Date', 'Start time', 'Finish time', 'Exercise', 'Sets', 'Reps', 'Weight')):
    book = openpyxl.Workbook()
    book.active.append(list(titles))
    for row in rows:
        book.active.append(list(row))
    book.save(path)
    return path


async def run(size, reps, shots):
    w, h = SIZES[size]
    folder = tempfile.mkdtemp(prefix='gym-export-')
    today = dt.datetime.now(ZoneInfo('America/Los_Angeles')).date()  # the pages' own time zone
    # A test build shows example workouts 1, 3, 5, 9 and 12 days back (src/home/history.ts); this day has none.
    recent = today - dt.timedelta(days=4)
    month_ago = (today.replace(day=1) - dt.timedelta(days=1)).replace(day=10)
    year_ago = dt.date(today.year - 1, 3, 14)
    t = dt.time

    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        errs = []

        async def device():
            ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if shots else 1, timezone_id='America/Los_Angeles', accept_downloads=True)
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:300]))
            return ctx, pg

        async def shot(pg, name, tid=None):
            if shots:
                if tid:
                    e = await el(pg, tid)
                    await e.evaluate("e => e.scrollIntoView({block: 'start'})")
                    await pg.wait_for_timeout(200)
                await pg.screenshot(path=os.path.join(shots, f'{name}-{size}.png'))

        for rep in range(reps):
            # ---- an app with nothing in it makes no file
            ctx, pg = await device()
            await go(pg, '/history')
            await shot(pg, '01-history-buttons', 'history-totals')
            await tap(pg, 'history-export')
            empty = await text(pg, 'export-empty', wait=1500)
            ok('no finished workouts' in empty and await el(pg, 'export-save', wait=300) is None, f'an empty history: {empty!r}')

            # ---- a log typed by hand in Excel, beside a workout of the app's own
            await log_one(pg)
            mine = await saved(pg)
            ok(len(mine) == 1 and mine[0]['exercises'][0]['sets'][0]['weight'] == 155, f'the workout logged by hand: {mine}')
            counted = await five_years(pg)
            own = workbook(os.path.join(folder, 'my log.xlsx'), [
                (recent, t(17, 0), t(18, 0), 'Barbell Bench Press', 3, 8, 185),
                (recent, t(17, 0), t(18, 0), 'Flat bench thing', 2, 10, 95),
                (month_ago, t(7, 30), t(8, 15), 'barbell  bench press', 4, 5, 205),
                (year_ago, '4:05 PM', '16:58', 'Barbell Bench Press', 1, 12, 135),
                (year_ago + dt.timedelta(days=1), t(9, 0), None, 'Barbell Bench Press', 1, 12, 135),
            ])
            said = await choose(pg, 'excel', own)
            for want in ('Found 3 workouts', '3 new workouts, 8 sets', 'pounds', 'Flat bench thing', '1 workout can’t be imported', 'Row 6', 'Finish time'):
                ok(want in said, f'the summary of a typed log has no {want!r}: {said}')
            await shot(pg, '04-import-summary', 'import-panel')
            # Cancel adds nothing
            await tap(pg, 'import-cancel')
            ok(await saved(pg) == mine, 'Cancel changed the history')
            # Pick the exercise the unknown name means
            await choose(pg, 'excel', own)
            await tap(pg, 'import-unknown-0-pick')
            await (await el(pg, 'import-unknown-0-search')).fill('dumbbell bench press')
            await pg.wait_for_timeout(400)
            await shot(pg, '05-pick-the-exercise', 'import-unknown')
            result = pg.locator('[data-testid^="import-unknown-0-result-"]').first
            ok(await result.count() > 0, 'the search for the unknown name finds nothing')
            chosen = (await result.inner_text()).strip()
            await result.click()
            await pg.wait_for_timeout(200)
            ok(chosen in await text(pg, 'import-unknown-0-now'), 'the picked exercise is not shown')
            ok('3 new workouts, 10 sets' in await text(pg, 'import-summary'), 'the picked exercise adds no sets')
            await tap(pg, 'import-add')
            ok('3 workouts imported' in await text(pg, 'import-message'), 'the import does not say it worked')
            await shot(pg, '06-imported', 'import-panel')
            all4 = await saved(pg)
            ok(len(all4) == 4 and all4[-1] == mine[0], f'after the import there are {len(all4)} workouts, and mine is {"the same" if mine[0] in all4 else "changed"}')
            ok('0 new workouts' in await choose(pg, 'excel', own), 'the same log again is new again')

            # ---- History, Home and Stats show them, after opening the app again
            await go(pg, '/history', f'day={month_ago}')
            ok('4 x 5 · 205 lb' in await pg.inner_text('body'), 'History does not show the workout imported a month back')
            await tap(pg, 'history-mode-year')
            for day in (year_ago, month_ago):
                for _ in range(3):
                    if (await text(pg, 'history-title')) == str(day.year):
                        break
                    await tap(pg, 'history-prev' if day.year < int(await text(pg, 'history-title')) else 'history-next')
                ok(re.search(r'\b1\b', await text(pg, f'history-month-{day.month - 1}')), f'Year in History shows no workout in {day:%B %Y}')
            await go(pg, '/')
            for _ in range(2):
                marked = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid^="week-day-"][data-testid$="-dot"]')].map(e=>e.closest('[aria-label]').getAttribute('aria-label'))""")
                if any(recent.strftime('%B %-d') in label or recent.strftime('%b %-d') in label for label in marked):
                    break
                await tap(pg, 'week-prev')
            else:
                ok(False, f'the calendar on Home does not mark the imported day: {marked}')
            await shot(pg, '07-home-calendar')
            now = await five_years(pg)
            ok(counted > 0 and now == counted + 3, f'Stats counted {counted} workouts before the import and {now} after')
            await shot(pg, '08-stats')

            # ---- all six: each format out of this device and into a new one
            paths = {kind: await export(pg, kind, folder) for kind in FORMATS}

            async def there_and_back(kind):
                path = paths[kind]
                files = [path]
                if kind == 'json':
                    with open(path) as f:
                        ok(json.load(f)['workouts'] == all4, 'the JSON file is not the history')
                if kind == 'xml':
                    ok(len(ET.parse(path).getroot().findall('workout')) == 4, 'another program reads other workouts in the XML file')
                if kind == 'excel':
                    rows = list(openpyxl.load_workbook(path).active.iter_rows(values_only=True))
                    sets = sum(len(e['sets']) for one in all4 for e in one['exercises'])
                    ok(len(rows) == sets + 1 and rows[1][0].date() == year_ago and rows[1][1] == t(16, 5), f'another program reads the Excel file as {rows[:2]}')
                    # Opened in a spreadsheet program and saved again
                    again = os.path.join(folder, 'again')
                    await asyncio.to_thread(subprocess.run, ['soffice', '--headless', '--convert-to', 'xlsx', '--outdir', again, path], capture_output=True, timeout=120)
                    files.append(os.path.join(again, os.path.basename(path)))
                for file in files:
                    other, new = await device()
                    if kind == 'json' and shots:
                        await go(new, '/history')
                        await tap(new, 'history-import')
                        await shot(new, '03-import', 'import-panel')
                    summary = await bring_in(new, kind, file)
                    ok('4 new workouts' in summary, f'import {kind}: {summary}')
                    ok(await saved(new) == all4, f'import {kind}: the history that came back is not the one that went out ({os.path.basename(os.path.dirname(file))})')
                    ok('4 workouts already in the app' in await choose(new, kind, file), f'import {kind} twice: not all are known')
                    await other.close()

            await asyncio.gather(*(there_and_back(kind) for kind in FORMATS))

            await export(pg, 'json', folder)
            await shot(pg, '02-exported', 'export-panel')

            # ---- the example files on the website import as they are, and the blank one once it is filled in (GYM-431)
            site = os.path.join(os.path.dirname(ROOT), 'site', 'import-export')
            blank = openpyxl.load_workbook(os.path.join(site, 'blank-log.xlsx'))
            blank.active.append([recent, t(6, 0), t(6, 30), 'Push-up', 2, 15, 0, 'lb'])
            blank.save(os.path.join(folder, 'filled.xlsx'))
            for kind, file, want in (('excel', os.path.join(site, 'example-log.xlsx'), '2 new workouts, 12 sets, 1 time in minutes'), ('json', os.path.join(site, 'example.json'), '1 new workout, 6 sets'),
                                     ('xml', os.path.join(site, 'example.xml'), '1 new workout, 6 sets'), ('excel', os.path.join(folder, 'filled.xlsx'), '1 new workout, 2 sets')):
                said = await choose(pg, kind, file)
                ok(want in said and 'can’t' not in said and 'isn’t' not in said, f'the website file {os.path.basename(file)}: {said}')

            # ---- a file of another kind than picked, and files that are no history
            ok('read as Excel' in await choose(pg, 'json', own), 'an Excel file picked as JSON does not say so')
            wrong = os.path.join(folder, 'wrong.json')
            with open(wrong, 'w') as f:
                f.write('{"workouts": [')
            said = await choose(pg, 'json', wrong)
            ok(await el(pg, 'import-summary', wait=300) is None and len(said) > 10, f'a broken file says {said!r}')
            said = await choose(pg, 'excel', workbook(os.path.join(folder, 'short.xlsx'), [(recent, 'Barbell Bench Press')], ('Date', 'Exercise')))
            ok('Finish time' in said and 'Weight' in said, f'a file without the needed columns says {said!r}')
            await shot(pg, '09-missing-columns', 'import-panel')

            # ---- no room: nothing is imported and nothing is lost
            other, new = await device()
            await log_one(new)
            had = await saved(new)
            await new.add_init_script("""const put = IDBObjectStore.prototype.put, item = Storage.prototype.setItem;
                const full = () => { if (window.noRoom) throw new DOMException('full', 'QuotaExceededError'); };
                IDBObjectStore.prototype.put = function (...a) { full(); return put.apply(this, a); };
                Storage.prototype.setItem = function (...a) { full(); return item.apply(this, a); };""")
            await choose(new, 'excel', own)
            await new.evaluate('window.noRoom = true')
            await tap(new, 'import-add')
            said = await text(new, 'import-message')
            ok('Nothing was imported' in said and 'free space' in said, f'with no room it says {said!r}')
            ok(await saved(new) == had, 'an import with no room changed the history')

            # ---- a workout in progress is left alone, and pounds to kilos keeps the weight (GYM-432)
            await go(new, '/pick-exercises', 'selected=Back&step=exercises&noAds=1')
            if await el(new, 'clear-picks', P, 500):
                await tap(new, 'clear-picks', P)
            first = await new.evaluate("""()=>document.querySelector('[data-testid="screen-4"] [data-testid^="ex-pick-"]').dataset.testid""")
            await tap(new, first, P)
            await tap(new, 'lets-go', P)
            if await (await el(new, 'set-1', W)).get_attribute('aria-expanded') != 'true':
                await tap(new, 'set-1', W)
            await (await el(new, 'set-weight-1', W)).fill('100')
            await (await el(new, 'set-reps-1', W)).fill('5')
            await tap(new, 'set-done-1', W)
            before = await text(new, 'set-numbers-1', W)
            await new.wait_for_timeout(700)
            await bring_in(new, 'excel', own)
            await go(new, '/workout')
            ok(await text(new, 'set-numbers-1', W) == before and '100' in before, 'the import changed the workout in progress')
            await go(new, '/profile')
            await tap(new, 'units-kg')
            await new.wait_for_timeout(700)
            await go(new, '/workout')
            ok('45.4' in await text(new, 'set-numbers-1', W), f'100 lb in progress reads {await text(new, "set-numbers-1", W)!r} in kilos')
            await go(new, '/history', f'day={today}')
            body = await new.inner_text('body')
            ok('70.3' in body, 'a finished set of 155 lb is not 70.3 in kilos on History')
            await shot(new, '10-history-in-kilos', 'history-totals')
            await go(new, '/profile')
            await tap(new, 'units-lb')
            await new.wait_for_timeout(700)
            ok([x for x in await saved(new) if x in had] == had, 'pounds to kilos and back changed the finished workout')
            await go(new, '/history', f'day={today}')
            ok('155' in await new.inner_text('body'), 'back in pounds, the 155 is gone')
            await other.close()
            await ctx.close()
        ok(not errs, f'errors on the page: {errs[:4]}')
        await b.close()
    shutil.rmtree(folder, ignore_errors=True)


async def main():
    size = sys.argv[1] if len(sys.argv) > 1 else 'phone'
    times = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    shots = sys.argv[3] if len(sys.argv) > 3 else None
    if shots:
        os.makedirs(shots, exist_ok=True)
    unit = unit_tests()
    await run(size, times, shots)
    print(json.dumps({'size': size, 'runs': times, 'unit_tests_passed': unit, 'checks': checks, 'failed': len(fails), 'fails': fails}, indent=1))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    asyncio.run(main())
