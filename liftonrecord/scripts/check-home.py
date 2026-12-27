"""Checks the new Home (Ryan, 2026-12-14: GYM-302, GYM-303, GYM-304, GYM-305, GYM-306) in a real browser.

The order, top to bottom: week calendar, Build a workout (GYM-97, GYM-328), small Stats, small Leaderboards,
Saved workouts, Recent workouts.
- GYM-328 (Ryan, 2026-12-21): Favorites is off Home, Saved workouts comes before Recent workouts, and the button
  says Build a workout. Starring still works.
- GYM-302: the muscle group picker and its Next bar are off Home.
- GYM-97 (Ryan, 2026-12-19): the button (first called Start workout) sits under the week calendar and walks the same three
  steps as the Workout screen's own: the Muscle group page, then Pick exercises, then Your workout.
- GYM-303: the day section under the calendar is off Home.
- GYM-304: the small Stats block (last 7 days) and the small Leaderboards block (your rank, the top three); each opens
  its full screen, and the Leaderboards block agrees with the Leaderboard screen.
- GYM-305: Saved workouts and Recent workouts: three rows each, See all, empty lines.
- GYM-344: Recent workouts lists whole workouts; a row opens its day. Naming one is in check-finish.py.
- GYM-306: tapping a calendar day opens it in a sheet: a day gone by shows its workouts, today and days still to
  come can be scheduled with a saved workout plus muscle groups.
- GYM-345 (Ryan, 2026-12-23): Yesterday and Today sit under Stats and above Saved workouts. GYM-346: the search box is hidden.
Also what Home kept: the Resume card (workout in progress, unfinished workout), the banner ad on
Free and the Pro ends card.

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8301
Then run, once per size, with how many times to repeat:
    GYM_BASE=http://localhost:8301 python3 scripts/check-home.py phone 10
    GYM_BASE=http://localhost:8301 python3 scripts/check-home.py tablet 10
    GYM_BASE=http://localhost:8301 python3 scripts/check-home.py desktop 10
Prints the number of checks and every failure; exits 1 when anything failed.
"""
import os
import asyncio, sys, json, datetime
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8082')
SIZES = {'phone': (390, 844), 'narrow': (360, 740), 'tablet': (820, 1180), 'tablet1024': (1024, 768), 'desktop': (1440, 900)}
GROUPS = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core', 'Cardio', 'Stretching']
fails = []; checks = 0

def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)

async def shown(pg, tid, wait=2500):
    waited = 0
    while True:
        for e in await pg.query_selector_all(f'[data-testid="{tid}"]'):
            if await e.is_visible(): return True
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120

async def click(pg, tid):
    if not await shown(pg, tid): return False
    for e in await pg.query_selector_all(f'[data-testid="{tid}"]'):
        if await e.is_visible():
            await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(300); return True
    return False

async def text(pg, tid):
    for e in await pg.query_selector_all(f'[data-testid="{tid}"]'):
        if await e.is_visible(): return (await e.inner_text()).strip()
    return None

async def path(pg): return await pg.evaluate('location.pathname')
async def on(pg, p, wait=2500):
    waited = 0
    while await path(pg) != p:
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120
    return True

async def home(pg, q='', slim_off=False):
    # The slim app (Ryan, 2026-12-19, GYM-314) hides the Leaderboards block, the banner ad and the Pro card.
    # Nothing is deleted: slim_off=True puts that switch aside for this page (test builds only), so everything
    # GYM-304 and GYM-111 built is still checked, ready for when an area comes back.
    if slim_off and 'slim=' not in q: q += ('&' if '?' in q else '?') + 'slim=off'
    await pg.goto(BASE + '/' + q, wait_until='networkidle'); await pg.wait_for_timeout(700)
    await shown(pg, 'screen-3')

GONE = ['muscle-groups', 'group-Chest', 'next-bar', 'next-pick', 'groups-count', 'picked-day-slot', 'day-detail', 'day-plan',
        'today-card', 'start-workout', 'home-give-me-workout', 'goal-tag', 'not-trained', 'home-welcome', 'last-session', 'last-session-locked',
        'favorites', 'favorites-all', 'favorites-empty']
# The sections Home shows in the slim app (GYM-314), and the whole GYM-304 order with ?slim=off.
# GYM-97 (Ryan, 2026-12-19) put a Start workout button back on Home, right under the week calendar.
ORDER = ['week-strip', 'home-start-workout', 'home-stats', 'recent-days', 'home-saved', 'recent-workouts']
FULL_ORDER = ['week-strip', 'home-start-workout', 'home-stats', 'home-leaderboard', 'recent-days', 'home-saved', 'recent-workouts']
# Hidden on Home while the slim app is on (GYM-314). Their code stays and ?slim=off brings each one back.
SLIM_GONE = ['home-leaderboard', 'home-leaderboard-note', 'banner-ad', 'remove-ads', 'pro-ends-card', 'home-saved-coach']
BOX = """(t)=>{const e=[...document.querySelectorAll('[data-testid="'+t+'"]')].find(x=>x.offsetParent);if(!e)return null;const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top+scrollY),Math.round(r.width),Math.round(r.height)]}"""

async def box(pg, tid): return await pg.evaluate(BOX, tid)
async def attr(pg, tid, name):
    for e in await pg.query_selector_all(f'[data-testid="{tid}"]'):
        if await e.is_visible(): return await e.get_attribute(name)
    return None
async def no_sideways(pg): return not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1')

def before(a, b):
    """a comes before b: above it, or to its left on the same row."""
    return a[1] + a[3] <= b[1] + 1 or (abs(a[1] - b[1]) < 40 and a[0] + a[2] <= b[0] + 1)

async def close_sheet(pg, how='day-sheet-close-x'):
    if how == 'escape':
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
    else:
        await click(pg, how)
    waited = 0
    while await shown(pg, 'day-sheet', 0) and waited < 2000:
        await pg.wait_for_timeout(120); waited += 120
    return not await shown(pg, 'day-sheet', 0)

async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
        for rep in range(reps):
            # 1 GYM-302, GYM-303: what is off Home, and Ryan's order
            await home(pg, '?noAds=1')
            for tid in GONE:
                ok(not await shown(pg, tid, 0), f'{size} {tid} is still on Home')
            page_text = await pg.evaluate("()=>document.querySelector('[data-testid=\"screen-3\"]').innerText")
            # GYM-302 took the picker off Home; GYM-97 put only the Start workout button back, not the picker.
            for words in ('No workout yet', 'Muscle groups', 'Tap one muscle group', 'pick your exercises', 'Give me a workout', 'Favorites', 'Start workout'):
                ok(words not in page_text, f'{size} Home still says {words!r}')
            ok(await text(pg, 'home-start-workout') == 'Build a workout', f'{size} the Home button says {await text(pg, "home-start-workout")!r} (GYM-328)')
            # The slim order: week calendar, Build a workout, Stats, Yesterday and Today, Saved workouts, Recent workouts
            # (GYM-314, with GYM-97's button). Sections are read by name, so adding one does not shift the rest.
            boxes = [await box(pg, tid) for tid in ORDER]
            ok(all(boxes), f'{size} a section is missing: {dict(zip(ORDER, boxes))}')
            if all(boxes):
                at = dict(zip(ORDER, boxes))
                for i in range(len(ORDER) - 1):
                    ok(before(boxes[i], boxes[i + 1]), f'{size} {ORDER[i]} is not before {ORDER[i + 1]}: {boxes[i]} {boxes[i + 1]}')
                # the calendar is the first thing on Home, full width
                ok(at['week-strip'][1] < at['home-stats'][1], f'{size} the calendar is not above Stats')
                ok(at['home-stats'][1] + at['home-stats'][3] <= at['recent-days'][1] + 1, f'{size} Yesterday and Today are not under Stats')
                ok(at['recent-days'][1] + at['recent-days'][3] <= at['home-saved'][1] + 1, f'{size} Yesterday and Today are not above Saved workouts')
                if size == 'phone':
                    tops = [bx[1] for bx in boxes]
                    ok(tops == sorted(tops) and len(set(tops)) == len(tops), f'{size} the phone is not one column: {tops}')
                else:
                    recent, saved, lists = at['recent-workouts'], at['home-saved'], await box(pg, 'home-lists')
                    ok(abs(saved[1] - recent[1]) < 4 and saved[0] < recent[0], f'{size} Saved workouts is not to the left of Recent workouts: {saved} {recent}')
                    ok(abs(saved[2] - recent[2]) <= 2, f'{size} the two lists are not the same width: {saved} {recent}')
                    ok(lists and saved[0] <= lists[0] + 2 and recent[0] + recent[2] >= lists[0] + lists[2] - 2, f'{size} an empty column is left beside the lists: {saved} {recent} in {lists}')
            ok(await no_sideways(pg), f'{size} sideways scroll')
            ok(await shown(pg, 'recent-days') and await shown(pg, 'week-summary') and await shown(pg, 'week-title'), f'{size} the calendar lost a part')

            # 1c GYM-97 (Ryan, 2026-12-19): Home's Start workout walks the same three steps as the Workout
            # screen's own Start workout: the Muscle group page, then Pick exercises, then Your workout.
            start_box = await box(pg, 'home-start-workout')
            week_box = await box(pg, 'week-strip')
            ok(bool(start_box), f'{size} no Build a workout button on Home')
            if start_box and week_box:
                ok(start_box[1] >= week_box[1] + week_box[3] - 1, f'{size} Build a workout is not under the week calendar')
                ok(start_box[3] >= 44, f'{size} Build a workout is too short to tap: {start_box[3]}')
                ok(start_box[2] >= week_box[2] - 2, f'{size} Build a workout does not fill the width: {start_box} {week_box}')
            # Black bold text on the orange button, like every other primary button.
            tone = await pg.evaluate("""()=>{const e=[...document.querySelectorAll('[data-testid="home-start-workout"]')].find(x=>x.offsetParent);
              if(!e)return null;const t=e.querySelector('div,span,p')||e;const s=getComputedStyle(e),ts=getComputedStyle(t);
              return {back:s.backgroundColor,color:ts.color,weight:ts.fontWeight,family:ts.fontFamily}}""")
            ok(tone is not None, f'{size} Build a workout has no style to read')
            if tone:
                ok(tone['color'] in ('rgb(0, 0, 0)', 'rgba(0, 0, 0, 1)'), f"{size} Build a workout text is not black: {tone['color']}")
                ok(tone['back'] not in ('rgba(0, 0, 0, 0)', 'rgb(0, 0, 0)'), f"{size} Build a workout has no orange behind it: {tone['back']}")
                ok('Bold' in tone['family'] or int(tone['weight'] or 400) >= 600, f"{size} Build a workout text is not bold: {tone}")
            await click(pg, 'home-start-workout')
            await pg.wait_for_timeout(600)
            ok(await shown(pg, 'screen-14'), f'{size} Build a workout did not open the Muscle group page')
            ok('/muscle-group' in pg.url, f'{size} Build a workout went to {pg.url}')
            # No "Back to Workout" chip: the person came from Home, not from the Workout screen (GYM-309).
            back_label = await attr(pg, 'back-button', 'aria-label')
            ok(back_label != 'Back to Workout', f'{size} the Muscle group page offers to go back to a screen the person was never on')
            await home(pg, '?noAds=1')

            # 1b GYM-304, GYM-305 with the slim switch put aside: the whole order is still built,
            # with Stats beside Leaderboards. Nothing was deleted when GYM-314 switched the block off.
            await home(pg, '?noAds=1', slim_off=True)
            boxes = [await box(pg, tid) for tid in FULL_ORDER]
            ok(all(boxes), f'{size} with ?slim=off a section is missing: {dict(zip(FULL_ORDER, boxes))}')
            if all(boxes):
                at = dict(zip(FULL_ORDER, boxes))
                stats, board = at['home-stats'], at['home-leaderboard']
                for i in range(len(FULL_ORDER) - 1):
                    ok(before(boxes[i], boxes[i + 1]), f'{size} with ?slim=off {FULL_ORDER[i]} is not before {FULL_ORDER[i + 1]}')
                ok(at['week-strip'][1] < stats[1] and at['week-strip'][1] < board[1], f'{size} the calendar is not above Stats and Leaderboards')
                ok(board[1] + board[3] <= at['home-saved'][1] + 1, f'{size} Saved workouts is not under Leaderboards')
                if size == 'phone':
                    tops = [bx[1] for bx in boxes]
                    ok(tops == sorted(tops) and len(set(tops)) == len(tops), f'{size} the phone is not one column: {tops}')
                else:
                    ok(abs(stats[1] - board[1]) < 4 and stats[0] < board[0], f'{size} Stats is not beside Leaderboards: {stats} {board}')
                    ok(abs(stats[2] - board[2]) <= 2, f'{size} Stats and Leaderboards are not the same width: {stats[2]} {board[2]}')
            ok(await no_sideways(pg), f'{size} sideways scroll with ?slim=off')
            await home(pg, '?noAds=1')

            # 2 GYM-304 the small Stats block: last 7 days of the stand-in history, worked out by hand:
            # days 1, 3 and 5 = 3 workouts; 4+3+3+3 = 13 sets; 4x8x154.3 + 3x5x242.5 + 3x10x57.3 = 10,294.1 lb
            ok(await text(pg, 'home-stats-note') == 'Last 7 days', f'{size} stats note {await text(pg,"home-stats-note")!r}')
            ok(await text(pg, 'home-stats-workouts') == '3', f'{size} stats workouts {await text(pg,"home-stats-workouts")!r}')
            ok(await text(pg, 'home-stats-sets') == '13', f'{size} stats sets {await text(pg,"home-stats-sets")!r}')
            ok(await text(pg, 'home-stats-moved') == '10,294.1 lb', f'{size} stats moved {await text(pg,"home-stats-moved")!r}')
            label = await attr(pg, 'home-stats', 'aria-label') or ''
            ok(label.startswith('Stats, last 7 days. Workouts: 3. Weight moved: 10,294.1 lb. Sets done: 13.') and label.endswith('Open Stats'), f'{size} stats label {label!r}')
            ok(await attr(pg, 'home-stats', 'role') == 'button', f'{size} the Stats block is not a button')
            sb = await box(pg, 'home-stats')
            ok(sb and sb[3] >= 44 and sb[3] <= 260, f'{size} the Stats block is not small: {sb}')
            await click(pg, 'home-stats')
            ok(await on(pg, '/stats'), f'{size} the Stats block went to {await path(pg)}')
            await home(pg, '?noAds=1')
            await pg.focus('[data-testid="home-stats"]'); await pg.keyboard.press('Enter')
            ok(await on(pg, '/stats'), f'{size} Enter on the Stats block went to {await path(pg)}')

            # 3a GYM-314: the Leaderboards block, the banner ad and the Pro card are off Home, and the small Stats
            # block takes the whole row where the Leaderboards block sat.
            await home(pg, '?plan=free&proEnds=9')
            for gone in SLIM_GONE:
                ok(not await shown(pg, gone, 300), f'{size} {gone} is still on Home in the slim app')
            await home(pg, '?noAds=1')
            glances = await box(pg, 'home-glances'); stats_box = await box(pg, 'home-stats')
            ok(glances and stats_box and stats_box[2] >= glances[2] - 2, f'{size} the Stats block does not fill the glances row: {stats_box} in {glances}')

            # 3 GYM-304 the small Leaderboards block: your rank and the top three, the same as the Leaderboard screen
            # (with ?slim=off: the block is switched off, not deleted)
            await home(pg, '?noAds=1', slim_off=True)
            ok(await text(pg, 'home-leaderboard-note') == 'Friends · All exercises · 90 days', f'{size} leaderboard note {await text(pg,"home-leaderboard-note")!r}')
            mine = await text(pg, 'home-leaderboard-mine') or ''
            rows = [await text(pg, f'home-leaderboard-row-{i}') for i in range(3)]
            ok(all(rows) and not await shown(pg, 'home-leaderboard-row-3', 0), f'{size} not exactly three leaderboard rows: {rows}')
            lb = await box(pg, 'home-leaderboard')
            ok(lb and lb[3] >= 44 and lb[3] <= 320, f'{size} the Leaderboards block is not small: {lb}')
            ok(await attr(pg, 'home-leaderboard', 'role') == 'button', f'{size} the Leaderboards block is not a button')
            await click(pg, 'home-leaderboard')
            ok(await on(pg, '/leaderboard'), f'{size} the Leaderboards block went to {await path(pg)}')
            await shown(pg, 'ranked-list')
            full = await pg.evaluate("""()=>{const list=[...document.querySelectorAll('[data-testid="ranked-list"]')].find(x=>x.offsetParent);if(!list)return null;
              const rows=[...list.querySelectorAll('[data-testid^="rank-row-"]')].map(r=>({me:r.dataset.testid==='rank-row-me',rank:r.querySelector('[data-testid="rank-number"]').innerText.trim(),name:r.querySelector('[data-testid="rank-name"]').innerText.trim(),moved:r.querySelector('[data-testid="rank-moved"]').innerText.trim()}));return rows}""")
            ok(full and len(full) >= 3, f'{size} could not read the Leaderboard screen: {full}')
            if full:
                me = next((r for r in full if r['me']), None)
                ok(me is not None and mine == f'You are number {me["rank"]} of {len(full)}', f'{size} Home says {mine!r}, the Leaderboard has you at {me and me["rank"]} of {len(full)}')
                for i in range(3):
                    row = (rows[i] or '').replace('\n', ' ')
                    ok(row.startswith(full[i]['rank']) and full[i]['name'] in row and f'{full[i]["moved"]} lb' in row, f'{size} Home row {i} {row!r} is not the Leaderboard row {full[i]}')

            # 4 GYM-305 the two lists: three rows each, See all, rows still open and star
            await home(pg, '?noAds=1')
            recent = await pg.evaluate("()=>[...document.querySelectorAll('[data-testid^=\"recent-row-\"]')].filter(e=>e.offsetParent&&e.getAttribute('role')==='button').map(e=>e.dataset.testid.slice(11))")
            # GYM-344 (Ryan, 2026-12-22): a row is a whole workout, not one exercise. Unnamed: its muscle groups and date.
            ok(recent == ['0', '1', '2'], f'{size} Recent workouts rows {recent}')
            row = (await text(pg, 'recent-row-0') or '').split('\n')
            ok(row[0].startswith('Chest, ') and row[-1] == 'Yesterday · 2 exercises', f'{size} recent row {row}')
            # Stars are for exercises, so a workout row has none, and no Favorites list comes back (GYM-328).
            ok(await pg.locator('[data-testid^="recent-star-"]').count() == 0 and not await shown(pg, 'favorites', 300), f'{size} a star or Favorites on Home')
            await click(pg, 'recent-row-0')
            ok(await path(pg) == '/' and await shown(pg, 'day-exercise-barbell-bench-press') and await shown(pg, 'day-exercise-push-up'), f'{size} a recent row did not open its workout')
            await click(pg, 'day-exercise-push-up')
            ok(await on(pg, '/workout'), f'{size} an exercise of a recent workout went to {await path(pg)}')
            await home(pg, '?noAds=1')
            ok(await text(pg, 'recent-all') == 'See all', f'{size} no See all on Recent workouts')
            await click(pg, 'recent-all')
            ok(await on(pg, '/history'), f'{size} Recent workouts See all went to {await path(pg)}')
            await home(pg, '?noAds=1')
            ok('Push day' in (await text(pg, 'home-saved-saved-push-day') or ''), f'{size} no Push day on Home')
            ok('3 exercises: Back, Legs, Glutes' in (await text(pg, 'home-saved-saved-back-legs') or ''), f'{size} saved line {await text(pg,"home-saved-saved-back-legs")!r}')
            ok(not await shown(pg, 'home-saved-all', 0), f'{size} See all on two saved workouts')
            await click(pg, 'home-saved-saved-push-day')
            ok(await on(pg, '/') and await shown(pg, 'saved-open-load'), f'{size} saved row went to {await path(pg)} without opening in place (GYM-362)')
            # The AI coach is hidden (GYM-314), so its saved row never fills, not even with ?coach=1.
            await home(pg, '?noAds=1&coach=1')
            saved_rows = await pg.evaluate("()=>[...document.querySelectorAll('[data-testid^=\"home-saved-\"]')].filter(e=>e.offsetParent&&e.getAttribute('role')==='button').map(e=>e.dataset.testid)")
            ok(saved_rows == ['home-saved-saved-push-day', 'home-saved-saved-back-legs'], f'{size} saved rows with the coach hidden {saved_rows}')
            # Nothing is deleted: with the switch put aside the coach row is first again (GYM-177, GYM-305).
            await home(pg, '?noAds=1&coach=1', slim_off=True)
            saved_rows = await pg.evaluate("()=>[...document.querySelectorAll('[data-testid^=\"home-saved-\"]')].filter(e=>e.offsetParent&&e.getAttribute('role')==='button').map(e=>e.dataset.testid)")
            ok(saved_rows == ['home-saved-coach', 'home-saved-saved-push-day', 'home-saved-saved-back-legs'], f'{size} saved rows with the coach workout {saved_rows}')

            # 5 the empty lines: a brand new person, and nothing saved
            await home(pg, '?history=0&saved=0&noAds=1')
            boxes = [await box(pg, tid) for tid in ORDER]
            ok(all(boxes), f'{size} a new person lost a section: {dict(zip(ORDER, boxes))}')
            ok(await text(pg, 'home-stats-empty') == 'No workouts yet. Finish your first workout to see your numbers here.', f'{size} stats empty {await text(pg,"home-stats-empty")!r}')
            ok(not await shown(pg, 'home-stats-moved', 0), f'{size} a new person sees stats numbers')
            ok(await text(pg, 'recent-empty') == 'Your workouts show up here once you finish your first one.', f'{size} recent empty {await text(pg,"recent-empty")!r}')
            ok(await text(pg, 'home-saved-empty') == 'Finish a workout and tap Save as a workout to keep it here.', f'{size} saved empty {await text(pg,"home-saved-empty")!r}')
            ok(not await shown(pg, 'recent-all', 0) and not await shown(pg, 'home-saved-all', 0), f'{size} See all on an empty list')
            ok(await no_sideways(pg), f'{size} sideways scroll for a new person')
            await click(pg, 'home-stats')
            ok(await on(pg, '/stats'), f'{size} the empty Stats block went to {await path(pg)}')

            # 6 GYM-306 the calendar: a day gone by shows the workouts done on it
            await home(pg, '?noAds=1')
            now = await pg.evaluate('()=>{const d=new Date();return [d.getDay()]}')
            today_index = (now[0] + 6) % 7
            ok(not await shown(pg, 'day-sheet', 0), f'{size} the day sheet is open before any tap')
            ok(await attr(pg, f'week-day-{today_index}', 'aria-selected') == 'true', f'{size} today is not the day marked')
            await click(pg, 'recent-day-0')
            ok(await shown(pg, 'day-sheet'), f'{size} yesterday did not open the sheet')
            ok(await attr(pg, 'day-sheet', 'aria-label') == 'Workouts that day' and await attr(pg, 'day-sheet', 'role') == 'dialog', f'{size} sheet name {await attr(pg,"day-sheet","aria-label")!r}')
            title = await text(pg, 'day-detail-title') or ''
            ok(title.startswith('Yesterday') or ',' in title, f'{size} day title {title!r}')
            ok(await shown(pg, 'day-exercise-barbell-bench-press') and await shown(pg, 'day-exercise-push-up'), f'{size} yesterday is missing its exercises')
            ok('4,937.6 lb' in (await text(pg, 'day-total-0') or ''), f'{size} yesterday total {await text(pg,"day-total-0")!r}')
            ok(not await shown(pg, 'day-saved', 0) and not await shown(pg, 'day-plan', 0), f'{size} a day gone by can be scheduled')
            # GYM-395 (Ryan, 2026-12-26): a finished workout is saved from its day, once, and it lands in Saved workouts
            ok(await text(pg, 'day-save-0') == 'Save workout', f'{size} no Save workout on the day: {await text(pg,"day-save-0")!r}')
            await click(pg, 'day-save-0')
            ok((await text(pg, 'day-saved-as-0') or '').startswith('✓ Saved as') and not await shown(pg, 'day-save-0', 0), f'{size} after saving: {await text(pg,"day-saved-as-0")!r}')
            await close_sheet(pg); await click(pg, 'recent-day-0')
            ok(await shown(pg, 'day-saved-as-0') and not await shown(pg, 'day-save-0', 0), f'{size} the day opened again offers to save twice')
            sheet = await box(pg, 'day-sheet')
            if size == 'phone':
                ok(sheet and sheet[2] >= w - 2, f'{size} the sheet does not fill the phone: {sheet}')
            else:
                ok(sheet and sheet[2] <= 560 and abs((sheet[0] + sheet[2] / 2) - w / 2) < 4, f'{size} the sheet is not a pop-up in the middle: {sheet}')
            ok(await close_sheet(pg), f'{size} the X did not close the sheet')
            ok(await path(pg) == '/' and await shown(pg, 'week-strip'), f'{size} closing the sheet left Home')
            await click(pg, 'recent-day-0'); await click(pg, 'day-exercise-barbell-bench-press')
            ok(await on(pg, '/workout') and not await shown(pg, 'day-sheet', 0), f'{size} an exercise in the sheet went to {await path(pg)} or left the sheet open')
            await home(pg, '?noAds=1')
            # GYM-340 (Ryan, 2026-12-22): the two cards under the calendar are Yesterday, then Today, never a weekday.
            ok((await text(pg, 'recent-day-0') or '').split('\n')[0] == 'Yesterday', f'{size} the first day card says {await text(pg,"recent-day-0")!r}')
            ok((await text(pg, 'recent-day-1') or '').split() == ['Today', 'Nothing', 'yet'], f'{size} the second day card says {await text(pg,"recent-day-1")!r}')
            first, second = await box(pg, 'recent-day-0'), await box(pg, 'recent-day-1')
            ok(first and second and abs(first[1] - second[1]) < 4 and first[0] < second[0], f'{size} Yesterday is not to the left of Today: {first} {second}')
            await click(pg, 'recent-day-1')
            ok(await attr(pg, 'day-sheet', 'aria-label') == 'Schedule a workout', f'{size} the Today card opened {await attr(pg,"day-sheet","aria-label")!r}')
            ok(await close_sheet(pg), f'{size} the sheet from the Today card did not close')
            # Two days ago, a rest day, from the calendar itself (it can be in last week).
            if today_index < 2: await click(pg, 'week-prev')
            await click(pg, f'week-day-{(today_index - 2) % 7}')
            ok(await text(pg, 'day-rest') == 'Rest day', f'{size} two days ago says {await text(pg,"day-rest")!r}')
            ok(await close_sheet(pg, 'escape'), f'{size} Escape did not close the sheet')

            # 7 GYM-306 today: schedule a saved workout plus muscle groups
            # (the day cards page the strip to their week, as before, so start from a fresh Home)
            await home(pg, '?noAds=1')
            await click(pg, f'week-day-{today_index}')
            ok(await attr(pg, 'day-sheet', 'aria-label') == 'Schedule a workout', f'{size} today sheet name {await attr(pg,"day-sheet","aria-label")!r}')
            ok(await shown(pg, 'day-plan') and await shown(pg, 'day-saved'), f'{size} today cannot be scheduled')
            ok(not await shown(pg, f'week-day-{today_index}-planned', 0), f'{size} today is marked planned before planning')
            await click(pg, 'plan-group-legs'); await click(pg, 'plan-group-back')
            ok(await attr(pg, 'plan-group-legs', 'aria-pressed') == 'true' and await attr(pg, 'plan-group-chest', 'aria-pressed') == 'false', f'{size} planning Legs did not take')
            ok((await text(pg, 'day-detail-title') or '').endswith('Back and Legs'), f'{size} planned title {await text(pg,"day-detail-title")!r}')
            ok(await attr(pg, 'day-saved-saved-push-day', 'aria-checked') == 'false', f'{size} a saved workout is planned before any tap')
            await click(pg, 'day-saved-saved-push-day')
            ok(await attr(pg, 'day-saved-saved-push-day', 'aria-checked') == 'true', f'{size} Push day not planned')
            await click(pg, 'day-saved-saved-back-legs')
            ok(await attr(pg, 'day-saved-saved-back-legs', 'aria-checked') == 'true' and await attr(pg, 'day-saved-saved-push-day', 'aria-checked') == 'false', f'{size} a day holds more than one saved workout')
            ok((await text(pg, 'day-saved-hint') or '').startswith('Planned.'), f'{size} saved hint {await text(pg,"day-saved-hint")!r}')
            ok(await close_sheet(pg, 'day-sheet-done'), f'{size} Done did not close the sheet')
            ok(await shown(pg, f'week-day-{today_index}-planned'), f'{size} the planned day has no ring')
            ok('workout planned' in (await attr(pg, f'week-day-{today_index}', 'aria-label') or ''), f'{size} planned day label {await attr(pg, f"week-day-{today_index}", "aria-label")!r}')
            await click(pg, f'week-day-{today_index}')
            ok(await attr(pg, 'day-saved-saved-back-legs', 'aria-checked') == 'true' and await attr(pg, 'plan-group-back', 'aria-pressed') == 'true', f'{size} the plan was lost on reopening')
            await click(pg, 'day-saved-saved-back-legs'); await click(pg, 'plan-group-legs'); await click(pg, 'plan-group-back')
            ok(await attr(pg, 'day-saved-saved-back-legs', 'aria-checked') == 'false', f'{size} tapping the planned workout again did not take it off')
            await close_sheet(pg)
            ok(not await shown(pg, f'week-day-{today_index}-planned', 300), f'{size} the ring stayed after the plan was taken off')
            # a saved workout alone marks the day; the keyboard works in the sheet
            await click(pg, f'week-day-{today_index}')
            await pg.focus('[data-testid="day-saved-saved-push-day"]'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)
            ok(await attr(pg, 'day-saved-saved-push-day', 'aria-checked') == 'true', f'{size} Enter did not plan Push day')
            await close_sheet(pg, 'escape')
            ok(await shown(pg, f'week-day-{today_index}-planned'), f'{size} a saved workout alone does not mark the day')
            focus = await pg.evaluate("document.activeElement&&document.activeElement.dataset.testid")
            ok(focus == f'week-day-{today_index}', f'{size} focus after the sheet closed is on {focus!r}')

            # 8 GYM-306 a day still to come, and a person with nothing saved
            await click(pg, 'week-next')
            ok(await text(pg, 'week-title-text') == 'Next week', f'{size} next week title {await text(pg,"week-title-text")!r}')
            await click(pg, 'week-day-2')
            ok(await attr(pg, 'day-sheet', 'aria-label') == 'Schedule a workout' and await shown(pg, 'day-plan'), f'{size} a day to come cannot be scheduled')
            ok(await attr(pg, 'day-saved-saved-push-day', 'aria-checked') == 'false', f'{size} next week took today\'s plan')
            await click(pg, 'plan-group-chest'); await click(pg, 'day-saved-saved-push-day')
            await close_sheet(pg)
            ok(await shown(pg, 'week-day-2-planned') and await text(pg, 'week-title-text') == 'Next week', f'{size} next week Wednesday not marked planned')
            await home(pg, '?saved=0&noAds=1')
            await click(pg, f'week-day-{today_index}')
            ok((await text(pg, 'day-saved-empty') or '').startswith('You have no saved workouts yet.'), f'{size} no saved workouts line {await text(pg,"day-saved-empty")!r}')
            ok(await shown(pg, 'plan-group-chest'), f'{size} muscle groups missing with nothing saved')
            await close_sheet(pg)

            # 9 the Resume card: only while there is a workout to resume, under the calendar
            await home(pg, '?workout=1&noAds=1')
            ok(await shown(pg, 'workout-in-progress') and not await shown(pg, 'goal-tag', 0) and not await shown(pg, 'start-workout', 0), f'{size} Resume card with a workout in progress')
            tc = await box(pg, 'today-card'); ws = await box(pg, 'week-strip'); st = await box(pg, 'home-stats')
            ok(tc and ws and st and ws[1] < tc[1] < st[1], f'{size} the Resume card is not between the calendar and Stats: {ws} {tc} {st}')
            ok('picked' not in (await text(pg, 'workout-in-progress') or ''), f'{size} the Resume card still talks about picked groups')
            await click(pg, 'resume-workout')
            ok(await on(pg, '/workout'), f'{size} Resume went to {await path(pg)}')
            await home(pg, '?workout=1&noAds=1')
            await click(pg, 'stop-workout')
            ok(not await shown(pg, 'workout-in-progress', 300) and await path(pg) == '/', f'{size} Stop left the in-progress card')
            ok(await text(pg, 'today-message') == 'Workout stopped. No sets were checked off, so nothing was saved.', f'{size} stop message {await text(pg,"today-message")!r}')
            # Leave Home by a main button the slim app still has, then come back.
            await click(pg, 'main-muscle'); await on(pg, '/muscle-group')
            await click(pg, 'main-home')
            ok(await on(pg, '/') and await shown(pg, 'home-stats') and not await shown(pg, 'today-card', 300), f'{size} the stop message stayed after leaving Home ({await path(pg)})')
            await home(pg, '?unfinished=1&noAds=1')
            ok(await shown(pg, 'unfinished-card'), f'{size} no Unfinished workout card')
            await click(pg, 'unfinished-finish')
            ok(not await shown(pg, 'unfinished-card', 300) and not await shown(pg, 'start-workout', 0), f'{size} Finish it now left the card or brought a Start button')
            await home(pg, '?unfinished=1&noAds=1')
            await click(pg, 'unfinished-resume')
            ok(await on(pg, '/workout'), f'{size} Unfinished Resume went to {await path(pg)}')

            # 10 the Free plan: no numbers in either block, the banner ad after the lists; the Pro ends card.
            # The slim app hides the ad and the Pro card (GYM-314), so this asks for ?slim=off: GYM-111 and
            # GYM-199 are kept and still checked, and 3a above checks that none of it shows in the slim app.
            await home(pg, '?plan=free', slim_off=True)
            ok(await text(pg, 'home-stats-locked') == 'Stats are part of Pro.' and not await shown(pg, 'home-stats-moved', 0), f'{size} Free Stats block not locked')
            ok(await text(pg, 'home-leaderboard-locked') == 'The Leaderboard is part of Pro.' and not await shown(pg, 'home-leaderboard-row-0', 0), f'{size} Free Leaderboards block not locked')
            ok(not any(ch.isdigit() for ch in (await text(pg, 'home-stats') or '') + (await text(pg, 'home-leaderboard') or '')), f'{size} a locked block shows numbers')
            ad = await box(pg, 'banner-ad'); sv = await box(pg, 'home-saved')
            ok(ad and sv and ad[1] >= sv[1] + sv[3] - 1, f'{size} the banner ad is not after the lists: {ad} {sv}')
            await click(pg, 'remove-ads')
            ok(await on(pg, '/go-pro'), f'{size} Remove ads went to {await path(pg)}')
            await home(pg, '?plan=pro', slim_off=True)
            ok(not await shown(pg, 'banner-ad', 300), f'{size} banner ad shown to Pro')
            await home(pg, '?proEnds=9', slim_off=True)
            d = datetime.date.today() + datetime.timedelta(days=9)
            want = f'Pro ends on {d.day} {d.strftime("%B")}. 9 days left.'
            ok(await text(pg, 'pro-ends-text') == want, f'{size} Pro ends text {await text(pg,"pro-ends-text")!r} want {want!r}')
            pe = await box(pg, 'pro-ends-card'); sv = await box(pg, 'home-saved')
            ok(pe and sv and pe[1] >= sv[1] + sv[3] - 1, f'{size} the Pro ends card is not after the lists')

            # 11 GYM-346 (Ryan, 2026-12-23): the search box is hidden on Home, in the page or the top bar. The search itself is
            # checked on Pick exercises (check-pick.py, check-find-box.py).
            await home(pg, '?noAds=1')
            ok(not await shown(pg, 'home-search', 300), f'{size} the search box is still on Home')
            # hidden, not deleted: with the slim switch put aside it is back and finds a muscle group
            await home(pg, '?noAds=1', slim_off=True)
            ok(await shown(pg, 'home-search'), f'{size} ?slim=off does not bring the Home search box back')
            await pg.fill('[data-testid="home-search"]', 'che'); await pg.wait_for_timeout(300)
            ok(await shown(pg, 'result-group-Chest'), f'{size} Chest not found for che on Home with ?slim=off')
        # every width: nothing cut off, the order holds, and the sheet fits
        for rw in (360, 390, 600, 640, 700, 768, 820, 900, 1024, 1100, 1280, 1440):
            await pg.set_viewport_size({'width': rw, 'height': 800}); await home(pg, '?noAds=1')
            ok(await no_sideways(pg), f'{size} at {rw} sideways scroll')
            boxes = [await box(pg, tid) for tid in ORDER]
            ok(all(boxes) and all(before(boxes[i], boxes[i + 1]) for i in range(len(ORDER) - 1)), f'{size} at {rw} the order broke: {boxes}')
            cut = await pg.evaluate("()=>[...document.querySelectorAll('[data-testid=\"home-stats\"] *,[data-testid=\"home-leaderboard\"] *')].filter(e=>e.children.length===0&&e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)")
            ok(not cut, f'{size} at {rw} a block cuts its words: {cut[:3]}')
            await click(pg, 'recent-day-0')
            sheet = await box(pg, 'day-sheet')
            ok(sheet and sheet[0] >= 0 and sheet[0] + sheet[2] <= rw + 1, f'{size} at {rw} the sheet runs off the window: {sheet}')
            await close_sheet(pg)
        ok(not errs, f'{size} errors: {errs[:3]}')
        await b.close()
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))
    sys.exit(1 if fails else 0)

asyncio.run(run(sys.argv[1], int(sys.argv[2])))
