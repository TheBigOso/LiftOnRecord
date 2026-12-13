"""Checks the Equipment filter that Fresh ideas on Home and the exercise list on Pick exercises share (GYM-908),
in a real browser. Single pick, as on main: All equipment, or one of Barbell to Bodyweight. (Batch 3 first joined
it with the several-pick filter of #910; Ryan took #910 out on 2026-12-12, so this checks the single pick again.)

Build a TEST build and serve it first (from gymbro/):
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web && node node_modules/expo/bin/cli serve --port 8082
Then, once per size, with how many times to repeat (10 for the check task, GYM-100):
    GYM_BASE=http://localhost:8082 python3 scripts/check-shared-equipment.py phone 10
Checks: the card starts on All equipment with the six original choices (no Other on the list, no My gym);
picking Dumbbell on the Home card closes the list and gives only Dumbbell ideas; the exercise list opens on
Dumbbell and lists only Dumbbell exercises, also with Never tried on; picking Cable in the list is followed by
the Home card; All equipment on Home clears the list's filter.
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

async def chosen(pg, tid):
    """What the drop-down shows, from its spoken line "Equipment: Dumbbell"."""
    e = await vis(pg, tid)
    label = (await e.get_attribute('aria-label')) if e else None
    return label.split(': ', 1)[1] if label and ': ' in label else label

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
            ok(await chosen(pg, 'fresh-ideas-equipment') == 'All equipment', f'{size} card starts on {await chosen(pg, "fresh-ideas-equipment")!r}')
            # 1 the original choices: All equipment, Barbell, Dumbbell, Cable, Machine, Bodyweight; single pick
            await tap(pg, 'fresh-ideas-equipment')
            labels = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="fresh-ideas-equipment-options"] [role="button"]')].filter(e=>e.getBoundingClientRect().height>0).map(e=>e.getAttribute('aria-label'))""")
            ok(labels == ['All equipment', 'Barbell', 'Dumbbell', 'Cable', 'Machine', 'Bodyweight'], f'{size} card choices {labels}')
            ok(await vis(pg, 'fresh-ideas-equipment-done') is None, f'{size} a Done button (several-pick) is on the card')
            await tap(pg, 'fresh-ideas-equipment-1')
            ok(await vis(pg, 'fresh-ideas-equipment-options') is None, f'{size} the card list stayed open after a pick')
            ok(await chosen(pg, 'fresh-ideas-equipment') == 'Dumbbell', f'{size} card shows {await chosen(pg, "fresh-ideas-equipment")!r}')
            got = await ideas(pg)
            ok(only(got, ['· Dumbbell.']), f'{size} card ideas not only Dumbbell: {got}')
            ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{size} Home scrolls sideways')
            # 2 the exercise list opens on the same choice
            await tap(pg, 'not-trained-more'); await tap(pg, 'not-trained-chest'); await pg.wait_for_timeout(700)
            ok(await pg.evaluate('location.pathname') == '/pick-exercises', f'{size} Chest opened {await pg.evaluate("location.pathname")}')
            ok(await chosen(pg, 'filter-equipment') == 'Dumbbell', f'{size} list shows {await chosen(pg, "filter-equipment")!r}')
            got = await rows(pg)
            ok(only(got, [', Dumbbell']), f'{size} list rows not only Dumbbell: {got[:5]}')
            await tap(pg, 'never-tried')
            never = await rows(pg)
            ok(only(never, [', Dumbbell']) and not any(line.startswith('Dumbbell Bench Press.') for line in never), f'{size} Never tried with Dumbbell: {never[:5]}')
            await tap(pg, 'never-tried')
            # 3 picking Cable in the list is followed by the Home card
            await tap(pg, 'filter-equipment'); await tap(pg, 'filter-equipment-2')
            ok(await chosen(pg, 'filter-equipment') == 'Cable', f'{size} list shows {await chosen(pg, "filter-equipment")!r} after Cable')
            ok(only(await rows(pg), [', Cable']), f'{size} list rows not only Cable')
            await tap(pg, 'main-home'); await pg.wait_for_timeout(700)
            ok(await chosen(pg, 'fresh-ideas-equipment') == 'Cable', f'{size} card did not follow the list: {await chosen(pg, "fresh-ideas-equipment")!r}')
            ok(only(await ideas(pg), ['· Cable.']), f'{size} card ideas not only Cable: {await ideas(pg)}')
            # 4 All equipment on the card clears the list too
            await tap(pg, 'fresh-ideas-equipment'); await tap(pg, 'fresh-ideas-equipment-all')
            ok(await chosen(pg, 'fresh-ideas-equipment') == 'All equipment' and await vis(pg, 'fresh-ideas-equipment-options') is None, f'{size} All equipment did not clear and close')
            await tap(pg, 'not-trained-chest'); await pg.wait_for_timeout(700)
            ok(await chosen(pg, 'filter-equipment') == 'All equipment', f'{size} list kept {await chosen(pg, "filter-equipment")!r} after All equipment')
        ok(not errs, f'{size} page errors {errs[:3]}')
        await b.close()


async def main():
    size = sys.argv[1] if len(sys.argv) > 1 else 'phone'
    reps = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    await run(size, reps)
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'failed': len(fails), 'fails': fails}, indent=1))
    sys.exit(1 if fails else 0)

asyncio.run(main())
