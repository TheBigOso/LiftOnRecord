"""Runs the GYM-226 unit test: compiles src/workout/compare-last.ts, records-text.ts and compare-last.test.ts to plain
JavaScript in a temporary folder and runs the test with `node --test`, `times` times (default 10, per GYM-100):
records a set beats (best ever, 90 days only, a tie), "compared with last time" after a heavier, lighter and equal
workout, the first time, kg and lb, offline (server rows that do not hold every checked set), bodyweight. Each run
uses another time zone, as the other checks do.

Usage (from gymbro/):  python3 scripts/check-compare-last.py [times]
Prints JSON with the number of checks, unit tests passed and failures.
"""
import json, os, re, shutil, subprocess, sys, tempfile

ZONES = ['UTC', 'America/Los_Angeles', 'Pacific/Auckland', 'Asia/Kolkata', 'America/New_York']
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')


def main():
    times = int(sys.argv[1]) if len(sys.argv) > 1 else 10
    fails, checks, passed_total = [], 0, 0
    out = tempfile.mkdtemp(prefix='compare-last-')
    try:
        config = {
            'compilerOptions': {
                'target': 'es2022', 'module': 'nodenext', 'moduleResolution': 'nodenext', 'rootDir': SRC, 'outDir': out,
                'noCheck': True, 'isolatedModules': True, 'skipLibCheck': True, 'esModuleInterop': True,
            },
            'files': [os.path.join(SRC, 'workout', 'compare-last.test.ts')],
        }
        path = os.path.join(out, 'tsconfig.json')
        with open(path, 'w') as f:
            json.dump(config, f)
        r = subprocess.run(['node', os.path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc'), '-p', path], capture_output=True, text=True, cwd=ROOT)
        checks += 1
        if r.returncode != 0:
            fails.append('compile failed: ' + r.stdout[-2000:] + r.stderr[-2000:])
        else:
            test_file = os.path.join(out, 'workout', 'compare-last.test.js')
            for i in range(times):
                r = subprocess.run(['node', '--test', '--test-reporter=tap', test_file], capture_output=True, text=True, cwd=out, env={**os.environ, 'TZ': ZONES[i % len(ZONES)]})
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
