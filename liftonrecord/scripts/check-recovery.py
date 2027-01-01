"""Checks Sauna, Steam Room, Hot Tub and Cold Plunge (GYM-472): found by name, by other names and under Recovery, logged in
minutes, with a 3D model that plays and nothing about muscles, and not counted as muscle work. In Chrome, with saving on (`?save=on`).

Serve the models, then build a TEST build that reads them from there, and serve it:
    (cd ../new-models && npx http-server -p 8721 --cors -s) &
    EXPO_PUBLIC_TEST_BUILD=1 EXPO_PUBLIC_MODELS_URL=http://localhost:8721 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8102
Then, once per size, and optionally a folder for screenshots:
    GYM_BASE=http://localhost:8102 python3 scripts/check-recovery.py phone
"""
import asyncio, json, os, sys, tempfile
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8102')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
size = sys.argv[1] if len(sys.argv) > 1 else 'phone'
w0, h0 = SIZES[size]
SHOTS = sys.argv[2] if len(sys.argv) > 2 else ''
NAMES = {'sauna': ('Sauna', 'infrared sauna', '15'), 'steam-room': ('Steam Room', 'steam bath', '15'), 'hot-tub': ('Hot Tub', 'jacuzzi', '15'), 'cold-plunge': ('Cold Plunge', 'ice bath', '5')}
KEY = 'gymbro.save.meta'
fails, checks = [], 0


def ok(good, what):
    global checks
    checks += 1
    if not good: fails.append(what); print('FAIL', what, flush=True)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])

        async def scenario(name, body):
            w, h = SIZES[size]
            ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=size == 'phone', device_scale_factor=2)
            ctx.set_default_timeout(12000)
            pg = await ctx.new_page(); errors, asked = [], []
            pg.on('pageerror', lambda e: errors.append(str(e)[:200]))
            pg.on('request', lambda r: asked.append(r.url))

            class A:
                page, requests = pg, asked
                def one(self, tid): return pg.locator(f'[data-testid="{tid}"]').locator('visible=true').first
                async def count(self, tid): return await pg.locator(f'[data-testid="{tid}"]').locator('visible=true').count()
                async def tap(self, tid): await self.one(tid).click(); await pg.wait_for_timeout(450)
                async def text(self, tid): return ' '.join((await self.one(tid).inner_text()).split())
                async def go(self, path):
                    await pg.goto(f'{BASE}{path}{"&" if "?" in path else "?"}save=on&noAds=1', wait_until='networkidle'); await pg.wait_for_timeout(500)
                async def kept(self): return json.loads(json.loads(await pg.evaluate('k => localStorage.getItem(k)', KEY))['loop'])
                async def drawn(self, tid): return await self.one(tid).locator('img').first.evaluate('e => e.complete && e.naturalWidth > 0')
                async def shot(self, what):
                    if SHOTS: os.makedirs(SHOTS, exist_ok=True); await pg.screenshot(path=f'{SHOTS}/{what}-{size}.png')
                async def ready(self): await self.one('model-drag').wait_for(); await pg.locator('[data-testid="model-loading"]').locator('visible=true').first.wait_for(state='hidden'); await pg.wait_for_timeout(600)
                def ok(self, good, what): ok(good, f'{size} {name}: {what}')

            a = A()
            try:
                await body(a); a.ok(not errors, errors)
            except Exception as e:
                a.ok(False, f'stopped: {str(e)[:300]}'); await a.shot('stopped-' + name.replace(' ', '-'))
            await ctx.close()

        async def find(a):
            await a.go('/pick-exercises?pickFirst=on&step=exercises')
            for id_, (name, other, _) in NAMES.items():
                for typed in (name.lower(), other):
                    await a.one('find-exercise').fill(typed); await a.page.wait_for_timeout(600)
                    a.ok(await a.count(f'ex-pick-{id_}') == 1, f'"{typed}" finds {name}')
            await a.one('find-exercise').fill('recovery'); await a.page.wait_for_timeout(600)
            for id_ in NAMES:
                a.ok(await a.count(f'ex-pick-{id_}') == 1, f'"recovery" finds {id_}')
                a.ok(await a.drawn(f'ex-picture-{id_}'), f'{id_} has its picture in the list')
                a.ok('Recovery' in await a.text(f'ex-row-{id_}') and 'Other' not in await a.text(f'ex-row-{id_}'), f'{id_}: {await a.text(f"ex-row-{id_}")}')
            await a.shot('1-search-recovery')
            await a.tap('ex-details-sauna')
            await a.ready(); a.ok(await a.count('model-drag') == 1, 'details show the 3D model')
            for gone in ('working-muscles', 'how-to', 'details-videos', 'model-stand-in'): a.ok(await a.count(gone) == 0, f'details have no {gone}')
            a.ok('rep' not in (await a.text('your-stats')).lower(), 'its stats are in minutes'); await a.shot('2-details')

        async def category(a):
            await a.go('/muscle-group')
            a.ok(await a.count('group-Recovery') == 0, 'Recovery is folded away at first')
            await a.tap('more-categories'); await a.one('group-Recovery').scroll_into_view_if_needed(); await a.shot('3-more-categories')
            await a.tap('group-Recovery'); await a.tap('next-pick')
            rows = await a.page.locator('[data-testid="screen-4"] [data-testid^="ex-pick-"]').evaluate_all('l => l.map(e => e.dataset.testid.slice(8))')
            a.ok(rows == sorted(NAMES), f'the list under Recovery: {rows}'); await a.shot('4-recovery-list')

        def plays(id_):
            async def run(a):
                name = NAMES[id_][0]; pictures = []
                await a.go(f'/workout?selected=Recovery&workout=1&exercises={id_}'); await a.ready()
                a.ok(await a.text('exercise-name') == name, f'{name} is open')
                for angle in ('Front', 'Side', 'Back'):
                    await a.tap(f'model-angle-{angle}'); await a.shot(f'8-{id_}-{angle.lower()}')
                    pictures.append(await a.one('model-player').screenshot())
                a.ok(len(set(pictures)) == 3, f'{name} looks different from the front, side and back')
                await a.tap('model-angle-Front'); before = await a.one('model-player').screenshot()
                if 'paused' in await a.text('model-status'): await a.tap('model-play')
                await a.page.wait_for_timeout(1500)
                a.ok('playing' in await a.text('model-status') and await a.one('model-player').screenshot() != before, f'{name} moves: {await a.text("model-status")}')
            return run

        async def log(a):
            await a.go('/workout?selected=Chest&workout=1&exercises=push-up,' + ','.join(NAMES))
            a.requests.clear()
            await a.tap('strip-next')
            for id_, (name, _, start) in NAMES.items():
                a.ok(await a.text('exercise-name') == name, f'{name} is open')
                a.ok(await a.count('time-card') == 1 and await a.count('sets-card') == 0, f'{name} asks for minutes only')
                a.ok(await a.one('set-minutes-1').input_value() == start, f'{name} starts at {start}')
                await a.ready()
                a.ok(await a.count('model-drag') == 1 and await a.count('model-error') == 0, f'{name} shows its 3D model')
                for gone in ('working-muscles', 'how-to', 'why-it-works'): a.ok(await a.count(gone) == 0, f'{name} has no {gone}')
                if id_ == 'sauna': await a.one('set-minutes-1').fill('20')
                await a.tap('time-done-1')
                await a.page.evaluate('() => document.activeElement?.blur()'); await a.shot(f'5-{id_}')
                if id_ != 'cold-plunge': await a.tap('strip-next')
            for id_ in NAMES: a.ok([any(url.endswith(f'/models/{id_}.{end}') for url in a.requests) for end in ('glb', 'mask')] == [True, True], f'{id_}: its two files are downloaded')
            await a.tap('finish-workout')
            a.ok('20 min' in await a.text('stats-row-sauna'), f'Stats row: {await a.text("stats-row-sauna")}')
            a.ok(await a.text('stats-tile-sets') == 'Sets done 0', f'no sets are counted: {await a.text("stats-tile-sets")}')
            await a.one('stats-row-sauna').scroll_into_view_if_needed(); await a.shot('6-finished')
            saved = {e['id']: e['sets'] for e in (await a.kept())['workout']['finished'][0]['exercises']}
            a.ok(saved['sauna'] == [{'weight': 0, 'reps': 0, 'minutes': 20, 'done': True}], f'saved as {saved["sauna"]}')

        async def alone(a):
            await a.go('/workout?selected=Recovery&workout=1&exercises=sauna'); await a.tap('time-done-1'); await a.tap('finish-workout')
            done = (await a.kept())['workout']['finished'][0]
            a.ok(done['groups'] == ['Recovery'], f'a workout of only a sauna is saved, under {done["groups"]}')
            await a.tap('stats-done'); await a.go('/history')
            page = await a.page.inner_text('body')
            a.ok('Sauna' in page or 'Recovery' in page, 'it is in the history'); await a.shot('7-history')
            # The export file comes back in an empty app, and so does a name typed by hand.
            await a.tap('history-export')
            async with a.page.expect_download() as waiting: await a.tap('export-save')
            path = os.path.join(tempfile.mkdtemp(), 'sauna.json'); await (await waiting.value).save_as(path)
            text = open(path).read(); a.ok('"Sauna"' in text, 'the sauna is in the export file')
            other = path.replace('sauna.json', 'jacuzzi.json'); open(other, 'w').write(text.replace('"Sauna"', '"Jacuzzi"').replace('"sauna"', '""'))
            for file, id_ in ((path, 'sauna'), (other, 'hot-tub')):
                new = await b.new_context(viewport={'width': w0, 'height': h0}); page = await new.new_page()
                await page.goto(f'{BASE}/history?save=on', wait_until='networkidle'); await page.click('[data-testid="history-import"]')
                async with page.expect_file_chooser() as chooser: await page.click('[data-testid="import-choose"]')
                await (await chooser.value).set_files(file); await page.click('[data-testid="import-add"]'); await page.wait_for_timeout(600)
                kept = json.loads(json.loads(await page.evaluate('k => localStorage.getItem(k)', KEY))['loop'])['workout']['finished'][0]
                a.ok([(e['id'], e['sets'][0].get('minutes')) for e in kept['exercises']] == [(id_, 15)] and kept['groups'] == ['Recovery'], f'import of {os.path.basename(file)}: {kept}')
                await new.close()
            # Pick it again by hand: the minutes of last time are there.
            await a.go('/pick-exercises?pickFirst=on&step=exercises'); await a.one('find-exercise').fill('sauna'); await a.page.wait_for_timeout(600)
            await a.tap('ex-pick-sauna'); await a.tap('lets-go')
            a.ok(await a.text('time-last') == 'Last time: 15 min', 'next time shows last time')

        await asyncio.gather(*[scenario(*each) for each in (('find', find), ('category', category), ('log', log), *((f'plays {id_}', plays(id_)) for id_ in NAMES), ('alone', alone))])
        await b.close()


asyncio.run(main())
print(json.dumps({'size': size, 'checks': checks, 'fails': fails}, indent=1, ensure_ascii=False))
