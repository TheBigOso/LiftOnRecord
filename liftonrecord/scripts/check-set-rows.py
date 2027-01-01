"""The sets on the Workout page (2026-12-26): last time comes back set by set (GYM-376), tapping away closes the open
set (GYM-377), and picking a set puts the cursor in its weight (GYM-378). The keyboard itself (GYM-375) only exists on
a phone; that part is tried on an Android emulator. Also tapping the 3D model (GYM-379) and its switch (GYM-380),
pressing the green check of a done set (GYM-468), and the keyboard's check mark key, which is Enter here (GYM-469).

Usage: python3 check-set-rows.py <phone|narrow|tablet|desktop> [reps] [screenshots folder]
Needs the test build on GYM_BASE (default http://localhost:8102). Prints the number of checks and every failure.
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright

from keep_typed import keep_typed
from last_exercise import to_last_exercise

BASE = os.environ.get('GYM_BASE', 'http://localhost:8102')
SIZES = {'phone': (390, 844), 'narrow': (320, 640), 'tablet': (1024, 768), 'desktop': (1440, 900)}
# Neither has a last time in the test build's made-up history.
FIRST, SECOND = 'dumbbell-lateral-raise', 'barbell-curl'
fails, checks = [], 0


def ok(good, what):
    global checks
    checks += 1
    if not good: fails.append(what)


async def run(size, reps, shots):
    w, h = SIZES[size]
    T = lambda tid: f'[data-testid="screen-5"] [data-testid="{tid}"]'
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        for rep in range(reps):
            ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=size in ('phone', 'narrow'), device_scale_factor=2)
            pg = await ctx.new_page(); errors = []
            pg.on('pageerror', lambda e: errors.append(str(e)[:200]))
            seen = lambda tid: pg.locator(T(tid)).locator('visible=true')
            async def numbers(n): return (await seen(f'set-numbers-{n}').first.inner_text()).strip()
            async def is_open(n): return await seen(f'set-editor-{n}').count() == 1
            async def tap(tid): await seen(tid).first.click(); await keep_typed(pg, tid); await pg.wait_for_timeout(250)
            async def cursor(): return await pg.evaluate('document.activeElement && document.activeElement.dataset.testid')
            async def shot(name):
                if shots and rep == 0:
                    os.makedirs(shots, exist_ok=True); await pg.screenshot(path=f'{shots}/{name}-{size}.png')

            await pg.goto(f'{BASE}/workout?save=on&noAds=1&selected=Shoulders&workout=1&exercises={FIRST},{SECOND}', wait_until='networkidle')
            await pg.wait_for_timeout(600)
            ok(await is_open(1) and await cursor() != 'set-weight-1', f'{size} the page opens with the cursor in {await cursor()}')

            # The count of sets says what it is, in words beside its buttons, with nothing cut off (GYM-384)
            label = seen('sets-count-label'); lb, bb = await label.bounding_box(), await seen('sets-fewer').bounding_box()
            ok((await label.inner_text()).strip() == 'Number of sets' and lb['x'] + lb['width'] <= bb['x'] and await label.evaluate('e => e.scrollWidth <= e.clientWidth + 1'), f'{size} the words beside the count of sets: {lb}, buttons {bb}')
            await shot('0-top')

            # Picking a set: straight into its weight, and typing replaces the old number (GYM-378)
            await tap('set-3')
            ok(await is_open(3) and not await is_open(1), f'{size} set 3 did not open')
            ok(await cursor() == 'set-weight-3', f'{size} the cursor is in {await cursor()}, not the weight of set 3')
            await pg.keyboard.type('95', delay=40)
            ok((await numbers(3)).startswith('95 lb'), f'{size} set 3 reads {await numbers(3)}')
            await shot('1-typing')

            # Tapping away closes it with the number kept, and tapping it opens it again (GYM-377)
            await seen('sets-for').first.click(); await pg.wait_for_timeout(250)
            ok(not await is_open(3) and (await numbers(3)).startswith('95 lb'), f'{size} tapping away: open {await is_open(3)}, {await numbers(3)}')
            await shot('2-closed')
            await tap('set-3'); ok(await is_open(3), f'{size} set 3 did not open again')
            box = await seen('set-editor-3').bounding_box()
            await pg.mouse.click(box['x'] + 4, box['y'] + box['height'] - 3); await pg.wait_for_timeout(250)
            ok(await is_open(3), f'{size} a tap inside the open set closed it')
            await tap('set-weight-more-3'); ok(await is_open(3) and (await numbers(3)).startswith('100 lb'), f'{size} plus: {await numbers(3)}')
            await tap('set-2'); ok(await is_open(2) and not await is_open(3), f'{size} tapping set 2 did not move on to it')
            await pg.mouse.move(w / 2, h / 2); await pg.mouse.wheel(0, 120); await pg.wait_for_timeout(300)
            ok(await is_open(2), f'{size} scrolling closed the set'); await pg.mouse.wheel(0, -120); await pg.wait_for_timeout(200)
            await tap('set-2'); ok(not await is_open(2), f'{size} tapping an open set does not close it')

            # A set just done fills in the ones after it, but not set 3, which was typed (GYM-376)
            await tap('set-1'); await pg.keyboard.type('115', delay=40)
            await seen('set-reps-1').first.click(); await pg.wait_for_timeout(100); await pg.keyboard.type('20', delay=40)
            await tap('set-done-1')
            ok([await numbers(n) for n in (1, 2, 3, 4)] == ['115 lb × 20', '120 lb × 20', '100 lb × 10', '120 lb × 20'], f'{size} after set 1: {[await numbers(n) for n in (1, 2, 3, 4)]}')
            ok(await is_open(2) and not await is_open(1) and await cursor() == 'set-weight-2', f'{size} Set 1 done: set 2 open {await is_open(2)}, the cursor in {await cursor()} (GYM-388)')
            await shot('3-filled-in')
            await tap('set-weight-more-2'); await tap('set-done-2'); await tap('set-done-3')
            done = [await numbers(n) for n in (1, 2, 3)]
            ok(done == ['115 lb × 20', '125 lb × 20', '100 lb × 10'], f'{size} the done sets read {done}')

            # Fast typing lands in full, and one tap on plus right after it adds a rep and keeps the weight (GYM-390, GYM-391)
            await tap('set-weight-4'); reps = int((await numbers(4)).split('× ')[1])
            await pg.keyboard.type('230'); await tap('set-reps-more-4')
            ok(await numbers(4) == f'230 lb × {reps + 1}' and await cursor() != 'set-weight-4', f'{size} 230 and plus: {await numbers(4)}, cursor {await cursor()}')
            await seen('sets-count').first.click(); await pg.wait_for_timeout(100); await pg.keyboard.type('6'); await tap('sets-fewer')
            ok(await seen('sets-count').first.input_value() == '5', f'{size} 6 typed and minus: {await seen("sets-count").first.input_value()} sets')
            await tap('sets-fewer')

            # Add a set, under the last one (GYM-383)
            await tap('sets-add-below')
            ok(await numbers(5) == await numbers(4) and not await is_open(5), f'{size} Add a set gave {await numbers(5)}, open {await is_open(5)}')
            ok(not await seen('set-close-4').count(), f'{size} Close set shows (GYM-382)')

            # Adding a set while typing: the cursor, and so the phone's keyboard, stays, and so does the number (GYM-440)
            async def how_many(): return await seen('sets-count').first.input_value()
            await tap('set-4'); await pg.keyboard.type('140', delay=40)
            for button, sets in (('sets-add-below', '6'), ('sets-more', '7')):
                await tap(button); await pg.wait_for_timeout(500)
                ok(await how_many() == sets and await is_open(4) and await cursor() == 'set-weight-4' and (await numbers(4)).startswith('140 lb'),
                   f'{size} {button} while typing: {await how_many()} sets, set 4 open {await is_open(4)}, {await numbers(4)}, the cursor in {await cursor()}')
            await shot('3b-added-while-typing')
            await seen('sets-count').first.click(); await pg.wait_for_timeout(100); await tap('sets-more')
            ok(await how_many() == '8' and await cursor() == 'sets-count', f'{size} plus from the count of sets: {await how_many()}, the cursor in {await cursor()}')
            await pg.keyboard.type('7'); await tap('sets-fewer'); await tap('sets-fewer')
            ok(await how_many() == '5', f'{size} back to {await how_many()} sets, not 5')
            # Finished, closed, opened, picked again: the three done sets come back one by one (GYM-376)
            await to_last_exercise(pg); await tap('finish-workout'); await pg.wait_for_timeout(1200)
            await pg.goto(f'{BASE}/?save=on&noAds=1', wait_until='networkidle'); await pg.wait_for_timeout(500)
            await pg.locator('[data-testid="main-muscle"]').locator('visible=true').first.click(); await pg.wait_for_timeout(400)
            await pg.locator('[data-testid="group-Shoulders"]').locator('visible=true').first.click(); await pg.wait_for_timeout(200)
            await pg.locator('[data-testid="next-pick"]').locator('visible=true').first.click(); await pg.wait_for_timeout(700)
            row = pg.locator(f'[data-testid="screen-4"] [data-testid="ex-pick-{FIRST}"]')
            await row.locator('visible=true').first.click(); await pg.wait_for_timeout(300)
            await pg.locator('[data-testid="screen-4"] [data-testid="lets-go"]').locator('visible=true').first.click(); await pg.wait_for_timeout(800)
            n = await seen('sets-card').locator('[data-testid^="set-row-"]').count()
            again = [await numbers(i + 1) for i in range(n)]
            ok(again == done, f'{size} next time the sets start as {again}, not {done}')
            await shot('4-next-time')

            # A tap on the 3D model plays it, a second one pauses it, a drag does neither (GYM-379)
            figure = seen('model-drag'); await figure.first.wait_for(timeout=20000)
            async def middle():
                await figure.first.scroll_into_view_if_needed(); await pg.wait_for_timeout(200)
                f = await figure.first.bounding_box(); return f['x'] + f['width'] / 2, f['y'] + min(f['height'], h - f['y'] - 160) / 2
            async def button(): return (await seen('model-play').first.inner_text()).strip()
            async def press_model():
                x, y = await middle()
                if size in ('phone', 'narrow'): await pg.touchscreen.tap(x, y)
                else: await pg.mouse.click(x, y)
                await pg.wait_for_timeout(400)
            open_before = await is_open(1)
            await press_model(); ok(await button() == 'Pause', f'{size} a tap on the model: the button says {await button()}')
            await shot('5-model-playing')
            ok(await is_open(1) == open_before, f'{size} tapping the model closed the open set')
            await press_model(); ok(await button() == 'Play', f'{size} a second tap: the button says {await button()}')
            x, y = await middle(); await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x + 90, y, steps=6); await pg.mouse.up(); await pg.wait_for_timeout(300)
            ok(await button() == 'Play' and await figure.first.get_attribute('data-turn') != '0', f'{size} a drag: {await button()}, turned {await figure.first.get_attribute("data-turn")}')
            # Switched off in Workout settings, and still off after closing the app (GYM-380)
            await pg.goto(f'{BASE}/workout-settings?save=on&noAds=1', wait_until='networkidle'); await pg.wait_for_timeout(400)
            switch = pg.locator('[data-testid="tap-to-play-switch"]').locator('visible=true').first
            await switch.scroll_into_view_if_needed(); ok(await switch.get_attribute('aria-checked') == 'true', f'{size} tap to play does not start switched on')
            await shot('6-setting'); await switch.click(); await pg.wait_for_timeout(700)
            await pg.goto(f'{BASE}/workout?save=on&noAds=1', wait_until='networkidle'); await figure.first.wait_for(timeout=20000)
            await press_model(); ok(await button() == 'Play', f'{size} switched off, a tap still plays the model')
            await tap('model-play'); ok(await button() == 'Pause', f'{size} switched off, the Play button does not work')
            # Every set done and one being corrected: Add a set opens the new one, ready for its weight (GYM-440)
            await pg.goto(f'{BASE}/workout?noAds=1&selected=Shoulders&workout=1&exercises={FIRST}', wait_until='networkidle'); await pg.wait_for_timeout(600)
            await seen('sets-count').first.click(); await pg.wait_for_timeout(100); await pg.keyboard.type('1'); await seen('sets-for').first.click(); await pg.wait_for_timeout(250)
            if not await is_open(1): await tap('set-1')
            await tap('set-done-1'); await tap('set-1'); await tap('sets-add-below'); await pg.wait_for_timeout(500)
            ok(await is_open(2) and not await is_open(1) and await cursor() == 'set-weight-2', f'{size} Add a set after the last: set 2 open {await is_open(2)}, the cursor in {await cursor()}')
            # Remove set: the last one, a done one in the middle, Undo, plus and minus; never the only one (GYM-441)
            await pg.goto(f'{BASE}/workout?noAds=1&selected=Shoulders&workout=1&exercises={FIRST}', wait_until='networkidle'); await pg.wait_for_timeout(600)
            await seen('sets-count').first.click(); await pg.wait_for_timeout(100); await pg.keyboard.type('4'); await seen('sets-for').first.click(); await pg.wait_for_timeout(250)
            async def rows(): return [await numbers(i + 1) for i in range(await seen('sets-card').locator('[data-testid^="set-row-"]').count())]
            async def done_count(): return (await seen('sets-summary').first.inner_text()).split(' sets')[0]
            for n, lb in ((1, '100'), (2, '200'), (3, '300')):
                if not await is_open(n): await tap(f'set-{n}')
                await seen(f'set-weight-{n}').first.click(); await pg.wait_for_timeout(100); await pg.keyboard.type(lb, delay=40); await tap(f'set-done-{n}')
            four = await rows(); await seen('set-remove-4').first.evaluate("e => e.scrollIntoView({block: 'center'})"); await pg.wait_for_timeout(200); await shot('7-remove-button')
            await tap('set-remove-4')
            ok(await rows() == four[:3] and await seen('set-undo').count() == 1, f'{size} the last set removed: {await rows()}')
            await shot('8-last-removed')
            await tap('sets-more'); ok(await rows() == four and not await seen('set-undo').count(), f'{size} plus after Remove: {await rows()}')
            await tap('set-2'); await tap('set-remove-2')
            ok(await rows() == [four[0], four[2], four[3]] and await done_count() == '2 of 3', f'{size} set 2 removed: {await rows()}, {await done_count()}')
            await shot('9-middle-removed')
            u, r1, r2 = [await seen(t).first.bounding_box() for t in ('set-undo', 'set-row-1', 'set-row-2')]
            ok(r1['y'] + r1['height'] <= u['y'] and u['y'] + u['height'] <= r2['y'] and u['height'] >= 44, f'{size} Undo is not where set 2 was: {r1} {u} {r2}')
            await tap('set-undo'); ok(await rows() == four and await done_count() == '3 of 4' and not await seen('set-undo').count(), f'{size} Undo: {await rows()}, {await done_count()}')
            await tap('set-2'); await tap('set-remove-2'); await tap('set-3'); await tap('set-done-3')
            ok(not await seen('set-undo').count() and await done_count() == '3 of 3', f'{size} Undo stays after the next set is done, {await done_count()}')
            await tap('sets-fewer'); ok(await done_count() == '2 of 2', f'{size} minus with every set done: {await done_count()}')
            await tap('sets-more'); ok(await done_count() == '3 of 3', f'{size} plus after minus on a done set: {await done_count()}')
            await tap('sets-fewer'); await tap('sets-fewer'); await tap('set-1')
            ok(await is_open(1) and not await seen('set-remove-1').count(), f'{size} the only set can be removed')

            # The green check of a done set makes it not done, numbers kept; Done puts it back (GYM-468)
            await pg.goto(f'{BASE}/workout?save=on&noAds=1&selected=Shoulders&workout=1&exercises={SECOND}', wait_until='networkidle'); await pg.wait_for_timeout(600)
            async def total(): return (await seen('sets-summary').first.inner_text()).split(' sets')[0]
            count = await pg.locator(T('sets-card')).locator('visible=true').locator('[data-testid^="set-row-"]').count()
            for n, lb in ((1, '225'), (2, '265'), (3, '305')):
                if not await is_open(n): await tap(f'set-{n}')
                await seen(f'set-weight-{n}').first.click(); await pg.wait_for_timeout(100); await pg.keyboard.type(lb, delay=40); await tap(f'set-done-{n}')
            for n in range(4, count + 1): await tap(f'set-done-{n}')
            ok(await seen('sets-add').count() == 1 and await total() == f'{count} of {count}', f'{size} every set done: {await total()}')
            before = [await numbers(n) for n in range(1, count + 1)]
            await seen('set-2').first.evaluate("e => e.scrollIntoView({block: 'center'})"); await pg.wait_for_timeout(200); await shot('10-before-uncheck')
            hit = await seen('set-uncheck-2').first.bounding_box(); ok(hit['width'] >= 44 and hit['height'] >= 44, f'{size} the check is small to hit: {hit}')
            await tap('set-uncheck-2'); await shot('11-unchecked')
            ok(await total() == f'{count - 1} of {count}' and [await numbers(n) for n in range(1, count + 1)] == before, f'{size} unchecked: {await total()}, {[await numbers(n) for n in range(1, count + 1)]}')
            ok(await seen('set-uncheck-2').count() == 0 and await seen('set-up-next-2').count() == 1 and await is_open(2) and await seen('set-done-2').count() == 1, f'{size} set 2 is not up next and open')
            ok(await seen('sets-add').count() == 0, f'{size} Add workout shows with a set not done')
            await pg.wait_for_timeout(800); await pg.goto(f'{BASE}/workout?save=on&noAds=1', wait_until='networkidle'); await pg.wait_for_timeout(600)
            ok(await total() == f'{count - 1} of {count}', f'{size} after opening the app again: {await total()}')
            await tap('set-done-2'); ok(await total() == f'{count} of {count}' and [await numbers(n) for n in range(1, count + 1)] == before, f'{size} done again: {await total()}')
            # An open done set, while typing in it, as in Ryan's screenshot: it stays open, and what was typed stays
            await tap('set-3'); await pg.keyboard.type('310', delay=40); await tap('set-uncheck-3')
            ok(await is_open(3) and (await numbers(3)).startswith('310 lb') and await seen('set-done-3').count() == 1 and await cursor() == 'set-weight-3', f'{size} unchecked while typing: {await numbers(3)}, cursor {await cursor()}')
            await tap('set-1'); ok(await is_open(1) and await total() == f'{count - 1} of {count}', f'{size} tapping the words of a done set unchecks it')
            # The keyboard's check mark key, Enter here: weight, reps, done, and the set below (GYM-469)
            async def enter(): await pg.keyboard.press('Enter'); await pg.wait_for_timeout(250)
            async def type_in(n, lb):
                if not await is_open(n): await tap(f'set-{n}')
                await seen(f'set-weight-{n}').first.click(); await pg.wait_for_timeout(100); await pg.keyboard.type(lb, delay=40)
            # A phone of its own, so that no set is done yet.
            await ctx.close()
            ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=size in ('phone', 'narrow'), device_scale_factor=2)
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: errors.append(str(e)[:200]))
            await pg.goto(f'{BASE}/workout?save=on&noAds=1&selected=Shoulders&workout=1&exercises={FIRST},{SECOND}', wait_until='networkidle'); await pg.wait_for_timeout(600)
            count = await pg.locator(T('sets-card')).locator('visible=true').locator('[data-testid^="set-row-"]').count()
            await type_in(1, '45'); await enter()
            ok(await cursor() == 'set-reps-1' and not await seen('set-uncheck-1').count() and (await numbers(1)).startswith('45 lb'), f'{size} Enter in the weight: cursor {await cursor()}, {await total()}, {await numbers(1)}')
            await shot('12-key-reps')
            await pg.keyboard.type('12', delay=40); await enter()
            ok(await numbers(1) == '45 lb × 12' and await total() == f'1 of {count}' and await is_open(2) and not await is_open(1) and await cursor() == 'set-weight-2', f'{size} Enter in the reps: {await numbers(1)}, {await total()}, cursor {await cursor()}')
            await shot('13-key-next-set')
            await pg.keyboard.type('10000', delay=40); await enter()
            ok(await cursor() == 'set-weight-2' and await total() == f'1 of {count}' and await seen('sets-message').count() == 1, f'{size} Enter on a refused weight: cursor {await cursor()}, {await total()}')
            await pg.keyboard.type('55', delay=40); await enter(); await enter()
            ok((await numbers(2)).startswith('55 lb') and await total() == f'2 of {count}' and await cursor() == 'set-weight-3', f'{size} set 2 by key: {await numbers(2)}, {await total()}, cursor {await cursor()}')
            # Sets that are done stay done and move on the same way, also to one that is done (Ryan's screenshot)
            await type_in(1, '50'); await enter(); await enter()
            ok(await numbers(1) == '50 lb × 12' and await total() == f'2 of {count}' and await cursor() == 'set-weight-2', f'{size} a done set by key: {await numbers(1)}, {await total()}, cursor {await cursor()}')
            # The bottom set, with set 3 skipped: only its check, and no set added or opened. Then again, as a done set
            await type_in(count, '70'); await enter(); await enter()
            opened = [n for n in range(1, count + 1) if await is_open(n)]
            ok(await total() == f'3 of {count}' and await seen(f'set-uncheck-{count}').count() == 1 and not opened and not str(await cursor()).startswith(('set-weight', 'set-reps')), f'{size} the bottom set by key: {await total()}, open {opened}, cursor {await cursor()}')
            await shot('14-key-bottom')
            await type_in(count, '75'); await enter(); await enter()
            opened = [n for n in range(1, count + 1) if await is_open(n)]
            ok((await numbers(count)).startswith('75 lb') and await total() == f'3 of {count}' and not opened, f'{size} the done bottom set by key: {await total()}, open {opened}')
            # Every set done at the bottom: still the same exercise. Set done still goes back to a skipped set
            name = await seen('sets-for').first.inner_text()
            await tap(f'set-uncheck-{count}'); await tap(f'set-done-{count}'); ok(await is_open(3), f'{size} Set done does not go to the skipped set 3')
            for n in range(3, count): await type_in(n, '60'); await enter(); await enter()
            await tap(f'set-uncheck-{count}'); await type_in(count, '80'); await enter(); await enter()
            ok(await total() == f'{count} of {count}' and await seen('sets-for').first.inner_text() == name and await seen('sets-next').count() == 1, f'{size} every set done by key: {await total()}, {await seen("sets-for").first.inner_text()}')
            ok(not errors, f'{size} page errors {errors[:3]}')
            await ctx.close()
        await b.close()


if __name__ == '__main__':
    size = sys.argv[1] if len(sys.argv) > 1 else 'phone'
    asyncio.run(run(size, int(sys.argv[2]) if len(sys.argv) > 2 else 10, sys.argv[3] if len(sys.argv) > 3 else None))
    print(json.dumps({'size': size, 'checks': checks, 'fails': fails}, indent=1, ensure_ascii=False))
    sys.exit(1 if fails else 0)
