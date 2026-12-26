"""Checks the Profile server adapter (server wave 2, stream s9) without a phone or a server.

Compiles src/profile/server.test.ts (and src/profile/server-core.ts, which it tests) to plain JavaScript in a
temporary folder (TypeScript, no type check: `npx tsc --noEmit` does that) and runs it with `node --test`
against a fake database and a fake api: avatar and photo paths start with the user id, Free cannot set a picture
(needs_pro words), Delete account sends {"confirm": true} and signs out, owner_protected and no connection
delete nothing, and the rest of the profile rows map both ways. It also runs src/profile/security-core.test.ts, the
Security card's two-factor rules (GYM-03.9, stand-in).

Run from liftonrecord/:
    python3 scripts/check-profile-server.py [times]
Prints the number of checks and every failure.
"""
import json, os, re, subprocess, sys, tempfile, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
checks = 0
fails = []
# server.test.ts: the Profile server adapter. security-core.test.ts: the Security card's two-factor rules (GYM-03.9).
TESTS = ['server.test.ts', 'security-core.test.ts']


def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg)


def main():
    times = int(sys.argv[1]) if len(sys.argv) > 1 else 1
    out = tempfile.mkdtemp(prefix='gym-profile-test-')
    passed_total = 0
    try:
        config = {
            'compilerOptions': {
                'target': 'es2022', 'module': 'nodenext', 'moduleResolution': 'nodenext', 'rootDir': SRC, 'outDir': out,
                'noCheck': True, 'isolatedModules': True, 'skipLibCheck': True, 'esModuleInterop': True,
            },
            'files': [os.path.join(SRC, 'profile', name) for name in TESTS],
        }
        with open(os.path.join(out, 'tsconfig.json'), 'w') as f:
            json.dump(config, f)
        tsc = os.path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc')
        r = subprocess.run(['node', tsc, '-p', os.path.join(out, 'tsconfig.json')], capture_output=True, text=True, cwd=ROOT)
        ok(r.returncode == 0, 'compile failed: ' + r.stdout[-2000:] + r.stderr[-2000:])
        test_files = [os.path.join(out, 'profile', name.replace('.ts', '.js')) for name in TESTS]
        if r.returncode == 0:
            for i in range(times):
                t = subprocess.run(['node', '--test', '--test-reporter=tap', *test_files], capture_output=True, text=True, cwd=out)
                passed = int((re.search(r'^# pass (\d+)', t.stdout, re.M) or [0, 0])[1])
                failed = int((re.search(r'^# fail (\d+)', t.stdout, re.M) or [0, 0])[1])
                passed_total += passed
                ok(t.returncode == 0 and failed == 0 and passed > 0, f'run {i + 1}: {failed} failed\n' + t.stdout[-4000:] + t.stderr[-2000:])
                global checks
                checks += passed
            # The compiled adapter core must stay free of server imports (type-only), so it adds nothing to a bundle.
            core = open(os.path.join(out, 'profile', 'server-core.js'), encoding='utf-8').read()
            ok(not re.search(r'require\(|^import ', core, re.M), 'server-core.js imports something at run time')
    finally:
        shutil.rmtree(out, ignore_errors=True)
    print(json.dumps({'checks': checks, 'unit_tests_passed': passed_total, 'runs': times, 'failed': len(fails)}))
    for f in fails:
        print('FAIL:', f)
    sys.exit(1 if fails else 0)


main()
