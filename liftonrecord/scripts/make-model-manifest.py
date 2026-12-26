#!/usr/bin/env python3
"""Builds src/data/model-manifest.json (GYM-241): one line per top 250 exercise model with its Storage path, size
and sha256, plus a version number.

The models are read straight from git, never from a working copy, so the manifest always matches one commit:
    git -C <repo> show <ref>:exports/<slug>.glb

The path holds the first 12 characters of the file's sha256 ("<slug>/<sha12>.glb"), so a changed model gets a new
path and a copy saved on a phone is never mistaken for the new one (GYM-241: "a path that includes its version").
The version number goes up by one whenever any line changes; with no change the file is left as it was.

Usage: python3 scripts/make-model-manifest.py [--repo /home/claude/work/gym] [--ref <commit or branch>] [--check]
  --ref     the commit whose exports/ to read (default HEAD of --repo; the first manifest used 78a76cc, top250-exercises).
  --check   build in memory and fail (exit 1) if src/data/model-manifest.json differs, without writing it.
"""

import argparse
import hashlib
import json
import subprocess
import sys
from pathlib import Path

APP = Path(__file__).resolve().parent.parent
OUT = APP / 'src' / 'data' / 'model-manifest.json'
BUCKET = 'exercise-models'
# The bucket refuses bigger files (supabase/migrations/10700_exercise_models_bucket.sql).
MAX_BYTES = 5 * 1024 * 1024


def slugs() -> list[str]:
    top50 = json.loads((APP / 'src' / 'data' / 'top50.json').read_text())
    nxt = json.loads((APP / 'src' / 'data' / 'top250-next.json').read_text())
    rows = nxt if isinstance(nxt, list) else nxt['rows']
    out = [r['slug'] for r in top50] + [r['slug'] for r in rows]
    if len(out) != len(set(out)):
        sys.exit('duplicate slugs in top50.json and top250-next.json')
    return out


def read_model(repo: str, ref: str, slug: str) -> bytes:
    result = subprocess.run(['git', '-C', repo, 'show', f'{ref}:exports/{slug}.glb'], capture_output=True)
    if result.returncode != 0:
        sys.exit(f'no model for {slug} at {ref}: {result.stderr.decode().strip()}')
    data = result.stdout
    if data[:4] != b'glTF':
        sys.exit(f'{slug}: not a binary glTF file')
    if len(data) > MAX_BYTES:
        sys.exit(f'{slug}: {len(data)} bytes is over the bucket limit of {MAX_BYTES}')
    return data


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument('--repo', default='/home/claude/work/gym')
    parser.add_argument('--ref', default='HEAD')
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()

    commit = subprocess.run(['git', '-C', args.repo, 'rev-parse', '--short', args.ref], capture_output=True, text=True, check=True).stdout.strip()
    models = []
    for slug in slugs():
        data = read_model(args.repo, args.ref, slug)
        sha = hashlib.sha256(data).hexdigest()
        models.append({'slug': slug, 'path': f'{slug}/{sha[:12]}.glb', 'bytes': len(data), 'sha256': sha})

    old = json.loads(OUT.read_text()) if OUT.exists() else None
    version = 1
    if old:
        version = old['version'] if old['models'] == models else old['version'] + 1
    manifest = {
        'version': version,
        'bucket': BUCKET,
        'madeFrom': f'exports/ at {commit}',
        'totalBytes': sum(m['bytes'] for m in models),
        'models': models,
    }
    text = json.dumps(manifest, indent=1) + '\n'
    if args.check:
        same = old is not None and old['models'] == models
        print(json.dumps({'models': len(models), 'same': same}))
        sys.exit(0 if same else 1)
    if old and old['models'] == models:
        print(f'unchanged: {len(models)} models, version {version}')
        return
    OUT.write_text(text)
    print(f'wrote {OUT.relative_to(APP)}: {len(models)} models, {manifest["totalBytes"] / 1e6:.1f} MB, version {version}')


if __name__ == '__main__':
    main()
