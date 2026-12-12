"""Checks the Equipment filter that Fresh ideas on Home (GYM-908) and the exercise list on Pick exercises (GYM-910)
share, in a real browser (batch 3, 2026-12-12: the two pull requests were joined so one choice of several equipment
types is used by both).

Build a TEST build and serve it first (from gymbro/):
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web && node node_modules/expo/bin/cli serve --port 8082
Then, once per size, with how many times to repeat (10 for the check task, GYM-100):
    GYM_BASE=http://localhost:8082 python3 scripts/check-shared-equipment.py phone 10
Checks: two types ticked on the Home card give only ideas of those types; the exercise list opens with the same two
ticked and lists only those types, also with Never tried on; unticking one in the list is followed by the Home card;
All equipment on Home clears the list's filter; kit turned off in My gym (?noKit=) is left out of the card's ideas.
Prints the number of checks and every failure; exits 1 on any failure.
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8082')
SIZES = {'phone': (390, 844), 'narrow': (360, 740), 'tablet': (1024, 768), 'desktop': (1440, 900)}
fails = []; checks = 0


def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)

async def vis(pg, tid):
    for e in reversed(await pg.query_selector_all(f'[data-testid="{tid}"]')):
        if await e.is_visible(): return e
    return None

async def tap(pg, tid, wait=3000):
    waited = 0
    while waited <= wait:
        e = await vis(pg, tid)
        if e:
            await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(300); return True
        await pg.wait_for_timeout(120); waited += 120
    return False

async def text(pg, tid):
    e = await vis(pg, tid)
    return (await e.inner_text()).strip() if e else None

async def ideas(pg):
    """The spoken line of every idea on the card: "Name. Group · Equipment. Never tried. Open its Exercise page"."""
    return await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="fresh-ideas-list"] [role="button"]')].filter(e=>e.getBoundingClientRect().height>0).map(e=>e.getAttribute('aria-label')||'')""")

async def rows(pg):
    """The spoken line of every row of the exercise list: "Name. Group, Equipment"."""
    return await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="ex-pick-"]')].map(e=>e.getAttribute('aria-label')||'')""")

def only(lines, kinds):
    return len(lines) > 0 and all(any(kind in line for kind in kinds) for line in lines)

async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        for rep in range(reps):
            await pg.goto(BASE + '/?noAds=1', wait_until='networkidle'); await pg.wait_for_timeout(900)
            ok(await vis(pg, 'fresh-ideas') is not None, f'{size} no Fresh ideas card')
            ok(await text(pg, 'fresh-ideas-equipment-summary') == 'All equipment', f'{size} card starts on {await text(pg, "fresh-ideas-equipment-summary")!r}')
            # 1 two types at once on the Home card
            await tap(pg, 'fresh-ideas-equipment'); await tap(pg, 'fresh-ideas-equipment-1'); await tap(pg, 'fresh-ideas-equipment-2')
            e = await vis(pg, 'fresh-ideas-equipment-1')
            ok(e is not None and await e.get_attribute('aria-checked') == 'true', f'{size} Dumbbell not ticked on the card')
            ok(await vis(pg, 'fresh-ideas-equipment-options') is not None, f'{size} the card list closed after a tick')
            await tap(pg, 'fresh-ideas-equipment-done')
            ok(await text(pg, 'fresh-ideas-equipment-summary') == 'Dumbbell + 1 more', f'{size} card summary {await text(pg, "fresh-ideas-equipment-summary")!r}')
            got = await ideas(pg)
            ok(only(got, ['· Dumbbell.', '· Cable.']), f'{size} card ideas not only Dumbbell and Cable: {got}')
            ok(any('· Dumbbell.' in line for line in got) and any('· Cable.' in line for line in got), f'{size} card ideas miss one of the two types: {got}')
            ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{size} Home scrolls sideways')
            # 2 the exercise list opens with the same two ticked
            await tap(pg, 'not-trained-more'); await tap(pg, 'not-trained-chest'); await pg.wait_for_timeout(700)
            ok(await pg.evaluate('location.pathname') == '/pick-exercises', f'{size} Chest opened {await pg.evaluate("location.pathname")}')
            ok(await text(pg, 'filter-equipment-summary') == 'Dumbbell + 1 more', f'{size} list summary {await text(pg, "filter-equipment-summary")!r}')
            got = await rows(pg)
            ok(only(got, [', Dumbbell', ', Cable']), f'{size} list rows not only Dumbbell and Cable: {got[:5]}')
            await tap(pg, 'never-tried')
            never = await rows(pg)
            ok(only(never, [', Dumbbell', ', Cable']) and not any(line.startswith('Dumbbell Bench Press.') for line in never), f'{size} Never tried with two types: {never[:5]}')
            await tap(pg, 'never-tried')
            # 3 unticking one in the list is followed by the Home card
            await tap(pg, 'filter-equipment'); await tap(pg, 'filter-equipment-2'); await tap(pg, 'filter-equipment-done')
            ok(await text(pg, 'filter-equipment-summary') == 'Dumbbell', f'{size} list summary after untick {await text(pg, "filter-equipment-summary")!r}')
            ok(only(await rows(pg), [', Dumbbell']), f'{size} list rows not only Dumbbell')
            await tap(pg, 'main-home'); await pg.wait_for_timeout(700)
            ok(await text(pg, 'fresh-ideas-equipment-summary') == 'Dumbbell', f'{size} card did not follow the list: {await text(pg, "fresh-ideas-equipment-summary")!r}')
            ok(only(await ideas(pg), ['· Dumbbell.']), f'{size} card ideas not only Dumbbell: {await ideas(pg)}')
            # 4 All equipment on the card clears the list too
            await tap(pg, 'fresh-ideas-equipment'); await tap(pg, 'fresh-ideas-equipment-all')
            ok(await text(pg, 'fresh-ideas-equipment-summary') == 'All equipment' and await vis(pg, 'fresh-ideas-equipment-options') is None, f'{size} All equipment did not clear and close')
            await tap(pg, 'not-trained-chest'); await pg.wait_for_timeout(700)
            ok(await text(pg, 'filter-equipment-summary') == 'All equipment', f'{size} list kept {await text(pg, "filter-equipment-summary")!r} after All equipment')
            # 5 My gym: with the barbell turned off (kit 0), no barbell idea is left on the card
            await pg.goto(BASE + '/?noAds=1&noKit=0', wait_until='networkidle'); await pg.wait_for_timeout(900)
            got = await ideas(pg)
            ok(len(got) > 0 and not any('· Barbell.' in line for line in got), f'{size} My gym did not hide barbell ideas: {got}')
        ok(not errs, f'{size} page errors {errs[:3]}')
        await b.close()


async def main():
    size = sys.argv[1] if len(sys.argv) > 1 else 'phone'
    reps = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    await run(size, reps)
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'failed': len(fails), 'fails': fails}, indent=1))
    sys.exit(1 if fails else 0)

asyncio.run(main())
