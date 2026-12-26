"""Runs the node unit tests of the reps per set for every goal and style (GYM-09.2).

Compiles the test files (and what they import) to plain JavaScript in a temporary folder, the same way
scripts/check-stats-server.py does (TypeScript, no type check: `npx tsc --noEmit` does that), turns the app's
`@/` imports into relative paths (node does not know the alias), and runs each with `node --test`. React is found
through NODE_PATH (liftonrecord/node_modules). Nothing talks to a server.

- src/workout-settings/options.test.ts: the six set styles and their reps per set, the five goals and their rests,
  every goal with every style on a new exercise's starting sets, "Use what I did last time", half sets, saving
  another style.
- src/pick/your-workout/numbers.test.ts: "Set today's exercises to my standard" with each style, weights kept,
  extra sets removed, the summary line and the limits.

Run from liftonrecord/:
    python3 scripts/check-reps-per-set.py [times]
Prints JSON with the number of checks and every failure. CLAUDE.md asks for 10 runs: `python3 scripts/check-reps-per-set.py 10`.
"""
import json, os, re, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
TESTS = ['workout-settings/options.test.ts', 'pick/your-workout/numbers.test.ts']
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
            'paths': {'@/*': [os.path.join(SRC, '*')]},
        },
        'files': [os.path.join(SRC, t) for t in TESTS],
    }
    path = os.path.join(out, 'tsconfig.json')
    with open(path, 'w') as f:
        json.dump(config, f)
    tsc = os.path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc')
    r = subprocess.run(['node', tsc, '-p', path], capture_output=True, text=True, cwd=ROOT)
    ok(r.returncode == 0, 'compile failed: ' + r.stdout[-2000:] + r.stderr[-2000:])
    if r.returncode == 0:
        unalias(out)
    return r.returncode == 0


def unalias(out):
    """require("@/a/b") becomes require("../a/b"), relative to each compiled file."""
    for folder, _, names in os.walk(out):
        for name in names:
            if not name.endswith('.js'):
                continue
            path = os.path.join(folder, name)
            with open(path) as f:
                text = f.read()

            def swap(m):
                target = os.path.join(out, m.group(2))
                rel = os.path.relpath(target, folder).replace(os.sep, '/')
                return f'{m.group(1)}{rel if rel.startswith(".") else "./" + rel}{m.group(3)}'

            changed = re.sub(r'(require\(["\'])@/([^"\']+)(["\']\))', swap, text)
            if changed != text:
                with open(path, 'w') as f:
                    f.write(changed)


def run(out, times):
    global checks
    passed_total = 0
    env = dict(os.environ, NODE_PATH=os.path.join(ROOT, 'node_modules'))
    for i in range(times):
        for t in TESTS:
            js = os.path.join(out, t[:-3] + '.js')
            r = subprocess.run(['node', '--test', '--test-reporter=tap', js], capture_output=True, text=True, cwd=out, env=env)
            passed = int((re.search(r'^# pass (\d+)', r.stdout, re.M) or [0, 0])[1])
            failed = int((re.search(r'^# fail (\d+)', r.stdout, re.M) or [0, 0])[1])
            passed_total += passed
            checks += passed
            ok(r.returncode == 0 and failed == 0 and passed > 0, f'{t} run {i + 1}: {failed} failed\n' + r.stdout[-4000:] + r.stderr[-2000:])
    return passed_total


def main():
    times = int(sys.argv[1]) if len(sys.argv) > 1 else 1
    out = tempfile.mkdtemp(prefix='gym-reps-test-')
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
