"""Open the keyboard on boxes across the app on an emulator, and say whether each box stays above it."""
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
    open(f'proof/{n:02d}-{name}.png', 'wb').write(adb('exec-out', 'screencap', '-p', text=False))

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
    # The emulator's own launcher can stall and put a box over the app: wave it away and look again.
    stuck = next((a for a in out if a.get('resource-id') == 'android:id/aerr_wait'), None)
    if stuck:
        l, t, r, b = stuck['b']; adb('shell', 'input', 'tap', str((l + r) // 2), str((t + b) // 2)); time.sleep(3)
        return nodes()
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

def front():
    out = adb('shell', 'dumpsys', 'activity', 'activities')
    return any(APP in l for l in out.splitlines() if 'topResumedActivity' in l or 'mResumedActivity' in l or 'ResumedActivity:' in l)

def launch():
    global start_pid
    adb('shell', 'monkey', '-p', APP, '-c', 'android.intent.category.LAUNCHER', '1')
    for _ in range(30):
        time.sleep(1.5)
        if front() and find('home-start-workout|top-bar'): break
    start_pid = pid()


def ime_top():
    """The top of the keyboard in pixels, or None while it is closed."""
    if 'mInputShown=true' not in adb('shell', 'dumpsys', 'input_method'): return None
    out = adb('shell', 'dumpsys', 'window')
    tops = [int(t) for l in out.splitlines() if re.search(r'type=ime\b', l) and 'visible=true' in l for t in re.findall(r'[Ff]rame=\[\d+,(\d+)\]', l)]
    tops = [t for t in tops if t > 0]
    return min(tops) if tops else -1

def home():
    adb('shell', 'am', 'force-stop', APP); time.sleep(1); launch()

def typing(name, box, text='abc', low=1900, scrolls=14, hides=()):
    if not tap(box, scrolls=scrolls, must=False, wait=3, low=low):
        rows.append((False, name, 'box not found')); print('BOX BAD', name, 'not found', flush=True); return
    top, a = ime_top(), find(box)
    adb('shell', 'input', 'text', text); time.sleep(1.5)
    typed = find(box)
    left = [h for h in hides if find(h)]
    shot('typing-' + re.sub(r'\W+', '-', name))
    bounds = typed['b'] if typed else (a['b'] if a else None)
    ok = bool(top and top > 0 and typed and typed['b'][3] <= top and not left)
    rows.append((ok, name, f'box {bounds}, keyboard top {top}, text {typed.get("text") if typed else None!r}, still showing {left}'))
    print('BOX', 'ok ' if ok else 'BAD', rows[-1], flush=True)
    adb('shell', 'input', 'keyevent', '4'); time.sleep(2)
    back = [h for h in hides if not find(h)]
    good = ime_top() is None and not back
    rows.append((good, name + ', keyboard closed', f'not back {back}'))
    print('CLOSED', 'ok ' if good else 'BAD', rows[-1], flush=True)
    shot('closed-' + re.sub(r'\W+', '-', name))

adb('install', sys.argv[1], check=True)
adb('shell', 'settings', 'put', 'secure', 'show_ime_with_hard_keyboard', '1')
adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1')
adb('shell', 'svc', 'wifi', 'disable'); adb('shell', 'svc', 'data', 'disable')
adb('logcat', '-b', 'all', '-c')
launch(); shot('home')
# A finished workout, then naming it: what Ryan was doing.
def to_exercises():
    home(); tap('home-start-workout', must=False); tap('group-Chest', must=False); tap('next-pick', must=False)

to_exercises()
tap('filters-toggle', must=False)
typing('Search on Pick exercises', 'find-exercise', 'cable', low=2100, scrolls=0, hides=('bottom-bar',))
to_exercises()
for _ in range(6):
    a = next((a for a in nodes() if a.get('resource-id', '').startswith('ex-pick-') and 300 < a['b'][1] and a['b'][3] < 1700), None)
    if a: break
    adb('shell', 'input', 'swipe', '540', '1500', '540', '900', '300'); time.sleep(1)
if a:
    l, t, r, b = a['b']; adb('shell', 'input', 'tap', str((l + r) // 2), str((t + b) // 2)); time.sleep(1.5)
tap('lets-go', must=False, scrolls=1); time.sleep(6); shot('workout')
typing('Weight on the Workout page', 'set-weight-1', '100', low=1850, scrolls=8, hides=('finish-workout',))
tap('set-done-1', scrolls=5, wait=2, low=1850, must=False)
tap('finish-workout|strip-finish', scrolls=1, must=False); time.sleep(3)
typing('Workout name after Finish', 'stats-save-name', 'Test1', hides=('stats-done', 'bottom-bar'))
home(); tap('profile-button', must=False)
typing('Year of birth on Profile', 'birth-year', '1984', low=2100, scrolls=20, hides=('bottom-bar',))
print('SUMMARY')
for r in rows: print('ok ' if r[0] else 'BAD', *r[1:], sep=' | ')
finish(1 if any(not r[0] for r in rows) else 0, f'{sum(r[0] for r in rows)} of {len(rows)} right')
