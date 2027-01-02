"""Checks the Equipment filter of Pick exercises (GYM-442) in a real browser.

  1 The list offers All equipment and the 23 kinds, on the screen from side to side, each at least 44 px high.
  2 Every kind lists exercises; choosing it closes the list and shows its name. No row says Other for a kind that is known.
  3 An exercise that uses two things is under both (Barbell Front Squat With Chains).

    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --output-dir /tmp/loop && echo '{}' > /tmp/loop/package.json
    node node_modules/expo/bin/cli serve /tmp/loop --port 8102
    GYM_BASE=http://localhost:8102 python3 scripts/check-equipment-filter.py phone 1 [screenshots folder]
"""
import asyncio, os, sys
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8102')
SIZES = {'phone': (390, 844), 'narrow': (320, 640), 'tablet': (1024, 768), 'desktop': (1440, 900)}
KINDS = ['Barbell', 'Dumbbell', 'Kettlebell', 'Weight plate', 'Cable', 'Machine', 'Smith machine', 'Bodyweight', 'Resistance band', 'Chains',
         'EZ bar', 'Trap bar', 'Landmine', 'Pull-up bar', 'Parallel bars', 'Rings and straps', 'Medicine ball', 'Exercise ball',
         'Jump rope', 'Battle ropes', 'Sandbag', 'Sled', 'Foam roller']
SHOTS = sys.argv[3] if len(sys.argv) > 3 else None
ROWS = '[data-testid="screen-4"] [data-testid^="ex-pick-"]'
fails = []; checks = 0
def T(t): return f'[data-testid="screen-4"] [data-testid="{t}"]'
def ok(c, m):
    global checks; checks += 1
    if not c: fails.append(m)
async def shot(pg, n, size):
    if SHOTS: os.makedirs(SHOTS, exist_ok=True); await pg.wait_for_timeout(300); await pg.screenshot(path=f'{SHOTS}/{n}-{size}.png')
async def choose(pg, name):
    await pg.click(T('filter-equipment')); await pg.locator(T('filter-equipment-options')).get_by_role('button', name=name, exact=True).click(); await pg.wait_for_timeout(200)

async def one(pg, size):
    await pg.goto(BASE + '/pick-exercises?pickFirst=on&noAds=1&step=exercises', wait_until='networkidle'); await pg.wait_for_timeout(400)
    await pg.click(T('filters-toggle')); await pg.click(T('filter-equipment')); await pg.wait_for_timeout(200)
    options = pg.locator(T('filter-equipment-options') + ' [role="button"]')
    ok(await options.all_inner_texts() == ['All equipment', *KINDS], f'{size} the list says {await options.all_inner_texts()}')
    for i in range(await options.count()):
        b = await options.nth(i).bounding_box()
        ok(b['height'] >= 44 and b['x'] >= 0 and b['x'] + b['width'] <= SIZES[size][0], f'{size} option {i} is off or small: {b}')
    ok(await pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), f'{size} sideways scroll')
    await shot(pg, 'equipment-open', size)
    await options.last.scroll_into_view_if_needed(); await shot(pg, 'equipment-open-end', size)
    await pg.click(T('filter-equipment'))
    for kind in KINDS:
        await choose(pg, kind)
        ok(kind in await pg.inner_text(T('filter-equipment')) and not await pg.locator(T('filter-equipment-options')).count(), f'{size} {kind} is not shown as chosen')
        labels = [(await row.get_attribute('aria-label') or '').rsplit(', number ', 1)[0] for row in await pg.locator(ROWS).all()]
        ok(labels and not any((label or '').endswith(', Other') for label in labels), f'{size} {kind} lists {len(labels)}: {labels[:3]}')
        if kind == 'Kettlebell':  # A few lifts with another main kind also use one, such as hanging kettlebells on a barbell.
            ok(sum(label.endswith(', Kettlebell') for label in labels) >= len(labels) * 0.8, f'{size} Kettlebell lists {labels[:5]}'); await shot(pg, 'kettlebell', size)
    await pg.fill(T('find-exercise'), 'front squat with chains')
    for kind, there in (('Barbell', True), ('Chains', True), ('Kettlebell', False)):
        await choose(pg, kind)
        text = ' '.join(await pg.locator(ROWS).all_inner_texts())
        ok(('Front Squat With Chains' in text) == there, f'{size} {kind}: {text[:120]}')
        if kind == 'Chains': await shot(pg, 'chains', size)

async def main():
    size = sys.argv[1] if len(sys.argv) > 1 else 'phone'; runs = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        for _ in range(runs):
            w, h = SIZES[size]; pg = await b.new_page(viewport={'width': w, 'height': h})
            await one(pg, size); await pg.close()
        await b.close()
    print(size, runs, 'runs', checks, 'checks', len(fails), 'failures'); [print(' -', f) for f in fails[:20]]
    sys.exit(bool(fails))
asyncio.run(main())
