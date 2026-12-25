"""Checks the plan adapter (server wave 2, s12: Go Pro, plan and ads) without a phone, a store or a server.

Compiles src/plan/server.test.ts (and what it imports: src/plan/server.ts, src/server/api.ts, auth.ts, switch.ts)
to plain JavaScript in a temporary folder, with no type check (the project's `npx tsc --noEmit` does that), and
runs it with `node --test`: buy, refresh and Pro; cancel changes nothing; a failing refresh is "checking", never
Pro; restore; ad_status and record_ad_shown.

Run from liftonrecord/:
    python3 scripts/check-plan-server.py [times]
Prints JSON with the number of checks and every failure.
"""
import json, os, re, subprocess, sys, tempfile, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
checks = 0
fails = []


def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg)


def main():
    global checks
    times = int(sys.argv[1]) if len(sys.argv) > 1 else 1
    out = tempfile.mkdtemp(prefix='gym-plan-server-')
    try:
        config = {
            'compilerOptions': {
                'target': 'es2022', 'module': 'nodenext', 'moduleResolution': 'nodenext', 'rootDir': SRC, 'outDir': out,
                'noCheck': True, 'isolatedModules': True, 'skipLibCheck': True, 'esModuleInterop': True,
            },
            'files': [os.path.join(SRC, 'plan', 'server.test.ts')],
        }
        path = os.path.join(out, 'tsconfig.json')
        with open(path, 'w') as f:
            json.dump(config, f)
        tsc = os.path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc')
        r = subprocess.run(['node', tsc, '-p', path], capture_output=True, text=True, cwd=ROOT)
        ok(r.returncode == 0, 'compile failed: ' + r.stdout[-2000:] + r.stderr[-2000:])
        if r.returncode == 0:
            test_file = os.path.join(out, 'plan', 'server.test.js')
            for i in range(times):
                r = subprocess.run(['node', '--test', '--test-reporter=tap', test_file], capture_output=True, text=True, cwd=out)
                passed = int((re.search(r'^# pass (\d+)', r.stdout, re.M) or [0, 0])[1])
                failed = int((re.search(r'^# fail (\d+)', r.stdout, re.M) or [0, 0])[1])
                ok(r.returncode == 0 and failed == 0 and passed > 0, f'unit tests run {i + 1}: {failed} failed\n' + r.stdout[-4000:] + r.stderr[-2000:])
                checks += passed
    finally:
        shutil.rmtree(out, ignore_errors=True)
    print(json.dumps({'checks': checks, 'failed': len(fails), 'fails': fails}, indent=1))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
