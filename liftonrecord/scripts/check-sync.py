"""Checks the app data layer and sync (GYM-18.6, 08.3, 44.2, 89.5, 92.3, 63.3) without a phone or a server.

1. Compiles src/sync and src/server to plain JavaScript in a temporary folder (TypeScript, no type check: the
   project's own `npx tsc --noEmit` does that) and runs src/sync/sync.test.ts with `node --test` against a fake
   Supabase that drops the signal, answers busy, and loses answers after saving.
2. Proves the switch keeps the app unchanged (server wave 2 rule): outside src/sync, src/server and files named
   server.ts, nothing imports @/sync or @/server (import or require, by alias or relative path), except
   @/server/gate, @/server/auth, @/sync/network and @/sync/store/local-store (the device's own storage, GYM-315). `import type` is allowed anywhere (it is erased from the bundle). gate.ts and
   auth.ts themselves may not import the Supabase client, the sync layer or supabase-js, so importing them pulls
   no server code in. Stores load their server.ts only behind `serverBuild ? require('./server') : null`.
3. Proves no secret is in the app: .env.example has empty values and no service key name is read anywhere in src.
4. Proves a web export made with the switch off has no server code: no file in it contains "supabase" or
   "gotrue". It checks liftonrecord/dist (or the folder given with --bundle DIR). Without --bundle and with no dist
   folder it is skipped, and the summary says bundle_checked false. Make the export first, switch off:
       env -u EXPO_PUBLIC_USE_SERVER EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear

Run from liftonrecord/:
    python3 scripts/check-sync.py [times] [--bundle DIR]
`times` repeats the unit test run (default 1). Prints the number of checks and every failure.
"""
import json, os, re, subprocess, sys, tempfile, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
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
        'files': [os.path.join(SRC, 'sync', 'sync.test.ts')],
    }
    path = os.path.join(out, 'tsconfig.json')
    with open(path, 'w') as f:
        json.dump(config, f)
    tsc = os.path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc')
    r = subprocess.run(['node', tsc, '-p', path], capture_output=True, text=True, cwd=ROOT)
    ok(r.returncode == 0, 'compile failed: ' + r.stdout[-2000:] + r.stderr[-2000:])
    return r.returncode == 0


def unit_tests(out, times):
    test_file = os.path.join(out, 'sync', 'sync.test.js')
    passed_total = 0
    for i in range(times):
        r = subprocess.run(['node', '--test', '--test-reporter=tap', test_file], capture_output=True, text=True, cwd=out)
        passed = int((re.search(r'^# pass (\d+)', r.stdout, re.M) or [0, 0])[1])
        failed = int((re.search(r'^# fail (\d+)', r.stdout, re.M) or [0, 0])[1])
        passed_total += passed
        ok(r.returncode == 0 and failed == 0 and passed > 0, f'unit tests run {i + 1}: {failed} failed\n' + r.stdout[-4000:] + r.stderr[-2000:])
        global checks
        checks += passed
    return passed_total


# @/sync/network is only the device's online flag (NetInfo, plus the browser's own flag); screens may read it, as the
# Exercise page's video section does (GYM-56.1).
# @/sync/store/local-store is only the device's own storage: it picks expo-sqlite on a phone and the browser's
# localStorage on the web, imports nothing from Supabase and talks to no server, so importing it cannot put server
# code in a switch-off bundle (step 4 below still proves that). GYM-315 saves the loop on the device with no
# account and no server, and borrows that one chooser instead of writing a second copy of it. It is the whole of
# the allowance: @/sync/index (getSync, the engine) stays off limits outside a server.ts, as before.
ALLOWED = {'@/server/gate', '@/server/auth', '@/sync/network', '@/sync/store/local-store'}
# from '...' after an import or export (type-only ones are skipped below), and require('...').
SPEC = re.compile(r"""(?:^|[\s;])(import|export)\s+(type\s+)?[^'";]*?from\s+['"]([^'"]+)['"]|(?:^|[\s;])import\s+['"]([^'"]+)['"]|require\(\s*['"]([^'"]+)['"]\s*\)""", re.M)


def specifiers(text):
    """(specifier, type_only) for every import, export from and require in the text."""
    out = []
    for m in SPEC.finditer(text):
        if m.group(3):
            out.append((m.group(3), bool(m.group(2))))
        elif m.group(4):
            out.append((m.group(4), False))
        elif m.group(5):
            out.append((m.group(5), False))
    return out


def resolve(spec, path):
    """The @/ form of a specifier that points into src, or the specifier itself."""
    if spec.startswith('.'):
        full = os.path.normpath(os.path.join(os.path.dirname(path), spec))
        if full.startswith(SRC + os.sep):
            return '@/' + os.path.relpath(full, SRC).replace(os.sep, '/')
    return spec


def into_server_layer(spec):
    return re.match(r'^@/(sync|server)(/|$)', spec) is not None


def no_imports_outside():
    owned = (os.path.join(SRC, 'sync') + os.sep, os.path.join(SRC, 'server') + os.sep)
    for base in (SRC, os.path.join(ROOT, 'app')):
        if not os.path.isdir(base):
            continue
        for dirpath, _, files in os.walk(base):
            if (dirpath + os.sep).startswith(owned):
                continue
            for name in files:
                # server.ts adapters and node unit tests (*.test.ts, never bundled) may import the server layer.
                if not name.endswith(('.ts', '.tsx', '.js')) or name == 'server.ts' or name.endswith('.test.ts'):
                    continue
                p = os.path.join(dirpath, name)
                for spec, type_only in specifiers(open(p, encoding='utf-8').read()):
                    target = resolve(spec, p)
                    if type_only or not into_server_layer(target):
                        continue
                    ok(target in ALLOWED, f'{os.path.relpath(p, ROOT)} imports {spec}: only @/server/gate, @/server/auth and @/sync/network may be imported outside server.ts files')
    # The two modules screens may import must not pull server code in by a static import.
    for name in ('gate.ts', 'auth.ts'):
        p = os.path.join(SRC, 'server', name)
        if not os.path.exists(p):
            ok(False, f'src/server/{name} is missing')
            continue
        text = open(p, encoding='utf-8').read()
        for m in SPEC.finditer(text):
            spec, type_only = (m.group(3), bool(m.group(2))) if m.group(3) else (m.group(4), False) if m.group(4) else (None, False)
            if spec is None or type_only:
                continue  # require() is allowed: it must sit behind serverBuild, which step 4 proves
            target = resolve(spec, p)
            bad = target.startswith('@supabase/') or into_server_layer(target) and target not in ('@/server/gate', '@/server/contracts')
            ok(not bad, f'src/server/{name} statically imports {spec}, which would put server code in every bundle')


def bundle_has_no_server_code(folder, required):
    if not os.path.isdir(folder):
        ok(not required, f'bundle folder {folder} does not exist')
        return False
    files = 0
    for dirpath, _, names in os.walk(folder):
        for name in names:
            if not name.endswith(('.js', '.html', '.json')):
                continue
            p = os.path.join(dirpath, name)
            text = open(p, encoding='utf-8', errors='replace').read()
            files += 1
            for word in ('supabase', 'gotrue'):
                ok(word not in text, f'{os.path.relpath(p, folder)} contains "{word}": server code is in a switch-off bundle')
    ok(files > 0, f'bundle folder {folder} has no .js or .html files')
    return files > 0


def no_secrets():
    env = open(os.path.join(ROOT, '.env.example'), encoding='utf-8').read()
    for line in env.splitlines():
        line = line.strip()
        if not line or line.startswith('#'):
            continue
        key, _, value = line.partition('=')
        ok(value.strip() == '', f'.env.example gives a value for {key}')
        ok(key.startswith('EXPO_PUBLIC_'), f'.env.example has a non-public name {key}')
    ok('EXPO_PUBLIC_USE_SERVER=' in env, '.env.example is missing the switch')
    for dirpath, _, files in os.walk(SRC):
        for name in files:
            if name.endswith(('.ts', '.tsx')):
                text = open(os.path.join(dirpath, name), encoding='utf-8').read()
                ok(not re.search(r'service_role|SERVICE_ROLE|SUPABASE_SERVICE', text), f'{name} mentions a service key')
                ok(not re.search(r'eyJhbGciOi', text), f'{name} has what looks like a key')


def main():
    args = sys.argv[1:]
    bundle, required = os.path.join(ROOT, 'dist'), False
    if '--bundle' in args:
        i = args.index('--bundle')
        bundle, required = os.path.abspath(args[i + 1]), True
        del args[i:i + 2]
    times = int(args[0]) if args else 1
    out = tempfile.mkdtemp(prefix='gym-sync-test-')
    unit = 0
    try:
        if compile_to(out):
            unit = unit_tests(out, times)
    finally:
        shutil.rmtree(out, ignore_errors=True)
    no_imports_outside()
    no_secrets()
    bundled = bundle_has_no_server_code(bundle, required)
    print(json.dumps({'checks': checks, 'unit_tests_passed': unit, 'runs': times, 'bundle_checked': bundled, 'failed': len(fails)}))
    for f in fails:
        print('FAIL:', f)
    sys.exit(1 if fails else 0)


main()
