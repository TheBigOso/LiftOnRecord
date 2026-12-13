"""Checks that exercises outside the top 250 play their own 3D model, downloaded from Supabase Storage as a small
file and joined with the Studio clay body that ships with the app (GYM-266, issue 928 part A), in a real browser,
against the local stand-in for Storage (scripts/storage-stand-in.py). No real network is used.

What it checks, at one screen size:
  1. The exercise list: a row with no still picture shows the plain placeholder box, the same size as a picture,
     and its name starts where the names of rows with a picture start.
  2. First open: the app asks Storage for exactly the path in the list (<slug>/<sha12>.glb), the answer is a small
     file (under 300 KB, not the 1.4 MB whole model), the download progress shows, then the player draws and plays
     the model, and Front, Side and Back each draw it. The body comes from the app's own files, not from Storage.
  3. Opened again with Storage cut off, it plays from the saved copy with no request.
  4. Not saved and no connection: "Not saved for offline yet" with the No connection message and Try again; back
     online, Try again plays it.
  5. Storage answers 404 (the file is not uploaded yet): the "Model not ready yet" notice (not the "could not
     load" box), with the status line hidden and Play, Front, Side, Back, 0.5x and 1x turned off; Storage's 400
     "not_found" shows the same notice; once Storage has the file, Try again plays it and the controls come back.
     Storage answers 500: the "could not load" box with the server words and Try again, then Try again plays it.
  6. One of the next 200 (top 250) plays from its small file with its own reviewed frame and muscles.
  7. The spot check: each listed exercise (default: the 28 in SPOT, lying, standing, machine, overhead, floor,
     hanging and more) loads, plays, and is drawn from Front, Side and Back. For exercises with no tall fixed
     equipment (a cable tower, rack or wall reaches past the body and is cut on purpose) nothing may touch the top,
     left or right edge at the middle of the movement. --sheet FILE saves one picture of them all to look over.
  8. No console errors (other than the requests this script refused on purpose).

Build and serve (from gymbro/; the servers are started outside flock). The same kind of build as
scripts/check-model-storage.py uses, with no models in the bundle:
    flock -o /tmp/gym-heavy.lock env -u EXPO_PUBLIC_USE_SERVER EXPO_PUBLIC_TEST_BUILD=1 EXPO_PUBLIC_MODEL_SOURCE=storage \
        EXPO_PUBLIC_SUPABASE_URL=http://localhost:8721 npx expo export -p web --clear --output-dir dist
    nohup python3 scripts/storage-stand-in.py --port 8721 --chunk-ms 15 > /tmp/storage-8721.log 2>&1 &
    nohup node node_modules/expo/bin/cli serve --port 8722 > /tmp/serve-8722.log 2>&1 &
Then:
    GYM_BASE=http://localhost:8722 GYM_STORAGE=http://localhost:8721 flock -o /tmp/gym-heavy.lock python3 scripts/check-library-models.py phone
Options: [--spot N] only the first N spot-check exercises; [--slugs a,b,c] spot check these instead;
  [--sheet FILE] the spot-check sheet; [--shots DIR] page pictures of four exercises at this size, the list and
  the loading, offline and error states; [--video DIR] a short recording of opening and playing one.
Prints JSON with the number of checks and every failure.
"""
import asyncio, io, json, os, re, sys, urllib.request
from PIL import Image, ImageChops, ImageDraw
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8722')
STORAGE = os.environ.get('GYM_STORAGE', 'http://localhost:8721')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = os.path.dirname(ROOT)
SIZES = {'phone': (390, 844), 'tablet': (1024, 768), 'desktop': (1440, 900)}
LIBRARY_GROUPS = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core']
ARGS = ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
IGNORED = ('THREE.Clock', 'GL Driver Message', 'GPU stall', 'ERR_INTERNET_DISCONNECTED', 'Failed to load resource', 'Failed to fetch')
BACKGROUND = (0x12, 0x12, 0x12)

LIBRARY = json.load(open(os.path.join(ROOT, 'src/data/library-models.json')))['models']
BUCKET = f'{STORAGE}/storage/v1/object/public/exercise-models/'


def address(slug):
    """Where the app must ask for this exercise's file."""
    return f'{BUCKET}{slug}/{LIBRARY[slug][1][:12]}.glb'
SORTED = json.load(open(os.path.join(ROOT, 'src/data/exercise-groups.json')))
NAMES = {row[0]: row[1] for row in json.load(open(os.path.join(ROOT, 'src/data/exercise-index.json')))}
NEXT200 = json.load(open(os.path.join(ROOT, 'src/data/top250-next.json')))
PAGE = '[data-testid="screen-5"]'
PLAYER = f'{PAGE} [data-testid="model-player"]'

# The spot check: exercises outside the top 250, picked to differ as much as they can. The word says what to look for.
SPOT = [
    ('razor-curl', 'lying face down, knees on a pad'),
    ('reverse-plank', 'floor, face up'),
    ('tip-toe-glute-bridge', 'floor, lying'),
    ('dumbbell-lying-floor-single-arm-hammer-press-with-legs-and-upper-back-raise', 'floor, lying, dumbbell'),
    ('cable-lying-cross-lateral-raise', 'lying, cable tower'),
    ('barbell-standing-concentration-curl', 'standing, barbell'),
    ('band-wrist-deviation', 'standing, band'),
    ('barbell-military-press-with-hanging-band-technique', 'overhead, barbell'),
    ('olympic-barbell-standing-triceps-extension', 'overhead, barbell behind the head'),
    ('commando-pull-up', 'hanging, bar overhead'),
    ('corn-cob-side-to-side-pull-up', 'hanging, moving side to side'),
    ('cable-middle-fly', 'standing between two cable towers'),
    ('cable-seated-rear-delt-fly-with-chest-support', 'seated, machine and cables'),
    ('glute-ham-developer-straight-arms-sit-up', 'machine, body level'),
    ('power-sled-pull-row', 'sled, long movement'),
    ('landmine-floor-one-arm-chest-fly', 'floor, landmine bar'),
    ('ring-high-row', 'rings, leaning back'),
    ('standing-wall-slide-half-squat', 'standing against a wall'),
    ('front-plank-against-wall', 'floor, feet on a wall'),
    ('medicine-ball-sit-up-wall', 'floor, ball and wall'),
    ('four-cone-single-foot-lateral-hops', 'jumping side to side, cones'),
    ('ball-assisted-lying-90-degrees-bent-knee-hip-adduction', 'lying, ball between the knees'),
    ('seated-hover-legs-swings-on-a-chair', 'seated on a chair'),
    ('dumbbell-kneeling-hold-to-stand', 'kneeling to standing'),
    ('kettlebell-alternating-swing', 'kettlebell swung up from between the legs'),
    ('power-sled-rear-lunge', 'the widest movement in the library: a sled dragged 1.7 m'),
    ('kipping-muscle-up', 'the tallest movement in the library'),
    ('floor-w-raise', 'the lowest movement in the library: flat on the floor'),
]

# The exercise pages pictured with --shots: lying, overhead, hanging and between two cable towers.
PAGES = ['razor-curl', 'barbell-military-press-with-hanging-band-technique', 'commando-pull-up', 'cable-middle-fly']

checks = 0
fails = []


def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg)
    return bool(cond)


def drawn(png):
    """The share of the picture that is not background, and whether anything touches the top, left or right edge."""
    im = Image.open(io.BytesIO(png)).convert('RGB')
    diff = ImageChops.difference(im, Image.new('RGB', im.size, BACKGROUND)).convert('L').point(lambda v: 255 if v > 24 else 0)
    share = sum(diff.histogram()[255:]) / (im.width * im.height)
    box = diff.getbbox()
    return share, box, im


def group_of(slug):
    return LIBRARY_GROUPS[SORTED[slug][0]]


class Storage:
    """Watches the requests to the stand-in and can cut it off (no connection) or make it answer 404."""

    def __init__(self):
        self.mode = 'ok'
        self.requests = []
        self.sizes = {}

    async def handle(self, route):
        self.requests.append(route.request.url)
        if self.mode == 'offline':
            return await route.abort('internetdisconnected')
        if self.mode in (404, '400-not-found'):
            status = 404 if self.mode == 404 else 400
            return await route.fulfill(status=status, headers={'access-control-allow-origin': '*', 'content-type': 'application/json'}, body='{"statusCode":"404","error":"not_found","message":"Object not found"}')
        if self.mode == 500:
            return await route.fulfill(status=500, headers={'access-control-allow-origin': '*', 'content-type': 'application/json'}, body='{"statusCode":"500","error":"internal","message":"Internal Server Error"}')
        await route.continue_()

    def saw(self, response):
        if response.url.startswith(BUCKET) and response.status == 200:
            self.sizes[response.url] = int(response.headers.get('content-length', '0'))


async def wait_for(pg, js, arg=None, wait=8000):
    waited = 0
    while waited < wait:
        if await pg.evaluate(js, arg):
            return True
        await pg.wait_for_timeout(100)
        waited += 100
    return False


async def visible(pg, selector):
    for e in reversed(await pg.query_selector_all(selector)):
        if await e.is_visible():
            return e
    return None


async def state(pg):
    return await pg.evaluate('s => { const e = document.querySelector(s); return e ? e.dataset.state : null; }', PLAYER)


async def wait_state(pg, wanted, ms=40000):
    waited = 0
    while waited < ms:
        s = await state(pg)
        if s in wanted:
            return s
        await pg.wait_for_timeout(100)
        waited += 100
    return await state(pg)


async def open_list(pg, slug):
    """Pick exercises on the exercise's muscle group, with rows shown until this exercise's row is there."""
    await pg.goto(BASE + f'/pick-exercises?selected={group_of(slug)}&step=exercises&noAds=1', wait_until='networkidle')
    root = '[data-testid="screen-4"]'
    await wait_for(pg, 'r => !!document.querySelector(r + \' [data-testid^="ex-pick-"]\')', root)
    for _ in range(60):
        if await pg.query_selector(f'{root} [data-testid="ex-how-{slug}"]'):
            return True
        more = await visible(pg, f'{root} [data-testid="show-more"]')
        if not more:
            break
        await more.scroll_into_view_if_needed()
        await more.click()
        await pg.wait_for_timeout(120)
    return bool(await pg.query_selector(f'{root} [data-testid="ex-how-{slug}"]'))


async def open_exercise(pg, slug):
    """Opens the exercise page the way a person does: its row in Pick exercises, then How to do it."""
    if not ok(await open_list(pg, slug), f'{slug}: no row in the {group_of(slug)} list'):
        return False
    how = await visible(pg, f'[data-testid="screen-4"] [data-testid="ex-how-{slug}"]')
    await how.scroll_into_view_if_needed()
    await how.click()
    return ok(await wait_for(pg, '() => location.pathname === "/workout"', None, 6000), f'{slug}: How to do it did not open the exercise page')


async def canvas_picture(pg):
    canvas = await visible(pg, f'{PLAYER} canvas')
    if not canvas:
        return None
    await canvas.scroll_into_view_if_needed()
    await pg.wait_for_timeout(450)
    return await canvas.screenshot()


async def plays(pg, size, slug, label):
    s = await wait_state(pg, ('paused', 'playing', 'error', 'offline', 'not-ready'))
    if not ok(s in ('paused', 'playing'), f'{size} {label}: {slug} player state {s!r}'):
        return False
    png = await canvas_picture(pg)
    if not ok(png, f'{size} {label}: {slug} no canvas'):
        return False
    share = drawn(png)[0]
    return ok(share > 0.01, f'{size} {label}: {slug} canvas blank ({share:.3f})')


async def click(pg, testid):
    el = await visible(pg, f'{PAGE} [data-testid="{testid}"]')
    if el:
        await el.click()
    return bool(el)


CONTROLS = ['model-play', 'model-angle-Front', 'model-angle-Side', 'model-angle-Back', 'model-speed-0.5x', 'model-speed-1x']


async def control_states(pg):
    """Each control's disabled state (aria-disabled on the web), by test id; None when it is not on the page."""
    return await pg.evaluate("""([page, ids]) => Object.fromEntries(ids.map((id) => {
        const els = [...document.querySelectorAll(page + ' [data-testid="' + id + '"]')].filter((e) => e.offsetParent !== null);
        const e = els[els.length - 1];
        return [id, e ? (e.getAttribute('aria-disabled') === 'true' || e.hasAttribute('disabled')) : null];
    }))""", [PAGE, CONTROLS])


async def not_ready(pg, size, slug, label, shots):
    """The "Model not ready yet" notice, the controls off and the status line hidden; pressing a control does nothing."""
    s = await wait_state(pg, ('offline', 'error', 'not-ready', 'paused', 'playing'))
    ok(s == 'not-ready', f'{size} Storage {label}: state {s!r}')
    box = await pg.query_selector(f'{PAGE} [data-testid="model-not-ready"]')
    words = (await box.inner_text()) if box else ''
    ok('Model not ready yet' in words and "isn't uploaded yet" in words and 'Try again' in words, f'{size} {label} not-ready words {words!r}')
    ok('could not load' not in words and 'could not send' not in words, f'{size} {label} not-ready words sound like a server error: {words!r}')
    ok(not await pg.query_selector(f'{PAGE} [data-testid="model-error-text"]'), f'{size} {label} the could-not-load box shows too')
    status = await visible(pg, f'{PAGE} [data-testid="model-status"]')
    ok(status is None, f'{size} {label} the status line still shows: {(await status.inner_text()) if status else ""!r}')
    states = await control_states(pg)
    ok(all(states[c] is True for c in CONTROLS), f'{size} {label} controls not all off: {states}')
    # The notice's look: white title on black, an orange tag.
    look = await pg.evaluate("""p => {
        const t = document.querySelector(p + ' [data-testid="model-not-ready-title"]');
        const tag = t && t.previousElementSibling;
        return t ? { title: getComputedStyle(t).color, tag: tag ? getComputedStyle(tag).backgroundColor : '' } : null;
    }""", PAGE)
    ok(look and look['title'] == 'rgb(255, 255, 255)' and look['tag'] == 'rgb(255, 122, 26)', f'{size} {label} notice colours {look}')
    # Pressing Play does nothing: still not ready, no canvas.
    play = await visible(pg, f'{PAGE} [data-testid="model-play"]')
    if play:
        await play.click(force=True)
        await pg.wait_for_timeout(300)
    ok(await state(pg) == 'not-ready' and not await visible(pg, f'{PLAYER} canvas'), f'{size} {label} Play changed the not-ready player')
    if shots:
        await (await pg.query_selector(PLAYER)).scroll_into_view_if_needed()
        await pg.screenshot(path=os.path.join(shots, f'not-ready-{size}.png'))


async def controls_on(pg, size, slug):
    states = await control_states(pg)
    ok(all(states[c] is False for c in CONTROLS), f'{size} {slug}: controls not back on after it loaded: {states}')
    ok(await visible(pg, f'{PAGE} [data-testid="model-status"]'), f'{size} {slug}: status line not back after it loaded')


async def spot_check(pg, size, slug, note, tiles):
    """Loads the model, plays to the middle of the movement and looks at Front, Side and Back."""
    if not await open_exercise(pg, slug):
        return
    if not await plays(pg, size, slug, 'spot check'):
        return
    row = LIBRARY[slug]
    clip = row[3]
    # Play to about the middle of the movement at normal speed, then pause there.
    await click(pg, 'model-play')
    await pg.wait_for_timeout(int(min(clip / 2, 3.0) * 1000))
    await click(pg, 'model-play')
    status = await pg.inner_text(f'{PAGE} [data-testid="model-status"]')
    ok(f'of 0:{int(clip):02d}' in status or f'of {int(clip) // 60}:{int(clip) % 60:02d}' in status, f'{size} {slug}: status line {status!r} does not show the {clip} s clip')
    for angle in ('Front', 'Side', 'Back'):
        await click(pg, f'model-angle-{angle}')
        png = await canvas_picture(pg)
        if not ok(png, f'{size} {slug}: no canvas in the {angle} view'):
            continue
        share, box, im = drawn(png)
        ok(share > 0.01, f'{size} {slug}: {angle} view is blank ({share:.3f})')
        # The camera holds the whole movement, so at any moment nothing may touch the top, left or right edge
        # (a cable tower or rack that reaches past the body is cut on purpose, and so are parts drawn see-through).
        see = (row[6] if len(row) > 6 else {}) or {}
        tall_gear = bool(re.search(r'cable|lever|smith|sled|rack|pull-up|chin|ring|wall|landmine|machine|developer|hanging|band|muscle-up', slug))
        if box and not tall_gear and not see.get(angle.lower()):
            ok(box[1] > 1 and box[0] > 1 and box[2] < im.width - 1, f'{size} {slug}: {angle} view touches an edge (drawn box {box} of {im.size})')
        tiles.append((slug, note, angle, im))
    await click(pg, 'model-angle-Front')


def save_sheet(tiles, path, size):
    """One picture of every spot-check exercise: Front, Side and Back side by side, with its id and what it is."""
    if not tiles:
        return
    by_slug = {}
    for slug, note, angle, im in tiles:
        by_slug.setdefault(slug, {'note': note, 'views': {}})['views'][angle] = im
    cell_w, cell_h, label_h, per_row = 150, 130, 30, 2
    block_w = cell_w * 3 + 12
    rows = (len(by_slug) + per_row - 1) // per_row
    sheet = Image.new('RGB', (block_w * per_row + 12, rows * (cell_h + label_h + 10) + 40), (10, 10, 10))
    draw = ImageDraw.Draw(sheet)
    draw.text((12, 10), f'Spot check, {size}: {len(by_slug)} exercises outside the top 250, each from Front, Side and Back at the middle of the movement', fill=(255, 255, 255))
    for i, (slug, item) in enumerate(by_slug.items()):
        x0 = 12 + (i % per_row) * block_w
        y0 = 36 + (i // per_row) * (cell_h + label_h + 10)
        draw.text((x0, y0), f'{i + 1}. {slug[:70]}', fill=(255, 122, 26))
        draw.text((x0, y0 + 13), item['note'], fill=(166, 166, 166))
        for j, angle in enumerate(('Front', 'Side', 'Back')):
            im = item['views'].get(angle)
            if im is None:
                continue
            thumb = im.copy()
            thumb.thumbnail((cell_w - 4, cell_h - 4))
            sheet.paste(thumb, (x0 + j * cell_w, y0 + label_h))
    sheet.save(path)


async def run(size, spot, sheet, shots, video):
    w, h = SIZES[size]
    storage = Storage()
    tiles = []
    urllib.request.urlopen(STORAGE + '/__reset', timeout=10).read()
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=ARGS)

        async def context(record=False):
            extra = {'record_video_dir': video, 'record_video_size': {'width': w, 'height': h}} if record else {}
            ctx = await b.new_context(viewport={'width': w, 'height': h}, **extra)
            await ctx.route(BUCKET + '**', storage.handle)
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)[:200]))
            pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
            pg.on('response', storage.saw)
            return ctx, pg

        errs = []
        ctx, pg = await context()
        first = 'razor-curl'

        # 1. The list: the placeholder box is the size of a picture and the names line up.
        await open_list(pg, first)
        root = '[data-testid="screen-4"]'
        none = await pg.query_selector(f'{root} [data-testid="ex-no-picture-{first}"]')
        if ok(none, f'{size} list: no placeholder box for {first}'):
            await none.scroll_into_view_if_needed()
            plain = await none.bounding_box()
            ok(abs(plain['width'] - 64) < 1 and abs(plain['height'] - 64) < 1, f'{size} list: placeholder is {plain["width"]} x {plain["height"]}, expected 64 x 64')
            lefts = await pg.evaluate("""r => {
                const left = (row) => { const words = [...row.querySelectorAll('[data-testid^="ex-pick-"] div[dir]')]; return words.length ? Math.round(words[0].getBoundingClientRect().left - row.getBoundingClientRect().left) : null; };
                const rows = [...document.querySelectorAll(r + ' [data-testid^="ex-row-"]')];
                const withPicture = rows.filter((row) => row.querySelector('[data-testid^="ex-picture-"]')).map(left);
                const without = rows.filter((row) => row.querySelector('[data-testid^="ex-no-picture-"]')).map(left);
                return { withPicture: [...new Set(withPicture)], without: [...new Set(without)], rows: rows.length };
            }""", root)
            ok(len(lefts['without']) == 1 and lefts['without'][0] is not None, f'{size} list: names of rows with no picture start at {lefts["without"]}')
            ok(not lefts['withPicture'] or lefts['withPicture'] == lefts['without'], f'{size} list: names start at {lefts["withPicture"]} with a picture and {lefts["without"]} without')
            if shots:
                first_plain = await pg.query_selector(f'{root} [data-testid^="ex-no-picture-"]')
                await first_plain.scroll_into_view_if_needed()
                await pg.mouse.wheel(0, -160)
                await pg.wait_for_timeout(300)
                await pg.screenshot(path=os.path.join(shots, f'list-{size}.png'))
        ok(not storage.requests, f'{size} the list asked Storage for {storage.requests[:3]}: nothing may download until an exercise is opened')

        # 2. First open: asks Storage for the listed path, a small file, shows progress, then plays.
        await open_exercise(pg, first)
        seen = False
        for _ in range(160):
            el = await pg.query_selector(f'{PAGE} [data-testid="model-download-progress"]')
            if el:
                seen = True
                text = await el.inner_text()
                ok(text.startswith('Downloading the 3D animation, ') and 'MB' in text, f'{size} progress text {text!r}')
                if shots:
                    await (await pg.query_selector(PLAYER)).scroll_into_view_if_needed()
                    await pg.screenshot(path=os.path.join(shots, f'loading-{size}.png'))
                break
            if await state(pg) in ('paused', 'playing'):
                break
            await pg.wait_for_timeout(25)
        ok(seen, f'{size} no download progress shown')
        await plays(pg, size, first, 'first open')
        ok(storage.requests == [address(first)], f'{size} first open asked {storage.requests}, expected only {address(first)}')
        got = storage.sizes.get(address(first), 0)
        ok(got == LIBRARY[first][0] and 10_000 < got < 300_000, f'{size} first open downloaded {got} bytes, expected the small file of {LIBRARY[first][0]}')
        ok(not await pg.query_selector(f'{PAGE} [data-testid="model-stand-in"]'), f'{size} the stand-in box still shows beside the player')
        name = await pg.inner_text(f'{PAGE} [data-testid="exercise-name"]')
        ok(name.strip() == NAMES[first], f'{size} page name {name!r}')
        for angle in ('Side', 'Back', 'Front'):
            await click(pg, f'model-angle-{angle}')
            png = await canvas_picture(pg)
            ok(png and drawn(png)[0] > 0.01, f'{size} {first}: {angle} view blank')

        # 3. Opened again with Storage cut off: the saved copy, no request.
        storage.mode = 'offline'
        before = len(storage.requests)
        await open_exercise(pg, first)
        await plays(pg, size, first, 'offline reopen')
        ok(len(storage.requests) == before, f'{size} offline reopen made {len(storage.requests) - before} Storage requests')

        # 4. Not saved and no connection: the clear message and Try again; online again, Try again plays it.
        second = 'reverse-plank'
        await open_exercise(pg, second)
        s = await wait_state(pg, ('offline', 'error', 'paused', 'playing'))
        ok(s == 'offline', f'{size} unsaved offline state {s!r}')
        title = await pg.query_selector(f'{PAGE} [data-testid="model-offline"]')
        ok(title and (await title.inner_text()) == 'Not saved for offline yet', f'{size} no offline title')
        text = await pg.inner_text(f'{PAGE} [data-testid="model-error-text"]') if title else ''
        ok('No connection' in text and 'Try again' in text, f'{size} offline text {text!r}')
        if shots:
            await (await pg.query_selector(PLAYER)).scroll_into_view_if_needed()
            await pg.screenshot(path=os.path.join(shots, f'offline-{size}.png'))
        storage.mode = 'ok'
        if ok(await click(pg, 'model-retry'), f'{size} no Try again'):
            await plays(pg, size, second, 'Try again')

        # 5. Storage has no such file (not uploaded yet): the "Model not ready yet" notice with the controls off, then
        #    it plays once the file is there. A real server error (500) keeps the "could not load" box.
        third = 'band-wrist-deviation'
        storage.mode = 404
        await open_exercise(pg, third)
        await not_ready(pg, size, third, '404', shots)
        storage.mode = 'ok'
        if ok(await click(pg, 'model-retry'), f'{size} no Try again on the not-ready notice'):
            if await plays(pg, size, third, 'Try again after not ready'):
                await controls_on(pg, size, third)

        fourth = 'tip-toe-glute-bridge'
        storage.mode = '400-not-found'
        await open_exercise(pg, fourth)
        await not_ready(pg, size, fourth, '400 not_found', None)
        # Opening it again once the file is there plays it too (no stale answer kept by the browser).
        storage.mode = 'ok'
        await open_exercise(pg, 'razor-curl')
        await plays(pg, size, 'razor-curl', 'between')
        await open_exercise(pg, fourth)
        if await plays(pg, size, fourth, 'reopen after not ready'):
            await controls_on(pg, size, fourth)

        fifth = 'barbell-standing-concentration-curl'
        storage.mode = 500
        await open_exercise(pg, fifth)
        s = await wait_state(pg, ('offline', 'error', 'not-ready', 'paused', 'playing'))
        ok(s == 'error', f'{size} Storage 500: state {s!r}')
        box = await pg.query_selector(f'{PAGE} [data-testid="model-error"]')
        words = (await box.inner_text()) if box else ''
        ok('The 3D animation could not load' in words and 'could not send the 3D animation' in words and 'Try again' in words, f'{size} 500 error words {words!r}')
        ok(not await pg.query_selector(f'{PAGE} [data-testid="model-not-ready"]'), f'{size} 500 shows the not-ready notice')
        ok('Model not ready yet' not in words, f'{size} 500 words say not ready: {words!r}')
        if shots:
            await (await pg.query_selector(PLAYER)).scroll_into_view_if_needed()
            await pg.screenshot(path=os.path.join(shots, f'error-{size}.png'))
        storage.mode = 'ok'
        if ok(await click(pg, 'model-retry'), f'{size} no Try again on the error box'):
            await plays(pg, size, fifth, 'Try again after a server error')

        # 6. One of the next 200: its small file, its own reviewed frame and muscles.
        next_one = next(r for r in NEXT200 if r['slug'] == 'chest-dip')
        before = len(storage.requests)
        await open_exercise(pg, next_one['slug'])
        await plays(pg, size, next_one['slug'], 'next 200')
        ok(storage.requests[before:] == [address(next_one['slug'])], f'{size} next 200 asked {storage.requests[before:]}')
        ok(not await pg.query_selector(f'{PAGE} [data-testid="model-picture-only"]'), f'{size} next 200 still shows the picture-only box')
        main = await pg.inner_text(f'{PAGE} [data-testid="muscles-main"]')
        ok(all(m in main for m in next_one['main']), f'{size} next 200 muscles {main!r}')
        real = [e for e in errs if not any(word in e for word in IGNORED)]
        ok(not real, f'{size} console errors {real[:3]}')
        await ctx.close()

        # 7. The spot check, in a fresh browser profile (nothing saved).
        errs.clear()
        ctx, pg = await context()
        for slug, note in spot:
            await spot_check(pg, size, slug, note, tiles)
        if shots:
            for slug in PAGES:
                if await open_exercise(pg, slug) and await plays(pg, size, slug, 'page picture'):
                    await click(pg, 'model-play')
                    await pg.wait_for_timeout(1200)
                    await click(pg, 'model-play')
                    await pg.evaluate('() => window.scrollTo(0, 0)')
                    await pg.wait_for_timeout(400)
                    await pg.screenshot(path=os.path.join(shots, f'exercise-{slug[:40]}-{size}.png'))
        # Every file that came from Storage was a small one.
        big = {u: n for u, n in storage.sizes.items() if n >= 300_000}
        ok(storage.sizes and not big, f'{size} files over 300 KB from Storage: {big}')
        real = [e for e in errs if not any(word in e for word in IGNORED)]
        ok(not real, f'{size} spot check console errors {real[:3]}')
        await ctx.close()

        # A short recording: the list, open an exercise, download, play, Side, Back, drag to turn.
        if video:
            ctx, pg = await context(record=True)
            slug = 'commando-pull-up'
            if await open_exercise(pg, slug) and await plays(pg, size, slug, 'recording'):
                await click(pg, 'model-play')
                await pg.wait_for_timeout(2500)
                for angle in ('Side', 'Back', 'Front'):
                    await click(pg, f'model-angle-{angle}')
                    await pg.wait_for_timeout(1500)
                drag = await visible(pg, f'{PLAYER} [data-testid="model-drag"]')
                if drag:
                    at = await drag.bounding_box()
                    x, y = at['x'] + at['width'] / 2, at['y'] + at['height'] / 2
                    await pg.mouse.move(x - 80, y)
                    await pg.mouse.down()
                    await pg.mouse.move(x + 90, y, steps=30)
                    await pg.mouse.up()
                    await pg.wait_for_timeout(1500)
            await ctx.close()
        await b.close()
    if sheet:
        save_sheet(tiles, sheet, size)
    return storage


def main():
    args = sys.argv[1:]

    def option(name):
        if name in args:
            i = args.index(name)
            value = args[i + 1]
            del args[i:i + 2]
            return value
        return None

    sheet, shots, video, count, slugs = option('--sheet'), option('--shots'), option('--video'), option('--spot'), option('--slugs')
    size = args[0] if args else 'phone'
    spot = SPOT
    if slugs:
        spot = [(s, dict(SPOT).get(s, '')) for s in slugs.split(',')]
    if count is not None:
        spot = spot[:int(count)]
    unknown = [s for s, _ in spot if s not in LIBRARY or len(LIBRARY[s]) < 3]
    if unknown:
        sys.exit(f'not exercises outside the top 250: {unknown}')
    for folder in (shots, video):
        if folder:
            os.makedirs(folder, exist_ok=True)
    storage = asyncio.run(run(size, spot, sheet, shots, video))
    sizes = list(storage.sizes.values())
    print(json.dumps({'size': size, 'spot': len(spot), 'checks': checks, 'failed': len(fails), 'files_downloaded': len(sizes), 'average_kb': round(sum(sizes) / max(1, len(sizes)) / 1000), 'largest_kb': round(max(sizes, default=0) / 1000)}))
    for f in fails:
        print('FAIL:', f)
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
