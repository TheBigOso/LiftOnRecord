"""Runs the past workouts unit tests (GYM-912): compiles src/past-workouts/logic.test.ts and
src/sync/domain-past.test.ts (with what they import) to plain JavaScript in a temporary folder and runs both with
`node --test`, `times` times (default 10, per GYM-100). Each run uses another time zone (UTC, Los Angeles, Auckland,
Kolkata, New York), so days are checked on both sides of UTC.

logic.test.ts: typed text (decimal comma too), editing a set updates weight moved and best sets, delete with Undo,
logged workouts on the right day, weeks Monday to Sunday. domain-past.test.ts: logged offline and sent once, a lost
answer keeps one copy, an edit changes the same rows, remove and Undo.

Usage (from gymbro/):  python3 scripts/check-past-workouts.py [times]
Prints JSON with the number of checks, unit tests passed and failures.
"""
import json, os, re, shutil, subprocess, sys, tempfile

ZONES = ['UTC', 'America/Los_Angeles', 'Pacific/Auckland', 'Asia/Kolkata', 'America/New_York']
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')


def main():
    times = int(sys.argv[1]) if len(sys.argv) > 1 else 10
    fails, checks, passed_total = [], 0, 0
    out = tempfile.mkdtemp(prefix='past-workouts-')
    try:
        config = {
            'compilerOptions': {
                'target': 'es2022', 'module': 'nodenext', 'moduleResolution': 'nodenext', 'rootDir': SRC, 'outDir': out,
                'noCheck': True, 'isolatedModules': True, 'skipLibCheck': True, 'esModuleInterop': True,
            },
            'files': [os.path.join(SRC, 'past-workouts', 'logic.test.ts'), os.path.join(SRC, 'sync', 'domain-past.test.ts')],
        }
        path = os.path.join(out, 'tsconfig.json')
        with open(path, 'w') as f:
            json.dump(config, f)
        r = subprocess.run(['node', os.path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc'), '-p', path], capture_output=True, text=True, cwd=ROOT)
        checks += 1
        if r.returncode != 0:
            fails.append('compile failed: ' + r.stdout[-2000:] + r.stderr[-2000:])
        else:
            test_files = [os.path.join(out, 'past-workouts', 'logic.test.js'), os.path.join(out, 'sync', 'domain-past.test.js')]
            for i in range(times):
                r = subprocess.run(['node', '--test', '--test-reporter=tap', *test_files], capture_output=True, text=True, cwd=out, env={**os.environ, 'TZ': ZONES[i % len(ZONES)]})
                passed = int((re.search(r'^# pass (\d+)', r.stdout, re.M) or [0, 0])[1])
                failed = int((re.search(r'^# fail (\d+)', r.stdout, re.M) or [0, 0])[1])
                passed_total += passed
                checks += 1
                if r.returncode != 0 or failed or not passed:
                    fails.append(f'run {i + 1} ({ZONES[i % len(ZONES)]}): {failed} failed\n' + r.stdout[-3000:] + r.stderr[-1000:])
    finally:
        shutil.rmtree(out, ignore_errors=True)
    print(json.dumps({'checks': checks, 'runs': times, 'unit_tests_passed': passed_total, 'failed': len(fails)}))
    for f in fails:
        print('FAIL:', f)
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
