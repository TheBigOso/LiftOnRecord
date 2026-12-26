"""Checks the app shell (GYM-02) in a real browser: every screen, every main button,
every menu line, back buttons, sheets and the signed out path.

Build and serve the web app first:
    npx expo export -p web && npx expo serve --port 8082
Then run, once per size, with how many times to repeat:
    python3 scripts/check-shell.py phone 10
    python3 scripts/check-shell.py tablet 10
    python3 scripts/check-shell.py desktop 10
Needs Python with Playwright and Chrome. Prints the number of checks and every failure.
"""
import os
import asyncio,sys,json
from playwright.async_api import async_playwright
BASE=os.environ.get('GYM_BASE', 'http://localhost:8082')
SIZES={'phone':(390,844),'tablet':(1024,768),'desktop':(1440,900)}
SCREENS={'1':'/sign-in','2':'/ad','2a':'/go-pro','3':'/','4':'/pick-exercises','4a':'/search-exercises','5':'/workout','6':'/stats','7':'/leaderboard','7a':'/weight-class','8':'/social','8a':'/consent','9':'/profile','9a':'/progress-photos','10':'/ai-coach','14':'/muscle-group','11':'/workout-settings','12':'/developer','13':'/menu'}
# The five main buttons in Ryan's order (2026-12-14, GYM-307): Social left the bar and is a Menu line.
ALL_MAIN={'home':'3','muscle':'14','workout':'4','leaderboard':'7','coach':'10'}
ALL_LINES={'plan':'2a','exercises':'4','profile':'9','workout-settings':'11','saved-workouts':'4','coach':'10','social':'8','friends':'8','stats':'6','settings':'9','privacy':'9','developer':'12','sign-out':'1'}
# The slim app (Ryan, 2026-12-19, GYM-314) switches areas off. Nothing is deleted: every screen below still
# opens with ?slim=off, so this check still tests the frame around it, and it opens Home without that switch.
SLIM={'2':'ads','2a':'pro','7':'leaderboard','7a':'weightClass','8':'social','8a':'joining','10':'coach','9a':'progressPhotos','12':'developer'}
MAIN={k:v for k,v in ALL_MAIN.items() if v not in SLIM}
# Privacy opens Profile's sharing part, which goes with Social (GYM-314), so its line is off too even though
# the screen it opens stays.
SLIM_LINES={'privacy'}
LINES={k:v for k,v in ALL_LINES.items() if v not in SLIM and k not in SLIM_LINES}
# The order the Menu reads in the slim app, and the whole order it reads with ?slim=off.
SLIM_ORDER=['Exercises','Profile','Workout settings','Saved workouts','Stats','Settings','Sign out']
FULL_ORDER=['Go Pro','Exercises','Profile','Workout settings','Saved workouts','AI coach','Social','Friends','Stats','Settings','Privacy','Developer panel','Sign out']
fails=[];checks=0
def ok(c,msg):
    global checks; checks+=1
    if not c: fails.append(msg)
async def vis(pg,tid):
    return await pg.evaluate("""(t)=>[...document.querySelectorAll('[data-testid="'+t+'"]')].some(e=>{const r=e.getBoundingClientRect();if(r.width<=0||r.height<=0)return false;let n=e;while(n){const s=getComputedStyle(n);if(s.display==='none'||s.visibility==='hidden')return false;n=n.parentElement}return r.right>0&&r.left<innerWidth})""",tid)
async def click(pg,tid):
    # the control can take a moment to appear after a screen change; look for up to 3 seconds
    for attempt in range(20):
        els=await pg.query_selector_all(f'[data-testid="{tid}"]')
        for e in els:
            if await e.is_visible():
                await e.click(); await pg.wait_for_timeout(350); return True
        await pg.wait_for_timeout(150)
    return False
async def cur(pg):
    # the screens on top: every placeholder that is the topmost thing at its own middle
    return await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid^="screen-"]')].filter(e=>{const r=e.getBoundingClientRect();if(r.width<=0||r.height<=0)return false;const x=Math.min(innerWidth-2,Math.max(1,r.left+r.width/2)),y=Math.min(innerHeight-2,Math.max(1,r.top+Math.min(r.height,innerHeight)/2));const t=document.elementFromPoint(x,y);return t&&(e.contains(t))}).map(e=>e.dataset.testid.slice(7))""")
async def shows(pg,target,wait=3000):
    # a screen change can take a moment; look again for up to 3 seconds before calling it a miss
    waited=0
    while True:
        if target in await cur(pg): return True
        if waited>=wait: return False
        await pg.wait_for_timeout(150); waited+=150
async def path(pg): return await pg.evaluate("location.pathname")
async def goto(pg,p,q='',free=False,slim_off=False):
    # Everyone is Pro for now (GYM-278, GYM-289): a page opens as a live account reads today, so most
    # navigation is checked in the state people are in. A check written for the Free plan asks for it
    # with free=True, and an address that names a plan keeps it (#936).
    if free and 'plan=' not in p + q and 'proEnds=' not in p + q: q += ('&' if '?' in p + q else '?') + 'plan=free'
    # The slim app (GYM-314) hides whole areas. slim_off=True puts that switch aside for this page, so the
    # screens of a hidden area still open and their frame is still checked (test builds only).
    if slim_off and 'slim=' not in p + q: q += ('&' if '?' in p + q else '?') + 'slim=off'
    # The first page of Pick exercises is hidden (GYM-362); this keeps its checks running until it is removed.
    q+=('&' if '?' in p+q else '?')+'pickFirst=on'
    await pg.goto(BASE+p+q,wait_until='networkidle'); await pg.wait_for_timeout(900)


async def run(size,reps):
    w,h=SIZES[size]
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome',args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':w,'height':h})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.on('console',lambda m: m.type=='error' and not ('404' in m.text and '/nope' in pg.url) and errs.append(m.text[:200]))
        frame={'phone':'bottom-bar','tablet':'rail','desktop':'side-menu'}[size]
        for rep in range(reps):
            # 0 the slim app (GYM-314): every hidden area's address opens Home, with nothing of it on the way
            for n,area in SLIM.items():
                await goto(pg,SCREENS[n],free=n in('2','2a'))
                ok(await path(pg)=='/', f'{size} hidden {n} ({area}) at {SCREENS[n]} landed on {await path(pg)} not Home')
                ok(await shows(pg,'3'), f'{size} hidden {n} ({area}) shows {await cur(pg)} not Home')
            # 1 every address loads its own screen, with the right frame
            for n,pth in SCREENS.items():
                # 2 (Free plan ad) and 2a (Go Pro) only open for the hidden Free plan or a test-picked plan.
                # A hidden area (GYM-314) opens with ?slim=off, so its frame is still checked.
                await goto(pg,pth,free=n in('2','2a'),slim_off=n in SLIM)
                ok(await path(pg)==pth, f'{size} address {pth} landed on {await path(pg)}')
                ok(await shows(pg,n), f'{size} screen {n} not shown at {pth}: {await cur(pg)}')
                has=await vis(pg,frame)
                if n in('1','2'): ok(not has, f'{size} screen {n} shows the frame')
                elif n in('4a','7a','8a'):
                    if size=='phone': ok(not has, f'{size} sheet {n} shows the bottom bar')
                    else:
                        ok(has and await vis(pg,'frame-covered'), f'{size} sheet {n} frame not covered')
                        # covered frame cannot be used
                        pe=await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="frame-covered"]')].every(e=>getComputedStyle(e).pointerEvents==='none')""")
                        ok(pe, f'{size} sheet {n} covered frame still takes taps')
                else: ok(has, f'{size} screen {n} has no {frame}')
            # 2 main buttons from every framed screen
            for n,pth in SCREENS.items():
                if n in('1','2','4a','7a','8a','13'): continue
                for place,target in MAIN.items():
                    await goto(pg,pth,free=n=='2a',slim_off=n in SLIM)
                    ok(await click(pg,'main-'+place), f'{size} no main-{place} on {n}')
                    ok(await shows(pg,target), f'{size} from {n} main-{place} shows {await cur(pg)} not {target}')
                    sel=await pg.evaluate("""(t)=>[...document.querySelectorAll('[data-testid="'+t+'"]')].some(e=>e.getAttribute('aria-current')==='page')""",'main-'+place)
                    ok(sel, f'{size} main-{place} not highlighted after tap from {n}')
            # the five buttons, left to right (top to bottom on the rail and the side menu), and no Social button (GYM-307)
            await goto(pg,'/')
            bar=await pg.evaluate("""(f)=>[...document.querySelectorAll('[data-testid="'+f+'"] [data-testid^="main-"]')].filter(e=>e.getBoundingClientRect().width>0).sort((a,b)=>{const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();return (x.top-y.top)||(x.left-y.left)}).map(e=>e.innerText.trim())""",frame)
            if size=='phone': bar=await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="bottom-bar"] [data-testid^="main-"]')].sort((a,b)=>a.getBoundingClientRect().left-b.getBoundingClientRect().left).map(e=>e.innerText.trim())""")
            ok(bar==['Home','Muscle group','Workout'], f'{size} main buttons {bar}')
            for gone in ('main-social','main-leaderboard','main-coach'):
                ok(not await vis(pg,gone), f'{size} {gone} is still a main button in the slim app')
            # Nothing is deleted: with the slim switch put aside the five GYM-307 buttons are all back, in order.
            await goto(pg,'/',slim_off=True)
            full=await pg.evaluate("""(f)=>[...document.querySelectorAll('[data-testid="'+f+'"] [data-testid^="main-"]')].filter(e=>e.getBoundingClientRect().width>0).sort((a,b)=>{const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();return (x.top-y.top)||(x.left-y.left)}).map(e=>e.innerText.trim())""",frame)
            if size=='phone': full=await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid="bottom-bar"] [data-testid^="main-"]')].sort((a,b)=>a.getBoundingClientRect().left-b.getBoundingClientRect().left).map(e=>e.innerText.trim())""")
            ok(full==['Home','Muscle group','Workout','Leaderboard','AI coach'], f'{size} main buttons with ?slim=off {full}')
            # 3 workout in progress
            await goto(pg,'/','?workout=1'); await click(pg,'main-workout'); ok(await shows(pg,'5'), f'{size} Workout with a workout in progress shows {await cur(pg)}')
            # 4 menu lines
            for key,target in LINES.items():
                await goto(pg,'/',free=key=='plan')
                if size=='desktop': hit=await click(pg,'line-'+key)
                else:
                    ok(await click(pg,'menu-button'), f'{size} no menu button'); ok(await vis(pg,'screen-13'), f'{size} menu did not open')
                    hit=await click(pg,'line-'+key)
                ok(hit, f'{size} no line {key}')
                ok(await shows(pg,target), f'{size} line {key} shows {await cur(pg)} at {await path(pg)} not {target}')
                ok(not await vis(pg,'screen-13'), f'{size} menu still open after line {key}')
            # line order
            await goto(pg,'/', free=True)
            if size!='desktop': await click(pg,'menu-button')
            order=await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid^="line-"]')].filter(e=>e.getBoundingClientRect().width>0).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top).map(e=>e.innerText.trim().split('\\n')[0])""")
            # The side menu lists every line too (GYM-252). The slim app (GYM-314) shows the seven that are left.
            ok(order==SLIM_ORDER, f'{size} menu order {order}')
            # Nothing is deleted: with the slim switch put aside every GYM-95 and GYM-307 line is back, in order.
            await goto(pg,'/',free=True,slim_off=True)
            if size!='desktop': await click(pg,'menu-button')
            full_order=await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid^="line-"]')].filter(e=>e.getBoundingClientRect().width>0).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top).map(e=>e.innerText.trim().split('\\n')[0])""")
            ok(full_order==FULL_ORDER, f'{size} menu order with ?slim=off {full_order}')
            if size!='desktop': await click(pg,'menu-close')
            # menu open/close, identity, scrim
            if size!='desktop':
                for n,pth in SCREENS.items():
                    if n in('1','2','4a','7a','8a','13'): continue
                    await goto(pg,pth,free=n=='2a',slim_off=n in SLIM); ok(await click(pg,'menu-button'),f'{size} no menu button on {n}'); ok(await vis(pg,'screen-13'),f'{size} menu not open from {n}')
                    ok(await click(pg,'menu-close'),f'{size} no close'); ok(not await vis(pg,'screen-13') and n in await cur(pg), f'{size} close from {n} shows {await cur(pg)}')
                await goto(pg,'/'); await click(pg,'menu-button'); await click(pg,'menu-identity'); ok(await shows(pg,'9'), f'{size} identity header shows {await cur(pg)}')
                await goto(pg,'/'); await click(pg,'profile-button'); ok(await shows(pg,'9'), f'{size} profile button shows {await cur(pg)}')
            else:
                await goto(pg,'/stats'); await click(pg,'wordmark'); ok(await shows(pg,'3'), f'desktop Lift On Record name shows {await cur(pg)}')
                await goto(pg,'/'); await click(pg,'account-chip'); ok(await vis(pg,'screen-13'), 'desktop account chip did not open the menu')
            # pro plan line, non developer. The slim app hides the plan line (GYM-314), so these ask for ?slim=off:
            # the wording GYM-278 and GYM-289 decided is kept and still checked, ready for when the plan comes back.
            await goto(pg,'/','?plan=pro&developer=0',slim_off=True)
            if size!='desktop': await click(pg,'menu-button')
            txt=await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid^="line-"]')].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.innerText.trim())""")
            ok('Pro, monthly' in txt and 'Go Pro' not in txt, f'{size} Pro plan line {txt[:2]}'); ok('Developer panel' not in txt, f'{size} developer line shown to a non developer')
            # the default, with no plan in the address, is everyone Pro (GYM-289.1): /ad and /go-pro open Home, no Go Pro line
            for pth in ('/ad','/go-pro'):
                await goto(pg,pth); ok(await shows(pg,'3'), f'{size} default {pth} shows {await cur(pg)} not Home')
            # The slim app shows no plan line at all (GYM-314).
            await goto(pg,'/')
            if size!='desktop': await click(pg,'menu-button')
            txt=await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid^="line-"]')].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.innerText.trim())""")
            ok('Go Pro' not in txt, f'{size} default (everyone Pro) shows a Go Pro line {txt[:2]}')
            ok(not await vis(pg,'line-plan'), f'{size} the slim app still shows a plan line {txt[:2]}')
            if size!='desktop': await click(pg,'menu-close')
            await goto(pg,'/',slim_off=True)
            if size!='desktop': await click(pg,'menu-button')
            txt=await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid^="line-"]')].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.innerText.trim())""")
            ok('Everything free while we test' in txt and 'Pro, monthly' not in txt, f'{size} plan line with ?slim=off (Ryan 2026-12-12): {txt[:2]}')
            # the whole sentence is visible, not cut with an ellipsis, at 390, 1024 and 1440 (validation F-1)
            cut=await pg.evaluate("""()=>{const l=[...document.querySelectorAll('[data-testid="line-plan"]')].find(e=>e.getBoundingClientRect().width>0);if(!l)return 'no line';
              const t=[...l.querySelectorAll('div')].find(e=>e.children.length===0&&e.textContent.trim()==='Everything free while we test');if(!t)return 'no text';
              const r=l.getBoundingClientRect(),b=t.getBoundingClientRect();
              if(t.scrollHeight>t.clientHeight+1||t.scrollWidth>t.clientWidth+1)return 'cut: '+t.scrollWidth+'x'+t.scrollHeight+' in '+t.clientWidth+'x'+t.clientHeight;
              if(b.left<r.left||b.right>r.right+0.5||b.bottom>r.bottom+0.5||b.top<r.top)return 'outside the orange box';
              const range=document.createRange();range.selectNodeContents(t);const lines=new Set([...range.getClientRects()].map(x=>Math.round(x.top))).size;
              return lines<=2?'ok':'more than 2 lines'}""")
            ok(cut=='ok', f'{size} Menu plan line cut off or missing: {cut}')
            # yearly plan line, and swipe to close the Menu (Ryan, 2026-12-07)
            await goto(pg,'/','?plan=pro&proPlan=yearly',slim_off=True)
            if size!='desktop': await click(pg,'menu-button')
            txt=await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid^="line-"]')].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.innerText.trim())""")
            ok('Pro, yearly' in txt, f'{size} yearly plan line {txt[:2]}')
            if size!='desktop':
                await goto(pg,'/'); await click(pg,'menu-button')
                box=await pg.evaluate("""()=>{const r=document.querySelector('[data-testid="menu-identity"]').getBoundingClientRect();return [r.x+r.width/2, r.y+r.height+60]}""")
                await pg.mouse.move(box[0], box[1]); await pg.mouse.down()
                for i in range(1,9): await pg.mouse.move(box[0]-i*15, box[1]+2)
                await pg.mouse.up(); await pg.wait_for_timeout(600)
                ok(not await vis(pg,'screen-13'), f'{size} swipe left did not close the Menu')
            # 5 back buttons
            BACK={'2a':'3','5':'4','6':'3','9':'3','9a':'9','11':'9','12':'3'}
            for n,t in BACK.items():
                await goto(pg,SCREENS[n],free=n=='2a',slim_off=n in SLIM); ok(await click(pg,'back-button'), f'{size} no back on {n}'); ok(await shows(pg,t), f'{size} back from {n} shows {await cur(pg)} not {t}')
            for n,t in {'4a':'4','7a':'7'}.items():
                await goto(pg,SCREENS[n],slim_off=n in SLIM); ok(await click(pg,'sheet-close'), f'{size} no close on {n}'); ok(await shows(pg,t), f'{size} close from {n} shows {await cur(pg)}')
            # Joining (the Consent screens) is hidden (GYM-314); with the switch put aside both buttons still open Social.
            for btn in ('consent-allow','consent-not-now'):
                await goto(pg,'/consent',slim_off=True); ok(await click(pg,btn), f'{size} no {btn}'); ok(await shows(pg,'8'), f'{size} {btn} shows {await cur(pg)}')
            # in-app flow with browser back
            # Home has no picker since GYM-302, so the flow starts on the Muscle group page (GYM-308).
            await goto(pg,'/muscle-group'); await click(pg,'group-Chest'); await click(pg,'next-pick'); await click(pg,'open-5'); await click(pg,'open-6')
            ok(await shows(pg,'6'), f'{size} flow to stats shows {await cur(pg)}')
            await pg.go_back(); await pg.wait_for_timeout(400); ok(await shows(pg,'5'), f'{size} browser back from stats shows {await cur(pg)}')
            # place remembers: go to the workout screen, switch away by a main button the slim app still has
            # (GYM-314 took the Leaderboard button off the bar), then come back by the Workout button.
            await goto(pg,'/muscle-group'); await click(pg,'group-Chest'); await click(pg,'next-pick'); await click(pg,'open-5'); await click(pg,'main-home'); await click(pg,'main-workout')
            ok(await shows(pg,'4'), f'{size} Workout button after leaving shows {await cur(pg)}')
            # 6 signed out, sign out, sign in
            await goto(pg,'/stats','?signedOut=1',free=True); ok(await shows(pg,'1'), f'{size} signed out address shows {await cur(pg)}')
            await pg.fill('[data-testid="email"]','test@example.com'); await pg.fill('[data-testid="password"]','a password'); await pg.wait_for_timeout(200)
            # The slim app hides the Free plan ad (GYM-314), so signing in lands on Home, not on the ad.
            ok(await click(pg,'sign-in'), f'{size} no sign in button'); ok(await shows(pg,'3'), f'{size} after sign in shows {await cur(pg)} not Home')
            # Nothing is deleted: with the switch put aside, signing in on Free still shows the ad and Continue opens Home.
            await goto(pg,'/stats','?signedOut=1',free=True,slim_off=True); ok(await shows(pg,'1'), f'{size} signed out address with ?slim=off shows {await cur(pg)}')
            await pg.fill('[data-testid="email"]','test@example.com'); await pg.fill('[data-testid="password"]','a password'); await pg.wait_for_timeout(200)
            ok(await click(pg,'sign-in'), f'{size} no sign in button with ?slim=off'); ok(await shows(pg,'2'), f'{size} after sign in (Free, ?slim=off) shows {await cur(pg)}')
            ok(await click(pg,'ad-continue'), f'{size} no continue'); ok(await shows(pg,'3'), f'{size} after ad shows {await cur(pg)}')
            # 7 long name, no sideways scroll
            await goto(pg,'/profile','?name=AVeryLongProfileNameThatGoesOnAndOnForever%231234')
            ok(await pg.evaluate("document.documentElement.scrollWidth<=innerWidth"), f'{size} sideways scroll with a long name')
            # 8 keyboard: Enter works on a main button and a menu line; covered parts are out of reach
            await goto(pg,'/stats'); await pg.focus('[data-testid="main-muscle"] >> visible=true'); await pg.keyboard.press('Enter'); ok(await shows(pg,'14'), f'{size} Enter on Muscle group shows {await cur(pg)}')
            await goto(pg,'/stats')
            if size!='desktop': await click(pg,'menu-button')
            await pg.focus('[data-testid="line-profile"] >> visible=true'); await pg.keyboard.press('Enter'); ok(await shows(pg,'9'), f'{size} Enter on the Profile line shows {await cur(pg)}')
            await goto(pg,'/stats'); await click(pg,'menu-button' if size!='desktop' else 'account-chip'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
            ok(not await vis(pg,'screen-13') and await shows(pg,'6'), f'{size} Escape did not close the menu')
            await goto(pg,'/stats'); await click(pg,'menu-button' if size!='desktop' else 'account-chip')
            reach=set()
            for i in range(40):
                await pg.keyboard.press('Tab'); reach.add(await pg.evaluate("document.activeElement&&document.activeElement.closest('[inert]')?'INERT':(document.activeElement.dataset.testid||document.activeElement.tagName)"))
            ok('INERT' not in reach and not any(r.startswith('main-') or r in('back-button','profile-button','open-7') for r in reach), f'{size} Tab reaches behind the menu: {sorted(reach)}')
            for sheet in ('/search-exercises','/weight-class','/consent'):
                await goto(pg,sheet,slim_off=sheet in('/weight-class','/consent')); reach=set()
                for i in range(30):
                    await pg.keyboard.press('Tab'); reach.add(await pg.evaluate("document.activeElement.dataset.testid||document.activeElement.tagName"))
                ok(not any(r.startswith(('main-','line-')) or r in('menu-button','profile-button','back-button','wordmark','account-chip') for r in reach), f'{size} Tab reaches the covered frame on {sheet}: {sorted(reach)}')
            await goto(pg,'/consent',slim_off=True); ok(not await vis(pg,'sheet-close'), f'{size} consent has a Close button')
            await goto(pg,'/developer','?developer=0',slim_off=True); ok(await shows(pg,'3'), f'{size} developer panel opens for a non developer: {await cur(pg)}')
            await goto(pg,'/nope'); ok(await vis(pg,'screen-not-found'), f'{size} made-up address has no not-found page'); await click(pg,'not-found-home'); ok(await shows(pg,'3'), f'{size} not-found Home button shows {await cur(pg)}')
            if size=='phone':
                for (ww,hh) in ((844,390),(640,360),(360,640)):
                    await pg.set_viewport_size({'width':ww,'height':hh}); await goto(pg,'/workout-settings')
                    ok(await vis(pg,'bottom-bar') and not await vis(pg,'rail'), f'phone {ww}x{hh} has no bottom bar')
                    cut=await pg.evaluate("""()=>[...document.querySelectorAll('[data-testid^="main-"] [dir], [data-testid="top-bar"] [dir]')].filter(e=>e.getBoundingClientRect().width>0&&(e.scrollWidth>e.clientWidth+0.5||e.scrollHeight>e.clientHeight+0.5)).map(e=>e.innerText)""")
                    ok(not cut, f'phone {ww}x{hh} text cut off: {cut}')
                    ok(await pg.evaluate("[...document.querySelectorAll('[data-testid^=\"main-\"],[data-testid=\"profile-button\"],[data-testid=\"menu-button\"]')].every(e=>{const r=e.getBoundingClientRect();return r.width==0||(r.bottom<=innerHeight+0.5&&r.right<=innerWidth+0.5)})"), f'phone {ww}x{hh} a frame button is off screen')
                await pg.set_viewport_size({'width':w,'height':h})
        ok(not errs, f'{size} console errors {errs[:3]}')
        await b.close()
async def main():
    size=sys.argv[1]; reps=int(sys.argv[2]) if len(sys.argv)>2 else 1
    await run(size,reps)
    print(json.dumps({'size':size,'reps':reps,'checks':checks,'fails':fails},indent=1))
asyncio.run(main())
