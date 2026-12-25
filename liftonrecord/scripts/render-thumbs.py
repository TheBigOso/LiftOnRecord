"""Renders the still picture of each top 50 exercise (GYM-237) and of the next 200 (GYM-242), and measures each one's
framing for the 3D player (GYM-238).

Opens scripts/thumbs/render.html in headless Chrome, which loads the exercise's glb with three.js, poses it at the
exercise's stillAt moment from the list, and draws it from three quarters (or the list's stillView) on the app's surface
colour. Two lists:
  top50   src/data/top50.json, models from assets/models (bundled), frames in src/data/top50-frames.json
  top250  src/data/top250-next.json, models from the library's exports/ (or --models DIR), frames in src/data/top250-frames.json
Writes:
  assets/exercises/<slug>.webp   256 x 256 WebP still pictures (drawn at 640, cropped to what is in the picture)
  the frames file                the box around the whole movement (min and max corners, in metres; built from the body and
                                 what it moves, with fixed equipment only near them), the clip length, the Front, Side and
                                 Back camera angles worked out from the body (see bodyViews; VIEWS below for the few a
                                 review chose by hand) and, per angle, the parts that stand in front of the body and are drawn
                                 see-through (seeThrough), so the app player frames each model the same way without
                                 measuring on the phone. Only the slugs rendered are replaced; the others are kept.
Run from liftonrecord/ (under the shared lock), all of a list or only some slugs:
  flock -o /tmp/gym-heavy.lock python3 scripts/render-thumbs.py [--list top250] [--models DIR] [--slugs-file FILE] [slug ...]
"""
import argparse, asyncio, base64, functools, http.server, io, json, os, sys, threading
from PIL import Image, ImageChops
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIZE = 256
RENDER = 640  # drawn larger, then cropped to the body and props and scaled down, so small rows still show the movement
BACKGROUND = '#121212'  # colors.surface, the colour of an exercise row
PORT = int(os.environ.get('THUMB_PORT', '8297'))
REPO = os.path.dirname(ROOT)
LISTS = {
    'top50': ('src/data/top50.json', 'src/data/top50-frames.json', os.path.join(ROOT, 'assets/models')),
    'top250': ('src/data/top250-next.json', 'src/data/top250-frames.json', os.path.join(REPO, 'exports')),
}

# Camera angles a review chose by hand where the angle worked out from the body looks through equipment (GYM-242
# reviews in /home/claude/wt/top250-reviews/<slug>.md). Each replaces the yaw and pitch of that angle only.
VIEWS = {
    'high-bar-inverted-row': {'side': {'yaw': -72, 'pitch': 6}},  # the post moves off the hips
    'lever-abdominal-leg-raise': {'side': {'yaw': -70, 'pitch': 14}},  # past the weight stack
    'lever-horizontal-leg-press': {'side': {'yaw': -125, 'pitch': 12}},  # from behind the seat: knees, feet and plate clear
    'lever-seated-calf-press': {'side': {'yaw': -125, 'pitch': 12}},  # same machine: feet, ankles and plate edge clear
    'trap-bar-deadlift': {'side': {'yaw': -70, 'pitch': 6}},  # legs and hands show past the plate
    'trap-bar-standing-shrug': {'side': {'yaw': -70, 'pitch': 6}},  # as the trap bar deadlift
    'hip-clam-shell': {'front': {'pitch': 40}},  # from above the hips, the knee opening reads (still view front)
}


def crop(webp, rect):
    """Crops to a square around everything that is not background inside the frame box (rect, 0 to 1 of the picture;
    a tall tower or rack outside the box does not widen it), with a margin, and saves a SIZE x SIZE WebP."""
    im = Image.open(io.BytesIO(webp)).convert('RGB')
    bg = Image.new('RGB', im.size, BACKGROUND)
    diff = ImageChops.difference(im, bg).convert('L').point(lambda v: 255 if v > 18 else 0)
    inside = Image.new('L', im.size, 0)
    inside.paste(255, tuple(round(v * n) for v, n in zip(rect, (im.width, im.height, im.width, im.height))))
    box = ImageChops.multiply(diff, inside).getbbox() or (0, 0, im.width, im.height)
    cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
    side = max(box[2] - box[0], box[3] - box[1]) * 1.12
    side = min(max(side, im.width * 0.35), im.width)
    left = min(max(cx - side / 2, 0), im.width - side)
    top = min(max(cy - side / 2, 0), im.height - side)
    im = im.crop((round(left), round(top), round(left + side), round(top + side))).resize((SIZE, SIZE), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, 'WEBP', quality=80, method=6)
    return buf.getvalue()


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve(models):
    class Handler(Quiet):
        def translate_path(self, path):
            # /models/<slug>.glb comes from the list's model folder; everything else from liftonrecord/.
            if path.startswith('/models/'):
                return os.path.join(models, os.path.basename(path.split('?')[0]))
            return super().translate_path(path)

    handler = functools.partial(Handler, directory=ROOT)
    httpd = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


async def main(args):
    list_path, frames_rel, models = LISTS[args.list]
    models = os.path.abspath(args.models or models)
    only = set(args.slugs)
    if args.slugs_file:
        only |= {line.strip() for line in open(args.slugs_file) if line.strip() and not line.startswith('#')}
    rows = json.load(open(os.path.join(ROOT, list_path)))
    unknown = only - {r['slug'] for r in rows}
    if unknown:
        sys.exit(f'not in {list_path}: {sorted(unknown)}')
    frames_path = os.path.join(ROOT, frames_rel)
    frames = json.load(open(frames_path)) if os.path.exists(frames_path) else {}
    httpd = serve(models)
    out = os.path.join(ROOT, 'assets/exercises')
    os.makedirs(out, exist_ok=True)
    errors = []
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width': RENDER, 'height': RENDER})
        pg.on('pageerror', lambda e: errors.append(str(e)))
        await pg.goto(f'http://127.0.0.1:{PORT}/scripts/thumbs/render.html')
        await pg.wait_for_function('window.ready === true')
        for r in rows:
            if only and r['slug'] not in only:
                continue
            if not os.path.exists(os.path.join(models, f"{r['slug']}.glb")):
                errors.append(f"no model {models}/{r['slug']}.glb")
                continue
            res = await pg.evaluate('a => window.renderStill(a)', {
                'slug': r['slug'], 'size': SIZE, 'stillAt': r['stillAt'], 'stillView': r['stillView'], 'background': BACKGROUND,
                'model': f"/models/{r['slug']}.glb", 'views': VIEWS.get(r['slug'], {}) if args.list == 'top250' else {}})
            data = crop(base64.b64decode(res['url'].split(',', 1)[1]), res['rect'])
            with open(os.path.join(out, f"{r['slug']}.webp"), 'wb') as f:
                f.write(data)
            v = res['views']
            frames[r['slug']] = {'min': res['box']['min'], 'max': res['box']['max'], 'clipSeconds': round(res['clip']['duration'], 3),
                                 'lying': v['lying'], 'views': {k: v[k] for k in ('front', 'side', 'back')}}
            see = {k: res['seeThrough'][k] for k in ('front', 'side', 'back') if res['seeThrough'][k]}
            if see:
                frames[r['slug']]['seeThrough'] = see
            print(r['slug'], len(data), 'bytes', res['box'], 'see-through', res['seeThrough'], flush=True)
        await b.close()
    httpd.shutdown()
    with open(frames_path, 'w') as f:
        json.dump(dict(sorted(frames.items())), f, indent=1)
        f.write('\n')
    if errors:
        print('errors:', errors)
        sys.exit(1)


parser = argparse.ArgumentParser(description='Still pictures and player frames for the top 50 or the next 200.')
parser.add_argument('--list', choices=sorted(LISTS), default='top50')
parser.add_argument('--models', help='folder with <slug>.glb (default: assets/models for top50, ../exports for top250)')
parser.add_argument('--slugs-file', help='a file with one slug per line, to render only those (for example the rebuilt models)')
parser.add_argument('slugs', nargs='*', help='render only these slugs (default: the whole list)')
asyncio.run(main(parser.parse_args()))
