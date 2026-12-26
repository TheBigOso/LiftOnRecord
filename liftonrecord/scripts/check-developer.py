"""Checks screen 12, the Developer panel (GYM-77, GYM-43, GYM-184, GYM-185), in a real browser.

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8111
Then run, once per size, with how many times to repeat:
    GYM_BASE=http://localhost:8111 python3 scripts/check-developer.py phone 1
Prints the number of checks and every failure.
"""
import os
import asyncio, sys, json
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8111')
SIZES = {'phone': (390, 844), 'narrow': (320, 640), 'tablet': (1024, 768), 'desktop': (1440, 900)}
ROOT = '[data-testid="screen-12"]'
fails = []; checks = 0

def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)

def sel(tid): return f'{ROOT} [data-testid="{tid}"]'

async def el(pg, tid, wait=2500):
    waited = 0
    while True:
        e = await pg.query_selector(sel(tid))
        if e and await e.is_visible(): return e
        if waited >= wait: return None
        await pg.wait_for_timeout(120); waited += 120

async def shown(pg, tid, wait=2500): return (await el(pg, tid, wait)) is not None
async def gone(pg, tid): return (await el(pg, tid, 0)) is None

async def tap(pg, tid):
    e = await el(pg, tid)
    if not e: return False
    await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(250); return True

async def text(pg, tid):
    e = await el(pg, tid)
    return (await e.inner_text()).strip() if e else None

async def attr(pg, tid, a):
    e = await pg.query_selector(sel(tid))
    return await e.get_attribute(a) if e else None

async def value(pg, tid):
    e = await pg.query_selector(sel(tid))
    return await e.input_value() if e else None

async def fill(pg, tid, v):
    e = await el(pg, tid)
    if not e: return False
    await e.scroll_into_view_if_needed(); await e.fill(v); await pg.wait_for_timeout(150); return True

async def tickets(pg):
    return await pg.evaluate("""(r)=>[...document.querySelectorAll(r+' [data-testid^="dev-ticket-"]')].map(e=>e.dataset.testid.slice(11))""", ROOT)

async def people(pg):
    return await pg.evaluate("""(r)=>[...document.querySelectorAll(r+' [data-testid^="dev-person-"]')].map(e=>e.dataset.testid.slice(11))""", ROOT)

async def top_screens(pg):
    return await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid^="screen-"]')].filter(e=>{const r=e.getBoundingClientRect();if(r.width<=0||r.height<=0)return false;const x=Math.min(innerWidth-2,Math.max(1,r.left+r.width/2)),y=Math.min(innerHeight-2,Math.max(1,r.top+Math.min(r.height,innerHeight)/2));const t=document.elementFromPoint(x,y);return t&&e.contains(t)}).map(e=>e.dataset.testid.slice(7))""")

async def shows(pg, n, wait=3000):
    waited = 0
    while True:
        if n in await top_screens(pg): return True
        if waited >= wait: return False
        await pg.wait_for_timeout(150); waited += 150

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

async def no_side_scroll(pg): return await pg.evaluate('document.documentElement.scrollWidth<=innerWidth')

async def small_targets(pg):
    return await pg.evaluate("""(r)=>[...document.querySelectorAll(r+' [role=button],'+r+' [role=switch],'+r+' [role=radio],'+r+' input,'+r+' textarea')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&(b.width<43.5||b.height<43.5)}).map(e=>e.dataset.testid||e.getAttribute('aria-label'))""", ROOT)

async def unnamed(pg):
    return await pg.evaluate("""(r)=>[...document.querySelectorAll(r+' [role=button],'+r+' [role=switch],'+r+' [role=radio],'+r+' input,'+r+' textarea')].filter(e=>!(e.getAttribute('aria-label')||'').trim()).map(e=>e.dataset.testid||e.tagName)""", ROOT)

async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
        for rep in range(reps):
            # 1 access: developers see it, everyone else lands on Home, also by address
            await go(pg, '/developer')
            ok(await shows(pg, '12'), f'{size} screen 12 not shown: {await top_screens(pg)}')
            for tid in ('dev-intro', 'dev-talk', 'dev-add', 'dev-recent', 'dev-people', 'dev-switches'):
                ok(await shown(pg, tid), f'{size} no {tid}')
            ok('developer status' in (await text(pg, 'dev-intro') or ''), f'{size} intro line {await text(pg, "dev-intro")}')
            ok(await no_side_scroll(pg), f'{size} sideways scroll on the panel')
            st = await small_targets(pg); ok(not st, f'{size} touch targets under 44 px: {st}')
            un = await unnamed(pg); ok(not un, f'{size} controls with no accessible name: {un}')
            await go(pg, '/developer', '?developer=0')
            ok(await shows(pg, '3') and not await shows(pg, '12', 0), f'{size} a non developer reached the panel: {await top_screens(pg)}')
            ok(await pg.evaluate('location.pathname') == '/', f'{size} non developer address not sent Home')

            # 2 back button goes Home; the menu line opens the panel
            await go(pg, '/developer')
            back = await pg.query_selector('[data-testid="back-button"] >> visible=true')
            ok(back is not None and (await back.get_attribute('aria-label')) == 'Back to Home', f'{size} back button label')
            if back: await back.click(); await pg.wait_for_timeout(400)
            ok(await shows(pg, '3'), f'{size} back from 12 shows {await top_screens(pg)}')
            await go(pg, '/stats')
            if size != 'desktop':
                await pg.click('[data-testid="menu-button"] >> visible=true'); await pg.wait_for_timeout(300)
            await pg.click('[data-testid="line-developer"] >> visible=true'); await pg.wait_for_timeout(500)
            ok(await shows(pg, '12'), f'{size} menu line did not open the panel: {await top_screens(pg)}')
            # attach switch names the screen the developer came from
            attach_txt = await text(pg, 'dev-attach') or ''
            # The shell keeps the last screen (session.lastScreen), so every size names Stats, the side menu too.
            want_from = '6 Stats'
            ok(want_from in attach_txt, f'{size} came-from screen not {want_from}: {attach_txt}')

            # 3 Talk to Claude: empty sends nothing, Enter and Send both send, draft shows
            await go(pg, '/developer')
            ok(await shown(pg, 'dev-chat-empty'), f'{size} no empty chat line')
            await tap(pg, 'dev-chat-send')
            ok(await gone(pg, 'dev-chat-1'), f'{size} empty box sent a message')
            await fill(pg, 'dev-chat-input', '    '); await tap(pg, 'dev-chat-send')
            ok(await gone(pg, 'dev-chat-1'), f'{size} only spaces sent a message')
            await fill(pg, 'dev-chat-input', 'The leaderboard should open on the last 90 days. Please check it.')
            await pg.press(sel('dev-chat-input'), 'Enter'); await pg.wait_for_timeout(300)
            ok(await shown(pg, 'dev-chat-1'), f'{size} Enter did not send')
            ok(await value(pg, 'dev-chat-input') == '', f'{size} box not cleared after send')
            ok(await text(pg, 'dev-chat-1-title') == 'The leaderboard should open on the last 90 days', f'{size} draft title {await text(pg, "dev-chat-1-title")}')
            ok('Layer' in (await text(pg, 'dev-chat-1-layer') or ''), f'{size} draft has no layer')
            ok(await shown(pg, 'dev-chat-1-approve') and await shown(pg, 'dev-chat-1-edit'), f'{size} draft has no Approve or Edit first')
            before = await tickets(pg)
            ok(before[0] == 'GYM-207', f'{size} recent tickets start {before[:2]}')
            ok(len(before) == 3, f'{size} a ticket was created before Approve: {before}')

            # 4 Approve creates once, at the top, and the buttons become a line
            await tap(pg, 'dev-chat-1-approve')
            ok(await text(pg, 'dev-chat-1-result') == 'Created GYM-208.', f'{size} approve line {await text(pg, "dev-chat-1-result")}')
            ok(await gone(pg, 'dev-chat-1-approve') and await gone(pg, 'dev-chat-1-edit'), f'{size} Approve still there after approving')
            after = await tickets(pg)
            ok(after[0] == 'GYM-208' and len(after) == 4, f'{size} approved ticket not at the top: {after}')
            row = await attr(pg, 'dev-ticket-GYM-208', 'aria-label') or ''
            ok('The leaderboard should open' in row and 'Open' in row, f'{size} new ticket row {row}')
            ok('42 tickets sent' in (await text(pg, 'dev-person-TheBigOso#7777') or ''), f'{size} owner tickets sent not counted')

            # 5 Send with the button, then Edit first fills the form and creates nothing
            await fill(pg, 'dev-title', 'Something I typed'); await fill(pg, 'dev-description', 'old text')
            await fill(pg, 'dev-chat-input', 'Search should understand quads as legs. It has "quotes" & signs')
            await tap(pg, 'dev-chat-send')
            ok(await shown(pg, 'dev-chat-2'), f'{size} Send button did not send')
            await tap(pg, 'dev-chat-2-edit'); await pg.wait_for_timeout(300)
            ok(await value(pg, 'dev-title') == 'Search should understand quads as legs', f'{size} Edit first title {await value(pg, "dev-title")}')
            ok(await value(pg, 'dev-description') == 'Search should understand quads as legs. It has "quotes" & signs', f'{size} Edit first description {await value(pg, "dev-description")!r}')
            ok(await text(pg, 'dev-chat-2-result') == 'Moved to Add a ticket. Change it there and press Create ticket.', f'{size} edit first line {await text(pg, "dev-chat-2-result")}')
            ok(await gone(pg, 'dev-chat-2-approve'), f'{size} Approve still there after Edit first')
            ok(len(await tickets(pg)) == 4, f'{size} Edit first created a ticket')
            focused = await pg.evaluate("document.activeElement&&document.activeElement.dataset.testid")
            ok(focused == 'dev-title', f'{size} cursor not in Title after Edit first: {focused}')

            # 6 Add a ticket: kinds, switch, empty title, create and clear, edited text is what is created
            # Edit first copied the draft's kind (Ryan, 2026-12-07): "Search should understand quads as legs" is a Change.
            ok(await attr(pg, 'dev-kind-change', 'aria-checked') == 'true', f'{size} Edit first did not copy the kind')
            for k in ('change', 'new-idea', 'bug', 'change'):
                await tap(pg, f'dev-kind-{k}')
                ok(await attr(pg, f'dev-kind-{k}', 'aria-checked') == 'true', f'{size} kind {k} not chosen')
                others = [o for o in ('bug', 'change', 'new-idea') if o != k]
                ok(all([await attr(pg, f'dev-kind-{o}', 'aria-checked') == 'false' for o in others]), f'{size} more than one kind chosen')
            await pg.focus(sel('dev-kind-new-idea')); await pg.keyboard.press(' '); await pg.wait_for_timeout(150)
            ok(await attr(pg, 'dev-kind-new-idea', 'aria-checked') == 'true', f'{size} Space did not choose a kind')
            await fill(pg, 'dev-title', 'Search understands quads (edited)')
            await fill(pg, 'dev-description', 'First line\nSecond line')
            ok(await value(pg, 'dev-description') == 'First line\nSecond line', f'{size} What should happen? lost a line break')
            ok(await attr(pg, 'dev-attach', 'aria-checked') == 'true', f'{size} attach switch not on at start')
            await tap(pg, 'dev-create')
            msg = await text(pg, 'dev-form-message') or ''
            ok(msg.startswith('Created GYM-209.') and 'screenshot of 12 Developer panel' in msg, f'{size} create confirmation {msg}')
            ok(await tickets(pg) == ['GYM-209', 'GYM-208', 'GYM-207', 'GYM-206', 'GYM-205'], f'{size} created ticket order {await tickets(pg)}')
            ok('(edited)' in (await attr(pg, 'dev-ticket-GYM-209', 'aria-label') or ''), f'{size} edited title not what was created')
            ok(await value(pg, 'dev-title') == '' and await value(pg, 'dev-description') == '', f'{size} form not cleared')
            ok(await attr(pg, 'dev-kind-bug', 'aria-checked') == 'true', f'{size} kind not reset after create')
            # empty title is refused
            await fill(pg, 'dev-description', 'no title here'); await fill(pg, 'dev-title', '   ')
            await tap(pg, 'dev-create')
            ok(await text(pg, 'dev-form-message') == 'Give the ticket a title first.', f'{size} empty title message {await text(pg, "dev-form-message")}')
            ok(len(await tickets(pg)) == 5, f'{size} empty title created a ticket')
            ok(await value(pg, 'dev-description') == 'no title here', f'{size} refused form lost its text')
            # switch off: no screen sent
            await tap(pg, 'dev-attach')
            ok(await attr(pg, 'dev-attach', 'aria-checked') == 'false', f'{size} attach switch did not turn off')
            await pg.focus(sel('dev-attach')); await pg.keyboard.press(' '); await pg.wait_for_timeout(150)
            ok(await attr(pg, 'dev-attach', 'aria-checked') == 'true', f'{size} Space did not turn the switch')
            await tap(pg, 'dev-attach')
            await fill(pg, 'dev-title', 'No screen ticket'); await tap(pg, 'dev-create')
            ok(await text(pg, 'dev-form-message') == 'Created GYM-210. No screen attached.', f'{size} switch off message {await text(pg, "dev-form-message")}')
            ok(await attr(pg, 'dev-attach', 'aria-checked') == 'true', f'{size} switch not back on after clear')

            # 7 leaving and coming back keeps the chat, the form and the tickets
            await fill(pg, 'dev-title', 'Kept title')
            await pg.click('[data-testid="main-home"] >> visible=true'); await pg.wait_for_timeout(400)
            if size != 'desktop':
                await pg.click('[data-testid="menu-button"] >> visible=true'); await pg.wait_for_timeout(300)
            await pg.click('[data-testid="line-developer"] >> visible=true'); await pg.wait_for_timeout(500)
            ok(await value(pg, 'dev-title') == 'Kept title', f'{size} form lost after leaving')
            ok((await tickets(pg))[0] == 'GYM-210', f'{size} tickets lost after leaving')
            ok(await shown(pg, 'dev-chat-2'), f'{size} chat lost after leaving')
            want_from = '3 Home'
            ok(want_from in (await text(pg, 'dev-attach') or ''), f'{size} came-from not {want_from}: {await text(pg, "dev-attach")}')

            # 8 Who has developer status: owner view
            await go(pg, '/developer')
            ok(await people(pg) == ['TheBigOso#7777', 'Jordan#3141', 'Alex#5150'], f'{size} developer list {await people(pg)}')
            ok(await gone(pg, 'dev-remove-TheBigOso#7777'), f'{size} owner row has Remove')
            ok(await attr(pg, 'dev-give', 'aria-expanded') == 'false', f'{size} give starts open')
            ok(await gone(pg, 'dev-friends'), f'{size} friend list shows before Give')
            await tap(pg, 'dev-give')
            ok(await attr(pg, 'dev-give', 'aria-expanded') == 'true' and await shown(pg, 'dev-friends'), f'{size} Give did not open the list')
            await tap(pg, 'dev-give')
            ok(await gone(pg, 'dev-friends'), f'{size} Give did not close the list')
            ok(await people(pg) == ['TheBigOso#7777', 'Jordan#3141', 'Alex#5150'], f'{size} Give alone gave status')
            await tap(pg, 'dev-give')
            await tap(pg, 'dev-friend-Sam#0088')
            ok(await people(pg) == ['TheBigOso#7777', 'Jordan#3141', 'Alex#5150', 'Sam#0088'], f'{size} friend not given status {await people(pg)}')
            ok(await gone(pg, 'dev-friend-Sam#0088'), f'{size} given friend still in friend list')
            await tap(pg, 'dev-remove-Jordan#3141')
            ok('Jordan#3141' not in await people(pg), f'{size} Remove did not remove')
            ok(await shown(pg, 'dev-friend-Jordan#3141'), f'{size} removed person not back in friend list')
            for name in ('Priya#2210', 'Marco#0519', 'Jordan#3141'):
                await tap(pg, f'dev-friend-{name}')
            ok(await shown(pg, 'dev-friends-empty'), f'{size} no "nobody left" line')

            # 9 another developer sees names only
            await go(pg, '/developer', '?owner=0')
            ok(len(await people(pg)) == 3, f'{size} non owner list {await people(pg)}')
            n_remove = await pg.evaluate("""(r)=>document.querySelectorAll(r+' [data-testid^="dev-remove-"]').length""", ROOT)
            ok(n_remove == 0 and await gone(pg, 'dev-give'), f'{size} non owner sees Remove or Give')
            await tap(pg, 'dev-switch-owner')
            ok(await shown(pg, 'dev-give'), f'{size} owner switch did not show Give')
            await tap(pg, 'dev-switch-owner')
            ok(await gone(pg, 'dev-give'), f'{size} owner switch off still shows Give')

            # 10 stand-in switches change the session the frame reads
            # Everyone is Pro for now (GYM-289): the Pro switch became "Test: show the Free plan", off by default.
            await go(pg, '/developer')
            ok('Test: show the Free plan' in (await text(pg, 'dev-switch-free-plan') or ''), f'{size} test switch label {await text(pg, "dev-switch-free-plan")!r}')
            ok(await attr(pg, 'dev-switch-free-plan', 'aria-checked') == 'false', f'{size} test switch starts on (everyone should be Pro)')
            await pg.click('[data-testid="main-home"] >> visible=true'); await pg.wait_for_timeout(500)
            ok(not await pg.is_visible('[data-testid="banner-ad"]'), f'{size} everyone-Pro default still shows the banner ad')
            await go(pg, '/developer')
            await tap(pg, 'dev-switch-free-plan')
            ok(await attr(pg, 'dev-switch-free-plan', 'aria-checked') == 'true', f'{size} test Free switch')
            await pg.click('[data-testid="main-home"] >> visible=true'); await pg.wait_for_timeout(500)
            ok(await pg.is_visible('[data-testid="banner-ad"]'), f'{size} test Free switch on does not show the banner ad')
            await go(pg, '/developer')
            ok(await attr(pg, 'dev-switch-free-plan', 'aria-checked') == 'false', f'{size} test Free switch did not reset on reload')
            await go(pg, '/developer')
            await tap(pg, 'dev-switch-workout')
            ok(await attr(pg, 'dev-switch-workout', 'aria-checked') == 'true', f'{size} workout switch')
            await pg.click('[data-testid="main-workout"] >> visible=true'); await pg.wait_for_timeout(500)
            ok(await shows(pg, '5'), f'{size} Workout button with a workout in progress shows {await top_screens(pg)}')
            await go(pg, '/developer')
            for s in ('no-ads', 'unfinished'):
                await tap(pg, f'dev-switch-{s}')
                ok(await attr(pg, f'dev-switch-{s}', 'aria-checked') == 'true', f'{size} {s} switch on')
                await tap(pg, f'dev-switch-{s}')
                ok(await attr(pg, f'dev-switch-{s}', 'aria-checked') == 'false', f'{size} {s} switch off')
            await tap(pg, 'dev-switch-unfinished')
            await pg.click('[data-testid="main-home"] >> visible=true'); await pg.wait_for_timeout(500)
            ok(await pg.is_visible('[data-testid="unfinished-card"]'), f'{size} unfinished switch did not reach Home')

            # 11 long text: no sideways scroll, nothing cut off
            await go(pg, '/developer')
            await fill(pg, 'dev-chat-input', 'Averyveryveryverylongwordwithoutanyspacesthatgoesonandonandonforeverandever ' * 3)
            await tap(pg, 'dev-chat-send')
            ok(await no_side_scroll(pg), f'{size} sideways scroll after a long message')
        ok(not errs, f'{size} console errors {errs[:3]}')
        await b.close()

async def main():
    size = sys.argv[1]; reps = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    await run(size, reps)
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))

asyncio.run(main())
