"""Unit tests for the AI coach and Developer panel server adapters (server wave 2, stream s11).

Compiles src/coach/server.test.ts and src/developer/server.test.ts (and what they import: the adapters and
src/server/api.ts) to plain JavaScript in a temporary folder, without a type check (the project's own
`npx tsc --noEmit` does that), and runs them with `node --test` against a fake fetch and a fake Supabase.
Nothing talks to a real server, and no browser is needed.

Run from liftonrecord/:
    python3 scripts/check-coach-dev-server.py [times]
Prints JSON with the number of checks and every failure; exits 1 on a failure.
"""
import json, os, re, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
TESTS = [os.path.join('coach', 'server.test.ts'), os.path.join('developer', 'server.test.ts')]
checks = 0
fails = []


def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg)


def compile_to(out):
    config = {
        'compilerOptions': {
            'target': 'es2022', 'module': 'nodenext', 'moduleResolution': 'nodenext', 'rootDir': SRC, 'outDir': out,
            'noCheck': True, 'isolatedModules': True, 'skipLibCheck': True, 'esModuleInterop': True,
        },
        'files': [os.path.join(SRC, t) for t in TESTS],
    }
    path = os.path.join(out, 'tsconfig.json')
    with open(path, 'w') as f:
        json.dump(config, f)
    tsc = os.path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc')
    r = subprocess.run(['node', tsc, '-p', path], capture_output=True, text=True, cwd=ROOT)
    ok(r.returncode == 0, 'compile failed: ' + r.stdout[-2000:] + r.stderr[-2000:])
    return r.returncode == 0


def run(out, times):
    global checks
    passed_total = 0
    for i in range(times):
        for t in TESTS:
            js = os.path.join(out, t[:-3] + '.js')
            r = subprocess.run(['node', '--test', '--test-reporter=tap', js], capture_output=True, text=True, cwd=out)
            passed = int((re.search(r'^# pass (\d+)', r.stdout, re.M) or [0, 0])[1])
            failed = int((re.search(r'^# fail (\d+)', r.stdout, re.M) or [0, 0])[1])
            ok(r.returncode == 0 and failed == 0 and passed > 0, f'{t} run {i + 1}: {failed} failed\n' + r.stdout[-4000:] + r.stderr[-2000:])
            checks += passed
            passed_total += passed
    return passed_total


def main():
    times = int(sys.argv[1]) if len(sys.argv) > 1 else 1
    out = tempfile.mkdtemp(prefix='gym-coach-dev-test-')
    try:
        passed = run(out, times) if compile_to(out) else 0
    finally:
        shutil.rmtree(out, ignore_errors=True)
    print(json.dumps({'checks': checks, 'unit_tests_passed': passed, 'failed': len(fails), 'fails': fails}, indent=1))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
