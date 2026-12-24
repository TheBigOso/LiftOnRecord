"""Checks the newest-bar highlight on the Stats charts (GYM-33.2) in a real browser.

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8105
Then run, once per size, with how many times to repeat:
    GYM_BASE=http://localhost:8105 python3 scripts/check-stats-latest-bar.py phone 1

What it checks (stand-in data: ?plan=pro&finished=some gives Barbell Bench Press yesterday and today):
- One exercise over the last 7 days: two bars, the older grey and the newest (today, on the right) bright orange,
  the newest value and label white, the legend shows a grey square for the bars and an orange "Orange: newest session",
  the newest bar says "newest" to a screen reader and the chart summary names it.
- The "Weight moved, by exercise" chart (hidden since GYM-359, so the check opens with ?slim=off) is not a chart over time, so every bar there stays orange and there is no
  newest legend.
- A single session (1 day) keeps its one bar orange with no newest legend.
Prints the number of checks and every failure.
"""
import os, sys, json, asyncio
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8105')
SIZES = {'phone': (390, 844), 'tablet': (1024, 768), 'desktop': (1440, 900)}
ROOT = '[data-testid="screen-6"]'
ORANGE = 'rgb(255, 122, 26)'
GREY = 'rgb(107, 107, 107)'
WHITE = 'rgb(255, 255, 255)'
fails = []; checks = 0


def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)


async def visible_all(pg, tid):
    return await pg.evaluate(f"""()=>[...document.querySelectorAll('{ROOT} [data-testid="{tid}"]')].filter(e=>e.getBoundingClientRect().width>0)
      .map(e=>({{bg:getComputedStyle(e).backgroundColor,color:getComputedStyle(e).color,text:e.innerText.trim(),label:e.getAttribute('aria-label')||''}}))""")


async def click(pg, tid):
    await pg.click(f'{ROOT} [data-testid="{tid}"] >> visible=true'); await pg.wait_for_timeout(250)


async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        for rep in range(reps):
            await pg.goto(BASE + '/stats?plan=pro&finished=some&slim=off', wait_until='networkidle'); await pg.wait_for_timeout(700)
            # total workout: not over time, every bar orange, no newest legend
            fills = await visible_all(pg, 'stats-chart-bar-fill')
            ok(len(fills) >= 2 and all(f['bg'] == ORANGE for f in fills), f'{size} total chart bars not all orange {[f["bg"] for f in fills]}')
            ok(not await visible_all(pg, 'stats-chart-legend-latest'), f'{size} total chart shows the newest legend')
            # one exercise, today only: one bar, orange, no split
            await click(pg, 'stats-show-for'); await click(pg, 'stats-show-for-barbell-bench-press')
            fills = await visible_all(pg, 'stats-chart-bar-fill')
            ok(len(fills) == 1 and fills[0]['bg'] == ORANGE, f'{size} single session bar {fills}')
            ok(not await visible_all(pg, 'stats-chart-legend-latest'), f'{size} single session shows the newest legend')
            # one exercise, last 7 days: yesterday grey, today orange
            await click(pg, 'stats-stop-7d')
            fills = await visible_all(pg, 'stats-chart-bar-fill')
            ok([f['bg'] for f in fills] == [GREY, ORANGE], f'{size} 7d bar colours {[f["bg"] for f in fills]}')
            vals = await visible_all(pg, 'stats-chart-value')
            ok(len(vals) == 2 and vals[1]['color'] == WHITE and vals[0]['color'] != WHITE, f'{size} value colours {[v["color"] for v in vals]}')
            labels = await visible_all(pg, 'stats-chart-label')
            ok(len(labels) == 2 and labels[1]['color'] == WHITE and labels[0]['color'] != WHITE, f'{size} label colours {[l["color"] for l in labels]}')
            bars = await visible_all(pg, 'stats-chart-bar')
            ok(len(bars) == 2 and bars[1]['label'].endswith(', newest') and not bars[0]['label'].endswith(', newest'), f'{size} spoken labels {[x["label"] for x in bars]}')
            legend = await visible_all(pg, 'stats-chart-legend-latest')
            ok(len(legend) == 1 and legend[0]['text'] == 'Orange: newest session', f'{size} newest legend {legend}')
            square = await visible_all(pg, 'stats-chart-legend-bars')
            ok(len(square) == 1 and square[0]['bg'] == GREY, f'{size} bars legend square {square}')
            summary = await pg.evaluate(f"""()=>[...document.querySelectorAll('{ROOT} [data-testid="stats-chart"] [role="img"]')].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.getAttribute('aria-label'))[0]||''""")
            ok(summary.endswith(f'Newest: {labels[1]["text"] if len(labels) == 2 else "?"}.'), f'{size} summary {summary[-60:]!r}')
            ok(await pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), f'{size} sideways scroll')
        ok(not errs, f'{size} page errors {errs[:3]}')
        await b.close()


async def main():
    size = sys.argv[1]; reps = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    await run(size, reps)
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))

asyncio.run(main())
