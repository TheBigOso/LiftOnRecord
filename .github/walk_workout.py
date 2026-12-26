"""Try the star, the swipe and typing a weight on the Workout page on an emulator."""
import base64, io, os, re, subprocess, sys, time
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
    # A small copy goes into the log, so it can be looked at without the download.
    if re.search('swipe|missing|keyboard|set-1|workout', name):
        from PIL import Image
        small = io.BytesIO(); im = Image.open(path).convert('RGB'); im.resize((360, im.height * 360 // im.width)).save(small, 'JPEG', quality=60)
        print(f'SHOT {n:02d}-{name} ' + base64.b64encode(small.getvalue()).decode(), flush=True)

start_pid = ''
def alive(after):
    if pid() != start_pid: finish(1, f'the app died after: {after}')

def nodes():
    for _ in range(4):
        adb('shell', 'uiautomator', 'dump', '--compressed', '/sdcard/ui.xml')
        xml = adb('shell', 'cat', '/sdcard/ui.xml')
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
for i in range(3):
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
for i in (0, 2):
    a = find('ex-star-' + picks[i])
    l, t, r, b = a['b']; adb('shell', 'input', 'tap', str((l + r) // 2), str((t + b) // 2)); time.sleep(1.5)
shot('picked'); tap('lets-go'); time.sleep(6); shot('workout')
print('strip', strip())
# Starred on the list (first and third), then shown here while moving between exercises
listed = [(strip(), orange_star(), words('exercise-star'))]
for button in ('strip-next', 'strip-next', 'strip-previous', 'strip-previous'):
    tap(button, wait=2); listed.append((strip(), orange_star(), words('exercise-star')))
print('LISTED', listed)
ok(all((share > .01) == label.startswith('Remove') for _, share, label in listed) and {l.split()[0] for _, _, l in listed} == {'Add', 'Remove'}, f'the star matches what was starred on the list: {[(a, b) for a, b, _ in listed]}')
# The star: off and on again, and it must look different each time.
seen = [orange_star()]
for i in range(3):
    tap('exercise-star', wait=2); seen.append(orange_star())
print('STAR orange share after each tap', seen, words('exercise-star'))
ok(min(seen) >= 0 and all(abs(a - b) > .01 for a, b in zip(seen, seen[1:])), f'the star changes color on every tap: {seen}')
# The swipe
if find('workout-start'): tap('workout-start', must=False)
first = strip()
got = [first, swipe(900, 250, 'swipe-next'), swipe(900, 250, 'swipe-next-2'), swipe(900, 250, 'swipe-past-the-end'), swipe(250, 900, 'swipe-back')]
ok(got == [f'Exercise {n} of 3' for n in (1, 2, 3, 3, 2)], f'swiping: {got}')
adb('shell', 'input', 'swipe', '540', '1500', '540', '900', '400'); time.sleep(1.5)
ok(strip() in (None, 'Exercise 2 of 3'), 'scrolling does not change the exercise'); shot('scrolled')
adb('shell', 'input', 'swipe', '540', '900', '540', '1700', '400'); time.sleep(1.5)
# Typing a weight, then the done button
if tap('set-weight-1', must=False, wait=2, low=1700):
    adb('shell', 'input', 'text', '45'); time.sleep(1.5); shot('keyboard')
    keys = 'mInputShown=true' in adb('shell', 'dumpsys', 'input_method')
    ok(not keys or not find('finish-workout'), f'Finish workout hides while the keyboard is up (keyboard up: {keys})')
    adb('shell', 'input', 'keyevent', '4'); time.sleep(1.5)
    ok(find('finish-workout'), 'Finish workout is back when the keyboard goes')
    tap('set-done-1', must=False, wait=2, low=1900); shot('set-1-done')
    ok(find('Set 1 done.*|sets-message'), 'set 1 is done')
    ok(find('45 lb × 10'), 'set 1 kept the typed 45 lb: ' + str([a['text'] for a in nodes() if '×' in a.get('text', '')]))
finish(0 if rows and all(rows) else 1, f'{sum(rows)} of {len(rows)} right')
