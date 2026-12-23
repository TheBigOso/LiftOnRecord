"""Checks GYM-251: during a workout, Ask the coach and All your stats open a sheet over the Exercise page,
and closing it returns exactly to the page (scroll position, open set, checked sets). Outside a workout
they still open the AI coach and Stats screens.

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 9130
Then run, once per size, with how many times to repeat:
    GYM_BASE=http://localhost:9130 python3 scripts/check-flow-sheets.py phone 1
Optional: SHOTS=<folder> saves screenshots of each sheet open and of the page after Close.
Prints the number of checks and every failure.
"""
import re
import os
import asyncio, sys, json
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:9130')
SHOTS = os.environ.get('SHOTS', '')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
ROOT = '[data-testid="screen-5"]'
fails = []; checks = 0

def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)

async def visible(pg, sel, wait=2500):
    waited = 0
    while True:
        for e in reversed(await pg.query_selector_all(sel)):
            if await e.is_visible(): return e
        if waited >= wait: return None
        await pg.wait_for_timeout(120); waited += 120

def T(tid, root=ROOT): return f'{root} [data-testid="{tid}"]' if root else f'[data-testid="{tid}"]'

async def tap(pg, sel, wait=2500):
    e = await visible(pg, sel, wait)
    if not e: return False
    # A set that is already open stays open (the one up next opens by itself, GYM-343).
    if re.search(r'"set-\d+"\]$', sel) and await e.get_attribute('aria-expanded') == 'true': return True
    await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(300); return True

async def path(pg): return await pg.evaluate('location.pathname')
async def on(pg, p, wait=2500):
    waited = 0
    while await path(pg) != p:
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120
    return True

# The slim app (Ryan, 2026-12-19, GYM-314) hides the AI coach, so the coach sheet over the Exercise page is off.
# Nothing was deleted, so every page below opens with ?slim=off, which puts that switch aside in a test build and
# keeps GYM-251's sheets checked. scripts/check-slim.py checks that the Exercise page offers no coach link while
# the switch is on.
async def go(pg, p, q=''):
    if 'slim=' not in p + q: q += ('&' if '?' in p + q else '?') + 'slim=off'
    await pg.goto(BASE + p + q, wait_until='networkidle'); await pg.wait_for_timeout(700)

async def pick_rows(pg, n, query):
    await go(pg, '/pick-exercises', query)
    ids = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="ex-pick-"]')].map(e=>e.dataset.testid.slice(8))""")
    for i in ids[:n]:
        el = await pg.query_selector(f'[data-testid="screen-4"] [data-testid="ex-pick-{i}"]')
        await el.scroll_into_view_if_needed(); await el.click(); await pg.wait_for_timeout(150)
    return ids[:n]

async def start_from_home(pg):
    """Home's Start workout button left with the muscle group picker (GYM-302): the workout starts with
    Let's go on the exercise step of Pick exercises now (GYM-327). Walks there by the main buttons, so nothing is reloaded."""
    await tap(pg, T('main-workout', None)); await on(pg, '/pick-exercises')
    for tid in ('step-exercises', 'lets-go'):
        for e in reversed(await pg.query_selector_all(f'[data-testid="{tid}"]')):
            if await e.is_visible():
                await e.click(); break
        await pg.wait_for_timeout(400)
    return await on(pg, '/workout')

SCROLL_TOP = """()=>{const r=[...document.querySelectorAll('[data-testid="screen-5"]')].find(e=>e.offsetParent!==null);if(!r)return null;
const s=[...r.querySelectorAll('div')].find(d=>{const o=getComputedStyle(d).overflowY;return (o==='auto'||o==='scroll')&&d.scrollHeight>d.clientHeight+4});return s?Math.round(s.scrollTop):null}"""

async def frame_covered(pg):
    return await pg.evaluate("""()=>{const parts=['bottom-bar','rail','side-menu','top-bar'].map(t=>document.querySelector(`[data-testid="${t}"]`)).filter(Boolean);
return parts.length>0&&parts.every(p=>!!p.closest('[inert]')||!!p.closest('[data-testid="frame-covered"]'))}""")

async def page_state(pg):
    return {
        'path': await path(pg),
        'scroll': await pg.evaluate(SCROLL_TOP),
        'editor': bool(await visible(pg, T('set-editor-1'), 300)),
        'summary': await pg.evaluate("""()=>{const e=[...document.querySelectorAll('[data-testid="screen-5"] [data-testid="sets-summary"]')].find(n=>n.offsetParent!==null);return e?e.innerText:null}"""),
    }

async def shot(pg, size, name):
    if SHOTS:
        os.makedirs(SHOTS, exist_ok=True)
        await pg.screenshot(path=os.path.join(SHOTS, f'{size}-{name}.png'))

async def open_and_close(pg, size, kind, opener, close_how):
    """Opens the sheet from `opener`, checks it covers the frame, closes it, and checks the page is exactly as it was."""
    e = await visible(pg, T(opener))
    ok(e is not None, f'{size} no {opener} on the Exercise page')
    if not e: return
    await e.scroll_into_view_if_needed(); await pg.wait_for_timeout(200)
    before = await page_state(pg)
    await e.click(); await pg.wait_for_timeout(500)
    sheet = await visible(pg, T(f'workout-sheet-{kind}', None))
    ok(sheet is not None, f'{size} {opener} did not open the {kind} sheet (path {await path(pg)})')
    ok(await path(pg) == '/workout', f'{size} {opener} left the Exercise page: {await path(pg)}')
    if not sheet: return
    inner = 'screen-10' if kind == 'coach' else 'screen-6'
    ok(await visible(pg, f'[data-testid="workout-sheet-{kind}"] [data-testid="{inner}"]') is not None, f'{size} {kind} sheet has no {inner} inside')
    ok(await frame_covered(pg), f'{size} {kind} sheet: the frame is not covered')
    box = await sheet.bounding_box(); vw, vh = SIZES[size]
    if size == 'phone':
        ok(box and box['x'] <= 1 and box['width'] >= vw - 2 and box['height'] >= vh - 2, f'{size} {kind} sheet does not fill the phone screen: {box}')
        bar = await visible(pg, T('bottom-bar', None), 200)
        if bar:
            bb = await bar.bounding_box()
            top = await pg.evaluate(f"""()=>{{const e=document.elementFromPoint({vw // 2},{int(bb['y'] + bb['height'] / 2)});return !!(e&&e.closest('[data-testid="workout-sheet-{kind}"]'))}}""")
            ok(top, f'{size} {kind} sheet does not lie over the bottom bar')
    else:
        ok(box and abs(box['x'] + box['width'] - vw) <= 2 and box['width'] < vw * 0.75 and box['height'] >= vh - 2, f'{size} {kind} side sheet not at the right edge: {box}')
    close = await visible(pg, T('workout-sheet-close', None))
    cb = await close.bounding_box() if close else None
    ok(cb and cb['width'] >= 43.5 and cb['height'] >= 43.5, f'{size} {kind} Close too small: {cb}')
    ok(close and 'go back to your set' in (await close.get_attribute('aria-label') or ''), f'{size} {kind} Close has no clear name')
    side = await pg.evaluate("document.documentElement.scrollWidth>innerWidth+1")
    ok(not side, f'{size} {kind} sheet causes sideways scroll')
    if kind == 'coach':
        val = await pg.evaluate("""()=>{const e=[...document.querySelectorAll('[data-testid="workout-sheet-coach"] [data-testid="coach-input"]')].find(n=>n.getBoundingClientRect().height>0);return e?e.value:null}""")
        ok(val is not None and val.startswith('About '), f'{size} coach sheet box does not start with About: {val!r}')
    await shot(pg, size, f'{kind}-sheet')
    if close_how == 'escape':
        await pg.keyboard.press('Escape')
    else:
        await close.click()
    await pg.wait_for_timeout(500)
    ok(await visible(pg, T(f'workout-sheet-{kind}', None), 300) is None, f'{size} {kind} sheet still open after {close_how}')
    after = await page_state(pg)
    ok(after == before, f'{size} {kind} sheet {close_how}: page changed {before} -> {after}')
    ok(not await frame_covered(pg), f'{size} {kind} sheet {close_how}: frame still covered')
    await shot(pg, size, f'{kind}-closed')

async def run(size, reps):
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        vw, vh = SIZES[size]
        pg = await b.new_page(viewport={'width': vw, 'height': vh})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        for _ in range(reps):
            # During a workout (Pro, so the coach has its message box)
            await pick_rows(pg, 3, '?selected=Chest&step=exercises&noAds=1&plan=pro')
            ok(await start_from_home(pg), f'{size} Start workout did not open the workout')
            ok(await tap(pg, T('set-1')), f'{size} no set 1')
            ok(await visible(pg, T('set-editor-1')) is not None, f'{size} set 1 did not open')
            await shot(pg, size, 'workout')
            await open_and_close(pg, size, 'coach', 'ask-coach', 'close')
            await open_and_close(pg, size, 'stats', 'all-stats', 'close')
            await open_and_close(pg, size, 'coach', 'ask-coach', 'escape')
            await open_and_close(pg, size, 'stats', 'all-stats', 'escape')
            # Leaving from inside the sheet closes it: on Free the coach sheet shows the locked card, and its Go Pro leaves the page
            await pick_rows(pg, 2, '?selected=Chest&step=exercises&noAds=1&plan=free')
            await start_from_home(pg)
            ok(await tap(pg, T('ask-coach')), f'{size} Free: no Ask the coach')
            ok(await tap(pg, '[data-testid="workout-sheet-coach"] [data-testid="coach-go-pro"]'), f'{size} Free: no Go Pro in the coach sheet')
            await pg.wait_for_timeout(500)
            ok(await path(pg) != '/workout', f'{size} Go Pro inside the sheet did not leave the page')
            ok(await visible(pg, T('workout-sheet-coach', None), 300) is None, f'{size} sheet stayed open over {await path(pg)}')
            # Outside a workout (picked, not started): the screens open as before
            await pick_rows(pg, 2, '?selected=Back&step=exercises&noAds=1&plan=pro')
            async def to_workout():
                await tap(pg, T('step-exercises', None)); await tap(pg, T('open-5', None)); return await on(pg, '/workout')
            ok(await to_workout(), f'{size} did not reach the workout: {await path(pg)}')
            ok(await visible(pg, T('start-card')) is not None, f'{size} workout already in progress')
            ok(await tap(pg, T('ask-coach')), f'{size} no Ask the coach outside a workout')
            ok(await on(pg, '/ai-coach'), f'{size} outside a workout Ask the coach went to {await path(pg)}')
            ok(await visible(pg, T('workout-sheet-coach', None), 200) is None, f'{size} coach sheet outside a workout')
            await pick_rows(pg, 2, '?selected=Back&step=exercises&noAds=1&plan=pro')
            await to_workout()
            ok(await tap(pg, T('all-stats')), f'{size} no All your stats outside a workout')
            ok(await on(pg, '/stats'), f'{size} outside a workout All your stats went to {await path(pg)}')
        ok(not errs, f'{size} errors: {errs[:3]}')
        await b.close()
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))

if __name__ == '__main__':
    asyncio.run(run(sys.argv[1] if len(sys.argv) > 1 else 'phone', int(sys.argv[2]) if len(sys.argv) > 2 else 1))
