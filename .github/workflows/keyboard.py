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
BARS = ('finish-workout', 'lets-go', 'next-pick', 'stats-reopen', 'bottom-bar')
def tap(want, **k):
    rid, text, b = find(want, **k)
    for _ in range(8):  # still, and clear of every bar that floats over the page
        now = nodes(); again = next((x for r, t, x in now if r == rid or (not rid and t == text)), None)
        tops = [x[1] for r, t, x in now if r in BARS and x[1] > 700] if rid not in BARS + ('stats-done', 'sets-gear') and not rid.startswith('main-') else []
        if again == b and (not tops or b[3] < min(tops) - 12): break
        if again and tops and again[3] >= min(tops) - 12: sh('shell', 'input', 'swipe', '22', '1500', '22', '900', '400')
        time.sleep(1.2); rid, text, b = find(want)
    print('at', b, 'bars from', tops)
    if 1: sh('shell', 'input', 'tap', str((b[0] + b[2]) // 2), str((b[1] + b[3]) // 2)); print('tapped', rid or text); time.sleep(2.5)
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
first = None
def top():
    for _ in range(4): sh('shell', 'input', 'swipe', '540', '900', '540', '1900', '200')
    time.sleep(1)

# GYM-360: with the real keyboard up, the open set's boxes and its Set done button must sit above the keyboard.
def keyboard_top():
    """Where the keyboard starts, from Android itself, or None when it is down."""
    d = sh('shell', 'dumpsys', 'window', 'InputMethod'); d2 = sh('shell', 'dumpsys', 'input_method')
    if 'mInputShown=true' not in d2: return None
    m = re.findall(r'type=ime[^\n]*?frame=\[(\d+),(\d+)\]\[(\d+),(\d+)\]', sh('shell', 'dumpsys', 'window'))
    tops = [int(t[1]) for t in m if int(t[3]) > int(t[1])]
    return min(tops) if tops else None
def close_keyboard():
    """The phone's own way: Back closes the keyboard and nothing else."""
    if 'mInputShown=true' in sh('shell', 'dumpsys', 'input_method'): sh('shell', 'input', 'keyevent', '4')
    time.sleep(2)
def box(want): return next((b for r, t, b in nodes() if r == want), None)
last = 4
for n in (last, 1):
    r = f'set-weight-{n}'
    if box(r) is None: tap(f'set-{n}', scroll=(n == last)); time.sleep(1)
    for _ in range(6):  # as low as it goes with its weight box still in sight, like Ryan's picture
        b = box(f'set-weight-{n}'); 
        if b is None or b[3] > 1700: break
        sh('shell', 'input', 'swipe', '22', '900', '22', '1150', '500'); time.sleep(1.5)
    print(f'set {n} starts with its weight box at', box(f'set-weight-{n}'))
    for what in ('weight', 'reps'):
        tap(f'set-{what}-{n}'); time.sleep(2)
        top = keyboard_top(); b, d = box(f'set-{what}-{n}'), box(f'set-done-{n}'); print(f'set {n} {what}: keyboard top {top}, box {b}, done {d}')
        ok(top is not None, f'set {n} {what}: the real keyboard is up')
        if top:
            ok(b is not None and b[3] <= top and b[3] - b[1] > 115, f'set {n} {what}: the box is above the keyboard')
            ok(d is not None and d[3] <= top and d[3] - d[1] > 125, f'set {n} {what}: all of Set done is above the keyboard')
        shot(f'keyboard-set{n}-{what}')
        if what == 'weight': sh('shell', 'input', 'text', '145'); time.sleep(1)
    d = box(f'set-done-{n}')
    if d:
        sh('shell', 'input', 'tap', str((d[0] + d[2]) // 2), str((d[1] + d[3]) // 2)); time.sleep(2.5)
        got = text(f'set-numbers-{n}'); print('after one tap on Set done:', got, '| boxes open:', box(f'set-done-{n}'))
        ok(box(f'set-done-{n}') is None and '145' in (got or ''), f'set {n}: one tap on Set done, keyboard still up, logs 145')
    close_keyboard()
    if n == last:
        for _ in range(4): sh('shell', 'input', 'swipe', '540', '900', '540', '1900', '200')
shot('keyboard-down'); ok(box('finish-workout') is not None, 'Finish workout is back when the keyboard is down')
def check(want, name):
    """Tap one box, and see that it sits above the keyboard."""
    time.sleep(2); top = keyboard_top(); b = box(want); print(f'{name}: keyboard top {top}, box {b}')
    ok(top is not None, f'{name}: the real keyboard is up'); ok(bool(top and b and b[3] <= top and b[3] - b[1] > 115), f'{name}: the box is above the keyboard'); shot(name.replace(' ', '-'))
def up(): return 'mInputShown=true' in sh('shell', 'dumpsys', 'input_method')
def middle(want): b = find(want)[2]; return str((b[0] + b[2]) // 2), str((b[1] + b[3]) // 2)
def count(): return text('sets-count')
for _ in range(4): sh('shell', 'input', 'swipe', '22', '900', '22', '1900', '200')
time.sleep(1.5)
# Rachel's finds: the count of sets with the keyboard up. The first tap closes the keyboard, nothing is undone or lost.
tap('sets-count'); ok(up(), 'count of sets: the real keyboard is up'); sh('shell', 'input', 'tap', *middle('sets-more')); time.sleep(3)
ok(not up() and count() == '4', f'count of sets: a first tap on plus only closes the keyboard, count {count()}'); tap('sets-more'); time.sleep(2); ok(count() == '5', f'count of sets: plus then makes 5, count {count()}')
tap('sets-count'); sh('shell', 'input', 'tap', *middle('sets-fewer')); time.sleep(3); ok(not up() and count() == '5', f'count of sets: a first tap on minus only closes the keyboard, count {count()}')
tap('sets-fewer'); time.sleep(3); ok(count() == '4' , f'count of sets: minus then makes 4 and stays, count {count()}')
tap('sets-count'); sh('shell', 'input', 'text', '6'); time.sleep(1); sh('shell', 'input', 'tap', *middle('strip-next')); time.sleep(3)
ok(not up() and count() == '6', f'count of sets: a typed 6 is used, not lost, when Next is tapped, count {count()}')
tap('strip-next'); time.sleep(3); tap('strip-previous'); time.sleep(3); ok(count() == '6', f'count of sets: still 6 after Next and Previous, count {count()}')
# plus beside a set's weight with the keyboard up steps the typed number once
if box('set-weight-2') is None: tap('set-2')
tap('set-weight-2'); time.sleep(2); sh('shell', 'input', 'text', '150'); time.sleep(1.5); sh('shell', 'input', 'tap', *middle('set-weight-more-2')); time.sleep(2.5)
v = text('set-numbers-2'); print('150 typed, then plus:', v); ok(bool(re.match(r'15[0-9.]+ lb', v or '')) and not v.startswith('150 '), 'plus beside the weight adds to what was typed'); close_keyboard(); ok(text('set-numbers-2') == v, 'and it stays when the keyboard closes')
for _ in range(4): sh('shell', 'input', 'swipe', '22', '900', '22', '1900', '200')
time.sleep(1); tap('sets-gear'); time.sleep(2); g = [r for r in ids() if r.startswith('standard-')]; print('gear panel', g)
v = next((r for r in g if r in ('standard-reps-value', 'standard-reps-box', 'standard-reps-number', 'standard-reps')), None)
if v: tap(v); check(v, 'gear panel reps')
close_keyboard(); tap('standard-done')
tap('finish-workout'); time.sleep(5)
tap('stats-save-name', scroll=True); check('stats-save-name', 'workout name')
d = box('stats-save'); top = keyboard_top(); print('save button', d); ok(bool(top and d and d[3] <= top and d[3] - d[1] > 125), 'workout name: Save as a workout is above the keyboard too')
sh('shell', 'for c in C h e s t D a y; do input text $c; sleep 0.2; done'); time.sleep(3);  # a person's pace: faster loses letters, before GYM-360 too
shot('name-typed'); raw = sh('shell', 'uiautomator', 'dump', '/sdcard/u.xml') + sh('shell', 'cat', '/sdcard/u.xml'); print('name box:', re.findall(r'<node [^>]*stats-save-name[^>]*>', raw)); ok('ChestDay' in raw, 'the workout name takes what is typed')
close_keyboard(); ok(box('bottom-bar') is not None and box('stats-reopen') is not None, 'the bottom buttons are back when the keyboard is down')
# Profile, with each box as low on the screen as it goes, where the keyboard used to cover it
tap('profile-button'); time.sleep(3)
for want, name in (('weight-box', 'Profile body weight'), ('birth-year', 'Profile birth year')):
    find(want, scroll=True, tries=14)
    for _ in range(6):
        b = box(want)
        if b is None or b[3] > 1900: break
        sh('shell', 'input', 'swipe', '22', '800', '22', '1050', '500'); time.sleep(1.5)
    if box(want) is None: sh('shell', 'input', 'swipe', '22', '1050', '22', '850', '500'); time.sleep(1.5)
    print(name, 'starts at', box(want)); tap(want); check(want, name); close_keyboard()
if len(sys.argv) > 1 and sys.argv[1] == 'film':  # a short recording of the set moving up, through the log
    sh('shell', 'pm', 'clear', APP); time.sleep(5); sh('shell', 'am', 'start', '-n', f'{APP}/.MainActivity'); time.sleep(12)
    for step in ('home-start-workout', 'group-Chest', 'next-pick'): tap(step, scroll=True)
    time.sleep(3); tap([r for r in ids() if r.startswith('ex-pick-')][0]); tap('lets-go'); time.sleep(12); tap('set-3', scroll=True); time.sleep(2); w = middle('set-weight-3')
    film = subprocess.Popen(['adb', 'shell', 'screenrecord', '--size', '360x800', '--bit-rate', '500000', '--time-limit', '14', '/sdcard/f.mp4']); time.sleep(2)
    sh('shell', 'input', 'tap', *w); time.sleep(4); sh('shell', 'input', 'text', '145'); time.sleep(1.5); d = middle('set-done-3'); sh('shell', 'input', 'tap', *d); film.wait(60); time.sleep(2)
    sh('pull', '/sdcard/f.mp4', 'f.mp4'); v = base64.b64encode(open('f.mp4', 'rb').read()).decode(); print('film', len(v))
    for k in range(0, len(v), 3000): _print('%%' + v[k:k + 3000] + '%%', flush=True)
print('FAILED: ' + '; '.join(bad) if bad else 'ALL PASSED'); sys.exit(1 if bad else 0)
