"""Checks the first-open screen that asks to accept the terms, and the two texts (GYM-466, GYM-467, issues 1217, 1218).

Build a TEST build and serve it first (a test build asks only with ?terms=ask in the address):
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8102
Then, once per size, with how many times to repeat, and optionally a folder for screenshots:
    GYM_BASE=http://localhost:8102 python3 scripts/check-terms.py phone 1
"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8102')
SIZES = {'small': (320, 568), 'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
SAVE, TERMS, EXERCISE = 'gymbro.save.meta', 'gymbro.terms.meta', 'dumbbell-lateral-raise'
fails, checks = [], 0


async def run(size, reps, shots):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])

        async def scenario(name, steps):
            ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=size in ('small', 'phone'))
            ctx.set_default_timeout(12000)
            pg = await ctx.new_page(); errors = []
            pg.on('pageerror', lambda e: errors.append(str(e)[:200]))

            class T:
                page, context = pg, ctx
                def one(self, tid): return pg.locator(f'[data-testid="{tid}"]').locator('visible=true').first
                async def tap(self, tid): await self.one(tid).click(); await pg.wait_for_timeout(400)
                async def go(self, path): await pg.goto(BASE + path, wait_until='networkidle'); await pg.wait_for_timeout(400)
                async def shown(self, tid): return await pg.locator(f'[data-testid="{tid}"]').locator('visible=true').count() > 0
                async def kept(self, key): return await pg.evaluate('k => localStorage.getItem(k)', key)
                def ok(self, good, what):
                    global checks
                    checks += 1
                    if not good: fails.append(f'{size} {name}: {what}')
                async def fits(self, what):
                    self.ok(await pg.evaluate('document.documentElement.scrollWidth <= innerWidth'), f'{what} scrolls sideways')
                async def shot(self, what):
                    if shots: os.makedirs(shots, exist_ok=True); await pg.screenshot(path=f'{shots}/{what}-{size}.png')
            t = T()
            try: await steps(t)
            except Exception as e: t.ok(False, f'stopped: {str(e)[:300]}')
            t.ok(not errors, str(errors))
            await ctx.close()

        async def first_open(t):
            await t.go('/?terms=ask&save=on')
            t.ok(await t.shown('terms-ask') and not await t.shown('screen-3') and not await t.shown('bottom-bar'), 'asks, with nothing of the app around it')
            box = await t.one('terms-agree').bounding_box()
            t.ok(box and box['height'] >= 44 and box['y'] + box['height'] <= h, 'I agree is on the screen without scrolling')
            await t.fits('the question'); await t.shot('1-first-open')
            await t.context.set_offline(True)
            await t.tap('read-terms'); t.ok(await t.shown('legal-terms') and await t.shown('legal-draft'), 'the terms open with no internet, marked as a draft')
            await t.fits('the terms'); await t.shot('2-terms')
            await t.tap('legal-other'); t.ok(await t.shown('legal-privacy'), 'the terms lead to the privacy policy')
            await t.fits('the privacy policy'); await t.shot('3-privacy')
            await t.tap('legal-back'); t.ok(await t.shown('terms-ask'), 'Back returns to the question')
            await t.context.set_offline(False)
            await t.go('/?terms=ask&save=on'); t.ok(await t.shown('terms-ask'), 'closed without agreeing: asks again')
            await t.tap('terms-agree'); t.ok(await t.shown('screen-3') and not await t.shown('terms-ask'), 'I agree opens Home')
            kept = json.loads(json.loads(await t.kept(TERMS))['accepted'])
            t.ok(kept['version'] == 1 and kept['at'], f'keeps the version and when: {kept}')
            await t.go('/?terms=ask&save=on'); t.ok(await t.shown('screen-3') and not await t.shown('terms-ask'), 'does not ask twice')

        async def update(t):
            await t.go(f'/workout?selected=Shoulders&workout=1&exercises={EXERCISE}&save=on&noAds=1')
            await t.tap('set-done-1'); await t.page.wait_for_timeout(500)
            before, numbers = await t.kept(SAVE), await t.one('set-numbers-1').inner_text()
            await t.go('/workout?terms=ask&save=on&noAds=1')
            t.ok(await t.shown('terms-ask'), 'somebody who had the app is asked')
            # The app before the update had nothing about terms.
            await t.page.wait_for_timeout(600)
            t.ok(json.loads(json.loads(await t.kept(SAVE))['loop'])['workout'] == json.loads(json.loads(before)['loop'])['workout'], 'the workout is untouched while it asks')
            await t.tap('terms-agree'); await t.one('set-numbers-1').wait_for()
            t.ok(await t.one('set-numbers-1').inner_text() == numbers, 'the open workout is there after I agree')
            t.ok(json.loads(json.loads(await t.kept(SAVE))['loop'])['workout']['sets'][EXERCISE][0]['done'] is True, 'the set is still done')

        async def changed(t):
            await t.go('/favicon.ico')
            await t.page.evaluate('([k, v]) => localStorage.setItem(k, v)', [TERMS, json.dumps({'accepted': json.dumps({'version': 0, 'at': '2026-12-31T00:00:00.000Z'})})])
            await t.go('/?terms=ask')
            t.ok(await t.page.get_by_text('Our terms have changed').count() == 1, 'agreed to an older version: asked again')
            await t.shot('4-changed'); await t.tap('terms-agree'); await t.go('/?terms=ask')
            t.ok(not await t.shown('terms-ask'), 'asked once about the change')

        async def address(t):
            await t.go('/terms?terms=ask'); t.ok(await t.shown('legal-terms'), 'the address of the terms opens them before agreeing')
            await t.tap('legal-back'); t.ok(await t.shown('terms-ask'), 'Back from there asks')
            await t.go('/privacy?signedOut=1'); t.ok(await t.shown('legal-privacy') and not await t.shown('bottom-bar'), 'signed out, the privacy policy can be read')
            await t.tap('legal-back'); t.ok(await t.shown('screen-1'), 'Back goes to Sign in')

        async def profile(t):
            await t.go('/profile'); t.ok(not await t.shown('terms-ask'), 'a test build does not ask by itself')
            await t.one('card-legal').scroll_into_view_if_needed(); await t.shot('5-profile')
            await t.tap('open-terms'); t.ok(await t.shown('screen-15'), 'Profile opens the terms'); await t.shot('6-terms-from-profile')
            await t.tap('legal-other'); t.ok(await t.shown('screen-16'), 'and from there the privacy policy')
            await t.tap('back-button'); t.ok(await t.shown('screen-15'), 'Back to the terms')
            await t.tap('back-button'); t.ok(await t.shown('screen-9'), 'Back to Profile')
            await t.tap('open-privacy'); t.ok(await t.shown('screen-16'), 'Profile opens the privacy policy'); await t.fits('the privacy page')

        for _ in range(reps):
            await asyncio.gather(*[scenario(*c) for c in [('first open', first_open), ('update', update), ('changed', changed)]])
            await asyncio.gather(*[scenario(*c) for c in [('address', address), ('profile', profile)]])
        await b.close()


asyncio.run(run(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1, sys.argv[3] if len(sys.argv) > 3 else ''))
print(json.dumps({'size': sys.argv[1], 'checks': checks, 'fails': fails}, indent=1, ensure_ascii=False))
