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

# A box touched for the first time since its set opened, typed into at once: the case Ryan hit (GYM-390)
fresh = []
for round_ in range(4):
    for k in (2, 3, 4):
        if keyboard_top(): adb('shell', 'input', 'keyevent', '4'); time.sleep(1)
        a = find(f'set-{k}')
        if not a: continue
        adb('shell', 'input', 'tap', str((a['b'][0] + a['b'][2]) // 2), str((a['b'][1] + a['b'][3]) // 2)); time.sleep(3)
        a = find(f'set-reps-{k}')
        if not a: continue
        typed = f'1{round_}{k}'
        adb('shell', f"input tap {(a['b'][0] + a['b'][2]) // 2} {(a['b'][1] + a['b'][3]) // 2}; sleep {round_ * .3}; input text {typed[0]}; sleep .15; input text {typed[1]}; sleep .15; input text {typed[2]}"); time.sleep(1.5)
        fresh.append((typed, (find(f'set-reps-{k}') or {}).get('text'), words(f'set-numbers-{k}')))
ok(fresh and all(t == b and (n or '').endswith('× ' + t) for t, b, n in fresh), f'first time in a box: {sum(t == b for t, b, _ in fresh)} of {len(fresh)}: {fresh}'); shot('fresh')
if keyboard_top(): adb('shell', 'input', 'keyevent', '4'); time.sleep(1)
if not find('set-weight-1'): [adb('shell', 'input', 'swipe', '30', '900', '30', '1500', '300') for _ in range(6)]; time.sleep(1); tap('set-1', wait=3)  # the rows are taller since 1.9, so set 1 can be above the screen
# Typing into Weight and Reps, many times, at different speeds (GYM-390), and plus with the keyboard up (GYM-391)
def middle(p):
    a = find(p)
    return a and ((a['b'][0] + a['b'][2]) // 2, (a['b'][1] + a['b'][3]) // 2)
def value(tid): return (find(tid) or {}).get('text')
def head(): return words('set-numbers-1')
tap('set-weight-1', wait=3); top = keyboard_top(); shot('keyboard'); print('keyboard top', top)
bottom = 2400 - 63
KEY = {'2': (.375, .23), '3': (.625, .23), '0': (.375, .75), '1': (.125, .23), '5': (.375, .40)}
def key(d): x, y = KEY[d]; return int(1080 * x), int(top + (bottom - top) * y)
def close():
    if keyboard_top(): adb('shell', 'input', 'keyevent', '4'); time.sleep(1)
def type_keys(text, gap):  # the keys of the keyboard on screen
    adb('shell', '; '.join(f'input tap {key(d)[0]} {key(d)[1]}' + (f'; sleep {gap}' if gap else '') for d in text))
def type_events(text, gap): adb('shell', 'input text ' + text if not gap else '; '.join(f'input text {d}; sleep {gap}' for d in text))
for box, name in (('set-weight-1', 'weight'), ('set-reps-1', 'reps')):
    want_text, reset = ('230', '0') if name == 'weight' else ('12', '5')
    got = {}
    for how, typed, gap, wait in [(h, t, g, w) for w in (0, .3, 1.2) for h, t, g in (('keys', type_keys, 0), ('fast', type_events, 0), ('slow', type_events, .15), ('mid', type_events, .05), ('slow', type_events, .3))]:
        close(); m = middle(box)
        if not m: print('no box'); continue
        x, y = m
        adb('shell', 'input', 'tap', str(x), str(y)); time.sleep(1.5); adb('shell', 'input', 'text', reset); time.sleep(.6); close()
        x, y = middle(box); adb('shell', 'input', 'tap', str(x), str(y))
        time.sleep(max(wait, .9) if how == 'keys' else wait); typed(want_text, gap); time.sleep(1.2)
        got.setdefault((how, wait), []).append((value(box), head()))
    good = sum(v == want_text for g in got.values() for v, _ in g); all_ = sum(map(len, got.values()))
    ok(good == all_, f'{name} typed as {want_text}: {good} of {all_} right: {got}'); shot('typed-' + name)
for plus, box, change in (('set-reps-more-1', 'set-reps-1', 1), ('set-reps-less-1', 'set-reps-1', -1), ('set-weight-more-1', 'set-weight-1', 5), ('set-weight-less-1', 'set-weight-1', -5)):
    close(); reps0 = value('set-reps-1')
    x, y = middle('set-weight-1'); adb('shell', 'input', 'tap', str(x), str(y)); time.sleep(1.5); adb('shell', 'input', 'text', '100'); time.sleep(1)
    x, y = middle(plus); adb('shell', 'input', 'tap', str(x), str(y)); time.sleep(2)
    w, r = value('set-weight-1'), value('set-reps-1')
    want = ('100', str(int(reps0) + change)) if 'reps' in box else (str(100 + change), reps0)
    ok((w, r) == want and not keyboard_top(), f'one tap on {plus}: {w}, {r}, expected {want}, keyboard {keyboard_top()}, {head()}')
shot('plus')
finish(0 if rows and all(rows) else 1, f'{sum(rows)} of {len(rows)} right')
