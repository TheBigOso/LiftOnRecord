"""Runs the Variations of this unit test (GYM-907): compiles src/workout/variations.ts and variations.test.ts to plain
JavaScript in a temporary folder and runs the test with `node --test`, `times` times (default 10, per GYM-100). The test
checks the rule on all 2,871 library exercises (at least 3 variations each, never itself, the ticket order, the right
kind on every card) and on small made-up lists (exact order, hand-picked lists win, the muscle group fill).
It also checks that src/data/exercise-variations.json matches what scripts/make-variations.py writes from the library.

Usage (from gymbro/):  python3 scripts/check-variations.py [times]
Prints JSON with the number of checks, unit tests passed and failures.
"""
import json, os, re, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')


def main():
    times = int(sys.argv[1]) if len(sys.argv) > 1 else 10
    fails, checks, passed_total = [], 0, 0
    # The data file must be what the generator makes from the library files today.
    data = os.path.join(SRC, 'data', 'exercise-variations.json')
    before = open(data, 'rb').read()
    r = subprocess.run([sys.executable, os.path.join(ROOT, 'scripts', 'make-variations.py')], capture_output=True, text=True, cwd=ROOT)
    after = open(data, 'rb').read()
    checks += 1
    if r.returncode != 0 or before != after:
        fails.append('src/data/exercise-variations.json is out of date: run python3 scripts/make-variations.py\n' + r.stdout + r.stderr)
    out = tempfile.mkdtemp(prefix='variations-')
    try:
        config = {
            'compilerOptions': {
                'target': 'es2022', 'module': 'nodenext', 'moduleResolution': 'nodenext', 'rootDir': SRC, 'outDir': out,
                'noCheck': True, 'isolatedModules': True, 'skipLibCheck': True, 'esModuleInterop': True,
            },
            'files': [os.path.join(SRC, 'workout', 'variations.test.ts')],
        }
        path = os.path.join(out, 'tsconfig.json')
        with open(path, 'w') as f:
            json.dump(config, f)
        r = subprocess.run(['node', os.path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc'), '-p', path], capture_output=True, text=True, cwd=ROOT)
        checks += 1
        if r.returncode != 0:
            fails.append('compile failed: ' + r.stdout[-2000:] + r.stderr[-2000:])
        else:
            test_file = os.path.join(out, 'workout', 'variations.test.js')
            for i in range(times):
                r = subprocess.run(['node', '--test', '--test-reporter=tap', test_file], capture_output=True, text=True, cwd=out, env={**os.environ, 'GYM_APP': ROOT})
                passed = int((re.search(r'^# pass (\d+)', r.stdout, re.M) or [0, 0])[1])
                failed = int((re.search(r'^# fail (\d+)', r.stdout, re.M) or [0, 0])[1])
                passed_total += passed
                checks += 1
                if r.returncode != 0 or failed or not passed:
                    fails.append(f'run {i + 1}: {failed} failed\n' + r.stdout[-3000:] + r.stderr[-1000:])
    finally:
        shutil.rmtree(out, ignore_errors=True)
    print(json.dumps({'checks': checks, 'runs': times, 'unit_tests_passed': passed_total, 'failed': len(fails)}))
    for f in fails:
        print('FAIL:', f)
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
