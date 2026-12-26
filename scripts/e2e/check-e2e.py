"""End to end check of the app with the server switch ON, against the local stand-in (scripts/e2e/stack.sh).

Drives a switch-on web export in Chrome (Playwright, same tooling as liftonrecord/scripts/check-*.py) and reads the
database directly to prove each step reached the server:
  1 create account and pick a profile name        2 pick exercises, start, log sets
  3 offline: the gateway is blocked, a set is logged, unblocked, it syncs
  4 finish, history and stats, save as a workout   5 sign out, sign in again, the data is back
  6 a second person cannot see the first person's private rows (browser and REST with their own token)
  7 friend request between the two                 8 the coach on the Free plan shows Go Pro
  8b Storage: a progress photo and a Pro picture, nobody else can link, delete or add files
  9 Delete account removes the person and their files   10 an existing email, Forgot password and the email limit
Run (stack up, export served on GYM_BASE):
    GYM_BASE=http://127.0.0.1:8244 python3 scripts/e2e/check-e2e.py [phone|tablet|desktop]
Prints JSON with the number of checks and every failure. Screenshots of failures go to $E2E_RUN/shots.
"""
import asyncio, json, os, subprocess, sys, time, urllib.request, urllib.error

from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://127.0.0.1:8244')
RUN = os.environ.get('E2E_RUN', '/tmp/gym-e2e-run')
DB = os.environ.get('E2E_DB', 'gym_e2e')
# The gateway follows stack.sh's E2E_PORT_BASE (gateway = base + 0) unless E2E_GATEWAY says otherwise.
GATEWAY = os.environ.get('E2E_GATEWAY', 'http://127.0.0.1:' + os.environ.get('E2E_PORT_BASE', '8240'))
GW_PORT = ':' + GATEWAY.rsplit(':', 1)[1].split('/')[0]
WEB_PORT = ':' + BASE.rsplit(':', 1)[1].split('/')[0]
SIZES = {'phone': (390, 844), 'tablet': (1024, 768), 'desktop': (1440, 900)}
PASSWORD = 'Str0ng!passw0rd e2e'
T = lambda t: f'[data-testid="{t}"]'
checks = 0
fails = []
notes = []


def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg)
    return bool(cond)


def sql(query, *args):
    """One value (or rows joined by newlines) from the database, as the local superuser. Args are bound by psql."""
    env = dict(os.environ, PGUSER=os.environ.get('PGUSER', 'claude'), PGPASSWORD=os.environ.get('PGPASSWORD', 'claude'),
               PGHOST=os.environ.get('PGHOST', 'localhost'))
    cmd = ['psql', '-X', '-At', '-v', 'ON_ERROR_STOP=1', '-d', DB]
    for i, a in enumerate(args):
        cmd += ['-v', f'a{i}={a}']
    r = subprocess.run(cmd, input=query + '\n', capture_output=True, text=True, env=env)
    if r.returncode != 0:
        raise RuntimeError(r.stderr.strip())
    return r.stdout.strip()


def anon_key():
    for line in open(os.path.join(RUN, 'keys.env')):
        if line.startswith('E2E_ANON_KEY='):
            return line.split('=', 1)[1].strip().strip("'")
    raise RuntimeError('no anon key in ' + RUN)


def http(method, path, token=None, body=None):
    key = anon_key()
    req = urllib.request.Request(GATEWAY + path, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={'apikey': key, 'authorization': 'Bearer ' + (token or key), 'content-type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            return r.status, json.loads(r.read() or b'null')
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()[:300]


def token_for(email):
    status, body = http('POST', '/auth/v1/token?grant_type=password', body={'email': email, 'password': PASSWORD})
    return body['access_token'] if status == 200 else None


def done_sets(p):
    """How many sets the person has marked done on the server (the app also stores the planned, unchecked ones)."""
    return sql("select count(*) from set_logs where user_id = :'a0' and done and deleted_at is null", p.id)


async def until(fn, wait=8.0, step=0.25):
    """Polls fn (sync or async) until it is truthy or the time is up; returns the last value."""
    end = time.time() + wait
    while True:
        v = fn()
        if asyncio.iscoroutine(v):
            v = await v
        if v or time.time() >= end:
            return v
        await asyncio.sleep(step)


class Person:
    def __init__(self, label, browser, size):
        self.label, self.browser, self.size = label, browser, size
        stamp = int(time.time() * 1000) % 10_000_000
        self.email = f'e2e-{label.lower()}-{stamp}@example.com'
        self.name = f'E2E {label}'
        self.id = None
        self.ctx = self.pg = None
        self.errors = []
        self.blocked = False

    async def open(self):
        w, h = SIZES[self.size]
        self.ctx = await self.browser.new_context(viewport={'width': w, 'height': h})
        self.pg = await self.ctx.new_page()
        self.pg.on('pageerror', lambda e: self.errors.append('page error: ' + str(e)[:300]))
        self.pg.on('console', lambda m: m.type == 'error' and not self.blocked and self.errors.append('console: ' + m.text[:300]))
        self.trace = []
        self.pg.on('requestfinished', lambda r: GW_PORT + '/rest' in r.url and self.trace.append(f'{time.time():.2f} {r.method} {r.url[30:140]}'))
        self.pg.on('response', lambda r: (r.status >= 400 and r.url.startswith(GATEWAY.rsplit(':', 1)[0]) and WEB_PORT not in r.url
                                          and self.errors.append(f'http {r.status} {r.request.method} {r.url[:160]}')))

    async def close(self):
        if self.ctx:
            await self.ctx.close()

    async def shot(self, name):
        os.makedirs(os.path.join(RUN, 'shots'), exist_ok=True)
        try:
            await self.pg.screenshot(path=os.path.join(RUN, 'shots', f'{self.size}-{self.label}-{name}.png'))
        except Exception:
            pass

    async def path(self):
        return await self.pg.evaluate('location.pathname')

    async def on(self, p, wait=8.0):
        return await until(lambda: self.path_is(p), wait)

    async def path_is(self, p):
        return await self.path() == p

    def loc(self, tid, root=None):
        sel = (T(root) + ' ' if root else '') + T(tid)
        return self.pg.locator(sel + ' >> visible=true').last

    async def seen(self, tid, wait=5.0, root=None):
        try:
            await self.loc(tid, root).wait_for(state='visible', timeout=int(wait * 1000))
            return True
        except Exception:
            return False

    async def tap(self, tid, wait=5.0, root=None):
        if not await self.seen(tid, wait, root):
            raise RuntimeError(f'{tid} not shown on {await self.path()}')
        el = self.loc(tid, root)
        await el.scroll_into_view_if_needed()
        await el.click()
        await self.pg.wait_for_timeout(300)

    async def text(self, tid, root=None):
        return (await self.loc(tid, root).inner_text()).strip() if await self.seen(tid, 2, root) else None

    async def goto(self, p):
        await self.pg.goto(BASE + p, wait_until='networkidle')
        await self.pg.wait_for_timeout(800)

    async def block(self, on):
        """Cuts the gateway off for this browser (no signal), or lets it through again."""
        self.blocked = on
        if on:
            await self.ctx.route(GATEWAY + '/**', lambda route: route.abort('internetdisconnected'))
        else:
            await self.ctx.unroute(GATEWAY + '/**')

    async def menu(self, key):
        """A line of the menu: behind the menu button on phones, in the side menu on wide screens."""
        if not await self.seen(f'line-{key}', 1):
            await self.tap('menu-button')
        await self.tap(f'line-{key}')

    async def sign_in(self):
        await self.goto('/sign-in')
        await self.pg.fill(T('email'), self.email)
        await self.pg.fill(T('password'), PASSWORD)
        await self.tap('sign-in')
        return await until(lambda: self.path_is('/'), 10)


async def create(p):
    """Create account, the profile name step, and the rows it must leave on the server."""
    await p.goto('/sign-in')
    await p.pg.fill(T('email'), p.email)
    # Create account opens its own step with the email carried over (GYM-227).
    await p.tap('create-account')
    ok(await p.seen('create-account-step', 10), f'{p.label}: Create account did not open its step')
    await p.pg.fill(T('signup-password'), PASSWORD)
    await p.tap('age-ok')
    await p.tap('create-account-submit')
    ok(await p.seen('profile-name', 10), f'{p.label}: no profile name step after Create account')
    # The step leaves the address once the server takes over, so browser back from Home cannot reopen it (GYM-227).
    left = await until(lambda: p.pg.evaluate("!location.search.includes('step=')"), 5)
    ok(left, f'{p.label}: step still in the address on the name step ({await p.pg.evaluate("location.search")})')
    await p.pg.fill(T('profile-name'), p.name)
    await p.tap('profile-name-continue')
    ok(await p.on('/', 10), f'{p.label}: not on Home after the name step ({await p.path()})')
    p.id = sql("select id from auth.users where email = :'a0'", p.email)
    ok(p.id, f'{p.label}: no auth.users row')
    row = await until(lambda: sql("select profile_name || '#' || tag_number from public.profiles where id = :'a0'", p.id))
    ok(row.startswith(p.name + '#'), f'{p.label}: profile row {row!r}')
    p.tag = row


async def step(name, fn, *people):
    try:
        await fn()
    except Exception as e:  # one broken step should not hide the rest
        fails.append(f'{name}: {type(e).__name__}: {str(e)[:400]}')
        for p in people:
            await p.shot(name.replace(' ', '-'))


async def run(size):
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(channel='chrome', args=['--no-sandbox'])
        a = Person('Alpha', browser, size)
        b = Person('Bravo', browser, size)
        await a.open()
        picks = ['barbell-bench-press', 'barbell-reverse-grip-bench-press']
        state = {}

        async def s1():
            await create(a)
        await step('1 create account', s1, a)

        async def s2():
            await a.tap('group-Chest')
            await a.tap('next-pick')
            for ex in picks:
                await a.tap(f'ex-pick-{ex}', root='screen-4')
            await a.tap('lets-go')
            await a.tap('start-workout-pick')
            ok(await a.on('/workout'), f'start went to {await a.path()}')
            sess = await until(lambda: sql("select id from workout_sessions where user_id = :'a0' and status = 'in_progress'", a.id))
            ok(sess, 'no workout_sessions row in progress after Start workout')
            state['session'] = sess
            for n in (1, 2):
                if not await a.seen(f'set-editor-{n}', 1):
                    await a.tap(f'set-{n}', root='screen-5')
                for _ in range(2):
                    await a.tap(f'set-weight-more-{n}', root='screen-5')
                await a.tap(f'set-done-{n}', root='screen-5')
            got = await until(lambda: done_sets(a) == '2', 10)
            ok(got, f"set_logs after 2 sets: {done_sets(a)}")
        await step('2 pick, start and log sets', s2, a)

        async def s3():
            await a.block(True)
            n = 3
            if not await a.seen(f'set-editor-{n}', 1):
                await a.tap(f'set-{n}', root='screen-5')
            await a.tap(f'set-done-{n}', root='screen-5')
            await a.pg.wait_for_timeout(2500)
            ok(done_sets(a) == '2', 'a set reached the server while blocked')
            await a.block(False)
            got = await until(lambda: done_sets(a) == '3', 30)
            ok(got, f"offline set did not sync after unblocking: {done_sets(a)}")
            dup = sql("select count(*) - count(distinct (session_id, exercise_id, set_number)) from set_logs where user_id = :'a0'", a.id)
            ok(dup == '0', f'duplicate set rows after sync: {dup}')
        await step('3 offline set syncs', s3, a)

        # Steps 4 to 9.
        state['a'], state['b'] = a, b
        await later_steps(a, b, state, size)
        for p in (a, b):
            ok(not p.errors, f'{p.label} browser errors: {p.errors[:8]}')
            await p.close()
        await browser.close()


async def later_steps(a, b, state, size):
    async def s4():
        await a.tap('finish-workout', root='screen-5')
        ok(await a.on('/stats', 10), f'Finish went to {await a.path()}')
        status = await until(lambda: sql("select status from workout_sessions where id = :'a0'", state['session']) == 'finished', 10)
        ok(status, f"session status after Finish: {sql('select status from workout_sessions where id = :' + chr(39) + 'a0' + chr(39), state['session'])}")
        ok(await a.seen('stats-tiles', 8), 'no stats tiles after Finish')
        await a.tap('stats-save')
        ok(await a.seen('stats-saved-message', 5), 'no Saved as message')
        saved = await until(lambda: sql("select count(*) from saved_workouts where user_id = :'a0' and removed_at is null", a.id) == '1', 10)
        ok(saved, 'saved_workouts row not on the server')
        ex = await until(lambda: sql("select count(*) from saved_workout_exercises where saved_workout_id = (select id from saved_workouts where user_id = :'a0' limit 1)", a.id) == '2', 10)
        ok(ex, 'saved workout exercises not on the server')
        await a.tap('main-home')
        ok(await a.seen('recent-workouts', 5), 'no Recent workouts on Home')
        if not ok(await until(lambda: a.pg.locator('[data-testid="screen-3"] [data-testid^="recent-row-"]').count(), 8), 'no recent workout row on Home after Finish'):
            await a.shot('recent-after-finish')
            notes.append(a.trace[-25:])
    await step('4 finish, history, stats, save', s4, a)

    async def s5():
        await a.menu('sign-out')
        ok(await a.on('/sign-in', 10), f'Sign out went to {await a.path()}')
        ok(await a.pg.evaluate("Object.keys(localStorage).filter(k => k.includes('auth-token')).length") == 0, 'sign-in token left in storage after Sign out')
        ok(await a.sign_in(), f'sign in again went to {await a.path()}')
        ok(await until(lambda: a.pg.locator('[data-testid="screen-3"] [data-testid^="recent-row-"]').count(), 10), 'recent workout not back after signing in again')
        await a.goto('/stats')
        ok(not await a.seen('stats-empty', 3), 'Stats shows No workouts yet after signing in again')
        await a.goto('/pick-exercises')
        ok(await until(lambda: a.pg.locator('[data-testid="screen-4"] [data-testid^="saved-row-"]').count(), 10), 'saved workout not back after signing in again')
    await step('5 sign out and back in', s5, a)

    await b.open()

    async def s6():
        await create(b)
        await b.tap('main-home')
        ok(await b.seen('recent-empty', 8), 'second person sees recent workouts that are not theirs')
        await b.goto('/pick-exercises')
        ok(await b.seen('saved-empty', 8), 'second person sees saved workouts that are not theirs')
        tb, ta = token_for(b.email), token_for(a.email)
        ok(tb and ta, 'could not get tokens from Auth')
        for table in ('set_logs', 'workout_sessions', 'session_exercises', 'saved_workouts', 'saved_workout_exercises', 'favorites', 'workout_settings', 'entitlements', 'body_weight_logs', 'progress_photos'):
            col = 'saved_workout_id' if table == 'saved_workout_exercises' else 'user_id'
            filt = f'{col}=eq.{a.id}' if col == 'user_id' else ''
            st, rows = http('GET', f'/rest/v1/{table}?select=*&{filt}', tb)
            mine_only = st == 200 and all(r.get('user_id', b.id) == b.id for r in rows)
            ok(mine_only, f'{table}: second person read {st} {str(rows)[:200]}')
        st, rows = http('GET', f'/rest/v1/set_logs?select=id&user_id=eq.{a.id}', ta)
        ok(st == 200 and len(rows) >= 3, f'first person cannot read their own sets: {st} {str(rows)[:120]}')
        st, rows = http('GET', '/rest/v1/set_logs?select=id', None)
        ok(st in (200, 401) and (st == 401 or rows == []), f'anon reads set_logs: {st} {str(rows)[:120]}')
    await step('6 second person sees nothing private', s6, a, b)

    async def s7():
        # Search by name#number finds only people who turned on "Let people find me" (off by default).
        await a.goto('/profile?part=privacy')
        if await a.loc('find-me').get_attribute('aria-checked') != 'true':
            await a.tap('find-me')
        on = await until(lambda: sql("select let_people_find_me from sharing_settings where user_id = :'a0'", a.id) == 't', 10)
        ok(on, 'Let people find me did not reach the server')
        # Social is a Menu line since it left the main buttons (GYM-307).
        await b.menu('social')
        await b.pg.fill(T('friend-search'), a.tag)
        ok(await b.seen(f'search-result-{a.id}', 10), f'search for {a.tag} did not find the first person')
        await b.tap(f'request-{a.id}')
        req = await until(lambda: sql("select status from friendships where requester_id = :'a0' and addressee_id = :'a1'", b.id, a.id) == 'requested', 10)
        ok(req, 'friend request not on the server')
        await a.goto('/social')
        ok(await a.seen(f'request-row-{b.id}', 10), 'first person does not see the friend request')
        await a.tap(f'req-accept-{b.id}')
        acc = await until(lambda: sql("select status from friendships where requester_id = :'a0' and addressee_id = :'a1'", b.id, a.id) == 'accepted', 10)
        ok(acc, 'accept did not reach the server')
    await step('7 friend request', s7, a, b)

    async def s8():
        await b.tap('main-coach')
        ok(await b.on('/ai-coach', 8), f'coach button went to {await b.path()}')
        shown = await b.seen('coach-go-pro', 8) or await b.seen('coach-locked', 1)
        ok(shown, 'Free person on the coach sees no Go Pro prompt')
        if await b.seen('coach-go-pro', 1):
            await b.tap('coach-go-pro')
            ok(await b.on('/go-pro', 8), f'Go Pro went to {await b.path()}')
    await step('8 coach on Free shows Go Pro', s8, b)

    async def s8b():
        # Storage through the stand-in (storage.mjs): a progress photo and, once Pro, a profile picture; the first
        # person can neither link, delete nor add files in the second person's folder.
        await b.goto('/progress-photos')
        await b.tap('take-photo')
        row = await until(lambda: sql("select name from storage.objects where bucket_id = 'progress-photos' and owner = :'a0'", b.id), 10)
        ok(row and row.startswith(b.id + '/'), f'progress photo file row {row!r}')
        ok(row and os.path.exists(os.path.join(RUN, 'storage', 'progress-photos', row)), 'progress photo file not stored')
        ok(await until(lambda: sql("select count(*) from progress_photos where user_id = :'a0' and storage_path = :'a1'", b.id, row or '-') == '1', 5), 'progress_photos row not on the server')
        shown = await until(lambda: b.pg.evaluate("""() => [...document.querySelectorAll('[data-testid="today-photo"] img')].some(i => i.complete && i.naturalWidth > 0)"""), 10)
        ok(shown, "today's photo did not load through its signed link")
        ta = token_for(a.email)
        st, body = http('POST', '/storage/v1/object/sign/progress-photos', ta, {'expiresIn': 60, 'paths': [row]})
        ok(st == 200 and body and body[0].get('signedURL') is None, f'first person got a link to the second person\'s photo: {st} {str(body)[:160]}')
        st, body = http('DELETE', '/storage/v1/object/progress-photos', ta, {'prefixes': [row]})
        ok(st == 200 and body == [] and sql("select count(*) from storage.objects where name = :'a0'", row) == '1', f'first person deleted the second person\'s photo: {st} {str(body)[:160]}')
        req = urllib.request.Request(f'{GATEWAY}/storage/v1/object/progress-photos/{b.id}/intruder.png', method='POST', data=b'\x89PNG',
                                     headers={'apikey': anon_key(), 'authorization': 'Bearer ' + ta, 'content-type': 'image/png'})
        try:
            urllib.request.urlopen(req, timeout=10)
            ok(False, 'first person added a file to the second person\'s folder')
        except urllib.error.HTTPError as e:
            ok('row-level security' in e.read().decode(), 'upload into another folder refused for the wrong reason')
        # Free: Change photo is locked and sends nothing. Pro (set in the database): the picture is uploaded.
        await b.goto('/profile')
        await b.tap('change-photo')
        ok(await b.seen('locked-photo', 5), 'Free Change photo did not show the Go Pro card')
        sql("update entitlements set plan = 'pro', billing_period = 'monthly', pro_since = now() where user_id = :'a0'", b.id)
        ok(sql("select private.is_pro(:'a0')", b.id) == 't', 'could not make the second person Pro')
        b.errors = []  # the reload below drops requests in flight
        await b.goto('/profile')
        await b.tap('change-photo')
        avatar = await until(lambda: sql("select avatar_path from profiles where id = :'a0'", b.id), 10)
        ok(avatar and avatar.startswith(b.id + '/'), f'avatar_path after Change photo: {avatar!r}')
        ok(sql("select count(*) from storage.objects where bucket_id = 'avatars' and name = :'a0'", avatar or '-') == '1', 'avatar file row not in storage.objects')
        ok(avatar and os.path.exists(os.path.join(RUN, 'storage', 'avatars', avatar)), 'avatar file not stored')
        state['b_files'] = [('progress-photos', row), ('avatars', avatar)]
    await step('8b storage: photo, picture, privacy', s8b, b)

    async def s9():
        await b.goto('/profile')
        await b.tap('delete-account')
        await b.tap('delete-account-next')
        await b.tap('delete-account-yes')
        gone = await until(lambda: sql("select count(*) from auth.users where id = :'a0'", b.id) == '0', 15)
        ok(gone, f"auth.users row still there after Delete account; message {await b.text('delete-account-message')!r}")
        ok(sql("select count(*) from public.profiles where id = :'a0'", b.id) == '0', 'profile row left after Delete account')
        ok(sql("select count(*) from friendships where :'a0' in (requester_id, addressee_id)", b.id) == '0', 'friendship left after Delete account')
        ok(await b.on('/sign-in', 10), f'after Delete account the app is on {await b.path()}')
        ok(token_for(b.email) is None, 'deleted person can still sign in')
        # Delete account with files: the api deleted them through Storage (rows and files gone).
        ok(sql("select count(*) from storage.objects where owner = :'a0' or name like :'a0' || '/%'", b.id) == '0', 'storage.objects rows left after Delete account')
        for bucket, name in state.get('b_files', []):
            ok(name and not os.path.exists(os.path.join(RUN, 'storage', bucket, name)), f'{bucket} file left after Delete account')
        # After the login is gone the app's sign out asks Auth to end a session that no longer exists; Auth
        # answers 403 and supabase-js clears the device copy anyway. Expected, not an app error.
        b.errors = [e for e in b.errors if '/auth/v1/logout' not in e and 'status of 403' not in e]
    await step('9 delete account', s9, b)

    # 10: a fresh browser with no session (GYM-227, GYM-228). Create account with the first person's email shows the
    # plain "already exists" message with its two links; Forgot password sends a reset request (seen in auth.users);
    # a second request at once is refused by Auth's per-address limit (429 over_email_send_rate_limit, one email a
    # minute per address, shared with the email link) and reads the email limit message; the email link the same way.
    c = Person('Charlie', b.browser, size)
    c.email = a.email
    await c.open()

    async def s10():
        await c.goto('/sign-in')
        await c.pg.fill(T('email'), c.email)
        await c.tap('create-account')
        ok(await c.seen('create-account-step', 10), 'Create account did not open its step')
        await c.pg.fill(T('signup-password'), PASSWORD)
        await c.tap('age-ok')
        await c.tap('create-account-submit')
        exists = 'An account with this email already exists. Sign in, or reset your password if you forgot it.'
        said = await until(lambda: c.text('create-account-message'), 10)
        ok(said == exists, f'existing email on Create account said {said!r}')
        ok(await c.seen('signup-exists-sign-in', 3) and await c.seen('signup-exists-forgot', 1), 'no Sign in and Forgot password links beside the message')
        ok(sql("select count(*) from auth.users where email = :'a0'", c.email) == '1', 'a second login was made for an existing email')
        await c.tap('signup-exists-forgot')
        ok(await c.seen('forgot-password-step', 5), 'Forgot password link did not open its step')
        ok(await c.pg.evaluate('location.search') == '?step=forgot', f"Forgot password address {await c.pg.evaluate('location.search')!r}")
        ok(await c.loc('forgot-email').input_value() == c.email, 'email not carried into Forgot password')
        before = sql("select coalesce(recovery_sent_at::text, '') from auth.users where email = :'a0'", c.email)
        await c.tap('forgot-send')
        sent = 'Check your email for a link to set a new password.'
        said = await until(lambda: c.text('forgot-password-message'), 10)
        ok(said == sent, f'Send reset link said {said!r}')
        after = await until(lambda: sql("select coalesce(recovery_sent_at::text, '') from auth.users where email = :'a0'", c.email) != before, 5)
        ok(after, 'no reset request reached Auth (recovery_sent_at unchanged)')
        limit = 'Too many emails just now. Try again in a few minutes.'
        await c.pg.wait_for_timeout(400)
        await c.tap('forgot-send')
        for _ in range(40):
            said = await c.text('forgot-password-message')
            if said != sent:
                break
            await c.pg.wait_for_timeout(250)
        ok(said == limit, f'a second reset request at once said {said!r}')
        # The browser's own back button closes the step (GYM-227); Create account then Forgot password is one entry.
        await c.pg.go_back()
        ok(await c.seen('sign-in-step', 5), 'browser back did not return to the sign-in form')
        ok(await c.path() == '/sign-in' and await c.pg.evaluate('location.search') == '', f"address after browser back {await c.pg.evaluate('location.href')!r}")
        # Auth keeps one email a minute per address across reset and sign-in links, so the email link right after
        # the reset is refused the same way.
        await c.tap('email-link')
        for _ in range(40):
            said = await c.text('sign-in-message')
            if said:
                break
            await c.pg.wait_for_timeout(250)
        ok(said == limit, f'the email link right after a reset said {said!r}')
        # The refusals above are Auth's answers (422 taken email, 429 limit), not app errors.
        c.errors = [e for e in c.errors if not (('http 422' in e and '/signup' in e) or ('http 429' in e and ('/recover' in e or '/otp' in e))
                                                or 'status of 422' in e or 'status of 429' in e)]
        ok(not c.errors, f'Charlie browser errors: {c.errors[:8]}')
    await step('10 existing email, reset and the email limit', s10, c)
    await c.close()


def main():
    size = sys.argv[1] if len(sys.argv) > 1 else 'phone'
    asyncio.run(run(size))
    print(json.dumps({'size': size, 'checks': checks, 'failed': len(fails), 'fails': fails, 'notes': notes}, indent=1))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
