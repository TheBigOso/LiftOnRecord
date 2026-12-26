"""Walks from sign in to the Workout page on an emulator, by test id, and prints the crash if the app closes."""
import base64, io, re, subprocess, sys, time
from PIL import Image
T0 = time.time()
_print = print
def print(*a): _print(f'[{time.time() - T0:4.0f}s]', *a, flush=True)
APP = 'com.liftonrecord.test'
def sh(*a, t=90): return subprocess.run(['adb', *a], capture_output=True, text=True, timeout=t).stdout
def alive(): return bool(sh('shell', 'pidof', APP).strip()) and f'ANR in {APP}' not in sh('logcat', '-d', '-s', 'ActivityManager:E')
def nodes():
    t0 = time.time()
    for _ in range(3):  # a moving 3D figure can stop Android giving a reading: never fall back on an old one
        sh('shell', 'rm', '-f', '/sdcard/u.xml'); said = sh('shell', 'uiautomator', 'dump', '/sdcard/u.xml'); x = sh('shell', 'cat', '/sdcard/u.xml')
        if '<node' in x: break
        print('no reading:', said.strip()[:120]); alive() or crash('reading the screen')
    if time.time() - t0 > 6: print(f'slow reading {time.time() - t0:.0f} s')
    out = []
    for n in re.findall(r'<node [^>]*>', x):
        g = lambda k: (re.search(rf' {k}="([^"]*)"', n) or [0, ''])[1]
        b = list(map(int, re.findall(r'\d+', g('bounds'))))
        if len(b) == 4 and b[2] > b[0] and b[3] > b[1]: out.append((g('resource-id'), g('text') or g('content-desc'), b))
    wait = next((b for r, t, b in out if r == 'android:id/aerr_wait'), None)
    if wait:  # Android's "isn't responding" box. Say whose it is: one about our own app is a real failure.
        title = next((t for r, t, b in out if r == 'android:id/alertTitle'), ''); print('box on screen:', title)
        if 'Lift On Record' in title: crash('it stopped responding')
        sh('shell', 'input', 'tap', str((wait[0] + wait[2]) // 2), str((wait[1] + wait[3]) // 2)); time.sleep(4); return nodes()
    return out
def lost():
    """True when the emulator itself does not answer: then nothing can be said about the app."""
    for _ in range(4):
        if subprocess.run(['adb', 'shell', 'echo', 'here'], capture_output=True, text=True, timeout=60).stdout.strip() == 'here': return False
        time.sleep(4)
    return True
def crash(where):
    print('adb says:', subprocess.run(['adb', 'devices'], capture_output=True, text=True).stdout.split())
    if lost(): print(f'EMULATOR LOST: {where}'); sys.exit(3)
    if alive(): print(f'answered again, app still open: {where}'); return
    print('last lines:', sh('logcat', '-d', '-t', '150')[-9000:])
    print(f'== THE APP CLOSED: {where}'); print(sh('logcat', '-d', '-b', 'crash')[-7000:])
    print(sh('logcat', '-d', '-s', 'ReactNativeJS:V', 'AndroidRuntime:E', 'ReactNative:W', 'unknown:ReactNative:W', 'libc:F', 'DEBUG:F')[-7000:]); sys.exit(1)
def find(want, tries=8, scroll=False):
    for i in range(tries):
        if not alive(): crash(f'looking for {want}')
        for rid, text, b in nodes():
            if re.fullmatch(want, rid) or re.fullmatch(want, text): return rid, text, b
        if scroll and i: sh('shell', 'input', 'swipe', '540', '1700', '540', '900', '300')
        time.sleep(2)
    print('NOT FOUND', want, [(r, t[:30]) for r, t, b in nodes() if r or t][:80]); print(sh('logcat', '-d', '-s', 'ReactNativeJS:V')[-2000:]); sys.exit(2)
def tap(want, **k):
    rid, text, b = find(want, **k); sh('shell', 'input', 'tap', str((b[0] + b[2]) // 2), str((b[1] + b[3]) // 2)); print('tapped', rid or text); time.sleep(2.5)
    if not alive(): crash(f'after {want}')
def say(want, words): tap(want); sh('shell', 'input', 'text', words); sh('shell', 'input', 'keyevent', '111'); time.sleep(1)
for k in range(12):  # wait for a working emulator first; a sick one is no test of the app
    if sh('shell', 'getprop', 'sys.boot_completed').strip() == '1' and 'mCurrentFocus' in sh('shell', 'dumpsys', 'window'): break
    time.sleep(5)
sh('logcat', '-c'); sh('shell', 'am', 'start', '-n', f'{APP}/.MainActivity'); time.sleep(12)
ids = lambda: [r for r, t, b in nodes()]
if 'email' in ids(): say('email', 'a@b.co'); say('password', 'testing123'); tap('sign-in', scroll=True); time.sleep(4)
for step in ('home-start-workout', 'group-Chest', 'next-pick'): tap(step, scroll=True)
time.sleep(3)
picks = [r for r in ids() if r.startswith('ex-pick-')][:2]; print('picking', picks)
for p in picks: tap(re.escape(p), scroll=True)
tap('lets-go', scroll=True)
def shot(name):
    """A small picture in the log, since the log is the only thing that can be read back from here."""
    raw = subprocess.run(['adb', 'exec-out', 'screencap', '-p'], capture_output=True, timeout=60).stdout; open('s.png', 'wb').write(raw)
    from PIL import Image; im = Image.open('s.png').convert('RGB'); im.resize((360, im.height * 360 // im.width)).save('s.jpg', quality=55)
    d = base64.b64encode(open('s.jpg', 'rb').read()).decode(); print(f'@@{name}@@' + d + '@@end@@')
def text(want): return next((t for r, t, b in nodes() if r == want), None)
bad = []
def ok(cond, what): print(('ok   ' if cond else 'FAIL ') + what); cond or bad.append(what)
for i in range(15):
    time.sleep(2)
    if not alive(): crash(f'{2 * i + 4} s after Let\'s go to the workout')
shot('workout')
tap('exercise-star.*'); shot('starred')
first = None
def top():
    for _ in range(4): sh('shell', 'input', 'swipe', '540', '900', '540', '1900', '200')
    time.sleep(1)
find('sets-for', scroll=True); first = text('sets-for')
if 'set-weight-1' not in ids(): tap('set-1', scroll=True)
tap('set-weight-1', scroll=True); sh('shell', 'input', 'text', '135'); time.sleep(1); sh('shell', 'input', 'keyevent', '4'); time.sleep(2)
tap('set-done-1', scroll=True); find('set-numbers-1', scroll=True); print('set 1 reads', text('set-numbers-1') or text('set-1')); 
ok('135' in ((text('set-numbers-1') or '') + (text('set-1') or '')), 'set 1 keeps 135 after the keyboard is closed first'); shot('set-done')
r, t, b = find('sets-for', scroll=True); y = (b[1] + b[3]) // 2
sh('shell', 'input', 'swipe', '900', str(y), '150', str(y), '200'); time.sleep(4)
if not alive(): crash('after the swipe')
find('sets-for', scroll=True); print('exercise', first, '->', text('sets-for')); ok(text('sets-for') != first, 'a swipe left opens the next exercise')
shot('second')
r, t, b = find('model-play', scroll=True)
for _ in range(4):  # the Finish button floats over the page: bring Play up above it
    if b[3] < find('finish-workout')[2][1] - 20: break
    sh('shell', 'input', 'swipe', '540', '1500', '540', '1100', '400'); time.sleep(1.5); r, t, b = find('model-play')
print('figure button:', t); time.sleep(6); seen = ids(); shot('figure')
ok('model-player' in seen and 'model-error' not in seen and 'model-loading' not in seen, 'the 3D figure is on the page with no error and not still loading')
def figure():
    """The part of the screen the 3D figure is in, small and grey."""
    b = find('model-drag')[2]; raw = subprocess.run(['adb', 'exec-out', 'screencap', '-p'], capture_output=True, timeout=60).stdout
    return Image.open(io.BytesIO(raw)).convert('L').crop((b[0] + 20, b[1] + 20, b[2] - 20, b[3] - 20)).resize((120, 90))
still = figure(); light = sum(p > 150 for p in still.getdata()) / 10800; print(f'light part of the figure box: {light:.1%}')
ok(0.02 < light < 0.6, 'the 3D figure is really drawn, not a blank box')
box = find('model-drag')[2]  # before Play: a moving figure makes screen readings slow
x, y = (b[0] + b[2]) // 2, (b[1] + b[3]) // 2; sh('shell', 'input', 'tap', str(x), str(y))
moved = 0
for _ in range(6):
    time.sleep(1.5); raw = subprocess.run(['adb', 'exec-out', 'screencap', '-p'], capture_output=True, timeout=60).stdout
    now = Image.open(io.BytesIO(raw)).convert('L').crop((box[0] + 20, box[1] + 20, box[2] - 20, box[3] - 20)).resize((120, 90))
    moved = max(moved, sum(abs(p - q) > 25 for p, q in zip(still.getdata(), now.getdata())) / 10800)
print(f'changed after Play: {moved:.1%}'); ok(moved > 0.01, 'the 3D figure moves after Play'); shot('playing')
sh('shell', 'input', 'tap', str(x), str(y)); time.sleep(2)
for _ in range(9):
    sh('shell', 'input', 'swipe', '540', '1800', '540', '700', '250'); time.sleep(1.5)
    if not alive(): crash('scrolling down the page')
shot('bottom')
tap('finish-workout'); time.sleep(5); shot('finished')
if not alive(): crash('after Finish workout')
print(sh('logcat', '-d', '-s', 'ReactNativeJS:V')[-3000:]); print('FAILED: ' + '; '.join(bad) if bad else 'ALL PASSED'); sys.exit(1 if bad else 0)
