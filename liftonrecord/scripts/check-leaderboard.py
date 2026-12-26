"""Checks screen 7 Leaderboard and screen 7a Weight class (GYM-67, GYM-68, GYM-71, GYM-132, GYM-150, GYM-152, GYM-191)
in a real browser: the Free locked card, every Pro control, the exercise picker and the weight class sheet.

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8106
Then run, once per size, with how many times to repeat:
    GYM_BASE=http://localhost:8106 python3 scripts/check-leaderboard.py phone 1
Prints the number of checks and every failure.
"""
import os
import asyncio, sys, json
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8106')
SIZES = {'phone': (390, 844), 'tablet': (1024, 768), 'desktop': (1440, 900)}
ROOT7 = '[data-testid="screen-7"]'
ROOT7A = '[data-testid="screen-7a"]'
fails = []; checks = 0

def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)

def sel(tid, root=ROOT7): return f'{root} [data-testid="{tid}"]' if root else f'[data-testid="{tid}"]'

async def find(pg, tid, root=ROOT7, wait=2500):
    waited = 0
    while True:
        for e in reversed(await pg.query_selector_all(sel(tid, root))):
            if await e.is_visible(): return e
        if waited >= wait: return None
        await pg.wait_for_timeout(120); waited += 120

async def tap(pg, tid, root=ROOT7):
    # A sheet that is still sliding in can move under the pointer; look again and retry a few times.
    for attempt in range(4):
        e = await find(pg, tid, root)
        if not e: return False
        try:
            await e.scroll_into_view_if_needed(timeout=3000); await e.click(timeout=3000); await pg.wait_for_timeout(250); return True
        except Exception:
            await pg.wait_for_timeout(500)
    return False

async def has(pg, tid, root=ROOT7, wait=600): return (await find(pg, tid, root, wait)) is not None
async def gone(pg, tid, root=None, wait=2000):
    # a pop-up fades out on tablet and desktop, so give it a moment
    waited = 0
    while await find(pg, tid, root, 0):
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120
    return True
async def text(pg, tid, root=ROOT7):
    e = await find(pg, tid, root)
    return (await e.inner_text()).strip() if e else None
async def attr(pg, tid, a, root=ROOT7):
    e = await find(pg, tid, root)
    return await e.get_attribute(a) if e else None
async def path(pg): return await pg.evaluate('location.pathname')
async def on(pg, p, wait=3000):
    waited = 0
    while await path(pg) != p:
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120
    return True
# The slim app (Ryan, 2026-12-19, GYM-314) switches this area off. Nothing here was deleted, so every page
# below is opened with ?slim=off, which puts that switch aside in a test build: the whole area is still checked,
# ready for the day one line in src/slim/slim-loop.ts brings it back. scripts/check-slim.py checks the other
# side of it: that none of this is reachable while the switch is on.
SLIM_OFF = 'slim=off'


def with_slim(p, q):
    return q if SLIM_OFF in p + q else q + ('&' if '?' in p + q else '?') + SLIM_OFF

async def go(pg, p, q=''):
    q = with_slim(p, q)
    await pg.goto(BASE + p + q, wait_until='networkidle'); await pg.wait_for_timeout(700)

async def rows(pg):
    return await pg.evaluate("""()=>{const r=document.querySelector('[data-testid="screen-7"] [data-testid="ranked-list"]');if(!r)return [];
      return [...r.querySelectorAll('[data-testid^="rank-row-"]')].map(e=>({id:e.dataset.testid.slice(9),
        rank:+e.querySelector('[data-testid="rank-number"]').innerText,
        moved:+e.querySelector('[data-testid="rank-moved"]').innerText.replace(/,/g,''),
        ratio:(e.querySelector('[data-testid="rank-ratio"]')||{}).innerText??null,
        name:e.querySelector('[data-testid="rank-name"]').innerText}))}""")

async def no_sideways(pg): return await pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1')

async def small_targets(pg, root):
    return await pg.evaluate("""(root)=>[...document.querySelectorAll(root+' [role=button],'+root+' [role=switch],'+root+' [role=checkbox],'+root+' [role=link],'+root+' button,'+root+' input')]
      .filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.width<43.5||r.height<43.5)}).map(e=>e.dataset.testid||e.innerText.slice(0,20))""", root)

async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
        for rep in range(reps):
            # 0 The default is everyone Pro (GYM-289): no locked card, the board opens
            await go(pg, '/leaderboard')
            ok(not await has(pg, 'locked-card', wait=0), f'{size} default (everyone Pro): locked card shows')
            ok(await has(pg, 'ranked-list'), f'{size} default (everyone Pro): no ranked list')
            # 1 Free: the locked card only, no numbers, Go Pro opens 2a. Free is hidden for now, so the address says ?plan=free (#936).
            await go(pg, '/leaderboard', '?plan=free')
            ok(await has(pg, 'locked-card'), f'{size} Free: no locked card')
            ok('Unlock with Pro to see the Leaderboard' in (await text(pg, 'locked-card') or ''), f'{size} Free: locked card heading')
            for tid in ('ranked-list', 'compare-section', 'time-section', 'class-section', 'privacy-section', 'summary', 'locked-done'):
                ok(not await has(pg, tid, wait=0), f'{size} Free: {tid} shows on the locked page')
            ok(await tap(pg, 'locked-go-pro'), f'{size} Free: no Go Pro'); ok(await on(pg, '/go-pro'), f'{size} Free: Go Pro went to {await path(pg)}')
            # Free after a workout: Done goes Home
            await go(pg, '/leaderboard', '?plan=free&after=workout')
            ok(await tap(pg, 'locked-done'), f'{size} Free after workout: no Done'); ok(await on(pg, '/'), f'{size} Free Done went to {await path(pg)}')
            # 7a on Free is locked too
            await go(pg, '/weight-class', '?plan=free')
            ok(await has(pg, 'weight-class-locked', ROOT7A), f'{size} Free 7a not locked')
            ok(not await has(pg, 'wc-list', ROOT7A, wait=0), f'{size} Free 7a shows the class list')

            # 2 Pro opens on Friends, All exercises, 90 days, sorted by weight moved, ratio column hidden
            await go(pg, '/leaderboard', '?plan=pro')
            ok(not await has(pg, 'locked-card', wait=0), f'{size} Pro: locked card shows')
            ok(await attr(pg, 'scope-friends', 'aria-pressed') == 'true', f'{size} does not open on Friends')
            ok(await attr(pg, 'compare-all', 'aria-pressed') == 'true', f'{size} does not open on All exercises')
            ok(await attr(pg, 'range-slider', 'aria-valuetext') == '90 days', f'{size} does not open on 90 days')
            ok(await attr(pg, 'range-90d', 'aria-pressed') == 'true', f'{size} 90d stop not selected')
            ok(await attr(pg, 'sort-moved', 'aria-pressed') == 'true', f'{size} not sorted by weight moved')
            ok(not await has(pg, 'sort-ratio', wait=0), f'{size} ratio column shows on All exercises')
            for tid in ('back-to-stats', 'finish-workout', 'ask-coach'):
                ok(not await has(pg, tid, wait=0), f'{size} {tid} shows without a finished workout')
            r = await rows(pg)
            ok(len(r) > 1 and [x['rank'] for x in r] == list(range(1, len(r) + 1)), f'{size} ranks not numbered from 1: {[x["rank"] for x in r]}')
            ok(all(r[i]['moved'] >= r[i + 1]['moved'] for i in range(len(r) - 1)), f'{size} not sorted by weight moved')
            ok(sum(1 for x in r if x['id'] == 'me') == 1, f'{size} own row missing')
            me = await find(pg, 'rank-row-me')
            ok(me and 'rgba(255, 122, 26' in await me.evaluate('e=>getComputedStyle(e).borderColor+getComputedStyle(e).backgroundColor'), f'{size} own row not highlighted')
            friends = r
            # 3 World re-ranks against everyone who shares; age group only on World
            ok(not await has(pg, 'age-group', wait=0), f'{size} age group shows on Friends')
            await tap(pg, 'scope-world'); r = await rows(pg)
            ok(await attr(pg, 'scope-world', 'aria-pressed') == 'true' and await attr(pg, 'scope-friends', 'aria-pressed') == 'false', f'{size} World not the only one selected')
            ok({x['id'] for x in r} != {x['id'] for x in friends} and len(r) > len(friends), f'{size} World did not re-rank ({len(r)} vs {len(friends)})')
            ok(await has(pg, 'age-group'), f'{size} no age group picker on World')
            await tap(pg, 'age-group')
            opts = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-7"] [data-testid^="age-group-"]:not([data-testid="age-group-options"])')].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.innerText.trim())""")
            ok(len(set(opts)) == 11 and opts[0] == 'All ages' and opts[-1] == '100 and over', f'{size} age group options {opts}')
            await tap(pg, 'age-group-30s'); r30 = await rows(pg)
            ok(0 < len(r30) < len(r), f'{size} age group 30s did not narrow: {len(r30)} of {len(r)}')
            ok('aged 30 to 39' in (await text(pg, 'summary-text') or ''), f'{size} summary misses the age group')
            await tap(pg, 'age-group'); await tap(pg, 'age-group-100');
            ok(await has(pg, 'nothing-to-show'), f'{size} empty age group shows no message')
            ok('longer time range' in (await text(pg, 'nothing-to-show') or ''), f'{size} nothing message wording')
            await tap(pg, 'age-group'); await tap(pg, 'age-group-all')
            await tap(pg, 'scope-friends'); ok(not await has(pg, 'age-group', wait=0), f'{size} age group stays on Friends')

            # 4 Compare on: starred buttons, one selected at a time, ratio column shows
            ok(await tap(pg, 'compare-barbell-bench-press'), f'{size} no starred bench press button')
            ok(await attr(pg, 'compare-barbell-bench-press', 'aria-pressed') == 'true' and await attr(pg, 'compare-all', 'aria-pressed') == 'false', f'{size} two Compare on buttons selected')
            ok(await has(pg, 'sort-ratio'), f'{size} ratio column hidden on one exercise')
            r = await rows(pg)
            ok(any(x['ratio'] == '-' for x in r), f'{size} no dash for a hidden ratio: {[x["ratio"] for x in r]}')
            ok(await has(pg, 'pending-review'), f'{size} no Pending review on own held lift')
            ok('Barbell Bench Press' in (await text(pg, 'summary-text') or ''), f'{size} summary misses the exercise')
            await tap(pg, 'compare-pull-up'); ok(await attr(pg, 'compare-pull-up', 'aria-pressed') == 'true', f'{size} pull-up not selected')
            ok(not await has(pg, 'pending-review', wait=0), f'{size} Pending review shows on an exercise with no held lift')
            # 5 sort by either column, flip, hidden ratios at the bottom
            await tap(pg, 'compare-barbell-bench-press')
            await tap(pg, 'sort-ratio'); r = await rows(pg)
            ok(await attr(pg, 'sort-ratio', 'aria-pressed') == 'true', f'{size} ratio heading not marked')
            ratios = [x['ratio'] for x in r]; shown = [float(x) for x in ratios if x != '-']
            ok(shown == sorted(shown, reverse=True) and ratios[len(shown):] == ['-'] * (len(ratios) - len(shown)), f'{size} ratio sort wrong {ratios}')
            ok('▼' in (await text(pg, 'sort-ratio') or ''), f'{size} no arrow on the ratio heading')
            await tap(pg, 'sort-ratio'); r = await rows(pg); ratios = [x['ratio'] for x in r]; shown = [float(x) for x in ratios if x != '-']
            ok(shown == sorted(shown) and ratios[len(shown):] == ['-'] * (len(ratios) - len(shown)), f'{size} ratio flip wrong {ratios}')
            ok('▲' in (await text(pg, 'sort-ratio') or ''), f'{size} flip arrow missing')
            ok([x['rank'] for x in r] == list(range(1, len(r) + 1)), f'{size} ranks not redone after sort')
            await tap(pg, 'sort-moved'); r = await rows(pg)
            ok(all(r[i]['moved'] >= r[i + 1]['moved'] for i in range(len(r) - 1)), f'{size} weight moved sort wrong')
            await tap(pg, 'sort-moved'); r = await rows(pg)
            ok(all(r[i]['moved'] <= r[i + 1]['moved'] for i in range(len(r) - 1)), f'{size} weight moved flip wrong')
            ok('lowest first' in (await text(pg, 'summary-text') or ''), f'{size} summary misses the order')
            await tap(pg, 'sort-moved')
            await tap(pg, 'sort-ratio'); await tap(pg, 'compare-all')
            ok(await attr(pg, 'sort-moved', 'aria-pressed') == 'true', f'{size} All exercises not on weight moved')
            # the first Weight moved tap on All exercises flips the order it shows (it was sorted by weight moved already)
            await tap(pg, 'sort-moved'); r = await rows(pg)
            ok(all(r[i]['moved'] <= r[i + 1]['moved'] for i in range(len(r) - 1)), f'{size} first Weight moved tap on All exercises did not flip')
            await tap(pg, 'sort-moved'); r = await rows(pg)
            ok(all(r[i]['moved'] >= r[i + 1]['moved'] for i in range(len(r) - 1)), f'{size} second Weight moved tap on All exercises did not flip back')
            await tap(pg, 'compare-barbell-bench-press')
            ok(await attr(pg, 'sort-moved', 'aria-pressed') == 'true', f'{size} sort not weight moved after coming back from All exercises')
            await tap(pg, 'compare-all')

            # 6 the exercise picker: search box and list only, Close changes nothing, a pick becomes a selected button
            before = await rows(pg)
            ok(await tap(pg, 'pick-exercise'), f'{size} no Pick an exercise')
            ok(await has(pg, 'exercise-picker', None), f'{size} picker did not open')
            kinds = await pg.evaluate("""()=>{const s=document.querySelector('[data-testid="exercise-picker"]');return {inputs:s.querySelectorAll('input').length,checks:s.querySelectorAll('[role=checkbox],[role=tab],[aria-expanded]').length}}""")
            ok(kinds == {'inputs': 1, 'checks': 0}, f'{size} picker holds more than a search box and a list: {kinds}')
            ok(await attr(pg, 'picker-search', 'aria-label', None) == 'Search exercises', f'{size} search box label')
            pbox = await pg.evaluate("""()=>{const r=document.querySelector('[data-testid="exercise-picker"]').getBoundingClientRect();return [r.left,r.right,r.width]}""")
            if size == 'phone': ok(pbox[2] >= w - 1, f'phone picker is not a full sheet {pbox}')
            else: ok(pbox[0] > 50 and pbox[2] <= 561, f'{size} picker is not a centred pop-up {pbox}')
            ok(await tap(pg, 'picker-close', None), f'{size} no picker Close')
            ok(await gone(pg, 'exercise-picker'), f'{size} picker did not close')
            ok(await rows(pg) == before and await attr(pg, 'compare-all', 'aria-pressed') == 'true', f'{size} Close changed something')
            await tap(pg, 'pick-exercise')
            await pg.fill('[data-testid="picker-search"]', 'zzqx'); await pg.wait_for_timeout(250)
            ok(await has(pg, 'picker-none', None), f'{size} no "no match" message')
            await pg.fill('[data-testid="picker-search"]', 'BARBELL CURL'); await pg.wait_for_timeout(300)
            names = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid^="picker-row-"]')].map(e=>e.innerText.split('\\n')[0])""")
            ok(names and all('barbell curl' in n.lower() for n in names), f'{size} search did not narrow: {names[:5]}')
            await pg.fill('[data-testid="picker-search"]', 'cable hammer curl'); await pg.wait_for_timeout(300)
            first = await pg.evaluate("""()=>{const e=document.querySelector('[data-testid^="picker-row-"]');return e&&e.dataset.testid.slice(11)}""")
            ok(first is not None, f'{size} no row for cable hammer curl')
            if first:
                await tap(pg, f'picker-row-{first}', None)
                ok(await gone(pg, 'exercise-picker'), f'{size} picker did not close on pick')
                ok(await attr(pg, f'compare-{first}', 'aria-pressed') == 'true', f'{size} picked exercise is not a selected button')
                ok(await attr(pg, 'compare-all', 'aria-pressed') == 'false', f'{size} All exercises still selected after a pick')
                ok(await rows(pg) != before, f'{size} pick did not re-rank')
                await tap(pg, 'pick-exercise')
                ok(await has(pg, f'picker-row-{first}', None) and 'selected' in (await attr(pg, f'picker-row-{first}', 'aria-label', None) or ''), f'{size} current pick not marked in the picker')
                await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
                if await has(pg, 'exercise-picker', None, wait=0): await tap(pg, 'picker-close', None)
                await tap(pg, 'compare-all'); ok(await has(pg, f'compare-{first}'), f'{size} picked button gone after choosing another')

            # 7 time range: tap a stop, slide, keys; people who did not lift in the range drop out
            await tap(pg, 'scope-world')
            n90 = len(await rows(pg))
            await tap(pg, 'range-1d'); r1 = await rows(pg)
            ok(await attr(pg, 'range-slider', 'aria-valuetext') == '1 day', f'{size} 1d stop did not set the slider')
            ok(len(r1) < n90, f'{size} 1 day did not drop people ({len(r1)} vs {n90})')
            for key in ('7d', '30d', '180d', '275d', '1y', '2y', '3y', '4y', '5y'):
                await tap(pg, f'range-{key}'); ok(await attr(pg, f'range-{key}', 'aria-pressed') == 'true', f'{size} stop {key} not selected')
            ok('5 years' in (await text(pg, 'summary-text') or ''), f'{size} summary misses the range')
            s = await find(pg, 'range-slider'); await s.scroll_into_view_if_needed(); bb = await s.bounding_box()
            await pg.mouse.move(bb['x'] + 5, bb['y'] + bb['height'] / 2); await pg.mouse.down()
            await pg.mouse.move(bb['x'] + bb['width'] * 0.3, bb['y'] + bb['height'] / 2, steps=6); await pg.mouse.up(); await pg.wait_for_timeout(250)
            slid = await attr(pg, 'range-slider', 'aria-valuenow')
            ok(slid in ('2', '3', '4'), f'{size} sliding to 30% landed on stop {slid}')
            # let go 150 px outside the track, then drag again: the second drag must follow all the way
            await pg.mouse.move(bb['x'] + 5, bb['y'] + bb['height'] / 2); await pg.mouse.down()
            await pg.mouse.move(bb['x'] + bb['width'] * 0.5, bb['y'] + bb['height'] / 2 + 150, steps=6); await pg.mouse.up(); await pg.wait_for_timeout(250)
            await pg.mouse.move(bb['x'] + 5, bb['y'] + bb['height'] / 2); await pg.mouse.down()
            await pg.mouse.move(bb['x'] + bb['width'] * 0.95, bb['y'] + bb['height'] / 2, steps=8); await pg.wait_for_timeout(150)
            during = await attr(pg, 'range-slider', 'aria-valuenow')
            await pg.mouse.up(); await pg.wait_for_timeout(250)
            ok(during in ('9', '10'), f'{size} second drag after letting go outside froze at stop {during}')
            await pg.mouse.move(bb['x'] + bb['width'] * 0.1, bb['y'] + bb['height'] / 2 + 150, steps=4); await pg.wait_for_timeout(150)
            ok(await attr(pg, 'range-slider', 'aria-valuenow') == during, f'{size} slider still follows the pointer after letting go')
            await s.focus(); await pg.keyboard.press('Home'); await pg.wait_for_timeout(150)
            ok(await attr(pg, 'range-slider', 'aria-valuenow') == '0', f'{size} Home key')
            await pg.keyboard.press('ArrowRight'); await pg.keyboard.press('ArrowRight'); await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(150)
            ok(await attr(pg, 'range-slider', 'aria-valuetext') == '90 days', f'{size} arrow keys')

            # 8 weight class box, chooser, own class, Clear
            ok(await text(pg, 'class-box-text') == 'Everyone, all weights', f'{size} class box start {await text(pg, "class-box-text")!r}')
            await tap(pg, 'class-box'); ok(await has(pg, 'class-chooser'), f'{size} chooser did not open')
            ok(await attr(pg, 'class-box', 'aria-expanded') == 'true', f'{size} class box not expanded')
            ok('yours' in (await text(pg, 'class-200') or ''), f'{size} own class not marked')
            # GYM-225: switch off keeps the stand-in body weight; the log body weight line is for the server build only.
            ok(not await has(pg, 'class-log-weight', wait=0), f'{size} log body weight line showed with the switch off')
            n = len(await rows(pg))
            await tap(pg, 'class-200'); rc = await rows(pg)
            ok(await text(pg, 'class-box-text') == '200 lb', f'{size} box after one class {await text(pg, "class-box-text")!r}')
            ok(len(rc) < n, f'{size} one class did not filter ({len(rc)} vs {n})')
            ok(any(x['id'] == 'me' for x in rc), f'{size} own row removed by the weight class filter (you always see your own row)')
            await tap(pg, 'class-190'); await tap(pg, 'class-210')
            ok(await text(pg, 'class-box-text') == '190, 200 and 210 lb', f'{size} box after three {await text(pg, "class-box-text")!r}')
            await tap(pg, 'class-box'); ok(not await has(pg, 'class-chooser', wait=0), f'{size} box did not shut the chooser')
            ok(await text(pg, 'class-box-text') == '190, 200 and 210 lb', f'{size} shutting lost the classes')
            await tap(pg, 'class-box'); await tap(pg, 'class-done'); ok(not await has(pg, 'class-chooser', wait=0), f'{size} Done did not shut')
            await tap(pg, 'clear-classes'); ok(await text(pg, 'class-box-text') == 'Everyone, all weights' and len(await rows(pg)) == n, f'{size} Clear weight class')

            # 9 privacy switches
            for tid in ('privacy-world', 'privacy-classes', 'privacy-ratio'):
                ok(await attr(pg, tid, 'aria-checked') == 'false', f'{size} {tid} not off at start')
                await tap(pg, tid); ok(await attr(pg, tid, 'aria-checked') == 'true', f'{size} {tid} did not turn on')
            ok('Everyone can see your name' in (await text(pg, 'summary-text') or ''), f'{size} summary does not follow the world switch')
            await tap(pg, 'class-box'); await tap(pg, 'class-200')
            ok(any(x['id'] == 'me' for x in await rows(pg)), f'{size} own row missing in own class with the switch on')
            await tap(pg, 'clear-classes'); await tap(pg, 'class-done')
            e = await find(pg, 'privacy-ratio'); await e.focus(); await pg.keyboard.press(' '); await pg.wait_for_timeout(150)
            ok(await attr(pg, 'privacy-ratio', 'aria-checked') == 'false', f'{size} Space does not turn a switch')
            await tap(pg, 'privacy-link'); ok(await on(pg, '/profile'), f'{size} All privacy settings went to {await path(pg)}')
            # Profile's own Back is the Profile stream's; come back with the Leaderboard button and check every choice is kept.
            await tap(pg, 'main-leaderboard', None)
            ok(await on(pg, '/leaderboard') and await attr(pg, 'privacy-world', 'aria-checked') == 'true' and await attr(pg, 'scope-world', 'aria-pressed') == 'true', f'{size} choices lost after Profile and back')

            # 10 7a: opens from the link, starts from the applied classes, at the user's class
            await go(pg, '/leaderboard', '?plan=pro')
            await tap(pg, 'class-box'); await tap(pg, 'class-190'); await tap(pg, 'class-done')
            ok(await tap(pg, 'open-7a'), f'{size} no Open the full weight class list'); ok(await on(pg, '/weight-class'), f'{size} link went to {await path(pg)}')
            ok(await has(pg, 'wc-list', ROOT7A), f'{size} 7a list missing')
            items = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-7a"] [data-testid^="wc-row-"]')].map(e=>+e.dataset.testid.slice(7))""")
            ok(items == list(range(100, 501, 10)), f'{size} 7a classes {items[:3]}..{items[-3:]} ({len(items)})')
            ok(await attr(pg, 'wc-row-190', 'aria-checked', ROOT7A) == 'true', f'{size} 7a does not start from the applied classes')
            ok('(yours)' in (await text(pg, 'wc-row-200', ROOT7A) or ''), f'{size} own class not marked yours')
            inview = await pg.evaluate("""()=>{const l=document.querySelector('[data-testid="screen-7a"] [data-testid="wc-list"]').getBoundingClientRect();const e=document.querySelector('[data-testid="screen-7a"] [data-testid="wc-row-200"]').getBoundingClientRect();return e.top>=l.top-1&&e.bottom<=l.bottom+1}""")
            ok(inview, f'{size} 7a does not open at the user class')
            barbox = await pg.evaluate("""()=>{const r=document.querySelector('[data-testid="screen-7a"] [data-testid="wc-confirm"]').getBoundingClientRect();return r.bottom<=innerHeight+1&&r.top>=0}""")
            ok(barbox, f'{size} Confirm not visible without scrolling')
            ok(await text(pg, 'wc-ticked', ROOT7A) == '1 class ticked: 190 lb' and await text(pg, 'wc-confirm', ROOT7A) == 'Confirm: show 1 class', f'{size} bar words {await text(pg, "wc-ticked", ROOT7A)!r}')
            await tap(pg, 'wc-row-200', ROOT7A); await tap(pg, 'wc-row-210', ROOT7A)
            ok(await text(pg, 'wc-ticked', ROOT7A) == '3 classes ticked: 190, 200, 210 lb' and await text(pg, 'wc-confirm', ROOT7A) == 'Confirm: show 3 classes', f'{size} three ticked words {await text(pg, "wc-ticked", ROOT7A)!r}')
            await tap(pg, 'wc-row-210', ROOT7A); ok(await attr(pg, 'wc-row-210', 'aria-checked', ROOT7A) == 'false', f'{size} untick')
            # stars: saved at once, do not tick, not changed by Select all or Clear
            await tap(pg, 'wc-star-100', ROOT7A); await tap(pg, 'wc-star-500', ROOT7A)
            ok(await attr(pg, 'wc-star-100', 'aria-pressed', ROOT7A) == 'true' and await attr(pg, 'wc-row-100', 'aria-checked', ROOT7A) == 'false', f'{size} star ticked the class or did not turn on')
            items2 = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-7a"] [data-testid^="wc-row-"]')].map(e=>+e.dataset.testid.slice(7))""")
            ok(items2 == items, f'{size} a star moved the class')
            await tap(pg, 'wc-select-all', ROOT7A)
            allon = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-7a"] [data-testid^="wc-row-"]')].every(e=>e.getAttribute('aria-checked')==='true')""")
            ok(allon and await text(pg, 'wc-confirm', ROOT7A) == 'Confirm: show 41 classes', f'{size} Select all')
            await tap(pg, 'wc-clear', ROOT7A)
            alloff = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-7a"] [data-testid^="wc-row-"]')].every(e=>e.getAttribute('aria-checked')==='false')""")
            ok(alloff and await text(pg, 'wc-confirm', ROOT7A) == 'Confirm: show everyone', f'{size} Clear weight class on 7a')
            ok(await attr(pg, 'wc-star-100', 'aria-pressed', ROOT7A) == 'true' and await attr(pg, 'wc-star-500', 'aria-pressed', ROOT7A) == 'true', f'{size} Select all or Clear changed a star')
            e = await find(pg, 'wc-row-300', ROOT7A); await e.focus(); await pg.keyboard.press(' '); await pg.wait_for_timeout(150)
            ok(await attr(pg, 'wc-row-300', 'aria-checked', ROOT7A) == 'true', f'{size} Space does not tick a class')
            # Close changes nothing; stars stay
            ok(await tap(pg, 'sheet-close', ROOT7A), f'{size} no Close on 7a'); ok(await on(pg, '/leaderboard'), f'{size} Close went to {await path(pg)}')
            ok(await text(pg, 'class-box-text') == '190 lb', f'{size} Close changed the classes: {await text(pg, "class-box-text")!r}')
            await tap(pg, 'open-7a'); await on(pg, '/weight-class')
            ok(await attr(pg, 'wc-star-100', 'aria-pressed', ROOT7A) == 'true', f'{size} star lost after Close')
            ok(await attr(pg, 'wc-row-300', 'aria-checked', ROOT7A) == 'false', f'{size} draft ticks kept after Close')
            # Confirm carries the ticks back and re-ranks
            await tap(pg, 'wc-row-190', ROOT7A); await tap(pg, 'wc-row-200', ROOT7A); await tap(pg, 'wc-row-210', ROOT7A)
            await tap(pg, 'wc-confirm', ROOT7A); ok(await on(pg, '/leaderboard'), f'{size} Confirm went to {await path(pg)}')
            ok(await text(pg, 'class-box-text') == '200 and 210 lb', f'{size} Confirm did not carry ticks: {await text(pg, "class-box-text")!r}')
            ok('200 and 210 lb classes' in (await text(pg, 'summary-text') or ''), f'{size} summary misses the classes')
            # starred class changes nothing on the Leaderboard
            ok(not await has(pg, 'wc-star-100', wait=0) and not await has(pg, 'class-chooser', wait=0), f'{size} stars show on the Leaderboard')
            await tap(pg, 'clear-classes')

            # 11 after a finished workout: Back to Stats, Finish, Ask the AI coach
            await go(pg, '/leaderboard', '?plan=pro&after=workout')
            for tid in ('back-to-stats', 'finish-workout', 'ask-coach'):
                ok(await has(pg, tid), f'{size} after workout: no {tid}')
            await tap(pg, 'open-7a'); await on(pg, '/weight-class'); await tap(pg, 'sheet-close', ROOT7A); await on(pg, '/leaderboard')
            ok(await has(pg, 'finish-workout'), f'{size} finished workout links lost after 7a')
            await tap(pg, 'finish-workout'); ok(await on(pg, '/'), f'{size} Finish went to {await path(pg)}')
            await go(pg, '/leaderboard', '?plan=pro&after=workout'); await tap(pg, 'ask-coach'); ok(await on(pg, '/ai-coach'), f'{size} Ask the AI coach went to {await path(pg)}')
            await go(pg, '/leaderboard', '?plan=pro&after=workout'); await tap(pg, 'back-to-stats'); ok(await on(pg, '/stats'), f'{size} Back to Stats went to {await path(pg)}')

            # 12 layout: touch targets, no sideways scroll, 7a covers the frame on phone
            await go(pg, '/leaderboard', '?plan=pro')
            await tap(pg, 'class-box')
            small = await small_targets(pg, ROOT7); ok(not small, f'{size} small touch targets on 7: {small[:6]}')
            await go(pg, '/weight-class', '?plan=pro')
            small = await small_targets(pg, ROOT7A); ok(not small, f'{size} small touch targets on 7a: {small[:6]}')
            if size == 'phone':
                ok(not await has(pg, 'bottom-bar', None, wait=0), 'phone 7a shows the bottom bar')
        for rw in (320, 360, 480, 600, 768, 1024, 1280, 1440):
            await pg.set_viewport_size({'width': rw, 'height': 800})
            for q, extra in (('?plan=pro', None), ('?plan=pro', 'pick'), ('?plan=free', None)):
                await go(pg, '/leaderboard', q)
                if extra:
                    await tap(pg, 'compare-barbell-bench-press'); await tap(pg, 'class-box')
                ok(await no_sideways(pg), f'{size} at {rw} sideways scroll on 7 {q} {extra}')
            await go(pg, '/weight-class', '?plan=pro'); ok(await no_sideways(pg), f'{size} at {rw} sideways scroll on 7a')
        ok(not errs, f'{size} errors: {errs[:3]}')
        await b.close()
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))

asyncio.run(run(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1))
