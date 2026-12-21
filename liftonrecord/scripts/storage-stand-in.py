"""A local stand-in for Supabase Storage's public object address (GYM-241), for scripts/check-model-storage.py only.

Serves GET and HEAD /storage/v1/object/public/exercise-models/<slug>/<sha12>.glb for every model in
src/data/model-manifest.json, read straight from git (`git -C <repo> show <ref>:exports/<slug>.glb`), with the
headers a browser needs (CORS, content type, length). Anything else is 404.

Test controls (plain GET, answered with JSON):
  /__stats          the number of model requests per path so far
  /__break?path=P   the next answer for path P is damaged (one byte changed), to test the sha256 check and retry
  /__reset          forgets the counts

Usage (from liftonrecord/, never inside flock, it is a server):
  nohup python3 scripts/storage-stand-in.py --port 8721 [--repo /home/claude/work/gym] [--ref <commit>] [--chunk-ms 15] > /tmp/storage-8721.log 2>&1 &
--chunk-ms sends each model in 64 KB pieces with a pause between them, so the app's download progress can be seen.
"""
import argparse, json, subprocess, sys, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

APP = Path(__file__).resolve().parent.parent
PREFIX = '/storage/v1/object/public/'

parser = argparse.ArgumentParser()
parser.add_argument('--port', type=int, default=8721)
parser.add_argument('--repo', default='/home/claude/work/gym')
parser.add_argument('--ref', default='', help='default: the commit the manifest was made from')
parser.add_argument('--chunk-ms', type=float, default=0)
args = parser.parse_args()

manifest = json.loads((APP / 'src' / 'data' / 'model-manifest.json').read_text())
if not args.ref:
    args.ref = manifest['madeFrom'].split(' at ')[-1]
by_path = {m['path']: m for m in manifest['models']}
bucket = manifest['bucket']
counts: dict[str, int] = {}
broken: set[str] = set()
cache: dict[str, bytes] = {}
lock = threading.Lock()


def model_bytes(slug: str) -> bytes:
    with lock:
        if slug not in cache:
            cache[slug] = subprocess.run(['git', '-C', args.repo, 'show', f'{args.ref}:exports/{slug}.glb'], capture_output=True, check=True).stdout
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
        data = model_bytes(entry['slug'])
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
        step = 64 * 1024
        try:
            for i in range(0, len(data), step):
                self.wfile.write(data[i:i + step])
                if args.chunk_ms:
                    self.wfile.flush()
                    time.sleep(args.chunk_ms / 1000)
        except (BrokenPipeError, ConnectionResetError):
            pass


print(f'storage stand-in on http://localhost:{args.port}{PREFIX}{bucket}/ ({len(by_path)} models from {args.ref})', flush=True)
ThreadingHTTPServer(('127.0.0.1', args.port), Handler).serve_forever()
