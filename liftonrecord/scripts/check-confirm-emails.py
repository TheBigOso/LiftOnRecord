"""Checks the two confirm-email screens in a real browser (GYM-316, GYM-317).

What it walks, with the sign-in switch OFF (the Test only box stands in for the server, GYM-93):
  1 Sign in with an email that was never confirmed: the plain message, and the "Send the confirmation again"
    button under it (GYM-316).
  2 The button counts down: it greys out and reads "Send again in 15 seconds" (GYM-107's 20 second wait).
  3 Pressing it again inside the wait sends nothing: the message does not change and the wait does not stretch.
  4 Typing another address puts the button away: it belongs to the address the server turned down.
  5 Check your email names the address in full, exactly as it was typed, with the spam line, its own resend
    button on the same wait, and Back to sign in (GYM-317).
  6 The wait is shared: a resend on Check your email leaves the email link on Sign in waiting too.
  7 "Change the address" opens Create account with the address filled in and the Email box ready to type in,
    so a typo is not the end of the road (GYM-318).
  8 Nothing sideways, no text cut off, no page errors.

Build a TEST build of the web app and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web
    node node_modules/expo/bin/cli serve --port 8351
Then run, once per size, with how many times to repeat:
    GYM_BASE=http://localhost:8351 python3 scripts/check-confirm-emails.py phone 1
Set SHOTS=<folder> to save a proof picture of each screen. Prints the number of checks and every failure;
exits 1 when anything failed.
"""
import asyncio, json, os, re, sys

from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8351')
SHOTS = os.environ.get('SHOTS', '')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
NOT_CONFIRMED = 'Confirm your email first: tap the link we sent you.'
SENT = 'Check your email for the confirmation link. (Stand-in: no email is sent in this build.)'
T = lambda t: f'[data-testid="{t}"]'
fails = []
checks = 0


def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg)


async def fresh(pg, q='?signedOut=1'):
    await pg.goto(BASE + '/sign-in' + q, wait_until='networkidle')
    await pg.wait_for_selector(T('sign-in'), timeout=8000)
    await pg.wait_for_timeout(250)


async def click(pg, t):
    await pg.click(T(t) + ' >> visible=true')
    await pg.wait_for_timeout(250)


async def seen(pg, t, wait=3000):
    try:
        await pg.wait_for_selector(T(t), state='visible', timeout=wait)
        return True
    except Exception:
        return False


async def text(pg, t):
    return (await pg.inner_text(T(t))).strip()


async def tidy(pg, size, label):
    """Nothing sideways, and no text cut off."""
    ok(await pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), f'{size} {label}: sideways scroll')
    cut = await pg.evaluate(
        "()=>[...document.querySelectorAll('div,span')].filter(e=>e.children.length===0&&e.textContent.trim()"
        "&&e.scrollWidth>e.clientWidth+1&&e.clientWidth>0).map(e=>e.textContent.trim())")
    ok(not cut, f'{size} {label}: text cut off: {cut}')


async def shot(pg, size, name):
    if not SHOTS:
        return
    os.makedirs(SHOTS, exist_ok=True)
    await pg.screenshot(path=os.path.join(SHOTS, f'{name}-{size}-{SIZES[size][0]}x{SIZES[size][1]}.png'), full_page=True)


async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        for rep in range(reps):
            first = rep == 0
            address = f'never.confirmed{rep}@example.com'

            # 1 the unconfirmed sign in, and the resend button under the message (GYM-316)
            await fresh(pg)
            await pg.fill(T('email'), address)
            await pg.fill(T('password'), 'a long password 1!')
            ok(not await pg.is_visible(T('resend-confirm')), f'{size} the resend button shows before anything is refused')
            await click(pg, 'test-not-confirmed')
            ok(await text(pg, 'sign-in-message') == NOT_CONFIRMED,
               f'{size} unconfirmed message {await text(pg, "sign-in-message")!r}')
            ok(await seen(pg, 'resend-confirm'), f'{size} no resend button under the unconfirmed message')
            ok(await text(pg, 'resend-confirm') == 'Send the confirmation again',
               f'{size} resend button reads {await text(pg, "resend-confirm")!r}')
            # It sits between the message and Sign in, so it reads as belonging to the message.
            order = await pg.evaluate(
                "()=>{const m=document.querySelector('[data-testid=\"sign-in-message\"]');"
                "const r=document.querySelector('[data-testid=\"resend-confirm\"]');"
                "const s=document.querySelector('[data-testid=\"sign-in\"]');"
                "const y=e=>e.getBoundingClientRect().top;return y(m)<y(r)&&y(r)<y(s);}")
            ok(order, f'{size} the resend button is not between the message and Sign in')
            await tidy(pg, size, 'sign in, unconfirmed')
            if first:
                await shot(pg, size, '01-sign-in-not-confirmed')

            # 2 pressing it sends (a stand-in here) and starts the 20 second wait, counting down
            await click(pg, 'resend-confirm')
            ok(await text(pg, 'sign-in-message') == SENT, f'{size} after resend {await text(pg, "sign-in-message")!r}')
            label = await text(pg, 'resend-confirm')
            ok(re.fullmatch(r'Send again in (1\d|20) seconds', label) is not None, f'{size} countdown label {label!r}')
            ok(await pg.get_attribute(T('resend-confirm'), 'aria-disabled') == 'true',
               f'{size} the resend button is not greyed out during the wait')
            await tidy(pg, size, 'sign in, counting down')
            if first:
                await shot(pg, size, '02-sign-in-resend-counting-down')

            # 3 a second press inside the wait: nothing is sent, the message stays, the wait does not stretch
            before = int(re.search(r'(\d+)', label).group(1))
            await pg.click(T('resend-confirm'), force=True)
            await pg.wait_for_timeout(300)
            ok(await text(pg, 'sign-in-message') == SENT,
               f'{size} a second press inside the wait changed the message to {await text(pg, "sign-in-message")!r}')
            after = int(re.search(r'(\d+)', await text(pg, 'resend-confirm')).group(1))
            ok(after <= before, f'{size} a second press stretched the wait from {before} to {after}')
            # The sign-in link to the same address waits on the very same clock (GYM-107, GYM-316).
            ok((await text(pg, 'email-link')).startswith('Send again in'),
               f'{size} the email link skipped the resend wait: {await text(pg, "email-link")!r}')

            # 4 another address puts the button away: it belonged to the one that was turned down
            await pg.fill(T('email'), 'someone.else@example.com')
            await pg.wait_for_timeout(250)
            ok(not await pg.is_visible(T('resend-confirm')), f'{size} the resend button stayed for another address')
            ok((await text(pg, 'email-link')) == 'Email me a sign-in link',
               f'{size} another address is held by the first one\'s wait')

            # 5 Check your email names the address in full, exactly as typed (GYM-317)
            typed = f'  Pat.O{rep}@Example.com '
            await fresh(pg)
            await pg.fill(T('email'), typed)
            await click(pg, 'test-check-email')
            ok(await seen(pg, 'check-email-step'), f'{size} Check your email did not open')
            shown = await text(pg, 'check-email-address')
            ok(shown == typed.strip(), f'{size} Check your email shows {shown!r}, not the address as typed')
            body = await text(pg, 'check-email-step')
            ok('spam' in body.lower(), f'{size} Check your email says nothing about the spam folder')
            ok('sign in' in body.lower(), f'{size} Check your email does not say to come back and sign in')
            ok(await seen(pg, 'check-email-resend'), f'{size} no resend button on Check your email')
            ok(await text(pg, 'check-email-resend') == 'Send the confirmation again',
               f'{size} Check your email resend reads {await text(pg, "check-email-resend")!r}')
            ok(await seen(pg, 'check-email-back'), f'{size} no way back to Sign in from Check your email')
            await tidy(pg, size, 'check your email')
            if first:
                await shot(pg, size, '03-check-your-email')

            # 6 the same wait, shared with Sign in: resend here, then the email link there is waiting too
            await click(pg, 'check-email-resend')
            ok(await text(pg, 'check-email-message') == SENT,
               f'{size} Check your email after resend {await text(pg, "check-email-message")!r}')
            label = await text(pg, 'check-email-resend')
            ok(re.fullmatch(r'Send again in (1\d|20) seconds', label) is not None,
               f'{size} Check your email countdown {label!r}')
            ok(await pg.get_attribute(T('check-email-resend'), 'aria-disabled') == 'true',
               f'{size} Check your email resend not greyed out during the wait')
            if first:
                await shot(pg, size, '04-check-your-email-counting-down')
            await click(pg, 'check-email-back')
            ok(await seen(pg, 'sign-in-step'), f'{size} Back to sign in did not return to the sign-in form')
            ok((await pg.input_value(T('email'))).strip() == typed.strip(),
               f'{size} the address did not come back to the Email box')
            ok((await text(pg, 'email-link')).startswith('Send again in'),
               f'{size} the resend on Check your email did not hold the email link on Sign in')

            # 7 a wrong address is not the end of the road: Change the address reopens Create account with it
            #   filled in, and the cursor in the Email box rather than the password (GYM-318)
            wrong = f'  Pat.O{rep}@Exmaple.cmo '
            await fresh(pg)
            await pg.fill(T('email'), wrong)
            await click(pg, 'test-check-email')
            ok(await seen(pg, 'check-email-step'), f'{size} Check your email did not open for the typo walk')
            body = await text(pg, 'check-email-step')
            ok('wrong address' in body.lower(),
               f'{size} Check your email does not offer a way out of a wrong address')
            ok(await seen(pg, 'check-email-change-address'), f'{size} no Change the address link')
            if first:
                await shot(pg, size, '05-check-your-email-wrong-address')
            await click(pg, 'check-email-change-address')
            ok(await seen(pg, 'create-account-step'),
               f'{size} Change the address did not open Create account')
            ok((await pg.input_value(T('signup-email'))).strip() == wrong.strip(),
               f'{size} Create account does not carry the wrong address over to be fixed')
            focused = await pg.evaluate(
                "() => document.activeElement?.closest('[data-testid]')?.getAttribute('data-testid') ?? ''")
            ok(focused == 'signup-email',
               f'{size} the cursor sits in {focused!r}, not the Email box that is being fixed')
            # The address really can be replaced, and the account made again at the right one.
            await pg.fill(T('signup-email'), f'pat.o{rep}@example.com')
            await pg.wait_for_timeout(250)
            ok((await pg.input_value(T('signup-email'))) == f'pat.o{rep}@example.com',
               f'{size} the Email box on Create account would not take the corrected address')
            await tidy(pg, size, 'create account after a wrong address')
            if first:
                await shot(pg, size, '06-create-account-fixing-the-address')

        ok(not errs, f'{size} page errors: {errs}')
        await b.close()


def main():
    size = sys.argv[1] if len(sys.argv) > 1 else 'phone'
    reps = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    asyncio.run(run(size, reps))
    print(json.dumps({'size': size, 'runs': reps, 'checks': checks, 'failed': len(fails)}))
    for f in fails:
        print('FAIL:', f)
    sys.exit(1 if fails else 0)


main()
