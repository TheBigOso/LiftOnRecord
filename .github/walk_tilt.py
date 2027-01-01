"""GYM-398, test only. Try the star, the swipe and typing a weight on the Workout page on an emulator."""
import os, re, subprocess, sys, time
APP = 'com.liftonrecord.trial'
os.makedirs('proof', exist_ok=True)
n = 0

def adb(*a, text=True, check=False):
    r = subprocess.run(['adb', *a], capture_output=True, text=text, timeout=90)
    if check and r.returncode: sys.exit(f'adb {a} failed: {r.stdout} {r.stderr}')
    return r.stdout

def pid(): return adb('shell', 'pidof', APP).strip()

def finish(code, why):
    log = adb('logcat', '-d', '-b', 'all')
    open('proof/logcat.txt', 'w').write(log)
    print('RESULT', why)
    keep = [l for l in log.splitlines() if re.search(r'ReactNativeJS|E AndroidRuntime|F DEBUG|libc\s+: Fatal|lowmemorykiller.*liftonrecord|am_crash|am_proc_died.*liftonrecord|EXGL|has died', l)]
    print('\n'.join(l[:300] for l in keep[-160:]))
    sys.exit(code)

def shot(name):
    global n
    n += 1
    path = f'proof/{n:02d}-{name}.png'
    open(path, 'wb').write(adb('exec-out', 'screencap', '-p', text=False))
    if re.search('missing|model|up|down|both', name):
        import base64, io
        from PIL import Image
        small = io.BytesIO(); im = Image.open(path).convert('RGB'); im.resize((360, im.height * 360 // im.width)).save(small, 'JPEG', quality=60)
        print(f'SHOT {n:02d}-{name} ' + base64.b64encode(small.getvalue()).decode(), flush=True)

start_pid = ''
def alive(after):
    if pid() != start_pid: finish(1, f'the app died after: {after}')

# Pixel 1.7 opens on the terms (GYM-467) and warns once about data (GYM-465). Both are answered wherever they show, unless
# a walk is about them and sets ANSWER to False.
ANSWER = True
def answered(xml):
    for name in ('terms-agree', 'data-warning-ok'):
        box = ANSWER and re.search(f'resource-id="{name}"[^>]*bounds="\\[(\\d+),(\\d+)\\]\\[(\\d+),(\\d+)\\]"', xml)
        if not box: continue
        l, t, r, b = map(int, box.groups())
        if r - l < 4 or b - t < 60 or t < 300 or (t + b) // 2 > 2330: continue
        print('answered', name, flush=True); adb('shell', 'input', 'tap', str((l + r) // 2), str((t + b) // 2)); time.sleep(2.5)
        return True
    return False

def nodes():
    for _ in range(12):
        adb('shell', 'rm', '-f', '/sdcard/ui.xml')  # while the model plays a dump can fail, and the old one would be read
        adb('shell', 'uiautomator', 'dump', '--compressed', '/sdcard/ui.xml')
        xml = adb('shell', 'cat', '/sdcard/ui.xml')
        if answered(xml): continue
        if '<node' in xml: break
        time.sleep(1)
    out = []
    for tag in re.findall(r'<node [^>]*>', xml):
        a = dict(re.findall(r'([\w-]+)="([^"]*)"', tag))
        a['b'] = list(map(int, re.findall(r'\d+', a.get('bounds', '0 0 0 0'))))
        out.append(a)
    return out

def find(pattern):
    for a in nodes():
        l, t, r, b = a['b']
        if r - l < 4 or b - t < 4: continue
        if any(re.fullmatch(pattern, a.get(k, '')) for k in ('resource-id', 'text', 'content-desc')): return a
    return None

def tap(pattern, scrolls=8, must=True, wait=3, low=2400):
    # low: only tap when the middle is above this line (the floating Finish button covers what is below 1950).
    for i in range(scrolls + 1):
        a = find(pattern)
        if a and (a['b'][1] + a['b'][3]) // 2 < low:
            l, t, r, b = a['b']
            adb('shell', 'input', 'tap', str((l + r) // 2), str((t + b) // 2))
            time.sleep(wait)
            print('tapped', pattern, '->', a.get('resource-id') or a.get('text') or a.get('content-desc'), 'pid', pid())
            shot(re.sub(r'\W+', '-', pattern)[:30])
            alive(f'tapping {pattern}')
            return True
        alive(f'looking for {pattern}')
        if i < scrolls: adb('shell', 'input', 'swipe', '30', '1400', '30', '1050', '400'); time.sleep(1)
    print('not found', pattern)
    shot('missing')
    if must:
        print([a.get('resource-id') or a.get('text') for a in nodes() if a.get('resource-id') or a.get('text')])
        finish(2, f'could not find {pattern}')
    return False


rows = []
def ok(good, what):
    rows.append(bool(good)); print('ok ' if good else 'BAD', '|', what, flush=True)

def words(pattern):
    a = find(pattern)
    return (a.get('text') or a.get('content-desc') or '') if a else None

def strip():
    return next((a['text'] for a in nodes() if re.match(r'Exercise \d+ of \d+', a.get('text', ''))), None)

def swipe(x0, x1, name):
    adb('shell', 'input', 'swipe', str(x0), '1250', str(x1), '1270', '250'); time.sleep(2); shot(name); alive(name)
    return strip()

def tap_wait():
    a = find('android:id/aerr_wait')  # the emulator itself was slow
    if a: l, t, r, b = a['b']; adb('shell', 'input', 'tap', str((l + r) // 2), str((t + b) // 2)); time.sleep(4)

def orange_star():
    """Share of orange pixels where the star is drawn."""
    from PIL import Image
    import io
    a = find('exercise-star')
    if not a: return -1
    img = Image.open(io.BytesIO(adb('exec-out', 'screencap', '-p', text=False))).convert('RGB').crop(a['b'])
    px = list(img.getdata())
    return round(sum(r > 200 and 90 < g < 160 and b < 90 for r, g, b in px) / len(px), 4)

adb('install', sys.argv[1], check=True)
adb('shell', 'svc', 'wifi', 'enable')
adb('logcat', '-b', 'all', '-c')
adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1')
tap_wait()
adb('shell', 'monkey', '-p', APP, '-c', 'android.intent.category.LAUNCHER', '1')
for _ in range(30):
    time.sleep(1.5)
    if find('android:id/aerr_wait'): tap_wait()
    if find('home-start-workout'): break
start_pid = pid()
tap('home-start-workout'); tap('group-Chest'); tap('next-pick')
for i in range(4):
    got = None
    for _ in range(8):
        got = next((a for a in nodes() if a.get('resource-id', '').startswith('ex-pick-') and a.get('checked') != 'true' and a.get('selected') != 'true'
                    and a['resource-id'] not in rows and 300 < a['b'][1] and a['b'][3] < 1600), None)
        if got: break
        adb('shell', 'input', 'swipe', '540', '1400', '540', '900', '300'); time.sleep(1)
    if not got: break
    l, t, r, b = got['b']; rows.append(got['resource-id'])
    adb('shell', 'input', 'tap', str((l + r) // 2), str((t + b) // 2)); time.sleep(1.5)
picks = [r[len('ex-pick-'):] for r in rows]
print('picked', rows); rows.clear()

def keyboard_top():
    """The top edge of the keyboard on screen, or None when it is closed."""
    out = adb('shell', 'dumpsys', 'window')
    for m in re.finditer(r'type=ime[^\n]*?frame=\[(\d+),(\d+)\]\[(\d+),(\d+)\][^\n]*?visible=true', out):
        if int(m[4]) - int(m[2]) > 300: return int(m[2])
    return None

shot('picked'); tap('lets-go'); time.sleep(8); shot('workout')
if find('workout-start'): tap('workout-start', must=False)
print('strip', strip())
def top_of_page():
    for _ in range(4): adb('shell', 'input', 'swipe', '30', '800', '30', '1900', '150')
    time.sleep(1.5)
def where():
    return strip() or (top_of_page() or strip())
def status():
    for _ in range(5):
        said = words('model-status')
        if said: return said
        adb('shell', 'input', 'swipe', '30', '1400', '30', '1250', '400'); time.sleep(.7)

# GYM-398: dragging the 3D model up or down tilts it, and the page stays where it is
def place():
    """The model where its middle is on screen, between the header and the floating button."""
    for _ in range(14):
        a = find('model-drag')
        if a and a['b'][3] - a['b'][1] > 600 and a['b'][3] < 1800: return a['b']
        adb('shell', 'input', 'swipe', '30', '1400', '30', '1150', '400'); time.sleep(1)
    return None
b = place()
if not b: shot('no-model'); finish(1, 'the model did not come on screen')
time.sleep(4); shot('model'); print('model at', b, status())
def angle():
    said = words('model-status') or ''
    m = re.search(r'seen (\d+)° from (above|below)', said)
    return (0 if 'seen straight on' in said else None if not m else int(m[1]) * (1 if m[2] == 'above' else -1)), said
x = (b[0] + b[2]) // 2
def drag(dx, dy, ms, at=(0, 0)):
    global b, y
    b = place()
    if not b: return None
    y = (b[1] + b[3]) // 2
    adb('shell', 'input', 'swipe', str(x + at[0]), str(y + at[1]), str(x + at[0] + dx), str(y + at[1] + dy), str(ms)); time.sleep(1.8)
    a = find('model-drag'); return a and a['b'] == b
before = strip()
for ms in (60, 60, 90, 90, 120, 150, 300, 700, 1500):
    for dy, good in ((260, lambda v: v is not None and v > 25), (-330, lambda v: v is None or v < 25)):
        tap('model-angle-Front', scrolls=0, must=False, wait=1); still = drag(0, dy, ms, (0, -dy // 2)); v, said = angle()
        ok(still and good(v) and 'from' in said + ('from' if v == 0 else ''), f'{dy} px in {ms} ms: {said}, page still: {still}')
shot('up'); tap('model-angle-Front', scrolls=0, must=False, wait=1); drag(0, 260, 300, (0, -130)); shot('down')
tap('model-angle-Front', scrolls=0, must=False, wait=1); ok('seen' not in angle()[1], 'Front puts the tilt back: ' + angle()[1])
still = drag(250, 200, 300, (-120, -100)); said = angle()[1]; ok(still and 'turned' in said and 'above' in said, f'one drag turns and tilts: {said}'); shot('both')
at = where(); ok(at and at.startswith('Exercise 1 '), f'still on the same exercise: {at}'); b = place(); y = (b[1] + b[3]) // 2
tap('model-angle-Front', scrolls=0, must=False, wait=1)
adb('shell', 'input', 'tap', str(x), str(y)); time.sleep(2); one = status(); b = place() or b; y = (b[1] + b[3]) // 2; adb('shell', 'input', 'tap', str(x), str(y)); time.sleep(2); two = status()
ok('playing' in (one or '') and 'paused' in (two or ''), f'a tap plays, a second pauses: {one} | {two}')
adb('shell', 'input', 'tap', str(x), str(y)); time.sleep(1); still = drag(0, 260, 300, (0, -130)); adb('shell', 'input', 'tap', str(x), str(y)); time.sleep(2)
said = angle()[1]; ok(still and 'above' in said and 'paused' in said, f'tilts while playing: {said}')
b = place() or b; low = b[3] + 70
adb('shell', 'input', 'swipe', '540', str(low), '540', str(low - 400), '300'); time.sleep(2); a = find('model-drag')
ok(not a or a['b'] != b, f'the page scrolls from under the model: {b} to {a and a["b"]}'); shot('scrolled')
finish(0 if rows and all(rows) else 1, f'{sum(rows)} of {len(rows)} right')
