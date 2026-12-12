"""A local stand-in for Supabase Storage's public object address (GYM-241), for scripts/check-model-storage.py only.

Serves GET and HEAD /storage/v1/object/public/exercise-models/<slug>/<sha12>.glb for every model in
src/data/model-manifest.json (the top 250) and src/data/library-models.json (every exercise, GYM-266), with the
headers a browser needs (CORS, content type, length). Anything else is 404.

The files are the small ones the real bucket holds (an exercise's own movement and equipment, without the shared
body). Each is made the first time it is asked for, by `node scripts/make-library-models.mjs --out <folder> <slug>`,
which reads the whole model straight from git (no checkout, no download) and writes the small file; it is kept in
--cache for the next run.

Test controls (plain GET, answered with JSON):
  /__stats          the number of model requests per path so far
  /__break?path=P   the next answer for path P is damaged (one byte changed), to test the sha256 check and retry
  /__reset          forgets the counts

Usage (from gymbro/, never inside flock, it is a server):
  nohup python3 scripts/storage-stand-in.py --port 8721 [--repo <repo with the model files in git>] [--chunk-ms 15] > /tmp/storage-8721.log 2>&1 &
--chunk-ms sends each model in 8 KB pieces with a pause between them, so the app's download progress can be seen.
"""
import argparse, json, os, subprocess, sys, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

APP = Path(__file__).resolve().parent.parent
PREFIX = '/storage/v1/object/public/'

parser = argparse.ArgumentParser()
parser.add_argument('--port', type=int, default=8721)
parser.add_argument('--repo', default=str(APP.parent), help='the repo whose git objects hold the model files (default: this one)')
parser.add_argument('--ref', default='', help='not used any more: the commit is the one in scripts/make-library-models.mjs')
parser.add_argument('--cache', default='/tmp/gym-small-models', help='where the small files are kept between runs')
parser.add_argument('--chunk-ms', type=float, default=0)
args = parser.parse_args()

manifest = json.loads((APP / 'src' / 'data' / 'model-manifest.json').read_text())
by_path = {m['path']: m for m in manifest['models']}
library = json.loads((APP / 'src' / 'data' / 'library-models.json').read_text())
for slug, row in library['models'].items():
    by_path.setdefault(f'{slug}/{row[1][:12]}.glb', {'slug': slug, 'path': f'{slug}/{row[1][:12]}.glb', 'bytes': row[0], 'sha256': row[1]})
bucket = manifest['bucket']
counts: dict[str, int] = {}
broken: set[str] = set()
cache: dict[str, bytes] = {}
lock = threading.Lock()


def model_bytes(entry) -> bytes:
    """The small file for this model, as the bucket holds it: made once, then read from the cache folder."""
    slug = entry['slug']
    with lock:
        if slug not in cache:
            file = os.path.join(args.cache, entry['path'])
            if not os.path.exists(file) or os.path.getsize(file) != entry['bytes']:
                made = subprocess.run(['node', '--no-warnings', str(APP / 'scripts' / 'make-library-models.mjs'), '--repo', args.repo, '--out', args.cache, slug], capture_output=True, text=True, cwd=APP)
                if made.returncode != 0 or not os.path.exists(file):
                    sys.stdout.write(f'could not make {slug}: {made.stdout[-300:]} {made.stderr[-300:]}\n')
                    sys.stdout.flush()
                    return b''
            with open(file, 'rb') as f:
                cache[slug] = f.read()
        return cache[slug]


class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *a):
        sys.stdout.write('%s %s\n' % (self.command, self.path))
        sys.stdout.flush()

    def cors(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', '*')
        self.send_header('Access-Control-Expose-Headers', 'Content-Length')

    def json(self, body, status=200):
        data = json.dumps(body).encode()
        self.send_response(status)
        self.cors()
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_OPTIONS(self):
        self.send_response(204)
        self.cors()
        self.end_headers()

    def do_HEAD(self):
        self.serve(head=True)

    def do_GET(self):
        url = urlparse(self.path)
        if url.path == '/__stats':
            with lock:
                return self.json({'counts': counts})
        if url.path == '/__reset':
            with lock:
                counts.clear()
                broken.clear()
            return self.json({'ok': True})
        if url.path == '/__break':
            path = parse_qs(url.query).get('path', [''])[0]
            with lock:
                broken.add(path)
            return self.json({'ok': path in by_path})
        self.serve(head=False)

    def serve(self, head):
        url = urlparse(self.path)
        want = f'{PREFIX}{bucket}/'
        path = url.path[len(want):] if url.path.startswith(want) else ''
        entry = by_path.get(path)
        if not entry:
            return self.json({'statusCode': '404', 'error': 'not_found', 'message': 'Object not found'}, 404)
        data = model_bytes(entry)
        if not data:
            return self.json({'statusCode': '500', 'error': 'stand_in', 'message': 'The stand-in could not make this file'}, 500)
        with lock:
            if not head:
                counts[path] = counts.get(path, 0) + 1
            damaged = not head and path in broken
            broken.discard(path) if damaged else None
        if damaged:
            data = bytes([data[0] ^ 0xFF]) + data[1:]
        self.send_response(200)
        self.cors()
        self.send_header('Content-Type', 'model/gltf-binary')
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'max-age=31536000')
        self.end_headers()
        if head:
            return
        step = 8 * 1024
        try:
            for i in range(0, len(data), step):
                self.wfile.write(data[i:i + step])
                if args.chunk_ms:
                    self.wfile.flush()
                    time.sleep(args.chunk_ms / 1000)
        except (BrokenPipeError, ConnectionResetError):
            pass


print(f'storage stand-in on http://localhost:{args.port}{PREFIX}{bucket}/ ({len(by_path)} models, small files kept in {args.cache})', flush=True)
ThreadingHTTPServer(('127.0.0.1', args.port), Handler).serve_forever()
