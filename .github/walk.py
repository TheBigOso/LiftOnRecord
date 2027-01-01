"""Walk a whole workout on an emulator with the network off, in the old app, then install the new one over it, check the
workout is still there, and walk another. Fails if the app dies or a workout is missing. Usage: walk.py OLD.apk NEW.apk"""
import base64, io, os, re, subprocess, sys, time
APP = 'com.liftonrecord.trial'
os.makedirs('proof', exist_ok=True)
n = 0

def adb(*a, text=True, check=False):
    r = subprocess.run(['adb', *a], capture_output=True, text=text, errors='replace' if text else None, timeout=400)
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
    if re.search('play|day|failed|missing|home|recent|model|finish', name):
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
        box = re.search(r'resource-id="android:id/aerr_wait"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', xml)
        if box:  # another program on the slow emulator is "not responding": close Android's box and look again
            print('box closed:', re.findall(r'text="([^"]*)"', xml)[:1])
            l, t, r, b = map(int, box.groups()); adb('shell', 'input', 'tap', str((l + r) // 2), str((t + b) // 2)); time.sleep(2)
            continue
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

def launch(again=True):
    global start_pid
    adb('shell', 'monkey', '-p', APP, '-c', 'android.intent.category.LAUNCHER', '1')
    for _ in range(40):
        time.sleep(2)
        wait = find('Wait')  # Android's own 'is not responding' box on a slow emulator
        if wait: l, t, r, b = wait['b']; adb('shell', 'input', 'tap', str((l + r) // 2), str((t + b) // 2)); print('a not responding box was closed')
        if find('Build a workout|home-start-workout|start-workout'): break
    start_pid = pid()
    if not start_pid or not find('Build a workout|home-start-workout|start-workout'):
        shot('start-failed')
        if again:
            print('Home did not come up, on screen', texts(), '; starting the app once more')
            adb('shell', 'am', 'force-stop', APP); time.sleep(5)
            return launch(False)
        print('on screen', texts(), '| dump says', adb('shell', 'uiautomator', 'dump', '/sdcard/ui.xml')[:200])
        finish(1, 'the app died at start-up' if not start_pid else 'the app runs but Home was not found')

def hide_keys():
    """Set done opens the next set with the keyboard up (GYM-388): put it away before scrolling."""
    up = lambda: 'mInputShown=true' in adb('shell', 'dumpsys', 'input_method')
    # Looked at twice: Back on a keyboard that is just closing by itself leaves the page.
    if up():
        time.sleep(.7)
        if up(): adb('shell', 'input', 'keyevent', '4'); time.sleep(1.5)

def scroll(times, up=False):
    y = ('900', '1500') if up else ('1500', '900')
    for _ in range(times): adb('shell', 'input', 'swipe', '30', y[0], '30', y[1], '300'); time.sleep(0.7)

def texts(): return [a.get('text') or a.get('content-desc') for a in nodes() if a.get('text') or a.get('content-desc')]

def walk(label, picks):
    tap('Build a workout|home-start-workout|start-workout')
    tap('group-Chest')
    tap('group-Back')
    tap('next-pick', scrolls=0)
    seen = set()
    for _ in range(8 if picks else 0):
        for a in nodes():
            rid = a.get('resource-id', '')
            if rid.startswith('ex-pick-') and rid not in seen and a['b'][1] > 300 and a['b'][3] < 1750 and len(seen) < 3:
                l, t, r, b = a['b']
                adb('shell', 'input', 'tap', str((l + r) // 2), str((t + b) // 2)); time.sleep(1.5)
                seen.add(rid)
                print('picked', rid)
                break
        else:
            scroll(1)
        if len(seen) >= 3: break
    shot(label + '-picked')
    alive('picking exercises')
    tap('lets-go', scrolls=0, wait=8)
    for i in range(3):
        time.sleep(5); shot(f'{label}-exercise-page-{i}'); alive('opening the exercise page')
    for e in range(3):
        print('exercise', e + 1, [a.get('text') for a in nodes() if a.get('resource-id') in ('exercise-name', 'strip-count')])
        for s in (1, 2, 3):
            # The open set can have its Done button below the screen: a tap on its row would close it.
            if not find(f'set-done-{s}|set-editor-{s}|set-weight-{s}'): tap(f'set-{s}', scrolls=5, wait=1.5, low=1900)
            tap(f'set-done-{s}', scrolls=5, wait=2, low=1850)
        hide_keys()
        print('sets', [a.get('text') for a in nodes() if a.get('resource-id') in ('sets-summary', 'logbar-all-done')])
        for i in range(12):
            if find('model-player|model-drag'): break
            scroll(1)
        scroll(1); time.sleep(6); shot(f'{label}-model-{e + 1}')
        play(f'{label}-{e + 1}')
        shown = bool(find('model-player|model-drag'))
        print('model error shown:', bool(find('model-error')), '| model on screen:', shown)
        alive('playing the 3D animation')
        scroll(10, up=True)
        if e < 2: tap('strip-next', scrolls=0, wait=8)
    tap('strip-finish|finish-workout', wait=5)
    shot(label + '-after-finish')
    print('after finish', texts())
    alive('finishing')
    adb('shell', 'am', 'force-stop', APP); time.sleep(2)

def play(label):
    """Press Play on the model, look twice, and note the memory the app uses."""
    if tap('model-play', scrolls=18, must=False, wait=2, low=1750):
        shot(f'{label}-play-a'); time.sleep(2); shot(f'{label}-play-b')
        print(label, [t for t in texts() if ' view, ' in t], re.findall(r'TOTAL PSS:\s+\d+', adb('shell', 'dumpsys', 'meminfo', APP)))
        alive('pressing Play')
        tap('model-play', scrolls=0, must=False, wait=1, low=1900)
        # The emulator can report where the button was before the last scroll, so the tap lands on a link below it: go back.
        if find('resume-bar-resume'): print('the tap on Pause left the page; coming back'); tap('resume-bar-resume', scrolls=0, must=False, wait=4)

def strip(): return next((a['text'] for a in nodes() if re.match(r'Exercise \d+ of \d+', a.get('text', ''))), None)

def tour():
    """Exercises that never had a model in the app: pick from far down the list and play each one."""
    tap('Build a workout|home-start-workout|start-workout')
    tap('group-Legs', must=False); tap('group-Shoulders', must=False)
    tap('next-pick', scrolls=0)
    tap('Clear', scrolls=0, must=False)
    seen = 0
    # The one Ryan is asked to look at for the red muscles, an older one, and three of the newer ones (GYM-417).
    for name in ('barbell-bench-press', 'one-arm-dumbbell-row', 'calf-wall-stretch-with-band-pull', 'double-under-jump-rope', '10-meter-fly'):
        tap('find-exercise', scrolls=0, wait=2); adb('shell', 'input', 'text', name.replace('-', '%s')); time.sleep(2); hide_keys()
        tap('ex-pick-' + name, scrolls=6, wait=1.5, low=1900); seen += 1
        scroll(6, up=True); tap('find-clear', scrolls=0, must=False, wait=1); hide_keys()
    if find('filters-area'): tap('filters-toggle', scrolls=0, must=False, wait=1)
    for _ in range(3):
        for _ in range(6): scroll(1)
        tap('show-more', scrolls=2, must=False, wait=1, low=1750)
        for a in nodes():
            if a.get('resource-id', '').startswith('ex-pick-') and a['b'][1] > 300 and a['b'][3] < 1750:
                l, t, r, b = a['b']
                adb('shell', 'input', 'tap', str((l + r) // 2), str((t + b) // 2)); time.sleep(1); seen += 1
                print('tour picked', a['resource-id']); break
    tap('lets-go', scrolls=0, wait=8)
    for e in range(seen):
        play(f'tour-{e + 1}')
        bad = bool(find('model-error')) or bool(find('model-stand-in')) or not find('model-drag')
        print('tour', e + 1, 'MODEL MISSING' if bad else 'model shown')
        if bad: shot('model-failed'); finish(5, f'tour {e + 1}: no 3D model')
        scroll(16, up=True)
        if e < seen - 1:
            # From one exercise to the next with a finger, as Ryan does it.
            before = strip(); adb('shell', 'input', 'swipe', '900', '1250', '250', '1270', '250'); time.sleep(5)
            print('swiped', before, '->', strip()); alive('swiping')
            if strip() == before: finish(3, 'the swipe did not change the exercise')

def saved(label, want):
    """Home's Recent workouts must list this many finished today with three exercises."""
    launch(); shot(label + '-home')
    print(label, 'home', texts())
    for _ in range(10):
        if find('recent-row-1'): break
        scroll(1)
    scroll(1); shot(label + '-recent')
    # Counted in the rows' labels or in their lines, whichever the dump shows.
    now = nodes()
    got = max(([a[k] for a in now if re.search(r'Today \S+ 3 exercises', a.get(k, ''))] for k in ('content-desc', 'text')), key=len)
    print(label, 'recent', texts())
    if len(got) != want: finish(1, f'{label}: expected {want} workouts from today in Recent workouts, found {got}')
    scroll(12, up=True)

def version(): return re.findall(r'version(?:Name|Code)=\S+', adb('shell', 'dumpsys', 'package', APP))

mode = sys.argv[3]
if mode == 'update': adb('install', sys.argv[1], check=True)
else: adb('install', sys.argv[2], check=True)
if mode == 'update': adb('shell', 'svc', 'wifi', 'disable'); adb('shell', 'svc', 'data', 'disable')
adb('logcat', '-b', 'all', '-c')
adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1')
print('installed', version())
time.sleep(20)  # let the emulator settle
if mode == 'update':
    launch(); shot('old-home')
    walk('old', picks=True)
    adb('install', '-r', sys.argv[2], check=True)
    adb('shell', 'svc', 'wifi', 'enable'); adb('shell', 'svc', 'data', 'enable'); time.sleep(8)
    print('new, installed over it', version())
    saved('updated', 1)
    walk('new', picks=True)
    saved('new', 2)
    # Save workout from the day on Home, on a day with two workouts (GYM-395)
    tap('recent-day-1', scrolls=6, wait=3)
    tap('day-save-0', scrolls=6, must=False); shot('home-day-saved')
    said = [bool(find('day-saved-as-0')), texts()]
    print('day saved', said)
    if not said[0]: finish(4, 'Save workout did not say Saved')
else:
    launch(); tour()
    # What was opened once plays with no internet, after a restart.
    adb('shell', 'svc', 'wifi', 'disable'); adb('shell', 'svc', 'data', 'disable'); time.sleep(3)
    adb('shell', 'am', 'force-stop', APP); time.sleep(3); launch()
    tap('resume-bar-resume|main-workout', scrolls=0, must=False, wait=6)
    play('offline'); print('offline model on screen:', bool(find('model-drag')), 'error:', bool(find('model-error')))
    if not find('model-drag'): shot('offline-model-failed'); finish(6, 'no 3D model without internet')
finish(0, mode + ' finished without a crash')
