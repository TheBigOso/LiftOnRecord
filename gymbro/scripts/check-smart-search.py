"""Runs the smarter search unit test (GYM-911): compiles src/home/smart-search.ts and smart-search.test.ts to plain
JavaScript in a temporary folder and runs the test with `node --test`, `times` times (default 10, per GYM-100). The
test reads the app's real exercise data from src/data, so it checks typos ("benhc pres"), gym shorthand ("rdl", "db"),
common lifts first ("chest" opens on presses), muscle groups first with nicknames, and speed over all 2,871 exercises.

Usage (from gymbro/):  python3 scripts/check-smart-search.py [times]
Prints JSON with the number of checks, unit tests passed and failures.
"""
import json, os, re, shutil, subprocess, sys, tempfile

ZONES = ['UTC', 'America/Los_Angeles', 'Pacific/Auckland', 'Asia/Kolkata', 'America/New_York']
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')


def main():
    times = int(sys.argv[1]) if len(sys.argv) > 1 else 10
    fails, checks, passed_total, timings = [], 0, 0, []
    out = tempfile.mkdtemp(prefix='smart-search-')
    try:
        config = {
            'compilerOptions': {
                'target': 'es2022', 'module': 'nodenext', 'moduleResolution': 'nodenext', 'rootDir': SRC, 'outDir': out,
                'noCheck': True, 'isolatedModules': True, 'skipLibCheck': True, 'esModuleInterop': True,
            },
            'files': [os.path.join(SRC, 'home', 'smart-search.test.ts')],
        }
        path = os.path.join(out, 'tsconfig.json')
        with open(path, 'w') as f:
            json.dump(config, f)
        r = subprocess.run(['node', os.path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc'), '-p', path], capture_output=True, text=True, cwd=ROOT)
        checks += 1
        if r.returncode != 0:
            fails.append('compile failed: ' + r.stdout[-2000:] + r.stderr[-2000:])
        else:
            test_file = os.path.join(out, 'home', 'smart-search.test.js')
            for i in range(times):
                r = subprocess.run(['node', '--test', '--test-reporter=tap', test_file], capture_output=True, text=True, cwd=out, env={**os.environ, 'TZ': ZONES[i % len(ZONES)], 'GYM_DATA': os.path.join(SRC, 'data')})
                passed = int((re.search(r'^# pass (\d+)', r.stdout, re.M) or [0, 0])[1])
                failed = int((re.search(r'^# fail (\d+)', r.stdout, re.M) or [0, 0])[1])
                passed_total += passed
                timings.extend(re.findall(r'^# (full-name searches.*|index build.*)$', r.stdout, re.M))
                checks += 1
                if r.returncode != 0 or failed or not passed:
                    fails.append(f'run {i + 1} ({ZONES[i % len(ZONES)]}): {failed} failed\n' + r.stdout[-3000:] + r.stderr[-1000:])
    finally:
        shutil.rmtree(out, ignore_errors=True)
    print(json.dumps({'checks': checks, 'runs': times, 'unit_tests_passed': passed_total, 'failed': len(fails), 'timings_last_run': timings[-2:]}))
    for f in fails:
        print('FAIL:', f)
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
