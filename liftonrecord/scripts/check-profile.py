"""Checks Profile (screen 9) and Progress photos (screen 9a) in a real browser (GYM-201 stream 8).

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8108
Then run, once per size, with how many times to repeat:
    GYM_BASE=http://localhost:8108 python3 scripts/check-profile.py phone 1
Prints the number of checks and every failure.
"""
import os
import asyncio, sys, json, datetime
from playwright.async_api import async_playwright

from keep_typed import keep_typed

BASE = os.environ.get('GYM_BASE', 'http://localhost:8108')
SIZES = {'phone': (390, 844), 'tablet': (1024, 768), 'desktop': (1440, 900)}
fails = []; checks = 0
ROOT = 'screen-9'

def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)

def today_text():
    d = datetime.date.today()
    return f"{d.day} {d.strftime('%b')} {d.year}"

def sel(tid, root=None):
    return f'[data-testid="{root or ROOT}"] [data-testid="{tid}"]'

async def el(pg, tid, root=None, wait=2500):
    waited = 0
    while True:
        for e in reversed(await pg.query_selector_all(sel(tid, root))):
            if await e.is_visible(): return e
        if waited >= wait: return None
        await pg.wait_for_timeout(120); waited += 120

async def tap(pg, tid, root=None):
    e = await el(pg, tid, root)
    if not e: return False
    await e.scroll_into_view_if_needed(); await e.click(); await keep_typed(pg, tid); await pg.wait_for_timeout(250); return True

async def has(pg, tid, root=None, wait=600):
    return await el(pg, tid, root, wait) is not None

async def text(pg, tid, root=None):
    e = await el(pg, tid, root, 1200)
    return (await e.inner_text()).strip() if e else None

async def attr(pg, tid, a, root=None):
    e = await el(pg, tid, root, 1200)
    return await e.get_attribute(a) if e else None

async def fill(pg, tid, value, root=None):
    e = await el(pg, tid, root)
    if not e: return False
    await e.scroll_into_view_if_needed(); await e.fill(value); await pg.wait_for_timeout(150); return True

async def path(pg): return await pg.evaluate('location.pathname')
async def on(pg, p, wait=3000):
    waited = 0
    while await path(pg) != p:
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120
    return True

# The slim app (Ryan, 2026-12-19, GYM-314) hides Progress photos, the QR code, the three sharing cards, the
# Leaderboard sort and the friend notices, and sends /progress-photos and /developer Home. Nothing here was
# deleted, so every page below opens with ?slim=off, which puts that switch aside in a test build and keeps every
# check in this file alive. Section "slim" below checks the slim app's own Profile, where none of it shows.
async def go(pg, p, q='', free=False, slim_off=True):
    # Everyone is Pro for now (GYM-278, GYM-289), so a page opens as a live account reads today.
    # A check written for the Free plan asks for it: free=True, or ?plan=free in the address (#936).
    if free and 'plan=' not in p + q and 'proEnds=' not in p + q: q += ('&' if '?' in p + q else '?') + 'plan=free'
    if slim_off and 'slim=' not in p + q: q += ('&' if '?' in p + q else '?') + 'slim=off'
    await pg.goto(BASE + p + q, wait_until='networkidle'); await pg.wait_for_timeout(700)

async def small_targets(pg, root):
    return await pg.evaluate("""(r)=>{const root=[...document.querySelectorAll('[data-testid="'+r+'"]')].pop();if(!root)return ['no root'];
      return [...root.querySelectorAll('[role=button],[role=switch],[role=radio],[role=link],input')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&(b.height<43.5||b.width<43.5)}).map(e=>(e.dataset.testid||e.getAttribute('aria-label')||e.tagName)+':'+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height))}""", root)

async def unnamed(pg, root):
    return await pg.evaluate("""(r)=>{const root=[...document.querySelectorAll('[data-testid="'+r+'"]')].pop();if(!root)return ['no root'];
      return [...root.querySelectorAll('[role=button],[role=switch],[role=radio],[role=link],input')].filter(e=>e.getBoundingClientRect().width>0&&!(e.getAttribute('aria-label')||'').trim()).map(e=>e.dataset.testid||e.tagName)}""", root)

async def focus_in(pg, tid):
    # is keyboard focus inside the element with this test id?
    return await pg.evaluate("(t)=>{const a=document.activeElement;return !!a&&[...document.querySelectorAll('[data-testid=\"'+t+'\"]')].some(e=>e.contains(a))}", tid)

async def focused_id(pg):
    return await pg.evaluate("()=>{const a=document.activeElement;return a?(a.dataset.testid||a.tagName):null}")

async def tab_stays(pg, tid, n=12):
    # press Tab and Shift+Tab; focus must never leave the sheet
    for i in range(n):
        await pg.keyboard.press('Shift+Tab' if i % 4 == 3 else 'Tab')
        if not await focus_in(pg, tid): return False
    return True

async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
        T = today_text()
        for rep in range(reps):
            # 1 the screen and its cards
            await go(pg, '/profile', free=True)
            ok(await pg.query_selector('[data-testid="screen-9"]') is not None, f'{size} no screen 9')
            for card in ('name', 'details', 'body', 'photos', 'friends', 'world', 'contacts', 'settings', 'notices', 'sign-in', 'security', 'suggestions', 'delete-account'):
                ok(await has(pg, f'card-{card}'), f'{size} no card {card}')
            ok(await text(pg, 'profile-full-name') == 'TheBigOso#7777', f'{size} name shown {await text(pg,"profile-full-name")!r}')
            ok(await has(pg, 'profile-initial'), f'{size} Free does not show the initial')
            ok('is yours' in (await text(pg, 'name-help') or '') and 'Pro lets you pick' in (await text(pg, 'name-help') or ''), f'{size} free help {await text(pg,"name-help")!r}')
            ok(not await small_targets(pg, ROOT), f'{size} small targets on 9: {(await small_targets(pg, ROOT))[:6]}')
            ok(not await unnamed(pg, ROOT), f'{size} unnamed controls on 9: {(await unnamed(pg, ROOT))[:6]}')

            # 2 QR sheet
            await tap(pg, 'show-qr')
            ok(await has(pg, 'qr-sheet'), f'{size} QR sheet did not open')
            ok(await text(pg, 'qr-name') == 'TheBigOso#7777', f'{size} QR name {await text(pg,"qr-name")!r}')
            ok(await has(pg, 'qr-stand-in'), f'{size} QR not labelled stand-in')
            v1 = await attr(pg, 'qr-code', 'aria-label')
            await tap(pg, 'qr-new-code')
            ok(await text(pg, 'qr-message') == 'New code made. The old code no longer works.', f'{size} new code message')
            ok(await attr(pg, 'qr-code', 'aria-label') != v1, f'{size} new code did not change the code')
            if size != 'phone':
                ok(await pg.query_selector('[data-testid="frame-covered"]') is not None, f'{size} QR sheet does not cover the frame')
            await tap(pg, 'qr-close')
            ok(not await has(pg, 'qr-sheet', wait=300) and await path(pg) == '/profile', f'{size} QR close')
            await tap(pg, 'show-qr')
            ok(await focus_in(pg, 'qr-sheet'), f'{size} focus did not move into the QR sheet: {await focused_id(pg)}')
            ok(await tab_stays(pg, 'qr-sheet'), f'{size} Tab left the QR sheet: {await focused_id(pg)}')
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
            ok(not await has(pg, 'qr-sheet', wait=300), f'{size} Escape did not close the QR sheet')
            ok(await focused_id(pg) == 'show-qr', f'{size} focus after closing the QR sheet is on {await focused_id(pg)}')
            await tap(pg, 'show-qr'); await tap(pg, 'qr-close'); await pg.wait_for_timeout(200)
            ok(await focused_id(pg) == 'show-qr', f'{size} focus after Close is on {await focused_id(pg)}')

            # 3 Free: change photo and tag open the locked card; name save
            await tap(pg, 'change-photo')
            ok(await has(pg, 'locked-photo'), f'{size} Free change photo has no locked card')
            await tap(pg, 'tag-number-locked')
            ok(await has(pg, 'locked-tag'), f'{size} Free tag has no locked card')
            await fill(pg, 'profile-name', 'Big Lifter')
            ok(await text(pg, 'profile-full-name') == 'Big Lifter#7777', f'{size} name does not follow typing {await text(pg,"profile-full-name")!r}')
            ok(await text(pg, 'name-help') == 'Big Lifter#7777 is free.', f'{size} free help {await text(pg,"name-help")!r}')
            await fill(pg, 'profile-name', 'Bad#Name')
            ok(await text(pg, 'profile-full-name') == 'TheBigOso#7777', f'{size} top line previews an invalid name: {await text(pg,"profile-full-name")!r}')
            await fill(pg, 'profile-name', '')
            ok(await text(pg, 'profile-full-name') == 'TheBigOso#7777', f'{size} top line with an empty name: {await text(pg,"profile-full-name")!r}')
            await fill(pg, 'profile-name', 'Bad#Name')
            await tap(pg, 'save-name')
            ok((await text(pg, 'name-message') or '').startswith('Not saved. A profile name cannot contain #'), f'{size} # name {await text(pg,"name-message")!r}')
            await fill(pg, 'profile-name', 'Lifter')
            ok('is taken' in (await text(pg, 'name-help') or ''), f'{size} taken help {await text(pg,"name-help")!r}')
            await tap(pg, 'save-name')
            m = await text(pg, 'name-message') or ''
            ok(m.startswith('Saved. You are now Lifter#') and 'because #7777 was taken' in m, f'{size} free clash {m!r}')
            ok((await text(pg, 'profile-full-name') or '').startswith('Lifter#') and await text(pg, 'profile-full-name') != 'Lifter#7777', f'{size} new number not shown')
            await fill(pg, 'profile-name', 'Again')
            await tap(pg, 'save-name')
            ok('once every 30 days' in (await text(pg, 'name-message') or ''), f'{size} 30 day limit {await text(pg,"name-message")!r}')

            # 3a The slim app (GYM-314): Profile keeps its name, details, body, settings, notices, sign-in,
            # security, suggestions and delete account, and loses Progress photos, the QR code, the three sharing
            # cards, the Leaderboard sort and the three friend notices. /progress-photos opens Home.
            await go(pg, '/profile', slim_off=False)
            for t in ('card-photos', 'show-qr', 'card-friends', 'card-world', 'card-contacts', 'profile-privacy-part',
                      'leaderboard-sort-weight', 'notice-friendRequest', 'notice-requestAccepted', 'notice-friendRecord',
                      'open-9a', 'open-12'):
                ok(not await has(pg, t, wait=250), f'{size} the slim app still shows {t} in Profile')
            for t in ('card-name', 'card-details', 'card-body', 'card-settings', 'card-notices', 'card-sign-in', 'card-security', 'card-suggestions'):
                ok(await has(pg, t), f'{size} the slim app lost {t} from Profile')
            ok(await has(pg, 'notice-commentReplies'), f'{size} the slim app lost the comment replies notice')
            await go(pg, '/progress-photos', slim_off=False)
            ok(await path(pg) == '/', f'{size} the slim app opened /progress-photos at {await path(pg)}')

            # 3b The default is everyone Pro (GYM-289): Profile has the tag box with no plan in the address
            await pg.goto(BASE + '/profile?slim=off', wait_until='networkidle'); await pg.wait_for_timeout(700)
            ok(await has(pg, 'tag-number'), f'{size} default (everyone Pro): no tag box')
            ok(not await has(pg, 'locked-tag', wait=200), f'{size} default (everyone Pro): locked tag card shows')

            # 4 Pro: tag rules
            await go(pg, '/profile', '?plan=pro')
            ok(await has(pg, 'tag-number'), f'{size} Pro has no tag box')
            await fill(pg, 'tag-number', '0042')
            ok(await attr(pg, 'tag-number', 'value') == '42', f'{size} leading zeros {await attr(pg,"tag-number","value")!r}')
            ok(await text(pg, 'name-help') == 'TheBigOso#42 is taken. Pick another number.', f'{size} pro taken help {await text(pg,"name-help")!r}')
            await tap(pg, 'save-name')
            ok((await text(pg, 'name-message') or '').startswith('Not saved. TheBigOso#42 is taken'), f'{size} pro taken save {await text(pg,"name-message")!r}')
            await fill(pg, 'tag-number', '12345abc')
            ok(await attr(pg, 'tag-number', 'value') == '1234', f'{size} tag max four digits')
            await fill(pg, 'tag-number', '777')
            ok(await text(pg, 'name-help') == 'TheBigOso#777 is free.', f'{size} pro free help {await text(pg,"name-help")!r}')
            await tap(pg, 'save-name')
            ok(await text(pg, 'name-message') == 'Saved. You are now TheBigOso#777.', f'{size} pro save {await text(pg,"name-message")!r}')
            await tap(pg, 'change-photo')
            ok(await has(pg, 'profile-picture') and not await has(pg, 'locked-photo', wait=200), f'{size} Pro change photo')
            await go(pg, '/profile', '?plan=pro&nameChanged=1')
            await fill(pg, 'tag-number', '778'); await tap(pg, 'save-name')
            ok('Next change:' in (await text(pg, 'name-message') or ''), f'{size} name changed 5 days ago not refused')

            # 5 private details
            await go(pg, '/profile', free=True)
            await fill(pg, 'first-name', 'Ry'); await fill(pg, 'last-name', 'O')
            await fill(pg, 'email-box', 'not an email'); await tap(pg, 'save-details')
            ok((await text(pg, 'details-message') or '').startswith('Not saved. Enter an email'), f'{size} bad email {await text(pg,"details-message")!r}')
            await fill(pg, 'email-box', 'ryan@example.com'); await fill(pg, 'phone-box', '12'); await tap(pg, 'save-details')
            ok('phone number' in (await text(pg, 'details-message') or ''), f'{size} bad phone')
            await fill(pg, 'phone-box', '+1 775 555 0100'); await fill(pg, 'birth-year', '18x5');
            ok(await attr(pg, 'birth-year', 'value') == '185', f'{size} year digits only')
            await tap(pg, 'save-details')
            ok('year of birth' in (await text(pg, 'details-message') or ''), f'{size} bad year {await text(pg,"details-message")!r}')
            await fill(pg, 'birth-year', '1984'); await tap(pg, 'save-details')
            ok(await text(pg, 'details-message') == 'Saved. Only you can see these details.', f'{size} details save {await text(pg,"details-message")!r}')
            await fill(pg, 'email-box', 'new@example.com'); await tap(pg, 'save-details')
            ok('open the link we send to new@example.com' in (await text(pg, 'details-message') or ''), f'{size} email confirm message')
            ok(await has(pg, 'email-pending'), f'{size} no pending email line')
            ok(await text(pg, 'signed-in-as') == 'Signed in as ryan@example.com', f'{size} signed in as changed before confirm')

            # 6 body: units, height, weight
            await go(pg, '/profile', free=True)
            ok(await attr(pg, 'units-lb', 'aria-checked') == 'true', f'{size} lb not picked first')
            ok(await attr(pg, 'height-box', 'value') == '5 ft 11', f'{size} height {await attr(pg,"height-box","value")!r}')
            for val, good in (('3 ft 0', True), ('8 ft 11', True), ('2 ft 11', False), ('9 ft 0', False), ('5 ft 11.5', True), ('', False)):
                await fill(pg, 'height-box', val); await tap(pg, 'save-height')
                msg = await text(pg, 'height-message')
                ok((msg == 'Height saved.') == good, f'{size} height {val!r} gave {msg!r}')
            ok(await attr(pg, 'height-box', 'value') == '', f'{size} refused height cleared the box')
            # leaving the box with a bad height puts the saved one back
            await fill(pg, 'height-box', '12 ft'); await (await el(pg, 'weight-box')).click(); await pg.wait_for_timeout(500)
            ok(await attr(pg, 'height-box', 'value') == '5 ft 11.5' and await text(pg, 'height-message') == 'Height was not saved. Enter a height between 3 ft 0 and 8 ft 11.', f'{size} leave with bad height: {await attr(pg,"height-box","value")!r} {await text(pg,"height-message")!r}')
            # leaving the box with a good height saves it
            await fill(pg, 'height-box', "6'1"); await (await el(pg, 'weight-box')).click(); await pg.wait_for_timeout(500)
            ok(await attr(pg, 'height-box', 'value') == '6 ft 1' and await text(pg, 'height-message') == 'Height saved.', f'{size} leave with good height {await attr(pg,"height-box","value")!r}')
            await tap(pg, 'units-kg')
            ok(await attr(pg, 'units-kg', 'aria-checked') == 'true' and await attr(pg, 'height-box', 'value') == '185.4', f'{size} cm {await attr(pg,"height-box","value")!r}')
            for val, good in (('91', True), ('272', True), ('90', False), ('273', False), ('180.5', True)):
                await fill(pg, 'height-box', val); await tap(pg, 'save-height')
                ok((await text(pg, 'height-message') == 'Height saved.') == good, f'{size} cm {val} gave {await text(pg,"height-message")!r}')
            await tap(pg, 'units-lb'); await tap(pg, 'units-kg')
            ok(await attr(pg, 'height-box', 'value') == '180.5', f'{size} cm after switching back {await attr(pg,"height-box","value")!r}')
            ok('kg' in (await text(pg, 'latest-weigh-in') or ''), f'{size} latest weigh-in not in kg')
            await tap(pg, 'units-lb')
            ok(await text(pg, 'latest-weigh-in') == f'Latest weigh-in: 206.2 lb on ' + (await text(pg, 'latest-weigh-in') or '').split(' on ')[-1], f'{size} lb back {await text(pg,"latest-weigh-in")!r}')
            n0 = len(await pg.query_selector_all(sel('trend-point')))
            await fill(pg, 'weight-box', ''); await tap(pg, 'log-weight')
            ok((await text(pg, 'weight-message') or '').startswith('Weight was not logged'), f'{size} empty weight')
            for bad in ('0', 'abc', '-5', '200.55'):
                await fill(pg, 'weight-box', bad); await tap(pg, 'log-weight')
                ok((await text(pg, 'weight-message') or '').startswith('Weight was not logged'), f'{size} weight {bad!r} logged')
            ok(len(await pg.query_selector_all(sel('trend-point'))) == n0, f'{size} a refused weight added a point')
            # no upper limit: an unusual weight saves with a gentle warning (Ryan, 2026-12-07)
            await fill(pg, 'weight-box', '5000'); await tap(pg, 'log-weight')
            ok(await text(pg, 'weight-message') == f'Logged 5000 lb for {T}.', f'{size} 5000 lb not logged {await text(pg,"weight-message")!r}')
            ok(await text(pg, 'weight-unusual') == 'That looks unusual. Check the number.', f'{size} no unusual warning {await text(pg,"weight-unusual")!r}')
            await fill(pg, 'weight-box', '20'); await tap(pg, 'log-weight')
            ok(await text(pg, 'weight-message') == f'Logged 20 lb for {T}.' and await has(pg, 'weight-unusual'), f'{size} 20 lb')
            await fill(pg, 'weight-box', '204.5'); await tap(pg, 'log-weight')
            ok(await text(pg, 'weight-message') == f'Logged 204.5 lb for {T}.', f'{size} log weight {await text(pg,"weight-message")!r}')
            ok(not await has(pg, 'weight-unusual', wait=200), f'{size} warning shown for a usual weight')
            ok(await text(pg, 'latest-weigh-in') == f'Latest weigh-in: 204.5 lb on {T}', f'{size} latest {await text(pg,"latest-weigh-in")!r}')
            ok(len(await pg.query_selector_all(sel('trend-point'))) == min(n0 + 3, 12), f'{size} chart points not added')
            ok('muscle size' in (await text(pg, 'workout-settings-goal') or ''), f'{size} goal not shown')
            await tap(pg, 'workout-settings-link')
            ok(await on(pg, '/workout-settings'), f'{size} workout settings link went to {await path(pg)}')
            # leaving the page with a changed height saves it
            await go(pg, '/profile', free=True)
            await fill(pg, 'height-box', '5 ft 9'); await tap(pg, 'open-9a')
            await on(pg, '/progress-photos'); await pg.go_back(); await on(pg, '/profile'); await pg.wait_for_timeout(500)
            ok(await attr(pg, 'height-box', 'value') == '5 ft 9', f'{size} height not saved on leaving the page: {await attr(pg,"height-box","value")!r}')

            # 7 progress photos card on Profile
            await go(pg, '/profile', free=True)
            ok(await has(pg, 'photos-private') and 'stay private' in (await text(pg, 'photos-help') or ''), f'{size} photos help')
            RM = sel('photo-tiles') + ' [data-testid^="photo-remove-"]'
            tiles = await pg.query_selector_all(RM)
            # Add asks which pose first: Front, Side, Back (Ryan, 2026-12-07)
            await tap(pg, 'add-photo')
            ok(await has(pg, 'add-photo-pose'), f'{size} add did not ask for a pose')
            poses = await pg.evaluate("()=>[...document.querySelectorAll('[data-testid=screen-9] [data-testid^=add-photo-]')].map(e=>e.dataset.testid)")
            ok([x for x in poses if x in ('add-photo-front','add-photo-side','add-photo-back','add-photo-flexed')] == ['add-photo-front','add-photo-side','add-photo-back'], f'{size} pose choices {poses}')
            ok(len(await pg.query_selector_all(RM)) == len(tiles), f'{size} add saved before a pose was picked')
            await tap(pg, 'add-photo-cancel')
            ok(not await has(pg, 'add-photo-pose', wait=200) and len(await pg.query_selector_all(RM)) == len(tiles), f'{size} cancel pose added a photo')
            await tap(pg, 'add-photo'); await tap(pg, 'add-photo-side')
            tiles2 = await pg.query_selector_all(RM)
            ok(len(tiles2) == len(tiles) + 1 and not await has(pg, 'add-photo-pose', wait=200), f'{size} add photo {len(tiles)} then {len(tiles2)}')
            first = await pg.query_selector(sel('photo-tiles') + ' [data-testid^="photo-p-"]')
            ft = (await first.inner_text()) if first else ''
            ok(T in ft and 'Side' in ft and 'Stand-in photo' in ft, f'{size} new tile not first Side with today and stand-in label: {ft!r}')
            ok((await text(pg, 'photos-message') or '').startswith('Stand-in Side photo added'), f'{size} add message {await text(pg,"photos-message")!r}')
            # the same pose again replaces today's photo of that pose
            await tap(pg, 'add-photo'); await tap(pg, 'add-photo-side')
            ok(len(await pg.query_selector_all(RM)) == len(tiles) + 1, f'{size} same pose did not replace today\'s photo')
            await tap(pg, 'add-photo'); await tap(pg, 'add-photo-back')
            ok(len(await pg.query_selector_all(RM)) == len(tiles) + 2, f'{size} Back pose not added')
            # the X asks first (Ryan, 2026-12-07)
            rid = (await (await pg.query_selector_all(RM))[0].get_attribute('data-testid')).replace('photo-remove-', '')
            await tap(pg, f'photo-remove-{rid}')
            ok(await has(pg, 'remove-photo-confirm') and "Remove this photo? This can't be undone." in (await text(pg, 'remove-photo-confirm') or ''), f'{size} X did not ask {await text(pg,"remove-photo-confirm")!r}')
            ok(len(await pg.query_selector_all(RM)) == len(tiles) + 2, f'{size} X removed before asking')
            await tap(pg, 'remove-photo-no')
            ok(not await has(pg, 'remove-photo-confirm', wait=200) and len(await pg.query_selector_all(RM)) == len(tiles) + 2, f'{size} Cancel removed the photo')
            await tap(pg, f'photo-remove-{rid}'); await tap(pg, 'remove-photo-yes')
            ok(not await has(pg, f'photo-remove-{rid}', wait=200) and len(await pg.query_selector_all(RM)) == len(tiles) + 1, f'{size} Remove did not remove')
            ok((await text(pg, 'photos-message') or '').startswith('Removed the'), f'{size} remove message')
            rid = (await (await pg.query_selector_all(RM))[0].get_attribute('data-testid')).replace('photo-remove-', '')
            await tap(pg, f'photo-remove-{rid}'); await tap(pg, 'remove-photo-yes')
            ok(len(await pg.query_selector_all(RM)) == len(tiles), f'{size} second remove')
            await tap(pg, 'compare-last')
            ok(await has(pg, 'locked-compare') and await path(pg) == '/profile', f'{size} Free compare not locked')
            await tap(pg, 'locked-compare-go-pro')
            ok(await on(pg, '/go-pro'), f'{size} locked Go Pro went to {await path(pg)}')
            await go(pg, '/profile', '?plan=pro')
            ok(await attr(pg, 'photo-permission', 'aria-checked') == 'false', f'{size} permission starts off')
            await tap(pg, 'compare-last')
            ok(await on(pg, '/progress-photos'), f'{size} Pro compare went to {await path(pg)}')

            # 8 friends, world, contacts
            await go(pg, '/profile', free=True)
            for k in ('friend-workouts', 'friend-stats', 'friend-bodyWeight', 'friend-photos', 'friend-leaderboards', 'find-me', 'world-world', 'world-weightClass', 'world-ratio', 'world-ageGroup', 'contacts-switch'):
                ok(await attr(pg, k, 'aria-checked') == 'false', f'{size} {k} not off at start')
            for k in ('friend-stats', 'friend-photos', 'find-me', 'world-world', 'world-ageGroup'):
                await tap(pg, k); ok(await attr(pg, k, 'aria-checked') == 'true', f'{size} {k} did not turn on')
            e = await el(pg, 'world-ratio'); await e.focus(); await pg.keyboard.press(' '); await pg.wait_for_timeout(200)
            ok(await attr(pg, 'world-ratio', 'aria-checked') == 'true', f'{size} Space did not turn a switch on')
            await tap(pg, 'preview-friends')
            ok(await has(pg, 'friend-view'), f'{size} preview did not open')
            ok(await has(pg, 'friend-view-stats') and await has(pg, 'friend-view-photos') and not await has(pg, 'friend-view-workouts', wait=200), f'{size} preview does not follow switches')
            fv = await text(pg, 'friend-view') or ''
            ok('Ryan' not in fv and 'example.com' not in fv, f'{size} preview shows private details')
            before = await pg.evaluate("[...document.querySelectorAll('[data-testid=profile-scroll]')].pop().scrollTop")
            await tap(pg, 'friend-view-close')
            ok(not await has(pg, 'friend-view', wait=200), f'{size} preview close')
            ok(await attr(pg, 'friend-stats', 'aria-checked') == 'true', f'{size} close changed a switch')
            await tap(pg, 'preview-friends'); await tap(pg, 'preview-friends')
            ok(not await has(pg, 'friend-view', wait=200), f'{size} preview tap again did not close')
            await tap(pg, 'friend-stats'); ok(await attr(pg, 'friend-stats', 'aria-checked') == 'false', f'{size} switch did not turn off')
            await tap(pg, 'delete-matches')
            ok(await text(pg, 'contacts-message') == 'Contact matches deleted. Friends you accepted stay friends.', f'{size} delete matches')
            await tap(pg, 'contacts-switch')
            ok(await on(pg, '/consent'), f'{size} contacts switch went to {await path(pg)} not consent')

            # 9 settings, notices, sign-in, suggestions
            await go(pg, '/profile', free=True)
            ok(not await has(pg, 'manage-subscription', wait=200), f'{size} Free sees Manage subscription')
            ok(await attr(pg, 'leaderboard-sort-weight', 'aria-checked') == 'true', f'{size} sort not weight first')
            await tap(pg, 'leaderboard-sort-ratio')
            ok(await attr(pg, 'leaderboard-sort-ratio', 'aria-checked') == 'true', f'{size} sort ratio')
            await tap(pg, 'recently-removed')
            ok(await has(pg, 'removed-list') and await has(pg, 'removed-rw-1'), f'{size} removed list')
            ok('27 days left' in (await text(pg, 'removed-rw-1') or '') and '1 day left' in (await text(pg, 'removed-rw-3') or ''), f'{size} days left')
            # a quick double tap restores one workout only, not the row that slides under the finger
            e = await el(pg, 'restore-rw-1'); await e.scroll_into_view_if_needed(); bb = await e.bounding_box()
            await pg.mouse.click(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); await pg.wait_for_timeout(60)
            await pg.mouse.click(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); await pg.wait_for_timeout(300)
            ok(await has(pg, 'removed-rw-2') and await has(pg, 'removed-rw-3'), f'{size} a double tap on Restore restored two workouts')
            ok(not await has(pg, 'removed-rw-1', wait=200) and await text(pg, 'removed-message') == 'Push day is back in Saved workouts.', f'{size} restore')
            await pg.wait_for_timeout(800); await tap(pg, 'restore-rw-2'); await pg.wait_for_timeout(800); await tap(pg, 'restore-rw-3')
            ok(await text(pg, 'removed-empty') == 'Nothing removed in the last 30 days.', f'{size} empty removed list')
            await go(pg, '/profile', '?removed=0', free=True); await tap(pg, 'recently-removed')
            ok(await has(pg, 'removed-empty'), f'{size} removed=0 not empty')
            for k in ('notice-friendRequest', 'notice-requestAccepted', 'notice-friendRecord', 'notice-commentReplies'):
                ok(await attr(pg, k, 'aria-checked') == 'true', f'{size} {k} not on at start')
                await tap(pg, k); ok(await attr(pg, k, 'aria-checked') == 'false', f'{size} {k} did not switch off')
            ok(await has(pg, 'suggestion-s-1') and 'App team:' in (await text(pg, 'suggestion-s-1') or ''), f'{size} suggestions')
            ok('email and password and Facebook' in (await text(pg, 'sign-in-ways') or ''), f'{size} sign in ways {await text(pg,"sign-in-ways")!r}')
            await tap(pg, 'disconnect-facebook')
            ok((await text(pg, 'sign-in-message') or '').startswith('Facebook is disconnected'), f'{size} disconnect')
            ok(not await has(pg, 'disconnect-facebook', wait=200), f'{size} disconnect button still there')
            await go(pg, '/profile', '?facebookOnly=1', free=True)
            await tap(pg, 'disconnect-facebook')
            ok(await has(pg, 'facebook-form'), f'{size} Facebook only: no form')
            await tap(pg, 'fb-cancel')
            ok(not await has(pg, 'facebook-form', wait=200) and await has(pg, 'disconnect-facebook'), f'{size} cancel changed something')
            await tap(pg, 'disconnect-facebook'); await fill(pg, 'fb-password', 'short'); await tap(pg, 'fb-submit')
            ok('12 characters' in (await text(pg, 'sign-in-message') or ''), f'{size} weak password accepted')
            await fill(pg, 'fb-password', 'a good pass 123!'); await tap(pg, 'fb-submit')
            ok('We sent a link' in (await text(pg, 'sign-in-message') or '') and await has(pg, 'disconnect-facebook'), f'{size} facebook only submit')
            await tap(pg, 'profile-sign-out')
            ok(await on(pg, '/sign-in'), f'{size} sign out went to {await path(pg)}')

            # 10 Pro, free for now (what everyone sees today, GYM-278.3): the plan line, and nothing about a store
            await go(pg, '/profile', free=False)
            ok(await text(pg, 'profile-plan') == 'Pro, free for now', f'{size} free for now plan line {await text(pg, "profile-plan")!r}')
            ok(not await has(pg, 'manage-subscription', wait=200), f'{size} free for now Pro sees Manage subscription')
            ok(not await has(pg, 'pro-ending', wait=200) and not await has(pg, 'billing-note', wait=200), f'{size} free for now Pro sees an end date or billing note')
            ok(await tap(pg, 'delete-account'), f'{size} free for now: no Delete account button')
            ok(await has(pg, 'delete-account-first') and not await has(pg, 'delete-account-subscription', wait=200), f'{size} free for now Pro is told about a subscription')
            await tap(pg, 'delete-account-cancel')
            await go(pg, '/profile', free=True)
            ok(await text(pg, 'profile-plan') == 'Free plan', f'{size} Free plan line {await text(pg, "profile-plan")!r}')
            await go(pg, '/profile', '?plan=pro')
            ok(await text(pg, 'profile-plan') == 'Pro plan', f'{size} bought Pro plan line {await text(pg, "profile-plan")!r}')
            ok(await has(pg, 'manage-subscription'), f'{size} bought Pro has no Manage subscription')

            # 10 Pro settings (a Pro that was bought)
            await go(pg, '/profile', '?proEnds=9')
            ok(await has(pg, 'manage-subscription'), f'{size} Pro has no Manage subscription')
            ok((await text(pg, 'pro-ending') or '').endswith('9 days left.'), f'{size} pro ending {await text(pg,"pro-ending")!r}')
            await tap(pg, 'manage-subscription')
            ok(await has(pg, 'billing-note'), f'{size} billing note')

            # 11 test-only buttons the shell uses
            for n, pth in (('9a', '/progress-photos'), ('11', '/workout-settings'), ('12', '/developer')):
                await go(pg, '/profile', free=True); await tap(pg, f'open-{n}')
                ok(await on(pg, pth), f'{size} open-{n} went to {await path(pg)}')

            # 12 screen 9a, Free
            R = 'screen-9a'
            await go(pg, '/progress-photos', free=True)
            ok(await has(pg, 'pose', R), f'{size} 9a no pose buttons')
            ok(await attr(pg, 'pose-front', 'aria-checked', R) == 'true', f'{size} Front not first')
            ok(await has(pg, 'photos-private-tag', R), f'{size} 9a no private tag')
            ok(not await has(pg, 'last-time', R, 200) and await has(pg, 'locked-compare-9a', R), f'{size} Free sees side by side')
            ok(not await has(pg, 'post-switch', R, 200), f'{size} Free sees post switch')
            ok(await has(pg, 'today-photo-outline', R), f'{size} no outline of last photo')
            ok(not await small_targets(pg, R), f'{size} small targets on 9a: {(await small_targets(pg, R))[:6]}')
            ok(not await unnamed(pg, R), f'{size} unnamed on 9a: {(await unnamed(pg, R))[:6]}')
            await tap(pg, 'take-photo', R)
            ok(T in (await text(pg, 'today-date', R) or '') and 'Stand-in' in (await text(pg, 'today-photo', R) or ''), f'{size} take photo {await text(pg,"today-date",R)!r}')
            await tap(pg, 'pose-side', R)
            ok(await attr(pg, 'pose-side', 'aria-checked', R) == 'true' and not await has(pg, 'delete-today', R, 200), f'{size} pose switch did not change the photo')
            await tap(pg, 'pose-front', R)
            await tap(pg, 'delete-today', R)
            ok(not await has(pg, 'delete-today', R, 200) and 'No photo today' in (await attr(pg, 'today-photo', 'aria-label', R) or ''), f'{size} delete today')
            await tap(pg, 'locked-compare-9a-go-pro', R)
            ok(await on(pg, '/go-pro'), f'{size} 9a Go Pro went to {await path(pg)}')

            # 13 screen 9a, Pro: permission, compare, post, remove
            await go(pg, '/progress-photos', '?plan=pro')
            ok(await has(pg, 'last-time', R) and T not in (await text(pg, 'last-date', R) or ''), f'{size} Pro has no last time')
            ok(await has(pg, 'changed-no-today', R), f'{size} what changed before a photo')
            ok(await attr(pg, 'post-switch', 'aria-disabled', R) == 'true' or await pg.eval_on_selector(sel('post-switch', R), 'e=>e.disabled===true||e.getAttribute("aria-disabled")==="true"'), f'{size} post switch usable without photos')
            await tap(pg, 'take-photo', R)
            ok(not await has(pg, 'permission-sheet', R, 300), f'{size} saving a photo asked permission')
            await tap(pg, 'compare-photos', R)
            ok(await has(pg, 'permission-sheet', R) and await has(pg, 'permission-stand-in', R), f'{size} permission sheet')
            ok('30 days' in (await text(pg, 'permission-sheet', R) or '') and 'never for training' in (await text(pg, 'permission-sheet', R) or ''), f'{size} permission words')
            a = await el(pg, 'permission-allow', R); n = await el(pg, 'permission-not-now', R)
            ba, bn = await a.bounding_box(), await n.bounding_box()
            ok(abs(ba['width'] - bn['width']) < 2 and abs(ba['height'] - bn['height']) < 2, f'{size} permission buttons not equal')
            await tap(pg, 'permission-not-now', R)
            ok(await has(pg, 'changed-not-now', R) and await text(pg, 'photos-screen-message', R) == 'Your photo is saved. Nothing was sent.', f'{size} not now')
            await tap(pg, 'allow-later', R)
            ok(await has(pg, 'changed-result', R) and '28 days between' in (await text(pg, 'changed-days', R) or ''), f'{size} allow later {await text(pg,"changed-days",R)!r}')
            ok(await has(pg, 'changed-stand-in', R), f'{size} result not labelled stand-in')
            await tap(pg, 'post-switch', R)
            ok(await has(pg, 'posted-line', R) and await attr(pg, 'post-switch', 'aria-checked', R) == 'false', f'{size} post')
            await tap(pg, 'remove-post', R)
            ok(not await has(pg, 'posted-line', R, 200) and await text(pg, 'photos-screen-message', R) == 'Post removed', f'{size} remove post')
            await tap(pg, 'post-switch', R)
            await tap(pg, 'delete-today', R)
            ok(not await has(pg, 'posted-line', R, 200), f'{size} deleting the photo did not take the post down')
            # permission asked from the post switch, then posts after Allow
            await go(pg, '/progress-photos', '?plan=pro')
            await tap(pg, 'take-photo', R); await tap(pg, 'post-switch', R)
            ok(await has(pg, 'permission-sheet', R), f'{size} post did not ask permission first')
            await tap(pg, 'permission-allow', R)
            ok(await has(pg, 'posted-line', R) and await has(pg, 'changed-result', R), f'{size} allow from post')
            # withdraw on Profile
            await go(pg, '/progress-photos', '?plan=pro'); await tap(pg, 'take-photo', R); await tap(pg, 'compare-photos', R); await tap(pg, 'permission-allow', R)
            await tap(pg, 'back-button', 'top-bar') if await has(pg, 'back-button', 'top-bar', 300) else await pg.click('[data-testid="back-button"] >> visible=true')
            await on(pg, '/profile')
            ok(await attr(pg, 'photo-permission', 'aria-checked') == 'true', f'{size} permission not on in Profile')
            await tap(pg, 'photo-permission')
            ok(await attr(pg, 'photo-permission', 'aria-checked') == 'false', f'{size} withdraw')
            await tap(pg, 'compare-last'); await on(pg, '/progress-photos')
            ok(await has(pg, 'compare-photos', R), f'{size} after withdraw it does not ask again')
            await tap(pg, 'compare-photos', R)
            ok(await focus_in(pg, 'permission-sheet'), f'{size} focus did not move into the permission sheet: {await focused_id(pg)}')
            ok(await tab_stays(pg, 'permission-sheet'), f'{size} Tab left the permission sheet: {await focused_id(pg)}')
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
            ok(not await has(pg, 'permission-sheet', R, 300) and await has(pg, 'changed-not-now', R), f'{size} Escape is not Not now')
            ok(await text(pg, 'photos-screen-message', R) == 'Your photo is saved. Nothing was sent.', f'{size} Escape message')

            # 14 All my photos
            await go(pg, '/progress-photos', '?plan=pro')
            await tap(pg, 'take-photo', R); await tap(pg, 'see-all-photos', R)
            ok(await has(pg, 'all-photos', R), f'{size} all photos list')
            rows = await pg.evaluate("()=>[...document.querySelectorAll('[data-testid=\"screen-9a\"] [data-testid^=\"list-photo-\"]')].map(e=>e.innerText)")
            ok(len(rows) == 5 and T in rows[0], f'{size} list not newest first: {[r[:20] for r in rows]}')
            first_id = (await pg.evaluate("()=>[...document.querySelectorAll('[data-testid=\"screen-9a\"] [data-testid^=\"list-delete-\"]')].map(e=>e.dataset.testid)"))[-1]
            await tap(pg, first_id, R)
            ok(len(await pg.query_selector_all(sel('all-photos', R) + ' [data-testid^="list-photo-"]')) == 4, f'{size} delete in list')
            await tap(pg, 'delete-all', R)
            ok(await has(pg, 'delete-all-confirm', R) and 'cannot be undone' in (await text(pg, 'delete-all-confirm', R) or ''), f'{size} delete all asks')
            await tap(pg, 'delete-all-no', R)
            ok(len(await pg.query_selector_all(sel('all-photos', R) + ' [data-testid^="list-photo-"]')) == 4, f'{size} keep them deleted')
            await tap(pg, 'delete-all', R); await tap(pg, 'delete-all-yes', R)
            ok(await has(pg, 'all-photos-empty', R) and not await has(pg, 'delete-all', R, 200), f'{size} delete all')
            await tap(pg, 'all-photos-back', R)
            ok(await has(pg, 'pose', R) and await has(pg, 'changed-no-last', R), f'{size} back from list')

            # 14a Delete account (GYM-208): asks twice; with the switch off nothing is deleted and nobody is signed out
            await go(pg, '/profile', free=True)
            ok(await tap(pg, 'delete-account'), f'{size} no Delete account button')
            ok(await has(pg, 'delete-account-first') and not await has(pg, 'delete-account-second', wait=200), f'{size} Delete account first question')
            ok(not await has(pg, 'delete-account-subscription', wait=200), f'{size} Free is told about a subscription')
            await tap(pg, 'delete-account-cancel')
            ok(not await has(pg, 'delete-account-first', wait=200) and await has(pg, 'delete-account'), f'{size} Keep my account on the first question')
            await tap(pg, 'delete-account'); await tap(pg, 'delete-account-next')
            ok(await has(pg, 'delete-account-second') and not await has(pg, 'delete-account-first', wait=200), f'{size} Delete account second question')
            await tap(pg, 'delete-account-no')
            ok(not await has(pg, 'delete-account-second', wait=200) and (await text(pg, 'delete-account-message') or '') == '', f'{size} Keep my account on the second question')
            await tap(pg, 'delete-account'); await tap(pg, 'delete-account-next'); await tap(pg, 'delete-account-yes')
            ok((await text(pg, 'delete-account-message') or '').startswith('Not deleted. This build is not connected'), f'{size} stand-in delete message {await text(pg, "delete-account-message")!r}')
            ok(await path(pg) == '/profile' and await has(pg, 'card-name'), f'{size} stand-in delete signed out or left Profile')
            await go(pg, '/profile', '?plan=pro')
            await tap(pg, 'delete-account')
            ok('Cancel it first' in (await text(pg, 'delete-account-subscription') or ''), f'{size} Pro is not told to cancel the subscription')
            await tap(pg, 'delete-account-cancel')

            # 14b Security (GYM-03.9, stand-in): two-factor on with the QR code and a code, backup phone add, change and
            # remove, and Turn off refused for the owner and developers. Hidden for other accounts (first build).
            await go(pg, '/profile', free=True)
            ok(await text(pg, 'security-status') == 'Two-factor sign-in is off.', f'{size} security status {await text(pg, "security-status")!r}')
            ok('under Security' in (await text(pg, 'sign-in-ways') or ''), f'{size} sign-in card does not point to Security')
            ok(await tap(pg, 'security-turn-on'), f'{size} no Turn on two-factor')
            ok(await has(pg, 'security-setup') and await has(pg, 'security-qr') and await has(pg, 'security-stand-in'), f'{size} setup panel')
            ok(await text(pg, 'security-key') == 'LIFT ONRE CORD KEYS', f'{size} stand-in key {await text(pg, "security-key")!r}')
            await tap(pg, 'security-cancel')
            ok(await text(pg, 'security-status') == 'Two-factor sign-in is off.' and await text(pg, 'security-message') == 'Two-factor is still off.', f'{size} setup cancel')
            await tap(pg, 'security-turn-on'); await fill(pg, 'security-code', '12a3'); await tap(pg, 'security-verify')
            ok(await attr(pg, 'security-code', 'value') == '123' and (await text(pg, 'security-message') or '').startswith('Type the 6 digit code'), f'{size} short code accepted')
            await fill(pg, 'security-code', '123456'); await tap(pg, 'security-verify')
            ok(await text(pg, 'security-status') == 'Two-factor sign-in is on.' and not await has(pg, 'security-setup', wait=200), f'{size} two-factor did not turn on')
            ok(await has(pg, 'security-phone-none'), f'{size} no backup phone line')
            await tap(pg, 'security-phone-add'); await fill(pg, 'security-phone-number', '555'); await tap(pg, 'security-phone-send')
            ok((await text(pg, 'security-message') or '').startswith('Enter a phone number'), f'{size} short phone accepted')
            await fill(pg, 'security-phone-number', '+1 775 555 0123'); await tap(pg, 'security-phone-send')
            ok(await has(pg, 'security-phone-check') and 'ending in 0123' in (await text(pg, 'security-message') or ''), f'{size} phone code not sent')
            await fill(pg, 'security-phone-code', '222222'); await tap(pg, 'security-phone-confirm')
            ok('ending in 0123' in (await text(pg, 'security-phone') or ''), f'{size} backup phone not saved')
            await tap(pg, 'security-phone-change'); await fill(pg, 'security-phone-number', '775 555 0199'); await tap(pg, 'security-phone-send')
            await tap(pg, 'security-phone-cancel')
            ok('ending in 0123' in (await text(pg, 'security-phone') or ''), f'{size} Cancel on Change lost the old phone')
            await tap(pg, 'security-phone-remove')
            ok(await has(pg, 'security-phone-none') and (await text(pg, 'security-message') or '').startswith('Backup phone removed'), f'{size} remove phone')
            await tap(pg, 'security-turn-off')
            ok('must keep two-factor on' in (await text(pg, 'security-message') or '') and await text(pg, 'security-status') == 'Two-factor sign-in is on.', f'{size} developer turned two-factor off')
            ok(not await small_targets(pg, ROOT), f'{size} small targets with Security open: {(await small_targets(pg, ROOT))[:6]}')
            ok(not await unnamed(pg, ROOT), f'{size} unnamed controls with Security open: {(await unnamed(pg, ROOT))[:6]}')
            await go(pg, '/profile', '?developer=0', free=True)
            ok(not await has(pg, 'card-security', wait=300) and 'not on this page yet' in (await text(pg, 'sign-in-ways') or ''), f'{size} Security shown to an account that is not a developer')

            # 15 back buttons
            await go(pg, '/progress-photos', free=True); await pg.click('[data-testid="back-button"] >> visible=true')
            ok(await on(pg, '/profile'), f'{size} 9a back went to {await path(pg)}')
            await go(pg, '/profile', free=True); await pg.click('[data-testid="back-button"] >> visible=true')
            ok(await on(pg, '/'), f'{size} 9 back went to {await path(pg)}')
        # no sideways scroll, long name
        for rw in (320, 360, 480, 600, 768, 1024, 1280, 1440):
            for pth, q in (('/profile', '?name=AVeryLongProfileNameThatGoesOnAndOnForever%231234&plan=pro'), ('/progress-photos', '?plan=pro'), ('/progress-photos', '')):
                await pg.set_viewport_size({'width': rw, 'height': 800}); await go(pg, pth, q, free=True)
                ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{size} at {rw} sideways scroll on {pth}{q}')
                wide = await pg.evaluate("""(r)=>{const root=[...document.querySelectorAll('[data-testid="'+r+'"]')].pop();if(!root)return 'no root';const R=root.getBoundingClientRect();return [...root.querySelectorAll('*')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&b.right>R.right+1}).length}""", 'screen-9' if pth == '/profile' else 'screen-9a')
                ok(wide == 0, f'{size} at {rw} {wide} parts stick out on {pth}{q}')
        await pg.set_viewport_size({'width': w, 'height': h})
        ok(not errs, f'{size} errors: {errs[:3]}')
        await b.close()
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))

asyncio.run(run(sys.argv[1], int(sys.argv[2])))
