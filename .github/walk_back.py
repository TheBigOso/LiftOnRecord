"""Press the Android back button on every page of the app on an emulator, and say where each press lands."""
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

def where():
    if not front(): return 'APP CLOSED'
    ns = nodes()
    if any(a.get('resource-id') == 'android:id/aerr_wait' for a in ns):  # the emulator itself was slow
        w = find('android:id/aerr_wait'); l, t, r, b = w['b']
        adb('shell', 'input', 'tap', str((l + r) // 2), str((t + b) // 2)); time.sleep(5); return where()
    ids = [a.get('resource-id', '') for a in ns]
    if 'screen-13' in ids: return 'Menu'
    if 'day-sheet' in ids: return 'Day sheet'
    if 'back-to-groups' in ids: return 'Pick exercises, exercise step'
    names = {'screen-3': 'Home', 'screen-3a': 'History', 'screen-4': 'Pick exercises, groups step', 'screen-4a': 'Search all', 'screen-5': 'Workout', 'screen-6': 'Stats', 'screen-9': 'Profile', 'screen-11': 'Workout settings', 'screen-14': 'Muscle group'}
    got = [names.get(i, i) for i in ids if re.fullmatch(r'screen-\d+[a-c]?', i)]
    return got[-1] if got else 'unknown: ' + ' | '.join(i for i in ids if i)[:200]

def launch():
    global start_pid
    adb('shell', 'monkey', '-p', APP, '-c', 'android.intent.category.LAUNCHER', '1')
    for _ in range(30):
        time.sleep(1.5)
        if front() and find('home-start-workout|top-bar'): break
    start_pid = pid()

def home():
    if not front(): launch()
    if where() != 'Home':
        adb('shell', 'am', 'force-stop', APP); time.sleep(1); launch()

def back(name, want):
    a = where()
    adb('shell', 'input', 'keyevent', '4'); time.sleep(2)
    b = where()
    ok = b == want
    rows.append((ok, name, a, b, want))
    print('BACK', 'ok ' if ok else 'BAD', name, ':', a, '->', b, '' if ok else f'(want {want})', flush=True)
    shot('back-' + re.sub(r'\W+', '-', name)[:40])

def step(*taps):
    for t in taps:
        if not tap(t, must=False, scrolls=6, low=2300, wait=2): return False
    return True

def one(name, want, *taps):
    home()
    if step(*taps): back(name, want)
    else: rows.append((False, name, 'could not open', where(), want)); print('BACK BAD could not open', name, flush=True)

adb('install', sys.argv[1], check=True)
adb('shell', 'svc', 'wifi', 'disable'); adb('shell', 'svc', 'data', 'disable')
adb('logcat', '-b', 'all', '-c')
launch(); where(); shot('home')
if where() != 'Home': finish(1, 'Home did not open: ' + where())
one('Stats block on Home', 'Home', 'home-stats')
one('Menu', 'Home', 'menu-button')
one('Stats from the Menu', 'Home', 'menu-button', 'line-stats')
one('Profile', 'Home', 'profile-button')
one('Workout settings from the Menu', 'Home', 'menu-button', 'line-workout-settings')
one('Stats opened from Profile', 'Profile', 'profile-button', 'menu-button', 'line-stats')
one('History', 'Home', 'week-title')
one('Day sheet', 'Home', 'week-day-3')
one('Muscle group tab', 'Home', 'main-muscle')
one('Workout tab', 'Home', 'main-workout')
one('Muscle group opened from the Workout tab', 'Pick exercises, groups step', 'main-workout', 'start-workout-flow')
# The whole way into a workout, then back out of it one press at a time.
home()
if step('home-start-workout', 'group-Chest', 'next-pick'):
    if step('search-all'): back('Search all', 'Pick exercises, exercise step')
    for _ in range(6):
        a = next((a for a in nodes() if a.get('resource-id', '').startswith('ex-pick-') and 300 < a['b'][1] and a['b'][3] < 1750), None)
        if a: break
        adb('shell', 'input', 'swipe', '540', '1500', '540', '900', '300'); time.sleep(1)
    l, t, r, b = a['b']
    adb('shell', 'input', 'tap', str((l + r) // 2), str((t + b) // 2)); time.sleep(1.5)
    step('lets-go'); time.sleep(6)
    back('Workout', 'Pick exercises, exercise step')
    back('Exercise step', 'Muscle group')
    back('Muscle group opened from Home', 'Home')
# Log one set and finish, then the case Ryan hit: the stats on Home, then back.
home()
step('main-workout'); time.sleep(5)
if not find('set-done-1'): tap('set-1', scrolls=5, wait=1.5, low=1900, must=False)
tap('set-done-1', scrolls=5, wait=2, low=1850, must=False)
if step('strip-finish|finish-workout'): time.sleep(3); back('Page after Finish', 'Home')
one('Stats block on Home after a workout', 'Home', 'home-stats')
home(); back('Home', 'APP CLOSED')
print('SUMMARY')
for ok, name, a, b, want in rows: print('ok ' if ok else 'BAD', '|', name, '|', a, '->', b, '| want', want)
bad = [r for r in rows if not r[0]]
open('proof/result.txt', 'w').write('\n'.join(map(str, rows)))
finish(1 if bad else 0, f'{len(rows) - len(bad)} of {len(rows)} back presses right')
