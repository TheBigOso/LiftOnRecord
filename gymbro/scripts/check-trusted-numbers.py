"""Runs the GYM-917 unit test (numbers you can trust): compiles src/numbers/trusted.test.ts and what it imports
(profile/units, workout/sets, workout/log-bar-rules, stats/adapter, sync/domain) to plain JavaScript in a temporary
folder and runs it with `node --test`, `times` times (default 10, per GYM-100). Runs alternate Los Angeles (UTC-8)
and Tokyo (UTC+9), with UTC, Auckland and Kolkata in between, so the decimal comma, the odd-jump question, workout
length and the day math Stats uses at 11:59 pm are proven on both sides of UTC.

Usage (from gymbro/):  python3 scripts/check-trusted-numbers.py [times]
Prints JSON with the number of checks, unit tests passed and failures.
"""
import json, os, re, shutil, subprocess, sys, tempfile

ZONES = ['America/Los_Angeles', 'Asia/Tokyo', 'UTC', 'America/Los_Angeles', 'Asia/Tokyo', 'Pacific/Auckland', 'America/Los_Angeles', 'Asia/Tokyo', 'Asia/Kolkata', 'Asia/Tokyo']
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')


def main():
    times = int(sys.argv[1]) if len(sys.argv) > 1 else 10
    fails, checks, passed_total, zones_run = [], 0, 0, set()
    out = tempfile.mkdtemp(prefix='trusted-numbers-')
    try:
        config = {
            'compilerOptions': {
                'target': 'es2022', 'module': 'nodenext', 'moduleResolution': 'nodenext', 'rootDir': SRC, 'outDir': out,
                'noCheck': True, 'isolatedModules': True, 'skipLibCheck': True, 'esModuleInterop': True,
            },
            'files': [os.path.join(SRC, 'numbers', 'trusted.test.ts')],
        }
        path = os.path.join(out, 'tsconfig.json')
        with open(path, 'w') as f:
            json.dump(config, f)
        r = subprocess.run(['node', os.path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc'), '-p', path], capture_output=True, text=True, cwd=ROOT)
        checks += 1
        if r.returncode != 0:
            fails.append('compile failed: ' + r.stdout[-2000:] + r.stderr[-2000:])
        else:
            test_file = os.path.join(out, 'numbers', 'trusted.test.js')
            for i in range(times):
                zone = ZONES[i % len(ZONES)]
                r = subprocess.run(['node', '--test', '--test-reporter=tap', test_file], capture_output=True, text=True, cwd=out, env={**os.environ, 'TZ': zone})
                passed = int((re.search(r'^# pass (\d+)', r.stdout, re.M) or [0, 0])[1])
                failed = int((re.search(r'^# fail (\d+)', r.stdout, re.M) or [0, 0])[1])
                passed_total += passed
                checks += 1
                zones_run.add(zone)
                if r.returncode != 0 or failed or not passed:
                    fails.append(f'run {i + 1} ({zone}): {failed} failed\n' + r.stdout[-3000:] + r.stderr[-1000:])
    finally:
        shutil.rmtree(out, ignore_errors=True)
    print(json.dumps({'checks': checks, 'runs': times, 'zones': sorted(zones_run), 'unit_tests_passed': passed_total, 'failed': len(fails)}))
    for f in fails:
        print('FAIL:', f)
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
