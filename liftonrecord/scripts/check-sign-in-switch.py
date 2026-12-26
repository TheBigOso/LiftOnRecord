"""Checks the sign-in switch, the return address and the sign-in wording (GYM-97, GYM-256, GYM-109) with no
network and no browser. Everything here can be proved from the source and from node, so it runs anywhere.

1. The switch, off and on. Compiles src/server/sign-in-switch.test.ts and runs it with `node --test`:
   EXPO_PUBLIC_USE_SERVER_AUTH=1 turns sign-in on and leaves isServerOn() false, a half-filled .env leaves both
   off, and EXPO_PUBLIC_USE_SERVER behaves exactly as it did before.
2. The switch is narrow. Every server area outside the auth path still asks isServerOn(), and only the auth path
   reads the sign-in switch. The sync engine's door checks isServerOn() before anything else, so the local
   database and the outbox never start while only sign-in is on.
3. The return address is built from the app's own scheme. app.json says liftonrecord, src/auth/server.ts builds
   the phone address with expo-linking's createURL (which reads that scheme) and the web address from
   window.location.origin. No file in src writes a scheme into a redirect by hand.
4. The wording (GYM-109). Nothing on the Sign in screen shows the server's own words: the address's
   error_description goes through linkProblemMessage, and every message the auth layer can show is short and
   plain.
5. The switches are written down. .env.example names both, with no value (no secret is ever committed).
6. Home's Build a workout button (GYM-97, GYM-328) and the Lift On Record wordmark (GYM-313 missed it) are in the source.
   scripts/check-home.py and scripts/check-shell.py prove them on screen in a browser.
7. With --bundle DIR, a web export built with the SIGN-IN SWITCH ON: supabase-js is in it (sign-in really is
   wired), and the server adapters of the other fifteen areas are not, because each loads behind the literal
   EXPO_PUBLIC_USE_SERVER test which the build folds to false. Make the export first:
       env -u EXPO_PUBLIC_USE_SERVER EXPO_PUBLIC_TEST_BUILD=1 EXPO_PUBLIC_USE_SERVER_AUTH=1 \
         EXPO_PUBLIC_SUPABASE_URL=... EXPO_PUBLIC_SUPABASE_ANON_KEY=... npx expo export -p web --clear
   Without --bundle this step is skipped and the summary says bundle_checked false.
   (scripts/check-sync.py --bundle DIR is the other half: an export with BOTH switches off has no supabase
   at all. Both are worth running, on their own exports.)

Run from liftonrecord/:
    python3 scripts/check-sign-in-switch.py [times] [--bundle DIR]
`times` repeats the unit test run (default 1). Prints the number of checks and every failure.
"""
import json, os, re, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
checks = 0
fails = []


def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg)


def read(*parts):
    return open(os.path.join(ROOT, *parts), encoding='utf-8').read()


# ---- 1 the switch, off and on ------------------------------------------------------------------------------

def unit_tests(times):
    global checks
    out = tempfile.mkdtemp(prefix='gym-sign-in-switch-')
    try:
        cfg = {
            'compilerOptions': {
                'target': 'es2022', 'module': 'nodenext', 'moduleResolution': 'nodenext', 'rootDir': SRC,
                'outDir': out, 'noCheck': True, 'isolatedModules': True, 'skipLibCheck': True,
                'esModuleInterop': True,
            },
            'files': [os.path.join(SRC, 'server', 'sign-in-switch.test.ts')],
        }
        path = os.path.join(out, 'tsconfig.json')
        with open(path, 'w') as f:
            json.dump(cfg, f)
        tsc = os.path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc')
        r = subprocess.run(['node', tsc, '-p', path], capture_output=True, text=True, cwd=ROOT)
        ok(r.returncode == 0, 'compile failed: ' + r.stdout[-2000:] + r.stderr[-2000:])
        if r.returncode != 0:
            return 0
        test_file = os.path.join(out, 'server', 'sign-in-switch.test.js')
        passed_total = 0
        for i in range(times):
            # A clean environment: the switches must come from the test alone, never from the shell.
            env = {k: v for k, v in os.environ.items()
                   if k not in ('EXPO_PUBLIC_USE_SERVER', 'EXPO_PUBLIC_USE_SERVER_AUTH',
                                'EXPO_PUBLIC_SUPABASE_URL', 'EXPO_PUBLIC_SUPABASE_ANON_KEY')}
            r = subprocess.run(['node', '--test', '--test-reporter=tap', test_file],
                               capture_output=True, text=True, cwd=ROOT, env=env)
            passed = int((re.search(r'^# pass (\d+)', r.stdout, re.M) or [0, 0])[1])
            failed = int((re.search(r'^# fail (\d+)', r.stdout, re.M) or [0, 0])[1])
            passed_total += passed
            ok(r.returncode == 0 and failed == 0 and passed > 0,
               f'switch unit tests run {i + 1}: {failed} failed\n' + r.stdout[-4000:] + r.stderr[-2000:])
            checks += passed
        return passed_total
    finally:
        shutil.rmtree(out, ignore_errors=True)


# ---- 2 the switch is narrow --------------------------------------------------------------------------------

# Every server area but the auth path. Each must keep asking isServerOn(), which reads EXPO_PUBLIC_USE_SERVER
# alone, so the sign-in switch cannot wake any of them.
OTHER_AREAS = [
    'coach/server.ts', 'developer/server.ts', 'home/server.ts', 'leaderboard/server.ts', 'pick/server.ts',
    'pick/saved/server.ts', 'plan/server.ts', 'profile/server.ts', 'social/server.ts', 'stats/server.ts',
    'workout/server.ts', 'workout-settings/server.ts',
]
# Only these may read the sign-in switch: the Supabase client it builds, and the auth adapter that uses it.
MAY_READ_SIGN_IN_SWITCH = {'server/sign-in-switch.ts', 'server/sign-in-switch.test.ts', 'server/client.ts',
                           'server/gate.ts', 'auth/server.ts'}


def switch_is_narrow():
    switch = read('src', 'server', 'switch.ts')
    # isServerOn() still reads EXPO_PUBLIC_USE_SERVER and nothing else: nothing already built changes behaviour.
    ok("process.env.EXPO_PUBLIC_USE_SERVER === '1'" in switch,
       'src/server/switch.ts no longer reads EXPO_PUBLIC_USE_SERVER')
    ok('EXPO_PUBLIC_USE_SERVER_AUTH' not in switch,
       'src/server/switch.ts reads the sign-in switch: isServerOn() must not change what it answers')

    for rel in OTHER_AREAS:
        p = os.path.join(SRC, rel)
        if not os.path.exists(p):
            ok(False, f'src/{rel} is missing: the area list in this check is out of date')
            continue
        text = open(p, encoding='utf-8').read()
        ok('isServerOn' in text, f'src/{rel} no longer asks isServerOn(), so the sign-in switch could wake it')
        ok('EXPO_PUBLIC_USE_SERVER_AUTH' not in text and 'sign-in-switch' not in text,
           f'src/{rel} reads the sign-in switch: only sign-in may')

    # The sync engine's one door asks isServerOn() first, so the local database and the outbox stay asleep.
    sync = read('src', 'sync', 'index.ts')
    ok('if (!isServerOn()) return null;' in sync, 'src/sync/index.ts no longer stops at isServerOn()')
    ok('sign-in-switch' not in sync, 'src/sync/index.ts reads the sign-in switch: the outbox must stay asleep')

    # Nobody else in the app reads the new switch.
    for dirpath, _, files in os.walk(SRC):
        for name in files:
            if not name.endswith(('.ts', '.tsx')):
                continue
            p = os.path.join(dirpath, name)
            rel = os.path.relpath(p, SRC).replace(os.sep, '/')
            if rel in MAY_READ_SIGN_IN_SWITCH:
                continue
            text = open(p, encoding='utf-8').read()
            code = strip_comments(text)
            reads = 'EXPO_PUBLIC_USE_SERVER_AUTH' in code or "from './sign-in-switch'" in code or "server/sign-in-switch" in code
            # The three files that load the adapter name the switch in their build-time condition, which is the
            # point of it; they do not ask it at run time.
            allowed_build_condition = rel in ('app/sign-in.tsx', 'state/session.ts', 'server/auth.ts')
            ok(not reads or allowed_build_condition, f'src/{rel} reads the sign-in switch and is not allowed to')


def strip_comments(text):
    text = re.sub(r'/\*.*?\*/', '', text, flags=re.S)
    return re.sub(r'(?m)^\s*//.*$', '', text)


# ---- 3 the return address ----------------------------------------------------------------------------------

def return_address():
    app = json.loads(read('app.json'))
    scheme = app.get('expo', {}).get('scheme')
    ok(scheme == 'liftonrecord', f'app.json scheme is {scheme!r}, not "liftonrecord"')

    server = read('src', 'auth', 'server.ts')
    # The phone address comes from expo-linking, which reads app.json's scheme; the web address from the page.
    ok("Linking.createURL('sign-in')" in server,
       'src/auth/server.ts no longer builds the phone return address with expo-linking createURL')
    ok("`${window.location.origin}/sign-in`" in server,
       'src/auth/server.ts no longer builds the web return address from the page it is on')

    # Nowhere in src is a scheme written into an address by hand. Comments and tests may name it, code may not.
    for dirpath, _, files in os.walk(SRC):
        for name in files:
            if not name.endswith(('.ts', '.tsx')) or name.endswith('.test.ts'):
                continue
            code = strip_comments(open(os.path.join(dirpath, name), encoding='utf-8').read())
            rel = os.path.relpath(os.path.join(dirpath, name), SRC).replace(os.sep, '/')
            for found in re.findall(r"""['"`][a-z][a-z0-9+.-]*://[^'"`]*sign-in[^'"`]*['"`]""", code):
                ok(False, f'src/{rel} writes a return address by hand: {found}. Build it from the app scheme.')
            ok('gymbro://' not in code, f'src/{rel} still uses the old gymbro:// scheme')


# ---- 4 the wording (GYM-109) -------------------------------------------------------------------------------

def wording():
    server = read('src', 'auth', 'server.ts')
    screen = read('src', 'app', 'sign-in.tsx')

    ok('export function linkProblemMessage(' in server,
       'src/auth/server.ts has no linkProblemMessage: the address\'s own words would reach the screen')
    # The old way: the server's sentence shown as it came.
    ok("fail(problem.replace(/\\+/g, ' '))" not in server,
       'src/auth/server.ts still shows the address\'s error_description as the server wrote it')
    ok('linkProblemMessage' in screen,
       'src/app/sign-in.tsx no longer puts the address\'s problem through linkProblemMessage')
    ok(re.search(r'setLinkMessage\(\s*params\.error_description', screen) is None
       and 'params.error_description : null' not in screen,
       'src/app/sign-in.tsx still shows params.error_description as the server wrote it')

    # Every message the auth layer can show is short, plain and free of the server's own vocabulary.
    block = re.search(r'export const authMessages = \{(.*?)\n\} as const;', server, re.S)
    ok(block is not None, 'src/auth/server.ts has no authMessages block')
    if block:
        texts = re.findall(r"""['"]([^'"\n]{4,})['"]""", block.group(1))
        ok(len(texts) >= 10, f'only {len(texts)} messages found in authMessages')
        for text in texts:
            if text.startswith('Continue with ') or '${' in text:
                continue
            ok(len(text) <= 100, f'the message {text!r} is longer than a short plain message')
            ok(not re.search(r'\b(token|verifier|oauth|http|json|null|undefined|exception|stack)\b', text, re.I),
               f'the message {text!r} uses the server\'s words, not plain ones')
            ok(text[0].isupper(), f'the message {text!r} does not start with a capital')
            ok(text.rstrip().endswith(('.', '?', '!')), f'the message {text!r} does not end with a full stop')
    # GYM-109: backing out of a provider shows nothing at all.
    ok("if (kind === 'access_denied' && !code) return null;" in server,
       'backing out of Apple, Google or Facebook no longer passes with no message (GYM-109)')
    ok("return { ok: true, note: '' };" in server,
       'a cancelled provider window no longer comes back as "nothing to say"')


# ---- 5 the switches are written down -----------------------------------------------------------------------

def env_example():
    env = read('.env.example')
    for name in ('EXPO_PUBLIC_USE_SERVER=', 'EXPO_PUBLIC_USE_SERVER_AUTH=',
                 'EXPO_PUBLIC_SUPABASE_URL=', 'EXPO_PUBLIC_SUPABASE_ANON_KEY='):
        ok(name in env, f'.env.example is missing {name}')
    for line in env.splitlines():
        line = line.strip()
        if not line or line.startswith('#'):
            continue
        key, _, value = line.partition('=')
        ok(value.strip() == '', f'.env.example gives a value for {key}')
        ok(key.startswith('EXPO_PUBLIC_'), f'.env.example has a non-public name {key}')
    # The repository is public: no filled-in .env may ever be committed.
    ignore = read('..', '.gitignore') if os.path.exists(os.path.join(ROOT, '..', '.gitignore')) else ''
    local = os.path.join(ROOT, '.gitignore')
    ignore += open(local, encoding='utf-8').read() if os.path.exists(local) else ''
    ok('.env' in ignore, 'nothing ignores .env files, and this repository is public')


# ---- 6 the Home button and the wordmark ---------------------------------------------------------------------

def home_button_and_wordmark():
    home = read('src', 'app', '(main)', '(home)', 'index.tsx')
    ok("testID=\"home-start-workout\"" in home, 'Home has no Build a workout button (GYM-97, GYM-328)')
    ok('label="Build a workout"' in home, 'Home\'s button does not say Build a workout (GYM-328)')
    ok("variant=\"primary\"" in home, 'Home\'s Build a workout is not the primary (orange) button')
    ok('screens.muscleGroup.path' in home, 'Home\'s Build a workout does not open the Muscle group page')
    # The same first step as the Workout screen's own Start workout.
    pick = read('src', 'pick', 'pick-screen.tsx')
    ok('screens.muscleGroup.path' in pick, 'the Workout screen\'s Start workout no longer opens the Muscle group page')
    # Black bold text on orange, through the one Button component.
    button = read('src', 'components', 'button.tsx')
    ok("variant === 'primary' && { color: colors.onAccent }" in button, 'the primary button no longer uses onAccent')
    theme = read('src', 'constants', 'theme.ts')
    ok(re.search(r"onAccent:\s*'#000000'", theme) is not None, 'onAccent is no longer black')

    shell = read('src', 'shell', 'shell.tsx')
    ok('<Text style={styles.wordmarkText}>Lift On Record</Text>' in shell, 'the side menu wordmark does not read Lift On Record')
    ok('"Lift On Record, go to Home"' in shell, 'the side menu wordmark is not read out as Lift On Record')
    ok("?? 'gymbro'" not in shell, 'the top bar still falls back to the old name')
    sign_in = read('src', 'app', 'sign-in.tsx')
    ok(sign_in.count('>Lift On Record</Text>') == 2, 'the Sign in screen does not show Lift On Record at both sizes')
    ok('>gymbro</Text>' not in sign_in, 'the Sign in screen still shows the old name')


# ---- 7 the sign-in-on bundle --------------------------------------------------------------------------------

# Words that appear ONLY inside a server adapter the sign-in switch must not wake. None of them is in
# src/sync/rules.ts or in a stand-in store, so finding one means that adapter was bundled.
ADAPTER_ONLY = {
    'activity_posts': 'src/social/server.ts',
    'profile_cards': 'src/social/server.ts, src/developer/server.ts, src/leaderboard/server.ts',
    'coach_busy': 'src/coach/server.ts, src/developer/server.ts',
}


def sign_in_bundle(folder):
    """A web export built with the sign-in switch ON: supabase is in it, the other fifteen adapters are not."""
    client = os.path.join(folder, 'client')
    base = client if os.path.isdir(client) else folder
    if not os.path.isdir(base):
        ok(False, f'bundle folder {base} does not exist')
        return False
    text = []
    for dirpath, _, names in os.walk(base):
        for name in names:
            if name.endswith('.js'):
                text.append(open(os.path.join(dirpath, name), encoding='utf-8', errors='replace').read())
    ok(bool(text), f'bundle folder {base} has no .js files')
    if not text:
        return False
    whole = '\n'.join(text)
    ok('supabase' in whole, 'the sign-in switch is on but supabase-js is not in the bundle: sign-in is not wired')
    # The build must have folded both switch names away, or a require it should have dropped is still live.
    for name in ('EXPO_PUBLIC_USE_SERVER', 'EXPO_PUBLIC_USE_SERVER_AUTH'):
        ok(name not in whole,
           f'{name} is still read at run time in the bundle: add it to build-tools/inline-test-flag.js, '
           'or the branches behind it are never folded away')
    for word, where in ADAPTER_ONLY.items():
        ok(word not in whole, f'"{word}" is in the bundle, so {where} was loaded with only the sign-in switch on')
    return True


def main():
    times = int(sys.argv[1]) if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else 1
    bundle = None
    if '--bundle' in sys.argv:
        bundle = sys.argv[sys.argv.index('--bundle') + 1]
    unit = unit_tests(times)
    switch_is_narrow()
    return_address()
    wording()
    env_example()
    home_button_and_wordmark()
    checked = sign_in_bundle(bundle) if bundle else False
    print(json.dumps({'checks': checks, 'unit_tests_passed': unit, 'runs': times,
                      'bundle_checked': checked, 'failed': len(fails)}))
    for f in fails:
        print('FAIL:', f)
    sys.exit(1 if fails else 0)


main()
