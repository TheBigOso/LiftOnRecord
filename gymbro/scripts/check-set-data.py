"""Runs the node unit tests of GYM-915 (better set data: warm-up sets, the four record kinds, supersets saved, up to
20 sets) `times` times (default 10, per GYM-100).

Compiles the test files (and what they import) to plain JavaScript in a temporary folder, the same way
scripts/check-stats-server.py does (TypeScript, no type check: `npx tsc --noEmit` does that), and runs each with
`node --test`. Nothing talks to a real server.

- src/sync/set-data.test.ts: 20 sets on the Workout screen, hold seconds, superset numbers, saved set rows with
  warm_up and seconds, the columns the app may send, logSet, and Last time leaving warm-ups out of the heaviest set.
- src/sync/domain-saved.test.ts: saved workouts through the sync engine and the real transport, including a saved
  superset that reloads paired on this device and another.
- src/workout/records-text.test.ts: the record message words and order, with the four record kinds.

The database side (the migration, row level security, a warm-up never changing a record) is checked by
supabase/tests/11915_set_data.test.sql through supabase/scripts/db-test.sh.

Run from gymbro/:
    python3 scripts/check-set-data.py [times]
Prints JSON with the number of checks and every failure.
"""
import json, os, re, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
TESTS = ['sync/set-data.test.ts', 'sync/domain-saved.test.ts', 'workout/records-text.test.ts']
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
    passed_total = 0
    for i in range(times):
        for t in TESTS:
            js = os.path.join(out, t[:-3] + '.js')
            r = subprocess.run(['node', '--test', '--test-reporter=tap', js], capture_output=True, text=True, cwd=out)
            passed = int((re.search(r'^# pass (\d+)', r.stdout, re.M) or [0, 0])[1])
            failed = int((re.search(r'^# fail (\d+)', r.stdout, re.M) or [0, 0])[1])
            passed_total += passed
            ok(r.returncode == 0 and failed == 0 and passed > 0, f'{t} run {i + 1}: {failed} failed\n' + r.stdout[-4000:] + r.stderr[-2000:])
    return passed_total


def main():
    times = int(sys.argv[1]) if len(sys.argv) > 1 else 10
    out = tempfile.mkdtemp(prefix='gym-915-test-')
    passed = 0
    try:
        if compile_to(out):
            passed = run(out, times)
    finally:
        shutil.rmtree(out, ignore_errors=True)
    print(json.dumps({'checks': checks, 'unit_tests_passed': passed, 'runs': times, 'failed': len(fails)}))
    for f in fails:
        print('FAIL:', f)
    sys.exit(1 if fails else 0)


main()
