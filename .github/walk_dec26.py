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

import phone_screen
def nodes():
    for _ in range(8):
        xml = phone_screen.read(adb)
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
# Ten short, quick swipes that slant, from different places (GYM-381)
want, got, at = [], [], 1
plan = [(-1, 820, 1500), (-1, 700, 1250), (-1, 940, 1350), (1, 300, 1500), (1, 420, 1250), (1, 140, 1350), (-1, 760, 1700), (-1, 640, 1100), (1, 500, 1600), (-1, 900, 1300)]
for side, x, y in plan:
    dx = 150 * side
    adb('shell', 'input', 'swipe', str(x), str(y), str(max(5, x + dx)), str(y + 90), '110'); time.sleep(3)
    at = min(4, max(1, at - side)); want.append(f'Exercise {at} of 4'); got.append(where()); print('swipe', side, x, y, got[-1], flush=True)
    if got[-1]: at = int(got[-1].split()[1])
ok(got == want, f'ten short slanted swipes: {got}, expected {want}'); shot('swiped')
before = where()
adb('shell', 'input', 'swipe', '540', '1500', '600', '900', '300'); time.sleep(2)
adb('shell', 'input', 'swipe', '540', '900', '600', '1700', '300'); time.sleep(2)
ok(where() == before, f'scrolling does not change the exercise: {before}')
for _ in range(4):
    if '1 of' in (where() or ''): break
    tap('strip-previous', scrolls=0, must=False, wait=2)
before = where()
# The lowest set: a tap goes to its weight with the keyboard up, and its button stays above the keyboard (GYM-375, GYM-378)
tap('set-4', wait=4, low=2050)
top = keyboard_top(); print('keyboard top', top); shot('set-4-keyboard')
ok(top, 'the keyboard opens when set 4 is tapped')
def clear(what):
    a = find('set-done-4')
    ok(a and top and a['b'][3] <= top and a['b'][3] - a['b'][1] > 90, f'{what}: Set 4 done at {a and a["b"]}, keyboard at {top}')
clear('typing the weight')
adb('shell', 'input', 'text', '95'); time.sleep(1.5); shot('typed-95')
tap('set-reps-4', wait=3); clear('typing the reps')
adb('shell', 'input', 'text', '12'); time.sleep(1.5); shot('typed-12')
tap('set-done-4', wait=3)
# Set done with the keyboard up: one tap, then the next set with its weight ready (GYM-388). Set 1 is the first one left.
time.sleep(1); top = keyboard_top(); shot('next-set')
ok(top and find('set-done-1'), f'after Set 4 done, set 1 is open with the keyboard up: keyboard {top}, {bool(find("set-done-1"))}')
adb('shell', 'input', 'text', '101'); time.sleep(1.5); tap('set-done-1', scrolls=0, must=False, wait=3); top = keyboard_top(); shot('after-set-1-done')
a = find('set-done-2')
ok(top and a and a['b'][3] <= top, f'one tap on Set 1 done: set 2 open at {a and a["b"]}, keyboard {top}')
adb('shell', 'input', 'text', '102'); time.sleep(1.5)
ok(find('101 lb × \\d+') and find('102 lb × \\d+'), 'typing goes to the weight of the next set: ' + str([a['text'] for a in nodes() if '×' in a.get('text', '')]))
tap('set-done-2', scrolls=0, must=False, wait=3); tap('set-done-3', scrolls=0, must=False, wait=3); shot('all-done')
ok(not keyboard_top() and not find('set-editor-\\d'), f'after the last set the keyboard and the set are closed: {keyboard_top()}')
# Looked for here: since 1.9 the rows are taller, so set 4 is below the screen while set 1 is open.
if not find('95 lb × 12'): adb('shell', 'input', 'swipe', '30', '1500', '30', '1100', '400'); time.sleep(1.5)
ok(find('95 lb × 12'), 'set 4 kept 95 lb x 12, done with one tap: ' + str([a['text'] for a in nodes() if '×' in a.get('text', '')]))
# Tapping away closes the open set and the keyboard, and the number is kept (GYM-377)
if keyboard_top(): adb('shell', 'input', 'keyevent', '4'); time.sleep(1.5)
adb('shell', 'input', 'swipe', '30', '900', '30', '1900', '300'); time.sleep(2)
if not find('set-editor-2'): tap('set-2', wait=3, low=1950)
top = keyboard_top(); adb('shell', 'input', 'text', '60'); time.sleep(1.5)
ok(find('set-editor-2|set-done-2'), 'set 2 is open')
tap('sets-for|sets-count-label', wait=3); shot('tapped-away')
ok(not find('set-done-2') and not find('set-done-1'), 'tapping away closed the set')
ok(find('60 lb × \\d+'), 'the typed 60 lb is kept: ' + str([a['text'] for a in nodes() if '×' in a.get('text', '')]))
if keyboard_top(): adb('shell', 'input', 'keyevent', '4'); time.sleep(1.5)
# The 3D model plays with a tap and pauses with a second one (GYM-379)
if tap('model-drag', must=False, wait=3, low=1900):
    said = [status()]; shot('model-tapped')
    tap('model-drag', must=False, wait=3, low=1900); said.append(status())
    ok('playing' in (said[0] or '') and 'paused' in (said[1] or ''), f'tapping the model: {said}')
else: ok(False, 'the 3D model is not there')

def lines(): return [a['text'] for a in nodes() if re.search(r'(lb|Bodyweight) ×', a.get('text', ''))]
# A slanted drag on the model turns it and never changes the exercise
a = find('model-drag')
if a and a['b'][3] - a['b'][1] > 200:
    y = (max(a['b'][1], 350) + min(a['b'][3], 1800)) // 2; adb('shell', 'input', 'swipe', '800', str(y), '500', str(y + 170), '110'); time.sleep(3)
top_of_page(); ok(strip() == before, f'a slanted drag on the model: {strip()}')
ok(not find('finish-workout'), 'no Finish workout on the first exercise (GYM-374)')
# Add a set, no Close set (GYM-382, GYM-383)
tap('sets-add-below', low=1950, must=False); ok(find('set-5'), 'Add a set gives a set 5'); shot('added')
ok(not find('set-close-\\d'), 'no Close set button')
tap('set-done-5', low=1950, must=False)
top_of_page(); adb('shell', 'input', 'swipe', '30', '1500', '30', '1100', '400'); time.sleep(1.5)
kept = lines(); print('sets now', kept)
# The switch in Workout settings turns the tap off (GYM-380)
top_of_page(); tap('menu-button', scrolls=0, must=False); tap('Workout settings', scrolls=2, must=False)
if tap('tap-to-play-switch', scrolls=14, must=False, low=1950):
    shot('switch'); adb('shell', 'input', 'keyevent', '4'); time.sleep(3)
    if not find('sets-card|set-1|sets-for'): tap('main-workout', scrolls=0, must=False)
    if tap('model-drag', scrolls=12, must=False, wait=3, low=1700): said = status(); ok('paused' in (said or ''), f'switched off, a tap on the model: {said}')
    else: ok(False, 'the model was not found after the switch')
else: ok(False, 'the switch was not found')
# Finish workout on the last exercise, and Add workout when its sets are done (GYM-373, GYM-374)
top_of_page()
for _ in range(3): tap('strip-next', scrolls=0, must=False, wait=2)
ok('4 of 4' in (strip() or '') and find('finish-workout'), f'Finish workout shows on {strip()}'); shot('last-exercise')
for n_ in range(1, 7):
    if not tap(f'set-done-{n_}', scrolls=1, must=False, wait=2): break
if keyboard_top(): ok(False, 'the keyboard is still up after the last set')
print('last exercise sets', lines()); ok(find('Add workout'), 'Add workout shows after the last set'); shot('add-workout')
tap('sets-add', must=False, low=1950); ok(any(a.get('resource-id', '').startswith('ex-pick-') for a in nodes()), 'Add workout opens the exercise list'); shot('list')
# Next time every set starts as it was (GYM-376)
if not tap('resume-bar-resume', scrolls=0, must=False): adb('shell', 'input', 'keyevent', '4'); time.sleep(3)
top_of_page()
for _ in range(4):
    if find('finish-workout'): break
    tap('strip-next', scrolls=0, must=False, wait=2)
if tap('finish-workout', scrolls=0, must=False):
    shot('stats'); tap('stats-done', must=False); time.sleep(2)
    tap('home-start-workout', must=False); 
    if not find('1 muscle group picked'): tap('group-Chest', must=False)
    tap('next-pick', must=False); tap('ex-pick-' + picks[0], must=False, low=1700); tap('lets-go', must=False); time.sleep(5)
    top_of_page(); adb('shell', 'input', 'swipe', '30', '1500', '30', '1100', '400'); time.sleep(1.5); shot('next-time')
    again = lines(); ok(kept and again[:len(kept)] == kept[:len(again)] and len(again) > 1, f'next time: {again}, last time {kept}')
else: ok(False, 'could not finish')
finish(0 if rows and all(rows) else 1, f'{sum(rows)} of {len(rows)} right')
