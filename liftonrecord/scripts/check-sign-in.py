"""Checks the Sign in screen (GYM-03, GYM-97, GYM-101, GYM-107, GYM-110, GYM-111, GYM-93, GYM-227, GYM-228) in a real
browser: every button and box, every message that needs no server, the Create account step (email, password,
the rule under it, the 13 or older box), the Forgot password step (email, Send reset link), the email carried
between steps, Back, the password rule, the profile name step, and the test-only box.

Build a TEST build of the web app and serve it, then run once per size with how many times to repeat:
    EXPO_PUBLIC_TEST_BUILD=1 npx expo export -p web && npx expo serve --port 8082
    python3 scripts/check-sign-in.py phone 10
For the production check (no test-only box) build WITHOUT the flag, serve on 8082 and run:
    npx expo export -p web && npx expo serve --port 8082
    python3 scripts/check-sign-in.py phone 1 prod
Needs Python with Playwright and Chrome. Prints the number of checks and every failure.
"""
import os
import asyncio,sys,json,re
from playwright.async_api import async_playwright
SIZES={'phone':(390,844),'narrow':(360,780),'tablet':(1024,768),'desktop':(1440,900),'w600':(600,900),'w640':(640,900),'w768':(768,1024),'w920':(920,800),'w1025':(1025,800)}
fails=[];checks=0
def ok(c,msg):
    global checks; checks+=1
    if not c: fails.append(msg)
T=lambda t:f'[data-testid="{t}"]'
async def msg(pg,t='sign-in-message'):
    return (await pg.inner_text(T(t))).strip()
async def focused(pg):
    return await pg.evaluate("document.activeElement && document.activeElement.getAttribute('data-testid')")
# Everyone is Pro for now (GYM-289), so the checks that expect the Free plan's ad open with FREE_Q, ?plan=free (#936).
# The slim app (GYM-314) also hides the ad screen, so sign in lands on Home; ?slim=off puts that switch aside for
# the page, the way every other check of a hidden area does, so the Free plan's ad landing is still checked and
# nothing was deleted. Test and development builds only: ?slim=off does not exist in a release build.
FREE_Q='?signedOut=1&plan=free&slim=off'
async def fresh(pg,base,q='?signedOut=1'):
    await pg.goto(base+'/sign-in'+q,wait_until='networkidle'); await pg.wait_for_selector(T('sign-in'),timeout=8000); await pg.wait_for_timeout(300)
async def fill(pg,e=None,p=None):
    if e is not None: await pg.fill(T('email'),e)
    if p is not None: await pg.fill(T('password'),p)
async def click(pg,t):
    await pg.click(T(t)+' >> visible=true'); await pg.wait_for_timeout(250)
async def seen(pg,t,wait=3000):
    try:
        await pg.wait_for_selector(T(t),state='visible',timeout=wait); return True
    except Exception: return False
async def on(pg,path,wait=4000):
    waited=0
    while waited<=wait:
        if await pg.evaluate("location.pathname")==path: return True
        await pg.wait_for_timeout(150); waited+=150
    return False
async def layout(pg,size,label):
    """Nothing sideways, no text cut off, the main button has room."""
    ok(await pg.evaluate("document.documentElement.scrollWidth<=innerWidth"), f'{size} {label} sideways scroll')
    cut=await pg.evaluate("""()=>[...document.querySelectorAll('div,span')].filter(e=>e.children.length===0&&e.textContent.trim()&&e.scrollWidth>e.clientWidth+1&&e.clientWidth>0).map(e=>e.textContent.trim())""")
    ok(not cut, f'{size} {label} text cut off: {cut}')
async def width(pg,t):
    return await pg.evaluate(f"document.querySelector('[data-testid=\"{t}\"]').getBoundingClientRect().width")
async def to_create(pg,email,pw,tick=True,submit=True):
    """From the sign-in form: type the email there, open Create account, then the password and the box."""
    if email is not None: await fill(pg,email)
    await click(pg,'create-account'); await seen(pg,'create-account-step')
    if pw is not None: await pg.fill(T('signup-password'),pw)
    if tick: await click(pg,'age-ok')
    if submit: await click(pg,'create-account-submit')
async def run(size,reps,mode):
    base=os.environ.get('GYM_BASE', 'http://localhost:8082')
    w,h=SIZES[size]
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome',args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':w,'height':h})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        for rep in range(reps):
            await fresh(pg,base,FREE_Q)
            # 1 every control is on the screen, nothing sideways
            for t in ['tagline','continue-apple','continue-google','continue-facebook','email','password','forgot-password','sign-in','create-account','email-link']:
                ok(await pg.is_visible(T(t)+' >> visible=true'), f'{size} {t} not visible')
            ok(await pg.evaluate("document.documentElement.scrollWidth<=innerWidth"), f'{size} sideways scroll')
            # every piece of text fits in its box
            cut=await pg.evaluate("""()=>[...document.querySelectorAll('div,span')].filter(e=>e.children.length===0&&e.textContent.trim()&&e.scrollWidth>e.clientWidth+1&&e.clientWidth>0).map(e=>e.textContent.trim())""")
            ok(not cut, f'{size} text cut off: {cut}')
            # the form has room at every width (the tablet layout once squeezed it to 48 wide at 600)
            bw=await pg.evaluate("document.querySelector('[data-testid=\"sign-in\"]').getBoundingClientRect().width")
            ok(bw>=240, f'{size} Sign in button only {bw} wide')
            labs=await pg.evaluate("[...document.querySelectorAll('[data-testid^=\"continue-\"]')].map(e=>e.innerText.trim())")
            ok(labs==['Continue with Apple','Continue with Google','Continue with Facebook'], f'{size} continue labels {labs}')
            # the 13 or older box moved to the Create account step (GYM-227)
            ok(not await pg.is_visible(T('age-ok')), f'{size} 13 or older box still on the sign-in form')
            ok(not await pg.is_visible(T('create-account-step')) and not await pg.is_visible(T('forgot-password-step')), f'{size} a step shows on a fresh Sign in')
            # the tick box works from the keyboard, with its state set (on the Create account step)
            await click(pg,'create-account'); await seen(pg,'age-ok')
            await pg.focus(T('age-ok'))
            ok(await pg.get_attribute(T('age-ok'),'aria-checked')=='false', f'{size} tick box aria-checked before')
            await pg.keyboard.press('Space'); await pg.wait_for_timeout(150)
            ok(await pg.get_attribute(T('age-ok'),'aria-checked')=='true', f'{size} Space does not tick the box')
            await pg.keyboard.press('Space'); await pg.wait_for_timeout(150)
            ok(await pg.get_attribute(T('age-ok'),'aria-checked')=='false', f'{size} Space does not untick the box')
            await click(pg,'create-account-back'); await seen(pg,'sign-in')
            tag=await pg.inner_text(T('tagline'))
            ok(tag.startswith('Every exercise, animated in 3D.'), f'{size} tagline {tag!r}')
            ok(("Log your sets and see what's working." in tag)==(size in('phone','narrow') or int(SIZES[size][0])<600), f'{size} tagline wrong length {tag!r}')
            if size in('tablet','desktop'): ok('See which muscles work' in await pg.inner_text('body'), f'{size} no smaller line under the tagline')
            ok(await pg.get_attribute(T('email'),'placeholder')=='you@example.com', f'{size} email hint')
            ok(await pg.get_attribute(T('password'),'placeholder')=='Your password', f'{size} password hint')
            ok(await pg.get_attribute(T('password'),'type')=='password', f'{size} password letters not hidden')
            # test only box
            box=await pg.is_visible(T('test-box'))
            ok(box==(mode!='prod'), f'{size} test box visible={box} in mode {mode}')
            if mode=='prod':
                ok(not await pg.is_visible(T('test-new-session')) and not await pg.is_visible(T('test-current-session')), f'{size} test buttons in a production build')
                continue
            # 2 checks on Sign in
            await click(pg,'sign-in'); ok(await msg(pg)=='Enter your email first.', f'{size} empty email: {await msg(pg)!r}'); ok(await focused(pg)=='email', f'{size} empty email focus {await focused(pg)}')
            await fill(pg,'nope'); await click(pg,'sign-in'); ok(await msg(pg)=='Enter a correct email address.', f'{size} bad email: {await msg(pg)!r}')
            await fill(pg,'a@b'); await click(pg,'sign-in'); ok(await msg(pg)=='Enter a correct email address.', f'{size} email without dot: {await msg(pg)!r}')
            await fill(pg,'a b@c.com'); await click(pg,'sign-in'); ok(await msg(pg)=='Enter a correct email address.', f'{size} email with space: {await msg(pg)!r}')
            await fill(pg,'me@example.com',''); await click(pg,'sign-in'); ok(await msg(pg)=='Enter your password.', f'{size} empty password: {await msg(pg)!r}'); ok(await focused(pg)=='password', f'{size} empty password focus')
            ok(await pg.evaluate("location.pathname")=='/sign-in', f'{size} left Sign in on a failed check')
            # sign in works, Free sees the ad
            await fill(pg,'me@example.com','whatever'); await click(pg,'sign-in'); ok(await on(pg,'/ad'), f'{size} Free sign in went to {await pg.evaluate("location.pathname")}')
            # Pro goes to Home
            await fresh(pg,base,'?signedOut=1&plan=pro'); await fill(pg,'me@example.com','whatever'); await click(pg,'sign-in'); ok(await on(pg,'/'), f'{size} Pro sign in went to {await pg.evaluate("location.pathname")}')
            # the default, with no plan in the address, is everyone Pro: sign in goes straight to Home, no ad (GYM-289.1)
            await fresh(pg,base,'?signedOut=1'); await fill(pg,'me@example.com','whatever'); await click(pg,'sign-in'); ok(await on(pg,'/'), f'{size} default (everyone Pro) sign in went to {await pg.evaluate("location.pathname")}')
            # Enter in the password box signs in
            await fresh(pg,base,FREE_Q); await fill(pg,'me@example.com','whatever'); await pg.press(T('password'),'Enter'); ok(await on(pg,'/ad'), f'{size} Enter in password went to {await pg.evaluate("location.pathname")}')
            await fresh(pg,base); await fill(pg,'me@example.com',''); await pg.press(T('email'),'Enter'); ok(await msg(pg)=='Enter your password.', f'{size} Enter in email with empty password {await msg(pg)!r}'); await pg.wait_for_timeout(200); ok(await focused(pg)=='password', f'{size} Enter in email focus {await focused(pg)}')
            await fresh(pg,base); await fill(pg,'bad',''); await pg.press(T('email'),'Enter'); await pg.wait_for_timeout(200); ok(await focused(pg)=='email', f'{size} Enter with a bad email left the cursor in {await focused(pg)}')
            await fresh(pg,base,FREE_Q); await fill(pg,'me@example.com','whatever'); await pg.press(T('email'),'Enter'); ok(await on(pg,'/ad'), f'{size} Enter in email went to {await pg.evaluate("location.pathname")}')
            await fresh(pg,base); await fill(pg,'me@example.com',''); await pg.press(T('password'),'Enter'); ok(await msg(pg)=='Enter your password.', f'{size} Enter with empty password {await msg(pg)!r}')
            # 3 Forgot password opens its own step (GYM-228)
            await fresh(pg,base); await click(pg,'forgot-password')
            ok(await seen(pg,'forgot-password-step'), f'{size} Forgot password did not open its step')
            ok(not await pg.is_visible(T('sign-in')), f'{size} Sign in button still showing on Forgot password')
            ok(await pg.evaluate("location.pathname")=='/sign-in', f'{size} forgot step changed the address')
            for t in ['forgot-email','forgot-send','forgot-back']:
                ok(await pg.is_visible(T(t)), f'{size} forgot {t} not visible')
            heads=await pg.evaluate("[...document.querySelectorAll('[role=\"heading\"]')].filter(e=>e.offsetParent).map(e=>e.innerText.trim())")
            ok('Forgot password' in heads, f'{size} forgot heading {heads}')
            ok(await pg.get_attribute(T('forgot-email'),'aria-label')=='Email', f'{size} forgot email label')
            ok((await pg.inner_text(T('forgot-send'))).strip()=='Send reset link', f'{size} forgot button {await pg.inner_text(T("forgot-send"))!r}')
            ok(await pg.get_attribute(T('forgot-password-message'),'aria-live')=='polite', f'{size} forgot message not read out')
            await pg.wait_for_timeout(200); ok(await focused(pg)=='forgot-email', f'{size} forgot focus {await focused(pg)}')
            await layout(pg,size,'forgot'); bw=await width(pg,'forgot-send'); ok(bw>=240, f'{size} Send reset link only {bw} wide')
            await click(pg,'forgot-send'); ok(await msg(pg,'forgot-password-message')=='Enter your email first.', f'{size} forgot empty {await msg(pg,"forgot-password-message")!r}'); ok(await focused(pg)=='forgot-email', f'{size} forgot empty focus')
            await pg.fill(T('forgot-email'),'bad'); await click(pg,'forgot-send'); ok(await msg(pg,'forgot-password-message')=='Enter a correct email address.', f'{size} forgot bad {await msg(pg,"forgot-password-message")!r}')
            await pg.fill(T('forgot-email'),'me@example.com'); await click(pg,'forgot-send'); ok((await msg(pg,'forgot-password-message')).startswith('Check your email for a link to set a new password.'), f'{size} forgot ok {await msg(pg,"forgot-password-message")!r}')
            ok('Stand-in' in await msg(pg,'forgot-password-message'), f'{size} forgot stand-in note missing')
            await pg.fill(T('forgot-email'),'other@example.com'); await pg.press(T('forgot-email'),'Enter'); ok((await msg(pg,'forgot-password-message')).startswith('Check your email for a link'), f'{size} Enter in forgot email {await msg(pg,"forgot-password-message")!r}')
            ok(await pg.evaluate("location.pathname")=='/sign-in', f'{size} forgot left screen')
            # Back returns to the sign-in form with the email typed on the step
            await click(pg,'forgot-back'); ok(await seen(pg,'sign-in'), f'{size} forgot Back did not show Sign in')
            ok(not await pg.is_visible(T('forgot-password-step')), f'{size} forgot step still showing after Back')
            await pg.wait_for_timeout(150); ok(await focused(pg)=='email', f'{size} focus after forgot Back on {await focused(pg)}')
            ok(await pg.input_value(T('email'))=='other@example.com', f'{size} email not carried back from forgot: {await pg.input_value(T("email"))!r}')
            # the email typed on the sign-in form is there on Forgot password
            await fresh(pg,base); await fill(pg,'carry@example.com'); await click(pg,'forgot-password'); await seen(pg,'forgot-email')
            ok(await pg.input_value(T('forgot-email'))=='carry@example.com', f'{size} email not carried to forgot: {await pg.input_value(T("forgot-email"))!r}')
            # 4 email me a sign in link
            await fresh(pg,base); await click(pg,'email-link'); ok(await msg(pg)=='Enter your email first.', f'{size} link empty {await msg(pg)!r}')
            await fill(pg,'bad'); await click(pg,'email-link'); ok(await msg(pg)=='Enter a correct email address.', f'{size} link bad {await msg(pg)!r}')
            await fill(pg,'me@example.com'); await click(pg,'email-link'); ok((await msg(pg)).startswith('Check your email for a sign-in link.'), f'{size} link ok {await msg(pg)!r}')
            ok(await pg.evaluate("location.pathname")=='/sign-in', f'{size} link left screen')
            # GYM-107: 20 seconds before another link to the same email; the button counts down, the message stays
            lab=(await pg.inner_text(T('email-link'))).strip()
            ok(re.fullmatch(r'Send again in (1\d|20) seconds',lab) is not None, f'{size} link wait label {lab!r}')
            ok(await pg.get_attribute(T('email-link'),'aria-disabled')=='true', f'{size} link button not greyed out during the wait')
            await pg.click(T('email-link'),force=True); await pg.wait_for_timeout(200)
            ok((await msg(pg)).startswith('Check your email for a sign-in link.'), f'{size} link message gone during the wait {await msg(pg)!r}')
            await fill(pg,'other@example.com'); await pg.wait_for_timeout(400)
            ok((await pg.inner_text(T('email-link'))).strip()=='Email me a sign-in link', f'{size} another email still waits')
            await fill(pg,' ME@example.com'); await pg.wait_for_timeout(400)
            ok((await pg.inner_text(T('email-link'))).strip().startswith('Send again in'), f'{size} capital letters skipped the wait')
            await pg.wait_for_timeout(20500)
            ok((await pg.inner_text(T('email-link'))).strip()=='Email me a sign-in link', f'{size} link button not back after 20 seconds: {await pg.inner_text(T("email-link"))!r}')
            await click(pg,'email-link'); ok((await pg.inner_text(T('email-link'))).strip().startswith('Send again in'), f'{size} second link did not start a new wait')
            # 5 Apple, Google, Facebook
            for t,n in [('continue-apple','Apple'),('continue-google','Google'),('continue-facebook','Facebook')]:
                await click(pg,t); ok(f'Continue with {n}' in await msg(pg), f'{size} {t} note {await msg(pg)!r}'); ok(await pg.evaluate("location.pathname")=='/sign-in', f'{size} {t} left screen')
            # 6 Create account opens its own step (GYM-227): email carried over, password rule, the age box
            await fresh(pg,base); await fill(pg,'new@example.com','typed on sign in'); await click(pg,'create-account')
            ok(await seen(pg,'create-account-step'), f'{size} Create account did not open its step')
            ok(not await pg.is_visible(T('sign-in')), f'{size} Sign in button still showing on Create account')
            ok(await pg.evaluate("location.pathname")=='/sign-in', f'{size} create step changed the address')
            for t in ['signup-email','signup-password','signup-password-rule','age-ok','create-account-submit','create-account-back']:
                ok(await pg.is_visible(T(t)), f'{size} create {t} not visible')
            heads=await pg.evaluate("[...document.querySelectorAll('[role=\"heading\"]')].filter(e=>e.offsetParent).map(e=>e.innerText.trim())")
            ok('Create account' in heads, f'{size} create heading {heads}')
            ok(await pg.input_value(T('signup-email'))=='new@example.com', f'{size} email not carried to create: {await pg.input_value(T("signup-email"))!r}')
            ok(await pg.input_value(T('signup-password'))=='', f'{size} sign-in password carried into Create account')
            ok(await pg.get_attribute(T('signup-password'),'type')=='password', f'{size} create password letters not hidden')
            ok(await pg.get_attribute(T('signup-email'),'aria-label')=='Email' and await pg.get_attribute(T('signup-password'),'aria-label')=='Password', f'{size} create box labels')
            ok((await pg.inner_text(T('signup-password-rule'))).strip()=='At least 12 characters, with a letter, a number and a symbol.', f'{size} rule hint {await pg.inner_text(T("signup-password-rule"))!r}')
            ok((await pg.inner_text(T('create-account-submit'))).strip()=='Create account', f'{size} create button {await pg.inner_text(T("create-account-submit"))!r}')
            ok(await pg.get_attribute(T('age-ok'),'aria-checked')=='false', f'{size} age box starts ticked')
            ok(await pg.get_attribute(T('create-account-message'),'aria-live')=='polite', f'{size} create message not read out')
            await pg.wait_for_timeout(200); ok(await focused(pg)=='signup-password', f'{size} create focus with a good email {await focused(pg)}')
            await layout(pg,size,'create'); bw=await width(pg,'create-account-submit'); ok(bw>=240, f'{size} Create account button only {bw} wide')
            cases=[('Short1!','The password needs at least 12 characters.'),
                   ('abcdefghijkl!','The password needs a number.'),
                   ('abcdefghijkl1','The password needs a symbol.'),
                   ('123456789012!','The password needs a letter.'),
                   ('abcdefghijk','The password needs at least 12 characters, a number and a symbol.'),
                   ('','Enter your password.')]
            await click(pg,'age-ok')
            for pw,expect in cases:
                await pg.fill(T('signup-password'),pw); await click(pg,'create-account-submit'); ok(await msg(pg,'create-account-message')==expect, f'{size} rule {pw!r}: {await msg(pg,"create-account-message")!r} not {expect!r}')
                ok(await focused(pg)=='signup-password', f'{size} rule {pw!r} focus {await focused(pg)}')
                ok(not await pg.is_visible(T('profile-name-step')), f'{size} account made with {pw!r}')
            await pg.fill(T('signup-email'),''); await click(pg,'create-account-submit'); ok(await msg(pg,'create-account-message')=='Enter your email first.', f'{size} create empty email {await msg(pg,"create-account-message")!r}'); ok(await focused(pg)=='signup-email', f'{size} create empty email focus')
            await pg.fill(T('signup-email'),'nope'); await click(pg,'create-account-submit'); ok(await msg(pg,'create-account-message')=='Enter a correct email address.', f'{size} create bad email {await msg(pg,"create-account-message")!r}')
            # Enter in the email box moves to the password box
            await pg.fill(T('signup-email'),'new2@example.com'); await pg.press(T('signup-email'),'Enter'); await pg.wait_for_timeout(150); ok(await focused(pg)=='signup-password', f'{size} Enter in create email went to {await focused(pg)}')
            # Back returns with the email typed on the step; the rule is not checked on Sign in
            await click(pg,'create-account-back'); ok(await seen(pg,'sign-in'), f'{size} create Back did not show Sign in')
            ok(not await pg.is_visible(T('create-account-step')), f'{size} create step still showing after Back')
            await pg.wait_for_timeout(150); ok(await focused(pg)=='email', f'{size} focus after create Back on {await focused(pg)}')
            ok(await pg.input_value(T('email'))=='new2@example.com', f'{size} email not carried back from create: {await pg.input_value(T("email"))!r}')
            await fill(pg,None,'x'); await click(pg,'sign-in'); ok(await on(pg,'/'), f'{size} short password refused on Sign in (default, everyone Pro, goes Home)')
            # a fresh Create account with no email: the cursor starts in the email box
            await fresh(pg,base); await click(pg,'create-account'); await seen(pg,'signup-email'); await pg.wait_for_timeout(200)
            ok(await focused(pg)=='signup-email', f'{size} create focus with no email {await focused(pg)}')
            await click(pg,'create-account-back')
            # 6b the web browser's own back button closes the step instead of leaving Sign in (GYM-227): the step is in
            # the address (?step=create, ?step=forgot); forward opens it again; Back (the link) adds no entry
            q="location.pathname+location.search"
            await fresh(pg,base); await fill(pg,'web@example.com')
            await click(pg,'create-account'); await seen(pg,'create-account-step'); n0=await pg.evaluate('history.length')
            ok(await pg.evaluate(q)=='/sign-in?signedOut=1&step=create', f'{size} create address {await pg.evaluate(q)!r}')
            await pg.fill(T('signup-email'),'web2@example.com')
            await pg.go_back(); await pg.wait_for_timeout(400)
            ok(await seen(pg,'sign-in-step'), f'{size} browser back did not show the sign-in form')
            ok(not await pg.is_visible(T('create-account-step')), f'{size} create step still showing after browser back')
            ok(await pg.evaluate(q)=='/sign-in?signedOut=1', f'{size} address after browser back {await pg.evaluate(q)!r}')
            ok(await pg.input_value(T('email'))=='web2@example.com', f'{size} email not carried back by browser back: {await pg.input_value(T("email"))!r}')
            ok(await focused(pg)=='email', f'{size} focus after browser back on {await focused(pg)}')
            await pg.go_forward(); await pg.wait_for_timeout(400)
            ok(await seen(pg,'create-account-step'), f'{size} browser forward did not open Create account again')
            await click(pg,'create-account-back'); await pg.wait_for_timeout(300)
            ok(await seen(pg,'sign-in-step') and await pg.evaluate(q)=='/sign-in?signedOut=1', f'{size} Back link after forward: {await pg.evaluate(q)!r}')
            await click(pg,'forgot-password'); await seen(pg,'forgot-password-step')
            ok(await pg.evaluate(q)=='/sign-in?signedOut=1&step=forgot', f'{size} forgot address {await pg.evaluate(q)!r}')
            await pg.go_back(); await pg.wait_for_timeout(400)
            ok(await seen(pg,'sign-in-step') and not await pg.is_visible(T('forgot-password-step')), f'{size} browser back did not close Forgot password')
            ok(await pg.evaluate(q)=='/sign-in?signedOut=1', f'{size} address after back from forgot {await pg.evaluate(q)!r}')
            ok(await focused(pg)=='email', f'{size} focus after browser back from forgot on {await focused(pg)}')
            await click(pg,'forgot-password'); await seen(pg,'forgot-password-step'); await click(pg,'forgot-back'); await pg.wait_for_timeout(300)
            ok(await pg.evaluate('history.length')==n0, f'{size} history grew to {await pg.evaluate("history.length")} from {n0} (one step entry expected)')
            # a step in the address from the start (a reload or a link) opens it; Back only takes it out of the address
            await pg.goto(base+'/sign-in?signedOut=1&step=forgot',wait_until='networkidle'); await pg.wait_for_timeout(300)
            ok(await seen(pg,'forgot-password-step'), f'{size} ?step=forgot did not open Forgot password')
            n1=await pg.evaluate('history.length'); await click(pg,'forgot-back'); await pg.wait_for_timeout(300)
            ok(await seen(pg,'sign-in-step') and await pg.evaluate(q)=='/sign-in?signedOut=1' and await pg.evaluate('history.length')==n1, f'{size} Back from a linked step: {await pg.evaluate(q)!r}')
            await pg.goto(base+'/sign-in?signedOut=1&step=create',wait_until='networkidle'); await pg.wait_for_timeout(300)
            ok(await seen(pg,'create-account-step'), f'{size} ?step=create did not open Create account')
            # after a new account the step leaves the address, so browser back from Home does not reopen it
            await fresh(pg,base); await to_create(pg,'new@example.com','abcdefghijkl1!'); await seen(pg,'profile-name-step'); await pg.wait_for_timeout(300)
            ok(await pg.evaluate(q)=='/sign-in?signedOut=1', f'{size} address on the name step {await pg.evaluate(q)!r}')
            await fresh(pg,base); await to_create(pg,'new@example.com','abcdefghijkl1!',tick=False); ok(await msg(pg,'create-account-message')=='Tick the box to say you are 13 or older.', f'{size} no tick {await msg(pg,"create-account-message")!r}')
            ok(not await pg.is_visible(T('profile-name-step')), f'{size} account made without the tick')
            # Enter in the password box creates the account
            await click(pg,'age-ok'); await pg.press(T('signup-password'),'Enter'); ok(await seen(pg,'profile-name-step'), f'{size} Enter in create password did not create the account')
            # capitals only and small only both pass
            for pw in ['ABCDEFGHIJKL1!','abcdefghijkl1!','AbCdEfGhIjKl1!','exactly12ch1!']:
                await fresh(pg,base); await to_create(pg,'new@example.com',pw)
                okk=await seen(pg,'profile-name-step'); ok(okk, f'{size} rule refused {pw!r}: {(await msg(pg,"create-account-message")) if not okk else ""!r}')
            # 7 profile name step
            ok(await seen(pg,'profile-name'), f'{size} no profile name box')
            names=[('','Pick a name of at least 2 characters.'),('a','Pick a name of at least 2 characters.'),('x'*25,'Pick a name of 24 characters or fewer.'),('bad<name','Use only letters, numbers, spaces and underscores.'),('Admin','That name is reserved. Pick another.'),('ad_min','That name is reserved. Pick another.'),('Support','That name is reserved. Pick another.'),('gymbro','That name is reserved. Pick another.'),('Lift On Record','That name is reserved. Pick another.'),('Shithead','That name is not allowed. Pick another.')]
            for n,expect in names:
                await pg.fill(T('profile-name'),n); await click(pg,'profile-name-continue'); ok(await msg(pg,'profile-name-message')==expect, f'{size} name {n!r}: {await msg(pg,"profile-name-message")!r}')
                ok(await pg.evaluate("location.pathname")=='/sign-in', f'{size} bad name {n!r} moved on')
            # Back goes to Sign in, and the name step can be reached again
            await click(pg,'profile-name-back')
            ok(await seen(pg,'sign-in'), f'{size} Back did not show Sign in')
            ok(not await pg.is_visible(T('profile-name-step')), f'{size} name step still showing after Back')
            await to_create(pg,'new@example.com','abcdefghijkl1!')
            ok(await seen(pg,'profile-name-step'), f'{size} name step not reachable again after Back')
            await pg.fill(T('profile-name'),'x'*24); await click(pg,'profile-name-continue'); ok(await on(pg,'/'), f'{size} 24 character name refused')
            await fresh(pg,base); await to_create(pg,'new@example.com','abcdefghijkl1!')
            await pg.fill(T('profile-name'),'Big Oso_1'); await pg.press(T('profile-name'),'Enter')
            ok(await on(pg,'/'), f'{size} new user went to {await pg.evaluate("location.pathname")} (Home, no ad, expected)')
            # the name and a number show on the Menu
            await pg.goto(base+'/menu'); await pg.wait_for_timeout(600)
            # a fresh load resets the stand-in session, so look at it in the same page by opening the Menu from Home instead
            await fresh(pg,base); await to_create(pg,'new@example.com','abcdefghijkl1!')
            await pg.fill(T('profile-name'),'Big Oso_1'); await click(pg,'profile-name-continue'); await on(pg,'/')
            if size not in('desktop','w1025'): await click(pg,'menu-button')  # on a computer the side menu already shows the name
            await pg.wait_for_timeout(500)
            body=await pg.inner_text('body')
            ok(re.search(r'Big Oso_1#\d{1,4}',body) is not None, f'{size} profile name with number not in the Menu: {body[:80]!r}')
            # 8 test only buttons
            await fresh(pg,base); await click(pg,'test-new-session'); ok(await on(pg,'/'), f'{size} test new session went to {await pg.evaluate("location.pathname")}')
            await click(pg,'main-workout'); ok(await on(pg,'/pick-exercises'), f'{size} new session Workout opened {await pg.evaluate("location.pathname")}')
            await fresh(pg,base); await click(pg,'test-current-session'); ok(await on(pg,'/'), f'{size} test current session went to {await pg.evaluate("location.pathname")}')
            await click(pg,'main-workout'); ok(await on(pg,'/workout'), f'{size} current session Workout opened {await pg.evaluate("location.pathname")}')
            # GYM-108: a wrong email or password shows one message, keeps the email and clears the password box
            await fresh(pg,base); await fill(pg,'pat@example.com','not my password 1!'); await click(pg,'test-wrong-password')
            ok(await msg(pg)=='Email or password is not right.', f'{size} wrong password message {await msg(pg)!r}')
            ok(await pg.input_value(T('email'))=='pat@example.com', f'{size} email not kept after a wrong password')
            ok(await pg.input_value(T('password'))=='', f'{size} password box not cleared after a wrong password')
            ok(await pg.evaluate("location.pathname")=='/sign-in', f'{size} wrong password left Sign in')
            ok(await focused(pg)=='password', f'{size} wrong password focus {await focused(pg)}')
            await pg.type(T('password'),'n'); await pg.wait_for_timeout(200)
            ok(await msg(pg)=='', f'{size} wrong password message not cleared by typing {await msg(pg)!r}')
            await fresh(pg,base); await fill(pg,'nobody@example.com','any password 1!'); await click(pg,'test-wrong-password')
            ok(await msg(pg)=='Email or password is not right.', f'{size} unknown email message {await msg(pg)!r}')
            await fill(pg,'pat@example.com'); await pg.wait_for_timeout(200)
            ok(await msg(pg)=='', f'{size} wrong password message not cleared by typing the email {await msg(pg)!r}')
            # 9 signed in people are not bounced to Sign in, signed out people are
            await pg.goto(base+'/stats?signedOut=1'); await pg.wait_for_timeout(800); ok(await pg.evaluate("location.pathname")=='/sign-in', f'{size} signed out stats went to {await pg.evaluate("location.pathname")}')
        ok(not errs, f'{size} page errors: {errs[:3]}')
        await b.close()
mode=sys.argv[3] if len(sys.argv)>3 else 'test'
asyncio.run(run(sys.argv[1],int(sys.argv[2]),mode))
print(json.dumps({'size':sys.argv[1],'mode':mode,'reps':int(sys.argv[2]),'checks':checks,'fails':fails[:40],'fail_count':len(fails)},indent=1))
