"""Checks screens 2 Free plan ad and 2a Go Pro (GYM-74, GYM-75, GYM-82, GYM-94, GYM-111, GYM-112,
GYM-113, GYM-114, GYM-116, GYM-117) in a real browser: every control, the countdown, the rules that skip
the ad, the plan choice, the stand-in purchase, restore, the Pro view and the layout.

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8082
Then run, once per size, with how many times to repeat:
    python3 scripts/check-plan.py phone 1
Prints the number of checks and every failure.
"""
import os
import asyncio, sys, json, re
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8082')
SIZES = {'phone': (390, 844), 'narrow': (320, 700), 'tablet': (1024, 768), 'desktop': (1440, 900)}
FRAME = {'phone': 'bottom-bar', 'narrow': 'bottom-bar', 'tablet': 'rail', 'desktop': 'side-menu'}
fails = []; checks = 0
# Everyone is Pro for now (GYM-289), so these screens are the hidden Free plan: a test reaches them with ?plan=free (#936).
FREE = '?plan=free'

def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)

def S(root, tid): return f'[data-testid="{root}"] [data-testid="{tid}"]'

async def vis(pg, sel, wait=0):
    waited = 0
    while True:
        for e in await pg.query_selector_all(sel):
            if await e.is_visible(): return True
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120

async def anyvis(pg, tid):
    return await pg.evaluate("""(t)=>[...document.querySelectorAll('[data-testid="'+t+'"]')].some(e=>{const r=e.getBoundingClientRect();if(r.width<=0||r.height<=0)return false;let n=e;while(n){const s=getComputedStyle(n);if(s.display==='none'||s.visibility==='hidden')return false;n=n.parentElement}return r.right>0&&r.left<innerWidth})""", tid)

async def click(pg, sel):
    if not await vis(pg, sel, 3000): return False
    for e in reversed(await pg.query_selector_all(sel)):
        if await e.is_visible():
            await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(300); return True
    return False

async def text(pg, sel):
    for e in reversed(await pg.query_selector_all(sel)):
        if await e.is_visible(): return (await e.inner_text()).strip()
    return None

async def attr(pg, sel, a):
    el = await pg.query_selector(sel)
    return await el.get_attribute(a) if el else None

async def active(pg): return await pg.evaluate("document.activeElement && document.activeElement.getAttribute('data-testid')")

async def path(pg): return await pg.evaluate('location.pathname')
async def on(pg, p, wait=3000):
    waited = 0
    while await path(pg) != p:
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120
    return True

async def go(pg, p, q='', free=False):
    # Everyone is Pro for now (GYM-278, GYM-289), so a page opens as a live account reads today.
    # A check written for the Free plan asks for it: free=True, or ?plan=free in the address (#936).
    if free and 'plan=' not in p + q and 'proEnds=' not in p + q: q += ('&' if '?' in p + q else '?') + 'plan=free'
    await pg.goto(BASE + p + q, wait_until='networkidle'); await pg.wait_for_timeout(700)

async def home_shown(pg):
    return await on(pg, '/') and await vis(pg, '[data-testid="screen-3"]', 3000)

async def layout(pg, root, size, what):
    ok(await pg.evaluate("document.documentElement.scrollWidth<=innerWidth"), f'{size} {what}: sideways scroll')
    cut = await pg.evaluate("""(r)=>[...document.querySelectorAll('[data-testid="'+r+'"] div, [data-testid="'+r+'"] span')].filter(e=>e.children.length===0&&e.textContent.trim()&&e.clientWidth>0&&e.scrollWidth>e.clientWidth+1).map(e=>e.textContent.trim())""", root)
    ok(not cut, f'{size} {what}: text cut off {cut[:3]}')
    small = await pg.evaluate("""(r)=>[...document.querySelectorAll('[data-testid="'+r+'"] [role="button"], [data-testid="'+r+'"] [role="radio"]')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&(b.height<43.5||b.width<43.5)}).map(e=>e.getAttribute('aria-label'))""", root)
    ok(not small, f'{size} {what}: touch targets under 44 px {small}')
    unnamed = await pg.evaluate("""(r)=>[...document.querySelectorAll('[data-testid="'+r+'"] [role="button"], [data-testid="'+r+'"] [role="radio"]')].filter(e=>!(e.getAttribute('aria-label')||'').trim()).length""", root)
    ok(unnamed == 0, f'{size} {what}: {unnamed} controls without a name')
    for bad in ('§', '—', '–'):
        ok(bad not in await pg.inner_text(f'[data-testid="{root}"]'), f'{size} {what}: forbidden character {bad!r}')

async def run(size, reps):
    w, h = SIZES[size]
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
        A = 'screen-2'; G = 'screen-2a'
        for rep in range(reps):
            # ---------- The default is everyone Pro (GYM-289.1): /ad and /go-pro open Home ----------
            for pth in ('/ad', '/go-pro'):
                await go(pg, pth)
                ok(await home_shown(pg), f'{size} default {pth} went to {await path(pg)}, not Home')
                ok(not await anyvis(pg, A) and not await anyvis(pg, G), f'{size} default {pth} drew the ad or Go Pro screen')
            # the test Free plan still opens them
            await go(pg, '/ad', FREE); ok(await vis(pg, f'[data-testid="{A}"]', 3000), f'{size} ?plan=free /ad not shown')
            await go(pg, '/go-pro', FREE); ok(await vis(pg, f'[data-testid="{G}"]', 3000), f'{size} ?plan=free /go-pro not shown')

            # ---------- Screen 2, Free plan ad ----------
            await go(pg, '/ad', FREE)
            ok(await vis(pg, f'[data-testid="{A}"]', 3000), f'{size} ad screen not shown')
            ok(not await anyvis(pg, FRAME[size]), f'{size} ad shows the frame')
            for t in ('ad-tag', 'ad-opens-in', 'ad-box', 'ad-progress', 'ad-count', 'ad-go-pro', 'ad-why', 'ad-continue', 'ad-skip-note'):
                ok(await vis(pg, S(A, t)), f'{size} ad: {t} not visible')
            ok(await text(pg, S(A, 'ad-tag')) == 'Ad', f'{size} ad tag reads {await text(pg, S(A, "ad-tag"))!r}')
            ok('This would be an ad' in (await text(pg, S(A, 'ad-box')) or ''), f'{size} ad box text')
            ok(await text(pg, S(A, 'ad-continue')) == 'Skip (test only)', f'{size} skip label {await text(pg, S(A, "ad-continue"))!r}')
            ok('removed before the app goes live' in (await text(pg, S(A, 'ad-skip-note')) or ''), f'{size} skip note')
            ok('once a day' in (await text(pg, S(A, 'ad-why')) or '') and 'Go Pro removes it' in (await text(pg, S(A, 'ad-why')) or ''), f'{size} why text')
            ok(await text(pg, S(A, 'ad-go-pro')) == 'Go Pro, no ads', f'{size} go pro label')
            line0 = await text(pg, S(A, 'ad-opens-in')); n0 = int(await text(pg, S(A, 'ad-count-number')))
            ok(re.fullmatch(r'Home opens in 0:(1[0-2]|0\d)', line0 or '') is not None, f'{size} opens-in line {line0!r}')
            ok(n0 in (11, 12), f'{size} countdown starts at {n0}')
            v0 = int(await attr(pg, S(A, 'ad-progress'), 'aria-valuenow'))
            await layout(pg, A, size, 'ad')
            await pg.screenshot(path=f'/tmp/plan-{size}-ad.png')
            await pg.wait_for_timeout(2200)
            n1 = int(await text(pg, S(A, 'ad-count-number'))); line1 = await text(pg, S(A, 'ad-opens-in'))
            v1 = int(await attr(pg, S(A, 'ad-progress'), 'aria-valuenow'))
            ok(n0 - n1 in (2, 3), f'{size} countdown went {n0} to {n1} in 2.2 s')
            ok(line1 == f'Home opens in 0:{n1:02d}', f'{size} line {line1!r} out of step with {n1}')
            ok(v1 - v0 == n0 - n1 and v1 == 12 - n1, f'{size} progress {v0}->{v1} out of step')
            # Home opens by itself at 0
            ok(await on(pg, '/', 12500), f'{size} countdown did not open Home, at {await path(pg)}')
            ok(await home_shown(pg), f'{size} Home not shown after the countdown')
            # once a day: sign out and in again the same day goes straight to Home
            await click(pg, '[data-testid="menu-button"]' if size not in ('desktop',) else '[data-testid="line-sign-out"]')
            if size != 'desktop': await click(pg, '[data-testid="line-sign-out"]')
            ok(await on(pg, '/sign-in'), f'{size} sign out went to {await path(pg)}')
            await pg.fill('[data-testid="email"]', 'me@example.com'); await pg.fill('[data-testid="password"]', 'whatever')
            await click(pg, '[data-testid="sign-in"]')
            ok(await home_shown(pg), f'{size} second sign in the same day went to {await path(pg)}, not Home')

            # Skip (test only) opens Home
            await go(pg, '/ad', FREE); ok(await click(pg, S(A, 'ad-continue')), f'{size} no skip')
            ok(await home_shown(pg), f'{size} skip went to {await path(pg)}')

            # Go Pro, no ads: stops the countdown, opens Go Pro; leaving opens Home, the ad does not return
            for leave in ('stay-on-free', 'back-button', 'browser-back'):
                await go(pg, '/ad', FREE); await pg.wait_for_timeout(1000)
                ok(await click(pg, S(A, 'ad-go-pro')), f'{size} no Go Pro on the ad')
                ok(await on(pg, '/go-pro') and await vis(pg, f'[data-testid="{G}"]', 3000), f'{size} ad Go Pro went to {await path(pg)}')
                ok(not await anyvis(pg, A), f'{size} ad still showing behind Go Pro')
                await pg.wait_for_timeout(1200)
                ok(await path(pg) == '/go-pro', f'{size} countdown ran on behind Go Pro, now at {await path(pg)}')
                if leave == 'stay-on-free': ok(await click(pg, S(G, 'stay-on-free')), f'{size} no Stay on Free')
                elif leave == 'back-button': ok(await click(pg, '[data-testid="back-button"]'), f'{size} no back button on 2a')
                else: await pg.go_back(); await pg.wait_for_timeout(800)
                if leave != 'browser-back':
                    ok(await home_shown(pg), f'{size} {leave} from ad Go Pro went to {await path(pg)}')
                # never lands on a running countdown
                await pg.wait_for_timeout(500)
                ok(not await anyvis(pg, A), f'{size} {leave}: back on the running ad')
                if leave == 'browser-back': ok(await path(pg) != '/ad', f'{size} browser back sits on /ad')

            # rules that skip the ad, with no wait and no message
            for q, why in (('?plan=pro', 'Pro'), ('?noAds=1', 'first day'), ('?workout=1', 'workout in progress'), ('?adFails=1', 'ad cannot load'), ('?adShown=1', 'already shown today')):
                await go(pg, '/ad', q if q == '?plan=pro' else q + '&plan=free')
                ok(await home_shown(pg), f'{size} ad not skipped for {why}: {await path(pg)}')
                ok(not await anyvis(pg, A), f'{size} ad screen drawn for {why}')

            # ---------- Screen 2a, Go Pro (Free) ----------
            await go(pg, '/go-pro', FREE)
            ok(await vis(pg, f'[data-testid="{G}"]', 3000), f'{size} Go Pro not shown')
            ok(await anyvis(pg, FRAME[size]), f'{size} Go Pro has no frame')
            ok(await vis(pg, '[data-testid="back-button"]'), f'{size} Go Pro has no back button')
            for t in ('free-card', 'free-price', 'free-list', 'stay-on-free', 'pro-card', 'pro-price', 'pro-list', 'plan-monthly', 'plan-yearly', 'go-pro-buy', 'go-pro-stand-in', 'restore-purchases', 'cancel-anytime', 'locked-sample', 'locked-sample-go-pro', 'go-pro-test-fail'):
                ok(await pg.query_selector(S(G, t)) is not None, f'{size} Go Pro: {t} missing')
            for t in ('pro-view', 'pro-view-switch'):
                ok(await pg.query_selector(S(G, t)) is None, f'{size} Free sees {t}')
            free = await text(pg, S(G, 'free-card')); pro = await text(pg, S(G, 'pro-card'))
            ok('$0, with ads' in free and 'Banner ads and one short video a day' in free and '3D animations' in free, f'{size} Free card text')
            for f in ('Stats', 'Leaderboards', 'Progress photo comparison', 'profile picture', 'username number', 'AI coach', 'No ads'):
                ok(f in pro, f'{size} Pro card misses {f!r}')
            mon = await text(pg, S(G, 'plan-monthly')); yr = await text(pg, S(G, 'plan-yearly'))
            ok('$10 a month' in mon and 'Billed every month' in mon, f'{size} monthly tile {mon!r}')
            ok('$100 a year' in yr and 'Billed once a year' in yr and '2 months free' in yr, f'{size} yearly tile {yr!r}')
            ok(await text(pg, S(G, 'cancel-anytime')) == 'Cancel anytime. Paid through the App Store, Google Play or the web.', f'{size} cancel text')
            stand = await text(pg, S(G, 'go-pro-stand-in')) or ''
            ok('Stand-in' in stand and 'No card details' in stand and 'nothing is charged' in stand, f'{size} stand-in label {stand!r}')
            ok(await pg.query_selector(f'[data-testid="{G}"] input') is None, f'{size} Go Pro has an input box (card details?)')
            # opens with Monthly chosen, exactly one chosen
            ok(await attr(pg, S(G, 'plan-monthly'), 'aria-checked') == 'true' and await attr(pg, S(G, 'plan-yearly'), 'aria-checked') == 'false', f'{size} Go Pro did not open on Monthly')
            await click(pg, S(G, 'plan-yearly'))
            ok(await attr(pg, S(G, 'plan-yearly'), 'aria-checked') == 'true' and await attr(pg, S(G, 'plan-monthly'), 'aria-checked') == 'false', f'{size} Yearly not chosen alone')
            await click(pg, S(G, 'plan-monthly'))
            ok(await attr(pg, S(G, 'plan-monthly'), 'aria-checked') == 'true' and await attr(pg, S(G, 'plan-yearly'), 'aria-checked') == 'false', f'{size} Monthly not chosen alone')
            # keyboard, following real focus: only the chosen tile is a Tab stop, arrows move focus and choice together
            ok(await attr(pg, S(G, 'plan-monthly'), 'tabindex') == '0' and await attr(pg, S(G, 'plan-yearly'), 'tabindex') == '-1', f'{size} roving tab stop wrong on open')
            await pg.focus(S(G, 'stay-on-free'))
            await pg.keyboard.press('Tab'); ok(await active(pg) == 'plan-monthly', f'{size} Tab into the group landed on {await active(pg)}')
            await pg.keyboard.press('Tab'); ok(await active(pg) == 'go-pro-buy', f'{size} Tab out of the group landed on {await active(pg)} (Yearly must not be a stop)')
            await pg.keyboard.press('Shift+Tab'); ok(await active(pg) == 'plan-monthly', f'{size} Shift+Tab back landed on {await active(pg)}')
            for key, want in (('ArrowRight', 'yearly'), ('ArrowRight', 'monthly'), ('ArrowLeft', 'yearly'), ('ArrowLeft', 'monthly'), ('ArrowDown', 'yearly'), ('ArrowUp', 'monthly')):
                await pg.keyboard.press(key); await pg.wait_for_timeout(150)
                other = 'monthly' if want == 'yearly' else 'yearly'
                ok(await active(pg) == f'plan-{want}', f'{size} {key} moved focus to {await active(pg)}, not {want}')
                ok(await attr(pg, S(G, f'plan-{want}'), 'aria-checked') == 'true' and await attr(pg, S(G, f'plan-{other}'), 'aria-checked') == 'false', f'{size} {key} did not choose {want} alone')
                ok(await attr(pg, S(G, f'plan-{want}'), 'tabindex') == '0' and await attr(pg, S(G, f'plan-{other}'), 'tabindex') == '-1', f'{size} {key}: tab stop did not follow the choice')
            await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(150)
            await pg.keyboard.press('Tab'); await pg.keyboard.press('Shift+Tab')
            ok(await active(pg) == 'plan-yearly', f'{size} with Yearly chosen, Tab back in landed on {await active(pg)}')
            await pg.keyboard.press(' '); await pg.wait_for_timeout(150)
            ok(await attr(pg, S(G, 'plan-yearly'), 'aria-checked') == 'true', f'{size} Space unchose Yearly')
            await pg.keyboard.press('ArrowUp'); await pg.wait_for_timeout(150)
            ok(await attr(pg, S(G, 'plan-monthly'), 'aria-checked') == 'true', f'{size} back to Monthly by arrow')
            ok(await attr(pg, S(G, 'plan-choice'), 'role') == 'radiogroup', f'{size} plan choice is not a radio group')
            await layout(pg, G, size, 'Go Pro')
            await pg.screenshot(path=f'/tmp/plan-{size}-gopro.png', full_page=True)
            # failed purchase: stays, message, still Free
            await click(pg, S(G, 'go-pro-test-fail'))
            m = await text(pg, S(G, 'go-pro-message')) or ''
            ok('Nothing was charged' in m and 'still on Free' in m, f'{size} failed purchase message {m!r}')
            ok(await path(pg) == '/go-pro' and await pg.query_selector(S(G, 'go-pro-buy')) is not None, f'{size} failed purchase left the page')
            # choosing a plan clears the message
            await click(pg, S(G, 'plan-yearly')); ok(await pg.query_selector(S(G, 'go-pro-message')) is None, f'{size} message stayed after a new choice')
            # restore: busy, then one clear message, and a double tap starts one restore
            el = await pg.query_selector(S(G, 'restore-purchases')); await el.scroll_into_view_if_needed()
            await el.click(); await pg.wait_for_timeout(100)
            ok((await text(pg, S(G, 'restore-purchases'))) == 'Looking for a purchase', f'{size} restore not busy: {await text(pg, S(G, "restore-purchases"))!r}')
            ok(await el.get_attribute('aria-busy') == 'true' and await el.get_attribute('aria-disabled') == 'true', f'{size} restore button not busy and disabled while working')
            await el.click(force=True); await pg.wait_for_timeout(1300)
            msgs = await pg.query_selector_all(S(G, 'go-pro-message'))
            ok(len(msgs) == 1 and 'No purchase was found' in (await msgs[0].inner_text()), f'{size} restore message wrong ({len(msgs)})')
            ok((await text(pg, S(G, 'restore-purchases'))) == 'Restore purchases', f'{size} restore stayed busy')
            ok(await el.get_attribute('aria-busy') != 'true' and await el.get_attribute('aria-disabled') != 'true', f'{size} restore button still busy or disabled after')
            # sample locked card Go Pro goes back to the top and never buys
            await pg.evaluate("(r)=>{const s=[...document.querySelectorAll('[data-testid=\"'+r+'\"]')].pop();s.scrollTop=9999}", G)
            await click(pg, S(G, 'locked-sample-go-pro')); await pg.wait_for_timeout(700)
            top = await pg.evaluate("(r)=>[...document.querySelectorAll('[data-testid=\"'+r+'\"]')].pop().scrollTop", G)
            ok(top < 2, f'{size} locked card Go Pro left the page at scroll {top}')
            ok(await path(pg) == '/go-pro' and await pg.query_selector(S(G, 'pro-view')) is None, f'{size} locked card Go Pro bought or left')
            # reopening the page puts Monthly back
            await click(pg, S(G, 'plan-yearly')); await click(pg, S(G, 'stay-on-free'))
            ok(await home_shown(pg), f'{size} Stay on Free went to {await path(pg)}')
            if size != 'desktop': await click(pg, '[data-testid="menu-button"]')
            ok(await click(pg, '[data-testid="line-plan"]'), f'{size} no Go Pro line')
            ok(await on(pg, '/go-pro'), f'{size} Go Pro line went to {await path(pg)}')
            ok(await attr(pg, S(G, 'plan-monthly'), 'aria-checked') == 'true', f'{size} reopened Go Pro not on Monthly')
            # back button from a fresh load
            await go(pg, '/go-pro', FREE); await click(pg, '[data-testid="back-button"]'); ok(await home_shown(pg), f'{size} back from 2a went to {await path(pg)}')

            # stand-in purchase (test build): Pro at once, Home, menu line reads Pro, no ad, Pro view
            for kind, other in (('monthly', 'Yearly'), ('yearly', 'Monthly')):
                await go(pg, '/go-pro', FREE); await click(pg, S(G, f'plan-{kind}')); await click(pg, S(G, 'go-pro-buy'))
                ok(await home_shown(pg), f'{size} {kind} purchase went to {await path(pg)}')
                ok(not await anyvis(pg, 'banner-ad'), f'{size} banner ad still shows after buying')
                if size != 'desktop': await click(pg, '[data-testid="menu-button"]')
                ok((await text(pg, '[data-testid="line-plan"]')) == f'Pro, {kind}', f'{size} plan line {await text(pg, "[data-testid=line-plan]")!r} after buying')
                await click(pg, '[data-testid="line-plan"]'); ok(await on(pg, '/go-pro'), f'{size} Pro line went to {await path(pg)}')
                ok(await vis(pg, S(G, 'pro-view'), 2000), f'{size} no Pro view after buying {kind}')
                ok(kind.capitalize() in (await text(pg, S(G, 'pro-view-plan')) or ''), f'{size} Pro view plan {await text(pg, S(G, "pro-view-plan"))!r}')
                ok((await text(pg, S(G, 'pro-view-switch'))) == f'Switch to {other}', f'{size} switch reads {await text(pg, S(G, "pro-view-switch"))!r}')
                for t in ('go-pro-buy', 'stay-on-free', 'plan-choice', 'restore-purchases'):
                    ok(await pg.query_selector(S(G, t)) is None, f'{size} Pro sees {t}')

            # ---------- Screen 2a, Go Pro (Pro, free for now: what everyone sees today, GYM-278.3) ----------
            await go(pg, '/go-pro', free=False)
            ok((await text(pg, S(G, 'pro-view-title'))) == 'You are on Pro', f'{size} free for now: Pro view title')
            ok((await text(pg, S(G, 'pro-view-plan'))) == 'Pro, free for now', f'{size} free for now plan reads {await text(pg, S(G, "pro-view-plan"))!r}')
            for t in ('pro-view-renews', 'pro-view-ends', 'pro-view-switch', 'pro-view-switch-note', 'cancel-anytime', 'go-pro-buy', 'stay-on-free', 'plan-choice', 'free-card'):
                ok(await pg.query_selector(S(G, t)) is None, f'{size} free for now Pro sees {t}')
            # Restore purchases stays: somebody who bought Pro on another device has to be able to get it back,
            # and only then do the paid wording and Manage subscription come back (the GYM-278.3 fix in this batch).
            ok(await vis(pg, S(G, 'restore-purchases')), f'{size} free for now Pro has no Restore purchases')
            ok(await click(pg, S(G, 'restore-purchases')), f'{size} Restore purchases does not take a tap')
            await pg.wait_for_timeout(1400)
            ok('You are on Pro, free for now' in (await text(pg, S(G, 'go-pro-message')) or ''), f'{size} restore message {await text(pg, S(G, "go-pro-message"))!r}')
            page_text = await pg.evaluate("(r)=>[...document.querySelectorAll('[data-testid=\"'+r+'\"]')].pop().innerText", G)
            for word in ('$', 'Renews', 'onthly', 'early', 'App Store', 'Google Play', 'Billed', 'subscription'):
                ok(word not in page_text, f'{size} free for now Go Pro says {word!r}')
            ok(await vis(pg, S(G, 'pro-list')), f'{size} free for now: no Pro list')
            await layout(pg, G, size, 'Go Pro (Pro, free for now)')
            await pg.screenshot(path=f'/tmp/plan-{size}-free-for-now.png', full_page=True)
            await go(pg, '/', free=False)
            ok(not await anyvis(pg, 'banner-ad'), f'{size} free for now Pro sees a banner ad')
            if size != 'desktop': await click(pg, '[data-testid="menu-button"]')
            ok((await text(pg, '[data-testid="line-plan"]')) == 'Pro, free for now', f'{size} free for now plan line {await text(pg, "[data-testid=line-plan]")!r}')
            await click(pg, '[data-testid="line-plan"]'); ok(await on(pg, '/go-pro'), f'{size} free for now line went to {await path(pg)}')
            ok(await vis(pg, S(G, 'pro-view-plan'), 2000) and (await text(pg, S(G, 'pro-view-plan'))) == 'Pro, free for now', f'{size} free for now plan after the Menu: {await text(pg, S(G, "pro-view-plan"))!r}')

            # ---------- Screen 2a, Go Pro (Pro that was bought: the paid wording, kept for when Free comes back) ----------
            await go(pg, '/go-pro', '?plan=pro')
            ok((await text(pg, S(G, 'pro-view-title'))) == 'You are on Pro', f'{size} Pro view title')
            ok('Monthly' in (await text(pg, S(G, 'pro-view-plan')) or ''), f'{size} default Pro plan not Monthly')
            ren = await text(pg, S(G, 'pro-view-renews')) or ''
            ok(re.fullmatch(r'Renews on \d{1,2} [A-Z][a-z]+ \d{4}', ren) is not None, f'{size} renews line {ren!r}')
            for t in ('go-pro-buy', 'stay-on-free', 'plan-choice', 'free-card'):
                ok(await pg.query_selector(S(G, t)) is None, f'{size} Pro sees {t}')
            ok(await vis(pg, S(G, 'cancel-anytime')), f'{size} Pro view: no cancel line')
            await click(pg, S(G, 'pro-view-switch'))
            ok('Billing is not connected' in (await text(pg, S(G, 'pro-view-switch-note')) or ''), f'{size} switch note')
            await layout(pg, G, size, 'Go Pro (Pro)')
            await pg.screenshot(path=f'/tmp/plan-{size}-pro.png', full_page=True)
            await go(pg, '/go-pro', '?plan=pro&proPlan=yearly')
            ok('Yearly' in (await text(pg, S(G, 'pro-view-plan')) or '') and (await text(pg, S(G, 'pro-view-switch'))) == 'Switch to Monthly', f'{size} yearly Pro view')
            await go(pg, '/go-pro', '?proEnds=9')
            ends = await text(pg, S(G, 'pro-view-ends')) or ''
            ok(re.fullmatch(r'Pro ends on \d{1,2} [A-Z][a-z]+\. 9 days left\.', ends) is not None, f'{size} ends line {ends!r}')
            ok(await pg.query_selector(S(G, 'pro-view-renews')) is None, f'{size} cancelled Pro shows a renewal date')
            await go(pg, '/go-pro', '?proEnds=1')
            ok((await text(pg, S(G, 'pro-view-ends')) or '').endswith('1 day left.'), f'{size} one day left wording')
            await click(pg, '[data-testid="back-button"]'); ok(await home_shown(pg), f'{size} Pro back went to {await path(pg)}')

            # narrowest width: no sideways scroll on either screen
            if size == 'phone':
                await pg.set_viewport_size({'width': 320, 'height': 700})
                for pth, root in (('/ad', A), ('/go-pro', G)):
                    await go(pg, pth, FREE); await layout(pg, root, '320', pth)
                await pg.set_viewport_size({'width': w, 'height': h})
        ok(not errs, f'{size} console errors {errs[:3]}')
        await b.close()

async def main():
    size = sys.argv[1]; reps = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    await run(size, reps)
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))

asyncio.run(main())
