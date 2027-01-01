"""Checks the body weight on Profile in a build a person uses (GYM-361): nothing is shown until a weight is logged, a
logged weight is still there after the app closes, and a copy saved before weights were kept still gives its workouts.

Build a NORMAL build (not a test build: that one has the sample weigh-ins) and serve it first:
    npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8361
Then run, once per size, with how many times to repeat:
    GYM_BASE=http://localhost:8361 python3 scripts/check-weigh-in.py phone 1
Optional third argument: a folder to write screenshots into.
Prints the number of checks and every failure.
"""
import asyncio
import datetime
import json
import os
import sys

from playwright.async_api import async_playwright

from keep_typed import keep_typed

BASE = os.environ.get('GYM_BASE', 'http://localhost:8361')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
ROOT = '[data-testid="screen-9"]'
# The web keeps small values together under one key, and the saved copy is text inside it (src/sync/store/kv-store.ts).
META = 'gymbro.save.meta'

checks = 0
fails = []


def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg)


async def profile(pg):
    """Opens Profile from scratch: a full document load, which on the web is closing and reopening the app."""
    await pg.goto(BASE + '/profile', wait_until='networkidle')
    await pg.wait_for_selector(f'{ROOT} [data-testid="latest-weigh-in"]')


async def latest(pg):
    return (await pg.inner_text(f'{ROOT} [data-testid="latest-weigh-in"]')).strip()


async def points(pg):
    return await pg.locator(f'{ROOT} [data-testid="trend-point"]').count()


async def log(pg, value):
    await pg.fill(f'{ROOT} [data-testid="weight-box"]', value)
    await pg.click(f'{ROOT} [data-testid="log-weight"]')
    await keep_typed(pg, 'log-weight')
    await pg.wait_for_timeout(700)  # past the 200 ms the saving waits


async def shot(pg, shots, name):
    if shots:
        await pg.locator(f'{ROOT} [data-testid="card-body"]').screenshot(path=os.path.join(shots, name + '.png'))


async def run(size, reps, shots):
    w, h = SIZES[size]
    d = datetime.date.today()
    today = f"{d.day} {d.strftime('%b')} {d.year}"
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        for rep in range(reps):
            keep = shots if rep == 0 else ''
            ctx = await b.new_context(viewport={'width': w, 'height': h})
            pg = await ctx.new_page()
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:200]))

            # 1 nothing logged: no weight, no date, no chart, in lb and in kg
            await profile(pg)
            for unit in ('kg', 'lb'):
                await pg.click(f'{ROOT} [data-testid="units-{unit}"]')
                ok(await latest(pg) == 'No weigh-ins yet', f'{size} {unit} with nothing logged: {await latest(pg)!r}')
                ok(await points(pg) == 0, f'{size} {unit} chart points with nothing logged')
                ok(await pg.locator(f'{ROOT} [data-testid="trend-empty"]').is_visible(), f'{size} {unit} no empty chart message')
            await shot(pg, keep, f'nothing-logged-{size}')

            # 2 a refused weight logs nothing
            await log(pg, '0')
            ok(await latest(pg) == 'No weigh-ins yet', f'{size} a refused weight was logged: {await latest(pg)!r}')

            # 3 a logged weight shows with today's date, and is still there after the app closes
            await log(pg, '204.5')
            want = f'Latest weigh-in: 204.5 lb on {today}'
            ok(await latest(pg) == want, f'{size} after logging: {await latest(pg)!r}')
            await profile(pg)
            ok(await latest(pg) == want, f'{size} after reopening: {await latest(pg)!r}')
            ok(await points(pg) == 1, f'{size} {await points(pg)} chart points after reopening, not 1')
            await shot(pg, keep, f'after-reopening-{size}')
            await log(pg, '203')
            await profile(pg)
            ok(await points(pg) == 2, f'{size} {await points(pg)} chart points after a second weigh-in, not 2')

            # 4 a copy from before weights were kept, with a real workout in it: the workout stays, no weight appears
            finished = [{'name': 'Leg day', 'groups': ['Legs'], 'finishedAt': 1766000000000,
                         'exercises': [{'id': 'push-up', 'name': 'Push-up', 'sets': [{'weight': 0, 'reps': 15, 'done': True}]}]}]
            await pg.goto(BASE + '/favicon.ico')
            await pg.evaluate("""([key, finished])=>{const m=JSON.parse(localStorage[key]);const c=JSON.parse(m.loop);
                delete c.weighIns;c.workout.finished=finished;m.loop=JSON.stringify(c);localStorage[key]=JSON.stringify(m)}""", [META, finished])
            await profile(pg)
            ok(await latest(pg) == 'No weigh-ins yet', f'{size} an older copy shows {await latest(pg)!r}')
            await log(pg, '210')
            copy = json.loads(json.loads(await pg.evaluate('(key)=>localStorage[key]', META))['loop'])
            ok(copy['workout']['finished'] == finished, f'{size} the workout in an older copy changed')
            ok(len(copy.get('weighIns', [])) == 1, f'{size} the older copy did not take the new weight')
            ok(not errs, f'{size} page errors: {errs[:3]}')
            await ctx.close()
        await b.close()


size = sys.argv[1] if len(sys.argv) > 1 else 'phone'
reps = int(sys.argv[2]) if len(sys.argv) > 2 else 1
asyncio.run(run(size, reps, sys.argv[3] if len(sys.argv) > 3 else ''))
print(f'{size}: {checks} checks, {len(fails)} failures')
for f in fails:
    print(' -', f)
sys.exit(1 if fails else 0)
