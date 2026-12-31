"""Runs the unit tests of the model source (GYM-241) and the still pictures (GYM-420): compiles them to plain
JavaScript in a temporary folder and runs the test with `node --test`, `times` times (default 10, per GYM-100).

Usage (from liftonrecord/):  python3 scripts/check-model-source.py [times]
Prints JSON with the number of checks, unit tests passed and failures.
"""
import json, os, re, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
TESTS = ['model-source.test', 'png.test']


def main():
    times = int(sys.argv[1]) if len(sys.argv) > 1 else 10
    fails, checks, passed_total = [], 0, 0
    out = tempfile.mkdtemp(prefix='model-source-')
    try:
        config = {
            'compilerOptions': {
                'target': 'es2022', 'module': 'nodenext', 'moduleResolution': 'nodenext', 'rootDir': SRC, 'outDir': out,
                'noCheck': True, 'isolatedModules': True, 'skipLibCheck': True, 'esModuleInterop': True,
            },
            'files': [os.path.join(SRC, 'exercises', name + '.ts') for name in TESTS] + [os.path.join(SRC, 'types', 'three.d.ts')],
        }
        path = os.path.join(out, 'tsconfig.json')
        with open(path, 'w') as f:
            json.dump(config, f)
        r = subprocess.run(['node', os.path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc'), '-p', path], capture_output=True, text=True, cwd=ROOT)
        checks += 1
        if r.returncode != 0:
            fails.append('compile failed: ' + r.stdout[-2000:] + r.stderr[-2000:])
        else:
            os.symlink(os.path.join(ROOT, 'node_modules'), os.path.join(out, 'node_modules'))  # three.js, for png.ts
            test_files = [os.path.join(out, 'exercises', name + '.js') for name in TESTS]
            for i in range(times):
                r = subprocess.run(['node', '--test', '--test-reporter=tap', *test_files], capture_output=True, text=True, cwd=out, env={**os.environ, 'GYM_APP': ROOT})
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
