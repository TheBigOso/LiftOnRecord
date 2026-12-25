"""Runs the Workout ideas unit test (GYM-909, #909): compiles src/pick/ideas/workout-ideas*.ts to plain JavaScript in a
temporary folder and runs it with `node --test`, `times` times (default 10, per GYM-100), each run in another time zone.
It checks that there are 76 workouts (the first 36 and the 40 of GYM-293.1) with unique names and ids and no workout
repeated, that every exercise is in the library (src/data), that batch 1 uses only exercises the first 36 do not, that the
sets and reps load as written, and that the group, equipment and minutes filters return the right workouts. It also
prints coverage: how many of the library's exercises are in at least one workout, before batch 1 and now.

Usage (from liftonrecord/):  python3 scripts/check-workout-ideas.py [times]
Prints JSON with the number of checks, unit tests passed, failures and coverage.
"""
import json, os, re, shutil, subprocess, sys, tempfile

ZONES = ['UTC', 'America/Los_Angeles', 'Pacific/Auckland', 'Asia/Kolkata', 'America/New_York']
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')


def coverage():
    """Library exercises that are in at least one workout: the first 36 only (before GYM-293.1) and all of them (now)."""
    pattern = re.compile(r'\{ id: "([^"]+)", scheme')
    ideas = os.path.join(SRC, 'pick', 'ideas')
    first = set(pattern.findall(open(os.path.join(ideas, 'workout-ideas-data.ts')).read()))
    batch1 = set(pattern.findall(open(os.path.join(ideas, 'workout-ideas-batch-1.ts')).read()))
    library = json.load(open(os.path.join(SRC, 'data', 'exercise-groups.json')))
    return {'library': len(library), 'before': len(first & library.keys()), 'after': len((first | batch1) & library.keys())}


def main():
    times = int(sys.argv[1]) if len(sys.argv) > 1 else 10
    fails, checks, passed_total = [], 0, 0
    out = tempfile.mkdtemp(prefix='workout-ideas-')
    try:
        config = {
            'compilerOptions': {
                'target': 'es2022', 'module': 'nodenext', 'moduleResolution': 'nodenext', 'rootDir': SRC, 'outDir': out,
                'noCheck': True, 'isolatedModules': True, 'skipLibCheck': True, 'esModuleInterop': True,
            },
            'files': [os.path.join(SRC, 'pick', 'ideas', 'workout-ideas.test.ts')],
        }
        path = os.path.join(out, 'tsconfig.json')
        with open(path, 'w') as f:
            json.dump(config, f)
        r = subprocess.run(['node', os.path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc'), '-p', path], capture_output=True, text=True, cwd=ROOT)
        checks += 1
        if r.returncode != 0:
            fails.append('compile failed: ' + r.stdout[-2000:] + r.stderr[-2000:])
        else:
            test_file = os.path.join(out, 'pick', 'ideas', 'workout-ideas.test.js')
            for i in range(times):
                r = subprocess.run(['node', '--test', '--test-reporter=tap', test_file], capture_output=True, text=True, cwd=out, env={**os.environ, 'GYM_DATA': os.path.join(SRC, 'data'), 'TZ': ZONES[i % len(ZONES)]})
                passed = int((re.search(r'^# pass (\d+)', r.stdout, re.M) or [0, 0])[1])
                failed = int((re.search(r'^# fail (\d+)', r.stdout, re.M) or [0, 0])[1])
                passed_total += passed
                checks += 1
                if r.returncode != 0 or failed or not passed:
                    fails.append(f'run {i + 1} ({ZONES[i % len(ZONES)]}): {failed} failed\n' + r.stdout[-3000:] + r.stderr[-1000:])
    finally:
        shutil.rmtree(out, ignore_errors=True)
    print(json.dumps({'checks': checks, 'runs': times, 'unit_tests_passed': passed_total, 'failed': len(fails), 'coverage': coverage()}))
    for f in fails:
        print('FAIL:', f)
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
