"""Proof pictures for the small fixes. Usage: GYM_BASE=http://localhost:9550 python3 shots.py <out folder>"""
import asyncio, os, sys
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:9550')
OUT = sys.argv[1]
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900), 'narrow320': (320, 700)}
W = '/workout?exercises=barbell-bench-press,close-grip-dumbbell-press,dumbbell-floor-fly,dumbbell-pendlay-row&noAds=1'
NINE = '/workout?selected=Chest,Back,Shoulders,Arms,Legs,Glutes,Core,Cardio,Stretching&exercises=barbell-bench-press&noAds=1'
PICK = '/pick-exercises?selected=Chest,Back&step=exercises&noAds=1'


async def typein(pg, tid, value):
    e = await pg.query_selector(f'[data-testid="{tid}"]')
    await e.scroll_into_view_if_needed(); await e.click(); await e.fill(value); await e.press('Enter')
    await pg.wait_for_timeout(300)


async def shot(pg, name):
    await pg.screenshot(path=os.path.join(OUT, name))


async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox'])
        for size, (w, h) in SIZES.items():
            pg = await b.new_page(viewport={'width': w, 'height': h})
            await pg.goto(BASE + W, wait_until='networkidle'); await pg.wait_for_timeout(900)
            e = await pg.query_selector('[data-testid="set-1"]')
            await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(300)
            await typein(pg, 'set-reps-1', '1000')
            await shot(pg, f'{size}-1-too-many-reps.png')
            await typein(pg, 'set-reps-1', '999')
            await shot(pg, f'{size}-2-good-number-no-old-line.png')
            await typein(pg, 'set-weight-1', '-5')
            await shot(pg, f'{size}-3-minus-weight-message.png')
            await pg.goto(BASE + NINE, wait_until='networkidle'); await pg.wait_for_timeout(800)
            await shot(pg, f'{size}-4-nine-groups.png')
            await pg.goto(BASE + PICK, wait_until='networkidle'); await pg.wait_for_timeout(900)
            await shot(pg, f'{size}-5-pick-exercises-wording.png')
            await pg.goto(BASE + '/?plan=free&noAds=1', wait_until='networkidle'); await pg.wait_for_timeout(900)
            el = await pg.query_selector('[data-testid="not-trained"]')
            if el:
                await el.scroll_into_view_if_needed(); await pg.wait_for_timeout(300)
                await el.screenshot(path=os.path.join(OUT, f'{size}-6-not-trained-card.png'))
            await pg.close()
        await b.close()
    print('pictures in', OUT)

asyncio.run(main())
