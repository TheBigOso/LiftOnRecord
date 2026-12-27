"""Checks every one of the top 250 exercises in a real browser (GYM-240, GYM-242): the top 50 (src/data/top50.json) and
the next 200 (src/data/top250-next.json).

For each exercise it opens Pick exercises on the exercise's library group (Cardio and Stretching picks sit in their
library group until those groups get lists, GYM-123) and checks:
  - the row is there (pressing "Show more" as needed) and sits where its rank puts it: the top 50 first, then the next
    200 in list order, after the starred ones,
  - the row shows the list's name (the reviewed name where GYM-242 changed it) and its still picture is loaded,
  - "How to do it" opens the exercise page, which shows the same name and a loaded header picture,
  - a top 50 exercise has its 3D player; one of the next 200 shows its still picture and the "3D model downloads when
    you open it" note in a test build (no server address, so nothing to download from), and with --storage (a
    storage-mode build against scripts/storage-stand-in.py, see check-model-storage.py) it downloads and its 3D
    player finishes loading and draws,
  - no console errors and no page errors.

Build a TEST build and serve it first (from liftonrecord/), as for check-top50.py, then:
    GYM_BASE=http://localhost:8731 flock -o /tmp/gym-heavy.lock python3 scripts/check-top250.py phone          all 250
    GYM_BASE=http://localhost:8731 python3 scripts/check-top250.py phone 20                                     20 spread over the list
    GYM_BASE=http://localhost:8731 python3 scripts/check-top250.py phone air-bike push-up                        just these
    GYM_BASE=http://localhost:8722 python3 scripts/check-top250.py phone --storage                             storage-mode build
Prints the number of checks, every failure and a JSON summary line.
"""
import asyncio, io, json, os, sys
from PIL import Image, ImageChops
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8291')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIZES = {'phone': (390, 844), 'tablet': (1024, 768), 'desktop': (1440, 900)}
LIBRARY_GROUPS = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core']
ARGS = ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
IGNORED = ('THREE.Clock', 'GL Driver Message', 'GPU stall')

TOP50 = json.load(open(os.path.join(ROOT, 'src/data/top50.json')))
NEXT200 = json.load(open(os.path.join(ROOT, 'src/data/top250-next.json')))
ALL = TOP50 + NEXT200  # list order is the sort order in Pick exercises
SORTED = json.load(open(os.path.join(ROOT, 'src/data/exercise-groups.json')))
FIRST = {r['slug'] for r in TOP50}

STORAGE = False
checks = 0
fails = []


def drawn_share(png):
    im = Image.open(io.BytesIO(png)).convert('RGB')
    diff = ImageChops.difference(im, Image.new('RGB', im.size, (0x12, 0x12, 0x12))).convert('L').point(lambda v: 255 if v > 24 else 0)
    return sum(diff.histogram()[255:]) / (im.width * im.height)


def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg)
    return bool(cond)


def library_group(slug):
    return LIBRARY_GROUPS[SORTED[slug][0]]


IMG = 's => { const b = document.querySelector(s); const i = b && b.querySelector("img"); return !!i && i.complete && i.naturalWidth > 0; }'


async def wait_for(pg, js, arg=None, wait=8000):
    waited = 0
    while waited < wait:
        if await pg.evaluate(js, arg):
            return True
        await pg.wait_for_timeout(150)
        waited += 150
    return False


async def visible(pg, selector):
    for e in reversed(await pg.query_selector_all(selector)):
        if await e.is_visible():
            return e
    return None


async def check_one(pg, size, row, errs):
    slug, name = row['slug'], row['name']
    group = library_group(slug)
    before = len(fails)
    errs.clear()
    await pg.goto(BASE + f'/pick-exercises?selected={group}&step=exercises&noAds=1', wait_until='networkidle')
    root = '[data-testid="screen-4"]'
    await wait_for(pg, 'r => !!document.querySelector(r + \' [data-testid^="ex-pick-"]\')', root)
    ids_js = """r => [...document.querySelectorAll(r + ' [data-testid^="ex-pick-"]')].map(e => e.dataset.testid.slice(8))"""
    ids = await pg.evaluate(ids_js, root)
    for _ in range(40):
        if slug in ids:
            break
        more = await visible(pg, f'{root} [data-testid="show-more"]')
        if not more:
            break
        await more.scroll_into_view_if_needed()
        await more.click()
        await pg.wait_for_timeout(250)
        ids = await pg.evaluate(ids_js, root)
    if not ok(slug in ids, f'{size} {slug}: no row in the {group} list'):
        return {'slug': slug, 'ok': False, 'notes': fails[before:]}
    starred = await pg.evaluate("""r => [...document.querySelectorAll(r + ' [data-testid^="ex-star-"]')].filter(e => (e.getAttribute('aria-label') || '').startsWith('Remove')).map(e => e.dataset.testid.slice(8))""", root)
    if slug not in starred:
        plain = [i for i in ids if i not in starred]
        ahead = [r['slug'] for r in ALL[:ALL.index(row)] if library_group(r['slug']) == group and r['slug'] not in starred]
        ok(plain.index(slug) == len(ahead), f'{size} {slug}: row {plain.index(slug) + 1} in {group} after the starred ones, expected {len(ahead) + 1}')
    label = await pg.evaluate('s => { const e = document.querySelector(s); return e && e.getAttribute("aria-label"); }', f'{root} [data-testid="ex-pick-{slug}"]')
    ok(label and label.startswith(name + '.'), f'{size} {slug}: row says {label!r}, expected the name {name!r}')
    shown = await pg.evaluate('s => { const e = document.querySelector(s); return e && e.innerText; }', f'{root} [data-testid="ex-row-{slug}"]')
    ok(shown and name in shown, f'{size} {slug}: row text {shown!r} does not show {name!r}')
    pic = f'{root} [data-testid="ex-picture-{slug}"]'
    row_el = await pg.query_selector(f'{root} [data-testid="ex-row-{slug}"]')
    if row_el:
        await row_el.scroll_into_view_if_needed()
    await wait_for(pg, IMG, pic)
    ok(await pg.evaluate(IMG, pic), f'{size} {slug}: list row picture not loaded')
    how = await visible(pg, f'{root} [data-testid="ex-details-{slug}"]')
    if not ok(how, f'{size} {slug}: no Details button'):
        return {'slug': slug, 'ok': False, 'notes': fails[before:]}
    await how.scroll_into_view_if_needed()
    # The Workout page, looking at this exercise (GYM-389: Details opens over the list instead).
    await pg.goto(BASE + f'/workout?opened={slug}&noAds=1', wait_until='networkidle')
    ok(await wait_for(pg, '() => location.pathname === "/workout"', None, 5000), f'{size} {slug}: the exercise page did not open')
    page = '[data-testid="screen-5"]'
    head = f'{page} [data-testid="exercise-picture"]'
    await wait_for(pg, IMG, head)
    ok(await pg.evaluate(IMG, head), f'{size} {slug}: exercise page header picture not loaded')
    title = await pg.evaluate('s => { const e = document.querySelector(s); return e && e.innerText.trim(); }', f'{page} [data-testid="exercise-name"]')
    ok(title == name, f'{size} {slug}: page shows {title!r}, expected {name!r}')
    if slug in FIRST and not STORAGE:
        ok(await wait_for(pg, 's => !!document.querySelector(s)', f'{page} [data-testid="model-player"], {page} [data-testid="model-loading"]'),
           f'{size} {slug}: no 3D player on a top 50 exercise')
    elif STORAGE:
        player = f'{page} [data-testid="model-player"]'
        done = await wait_for(pg, 's => { const e = document.querySelector(s); return !!e && ["paused", "playing", "error", "offline"].includes(e.dataset.state); }', player, 60000)
        state = await pg.evaluate('s => { const e = document.querySelector(s); return e && e.dataset.state; }', player)
        if ok(done and state in ('paused', 'playing'), f'{size} {slug}: downloaded player state {state!r}'):
            canvas = await visible(pg, f'{player} canvas')
            if ok(canvas, f'{size} {slug}: no 3D canvas'):
                await canvas.scroll_into_view_if_needed()
                await pg.wait_for_timeout(500)
                ok(drawn_share(await canvas.screenshot()) > 0.01, f'{size} {slug}: the 3D canvas is blank')
    else:
        box = f'{page} [data-testid="model-picture-only"]'
        ok(await wait_for(pg, 's => !!document.querySelector(s)', box), f'{size} {slug}: no "3D model downloads" box')
        text = await pg.evaluate('s => { const e = document.querySelector(s); return e && e.innerText; }', box)
        ok(text and '3D model downloads when you open it' in text, f'{size} {slug}: download box says {text!r}')
        still = f'{page} [data-testid="model-picture-only-picture"]'
        await wait_for(pg, IMG, still)
        ok(await pg.evaluate(IMG, still), f'{size} {slug}: download box picture not loaded')
        ok(not await pg.query_selector(f'{page} [data-testid="model-stand-in"]'), f'{size} {slug}: still shows the stand-in box')
    real = [e for e in errs if not any(word in e for word in IGNORED)]
    ok(not real, f'{size} {slug}: console errors {real[:3]}')
    return {'slug': slug, 'ok': len(fails) == before, 'notes': fails[before:]}


async def run(size, rows):
    w, h = SIZES[size]
    results = []
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=ARGS)
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
        for row in rows:
            results.append(await check_one(pg, size, row, errs))
        await b.close()
    return results


def main():
    global STORAGE
    args = sys.argv[1:]
    if '--storage' in args:
        STORAGE = True
        args.remove('--storage')
    size = args[0] if args else 'phone'
    rest = args[1:]
    rows = ALL
    if len(rest) == 1 and rest[0].isdigit():
        n = int(rest[0])
        rows = rows[::max(1, len(rows) // n)][:n]
    elif rest:
        rows = [r for r in rows if r['slug'] in rest]
        missing = set(rest) - {r['slug'] for r in rows}
        if missing:
            sys.exit(f'not in the top 250: {sorted(missing)}')
    results = asyncio.run(run(size, rows))
    for r in results:
        if not r['ok']:
            print('FAIL ' + r['slug'], r['notes'][:3])
    print(json.dumps({'size': size, 'exercises': len(results), 'passed': sum(r['ok'] for r in results), 'checks': checks, 'failed': len(fails), 'fails': fails[:40]}))
    sys.exit(1 if fails else 0)


main()
