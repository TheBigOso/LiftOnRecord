"""Checks the Sign in screen with the SIGN-IN SWITCH ON, in a real browser, without reaching Supabase
(GYM-97, GYM-256, GYM-109).

The point of this check is that it needs no live project. Build it against an address that does not answer and
the screen must still prove it is wired: it goes to the server, fails to reach it, and says so in our own plain
words instead of letting the person in as a test user. With the switch off it would have signed them straight
in, so the difference is the proof.

What it checks:
  1 The Test only box is gone. It shows only while the sign-in switch is off, so the loop stays walkable
    without an account; with the switch on the screen is the real one.
  2 Pressing Sign in goes to the server. It cannot be reached from here, so the screen says
    "No connection. Check your signal and try again." and the person stays on Sign in (GYM-109: a short plain
    message, never the server's own words, and never a blank screen).
  3 A signed-out person who opens Home is sent to Sign in (GYM-256). With the switch off Home opens straight
    away, so this too only happens because sign-in is real.
  4 The screen reads Lift On Record, and nothing on it says the old name.
  5 No page errors.

Build a TEST build with the sign-in switch on and serve it first. The address below does not exist on purpose,
and the key is a placeholder: nothing here needs a real project, and no real key may ever be written down.
    env -u EXPO_PUBLIC_USE_SERVER EXPO_PUBLIC_TEST_BUILD=1 EXPO_PUBLIC_USE_SERVER_AUTH=1 \\
      EXPO_PUBLIC_SUPABASE_URL=https://notareal-devproject.supabase.co \\
      EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_placeholder_not_a_real_key \\
      npx expo export -p web --clear
    node node_modules/expo/bin/cli serve --port 8331
Then run, once per size, with how many times to repeat:
    GYM_BASE=http://localhost:8331 python3 scripts/check-sign-in-on.py phone 10

To walk the real thing against the live project, use scripts/sign-in-live.mjs on a machine that can reach
supabase.co. This check cannot do that and does not pretend to.

Prints the number of checks and every failure; exits 1 when anything failed.
"""
import os
import asyncio, sys, json
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8331')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
OFFLINE = 'No connection. Check your signal and try again.'
fails = []; checks = 0


def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)


T = lambda t: f'[data-testid="{t}"]'


async def seen(pg, tid, wait=2500):
    waited = 0
    while True:
        for e in await pg.query_selector_all(T(tid)):
            if await e.is_visible(): return True
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120


async def path(pg): return await pg.evaluate('location.pathname')


async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        for rep in range(reps):
            # 1 and 4: the real screen, with the test-only way in gone
            await pg.goto(BASE + '/sign-in?signedOut=1', wait_until='networkidle')
            await pg.wait_for_timeout(1500)
            ok(await seen(pg, 'sign-in'), f'{size} no Sign in button')
            ok(not await seen(pg, 'test-box', 600),
               f'{size} the Test only box is still shown with the sign-in switch on')
            words = await pg.inner_text(T('screen-1'))
            ok('Lift On Record' in words, f'{size} the Sign in screen does not read Lift On Record')
            ok('gymbro' not in words, f'{size} the Sign in screen still says the old name')
            ok('MusclePicker' not in words, f'{size} the Sign in screen still says MusclePicker')

            # 2: Sign in really goes to the server
            await pg.fill(T('email'), 'someone@example.com')
            await pg.fill(T('password'), 'whatever-1234')
            await pg.click(T('sign-in'))
            waited = 0
            message = ''
            while waited < 15000 and message == '':
                await pg.wait_for_timeout(400); waited += 400
                message = (await pg.inner_text(T('sign-in-message'))).strip()
            ok(message != '', f'{size} pressing Sign in said nothing: the screen is not wired to the server')
            ok(message == OFFLINE, f'{size} the message was {message!r}, not the plain one for no connection')
            low = message.lower()
            ok(not any(word in low for word in ('supabase', 'fetch', 'typeerror', 'http', 'undefined')),
               f'{size} the message repeats the server: {message!r}')
            ok(await path(pg) == '/sign-in', f'{size} a refused sign in left the Sign in screen for {await path(pg)}')
            ok(await seen(pg, 'email'), f'{size} the Sign in form is gone after a refusal: a blank screen')

            # 3: nobody is signed in, so Home sends them to Sign in (GYM-256)
            await pg.goto(BASE + '/?noAds=1', wait_until='networkidle')
            await pg.wait_for_timeout(4000)
            ok(await path(pg) == '/sign-in',
               f'{size} a signed-out person reached {await path(pg)} with the sign-in switch on')
            ok(await seen(pg, 'screen-1'), f'{size} the person was sent somewhere that is not the Sign in screen')

        ok(not errs, f'{size} page errors: {errs[:3]}')
        await b.close()
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))
    sys.exit(1 if fails else 0)


asyncio.run(run(sys.argv[1] if len(sys.argv) > 1 else 'phone', int(sys.argv[2]) if len(sys.argv) > 2 else 1))
