"""The gear on Pick exercises (GYM-493), the list size in it (GYM-494) and the muscle groups picking starts with (GYM-495).

  python3 scripts/check-list-gear.py phone|narrow|tablet|desktop [folder for pictures]

Needs a test build served at GYM_BASE (default http://localhost:8102). Runs its parts side by side.
  gear   The gear is at the left and Filters at the right; each opens only its own part; closing the gear keeps the
         search, filters, picks and place; Escape closes it; the link to Workout settings and back.
  size   All five sizes from the gear and from Workout settings, the same in both, kept after a reload; the exercise at
         the top of the list stays there.
  start  All, None, one and several groups: the Muscle group page, Pick exercises, a reload, hand changes, Finish and
         Undo, Stop; nothing already chosen changes; the star does not matter.
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
from last_exercise import to_last_exercise

BASE = os.environ.get('GYM_BASE', 'http://localhost:8102')
SIZES = {'phone': (390, 844), 'narrow': (320, 640), 'tablet': (820, 1180), 'desktop': (1440, 900)}
size = sys.argv[1] if len(sys.argv) > 1 else 'phone'
shots = sys.argv[2] if len(sys.argv) > 2 else ''
fails, checks = [], 0

def ok(good, what):
    global checks
    checks += 1
    if not good: fails.append(f'{size} {what}')

P = '[data-testid="screen-4"]:visible '
L = lambda t: f'{P}[data-testid="{t}"]'
G = lambda t: f'[data-testid="list-settings"] [data-testid="{t}"]'
M = lambda t: f'[data-testid="screen-14"]:visible [data-testid="{t}"]'
V = lambda t: f'[data-testid="{t}"]:visible'
ROWS = P + '[data-testid^="ex-pick-"]'
CHANGE = V('change-muscles')
LIST = '/pick-exercises?step=exercises&noAds=1&'

async def shot(pg, name):
    if shots: os.makedirs(shots, exist_ok=True); await pg.wait_for_timeout(500); await pg.screenshot(path=f'{shots}/{name}-{size}.png')
async def go(pg, path): await pg.goto(BASE + path, wait_until='networkidle'); await pg.wait_for_timeout(300)
async def tap(pg, sel): await pg.click(sel); await pg.wait_for_timeout(250)
async def gear(pg): await tap(pg, L('list-gear')); await pg.wait_for_selector('[data-testid="list-settings"]'); await pg.wait_for_timeout(300)
async def close(pg): await tap(pg, V('list-settings-close')); await pg.wait_for_selector('[data-testid="list-settings"]', state='detached'); await pg.wait_for_timeout(200)
async def ticked(pg, sel): return await pg.get_attribute(sel, 'aria-checked') == 'true'
async def day(pg): return (await pg.get_attribute(CHANGE, 'aria-label')).split('Today: ')[1]
# The first exercise in sight and how far it is from the top of the page, and how far down the page is.
TOP = """() => { const s = [...document.querySelectorAll('[data-testid="screen-4"]')].find(e => e.getClientRects().length);
  const box = [...s.querySelectorAll('div')].find(e => e.scrollHeight > e.clientHeight + 100 && getComputedStyle(e).overflowY !== 'visible');
  const edge = box.getBoundingClientRect().top;
  const row = [...s.querySelectorAll('[data-testid^="ex-row-"]')].find(e => e.getBoundingClientRect().bottom > edge + 1);
  return { id: row.dataset.testid.slice(7), at: Math.round(row.getBoundingClientRect().top - edge), down: Math.round(box.scrollTop), box: 0 } }"""
async def top(pg): return await pg.evaluate(TOP)
async def scroll(pg, y):
    await pg.evaluate("""y => { const s = [...document.querySelectorAll('[data-testid="screen-4"]')].find(e => e.getClientRects().length);
      [...s.querySelectorAll('div')].find(e => e.scrollHeight > e.clientHeight + 100 && getComputedStyle(e).overflowY !== 'visible').scrollTop = y }""", y)
    await pg.wait_for_timeout(400)
async def groups_on(pg): return await pg.evaluate("""() => [...document.querySelectorAll('[data-testid="screen-14"] [data-testid^="group-"][aria-checked="true"]')].map(e => e.dataset.testid.slice(6))""")
async def listed(pg): return set(await pg.evaluate("""() => [...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="ex-pick-"]')].map(e => e.getAttribute('aria-label').split('. ').pop().split(',')[0])"""))

async def part_gear(pg):
    await go(pg, LIST)
    g, f, b = [await pg.locator(L(t)).bounding_box() for t in ('list-gear', 'filters-toggle', 'find-box')]
    word = await pg.locator(L('filters-toggle')).get_by_text('Filters', exact=True).bounding_box()
    ok(g['x'] <= b['x'] + 8 and g['width'] >= 44 and g['height'] >= 44, f'the gear is not at the left or is small {g}')
    ok(abs(word['x'] + word['width'] - (b['x'] + b['width'])) < 60 and g['x'] + g['width'] <= f['x'] + 1 and abs(g['y'] - f['y']) < 2, f'Filters is not at the right of the same line {word}')
    await shot(pg, 'line')
    await pg.fill(L('find-exercise'), 'press'); await pg.wait_for_timeout(300)
    await tap(pg, L('filters-toggle')); ok(await pg.locator('[data-testid="list-settings"]').count() == 0 and await pg.locator(L('filters-area')).count() == 1, 'Filters does not open only the filters')
    await tap(pg, L('starred-only')); ok('1 on' in await pg.inner_text(L('filters-toggle')), 'the number of filters is gone'); await shot(pg, 'filters-on'); await tap(pg, L('starred-only'))
    await tap(pg, L('filters-toggle'))
    await pg.locator(ROWS).nth(1).click(); await scroll(pg, 50)
    state = lambda: pg.evaluate("""() => JSON.stringify([...document.querySelectorAll('[data-testid="screen-4"] [data-testid^="ex-pick-"]')].map(e => [e.dataset.testid, e.getAttribute('aria-checked')]))""")
    before = [await state(), await top(pg), await pg.input_value(L('find-exercise'))]
    await gear(pg)
    ok(await pg.locator(L('filters-area')).count() == 0 and await pg.locator('[data-testid="list-settings"]').count() == 1, 'the gear does not open only the settings')
    ok(await pg.evaluate("document.activeElement?.dataset?.testid !== 'find-exercise'"), 'the keyboard stays open')
    await close(pg); after = [await state(), await top(pg), await pg.input_value(L('find-exercise'))]; ok(after == before, f'closing the gear changed the page: {before[1:]} {after[1:]} {after[0] == before[0]}')
    await gear(pg); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
    ok(await pg.locator('[data-testid="list-settings"]').count() == 0 and await top(pg) == before[1], 'Escape does not close the gear back to the same place')
    await scroll(pg, 0); await gear(pg); await shot(pg, 'gear')
    ok(await pg.evaluate("""() => { const s = document.querySelector('[data-testid="list-settings"]').getBoundingClientRect();
      return [...document.querySelectorAll('[data-testid="list-settings"] [role="radio"],[data-testid="list-settings"] [role="checkbox"]')].every(e => { const b = e.getBoundingClientRect(); return b.height >= 44 && b.left >= s.left && b.right <= s.right && [...e.children].every(t => t.scrollWidth <= t.clientWidth + 1) }) }"""), 'a button in the gear is small, cut off or runs off the sheet')
    await tap(pg, G('list-settings-more')); await pg.wait_for_selector(V('screen-11'))
    ok(await pg.locator('[data-testid="list-settings"]').count() == 0, 'the gear stays over Workout settings')
    await tap(pg, V('settings-save')); await pg.wait_for_selector(L('exercise-list')); await pg.wait_for_timeout(400)
    ok([await state(), await pg.input_value(L('find-exercise'))] == [before[0], before[2]], 'Workout settings and back changed the list')

async def part_size(pg):
    sizes = ['thin', 'medium', 'tiles', 'large', 'small']
    await go(pg, LIST + 'save=on'); await scroll(pg, 1500); start = await top(pg)
    for key in sizes:
        before = await top(pg)
        await pg.locator(L('list-gear')).evaluate('e => e.click()'); await pg.wait_for_timeout(400)
        await tap(pg, G(f'list-size-{key}')); ok(await ticked(pg, G(f'list-size-{key}')), f'{key} is not chosen in the gear')
        await close(pg); now = await top(pg)
        same_line = now['id'] == before['id'] or await pg.locator(P + f'[data-testid="ex-row-{before["id"]}"]').evaluate("(e, id) => Math.abs(e.getBoundingClientRect().top - document.querySelector(`[data-testid=\"screen-4\"] [data-testid=\"ex-row-${id}\"]`).getBoundingClientRect().top) < 2", now['id'])
        ok(same_line and now['at'] <= 0, f'{key} moved the list from {before} to {now}')
        if key == 'tiles': await shot(pg, 'tiles')
    # A few changes in a row without closing, then the other place says the same.
    await pg.locator(L('list-gear')).evaluate('e => e.click()'); await pg.wait_for_timeout(400)
    for key in ('tiles', 'thin', 'large'): await tap(pg, G(f'list-size-{key}'))
    before = await top(pg)
    await tap(pg, G('list-settings-more')); await pg.wait_for_selector(V('screen-11'))
    W = lambda t: f'[data-testid="screen-11"]:visible [data-testid="{t}"]'
    ok(await ticked(pg, W('list-size-large')), 'Workout settings does not show the size from the gear')
    for key in sizes: await tap(pg, W(f'list-size-{key}')); ok(await ticked(pg, W(f'list-size-{key}')), f'{key} is not chosen in Workout settings')
    await pg.locator(W('list-size-section')).scroll_into_view_if_needed(); await shot(pg, 'workout-settings')
    await tap(pg, W('settings-save')); await pg.wait_for_selector(L('exercise-list')); await pg.wait_for_timeout(600)
    now = await top(pg); ok(now['id'] == before['id'], f'after Workout settings the list is at {now}, not {before}')
    await scroll(pg, 0); await gear(pg); ok(await ticked(pg, G('list-size-small')), 'the gear does not show the size from Workout settings')
    await tap(pg, G('list-size-tiles')); await close(pg); ok((await top(pg))['down'] == 0, 'at the top, another size scrolls the list')
    await pg.wait_for_timeout(1200); await go(pg, LIST + 'save=on'); await gear(pg); ok(await ticked(pg, G('list-size-tiles')), 'the size is not kept after a reload')

async def part_start(pg):
    async def choose(*names):
        await gear(pg)
        for name in names: await tap(pg, G(f'start-{name}'))
    async def page(): await go_muscles(pg); return [await ticked(pg, M('all-groups')), await groups_on(pg)]
    async def go_muscles(pg): await tap(pg, CHANGE); await pg.wait_for_selector(M('muscle-groups')); await pg.wait_for_timeout(300)
    async def nxt(): await tap(pg, M('next-pick')); await pg.wait_for_selector(L('exercise-list')); await pg.wait_for_timeout(300)
    await go(pg, '/muscle-group?save=on&noAds=1'); ok([await ticked(pg, M('all-groups')), await groups_on(pg)] == [True, []], 'All is not the first default')
    await nxt(); await gear(pg); ok(await ticked(pg, G('start-all')) and not await ticked(pg, G('start-none')), 'the gear does not say All'); await close(pg)
    # None
    await choose('none'); ok(await ticked(pg, G('start-none')) and not await ticked(pg, G('start-all')), 'None is not chosen'); await close(pg)
    ok(len(await listed(pg)) > 3, 'with None the list is not every exercise')
    got = await page(); ok(got == [False, []], f'None: the Muscle group page shows {got}'); await shot(pg, 'none')
    await tap(pg, M('group-Legs')); await tap(pg, M('group-Legs')); ok(not await ticked(pg, M('all-groups')), 'with None, the last group off turns All on')
    await pg.wait_for_timeout(1200); await go(pg, '/muscle-group?save=on&noAds=1'); ok([await ticked(pg, M('all-groups')), await groups_on(pg)] == [False, []], 'None is not kept')
    await tap(pg, M('all-groups')); await nxt(); got = await page(); ok(got == [True, []], f'All by hand was lost {got}')
    await tap(pg, M('all-groups')); await nxt()
    # One and several, also an extra category
    await choose('Back'); await close(pg); ok(await day(pg) == 'Back' and await listed(pg) == {'Back'}, f'Back: day {await day(pg)}, lists {await listed(pg)}')
    await choose('Chest', 'Yoga'); await shot(pg, 'gear-groups'); await close(pg); ok(await day(pg) == 'Chest, Back and Yoga', f'several: {await day(pg)}')
    got = await page(); ok(got == [False, ['Chest', 'Back', 'Yoga']] or sorted(got[1]) == ['Back', 'Chest', 'Yoga'], f'several: {got}'); await shot(pg, 'several')
    await tap(pg, M('star-All')); await tap(pg, M('star-Legs')); ok(sorted(await groups_on(pg)) == ['Back', 'Chest', 'Yoga'], 'a star changed what is selected'); await tap(pg, M('star-All'))
    await pg.wait_for_timeout(1200); await go(pg, '/muscle-group?save=on&noAds=1'); ok(sorted(await groups_on(pg)) == ['Back', 'Chest', 'Yoga'], f'several are not kept {await groups_on(pg)}')
    # By hand, for this time only; the gear leaves it alone.
    for name in ('Chest', 'Back', 'Yoga', 'Legs'): await tap(pg, M(f'group-{name}'))
    await nxt(); ok(await day(pg) == 'Legs', f'by hand: {await day(pg)}')
    await choose('Yoga'); await close(pg); ok(await day(pg) == 'Legs', 'the gear changed groups chosen by hand')
    await pg.locator(ROWS).nth(0).click(); await pg.locator(ROWS).nth(1).click()
    await choose('Back'); ok(await ticked(pg, G('start-Chest')) and not await ticked(pg, G('start-Back')), 'the default is not Chest alone'); await close(pg)
    ok(await day(pg) == 'Legs' and await pg.locator(ROWS + '[aria-checked="true"]').count() == 2, 'the gear changed the picks')
    # Finish starts the next one with the default; Undo brings the workout's own groups back.
    await tap(pg, V('lets-go')); await pg.wait_for_timeout(900)
    await to_last_exercise(pg); await pg.locator('[data-testid="screen-5"] [data-testid*="finish"]:visible').first.click(); await pg.wait_for_timeout(900)
    await tap(pg, 'text="Back to the workout"'); await pg.wait_for_timeout(600); await tap(pg, V('main-muscle'))
    ok(await groups_on(pg) == ['Legs'], f'the workout opened again has {await groups_on(pg)}')
    await tap(pg, V('resume-bar-resume')); await pg.wait_for_timeout(600)
    await to_last_exercise(pg); await pg.locator('[data-testid="screen-5"] [data-testid*="finish"]:visible').first.click(); await pg.wait_for_timeout(900)
    await tap(pg, V('main-muscle')); await pg.wait_for_timeout(500)
    got = [await ticked(pg, M('all-groups')), await groups_on(pg)]; ok(got == [False, ['Chest']], f'after Finish: {got}')
    await nxt(); ok(await day(pg) == 'Chest' and await listed(pg) == {'Chest'}, f'after Finish the list has {await listed(pg)}')
    # During a workout the gear changes nothing of it; stopping it for new picks keeps what was just chosen.
    await pg.locator(ROWS).nth(0).click(); await tap(pg, V('lets-go')); await pg.wait_for_timeout(900)
    await tap(pg, V('main-muscle')); await tap(pg, M('group-Chest')); await tap(pg, M('group-Arms')); await tap(pg, M('next-pick')); await tap(pg, M('ask-stop')); await pg.wait_for_selector(L('exercise-list')); await pg.wait_for_timeout(300)
    ok(await day(pg) == 'Arms', f'stopping for new picks lost the groups just chosen: {await day(pg)}')
    await pg.locator(ROWS).nth(0).click(); await tap(pg, V('lets-go')); await pg.wait_for_timeout(1200)
    await go(pg, LIST + 'save=on'); ok(await day(pg) in ('none picked', 'Arms'), f'the default joined a workout in progress after a reload: {await day(pg)}')

async def main():
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        async def run(name, part):
            pg = await (await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if shots else 1)).new_page(); pg.set_default_timeout(8000)
            errors = []; pg.on('pageerror', lambda e: errors.append(str(e)[:200]))
            try: await part(pg)
            except Exception as e: fails.append(f'{size} {name} stopped: {str(e)[:400]}'); await shot(pg, f'stopped-{name}')
            ok(not errors, f'{name} page errors {errors[:3]}')
        parts = {'gear': part_gear, 'size': part_size, 'start': part_start}
        only = os.environ.get('PART')
        await asyncio.gather(*(run(n, f) for n, f in parts.items() if only in (None, n)))
        await b.close()
    print(json.dumps({'size': size, 'checks': checks, 'fails': fails}, indent=1))
asyncio.run(main())
sys.exit(1 if fails else 0)
