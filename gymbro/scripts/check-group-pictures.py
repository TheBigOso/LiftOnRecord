"""Checks the muscle group pictures on the group tiles (GYM-236).

Two parts, each repeated `times` times (default 10, per GYM-100):

  python3 scripts/check-group-pictures.py files [times]
      No browser. The nine SVG files in assets/groups/ are exactly what scripts/make-group-pictures.py draws (run in
      a temporary copy), each is a plain drawing (only the app's greys and orange, an orange area, no embedded
      pictures, text, links or scripts), group-pictures.ts gives every muscle group its picture, and the tile keeps
      the picture as decoration (aria-hidden, no accessible label of its own; the tile's name stays its name).

  python3 scripts/check-group-pictures.py phone|tablet|desktop [times]
      In a real browser, on a TEST build served at GYM_BASE (default http://localhost:8082). On Home and on Pick
      exercises (Muscle groups step) every tile shows its picture (see tile_pictures.py for each check), also with a
      tile selected and a group starred, and there are no console errors.

Prints JSON with the number of checks and every failure.
"""
import asyncio, json, os, re, shutil, subprocess, sys, tempfile
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.environ.get('GYM_BASE', 'http://localhost:8082')
SIZES = {'phone': (390, 844), 'narrow': (360, 740), 'tablet': (1024, 768), 'desktop': (1440, 900)}
GROUPS = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core', 'Cardio', 'Stretching']
# The only colours a picture may use: the body grey, its line, the app's orange and the orange's darker line.
PALETTE = {'#4a4a4a', '#2e2e2e', '#ff7a1a', '#b4500a'}
fails = []
checks = 0


def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg)
    return bool(cond)


def read(*parts):
    with open(os.path.join(ROOT, *parts), encoding='utf-8') as f:
        return f.read()


def check_files(run):
    # The app's own list of groups is the one the pictures must cover.
    groups = re.findall(r"'(\w+)'", read('src', 'home', 'groups.ts').split('as const')[0])
    ok(groups == GROUPS, f'run {run}: groups.ts lists {groups}')
    # The drawing script makes these files: run it in a temporary copy and compare byte for byte.
    tmp = tempfile.mkdtemp(prefix='group-pictures-')
    try:
        os.makedirs(os.path.join(tmp, 'scripts'))
        shutil.copy(os.path.join(ROOT, 'scripts', 'make-group-pictures.py'), os.path.join(tmp, 'scripts'))
        r = subprocess.run([sys.executable, '-I', os.path.join(tmp, 'scripts', 'make-group-pictures.py')], capture_output=True, text=True)
        ok(r.returncode == 0, f'run {run}: make-group-pictures.py failed: {r.stderr[-500:]}')
        for g in GROUPS:
            name = g.lower() + '.svg'
            made = os.path.join(tmp, 'assets', 'groups', name)
            kept = os.path.join(ROOT, 'assets', 'groups', name)
            ok(os.path.exists(kept), f'run {run}: assets/groups/{name} is missing')
            ok(os.path.exists(made) and os.path.exists(kept) and open(made, 'rb').read() == open(kept, 'rb').read(),
               f'run {run}: assets/groups/{name} is not what make-group-pictures.py draws')
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    pictures_ts = read('src', 'home', 'group-pictures.ts')
    for g in GROUPS:
        name = g.lower() + '.svg'
        ok(re.search(rf"\b{g}: require\('@/assets/groups/{re.escape(name)}'\)", pictures_ts), f'run {run}: group-pictures.ts has no picture for {g}')
        path = os.path.join(ROOT, 'assets', 'groups', name)
        if not os.path.exists(path):
            continue
        svg = open(path, encoding='utf-8').read()
        ok(not re.search(r'<!DOCTYPE|<!ENTITY', svg, re.I), f'run {run}: {name} declares a document type or entity')
        try:
            tree = ET.fromstring(svg)
        except ET.ParseError as e:
            ok(False, f'run {run}: {name} is not valid SVG: {e}')
            continue
        ok(tree.tag.endswith('svg') and tree.get('viewBox'), f'run {run}: {name} has no svg root with a viewBox')
        colours = {c.lower() for c in re.findall(r'#[0-9a-fA-F]{6}', svg)}
        ok('#ff7a1a' in colours, f'run {run}: {name} has no orange area')
        ok('#4a4a4a' in colours, f'run {run}: {name} has no grey body')
        ok(colours <= PALETTE, f'run {run}: {name} uses colours outside the app palette: {sorted(colours - PALETTE)}')
        tags = {el.tag.split('}')[-1] for el in tree.iter()}
        ok(tags <= {'svg', 'g', 'line', 'path', 'rect', 'circle', 'ellipse'}, f'run {run}: {name} has other elements: {sorted(tags)}')
        ok(not re.search(r'href|url\(|<image|<text|<script|<style|foreignObject|base64', svg, re.I), f'run {run}: {name} embeds a picture, text, link or script')
        ok(len(svg.encode()) < 4096, f'run {run}: {name} is {len(svg.encode())} bytes, over 4 KB')
        ok(f'muscle group picture: {g} (GYM-236), drawn by scripts/make-group-pictures.py' in svg, f'run {run}: {name} does not say it was drawn by the app script')
    tiles = read('src', 'home', 'muscle-groups.tsx')
    ok('aria-hidden style={styles.picture} testID={`muscle-picture-${group}`}' in tiles, f'run {run}: the tile picture is not in an aria-hidden box')
    ok('<Image source={groupPictures[group]}' in tiles and 'accessible={false}' in tiles, f'run {run}: the tile picture is not marked as decoration')
    ok('accessibilityLabel={group}' in tiles, f'run {run}: the tile no longer has its group name as its accessible name')
    ok(len(re.findall(r'accessibilityLabel=', tiles)) == 2, f'run {run}: something else in the tile got an accessible label')
    ok('<Text style={styles.tileName}>{group}</Text>' in tiles, f'run {run}: the tile no longer shows its name')
    # Home and Pick exercises use the same tiles.
    ok("import { MuscleGroups } from '@/home/muscle-groups';" in read('src', 'app', '(main)', '(home)', 'index.tsx'), f'run {run}: Home does not use the shared tiles')
    ok("import { MuscleGroups } from '@/home/muscle-groups';" in read('src', 'pick', 'pick-screen.tsx'), f'run {run}: Pick exercises does not use the shared tiles')


async def check_browser(size, times):
    from playwright.async_api import async_playwright
    from tile_pictures import check_tile_pictures

    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
        for rep in range(times):
            for label, path, root in (('Home', '/?noAds=1', '[data-testid="screen-3"]'), ('Pick', '/pick-exercises?noAds=1', '[data-testid="screen-4"]')):
                await pg.goto(BASE + path, wait_until='networkidle')
                await pg.wait_for_timeout(700)
                tag = f'{size} run {rep + 1} {label}'
                await check_tile_pictures(pg, root, GROUPS, ok, tag)
                # Selected: the tick shows and the picture stays clear of it.
                tile = await pg.query_selector(f'{root} [data-testid="group-Legs"]')
                ok(tile is not None, f'{tag} no Legs tile')
                if tile:
                    await tile.scroll_into_view_if_needed()
                    await tile.click()
                    await pg.wait_for_timeout(300)
                    ok(await tile.get_attribute('aria-checked') == 'true', f'{tag} Legs did not select')
                    await check_tile_pictures(pg, root, GROUPS, ok, f'{tag} with Legs selected')
                    await tile.click()
                    await pg.wait_for_timeout(300)
                    ok(await tile.get_attribute('aria-checked') == 'false', f'{tag} Legs did not unselect')
                # Starred: Glutes moves to the top and keeps its picture.
                star = await pg.query_selector(f'{root} [data-testid="star-Glutes"]')
                ok(star is not None, f'{tag} no Glutes star')
                if star:
                    await star.scroll_into_view_if_needed()
                    await star.click()
                    await pg.wait_for_timeout(300)
                    order = await pg.evaluate("r => [...document.querySelector(r).querySelectorAll('[data-testid^=\"group-\"]')].map(e => e.dataset.testid.slice(6))", root)
                    # The test build starts with Chest and Back starred, so starred Glutes comes third, before the unstarred groups.
                    ok('Glutes' in order[:3] and sorted(order) == sorted(GROUPS), f'{tag} starred Glutes order {order}')
                    await check_tile_pictures(pg, root, GROUPS, ok, f'{tag} with Glutes starred')
                    await star.click()
                    await pg.wait_for_timeout(300)
            ok(not errs, f'{size} run {rep + 1} console errors {errs[:3]}')
            errs.clear()
        await b.close()


def main():
    args = sys.argv[1:]
    mode = args[0] if args else 'files'
    times = int(args[1]) if len(args) > 1 else 10
    if mode == 'files':
        for run in range(1, times + 1):
            check_files(run)
    elif mode in SIZES:
        asyncio.run(check_browser(mode, times))
    else:
        sys.exit('usage: check-group-pictures.py files|phone|narrow|tablet|desktop [times]')
    print(json.dumps({'mode': mode, 'runs': times, 'checks': checks, 'failed': len(fails), 'fails': fails[:40]}, indent=1))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
