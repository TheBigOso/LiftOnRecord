"""Checks the page the confirm sign up email returns to (GYM-319): site/confirmed/index.html.

Opens the file itself in a real browser (no server, no build) and walks every state the address can put it in:
  1 Plain arrival: "Your email is confirmed.", and an Open Lift On Record button to liftonrecord://sign-in.
  2 Arrival with a code: the button carries the code, and anything else in the query, back to the app.
  3 An expired or used link, in the query (Supabase's one answer for both): says so plainly, no code on the button.
  4 The same error in the fragment (after the #), which Supabase also sends.
  5 A link the server says was already used, a link it says is too old, and any other problem.
  6 A query that tries to point the button somewhere else: the button still opens the app and nothing else.
  7 Scripts off: the plain message and a working button are still there.
  8 Every state: words visible, the server's own words never printed, nothing sideways, the button big enough
    to tap, keyboard focus visible on it, no request to anywhere but the file, no page errors.

Run from liftonrecord/, once per size, with how many times to repeat:
    python3 scripts/check-confirmed-page.py phone 1
Set SHOTS=<folder> to save a proof picture of each state. Prints the number of checks and every failure;
exits 1 when anything failed.
"""
import asyncio, json, os, sys
from urllib.parse import parse_qs, urlsplit

from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PAGE = 'file://' + os.path.join(ROOT, 'site', 'confirmed', 'index.html')
SHOTS = os.environ.get('SHOTS', '')
SIZES = {'phone': (390, 844), 'tablet': (820, 1180), 'desktop': (1440, 900)}
EXPIRED = 'error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired'
fails = []
checks = 0

# name, what follows the file address, the block that must show, its heading, the tab title, picture name
STATES = [
    ('plain', '', 'confirmed', 'Your email is confirmed.', 'Email confirmed | Lift On Record', '01-confirmed'),
    ('code', '?code=abc-123_XYZ', 'confirmed', 'Your email is confirmed.', 'Email confirmed | Lift On Record', '02-confirmed-with-code'),
    ('expired in the query', '?' + EXPIRED, 'either', 'This link no longer works.', 'Link no longer works | Lift On Record', '03-link-expired'),
    ('expired in the fragment', '#' + EXPIRED, 'either', 'This link no longer works.', 'Link no longer works | Lift On Record', ''),
    ('code only, otp_expired', '?error_code=otp_expired', 'either', 'This link no longer works.', 'Link no longer works | Lift On Record', ''),
    ('already used', '?error=access_denied&error_description=This+link+has+already+been+used', 'used', 'This link was already used.', 'Link already used | Lift On Record', '04-link-already-used'),
    ('too old', '?error=access_denied&error_description=Token+has+expired', 'old', 'This link is too old.', 'Link too old | Lift On Record', '05-link-too-old'),
    ('another problem', '?error=server_error&error_description=%3Cb%3EUnexpected+failure%3C%2Fb%3E', 'problem', 'This link did not work.', 'Link did not work | Lift On Record', '06-other-problem'),
]
BLOCKS = ['confirmed', 'used', 'old', 'either', 'problem']
SERVER_WORDS = ['otp_expired', 'access_denied', 'invalid or has expired', 'Unexpected failure', 'server_error', 'Token has expired']


def ok(cond, msg):
    global checks
    checks += 1
    if not cond:
        fails.append(msg)


async def look(page, name, size, block, heading, title):
    """The checks every state shares."""
    tag = f'{size} {name}: '
    shown = await page.evaluate("""(blocks) => blocks.filter((b) => {
        const el = document.getElementById('state-' + b);
        return el && !el.hidden && el.getBoundingClientRect().height > 0;
    })""", BLOCKS)
    ok(shown == [block], tag + f'block shown is {shown}, wanted [{block}]')
    h1 = await page.locator('h1:visible').all_inner_texts()
    ok(h1 == [heading], tag + f'heading is {h1}')
    ok(await page.title() == title, tag + f'tab title is {await page.title()!r}')
    text = await page.locator('body').inner_text()
    ok('Lift On Record' in text, tag + 'the name is not on the page')
    ok(len(text.strip()) > 150, tag + 'the page is close to blank')
    for words in SERVER_WORDS:
        ok(words.lower() not in text.lower(), tag + f'server words on the page: {words}')
    ok(await page.locator('b').count() == 0, tag + 'text from the address was written into the page as HTML')
    for dash in ('\u2013', '\u2014', '\u00a7'):
        ok(dash not in text, tag + 'a long dash or section sign is on the page')
    button = page.locator('#open-app')
    ok(await button.is_visible(), tag + 'the button is not visible')
    ok((await button.inner_text()).strip() == 'Open Lift On Record', tag + 'button words')
    box = await button.bounding_box()
    ok(box and box['height'] >= 48 and box['width'] >= 200, tag + f'button too small: {box}')
    view = page.viewport_size
    ok(box and box['x'] >= 0 and box['x'] + box['width'] <= view['width'], tag + 'button runs off the side')
    ok(box and box['y'] + box['height'] <= view['height'], tag + 'button is below the first screen')
    sideways = await page.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
    ok(sideways <= 0, tag + f'page scrolls sideways by {sideways}')
    colours = await button.evaluate('(el) => { const s = getComputedStyle(el); return [s.backgroundColor, s.color, s.fontWeight]; }')
    ok(colours[1] == 'rgb(0, 0, 0)' and int(colours[2]) >= 700, tag + f'button lettering is not black and bold: {colours}')
    ok(await page.evaluate('getComputedStyle(document.body).backgroundColor') == 'rgb(10, 10, 10)', tag + 'background is not the app black')
    ok(await page.locator('#other-device').is_visible(), tag + 'the other device line is not visible')
    return await button.get_attribute('href')


async def run_once(browser, size, shots):
    w, h = SIZES[size]
    context = await browser.new_context(viewport={'width': w, 'height': h})
    page = await context.new_page()
    errors, outside = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('request', lambda r: outside.append(r.url) if not r.url.startswith(PAGE) else None)

    for name, tail, block, heading, title, shot in STATES:
        await page.goto('about:blank')
        await page.goto(PAGE + tail)
        href = await look(page, name, size, block, heading, title)
        if name == 'plain':
            ok(href == 'liftonrecord://sign-in?from=confirmed', f'{size} plain: button goes to {href}')
        elif name == 'code':
            parts = urlsplit(href)
            ok(href.startswith('liftonrecord://sign-in?'), f'{size} code: button goes to {href}')
            ok(parse_qs(parts.query).get('code') == ['abc-123_XYZ'], f'{size} code: the code is not on the button: {href}')
        else:
            ok(href == 'liftonrecord://sign-in', f'{size} {name}: after a problem the button should open the app plainly: {href}')
        if shots and shot:
            await page.screenshot(path=os.path.join(shots, f'{shot}-{size}-{w}x{h}.png'))

    # Everything else in the query is passed along, and nothing in it can point the button elsewhere.
    await page.goto('about:blank')
    await page.goto(PAGE + '?code=c1&type=signup&next=https%3A%2F%2Fevil.example%2F&x=%22%3E%3Cscript%3Ealert(1)%3C%2Fscript%3E#access_token=secret')
    href = await page.locator('#open-app').get_attribute('href')
    q = parse_qs(urlsplit(href).query)
    ok(href.startswith('liftonrecord://sign-in?'), f'{size} odd query: button goes to {href}')
    ok(q.get('code') == ['c1'] and q.get('type') == ['signup'] and q.get('from') == ['confirmed'], f'{size} odd query: not passed along: {href}')
    ok('secret' not in href, f'{size} odd query: the fragment was passed to the button')
    ok(await page.locator('script').count() == 1, f'{size} odd query: a script from the address got into the page')

    # Keyboard: Tab reaches the button and the focus ring shows.
    await page.keyboard.press('Tab')
    focused = await page.evaluate('document.activeElement && document.activeElement.id')
    ok(focused == 'open-app', f'{size} keyboard: Tab lands on {focused!r}, not the button')
    ring = await page.evaluate("(() => { const s = getComputedStyle(document.activeElement); return [s.outlineStyle, parseFloat(s.outlineWidth), s.outlineColor]; })()")
    ok(ring[0] == 'solid' and ring[1] >= 2 and ring[2] == 'rgb(255, 255, 255)', f'{size} keyboard: no visible focus ring: {ring}')
    if shots:
        await page.screenshot(path=os.path.join(shots, f'07-keyboard-focus-{size}-{w}x{h}.png'))

    ok(not errors, f'{size}: page errors: {errors}')
    ok(not outside, f'{size}: the page asked for something outside itself: {outside}')
    await context.close()

    # Scripts off: the plain message and a working button.
    context = await browser.new_context(viewport={'width': w, 'height': h}, java_script_enabled=False)
    page = await context.new_page()
    await page.goto(PAGE + '?code=abc')
    ok(await page.locator('h1:visible').all_inner_texts() == ['Your email is confirmed.'], f'{size} scripts off: heading')
    ok(await page.locator('#open-app').get_attribute('href') == 'liftonrecord://sign-in', f'{size} scripts off: button')
    ok(await page.locator('#open-app').is_visible(), f'{size} scripts off: the button is not visible')
    await context.close()


async def main():
    size = sys.argv[1] if len(sys.argv) > 1 else 'phone'
    times = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    if size not in SIZES:
        sys.exit(f'size must be one of {list(SIZES)}')
    if SHOTS:
        os.makedirs(SHOTS, exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        for i in range(times):
            await run_once(browser, size, SHOTS if i == 0 else '')
        await browser.close()
    print(json.dumps({'size': size, 'runs': times, 'checks': checks, 'failed': len(fails)}))
    for f in fails:
        print('FAIL', f)
    sys.exit(1 if fails else 0)


asyncio.run(main())
