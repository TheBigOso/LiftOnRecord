"""Checks that a build without bundled models downloads them from Supabase Storage (GYM-241), in a real browser,
against a local stand-in for Storage (scripts/storage-stand-in.py).

What it checks, at one screen size:
  1. The bundle has no .glb files (the models are not carried by the app).
  2. Opening an exercise asks the storage address for exactly the manifest path, shows the download progress, and
     the player then draws and plays the model.
  3. With the storage address cut off (as in airplane mode), the same exercise opens again from the saved copy, with
     no request.
  4. An exercise not saved yet, opened offline, shows "Not saved for offline yet" with Try again; back online, Try
     again plays it.
  5. A damaged download (one byte changed) is caught by the sha256 check and fetched once more.
  6. Save for offline on the Workout screen saves today's picked exercises; then they open offline.
  7. Profile shows the Downloaded exercises line with the count and size; Clear empties it, and the next open
     downloads again.
  8. No console errors (other than the expected failed requests while offline).

Build and serve (from liftonrecord/; the servers are started outside flock). `expo serve` serves liftonrecord/dist, so the
storage-mode build goes there (a later test build replaces it):
    flock -o /tmp/gym-heavy.lock env -u EXPO_PUBLIC_USE_SERVER EXPO_PUBLIC_TEST_BUILD=1 EXPO_PUBLIC_MODEL_SOURCE=storage \
        EXPO_PUBLIC_SUPABASE_URL=http://localhost:8721 npx expo export -p web --clear --output-dir dist
    nohup python3 scripts/storage-stand-in.py --port 8721 --chunk-ms 15 > /tmp/storage-8721.log 2>&1 &
    nohup node node_modules/expo/bin/cli serve --port 8722 > /tmp/serve-8722.log 2>&1 &
Then:
    GYM_BASE=http://localhost:8722 GYM_STORAGE=http://localhost:8721 flock -o /tmp/gym-heavy.lock python3 scripts/check-model-storage.py phone [--dist dist]
GYM_SHOTS=<folder> also saves the downloading, offline, Save for offline and Profile screenshots.
Prints JSON with the number of checks and every failure.
"""
import asyncio, io, json, os, sys, urllib.request
from playwright.async_api import async_playwright
from PIL import Image

BASE = os.environ.get('GYM_BASE', 'http://localhost:8722')
STORAGE = os.environ.get('GYM_STORAGE', 'http://localhost:8721')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIZES = {'phone': (390, 844), 'tablet': (1024, 768), 'desktop': (1440, 900)}
ARGS = ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
IGNORED = ('THREE.Clock', 'GL Driver Message', 'GPU stall', 'ERR_INTERNET_DISCONNECTED', 'Failed to load resource', 'Failed to fetch')
MANIFEST = json.load(open(os.path.join(ROOT, 'src/data/model-manifest.json')))
PATHS = {m['slug']: m['path'] for m in MANIFEST['models']}
TOP = {r['slug']: r for r in json.load(open(os.path.join(ROOT, 'src/data/top50.json')))}
PLAYER = '[data-testid="screen-5"] [data-testid="model-player"]'

checks = 0
fails = []


def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg)
    return bool(cond)


def stand_in(path):
    with urllib.request.urlopen(STORAGE + path, timeout=10) as r:
        return json.loads(r.read())


def drawn_share(png):
    img = Image.open(io.BytesIO(png)).convert('RGB')
    px = list(img.get_flattened_data()) if hasattr(img, 'get_flattened_data') else list(img.getdata())
    return sum(1 for p in px if max(abs(p[0] - 0x12), abs(p[1] - 0x12), abs(p[2] - 0x12)) > 12) / len(px)


async def state(pg):
    return await pg.evaluate('s => { const e = document.querySelector(s); return e ? e.dataset.state : null; }', PLAYER)


async def wait_state(pg, wanted, ms=30000):
    waited = 0
    while waited < ms:
        s = await state(pg)
        if s in wanted:
            return s
        await pg.wait_for_timeout(100)
        waited += 100
    return await state(pg)


async def open_exercise(pg, slug):
    """Opens the exercise page the way a person does: its group on Pick exercises, then How to do it."""
    group = TOP[slug]['group']
    await pg.goto(BASE + f'/pick-exercises?selected={group}&step=exercises&noAds=1', wait_until='networkidle')
    await pg.wait_for_timeout(500)
    how = await pg.query_selector(f'[data-testid="screen-4"] [data-testid="ex-how-{slug}"]')
    if not ok(how, f'no How to do it for {slug}'):
        return False
    await how.scroll_into_view_if_needed()
    await how.click()
    for _ in range(50):
        if await pg.evaluate('location.pathname') == '/workout':
            return True
        await pg.wait_for_timeout(100)
    return ok(False, f'{slug}: How to do it did not open the exercise page')


async def plays(pg, size, slug, label):
    s = await wait_state(pg, ('paused', 'playing', 'error', 'offline'))
    if not ok(s in ('paused', 'playing'), f'{size} {label}: {slug} player state {s!r}'):
        return False
    canvas = await pg.query_selector(f'{PLAYER} canvas')
    if not ok(canvas, f'{size} {label}: {slug} no canvas'):
        return False
    await canvas.scroll_into_view_if_needed()
    await pg.wait_for_timeout(600)
    drawn = drawn_share(await canvas.screenshot())
    return ok(drawn > 0.01, f'{size} {label}: {slug} canvas blank ({drawn:.3f})')


async def run(size, dist):
    if dist:
        glbs = [f for _, _, names in os.walk(dist) for f in names if f.endswith('.glb')]
        ok(not glbs, f'the bundle carries {len(glbs)} .glb files')
    stand_in('/__reset')
    w, h = SIZES[size]
    shots = os.environ.get('GYM_SHOTS')
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=ARGS)
        ctx = await b.new_context(viewport={'width': w, 'height': h})
        pg = await ctx.new_page()
        errs, requests = [], []
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
        pg.on('request', lambda r: requests.append(r.url) if r.url.startswith(STORAGE) else None)

        async def offline(on):
            if on:
                await ctx.route(STORAGE + '/**', lambda route: route.abort('internetdisconnected'))
            else:
                await ctx.unroute(STORAGE + '/**')

        # 2. First open downloads from the storage address, with progress, then plays.
        first = 'barbell-bench-press'
        await open_exercise(pg, first)
        seen = False
        for _ in range(100):
            if await pg.query_selector('[data-testid="screen-5"] [data-testid="model-download-progress"]'):
                seen = True
                text = await pg.inner_text('[data-testid="screen-5"] [data-testid="model-download-progress"]')
                ok(text.startswith('Downloading the 3D animation, ') and 'MB' in text, f'{size} progress text {text!r}')
                if shots:
                    await pg.screenshot(path=os.path.join(shots, f'downloading-{size}.png'))
                break
            if await state(pg) in ('paused', 'playing'):
                break
            await pg.wait_for_timeout(50)
        ok(seen, f'{size} no download progress shown')
        await plays(pg, size, first, 'first open')
        want = f'{STORAGE}/storage/v1/object/public/exercise-models/{PATHS[first]}'
        ok(want in requests, f'{size} did not fetch {want}; storage requests: {requests[:5]}')
        ok(stand_in('/__stats')['counts'].get(PATHS[first]) == 1, f'{size} expected one download of {first}: {stand_in("/__stats")}')

        # 3. Offline: the saved copy opens with no request.
        await offline(True)
        before = len(requests)
        await open_exercise(pg, first)
        await plays(pg, size, first, 'offline reopen')
        ok(len(requests) == before, f'{size} offline reopen made {len(requests) - before} storage requests')

        # 4. Not saved and offline: the clear message and Try again; online again, Try again plays it.
        second = 'pull-up'
        await open_exercise(pg, second)
        s = await wait_state(pg, ('offline', 'error', 'paused', 'playing'))
        ok(s == 'offline', f'{size} unsaved offline state {s!r}')
        title = await pg.query_selector('[data-testid="screen-5"] [data-testid="model-offline"]')
        ok(title and (await title.inner_text()) == 'Not saved for offline yet', f'{size} no offline title')
        text = await pg.inner_text('[data-testid="screen-5"] [data-testid="model-error-text"]') if title else ''
        ok('No connection' in text and 'Try again' in text, f'{size} offline text {text!r}')
        if shots:
            await pg.screenshot(path=os.path.join(shots, f'offline-{size}.png'))
        await offline(False)
        retry = await pg.query_selector('[data-testid="screen-5"] [data-testid="model-retry"]')
        if ok(retry, f'{size} no Try again'):
            await retry.click()
            await plays(pg, size, second, 'Try again')

        # 5. A damaged download is fetched once more.
        third = 'push-up'
        stand_in(f'/__break?path={PATHS[third]}')
        await open_exercise(pg, third)
        await plays(pg, size, third, 'after a damaged download')
        ok(stand_in('/__stats')['counts'].get(PATHS[third]) == 2, f'{size} damaged download not fetched again: {stand_in("/__stats")}')

        # 6. Save for offline for today's picks.
        picks = ['dumbbell-fly', 'cable-standing-crossover', 'lever-chest-press']
        await pg.goto(BASE + '/pick-exercises?selected=Chest&step=exercises&noAds=1', wait_until='networkidle')
        await pg.wait_for_timeout(500)
        for slug in picks:
            el = await pg.query_selector(f'[data-testid="screen-4"] [data-testid="ex-pick-{slug}"]')
            if ok(el, f'{size} no pick row {slug}'):
                await el.scroll_into_view_if_needed()
                await el.click()
                await pg.wait_for_timeout(150)
        # Picks live in memory, so the Workout screen is opened inside the app (as check-workout.py does).
        for tid in ('step-workout', 'open-5'):
            for el in await pg.query_selector_all(f'[data-testid="{tid}"]'):
                if await el.is_visible():
                    await el.click()
                    break
            await pg.wait_for_timeout(400)
        ok(await pg.evaluate('location.pathname') == '/workout', f'{size} did not reach the Workout screen')
        await pg.wait_for_timeout(800)
        button = await pg.query_selector('[data-testid="screen-5"] [data-testid="save-offline-button"]')
        if ok(button, f'{size} no Save for offline button'):
            line = await pg.inner_text('[data-testid="screen-5"] [data-testid="save-offline-line"]')
            ok('of' in line and 'saved' in line, f'{size} save line before {line!r}')
            await button.scroll_into_view_if_needed()
            if shots:
                await pg.screenshot(path=os.path.join(shots, f'save-offline-{size}.png'))
            await button.click()
            note = None
            for _ in range(300):
                note = await pg.query_selector('[data-testid="screen-5"] [data-testid="save-offline-note"]')
                if note:
                    break
                await pg.wait_for_timeout(100)
            note_text = await note.inner_text() if note else ''
            ok(note_text.startswith('Saved') and 'offline' in note_text, f'{size} save note {note_text!r}')
            line = await pg.inner_text('[data-testid="screen-5"] [data-testid="save-offline-line"]')
            ok(line.startswith('All '), f'{size} save line after {line!r}')
            counts = stand_in('/__stats')['counts']
            ok(all(counts.get(PATHS[s]) == 1 for s in picks), f'{size} Save for offline counts {counts}')
            await offline(True)
            for slug in picks[:2]:
                await open_exercise(pg, slug)
                await plays(pg, size, slug, 'saved for offline')
            await offline(False)

        # 7. Profile: Downloaded exercises line, Clear, then the next open downloads again.
        await pg.goto(BASE + '/profile', wait_until='networkidle')
        await pg.wait_for_timeout(800)
        line_el = await pg.query_selector('[data-testid="downloads-line"]')
        if ok(line_el, f'{size} no Downloaded exercises line'):
            text = await line_el.inner_text()
            ok(text.startswith('Downloaded exercises: 6 exercises,') and text.endswith('MB'), f'{size} downloads line {text!r}')
            await line_el.scroll_into_view_if_needed()
            if shots:
                await pg.screenshot(path=os.path.join(shots, f'profile-downloads-{size}.png'))
            await pg.click('[data-testid="downloads-clear"]')
            await pg.wait_for_timeout(800)
            text = await line_el.inner_text()
            ok(text == 'Downloaded exercises: none, 0 MB', f'{size} after Clear {text!r}')
            note = await pg.query_selector('[data-testid="downloads-note"]')
            ok(note and 'cleared' in (await note.inner_text()), f'{size} no Clear note')
            before = stand_in('/__stats')['counts'].get(PATHS[first], 0)
            await open_exercise(pg, first)
            await plays(pg, size, first, 'after Clear')
            ok(stand_in('/__stats')['counts'].get(PATHS[first], 0) == before + 1, f'{size} no new download after Clear')

        real = [e for e in errs if not any(word in e for word in IGNORED)]
        ok(not real, f'{size} console errors {real[:3]}')
        await b.close()


def main():
    args = sys.argv[1:]
    dist = None
    if '--dist' in args:
        i = args.index('--dist'); dist = args[i + 1]; del args[i:i + 2]
    size = args[0] if args else 'phone'
    asyncio.run(run(size, dist))
    print(json.dumps({'size': size, 'checks': checks, 'failed': len(fails)}))
    for f in fails:
        print('FAIL:', f)
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
