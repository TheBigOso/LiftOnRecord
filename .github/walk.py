"""Walk the phone app through a whole workout on an emulator with the network off. Fails if the app dies on the way."""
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

adb('install', sys.argv[1], check=True)
adb('shell', 'svc', 'wifi', 'disable'); adb('shell', 'svc', 'data', 'disable')
adb('logcat', '-b', 'all', '-c')
adb('shell', 'monkey', '-p', APP, '-c', 'android.intent.category.LAUNCHER', '1')
for _ in range(40):
    time.sleep(2)
    if find('Build a workout|start-workout'): break
start_pid = pid()
shot('home')
if not start_pid or not find('Build a workout|start-workout'): finish(1, 'the app died at start-up')
tap('Build a workout|start-workout')
tap('group-Chest')
tap('group-Back')
tap('next-pick', scrolls=0)
seen = set()
for _ in range(8):
    for a in nodes():
        rid = a.get('resource-id', '')
        if rid.startswith('ex-pick-') and rid not in seen and a['b'][1] > 300 and a['b'][3] < 1750 and len(seen) < 3:
            l, t, r, b = a['b']
            adb('shell', 'input', 'tap', str((l + r) // 2), str((t + b) // 2)); time.sleep(1.5)
            seen.add(rid)
            print('picked', rid)
            break
    else:
        adb('shell', 'input', 'swipe', '540', '1500', '540', '900', '300'); time.sleep(1)
    if len(seen) >= 3: break
shot('picked')
alive('picking exercises')
tap('lets-go', scrolls=0, wait=8)
for i in range(4):
    time.sleep(6); shot(f'exercise-page-{i}'); alive('opening the exercise page')
print('memory', adb('shell', 'dumpsys', 'meminfo', APP)[:1800])
def scroll(times, up=False):
    y = ('900', '1500') if up else ('1500', '900')
    for _ in range(times): adb('shell', 'input', 'swipe', '540', y[0], '540', y[1], '300'); time.sleep(0.7)

for e in range(3):
    print('exercise', e + 1, [a.get('text') for a in nodes() if a.get('resource-id') in ('exercise-name', 'strip-count')])
    for s in (1, 2, 3):
        if not find(f'set-done-{s}'): tap(f'set-{s}', scrolls=5, wait=1.5, low=1900)
        tap(f'set-done-{s}', scrolls=5, wait=2, low=1850)
    print('sets', [a.get('text') for a in nodes() if a.get('resource-id') in ('sets-summary', 'logbar-all-done')])
    for i in range(12):
        if find('model-player|model-drag'): break
        scroll(1)
    scroll(1); time.sleep(6); shot(f'model-{e + 1}a'); time.sleep(1); shot(f'model-{e + 1}b')
    print('model error shown:', bool(find('model-error')), '| model on screen:', bool(find('model-player|model-drag')))
    alive('playing the 3D animation')
    scroll(10, up=True)
    if e < 2: tap('strip-next', scrolls=0, wait=8)
tap('strip-finish|finish-workout', wait=5)
shot('after-finish')
print('after finish', [a.get('text') for a in nodes() if a.get('text')])
alive('finishing')
adb('shell', 'am', 'force-stop', APP); time.sleep(2)
adb('shell', 'monkey', '-p', APP, '-c', 'android.intent.category.LAUNCHER', '1')
for _ in range(20):
    time.sleep(2)
    if find('week-summary'): break
start_pid = pid()
shot('reopened')
print('reopened', [a.get('text') or a.get('content-desc') for a in nodes() if a.get('text') or a.get('content-desc')])
alive('reopening')
finish(0, 'the whole walk finished with the app still running')
