"""Checks screen 10, AI coach (GYM-19, GYM-78, GYM-79, GYM-94, GYM-133, GYM-177, GYM-178, GYM-179, GYM-196), in a real browser.
Replies come from the stand-in in src/coach/stand-in.ts, so the answers checked here are the canned ones.

Build a TEST build and serve it first:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web --clear && node node_modules/expo/bin/cli serve --port 8109
Then run, once per size, with how many times to repeat:
    GYM_BASE=http://localhost:8109 python3 scripts/check-coach.py phone 1
Prints the number of checks and every failure.
"""
import os
import asyncio, sys, json
from playwright.async_api import async_playwright

BASE = os.environ.get('GYM_BASE', 'http://localhost:8082')
SIZES = {'phone': (390, 844), 'narrow': (320, 640), 'tablet': (1024, 768), 'desktop': (1440, 900)}
ROOT = '[data-testid="screen-10"]'
fails = []; checks = 0

def ok(c, msg):
    global checks; checks += 1
    if not c: fails.append(msg)

async def el(pg, tid, scoped=True):
    sel = f'{ROOT} [data-testid="{tid}"]' if scoped else f'[data-testid="{tid}"]'
    for e in reversed(await pg.query_selector_all(sel)):
        if await e.is_visible(): return e
    return None

async def shown(pg, tid, wait=2500, scoped=True):
    waited = 0
    while True:
        if await el(pg, tid, scoped): return True
        if waited >= wait: return False
        await pg.wait_for_timeout(120); waited += 120

async def tap(pg, tid, scoped=True):
    if not await shown(pg, tid, scoped=scoped): return False
    e = await el(pg, tid, scoped)
    await e.scroll_into_view_if_needed(); await e.click(); await pg.wait_for_timeout(300); return True

async def text(pg, tid, scoped=True):
    e = await el(pg, tid, scoped)
    return (await e.inner_text()).strip() if e else None

async def value(pg):
    e = await el(pg, 'coach-input')
    return await e.input_value() if e else None

async def msgs(pg):
    return await pg.evaluate(f"""()=>[...document.querySelectorAll('{ROOT} [data-testid^="coach-msg-"]')].map(e=>({{id:e.dataset.testid.slice(10),text:e.innerText}}))""")

async def rows(pg):
    return await pg.evaluate(f"""()=>[...document.querySelectorAll('{ROOT} [data-testid^="coach-next-row-"]')].map(e=>e.dataset.testid.slice(15))""")

async def path(pg): return await pg.evaluate('location.pathname')
async def on(pg, p, wait=2500):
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

async def go(pg, q=''):
    q = with_slim('/ai-coach', q)
    await pg.goto(BASE + '/ai-coach' + q, wait_until='networkidle'); await pg.wait_for_timeout(700)

async def today_count(pg):
    """How many exercises are picked for today, without losing what the coach has said.

    Home's Today card (today-sub) went with the muscle group picker (GYM-302), so this reads the same thing
    where it still shows: the count on the exercise step of Pick exercises (GYM-327). It walks there by the main buttons, never by
    a fresh page load, so the conversation on the coach screen is still there when the check goes back.
    """
    await tap(pg, 'main-workout', scoped=False)
    await pg.wait_for_timeout(500)
    # Next needs a muscle group when nothing is picked; there is no step line to go round it (GYM-341).
    if await pg.locator('[data-testid="screen-4"] [aria-checked="true"]').count() == 0: await tap(pg, 'group-Chest', scoped=False)
    await tap(pg, 'next-pick', scoped=False)
    await pg.wait_for_timeout(500)
    return await pg.evaluate("""()=>{const e=document.querySelector('[data-testid="screen-4"] [data-testid="picked-count"]');return e?parseInt(e.innerText):-1}""")


async def typeinto(pg, words):
    e = await el(pg, 'coach-input'); await e.click(); await pg.keyboard.press('End'); await pg.keyboard.type(words); await pg.wait_for_timeout(150)

async def run(size, reps):
    w, h = SIZES[size]
    wide = size in ('tablet', 'desktop')
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
        for rep in range(reps):
            # 1 Free: only the locked card, and Go Pro opens the Go Pro screen (GYM-94).
            # Everyone is Pro for now (GYM-289), so the hidden Free plan opens with ?plan=free (#936).
            await go(pg, '?plan=free')
            ok(await shown(pg, 'coach-locked'), f'{size} Free: no locked card')
            ok(not await shown(pg, 'coach-input', 300) and not await shown(pg, 'coach-next', 300) and not await shown(pg, 'coach-panel', 300), f'{size} Free sees Pro parts')
            ok(await tap(pg, 'coach-go-pro') and await on(pg, '/go-pro'), f'{size} Go Pro went to {await path(pg)}')
            # 2 Pro: the page, title, subtitle on phone, panel on tablet and computer
            await go(pg, '?plan=pro')
            ok(await shown(pg, 'coach-next') and await shown(pg, 'coach-chat') and await shown(pg, 'coach-input'), f'{size} Pro page parts missing')
            title = await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="top-bar"] [role="heading"]')].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.innerText.trim())""")
            ok('AI coach' in title, f'{size} top bar title {title}')
            ok(not await shown(pg, 'coach-locked', 300), f'{size} Pro sees the locked card')
            ok(not await shown(pg, 'coach-critique', 300), f'{size} critique shown without Ask AI for a critique')
            if wide:
                ok(await shown(pg, 'coach-panel'), f'{size} no What the coach can see panel')
                ptxt = await text(pg, 'coach-panel') or ''
                ok('Yesterday' in ptxt and '3 exercises' in ptxt and 'progress photos' in ptxt and '4 sets of 10' in ptxt, f'{size} panel text {ptxt!r}')
                ok(not await shown(pg, 'coach-subtitle', 300), f'{size} subtitle on a wide screen')
                ok(await tap(pg, 'coach-privacy') and await on(pg, '/profile'), f'{size} Privacy settings went to {await path(pg)}')
                await go(pg, '?plan=pro')
            else:
                ok(await text(pg, 'coach-subtitle') == 'Uses your logs, routine and favorites.', f'{size} subtitle {await text(pg,"coach-subtitle")!r}')
                ok(not await shown(pg, 'coach-panel', 300), f'{size} panel on a phone')
            # saved conversation with the three mockup cards
            m = await msgs(pg)
            ok(len(m) == 2, f'{size} saved conversation has {len(m)} messages')
            for cid in ('dumbbell-front-squat', 'dumbbell-stiff-leg-deadlift', 'sit-up'):
                ok(await shown(pg, f'coach-card-{cid}'), f'{size} no card {cid}')
            ok('Not medical advice' in m[1]['text'], f'{size} answer has no not medical advice line')
            ok('Apply to workout' not in await pg.evaluate("document.body.innerText"), f'{size} Apply to workout is on the page')
            # 3 Your next workout: Use this next time, Undo, Change it (GYM-177, GYM-178)
            ok(await rows(pg) == ['barbell-bench-press', 'pull-up', 'dumbbell-lateral-raise'], f'{size} next workout rows {await rows(pg)}')
            ok('160 lb' in (await text(pg, 'coach-next') or ''), f'{size} next workout numbers')
            ok(await tap(pg, 'coach-accept'), f'{size} no Use this next time')
            ok(await shown(pg, 'coach-saved-notice') and 'Saved workouts in Pick exercises' in (await text(pg, 'coach-saved-notice') or ''), f'{size} saved notice {await text(pg,"coach-saved-notice")!r}')
            ok(not await shown(pg, 'coach-accept', 300), f'{size} Use this next time still there after save')
            ok(await shown(pg, 'coach-change'), f'{size} Change it gone after save (Ryan: it stays)')
            ok(await shown(pg, 'coach-finish'), f'{size} Finish gone after save')
            ok(await tap(pg, 'coach-undo-accept'), f'{size} no Undo')
            ok(not await shown(pg, 'coach-saved-notice', 300) and await shown(pg, 'coach-accept') and await shown(pg, 'coach-change'), f'{size} Undo did not bring the buttons back')
            n = len(await msgs(pg))
            ok(await tap(pg, 'coach-change'), f'{size} no Change it')
            ok(await value(pg) == 'Change my next workout: ', f'{size} Change it box {await value(pg)!r}')
            ok(len(await msgs(pg)) == n and not await shown(pg, 'coach-saved-notice', 300), f'{size} Change it saved or sent something')
            ok(await pg.evaluate("document.activeElement&&document.activeElement.dataset.testid==='coach-input'"), f'{size} Change it did not put the cursor in the box')
            await tap(pg, 'coach-send')
            ok(len(await msgs(pg)) == n, f'{size} only the Change text was sent')
            await typeinto(pg, 'use dumbbells'); await tap(pg, 'coach-send')
            ok(len(await msgs(pg)) == n + 2 and await value(pg) == '', f'{size} change request not sent')
            ok(await rows(pg) == ['dumbbell-bench-press', 'pull-up', 'dumbbell-lateral-raise'], f'{size} card did not update: {await rows(pg)}')
            ok(len(await pg.query_selector_all(f'{ROOT} [data-testid="coach-next"]')) == 1, f'{size} more than one next workout card')
            # accepted, then changed: the saved copy follows
            await tap(pg, 'coach-accept')
            ok(await shown(pg, 'coach-saved-notice') and await shown(pg, 'coach-change') and not await shown(pg, 'coach-accept', 300), f'{size} after save: notice and Change it expected')
            ok(await tap(pg, 'coach-change') and await value(pg) == 'Change my next workout: ', f'{size} Change it after save box {await value(pg)!r}')
            await typeinto(pg, 'shorter'); await tap(pg, 'coach-send')
            ok(await rows(pg) == ['dumbbell-bench-press', 'pull-up', 'push-up'], f'{size} second change rows {await rows(pg)}')
            last = (await msgs(pg))[-1]['text']
            ok(await shown(pg, 'coach-saved-notice') and 'Saved workouts' in last, f'{size} accepted copy not updated: {last!r}')
            await tap(pg, 'coach-undo-accept')
            # Finish and go Home
            ok(await tap(pg, 'coach-finish') and await on(pg, '/'), f'{size} Finish went to {await path(pg)}')
            # 4 critique
            await go(pg, '?plan=pro&critique=1')
            ct = await text(pg, 'coach-critique') or ''
            ok('What went well' in ct.title() or 'WHAT WENT WELL' in ct.upper(), f'{size} critique {ct[:60]!r}')
            ok('Not medical advice' in ct, f'{size} critique has no not medical advice line')
            # 5 Add to today's workout and Undo (GYM-196), measured on the Your workout step (GYM-302 took Home's Today card off)
            await go(pg, '?plan=pro&noAds=1')
            before = await today_count(pg)
            await tap(pg, 'main-coach', scoped=False); await on(pg, '/ai-coach')
            ok(await tap(pg, 'coach-add-2'), f'{size} no Add to today\'s workout')
            ok('Added 3 exercises' in (await text(pg, 'coach-added-2') or ''), f'{size} added notice {await text(pg,"coach-added-2")!r}')
            after = await today_count(pg)
            ok(after == before + 3, f'{size} picked exercises after add {after} (before {before})')
            await tap(pg, 'main-coach', scoped=False); await on(pg, '/ai-coach')
            ok(await shown(pg, 'coach-added-2'), f'{size} add notice lost after leaving')
            ok(await tap(pg, 'coach-undo-add-2'), f'{size} no Undo on add')
            ok(await shown(pg, 'coach-add-2'), f'{size} Add button not back after Undo')
            undone = await today_count(pg)
            ok(undone == before, f'{size} Undo left {undone} picked, not {before}')
            await tap(pg, 'main-coach', scoped=False); await on(pg, '/ai-coach')
            # no duplicates: a second answer with the same exercises adds nothing (GYM-196)
            await go(pg, '?plan=pro&noAds=1')
            await tap(pg, 'coach-add-2')
            await typeinto(pg, 'legs again'); await tap(pg, 'coach-send')
            sid = (await msgs(pg))[-1]['id']
            # joining pass: every exercise already picked with the same numbers, so no Add button, just a line saying so
            ok(not await shown(pg, f'coach-add-{sid}', 300) and 'Already in today' in (await text(pg, f'coach-already-{sid}') or ''), f'{size} duplicate add still offered: {await text(pg, f"coach-already-{sid}")!r}')
            # new numbers for an exercise already picked: Update today's sets, not Add (Ryan, GYM-196)
            await typeinto(pg, 'heavier please'); await tap(pg, 'coach-send')
            hid = (await msgs(pg))[-1]['id']
            ok(await shown(pg, f'coach-update-{hid}') and not await shown(pg, f'coach-add-{hid}', 300), f'{size} no Update today\'s sets for new numbers')
            ok("Update today's sets" in (await text(pg, f'coach-update-{hid}') or ''), f'{size} update label {await text(pg, f"coach-update-{hid}")!r}')
            await tap(pg, f'coach-update-{hid}')
            ok('Updated today\'s sets for Dumbbell Front Squat' in (await text(pg, f'coach-updated-{hid}') or ''), f'{size} update notice {await text(pg, f"coach-updated-{hid}")!r}')
            picked = await today_count(pg)
            ok(picked == 3, f'{size} update added an exercise: {picked} picked')
            await tap(pg, 'main-coach', scoped=False); await on(pg, '/ai-coach')
            await typeinto(pg, 'heavier again'); await tap(pg, 'coach-send')
            hid2 = (await msgs(pg))[-1]['id']
            ok(await shown(pg, f'coach-already-{hid2}') and not await shown(pg, f'coach-update-{hid2}', 300) and not await shown(pg, f'coach-add-{hid2}', 300), f'{size} sets not updated: same numbers still offer an update or add')
            ok(await tap(pg, f'coach-undo-update-{hid}') and await shown(pg, f'coach-update-{hid}'), f'{size} Undo on update')
            ok(await shown(pg, f'coach-update-{hid2}'), f'{size} Undo did not put the old sets back')
            await go(pg, '?plan=pro&noAds=1')
            await typeinto(pg, 'heavier'); await tap(pg, 'coach-send')
            hid3 = (await msgs(pg))[-1]['id']
            ok(await shown(pg, f'coach-add-{hid3}') and not await shown(pg, f'coach-update-{hid3}', 300), f'{size} update offered for an exercise not picked')
            await tap(pg, 'coach-add-2')
            await tap(pg, 'coach-quick-1')
            sid2 = (await msgs(pg))[-1]['id']
            ok(await shown(pg, 'coach-card-dumbbell-romanian-deadlift'), f'{size} Swap answer has no card')
            await tap(pg, f'coach-add-{sid2}')
            ok('Added 1 exercise' in (await text(pg, f'coach-added-{sid2}') or ''), f'{size} swap add {await text(pg, f"coach-added-{sid2}")!r}')
            # undo of the first add leaves the later one alone
            await tap(pg, 'coach-undo-add-2')
            left = await today_count(pg)
            ok(left == 1, f'{size} after undo of the first add {left} picked')
            await tap(pg, 'main-coach', scoped=False); await on(pg, '/ai-coach')
            await tap(pg, 'main-coach', scoped=False); await on(pg, '/ai-coach')
            # suggestion card opens the exercise on the Workout screen
            ok(await tap(pg, 'coach-card-sit-up') and await on(pg, '/workout'), f'{size} card went to {await path(pg)}')
            # 6 messages: Send, Enter, empty, quick questions, pain
            await go(pg, '?plan=pro')
            n = len(await msgs(pg))
            await tap(pg, 'coach-send')
            ok(len(await msgs(pg)) == n and await shown(pg, 'coach-notice'), f'{size} empty message sent')
            await typeinto(pg, 'What should I eat?'); await tap(pg, 'coach-send')
            ok(len(await msgs(pg)) == n + 2 and await value(pg) == '', f'{size} Send did not send and clear')
            mm = await msgs(pg)
            ok('What should I eat?' in mm[-2]['text'] and 'AI coach' in mm[-1]['text'], f'{size} sent message and answer {mm[-2:]}')
            await typeinto(pg, 'Plan my week please'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)
            ok(len(await msgs(pg)) == n + 4 and await value(pg) == '', f'{size} Enter did not send')
            await typeinto(pg, '   '); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200)
            ok(len(await msgs(pg)) == n + 4, f'{size} spaces only sent')
            await (await el(pg, 'coach-input')).fill('')
            want = [('Plan my week', 'Monday'), ('Swap an exercise', 'Swap'), ('How many sets?', 'sets')]
            for i, (q, word) in enumerate(want):
                k = len(await msgs(pg))
                ok(await tap(pg, f'coach-quick-{i}'), f'{size} no quick question {i}')
                mm = await msgs(pg)
                ok(len(mm) == k + 2 and q in mm[-2]['text'] and word in mm[-1]['text'], f'{size} quick {q}: {mm[-1]["text"][:60]!r}')
            await typeinto(pg, 'My knee hurts when I squat'); await tap(pg, 'coach-send')
            last = (await msgs(pg))[-1]['text']
            ok('stop' in last.lower() and 'physical therapist' in last, f'{size} pain answer {last!r}')
            # 7 Ask the coach: About (exercise name): (GYM-133)
            await go(pg, '?plan=pro&about=Gorilla%20Row')
            ok(await value(pg) == 'About Gorilla Row: ', f'{size} about box {await value(pg)!r}')
            ok(await pg.evaluate("document.activeElement&&document.activeElement.dataset.testid==='coach-input'&&document.activeElement.selectionStart===document.activeElement.value.length"), f'{size} cursor not at the end')
            n = len(await msgs(pg))
            await tap(pg, 'coach-send')
            ok(len(await msgs(pg)) == n, f'{size} only the About text was sent')
            await typeinto(pg, 'how heavy?'); await tap(pg, 'coach-send')
            mm = await msgs(pg)
            ok(len(mm) == n + 2 and 'About Gorilla Row: how heavy?' in mm[-2]['text'] and 'Gorilla Row' in mm[-1]['text'], f'{size} about message {mm[-2:]}')
            await go(pg, '?plan=free&about=Gorilla%20Row')
            ok(await shown(pg, 'coach-locked') and not await shown(pg, 'coach-input', 300), f'{size} Free with about shows the box')
            # 8 Talk (stand-in)
            await go(pg, '?plan=pro')
            ok(await tap(pg, 'coach-talk') and await shown(pg, 'coach-listening'), f'{size} Talk did not listen')
            ok(await (await el(pg, 'coach-talk')).get_attribute('aria-pressed') == 'true', f'{size} Talk not pressed while listening')
            await tap(pg, 'coach-talk')
            ok(not await shown(pg, 'coach-listening', 300) and 'How many sets' in (await value(pg) or ''), f'{size} Talk words {await value(pg)!r}')
            ok(len(await msgs(pg)) == 2, f'{size} Talk sent by itself')
            # joining pass: Talk never pushes the message past 2000 characters
            e = await el(pg, 'coach-input'); await e.fill('x' * 1990); await pg.wait_for_timeout(150)
            await tap(pg, 'coach-talk'); await tap(pg, 'coach-talk')
            ok(len(await value(pg) or '') <= 2000, f'{size} Talk pushed the message to {len(await value(pg) or "")} characters')
            await go(pg, '?plan=pro&mic=denied')
            await tap(pg, 'coach-talk')
            ok('microphone is off' in (await text(pg, 'coach-notice') or ''), f'{size} mic refused message {await text(pg,"coach-notice")!r}')
            # 9 Add a video: limits, consent first time, form check, delete (GYM-47)
            await go(pg, '?plan=pro')
            ok(await tap(pg, 'coach-video') and await shown(pg, 'coach-video-limits', scoped=False), f'{size} no limits notice')
            ok('60 seconds' in (await text(pg, 'coach-video-limits', scoped=False) or ''), f'{size} limits text')
            await tap(pg, 'coach-video-cancel', scoped=False)
            ok(not await shown(pg, 'coach-video-limits', 300, scoped=False), f'{size} Cancel did not close')
            await tap(pg, 'coach-video'); await tap(pg, 'coach-video-continue', scoped=False)
            ok(await shown(pg, 'coach-consent', scoped=False), f'{size} no consent before first upload')
            ct = await pg.evaluate("""()=>{const s=[...document.querySelectorAll('[data-testid="coach-consent"]')].pop();const b=['coach-consent-allow','coach-consent-not-now'].map(t=>s.querySelector('[data-testid="'+t+'"]').getBoundingClientRect());return [b[0].width,b[0].height,b[1].width,b[1].height]}""")
            ok(abs(ct[0] - ct[2]) < 2 and abs(ct[1] - ct[3]) < 2, f'{size} consent buttons not equal {ct}')
            await tap(pg, 'coach-consent-not-now', scoped=False)
            ok(not await shown(pg, 'coach-consent', 300, scoped=False) and len(await msgs(pg)) == 2, f'{size} Not now uploaded')
            await tap(pg, 'coach-video'); await tap(pg, 'coach-video-continue', scoped=False); await tap(pg, 'coach-consent-allow', scoped=False)
            ok(await shown(pg, 'coach-form-check'), f'{size} no form check')
            fc = await text(pg, 'coach-form-check') or ''
            ok('0:07' in fc and '0:03' in fc, f'{size} form check times {fc!r}')
            mm = await msgs(pg)
            vid = mm[-2]['id']
            ok(await shown(pg, f'coach-video-{vid}') and '0:14' in mm[-2]['text'], f'{size} video message {mm[-2]}')
            await tap(pg, 'coach-video'); await tap(pg, 'coach-video-continue', scoped=False)
            ok(not await shown(pg, 'coach-consent', 300, scoped=False) and len(await msgs(pg)) == 6, f'{size} consent asked twice')
            ok(await tap(pg, f'coach-video-delete-{vid}') and await shown(pg, f'coach-video-deleted-{vid}'), f'{size} delete video')
            # 10 no connection and daily limit (GYM-19)
            await go(pg, '?plan=pro&offline=1')
            ok(await shown(pg, 'coach-offline'), f'{size} no offline message')
            await typeinto(pg, 'Keep this'); await tap(pg, 'coach-send')
            ok(len(await msgs(pg)) == 2 and await value(pg) == 'Keep this', f'{size} offline send {await value(pg)!r}')
            await tap(pg, 'main-home', scoped=False); await on(pg, '/'); await tap(pg, 'main-coach', scoped=False); await on(pg, '/ai-coach')
            ok(await value(pg) == 'Keep this', f'{size} draft lost after leaving: {await value(pg)!r}')
            await go(pg, '?plan=pro&limit=1')
            ok(await shown(pg, 'coach-limit'), f'{size} no limit message')
            await typeinto(pg, 'Hello'); await tap(pg, 'coach-send')
            ok(len(await msgs(pg)) == 2 and 'messages' in (await text(pg, 'coach-notice') or ''), f'{size} limit send')
            # 12 fixes from validation
            # a video counts toward the daily limit, with the same message as text
            await go(pg, '?plan=pro&limit=1')
            await tap(pg, 'coach-video'); await tap(pg, 'coach-video-continue', scoped=False); await tap(pg, 'coach-consent-allow', scoped=False)
            ok(len(await msgs(pg)) == 2 and not await shown(pg, 'coach-form-check', 300), f'{size} video sent past the daily limit')
            ok('all of today' in (await text(pg, 'coach-notice') or ''), f'{size} video limit notice {await text(pg,"coach-notice")!r}')
            # a quick question keeps the draft: offline, at the limit, and when sent
            for q in ('?plan=pro&offline=1', '?plan=pro&limit=1', '?plan=pro'):
                await go(pg, q)
                k = len(await msgs(pg))
                await typeinto(pg, 'My own draft'); await tap(pg, 'coach-quick-0')
                ok(await value(pg) == 'My own draft', f'{size} {q} quick question replaced the draft: {await value(pg)!r}')
                ok(len(await msgs(pg)) == (k + 2 if q == '?plan=pro' else k), f'{size} {q} quick question message count')
            # offline and at the limit: one line, not two
            await go(pg, '?plan=pro&offline=1&limit=1')
            ok(await shown(pg, 'coach-offline') and not await shown(pg, 'coach-limit', 300), f'{size} offline and limit show two lines')
            # a long word with no spaces stays inside the bubble and the screen
            await go(pg, '?plan=pro')
            await (await el(pg, 'coach-input')).fill('x' * 400); await tap(pg, 'coach-send')
            mid = (await msgs(pg))[-2]['id']
            fit = await pg.evaluate(f"""()=>{{const m=document.querySelector('{ROOT} [data-testid="coach-msg-{mid}"]');const c=document.querySelector('{ROOT} [data-testid="coach-chat"]');const r=m.getBoundingClientRect(),cr=c.getBoundingClientRect();return [r.left>=cr.left-1&&r.right<=cr.right+1,m.scrollWidth<=m.clientWidth+1,r.right<=innerWidth+1]}}""")
            ok(all(fit), f'{size} long word overflows {fit}')
            ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{size} long word sideways scroll')
            # the box holds 2000 characters at most and says so
            ok(await (await el(pg, 'coach-input')).get_attribute('maxlength') == '2000', f'{size} no maxlength on the box')
            await (await el(pg, 'coach-input')).fill('a' * 1999); await typeinto(pg, 'bcd')
            ok(len(await value(pg) or '') == 2000, f'{size} box holds {len(await value(pg) or "")} characters')
            ok('most one message' in (await text(pg, 'coach-count') or ''), f'{size} limit counter {await text(pg,"coach-count")!r}')
            await (await el(pg, 'coach-input')).fill('')
            ok(not await shown(pg, 'coach-count', 300), f'{size} counter shown for an empty box')
            # Change it, then the prefix is typed over: a normal message, not a change
            await go(pg, '?plan=pro')
            before_rows = await rows(pg)
            await tap(pg, 'coach-change')
            e = await el(pg, 'coach-input'); await e.click(); await pg.keyboard.press('Control+A'); await pg.keyboard.type('What should I eat?'); await tap(pg, 'coach-send')
            last = (await msgs(pg))[-1]['text']
            ok(await rows(pg) == before_rows and 'Done.' not in last, f'{size} edited Change it still changed the workout: {await rows(pg)} {last[:50]!r}')
            # the About text in another case is still empty
            await go(pg, '?plan=pro&about=Gorilla%20Row')
            k = len(await msgs(pg))
            e = await el(pg, 'coach-input'); await e.click(); await pg.keyboard.press('Control+A'); await pg.keyboard.type('about GORILLA row: '); await tap(pg, 'coach-send')
            ok(len(await msgs(pg)) == k and 'Type a message' in (await text(pg, 'coach-notice') or ''), f'{size} About text in another case was sent')
            # 11 touch targets and names
            await go(pg, '?plan=pro&critique=1')
            small = await pg.evaluate(f"""()=>[...document.querySelectorAll('{ROOT} [role="button"], {ROOT} input')].filter(e=>e.getBoundingClientRect().width>0).filter(e=>{{const r=e.getBoundingClientRect();return r.height<44||r.width<44}}).map(e=>e.dataset.testid)""")
            ok(not small, f'{size} small touch targets {small}')
            unnamed = await pg.evaluate(f"""()=>[...document.querySelectorAll('{ROOT} [role="button"], {ROOT} input')].filter(e=>!(e.getAttribute('aria-label')||'').trim()).map(e=>e.dataset.testid)""")
            ok(not unnamed, f'{size} controls with no name {unnamed}')
            ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{size} sideways scroll')
        for rw in (320, 360, 480, 600, 700, 768, 900, 1024, 1280, 1440):
            await pg.set_viewport_size({'width': rw, 'height': 800})
            for q in ('', '?plan=pro&critique=1'):
                await go(pg, q)
                ok(not await pg.evaluate('document.documentElement.scrollWidth>innerWidth+1'), f'{size} at {rw}{q} sideways scroll')
                over = await pg.evaluate(f"""()=>[...document.querySelectorAll('{ROOT} *')].filter(e=>{{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+1}}).length""")
                ok(over == 0, f'{size} at {rw}{q} {over} parts past the right edge')
        ok(not errs, f'{size} errors: {errs[:3]}')
        await b.close()
    print(json.dumps({'size': size, 'reps': reps, 'checks': checks, 'fails': fails}, indent=1))

asyncio.run(run(sys.argv[1], int(sys.argv[2])))
