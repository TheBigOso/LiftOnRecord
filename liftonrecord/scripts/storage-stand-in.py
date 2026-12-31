"""A local stand-in for the address the exercise models are downloaded from (GYM-241, GYM-417), for the check scripts.

Serves the files of new-models/ (GET and HEAD /library/<id>.glb, /library/<id>.mask and the same under /models/) with the
headers a browser needs (CORS, content type, length). Anything else is 404.

Test controls (plain GET, answered with JSON):
  /__stats          the number of model requests per path so far
  /__break?path=P   the next answer for path P is damaged (one byte changed), to test the sha256 check and retry
  /__reset          forgets the counts

Usage (from liftonrecord/, never inside flock, it is a server):
  nohup python3 scripts/storage-stand-in.py --port 8721 [--models ../new-models] [--chunk-ms 15] [--chunk-kb 64] > /tmp/storage-8721.log 2>&1 &
--chunk-ms sends each model in 64 KB pieces (--chunk-kb) with a pause between them, so the app's download progress can be seen.
"""
import argparse, json, re, sys, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

APP = Path(__file__).resolve().parent.parent

parser = argparse.ArgumentParser()
parser.add_argument('--port', type=int, default=8721)
parser.add_argument('--models', default=str(APP.parent / 'new-models'))
parser.add_argument('--chunk-ms', type=float, default=0)
parser.add_argument('--chunk-kb', type=int, default=64)
args = parser.parse_args()

folder = Path(args.models).resolve()
counts: dict[str, int] = {}
broken: set[str] = set()
lock = threading.Lock()


def file_for(path: str) -> Path | None:
    """The file of a path such as models/push-up.glb, or None. Only names the app asks for, so never outside the folder."""
    file = folder / path
    return file if re.fullmatch(r'(models|library)/[a-z0-9-]+\.(glb|mask)', path) and file.is_file() else None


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
            return self.json({'ok': file_for(path) is not None})
        self.serve(head=False)

    def serve(self, head):
        url = urlparse(self.path)
        path = url.path.lstrip('/')
        file = file_for(path)
        if not file:
            return self.json({'error': 'not_found'}, 404)
        data = file.read_bytes()
        with lock:
            if not head:
                counts[path] = counts.get(path, 0) + 1
            damaged = not head and path in broken
            broken.discard(path) if damaged else None
        if damaged:
            data = bytes([data[0] ^ 0xFF]) + data[1:]
        self.send_response(200)
        self.cors()
        self.send_header('Content-Type', 'application/octet-stream')
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'max-age=31536000')
        self.end_headers()
        if head:
            return
        step = args.chunk_kb * 1024
        try:
            for i in range(0, len(data), step):
                self.wfile.write(data[i:i + step])
                if args.chunk_ms:
                    self.wfile.flush()
                    time.sleep(args.chunk_ms / 1000)
        except (BrokenPipeError, ConnectionResetError):
            pass


print(f'model stand-in on http://localhost:{args.port}/ (files from {folder})', flush=True)
ThreadingHTTPServer(('127.0.0.1', args.port), Handler).serve_forever()
