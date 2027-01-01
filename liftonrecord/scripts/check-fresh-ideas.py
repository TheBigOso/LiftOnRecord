"""Checks Fresh ideas on Home and the Never tried filter on Pick exercises (GYM-908, issue 908).

1. Unit tests, with `node --test` (src/home/fresh-ideas.test.ts), in five time zones.
2. In Chrome: no card before the first workout; then ideas from the trained muscle group only, Shuffle, Equipment, the
   Exercise page, an exercise gone from the card once done, one done 40 days ago, and Never tried.

Build a TEST build and serve it first (see check-change-exercise.py), then once per size:
    GYM_BASE=http://localhost:8343 python3 scripts/check-fresh-ideas.py phone 1 [folder for screenshots]
"""
import asyncio, os, re, shutil, subprocess, sys, tempfile

from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
TEST = 'home/fresh-ideas.test'
BASE = os.environ.get('GYM_BASE', 'http://localhost:8343')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
DAY = 86_400_000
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
    out = tempfile.mkdtemp(prefix='gym-fresh-')
    try:
        r = subprocess.run(['node', os.path.join(ROOT, 'node_modules/typescript/bin/tsc'), '--target', 'es2022', '--module', 'commonjs', '--noCheck', '--ignoreConfig',
                            '--skipLibCheck', '--rootDir', SRC, '--outDir', out, os.path.join(SRC, TEST + '.ts')], capture_output=True, text=True, cwd=ROOT)
        ok(r.returncode == 0, 'compile failed: ' + r.stdout[-1500:])
        for zone in ('UTC', 'America/Los_Angeles', 'Pacific/Auckland', 'Asia/Kolkata', 'America/New_York'):
            r = subprocess.run(['node', '--test', '--test-reporter=tap', os.path.join(out, TEST + '.js')], capture_output=True, text=True, env={**os.environ, 'TZ': zone})
            got = int((re.search(r'^# pass (\d+)', r.stdout, re.M) or [0, 0])[1])
            checks += got
            ok(r.returncode == 0 and got > 0, f'unit tests in {zone}:\n' + r.stdout[-3000:])
    finally:
        shutil.rmtree(out, ignore_errors=True)


async def run(size, reps, shots):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox'], executable_path=os.environ.get('GYM_CHROME') or None, channel=None if os.environ.get('GYM_CHROME') else 'chrome')
        errs = []
        for _ in range(reps):
            ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if shots else 1)
            # The first workout is done 40 days ago: the page's clock is moved, not the machine's.
            await ctx.add_init_script(f"if (!localStorage.getItem('check-now')) {{ const real = Date.now.bind(Date), D = Date; window.Date = class extends D {{ constructor(...a) {{ a.length ? super(...a) : super(real() - {40 * DAY}); }} static now() {{ return real() - {40 * DAY}; }} }}; }}")
            pg = await ctx.new_page()
            pg.set_default_timeout(6000)
            pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            seen = lambda tid: pg.locator(f'[data-testid="{tid}"]').locator('visible=true')

            async def tap(tid):
                await seen(tid).last.click()
                await pg.wait_for_timeout(300)

            async def go(path):
                await pg.goto(BASE + path, wait_until='networkidle')
                await pg.wait_for_timeout(600)

            home = lambda: go('/?save=on&history=0&noAds=1')
            async def ideas(): return await pg.evaluate("""() => [...document.querySelectorAll('[data-testid="fresh-ideas-list"] [role="button"]')].filter(e => e.offsetParent)
                .map(e => ({ id: e.dataset.testid.slice(11), says: e.getAttribute('aria-label') }))""")

            async def shot(name, tid=None):
                if tid: await seen(tid).last.evaluate("e => e.scrollIntoView({block: 'center'})"); await pg.wait_for_timeout(500)
                if shots: await pg.screenshot(path=os.path.join(shots, f'{name}-{size}.png'))

            async def train(ids, one_set=True):
                await go('/pick-exercises?save=on&history=0&selected=Chest&step=exercises&noAds=1')
                for id in ids:
                    await seen('find-exercise').last.fill(id.replace('-', ' ')); await pg.wait_for_timeout(300)
                    await tap(f'ex-pick-{id}')
                await tap('lets-go'); await pg.wait_for_timeout(300)
                for _id in ids:
                    if one_set: await tap('set-tick-1')
                    if _id != ids[-1]: await tap('next-exercise')
                await tap('finish-workout'); await pg.wait_for_timeout(1000)

            await home()
            ok(await seen('home-lists').count() == 1 and not await seen('fresh-ideas').count(), f'{size} the card shows before the first workout')
            await train(['barbell-bench-press'])
            await pg.evaluate("localStorage.setItem('check-now', '1')")
            await home()
            first = await ideas()
            ok(len(first) == 5 and first[0]['id'] == 'barbell-bench-press' and 'Not done in 40 days' in first[0]['says'], f'{size} done 40 days ago does not lead: {first}')
            ok(all('Chest' in i['says'] for i in first) and all('Never tried' in i['says'] for i in first[1:]), f'{size} ideas outside the trained group: {first}')
            lists, card = await seen('home-lists').bounding_box(), await seen('fresh-ideas').bounding_box()
            ok(card['y'] >= lists['y'] + lists['height'], f'{size} the card is not below the lists')
            await shot('1-home', 'fresh-ideas')

            # Shuffle and Equipment.
            picks = set()
            for _i in range(4):
                await tap('fresh-ideas-shuffle')
                now = await ideas(); picks.add(tuple(i['id'] for i in now))
                ok(len(now) == 5 and all('Chest' in i['says'] for i in now), f'{size} after Shuffle: {now}')
            ok(len(picks) >= 3, f'{size} Shuffle gives the same ideas: {picks}')
            await tap('fresh-ideas-equipment'); await tap('fresh-ideas-equipment-2')
            cable = await ideas()
            ok(len(cable) == 5 and 'Cable' in cable[0]['says'] and cable != first, f'{size} Cable: {cable}')

            # An idea opens its page, where it can be added; done once, it leaves the card.
            idea = cable[0]['id']
            await tap(f'fresh-idea-{idea}')
            await pg.wait_for_timeout(700)
            ok(await seen('view-add').count() == 1, f'{size} {idea} does not open with Add it to today’s workout')
            await shot('2-idea')
            await tap('view-add')
            if await seen('workout-start').count(): await tap('workout-start')
            await tap('set-tick-1'); await tap('finish-workout'); await pg.wait_for_timeout(1000)
            await home()
            await tap('fresh-ideas-equipment'); await tap('fresh-ideas-equipment-2')
            ok(idea not in [i['id'] for i in await ideas()], f'{size} {idea} is still an idea after it was done')

            # Never tried, on Pick exercises: a filter like the others.
            await go('/pick-exercises?save=on&history=0&selected=Chest&step=exercises&noAds=1')
            async def left(): return await seen('exercise-list').last.locator('[data-testid^="ex-pick-"]').evaluate_all("l => l.map(e => e.dataset.testid.slice(8))")
            ok('barbell-bench-press' in await left(), f'{size} the list starts without Barbell Bench Press')
            await tap('filters-toggle'); await tap('never-tried')
            listed = await left()
            ok(len(listed) == 40 and 'barbell-bench-press' not in listed and idea not in listed, f'{size} Never tried: {listed[:5]}')
            await shot('3-never-tried')
            await seen('find-exercise').last.fill('barbell bench press'); await pg.wait_for_timeout(400)
            found = await left()
            ok(found and 'barbell-bench-press' not in found, f'{size} Never tried with a search: {found[:5]}')
            await tap('find-clear'); await tap('never-tried')
            ok('barbell-bench-press' in await left(), f'{size} Never tried off does not bring it back')
            ok(await pg.evaluate('document.documentElement.scrollWidth <= innerWidth'), f'{size} the page scrolls sideways')
            await ctx.close()
        ok(not errs, f'{size} page errors: {errs[:3]}')
        await b.close()


if __name__ == '__main__':
    size = sys.argv[1] if len(sys.argv) > 1 else 'phone'
    reps = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    unit_tests()
    asyncio.run(run(size, reps, sys.argv[3] if len(sys.argv) > 3 else None))
    print(f'{checks} checks, {len(fails)} failed')
    sys.exit(1 if fails else 0)
