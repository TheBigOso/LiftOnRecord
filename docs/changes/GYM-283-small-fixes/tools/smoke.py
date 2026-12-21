"""Quick look at the six small fixes (GYM-283, GYM-279, GYM-906, GYM-281), one pass per size.
Usage: GYM_BASE=http://localhost:9550 python3 smoke.py
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:9550')
SIZES = {'phone': (390, 844), 'tablet820': (820, 1180), 'desktop': (1440, 900), 'narrow': (320, 700)}
W = '/workout?exercises=barbell-bench-press,close-grip-dumbbell-press,dumbbell-floor-fly,dumbbell-pendlay-row&noAds=1'
NINE = '/workout?selected=Chest,Back,Shoulders,Arms,Legs,Glutes,Core,Cardio,Stretching&exercises=barbell-bench-press&noAds=1'
PICK = '/pick-exercises?selected=Chest,Back&step=exercises&noAds=1'
out = []


def ok(c, msg):
    out.append(('ok ' if c else 'FAIL ') + msg)


async def msg(pg):
    for e in reversed(await pg.query_selector_all('[data-testid="sets-message"]')):
        if await e.is_visible():
            return (await e.inner_text()).strip()
    return None


async def row1(pg):
    e = await pg.query_selector('[data-testid="set-numbers-1"]')
    return (await e.inner_text()).strip() if e else None


async def typein(pg, tid, value):
    e = await pg.query_selector(f'[data-testid="{tid}"]')
    await e.scroll_into_view_if_needed(); await e.click(); await e.fill(value); await e.press('Enter')
    await pg.wait_for_timeout(250)


async def one(pg, size):
    await pg.goto(BASE + W, wait_until='networkidle'); await pg.wait_for_timeout(900)
    e = await pg.query_selector('[data-testid="set-1"]')
    await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(300)
    await typein(pg, 'set-reps-1', '1000')
    ok(await msg(pg) == 'The most is 999 reps', f'{size}: 1000 reps message is {await msg(pg)!r}')
    await typein(pg, 'set-reps-1', '999')
    ok((await row1(pg)).endswith('999') and await msg(pg) is None, f'{size}: after 999 reps row {await row1(pg)!r} message {await msg(pg)!r}')
    await typein(pg, 'set-weight-1', '-5')
    ok(await msg(pg) == 'Weight cannot be below zero.', f'{size}: minus weight message is {await msg(pg)!r}')
    await typein(pg, 'set-reps-1', '-3')
    ok(await msg(pg) == 'Reps cannot be below zero.', f'{size}: minus reps message is {await msg(pg)!r}')
    await typein(pg, 'set-weight-1', '135')
    ok((await row1(pg)).startswith('135 lb') and await msg(pg) is None, f'{size}: after 135 lb row {await row1(pg)!r} message {await msg(pg)!r}')

    await pg.goto(BASE + NINE, wait_until='networkidle'); await pg.wait_for_timeout(800)
    line = await pg.evaluate("""() => { const e = [...document.querySelectorAll('[data-testid="today-plan-line"]')].find(x => x.offsetParent !== null);
      return e ? {text: e.innerText.trim(), clipped: e.scrollHeight > e.clientHeight + 1} : null; }""")
    ok(line and line['text'] == 'Today: Chest, Back, Shoulders, Arms, Legs, Glutes, Core, Cardio and Stretching', f'{size}: nine groups line {line}')
    ok(line and not line['clipped'], f'{size}: nine groups line cut off {line}')
    ok(await pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), f'{size}: nine groups sideways scroll')

    await pg.goto(BASE + PICK, wait_until='networkidle'); await pg.wait_for_timeout(900)
    pick = await pg.evaluate("""() => { const t = (s) => { const e = [...document.querySelectorAll(s)].find(x => x.offsetParent !== null); return e ? e.innerText.trim() : null; };
      return {groups: t('[data-testid="today-groups"]'), back: t('[data-testid="back-to-groups"]')}; }""")
    ok(pick['groups'] == 'Chest and Back', f'{size}: pick list groups {pick["groups"]!r}')
    ok(pick['back'] == 'Back to muscle groups', f'{size}: pick list button {pick["back"]!r}')

    # The Not trained lately Show all button has an accessible name, on Home and on Stats.
    for page, q in (('home', '/?plan=free&noAds=1'), ('stats', '/stats?plan=free&noAds=1')):
        await pg.goto(BASE + q, wait_until='networkidle'); await pg.wait_for_timeout(900)
        got = await pg.evaluate("""() => { const e = [...document.querySelectorAll('[data-testid="not-trained-more"]')].find(x => x.offsetParent !== null);
          return e ? {label: (e.getAttribute('aria-label') || '').trim(), text: e.innerText.trim()} : null; }""")
        ok(got is None or bool(got['label']), f'{size} {page}: Show all label {got}')


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox'])
        for size, (w, h) in SIZES.items():
            pg = await b.new_page(viewport={'width': w, 'height': h})
            try:
                await one(pg, size)
            except Exception as err:  # noqa: BLE001
                ok(False, f'{size}: {err}')
            await pg.close()
        await b.close()
    bad = [l for l in out if l.startswith('FAIL')]
    print('\n'.join(out))
    print(json.dumps({'checks': len(out), 'failed': len(bad)}))
    sys.exit(1 if bad else 0)

asyncio.run(main())
