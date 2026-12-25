"""Checks Social and Consent (screens 8 and 8a, GYM-153 wave 1 stream 7) in a real browser.

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8107
Then run, once per size, with how many times to repeat:
    GYM_BASE=http://localhost:8107 python3 scripts/check-social.py phone 1
Prints the number of checks and every failure.
"""
import os
import asyncio, sys, json
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8107')
SIZES = {'phone': (390, 844), 'narrow': (320, 700), 'tablet': (1024, 768), 'desktop': (1440, 900)}
S8 = '[data-testid="screen-8"]'
fails = []; checks = 0

def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)

def sel(tid, scope=S8):
    return f'{scope} [data-testid="{tid}"]' if scope else f'[data-testid="{tid}"]'

async def find(pg, tid, scope=S8, wait=2500):
    waited = 0
    while True:
        for e in reversed(await pg.query_selector_all(sel(tid, scope))):
            if await e.is_visible(): return e
        if waited >= wait: return None
        await pg.wait_for_timeout(120); waited += 120

async def shown(pg, tid, scope=S8, wait=2500): return (await find(pg, tid, scope, wait)) is not None
async def gone(pg, tid, scope=S8, wait=2500):
    waited = 0
    while await find(pg, tid, scope, 0):
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120
    return True

async def tap(pg, tid, scope=S8):
    e = await find(pg, tid, scope)
    if not e: return False
    await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(300); return True

async def text(pg, tid, scope=S8):
    e = await find(pg, tid, scope, 1500)
    return (await e.inner_text()).strip() if e else None

async def attr(pg, tid, a, scope=S8):
    e = await find(pg, tid, scope, 1500)
    return await e.get_attribute(a) if e else None

async def off(pg, tid, scope=S8):
    e = await find(pg, tid, scope, 1500)
    return await e.evaluate("e=>e.disabled===true||e.getAttribute('aria-disabled')==='true'") if e else None

async def notice(pg, wait=2500):
    return await text(pg, 'notice-text', None) if await shown(pg, 'notice-text', None, wait) else None

async def path(pg): return await pg.evaluate('location.pathname')
async def on(pg, p, wait=3000):
    waited = 0
    while await path(pg) != p:
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120
    return True

# The slim app (Ryan, 2026-12-19, GYM-314) switches this area off. Nothing here was deleted, so every page
# below is opened with ?slim=off, which puts that switch aside in a test build: the whole area is still checked,
# ready for the day one line in src/slim/slim-loop.ts brings it back. scripts/check-slim.py checks the other
# side of it: that none of this is reachable while the switch is on.
SLIM_OFF = 'slim=off'


def with_slim(p, q):
    return q if SLIM_OFF in p + q else q + ('&' if '?' in p + q else '?') + SLIM_OFF

async def go(pg, p, q=''):
    q = with_slim(p, q)
    await pg.goto(BASE + p + q, wait_until='networkidle'); await pg.wait_for_timeout(700)

async def search(pg, q):
    e = await find(pg, 'friend-search')
    await e.scroll_into_view_if_needed(); await e.fill(q); await pg.wait_for_timeout(250)

async def ids(pg, prefix, scope=S8):
    return await pg.evaluate("""([s,p])=>[...document.querySelectorAll(s+' [data-testid^="'+p+'"]')].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.dataset.testid.slice(p.length))""", [scope, prefix])

async def sideways(pg): return await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1')

async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': w, 'height': h}, permissions=['clipboard-read', 'clipboard-write'])
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
        for rep in range(reps):
            # 1 the screen, the jump link, no challenges
            await go(pg, '/social')
            ok(await shown(pg, 'activity') and await shown(pg, 'find-friends') and await shown(pg, 'leaderboard-card'), f'{size} parts missing')
            body = (await text(pg, 'activity') or '') + (await text(pg, 'find-friends') or '')
            ok('hallenge' not in body, f'{size} challenges shown')
            if size in ('phone', 'narrow'):
                ok(await shown(pg, 'jump-activity'), f'{size} no Activity jump link')
                ok(await attr(pg, 'jump-activity', 'aria-current') in ('location', 'true'), f'{size} Activity link not highlighted')
                await tap(pg, 'jump-activity'); await pg.wait_for_timeout(600)
                top = await pg.evaluate("document.querySelector('[data-testid=\"screen-8\"] [data-testid=\"activity\"]').getBoundingClientRect().top")
                ok(top < 200, f'{size} jump link did not scroll to activity ({top})')
            else:
                ok(not await shown(pg, 'jump-activity', wait=300), f'{size} jump link on a wide screen')
                a = await pg.evaluate("document.querySelector('[data-testid=\"screen-8\"] [data-testid=\"activity\"]').getBoundingClientRect().left")
                f = await pg.evaluate("document.querySelector('[data-testid=\"screen-8\"] [data-testid=\"find-friends\"]').getBoundingClientRect().left")
                ok(f > a + 200, f'{size} find friends not beside activity ({a}, {f})')
            ok(await text(pg, 'privacy-line') == 'Nothing is shared with friends until you turn it on in Profile, under Privacy.', f'{size} privacy line')
            # leaderboard card
            await tap(pg, 'leaderboard-card')
            ok(await on(pg, '/leaderboard'), f'{size} leaderboard card went to {await path(pg)}')
            # a Free person has no posted comparison of their own (posting is Pro only). Everyone reads as Pro
            # since GYM-289, so this one asks for the hidden Free plan on purpose (#936); without it the check
            # was reading a Pro account and failing on main.
            await go(pg, '/social', '?plan=free')
            ok(not await shown(pg, 'post-p2', wait=300) and await ids(pg, 'post-name-') == ['p1', 'p3', 'p4', 'p5', 'p6'], f'{size} Free sees own photo post {await ids(pg,"post-name-")}')
            # keyboard: Enter and Space work on every link-like control
            e = await find(pg, 'post-name-p1'); await e.focus(); await pg.keyboard.press('Enter')
            ok(await shown(pg, 'profile-sheet', None), f'{size} Enter on a post name did nothing')
            await pg.keyboard.press('Escape'); await gone(pg, 'profile-sheet', None)
            await go(pg, '/social')  # fresh page: the closing sheet hands focus back to the name it opened from
            e = await find(pg, 'post-name-p3'); await e.scroll_into_view_if_needed(); await pg.wait_for_timeout(300); await e.focus(); await pg.keyboard.press('Space')
            ok(await shown(pg, 'profile-sheet', None), f'{size} Space on a post name and picture did nothing')
            await pg.keyboard.press('Escape'); await gone(pg, 'profile-sheet', None)
            await go(pg, '/social')
            e = await find(pg, 'friend-jordan'); await e.scroll_into_view_if_needed(); await e.focus(); await pg.keyboard.press('Space')
            ok(await shown(pg, 'profile-sheet', None), f'{size} Space on a friend name did nothing')
            await pg.keyboard.press('Escape'); await gone(pg, 'profile-sheet', None)
            if size in ('phone', 'narrow'):
                await pg.evaluate("window.scrollTo(0,0)")
                e = await find(pg, 'jump-activity'); await e.scroll_into_view_if_needed(); await e.focus(); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(600)
                top = await pg.evaluate("document.querySelector('[data-testid=\"screen-8\"] [data-testid=\"activity\"]').getBoundingClientRect().top")
                ok(top < 200, f'{size} Enter on the jump link did not scroll ({top})')
            await go(pg, '/social')
            e = await find(pg, 'leaderboard-card'); await e.scroll_into_view_if_needed(); await e.focus(); await pg.keyboard.press('Enter')
            ok(await on(pg, '/leaderboard'), f'{size} Enter on the leaderboard card went to {await path(pg)}')
            # 2 kudos toggle, mouse and keyboard (Pro, so the person's own photo post shows)
            await go(pg, '/social', '?plan=pro')
            ok(await text(pg, 'kudos-p1') == 'Kudos 7' and await attr(pg, 'kudos-p1', 'aria-pressed') == 'false', f'{size} kudos start {await text(pg,"kudos-p1")!r}')
            await tap(pg, 'kudos-p1')
            ok(await text(pg, 'kudos-p1') == 'Kudos 8' and await attr(pg, 'kudos-p1', 'aria-pressed') == 'true', f'{size} kudos after one tap {await text(pg,"kudos-p1")!r}')
            ok(await notice(pg) == 'Kudos given.', f'{size} kudos notice {await notice(pg)!r}')
            await tap(pg, 'kudos-p1')
            ok(await text(pg, 'kudos-p1') == 'Kudos 7', f'{size} kudos after two taps {await text(pg,"kudos-p1")!r}')
            e = await find(pg, 'kudos-p3'); await e.focus(); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(250)
            ok(await text(pg, 'kudos-p3') == 'Kudos 5', f'{size} Enter on kudos {await text(pg,"kudos-p3")!r}')
            ok(await text(pg, 'kudos-p2') == '3 kudos', f'{size} own post kudos is a button or wrong {await text(pg,"kudos-p2")!r}')
            # 3 name opens the friend's profile page; Private for parts turned off
            # the round picture opens the profile too
            await tap(pg, 'post-avatar-p1')
            ok(await shown(pg, 'profile-sheet', None) and 'Jordan#0412' in (await text(pg, 'profile-sheet', None) or ''), f'{size} picture did not open profile')
            await tap(pg, 'profile-close', None); await gone(pg, 'profile-sheet', None)
            ok(await pg.evaluate("!document.querySelector('[data-testid=\"screen-8\"] [data-testid=\"post-p2\"] [role=button][aria-label*=profile]')"), f'{size} own picture is a link')
            await tap(pg, 'post-name-p1')
            ok(await shown(pg, 'profile-sheet', None), f'{size} name did not open profile')
            ok(await text(pg, 'profile-part-bodyWeight', None) and 'Private' in await text(pg, 'profile-part-bodyWeight', None), f'{size} body weight not Private')
            ok('225' in (await text(pg, 'profile-part-stats', None) or ''), f'{size} shared stats missing')
            await tap(pg, 'profile-close', None)
            ok(await gone(pg, 'profile-sheet', None), f'{size} profile did not close')
            await tap(pg, 'post-name-p3'); await shown(pg, 'profile-sheet', None)
            await pg.keyboard.press('Escape'); ok(await gone(pg, 'profile-sheet', None), f'{size} Escape did not close profile')
            ok(await text(pg, 'kudos-p3') == 'Kudos 5', f'{size} profile lost state')
            # 4 shared workout: weights only when included, save a copy
            # Show more on the activity list: 5 posts, then the rest
            ok(await ids(pg, 'post-name-') == ['p1', 'p2', 'p3', 'p4', 'p5'], f'{size} first page of posts {await ids(pg,"post-name-")}')
            await tap(pg, 'more-posts')
            ok(await ids(pg, 'post-name-') == ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7'] and not await shown(pg, 'more-posts', wait=200), f'{size} show more posts {await ids(pg,"post-name-")}')
            p4 = await text(pg, 'post-p4') or ''; p7 = await text(pg, 'post-p7') or ''
            ok('315 lb' in p4 and ' lb' not in p7, f'{size} weights on shared posts')
            ok(await text(pg, 'saves-p4') == '12 saves', f'{size} saves {await text(pg,"saves-p4")!r}')
            await tap(pg, 'save-p4')
            ok(await text(pg, 'save-p4') == 'Saved' and await off(pg, 'save-p4') and await text(pg, 'saves-p4') == '13 saves', f'{size} save did not change')
            ok('Saved to your workouts' in (await notice(pg) or ''), f'{size} save notice {await notice(pg)!r}')
            # 5 own posted comparison: Remove, no question, Post removed; friends' posts have no Remove
            ok(not await shown(pg, 'post-remove-p6', wait=200), f'{size} Remove on a friend post')
            ok('What changed' not in (await text(pg, 'post-p6') or ''), f'{size} What changed shown')
            await tap(pg, 'post-remove-p2')
            ok(await gone(pg, 'post-p2') and await notice(pg) == 'Post removed', f'{size} remove post {await notice(pg)!r}')
            # 6 friend search
            await search(pg, 'jor')
            ok(await shown(pg, 'search-result-jordan') and 'Friends' in (await text(pg, 'search-result-jordan') or ''), f'{size} search friend')
            await search(pg, 'casey')
            ok(await text(pg, 'request-casey') == 'Send request', f'{size} search casey {await text(pg,"request-casey")!r}')
            await tap(pg, 'request-casey')
            ok(await text(pg, 'request-casey') == 'Request sent' and await off(pg, 'request-casey'), f'{size} request not sent')
            ok('Request sent to Casey#2201' in (await notice(pg) or ''), f'{size} request notice')
            await search(pg, 'Casey Morgan'); ok(await shown(pg, 'search-result-casey'), f'{size} search by name')
            await search(pg, 'casey@example.com'); ok(await shown(pg, 'search-result-casey'), f'{size} search by email')
            await search(pg, 'Riley#3030'); ok(await shown(pg, 'search-result-riley'), f'{size} search by name#number')
            await search(pg, 'hale'); ok(await shown(pg, 'search-empty') and not await shown(pg, 'search-result-hidden', wait=200), f'{size} hidden person found')
            await search(pg, 'TheBigOso#7777'); ok(await text(pg, 'search-me') == 'That is you.', f'{size} search for yourself')
            await search(pg, 'thebigoso'); ok(await text(pg, 'search-me') == 'That is you.', f'{size} search for your own name without the number')
            await search(pg, 'zzzz'); ok(await shown(pg, 'search-empty'), f'{size} no match')
            await search(pg, 'sky'); ok(await text(pg, 'request-sky') == 'Accept', f'{size} search a person who asked')
            await search(pg, '')
            # 7 friend requests: accept, decline, undo, the bar goes after about 10 seconds
            ok(await ids(pg, 'request-row-') == ['sky', 'long'], f'{size} requests {await ids(pg,"request-row-")}')
            await tap(pg, 'req-accept-sky')
            ok(await ids(pg, 'request-row-') == ['long'] and 'sky' in await ids(pg, 'friend-row-'), f'{size} accept')
            ok(await notice(pg) == 'You and Sky#3141 are now friends.', f'{size} accept notice {await notice(pg)!r}')
            await tap(pg, 'req-decline-long')
            ok(await ids(pg, 'request-row-') == [] and await shown(pg, 'requests-empty'), f'{size} decline')
            ok(await notice(pg) == 'Request declined.' and await shown(pg, 'notice-undo', None), f'{size} undo bar {await notice(pg)!r}')
            await tap(pg, 'notice-undo', None)
            ok(await ids(pg, 'request-row-') == ['long'], f'{size} undo did not put it back')
            if rep == 0:
                await tap(pg, 'req-decline-long'); await pg.wait_for_timeout(6000)
                ok(await shown(pg, 'notice-undo', None, 200), f'{size} undo bar gone before 10 seconds')
                await pg.wait_for_timeout(5000)
                ok(not await shown(pg, 'notice-undo', None, 200), f'{size} undo bar still there after 11 seconds')
            # 8 my friends: open, remove, block
            await tap(pg, 'friend-jordan')
            ok(await shown(pg, 'profile-sheet', None) and 'Jordan#0412' in (await text(pg, 'profile-sheet', None) or ''), f'{size} friend row did not open profile')
            await tap(pg, 'profile-close', None)
            await tap(pg, 'friend-remove-maya')
            ok(await shown(pg, 'confirm-sheet', None) and await text(pg, 'confirm-yes', None) == 'Remove', f'{size} Remove did not ask first')
            await tap(pg, 'confirm-cancel', None)
            ok(await gone(pg, 'confirm-sheet', None) and 'maya' in await ids(pg, 'friend-row-'), f'{size} Cancel removed the friend')
            await tap(pg, 'friend-remove-maya'); await tap(pg, 'confirm-yes', None)
            ok('maya' not in await ids(pg, 'friend-row-') and not await shown(pg, 'post-p3', wait=200), f'{size} remove friend')
            await tap(pg, 'friend-block-dre')
            ok(await shown(pg, 'confirm-sheet', None) and await text(pg, 'confirm-yes', None) == 'Block', f'{size} Block did not ask first')
            await pg.keyboard.press('Escape'); ok(await gone(pg, 'confirm-sheet', None) and 'dre' in await ids(pg, 'friend-row-'), f'{size} Escape blocked the friend')
            await tap(pg, 'friend-block-dre'); await tap(pg, 'confirm-yes', None)
            ok('dre' not in await ids(pg, 'friend-row-') and not await shown(pg, 'post-p5', wait=200), f'{size} block friend')
            ok('Blocked Dre#1188' in (await notice(pg) or ''), f'{size} block notice')
            await search(pg, 'dre'); ok(not await shown(pg, 'search-result-dre', wait=200), f'{size} blocked person in search'); await search(pg, '')
            # 9 ways to add friends
            google = await shown(pg, 'from-google', wait=300)
            ok(google == (size == 'desktop'), f'{size} From Google shown: {google}')
            ok(await shown(pg, 'from-facebook-note', wait=300) == (size == 'desktop'), f'{size} Facebook note')
            await tap(pg, 'copy-invite')
            ok(await notice(pg) == 'Invite link copied.', f'{size} copy invite {await notice(pg)!r}')
            clip = await pg.evaluate('navigator.clipboard.readText()')
            ok(clip.startswith('https://liftonrecord.example/invite/'), f'{size} clipboard {clip!r}')
            await tap(pg, 'scan-code'); ok('camera' in (await notice(pg) or ''), f'{size} scan code silent')
            await tap(pg, 'show-qr')
            ok(await shown(pg, 'qr-sheet', None) and await text(pg, 'qr-name', None) == 'TheBigOso#7777', f'{size} QR sheet')
            old = await text(pg, 'qr-link', None)
            await tap(pg, 'qr-new', None)
            ok(await text(pg, 'qr-link', None) != old, f'{size} new code did not change the link')
            ok('New code made' in (await notice(pg) or ''), f'{size} new code notice not shown on the sheet')
            await tap(pg, 'qr-close', None); ok(await gone(pg, 'qr-sheet', None), f'{size} QR did not close')
            await tap(pg, 'from-contacts')
            ok(await shown(pg, 'note-sheet', None), f'{size} contacts note did not open in the browser')
            ok(await text(pg, 'note-text', None) == 'Contacts can only be found in the phone app.', f'{size} note wording {await text(pg,"note-text",None)!r}')
            ok(not await on(pg, '/consent', 300), f'{size} browser opened contacts consent')
            await tap(pg, 'note-copy', None); ok(await notice(pg) == 'Invite link copied.', f'{size} note copy')
            await tap(pg, 'note-close', None); ok(await gone(pg, 'note-sheet', None), f'{size} note did not close')
            ok(not await shown(pg, 'people-you-may-know', wait=200), f'{size} suggestions before any consent')
            # 10 From Facebook: consent first, then suggestions
            await tap(pg, 'from-facebook')
            ok(await on(pg, '/consent') and await shown(pg, 'consent-facebook', None), f'{size} Facebook consent at {await path(pg)}')
            ok(await text(pg, 'consent-allow', None) == 'Connect Facebook', f'{size} Facebook allow label')
            ok(await text(pg, 'consent-footer', None) == 'You can turn this off any time in Profile.', f'{size} Facebook fourth line {await text(pg,"consent-footer",None)!r}')
            await tap(pg, 'consent-allow', None)
            ok(await on(pg, '/social') and await shown(pg, 'suggestion-casey'), f'{size} Facebook suggestions')
            ok(await text(pg, 'suggestion-request-casey') == 'Request sent', f'{size} sent request not kept on suggestion')
            if size == 'desktop':
                await tap(pg, 'from-google')
                ok(await shown(pg, 'consent-google', None), f'{size} Google consent')
                await tap(pg, 'consent-allow', None)
                ok(await on(pg, '/social') and await shown(pg, 'suggestion-sam'), f'{size} Google suggestions')
                await tap(pg, 'suggestion-request-sam'); ok(await text(pg, 'suggestion-request-sam') == 'Request sent', f'{size} suggestion request')
            # 11 the contacts consent screen
            await go(pg, '/consent')
            ok(await text(pg, 'consent-title', None) == 'Find friends from your contacts', f'{size} consent title')
            body = await text(pg, 'consent-contacts', None) or ''
            for line in ('Only matches', 'We check which of your contacts already use Lift On Record.', 'Nothing uploaded',
                         'Your contacts are scrambled on your phone first. We never upload or keep your contact list.',
                         'You stay in control', 'Nobody is added or messaged unless you tap.'):
                ok(line in body, f'{size} consent missing {line!r}')
            ok(await text(pg, 'consent-footer', None) == 'Change this anytime in Profile, under Privacy.', f'{size} consent footer')
            ok(not await shown(pg, 'sheet-close', None, 200), f'{size} consent has a Close button')
            boxes = [await (await find(pg, t, None)).bounding_box() for t in ('consent-allow', 'consent-not-now')]
            ok(abs(boxes[0]['width'] - boxes[1]['width']) < 1 and abs(boxes[0]['height'] - boxes[1]['height']) < 1, f'{size} buttons not equal {boxes}')
            fb = await (await find(pg, 'consent-footer', None)).bounding_box()
            ok(fb['y'] > boxes[0]['y'], f'{size} footer not under the buttons')
            ok(await pg.evaluate("document.documentElement.scrollHeight<=innerHeight+1"), f'{size} consent does not fit one screen')
            await tap(pg, 'consent-allow', None)
            ok(await on(pg, '/social') and await shown(pg, 'people-you-may-know'), f'{size} Allow contacts did not show suggestions')
            ok(await ids(pg, 'suggestion-request-') == ['riley', 'sam'], f'{size} contact matches {await ids(pg,"suggestion-request-")}')
            ok('Found 2 people' in (await notice(pg) or ''), f'{size} allow notice {await notice(pg)!r}')
            await tap(pg, 'invite-contact:Chris P.')
            ok(await text(pg, 'invite-contact:Chris P.') == 'Invited', f'{size} invite contact {await text(pg,"invite-contact:Chris P.")!r}')
            await tap(pg, 'suggestion-request-riley'); ok(await text(pg, 'suggestion-request-riley') == 'Request sent', f'{size} contact request')
            await go(pg, '/consent'); await tap(pg, 'consent-not-now', None)
            ok(await on(pg, '/social') and not await shown(pg, 'people-you-may-know', wait=300), f'{size} Not now touched contacts')
            await go(pg, '/consent', '?contacts=none'); await tap(pg, 'consent-allow', None)
            ok(await on(pg, '/social') and await shown(pg, 'finder-message-contacts') and 'None of your contacts' in (await text(pg, 'finder-message-contacts') or ''), f'{size} no matches message')
            await go(pg, '/consent', '?contacts=refused'); await tap(pg, 'consent-allow', None)
            ok(await on(pg, '/social') and 'not used' in (await text(pg, 'finder-message-contacts') or ''), f'{size} refused message')
            await go(pg, '/consent', '?kind=facebook&facebook=none'); await tap(pg, 'consent-allow', None)
            ok(await on(pg, '/social') and await shown(pg, 'finder-message-facebook'), f'{size} Facebook none message')
            # 12 Add friends sits above My friends
            await go(pg, '/social')
            ya = await pg.evaluate("document.querySelector('[data-testid=\"screen-8\"] [data-testid=\"add-ways\"]').getBoundingClientRect().top")
            yf = await pg.evaluate("document.querySelector('[data-testid=\"screen-8\"] [data-testid=\"my-friends\"]').getBoundingClientRect().top")
            yr = await pg.evaluate("document.querySelector('[data-testid=\"screen-8\"] [data-testid=\"friend-requests\"]').getBoundingClientRect().top")
            ok(yr < ya < yf, f'{size} order requests {yr}, add friends {ya}, my friends {yf}')
            # 13 Share with friends: once, the first time a friend is added
            await go(pg, '/social', '?social=first')
            await tap(pg, 'req-accept-sky')
            ok(await on(pg, '/consent') and await shown(pg, 'consent-share', None), f'{size} Share with friends did not show at {await path(pg)}')
            sb = await text(pg, 'consent-share', None) or ''
            ok(all(t in sb for t in ('Share with friends', 'What friends see', 'You can change this', 'Everything is private until you turn it on.')), f'{size} Share wording')
            ok(await text(pg, 'consent-allow', None) == 'Choose what to share' and await text(pg, 'consent-not-now', None) == 'Keep everything private', f'{size} Share buttons')
            boxes = [await (await find(pg, t, None)).bounding_box() for t in ('consent-allow', 'consent-not-now')]
            ok(abs(boxes[0]['width'] - boxes[1]['width']) < 1 and abs(boxes[0]['height'] - boxes[1]['height']) < 1, f'{size} Share buttons not equal')
            await tap(pg, 'consent-not-now', None)
            ok(await on(pg, '/social') and 'sky' in await ids(pg, 'friend-row-'), f'{size} Keep everything private at {await path(pg)}')
            await go(pg, '/social', '?social=first'); await tap(pg, 'req-accept-sky'); await shown(pg, 'consent-share', None)
            await tap(pg, 'consent-allow', None)
            ok(await on(pg, '/profile'), f'{size} Choose what to share went to {await path(pg)}')
            await go(pg, '/social')
            await tap(pg, 'req-accept-sky')
            ok(await path(pg) == '/social' and not await shown(pg, 'consent-share', None, 300), f'{size} Share screen for someone with friends')
            # 14 Show more on long lists
            await go(pg, '/social', '?social=many')
            ok(len(await ids(pg, 'friend-row-')) == 5 and len(await ids(pg, 'request-row-')) == 5, f'{size} first pages {len(await ids(pg,"friend-row-"))} {len(await ids(pg,"request-row-"))}')
            ok(await text(pg, 'more-friends') == 'Show more (10)', f'{size} more friends label {await text(pg,"more-friends")!r}')
            await tap(pg, 'more-friends'); ok(len(await ids(pg, 'friend-row-')) == 10, f'{size} more friends')
            await tap(pg, 'more-friends'); ok(len(await ids(pg, 'friend-row-')) == 15 and not await shown(pg, 'more-friends', wait=200), f'{size} all friends')
            await tap(pg, 'more-requests'); ok(len(await ids(pg, 'request-row-')) == 8 and not await shown(pg, 'more-requests', wait=200), f'{size} more requests')
            await search(pg, 'lifter')
            ok(len(await ids(pg, 'search-result-')) == 5, f'{size} search first page {len(await ids(pg,"search-result-"))}')
            await tap(pg, 'more-search'); ok(len(await ids(pg, 'search-result-')) == 10, f'{size} search show more')
            await search(pg, '')
            ok(not await sideways(pg), f'{size} sideways scroll with long lists')
            # 15 a brand new person, the test-only button, long names, no sideways scroll
            await go(pg, '/social', '?social=new')
            ok(await shown(pg, 'activity-empty') and await shown(pg, 'requests-empty') and await shown(pg, 'friends-empty'), f'{size} new person empty states')
            await tap(pg, 'open-8a'); ok(await on(pg, '/consent'), f'{size} test button open-8a')
            await go(pg, '/social')
            e = await find(pg, 'req-decline-long'); bb = await e.bounding_box()
            ok(bb['x'] + bb['width'] <= w + 0.5, f'{size} long name pushes Decline off screen')
            small = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-8"] [role=button], [data-testid="screen-8"] [role=link], [data-testid="screen-8"] a')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.height<43.5||r.width<43.5)}).map(e=>e.dataset.testid||e.innerText)""")
            ok(not small, f'{size} touch targets under 44 px: {small[:5]}')
            unnamed = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="screen-8"] [role=button], [data-testid="screen-8"] [role=link], [data-testid="screen-8"] input')].filter(e=>!(e.getAttribute('aria-label')||'').trim()).map(e=>e.dataset.testid)""")
            ok(not unnamed, f'{size} controls with no name: {unnamed[:5]}')
            ok(not await sideways(pg), f'{size} sideways scroll on Social')
        for rw in (320, 360, 480, 600, 700, 768, 900, 1024, 1280, 1440):
            await pg.set_viewport_size({'width': rw, 'height': 800})
            for pth in ('/social', '/consent', '/consent?kind=facebook'):
                await go(pg, pth)
                ok(not await sideways(pg), f'{size} at {rw} sideways scroll on {pth}')
            cut = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="consent-allow"] div, [data-testid="consent-not-now"] div')].filter(e=>e.scrollWidth>e.clientWidth+0.5||e.scrollHeight>e.clientHeight+0.5).map(e=>e.innerText)""")
            ok(not cut, f'{size} at {rw} consent button text cut {cut}')
        ok(not errs, f'{size} errors: {errs[:3]}')
        await b.close()
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))

asyncio.run(run(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1))
