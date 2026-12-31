"""Draws the picture of every exercise and packs them into the app (GYM-446): the small tile in the lists and the picture on
the Exercise page, there with no internet and on a full phone.

Reads src/data/exercise-models.json and the models in ../new-models, draws each exercise with scripts/pictures/picture.ts in
headless Chrome, and writes
  assets/pictures/p000.pack ...   about 100 pictures each, 256 x 256 WebP (the layout is explained in src/exercises/picture-pack.ts)
  src/exercises/picture-packs.ts  the packs, and the first exercise id in each
A picture remembers which model it was drawn from, so a later run draws only what is new or changed, and drops the pictures of
exercises no longer in exercise-models.json. Run it after make-exercise-models.mjs, whenever a model is added or corrected.

Usage (from liftonrecord/), with esbuild anywhere outside the app (npm i esbuild there; about 45 minutes for all of them):
  ESBUILD=/tmp/tools python3 scripts/make-pictures.py [--models ../new-models] [--data src/data/exercise-models.json] [--all | --redraw ID ...] [--keep]
--all draws every picture again, --redraw only these. --keep leaves the pictures of exercises missing from --data (for a branch that lacks some).
"""
import argparse, asyncio, base64, bisect, functools, http.server, io, json, os, re, subprocess, sys, tempfile, threading, time
from PIL import Image
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PACKS = os.path.join(ROOT, 'assets/pictures')
LIST = os.path.join(ROOT, 'src/exercises/picture-packs.ts')
SIZE, QUALITY, IN_A_PACK = 256, 45, 100
CHROME = os.environ.get('CHROME') or ('/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None)


def pad(data, filler):
    """To a multiple of 3 bytes, so a piece of the pack's base64 is the base64 of the piece."""
    return data + filler * (-len(data) % 3)


def write_pack(path, pictures):
    header, body = {}, b''
    for slug, (code, picture) in sorted(pictures.items()):
        header[slug] = [len(body), len(picture), code]
        body += pad(picture, b'\0')
    head = pad(json.dumps(header, separators=(',', ':')).encode(), b' ')
    data = str(len(head)).rjust(9).encode() + head + body
    if not os.path.exists(path) or open(path, 'rb').read() != data:
        open(path, 'wb').write(data)


def read_packs():
    found = {}
    for name in sorted(os.listdir(PACKS)) if os.path.isdir(PACKS) else []:
        data = open(os.path.join(PACKS, name), 'rb').read()
        start = 9 + int(data[:9])
        for slug, (at, length, code) in json.loads(data[9:start]).items():
            found[slug] = (code, data[start + at:start + at + length])
    return found


async def draw(todo, folder, done, workers):
    fails, tries = [], {}
    async with async_playwright() as p:
        async def work():
            count = 0
            browser = page = None
            while todo:
                if count % 400 == 0:  # a fresh browser now and then, so its memory does not grow
                    if browser: await browser.close()
                    browser = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
                    page = await browser.new_page()
                    await page.goto(folder)
                    await page.wait_for_function('!!window.draw')
                if not todo: break
                count += 1
                slug, path = todo.pop()
                try:
                    url = await page.evaluate('([id, path]) => draw(id, `models/${path}.glb`, `models/${path}.mask`)', [slug, path])
                    out = io.BytesIO()
                    Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGB').resize((SIZE, SIZE), Image.LANCZOS).save(out, 'WEBP', quality=QUALITY, method=6)
                    done(slug, out.getvalue())
                except Exception as problem:
                    tries[slug] = tries.get(slug, 0) + 1
                    count = 0
                    if tries[slug] < 3: todo.insert(0, (slug, path))
                    else: fails.append((slug, str(problem)[:200]))
            if browser: await browser.close()
        await asyncio.gather(*[work() for _ in range(workers)])
    return fails


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--models', default=os.path.join(ROOT, '../new-models'))
    parser.add_argument('--data', default=os.path.join(ROOT, 'src/data/exercise-models.json'))
    parser.add_argument('--workers', type=int, default=os.cpu_count())
    parser.add_argument('--redraw', nargs='*', default=[], metavar='ID')
    parser.add_argument('--all', action='store_true')
    parser.add_argument('--keep', action='store_true')
    args = parser.parse_args()
    rows = json.load(open(args.data))
    code = {slug: row[2][:8] + row[4][:4] for slug, row in rows.items()}
    path = lambda slug: rows[slug][0] if isinstance(rows[slug][0], str) else f"{'library' if rows[slug][0] else 'models'}/{slug}"
    have = read_packs()
    pictures = {slug: found for slug, found in have.items() if slug in rows or args.keep}
    todo = [(slug, path(slug)) for slug in sorted(rows, reverse=True) if args.all or slug in args.redraw or pictures.get(slug, ('',))[0] != code[slug]]
    print(f'{len(rows)} exercises, {len(todo)} to draw', flush=True)
    fails = []
    if todo:
        with tempfile.TemporaryDirectory() as www:
            subprocess.run(['node', os.path.join(ROOT, 'scripts/pictures/build.mjs'), www], check=True, env={**os.environ, 'MODELS_JSON': os.path.abspath(args.data)})
            open(os.path.join(www, 'index.html'), 'w').write('<body><script src="app.js"></script>')
            os.symlink(os.path.abspath(args.models), os.path.join(www, 'models'))
            class Quiet(http.server.SimpleHTTPRequestHandler):
                def log_message(self, *a): pass
            server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=www))
            threading.Thread(target=server.serve_forever, daemon=True).start()
            start, total = time.time(), len(todo)
            drawn = [0]
            def done(slug, picture):
                pictures[slug] = (code[slug], picture)
                drawn[0] += 1
                if drawn[0] % 500 == 0: print(f'{drawn[0]} of {total}, {round(time.time() - start)} s', flush=True)
            fails = asyncio.run(draw(todo, f'http://127.0.0.1:{server.server_port}/', done, args.workers))
    # The first ids stay as they are, so a new exercise changes one pack and not all that follow.
    firsts = re.findall(r"^  '([a-z0-9-]*)',$", open(LIST).read(), re.M) if os.path.exists(LIST) else []
    slugs = sorted(pictures)
    if not firsts: firsts = [''] + slugs[IN_A_PACK::IN_A_PACK]
    packs = [{} for _ in firsts]
    for slug in slugs: packs[bisect.bisect_right(firsts, slug) - 1][slug] = pictures[slug]
    os.makedirs(PACKS, exist_ok=True)
    for i, pack in enumerate(packs): write_pack(os.path.join(PACKS, f'p{i:03}.pack'), pack)
    lines = ['/** Made by scripts/make-pictures.py (GYM-446). Do not edit by hand. */', '',
             '/** The first exercise id in each pack, A to Z: an exercise is in the last pack that does not start after it. */', 'export const firsts: readonly string[] = [',
             *[f"  '{slug}'," for slug in firsts], '];', '', 'export const packs: readonly number[] = [',
             *[f"  require('@/assets/pictures/p{i:03}.pack')," for i in range(len(firsts))], '];', '']
    open(LIST, 'w').write('\n'.join(lines))
    print(json.dumps({'pictures': len(slugs), 'packs': len(firsts), 'MB': round(sum(os.path.getsize(os.path.join(PACKS, f)) for f in os.listdir(PACKS)) / 1e6, 1), 'failed': fails}))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
