"""Try the star, the swipe and typing a weight on the Workout page on an emulator."""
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
    if re.search('missing|next-set|picked|workout|model|stats', name):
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
    for _ in range(8):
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
        if i < scrolls: adb('shell', 'input', 'swipe', '540', '1400', '540', '1050', '400'); time.sleep(1)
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
adb('shell', 'svc', 'wifi', 'disable'); adb('shell', 'svc', 'data', 'disable')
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

def keyboard_top():
    out = adb('shell', 'dumpsys', 'window')
    for m in re.finditer(r'type=ime[^\n]*?frame=\[(\d+),(\d+)\]\[(\d+),(\d+)\][^\n]*?visible=true', out):
        if int(m[4]) - int(m[2]) > 300: return int(m[2])
    return None
def press(tid):
    """Taps it above the keyboard, scrolling at the left edge when needed."""
    for _ in range(8):
        a = find(tid); top = keyboard_top() or 1950
        if a and 330 < a['b'][1] and a['b'][3] <= top:
            l, t, r, b = a['b']; adb('shell', 'input', 'tap', str((l + r) // 2), str((t + b) // 2)); return True
        up = a is None and tid != 'sets-more' or a and a['b'][3] > top
        adb('shell', 'input', 'swipe', *(('30', '1150', '30', '800') if up else ('30', '800', '30', '1150')), '400'); time.sleep(1)
    print('could not press', tid); return False
def focused(): return next((a.get('resource-id') for a in nodes() if a.get('focused') == 'true' and 'EditText' in a.get('class', '')), None)
def step(tid, cursor, name, up=True):
    adb('logcat', '-c'); pressed = press(tid); time.sleep(2.5)
    log = adb('logcat', '-d', '-s', 'ImeTracker')
    print('\n'.join(l[:200] for l in log.splitlines()[-14:]))
    hides = len(re.findall(r'onRequestHide|onHidden', log)); top = keyboard_top(); at = focused(); shot('workout-' + name)
    good = pressed and bool(top) == up and (not up or (hides == 0 and at == cursor))
    ok(good, f'{name}: keyboard up {bool(top)}, asked to close {hides} times, cursor in {at}, expected {cursor}')
def type_(text): adb('shell', 'input', 'text', text); time.sleep(1)

press('set-weight-1'); time.sleep(3); print('keyboard', keyboard_top()); type_('135')
step('set-done-1', 'set-weight-2', 'set-done'); print('set 1', words('set-numbers-1'))
type_('140'); step('sets-add-below', 'set-weight-2', 'add-a-set'); print('set 2', words('set-numbers-2'))
step('sets-more', 'set-weight-2', 'plus')
total = int(find('sets-count')['text'])
press('set-weight-2'); time.sleep(1); type_('145')
for k in range(2, total): step(f'set-done-{k}', f'set-weight-{k + 1}', f'set-done-{k}')
step(f'set-done-{total}', None, 'last-set-done', up=False)
press(f'set-{total}'); time.sleep(3)
step('sets-add-below', f'set-weight-{total + 1}', 'add-after-last')
type_('150'); print('new set', words(f'set-numbers-{total + 1}')); ok('150' in (words(f'set-numbers-{total + 1}') or ''), 'the new set takes the typed weight')
finish(0 if all(rows) else 1, f'{sum(rows)} of {len(rows)} right')
