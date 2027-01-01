"""Checks the search that forgives typos (GYM-911, issue 911), in a real browser.

1. Unit tests over the whole library, with `node --test` (src/search-all/forgiving.test.ts).
2. In Chrome: typos, gym shorthand and the order of the results on Pick exercises and in Change exercise, and how long
   the page is busy after each letter.

Build a TEST build and serve it first (see check-change-exercise.py), then once per size:
    GYM_BASE=http://localhost:8343 python3 scripts/check-search-typos.py phone 1 [folder for screenshots]
"""
import asyncio, os, re, shutil, subprocess, sys, tempfile

from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
TEST = 'search-all/forgiving.test'
BASE = os.environ.get('GYM_BASE', 'http://localhost:8343')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
P, W = '[data-testid="screen-4"]', '[data-testid="screen-5"]'
checks = 0
fails = []


def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg)
        print('FAIL', msg, flush=True)


def unit_tests():
    global checks
    out = tempfile.mkdtemp(prefix='gym-typos-')
    try:
        r = subprocess.run(['node', os.path.join(ROOT, 'node_modules/typescript/bin/tsc'), '--target', 'es2022', '--module', 'commonjs', '--noCheck', '--ignoreConfig',
                            '--skipLibCheck', '--rootDir', SRC, '--outDir', out, os.path.join(SRC, TEST + '.ts')], capture_output=True, text=True, cwd=ROOT)
        ok(r.returncode == 0, 'compile failed: ' + r.stdout[-1500:])
        r = subprocess.run(['node', '--test', '--test-reporter=tap', os.path.join(out, TEST + '.js')], capture_output=True, text=True,
                           env={**os.environ, 'GYM_DATA': os.path.join(SRC, 'data')})
        got = int((re.search(r'^# pass (\d+)', r.stdout, re.M) or [0, 0])[1])
        checks += got
        ok(r.returncode == 0 and got > 0, 'unit tests:\n' + r.stdout[-3000:])
    finally:
        shutil.rmtree(out, ignore_errors=True)


async def names(pg, prefix, root=''):
    return await pg.evaluate("""([root, prefix]) => [...document.querySelectorAll(`${root} [data-testid^="${prefix}"]`)].filter((e) => e.offsetParent)
        .map((e) => (e.getAttribute('aria-label') || '').split('. ')[0])""", [root, prefix])


# What is typed, a word every one of the first five must hold, and a name that must be among them.
CASES = [
    ('benhc pres', r'bench.*press', 'Barbell Bench Press'),
    ('bench press', r'bench.*press', 'Barbell Bench Press'),
    ('benchpress', r'bench.*press', 'Barbell Bench Press'),
    ('dumbell curl', r'dumbbell.*curl|curl.*dumbbell', None),
    ('rdl', r'romanian|rdl', None),
    ('ohp', r'overhead|press', None),
    ('db row', r'dumbbell|db', None),
    ('latteral raise', r'lateral', None),
    ('squatt', r'squat', None),
    ('dumbell press', r'dumbbell.*press', None),
]


async def run(size, reps, shots):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox'], executable_path=os.environ.get('GYM_CHROME') or None, channel=None if os.environ.get('GYM_CHROME') else 'chrome')
        errs = []

        async def shot(pg, name):
            if shots:
                os.makedirs(shots, exist_ok=True)
                await pg.wait_for_timeout(1200)
                await pg.screenshot(path=os.path.join(shots, f'{name}-{size}.png'))

        for _ in range(reps):
            pg = await (await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if shots else 1)).new_page()
            pg.set_default_timeout(8000)
            pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            await pg.goto(f'{BASE}/pick-exercises?history=0&selected=Chest&step=exercises&noAds=1', wait_until='networkidle')
            box = pg.locator(f'{P} [data-testid="find-exercise"]')
            for typed, word, must in CASES:
                await box.fill(typed)
                await pg.wait_for_timeout(300)
                top = (await names(pg, 'ex-pick-', P))[:5]
                print(f'  {typed}: {top}', flush=True)
                ok(top and all(re.search(word, n, re.I) for n in top), f'Pick exercises, "{typed}": {top}')
                ok(must is None or must in top, f'Pick exercises, "{typed}" has no {must} in the first five: {top}')
                if typed in ('benhc pres', 'rdl'):
                    await shot(pg, 'pick-' + typed.replace(' ', '-'))

            # How long the page is busy after each letter, from the key to the next frame.
            await box.fill('')
            await pg.evaluate("""() => { window.took = []; document.addEventListener('input', () => { const from = performance.now();
                requestAnimationFrame(() => setTimeout(() => window.took.push(performance.now() - from), 0)); }, true); }""")
            for letter in 'dumbell benhc':
                await box.press_sequentially(letter)
                await pg.wait_for_timeout(120)
            took = await pg.evaluate('window.took')
            print('  ms busy a letter:', [round(t) for t in took], flush=True)
            ok(len(took) == 13 and max(took[1:]) < 400, f'slow while typing: {took}')

            # Change exercise, from the Workout page.
            await box.fill('benhc pres')
            await pg.wait_for_timeout(300)
            await pg.locator(f'{P} [data-testid="ex-pick-barbell-bench-press"]').first.click()
            await pg.locator(f'{P} [data-testid="lets-go"]').click()
            await pg.wait_for_timeout(600)
            await pg.locator(f'{W} [data-testid="exercise-change"]').click()
            find = pg.locator('[data-testid="change-find"]').locator('visible=true').last
            for typed, word in (('dumbell benhc pres', r'dumbbell.*bench|bench.*dumbbell'), ('rdl', r'romanian|rdl')):
                await find.fill(typed)
                await pg.wait_for_timeout(300)
                top = (await names(pg, 'change-to-'))[:5]
                print(f'  change, {typed}: {top}', flush=True)
                ok(top and all(re.search(word, n, re.I) for n in top), f'Change exercise, "{typed}": {top}')
                if 'benhc' in typed:
                    await shot(pg, 'change')
            await find.fill('zzzz')
            await pg.wait_for_timeout(300)
            ok(await pg.locator('[data-testid="change-none"]').count() == 1, 'nonsense finds something')
        ok(not errs, f'page errors {errs[:3]}')
        await b.close()


unit_tests()
asyncio.run(run(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1, sys.argv[3] if len(sys.argv) > 3 else None))
print(f'{sys.argv[1]}: {checks} checks, {len(fails)} failed')
sys.exit(1 if fails else 0)
