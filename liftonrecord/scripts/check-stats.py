"""Checks Stats, screen 6 (GYM-144 wave 1: GYM-10, GYM-65, GYM-76, GYM-94, GYM-139 to GYM-146) in a real browser.

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8105
Then run, once per size, with how many times to repeat:
    GYM_BASE=http://localhost:8105 python3 scripts/check-stats.py phone 1
Test-only address parts: ?plan=pro, ?history=0, ?finished=some (two sets unchecked) or ?finished=all, &from=finish.
Prints the number of checks and every failure.
"""
import os
import asyncio, sys, json, datetime
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8105')
SIZES = {'phone': (390, 844), 'narrow': (320, 700), 'tablet': (1024, 768), 'desktop': (1440, 900), 'tablet820': (820, 1180)}
# tablet820: the away-brief tablet size (820x1180); 'tablet' keeps the script's own 1024x768.
STOPS = ['1d', '7d', '30d', '90d', '180d', '275d', '1y', '2y', '3y', '4y', '5y']
SPOKEN = ['Today', 'Last 7 days', 'Last 30 days', 'Last 90 days', 'Last 180 days', 'Last 275 days', 'Last year', 'Last 2 years', 'Last 3 years', 'Last 4 years', 'Last 5 years']
ROOT = '[data-testid="screen-6"]'
fails = []; checks = 0


def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)


def day(days_ago, fmt):
    d = datetime.date.today() - datetime.timedelta(days=days_ago)
    wd = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][d.weekday()]
    mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.month - 1]
    return f'{wd} {mon} {d.day}' if fmt == 'long' else f'{mon} {d.day}'


async def el(pg, tid, wait=2500):
    waited = 0
    while True:
        for e in reversed(await pg.query_selector_all(f'{ROOT} [data-testid="{tid}"]')):
            if await e.is_visible(): return e
        if waited >= wait: return None
        await pg.wait_for_timeout(120); waited += 120


async def shown(pg, tid, wait=2500): return (await el(pg, tid, wait)) is not None
async def absent(pg, tid): return (await el(pg, tid, 300)) is None


async def click(pg, tid):
    e = await el(pg, tid)
    if not e: return False
    await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(300); return True


async def text(pg, tid):
    e = await el(pg, tid)
    return (await e.inner_text()).strip() if e else None


async def attr(pg, tid, a):
    e = await el(pg, tid)
    return await e.get_attribute(a) if e else None


async def count(pg, tid):
    return await pg.evaluate("""(t)=>[...document.querySelectorAll('[data-testid="screen-6"] [data-testid="'+t+'"]')].filter(e=>e.getBoundingClientRect().width>0).length""", tid)


async def tiles(pg):
    return await pg.evaluate("""()=>Object.fromEntries([...document.querySelectorAll('[data-testid="screen-6"] [data-testid^="stats-tile-"]')].filter(e=>e.getBoundingClientRect().width>0).map(e=>[e.dataset.testid.slice(11),e.innerText.split('\\n').pop().trim()]))""")


async def texts(pg, tid):
    return await pg.evaluate("""(t)=>[...document.querySelectorAll('[data-testid="screen-6"] [data-testid="'+t+'"]')].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.innerText.trim())""", tid)


async def line_clear(pg):
    # Every reps dot and line segment and its value label must keep clear of every bar value label.
    return await pg.evaluate("""()=>{const q=t=>[...document.querySelectorAll('[data-testid="screen-6"] [data-testid="'+t+'"]')].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.getBoundingClientRect());
      const band=q('stats-chart-line-band')[0];const marks=[...q('stats-chart-dot'),...q('stats-chart-dot-label')];
      const vals=q('stats-chart-value');const hit=(a,b)=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom;
      const over=marks.filter(m=>vals.some(v=>hit(m,v))).length;const outside=band?marks.filter(m=>m.top<band.top-1||m.bottom>band.bottom+1).length:-1;
      const lowest=band?Math.min(...vals.map(v=>v.top))>=band.bottom-1:false;return {over,outside,lowest}}""")


async def path(pg): return await pg.evaluate('location.pathname')


async def on(pg, p, wait=3000):
    waited = 0
    while await path(pg) != p:
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120
    return True


# Everyone reads as Pro while GYM-278 is on, so the Free checks ask for the Free plan in the address (GYM-279 validation, failure 1).
FREE = '?plan=free'


async def go(pg, q='', slim_off=True):
    # Everyone is Pro for now (GYM-289), so an address that names no plan is checked as the hidden Free plan (#936).
    if 'plan=' not in q and 'proEnds=' not in q: q = (q + '&' if q else '?') + 'plan=free'
    # The slim app (GYM-314) hides the Leaderboard, the Go Pro screen and the Share to friends toggle. Nothing was
    # deleted, so these pages open with ?slim=off by default and everything this check was written for is still
    # checked. Section 0b below checks the slim app's own Stats page, where none of it shows.
    if slim_off and 'slim=' not in q: q += ('&' if '?' in q else '?') + 'slim=off'
    await pg.goto(BASE + '/stats' + q, wait_until='networkidle'); await pg.wait_for_timeout(700)


async def layout(pg, label):
    ok(await pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), f'{label}: sideways scroll')
    small = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-6"] [role="button"],[data-testid="screen-6"] [role="switch"],[data-testid="screen-6"] [role="slider"],[data-testid="screen-6"] button')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.width<43.5||r.height<43.5)}).map(e=>(e.dataset.testid||e.innerText)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height))""")
    ok(not small, f'{label}: touch targets under 44 px {small[:5]}')
    unnamed = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-6"] [role="button"],[data-testid="screen-6"] [role="switch"],[data-testid="screen-6"] [role="slider"],[data-testid="screen-6"] textarea,[data-testid="screen-6"] input')].filter(e=>e.getBoundingClientRect().width>0&&!(e.getAttribute('aria-label')||'').trim()).map(e=>e.dataset.testid||e.tagName)""")
    ok(not unnamed, f'{label}: controls with no accessible name {unnamed[:5]}')
    cut = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-6"] [dir]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&e.children.length===0&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).textOverflow!=='ellipsis'}).map(e=>e.innerText.slice(0,30))""")
    ok(not cut, f'{label}: text cut off {cut[:5]}')
    dash = await pg.evaluate("""()=>{const t=document.querySelector('[data-testid="screen-6"]').innerText;return /[\\u2013\\u2014\\u00a7]/.test(t)}""")
    ok(not dash, f'{label}: an em or en dash or the section symbol in the text')


async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
        desktop = w > 1024
        for rep in range(reps):
            # 0 The default is everyone Pro (GYM-289): Stats opens with no locked card
            await pg.goto(BASE + '/stats', wait_until='networkidle'); await pg.wait_for_timeout(700)
            ok(await absent(pg, 'stats-locked'), f'{size} default (everyone Pro): locked card shows')
            ok(await shown(pg, 'stats-range'), f'{size} default (everyone Pro): no range buttons')
            # 0b The slim app (GYM-314): no Leaderboard button, no Leaderboard lock, no Share to friends toggle,
            # and the summary's Done reads "Done" and goes Home (GYM-145).
            await go(pg, '?plan=pro&finished=some&from=finish', slim_off=False)
            for t in ('open-7', 'leaderboard-locked', 'stats-share'):
                ok(await absent(pg, t), f'{size} the slim app still shows {t} on Stats')
            ok((await text(pg, 'stats-done')) == 'Done', f'{size} the summary Done reads {await text(pg, "stats-done")!r}')
            # 0c GYM-359: Total workout shows a line for each exercise, a dot for each time in the range, in its own color
            ok(await shown(pg, 'stats-lines') and await absent(pg, 'stats-chart'), f'{size} the progress lines did not replace the bars')
            async def dots():
                return await pg.evaluate("""()=>{const o={};for(const e of document.querySelectorAll('[data-testid="screen-6"] [data-testid^="stats-lines-dot-"]')){if(!e.getBoundingClientRect().width)continue;const k=e.dataset.testid.slice(16);(o[k]??=[]).push(getComputedStyle(e).backgroundColor)}return o}""")
            d1 = await dots()
            ok({k: len(v) for k, v in d1.items()} == {'barbell-bench-press': 1, 'dumbbell-bench-press': 1}, f'{size} 1d dots {d1}')
            ok('Bodyweight' in (await text(pg, 'stats-lines-legend-push-up') or ''), f'{size} push-up is not named as bodyweight')
            ok('Done once, 165 lb' in (await text(pg, 'stats-lines-legend-barbell-bench-press') or ''), f'{size} bench 1d reads {await text(pg, "stats-lines-legend-barbell-bench-press")!r}')
            counts = []
            for s in ('7d', '30d', '90d', '5y'):
                await click(pg, f'stats-stop-{s}'); d = await dots(); counts.append(len(d.get('barbell-bench-press', [])))
                ok(len({c for v in d.values() for c in v}) == len(d), f'{size} {s} lines share a color {d}')
                ok(d['barbell-bench-press'][0] == d1['barbell-bench-press'][0], f'{size} {s} bench changed color')
                ok(f'Done {counts[-1]} times' in (await text(pg, 'stats-lines-legend-barbell-bench-press') or ''), f'{size} {s} dots and words differ: {counts[-1]}')
            ok(counts[0] >= 2 and counts == sorted(counts), f'{size} bench dots by range {counts}')
            await layout(pg, f'{size} progress lines')
            await click(pg, 'stats-stop-1d')
            await click(pg, 'stats-done'); ok(await on(pg, '/'), f'{size} the slim app Done went to {await path(pg)} not Home')
            await go(pg, '?plan=free&finished=some&from=finish', slim_off=False)
            ok(await absent(pg, 'leaderboard-locked'), f'{size} the slim app still shows the Leaderboard lock on the Free summary')

            # 1 Free from the menu: the locked card only, Go Pro opens Go Pro, back goes Home
            await go(pg, FREE)
            ok(await shown(pg, 'stats-locked'), f'{size} free: no locked card')
            for t in ('stats-show-for', 'stats-range', 'stats-tiles', 'stats-chart', 'stats-table', 'stats-score', 'stats-free-summary', 'stats-done', 'leaderboard-locked'):
                ok(await absent(pg, t), f'{size} free from the menu shows {t}')
            txt = await pg.evaluate("document.querySelector('[data-testid=\"screen-6\"]').innerText")
            ok(' lb' not in txt and ' kg' not in txt, f'{size} free locked card shows numbers')
            await layout(pg, f'{size} free locked')
            ok(await click(pg, 'stats-locked-go-pro') and await on(pg, '/go-pro'), f'{size} free Go Pro went to {await path(pg)}')
            await go(pg, FREE)
            ok(await shown(pg, 'open-7'), f'{size} test-only open-7 missing')
            await click(pg, 'open-7'); ok(await on(pg, '/leaderboard'), f'{size} open-7 went to {await path(pg)}')
            await go(pg, FREE)
            # 1b Free who has never done a workout: No workouts yet with Start workout, not the locked card (Ryan, 2026-12-07)
            await go(pg, FREE + '&history=0')
            ok(await shown(pg, 'stats-empty') and 'No workouts yet' in (await text(pg, 'stats-empty') or ''), f'{size} free never trained: no empty Stats')
            ok(await absent(pg, 'stats-locked'), f'{size} free never trained shows the locked card')
            ok(await shown(pg, 'stats-start-workout'), f'{size} free never trained: no Start workout')
            await layout(pg, f'{size} free empty')
            await click(pg, 'stats-start-workout'); ok(await on(pg, '/'), f'{size} free Start workout went to {await path(pg)}')
            await go(pg, FREE)
            back = await pg.query_selector('[data-testid="back-button"]')
            if back and await back.is_visible():
                await back.click(); ok(await on(pg, '/'), f'{size} back button went to {await path(pg)}')

            # 2 Pro from the menu with no workout today: the last finished workout (stand-in history, yesterday)
            await go(pg, '?plan=pro')
            ok((await text(pg, 'stats-date')) == f'Your last workout, {day(1, "long")}', f'{size} pro date line reads {await text(pg, "stats-date")!r}')
            ok((await text(pg, 'stats-workout-name') or '').endswith(day(1, 'short')), f'{size} workout name {await text(pg, "stats-workout-name")!r}')
            for t in ('stats-finish-up', 'stats-done', 'stats-left-off', 'stats-locked'):
                ok(await absent(pg, t), f'{size} pro from the menu shows {t}')
            ok((await attr(pg, 'stats-show-for', 'aria-label')) == 'Show stats for: Total workout', f'{size} drop-down opens on {await attr(pg, "stats-show-for", "aria-label")}')
            ok((await text(pg, 'stats-range-word')) == 'That day', f'{size} range word {await text(pg, "stats-range-word")!r}')
            ok((await attr(pg, 'stats-stop-1d', 'aria-pressed')) == 'true', f'{size} slider does not open on 1d')
            t = await tiles(pg)
            ok(set(t) == {'moved', 'workouts', 'sets', 'time'}, f'{size} total tiles {t}')
            ok(t.get('workouts') == '1' and t.get('sets') == '7', f'{size} 1d tiles {t}')
            ok(await count(pg, 'stats-chart-bar') == 2, f'{size} chart bars {await count(pg, "stats-chart-bar")}')
            ok(await count(pg, 'stats-chart-dot') == 2, f'{size} reps line dots {await count(pg, "stats-chart-dot")}')
            # 2 the reps line keeps clear of the bar labels and has its own labels
            lc = await line_clear(pg)
            ok(lc['over'] == 0 and lc['outside'] == 0 and lc['lowest'], f'{size} reps line on the bar labels {lc}')
            ok((await texts(pg, 'stats-chart-dot-label')) == ['32', '45'], f'{size} reps labels {await texts(pg, "stats-chart-dot-label")}')
            legend = await text(pg, 'stats-chart') or ''
            ok('Line: reps' in legend and 'Bars: weight moved (lb)' in legend, f'{size} chart legend {legend[:80]!r}')
            # 3 bar label and tile use the same number formatting
            vals = await texts(pg, 'stats-chart-value')
            ok(vals[:1] == [t.get('moved', '').removesuffix(' lb')] and vals[1:] == ['0'], f'{size} bar labels {vals} vs tile {t.get("moved")}')
            ok(await shown(pg, 'stats-row-barbell-bench-press') and await shown(pg, 'stats-row-push-up'), f'{size} table rows missing')
            ok(await shown(pg, 'stats-score-moved') and await shown(pg, 'stats-score-ratio'), f'{size} score card missing')
            ok(await shown(pg, 'stats-save-card'), f'{size} Save as a workout missing from the menu view')
            await layout(pg, f'{size} pro menu')
            # drop-down
            await click(pg, 'stats-show-for')
            opts = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-6"] [data-testid^="stats-show-for-"]')].filter(e=>e.dataset.testid!=='stats-show-for-options').map(e=>e.innerText.trim())""")
            ok(opts == ['Total workout', 'Barbell Bench Press', 'Push-up'], f'{size} drop-down options {opts}')
            await click(pg, 'stats-show-for-barbell-bench-press')
            ok(await absent(pg, 'stats-show-for-options'), f'{size} drop-down did not close')
            t = await tiles(pg)
            ok(set(t) == {'top', 'change', 'sessions', 'one-rep-max'}, f'{size} exercise tiles {t}')
            ok(t.get('top') == '154.3 lb' and t.get('sessions') == '1' and t.get('change') == 'One session', f'{size} bench tiles {t}')
            ok(await shown(pg, 'stats-sets-table') and await absent(pg, 'stats-table'), f'{size} sets table not shown for one exercise')
            ok(await count(pg, 'stats-set-1') == 1 and await count(pg, 'stats-set-4') == 1, f'{size} bench sets rows')
            # stops: each tap sets the range and its spoken name
            for i, s in enumerate(STOPS):
                await click(pg, f'stats-stop-{s}')
                ok((await attr(pg, f'stats-stop-{s}', 'aria-pressed')) == 'true', f'{size} stop {s} not selected')
                if i: ok((await attr(pg, f'stats-stop-{s}', 'aria-label')) == SPOKEN[i] and (await text(pg, 'stats-range-word')) == SPOKEN[i], f'{size} stop {s} word {await text(pg, "stats-range-word")!r}')
                ok((await attr(pg, 'stats-range-track', 'aria-valuenow')) == str(i), f'{size} slider value after {s}')
            t = await tiles(pg)
            ok(t.get('sessions') == '1', f'{size} bench sessions over 5y {t}')
            await click(pg, 'stats-show-for'); await click(pg, 'stats-show-for-total')
            await click(pg, 'stats-stop-7d'); t = await tiles(pg)
            ok(t.get('workouts') == '3', f'{size} 7d workouts {t}')
            await click(pg, 'stats-stop-30d'); t = await tiles(pg)
            ok(t.get('workouts') == '5' and t.get('sets') == '20', f'{size} 30d tiles {t}')
            ok(await count(pg, 'stats-chart-bar') == 6, f'{size} 30d chart bars {await count(pg, "stats-chart-bar")}')
            await layout(pg, f'{size} pro 30d')
            # slider by keyboard and by dragging
            track = await el(pg, 'stats-range-track')
            await track.scroll_into_view_if_needed(); await track.focus()
            await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(150)
            ok((await attr(pg, 'stats-range-track', 'aria-valuenow')) == '3', f'{size} ArrowRight gives {await attr(pg, "stats-range-track", "aria-valuenow")}')
            await pg.keyboard.press('End'); await pg.wait_for_timeout(150)
            ok((await attr(pg, 'stats-range-track', 'aria-valuenow')) == '10', f'{size} End key')
            await pg.keyboard.press('Home'); await pg.wait_for_timeout(150)
            ok((await attr(pg, 'stats-range-track', 'aria-valuenow')) == '0', f'{size} Home key')
            box = await track.bounding_box()
            await pg.mouse.move(box['x'] + 2, box['y'] + box['height'] / 2); await pg.mouse.down()
            await pg.mouse.move(box['x'] + box['width'] * 0.5, box['y'] + box['height'] / 2, steps=5)
            await pg.mouse.move(box['x'] + box['width'] - 1, box['y'] + box['height'] / 2, steps=5); await pg.mouse.up(); await pg.wait_for_timeout(200)
            ok((await attr(pg, 'stats-range-track', 'aria-valuenow')) == '10', f'{size} drag to the end gives {await attr(pg, "stats-range-track", "aria-valuenow")}')
            await pg.mouse.click(box['x'] + box['width'] * 0.3, box['y'] + box['height'] / 2); await pg.wait_for_timeout(200)
            ok((await attr(pg, 'stats-range-track', 'aria-valuenow')) == '3', f'{size} tap on the track at 30% gives {await attr(pg, "stats-range-track", "aria-valuenow")}')
            # remembered while the app is open: Home and back by the small Stats block (GYM-302 took the Last
            # session card and its See stats link off Home; the Stats block replaced it, GYM-304)
            await click(pg, 'stats-stop-90d'); await click(pg, 'stats-show-for'); await click(pg, 'stats-show-for-push-up')
            await pg.click('[data-testid="back-button"] >> visible=true'); await on(pg, '/')
            await pg.click('[data-testid="home-stats"] >> visible=true'); await on(pg, '/stats'); await pg.wait_for_timeout(400)
            ok((await attr(pg, 'stats-stop-90d', 'aria-pressed')) == 'true' and (await attr(pg, 'stats-show-for', 'aria-label')) == 'Show stats for: Push-up', f'{size} choices not remembered')
            t = await tiles(pg)
            ok(t.get('top') == 'Bodyweight', f'{size} push-up top weight {t}')
            # 4 bodyweight: the bars are reps and the chart says so
            chart = await text(pg, 'stats-chart') or ''
            ok('Reps in the top set, Push-up (bodyweight)' in chart and 'Bars: reps' in chart, f'{size} bodyweight chart label {chart[:90]!r}')
            vals = await texts(pg, 'stats-chart-value')
            ok(vals and all(v != '0' for v in vals) and await count(pg, 'stats-chart-dot') == 0, f'{size} bodyweight bars {vals}')
            spill = await pg.evaluate("""()=>{const c=[...document.querySelectorAll('[data-testid="screen-6"] [data-testid="stats-chart"]')].filter(e=>e.getBoundingClientRect().width>0).pop().getBoundingClientRect();return [...document.querySelectorAll('[data-testid="screen-6"] [data-testid="stats-chart"] [dir]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>c.right+1||r.left<c.left-1)}).map(e=>e.innerText.slice(0,30))}""")
            ok(not spill, f'{size} bodyweight chart text past the card edge {spill[:3]}')
            # Save as a workout: once, then Saved
            name = await text(pg, 'stats-workout-name')
            await click(pg, 'stats-save')
            ok((await text(pg, 'stats-save')) == 'Saved' and (await text(pg, 'stats-saved-message')) == f'Saved as {name}', f'{size} save reads {await text(pg, "stats-save")!r} {await text(pg, "stats-saved-message")!r}')
            ok(await pg.evaluate("""()=>{const e=[...document.querySelectorAll('[data-testid="screen-6"] [data-testid="stats-save"]')].pop();return e.disabled===true||e.getAttribute('aria-disabled')==='true'}"""), f'{size} Saved can still be pressed')
            ok(await on(pg, '/stats'), f'{size} save left Stats')
            # Favorites, desktop only
            if desktop:
                ok(await shown(pg, 'stats-favorites'), 'desktop favorites panel missing')
                ok((await text(pg, 'fav-row-pull-up') or '').endswith('Not done in 9 days'), f'desktop favorite line {await text(pg, "fav-row-pull-up")!r}')
                ok('Not done yet' in (await text(pg, 'fav-row-dumbbell-lateral-raise') or ''), 'desktop never done favorite line')
                await click(pg, 'fav-unstar-pull-up')
                ok(await absent(pg, 'fav-row-pull-up') and await on(pg, '/stats'), 'desktop unstar opened something or kept the row')
                await click(pg, 'fav-row-barbell-bench-press'); ok(await on(pg, '/workout'), f'desktop favorite row went to {await path(pg)}')
            else:
                await go(pg, '?plan=pro')
                ok(await absent(pg, 'stats-favorites'), f'{size} favorites panel shown off desktop')

            # 3 Pro, never finished a workout
            await go(pg, '?plan=pro&history=0')
            ok(await shown(pg, 'stats-empty') and 'No workouts yet' in (await text(pg, 'stats-empty') or ''), f'{size} empty Stats missing')
            ok(await absent(pg, 'stats-show-for'), f'{size} empty Stats shows the drop-down')
            await layout(pg, f'{size} empty')
            await click(pg, 'stats-start-workout'); ok(await on(pg, '/'), f'{size} Start workout went to {await path(pg)}')

            # 4 Pro from Finish, two sets unchecked
            await go(pg, '?plan=pro&finished=some&from=finish')
            # Ryan 2026-12-08: Undo comes only from a real Finish (check-joining.py walks it); an address alone never offers it
            ok(await absent(pg, 'stats-undo-bar'), f'{size} Undo offered without a Finish')
            ok(await absent(pg, 'stats-date'), f'{size} date line shown for today')
            ok((await text(pg, 'stats-workout-name')) == f'Chest and Arms, {day(0, "short")}', f'{size} today name {await text(pg, "stats-workout-name")!r}')
            ok((await text(pg, 'stats-range-word')) == 'This workout', f'{size} range word right after Finish {await text(pg, "stats-range-word")!r}')
            t = await tiles(pg)
            ok(t.get('moved') == '6,400 lb' and t.get('sets') == '8.5' and t.get('workouts') == '1', f'{size} finish tiles {t}')
            ok(await count(pg, 'stats-chart-bar') == 3, f'{size} finish chart bars')
            ok('+' in (await text(pg, 'stats-row-barbell-bench-press') or ''), f'{size} bench vs last time {await text(pg, "stats-row-barbell-bench-press")!r}')
            ok('First time' in (await text(pg, 'stats-row-dumbbell-bench-press') or '') or 'vs last time' in (await text(pg, 'stats-row-dumbbell-bench-press') or ''), f'{size} db bench compare')
            await click(pg, 'stats-stop-7d'); t = await tiles(pg); ok(t.get('workouts') == '4', f'{size} finish 7d workouts {t}')
            await click(pg, 'stats-stop-1d')
            ok(await shown(pg, 'stats-finish-up') and await shown(pg, 'stats-done'), f'{size} finish-up or Done missing')
            ok(await absent(pg, 'stats-save-card'), f'{size} second Save shown beside the finish-up card')
            ok((await text(pg, 'stats-done')) == 'Done: see how you compare', f'{size} Done reads {await text(pg, "stats-done")!r}')
            ok(await shown(pg, 'stats-left-off'), f'{size} Where you left off missing with sets unchecked')
            ok((await text(pg, 'stats-left-off-next')) == 'Up next: Dumbbell Bench Press, set 2', f'{size} up next {await text(pg, "stats-left-off-next")!r}')
            ok('Dumbbell Bench Press, set 1, 55 lb' in (await text(pg, 'stats-left-off-last') or ''), f'{size} last set {await text(pg, "stats-left-off-last")!r}')
            note = await el(pg, 'stats-note'); await note.fill('Felt strong today'); await pg.wait_for_timeout(150)
            ok((await note.input_value()) == 'Felt strong today', f'{size} note did not keep its text')
            ok((await attr(pg, 'stats-share', 'aria-checked')) == 'false', f'{size} Share not off at first')
            await click(pg, 'stats-share'); ok((await attr(pg, 'stats-share', 'aria-checked')) == 'true', f'{size} Share did not turn on')
            sh = await el(pg, 'stats-share'); await sh.focus(); await pg.keyboard.press(' '); await pg.wait_for_timeout(150)
            ok((await attr(pg, 'stats-share', 'aria-checked')) == 'false', f'{size} Space did not toggle Share')
            await click(pg, 'stats-share')
            await layout(pg, f'{size} pro finish')
            # nothing hidden behind the floating Done at the end of the page
            await pg.evaluate("""()=>{const s=[...document.querySelectorAll('[data-testid="screen-6"] *')].find(e=>e.scrollHeight>e.clientHeight+4&&getComputedStyle(e).overflowY!=='visible');if(s)s.scrollTop=s.scrollHeight}"""); await pg.wait_for_timeout(300)
            hidden = await pg.evaluate("""()=>{const d=[...document.querySelectorAll('[data-testid="screen-6"] [data-testid="stats-done"]')].pop().parentElement.getBoundingClientRect();return [...document.querySelectorAll('[data-testid="screen-6"] [role="button"]')].filter(e=>!['stats-done','stats-reopen'].includes(e.dataset.testid)).filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.bottom>d.top+1&&r.top<d.bottom&&r.right>d.left&&r.left<d.right}).map(e=>e.dataset.testid)}""")
            ok(not hidden, f'{size} hidden behind Done at the end: {hidden}')
            await click(pg, 'stats-done'); ok(await on(pg, '/leaderboard'), f'{size} Done went to {await path(pg)}')
            await pg.go_back(); await on(pg, '/stats'); await pg.wait_for_timeout(500)
            ok(await absent(pg, 'stats-finish-up') and await absent(pg, 'stats-done'), f'{size} finish-up still shown after Done')
            # Reopen workout, beside Done, reopens the same workout
            await go(pg, '?plan=pro&finished=some&from=finish')
            await click(pg, 'stats-reopen'); ok(await on(pg, '/workout'), f'{size} Reopen workout went to {await path(pg)}')
            # back on Stats through the menu (no reload): the reopened workout is no longer a finished one
            if not desktop: await pg.click('[data-testid="menu-button"] >> visible=true'); await pg.wait_for_timeout(300)
            await pg.click('[data-testid="line-stats"] >> visible=true'); await on(pg, '/stats'); await pg.wait_for_timeout(500)
            ok(await shown(pg, 'stats-date') and await absent(pg, 'stats-finish-up'), f'{size} reopened workout still listed as finished')
            await go(pg, '?plan=pro&finished=some&from=finish')
            await click(pg, 'stats-pick-up'); ok(await on(pg, '/workout'), f'{size} Pick up went to {await path(pg)}')
            # every set checked: no Where you left off, and no gap rule needed
            await go(pg, '?plan=pro&finished=all&from=finish')
            ok(await absent(pg, 'stats-left-off'), f'{size} Where you left off shown with every set checked')
            t = await tiles(pg); ok(t.get('sets') == '10.5' and t.get('moved') == '7,500 lb', f'{size} all-done tiles {t}')
            # opened another way with a workout today: no finish-up, no Done, but Save and Where you left off
            await go(pg, '?plan=pro&finished=some')
            ok(await absent(pg, 'stats-finish-up') and await absent(pg, 'stats-done'), f'{size} finish-up shown without Finish')
            ok(await shown(pg, 'stats-save-card') and await shown(pg, 'stats-left-off'), f'{size} save or left off missing without Finish')

            # 5 Free from Finish: short summary and two locked cards
            await go(pg, FREE + '&finished=some&from=finish')
            ok(await shown(pg, 'stats-free-summary') and await shown(pg, 'stats-locked') and await shown(pg, 'leaderboard-locked'), f'{size} free summary or locked cards missing')
            for t in ('stats-show-for', 'stats-range', 'stats-chart', 'stats-table', 'stats-score', 'stats-note', 'stats-share', 'stats-done'):
                ok(await absent(pg, t), f'{size} free summary shows {t}')
            t = await tiles(pg)
            ok(t.get('moved') == '6,400 lb' and t.get('sets') == '8.5' and t.get('time', '').endswith('min'), f'{size} free summary tiles {t}')
            order = await pg.evaluate("""()=>['stats-save','stats-back-to-workout','stats-free-done'].map(t=>[...document.querySelectorAll('[data-testid="screen-6"] [data-testid="'+t+'"]')].pop().getBoundingClientRect().top)""")
            ok(order == sorted(order), f'{size} free summary order {order}')
            await layout(pg, f'{size} free summary')
            await click(pg, 'stats-save'); ok((await text(pg, 'stats-save')) == 'Saved', f'{size} free save')
            await click(pg, 'leaderboard-locked-go-pro'); ok(await on(pg, '/go-pro'), f'{size} leaderboard Go Pro went to {await path(pg)}')
            await go(pg, FREE + '&finished=some&from=finish')
            await click(pg, 'stats-back-to-workout'); ok(await on(pg, '/workout'), f'{size} free Back went to {await path(pg)}')
            await go(pg, FREE + '&finished=some&from=finish')
            await click(pg, 'stats-free-done'); ok(await on(pg, '/leaderboard'), f'{size} free Done went to {await path(pg)}')

            # 6 narrowest phone, no sideways scroll
            if size == 'phone':
                await pg.set_viewport_size({'width': 320, 'height': 700})
                for q in ('?plan=pro&finished=some&from=finish', '?plan=pro', FREE + '&finished=some&from=finish'):
                    await go(pg, q); await layout(pg, f'320 {q}')
                await pg.set_viewport_size({'width': w, 'height': h})
        ok(not errs, f'{size} console errors {errs[:3]}')
        await b.close()


async def main():
    size = sys.argv[1]; reps = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    await run(size, reps)
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))

asyncio.run(main())
