"""GYM-435, test only. The download percent and Try again on a simulated Android phone. Usage: walk_download.py APP.apk percent|retry|cut
This script is the server of the models: it sends a tenth of the file, waits, sends the next, so what the app says can be
compared with what was sent, and the screen is still long enough to be read."""
import base64, http.server, io, os, re, subprocess, sys, threading, time, urllib.request
APP = 'com.liftonrecord.trial'
SLUG, NAME = 'jump-rope-wheel-switch', 'Jump Rope Wheel Switch'
PART = sys.argv[2]
FROM = 'https://raw.githubusercontent.com/TheBigOso/LiftOnRecord/main/new-models/models/'
FILES = {x: urllib.request.urlopen(FROM + SLUG + x).read() for x in ('.glb', '.mask')}
TOTAL = sum(map(len, FILES.values()))
net = {'sent': 0, 'asked': 0, 'pause': 5, 'fail': False}

class Models(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        data = next((d for x, d in FILES.items() if self.path.endswith(SLUG + x)), None)
        if data is None: self.send_error(404); return
        big = len(data) > 100000
        if net['fail']: net['asked'] += big; self.send_error(500); return
        if big: net['asked'] += 1; net['sent'] = 0
        self.send_response(200); self.send_header('content-type', 'application/octet-stream'); self.send_header('content-length', str(len(data))); self.end_headers()
        step = len(data) // 10 + 1 if big else len(data)
        try:
            for at in range(0, len(data), step):
                self.wfile.write(data[at:at + step]); self.wfile.flush()
                if big: net['sent'] = min(at + step, len(data)); time.sleep(net['pause'])
        except OSError as e: print('the connection was cut:', e, flush=True)

threading.Thread(target=http.server.ThreadingHTTPServer(('0.0.0.0', 8399), Models).serve_forever, daemon=True).start()
sent = lambda: net['sent'] * 100 // TOTAL

def adb(*a, text=True):
    return subprocess.run(['adb', *a], capture_output=True, text=text, errors='replace' if text else None, timeout=400).stdout
def shot(name):
    from PIL import Image
    small = io.BytesIO(); im = Image.open(io.BytesIO(adb('exec-out', 'screencap', '-p', text=False))).convert('RGB')
    im.resize((360, im.height * 360 // im.width)).save(small, 'JPEG', quality=60)
    print(f'SHOT {PART}-{name} ' + base64.b64encode(small.getvalue()).decode(), flush=True)
def nodes():
    xml = ''
    for _ in range(8):
        # Not --compressed: the square is hidden from screen readers, and that leaves it out.
        adb('shell', 'rm', '-f', '/sdcard/ui.xml'); adb('shell', 'uiautomator', 'dump', '/sdcard/ui.xml'); xml = adb('shell', 'cat', '/sdcard/ui.xml')
        box = re.search(r'resource-id="android:id/aerr_wait"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', xml)
        if box: l, t, r, b = map(int, box.groups()); adb('shell', 'input', 'tap', str((l + r) // 2), str((t + b) // 2)); time.sleep(2); continue
        if '<node' in xml: break
        time.sleep(1)
    out = []
    for tag in re.findall(r'<node [^>]*>', xml):
        a = dict(re.findall(r'([\w-]+)="([^"]*)"', tag)); a['b'] = list(map(int, re.findall(r'\d+', a.get('bounds', '0 0 0 0')))); out.append(a)
    return out
def find(pattern, among=None):
    for a in among or nodes():
        l, t, r, b = a['b']
        if r - l > 4 and b - t > 4 and any(re.fullmatch(pattern, a.get(k, ''), re.S) for k in ('resource-id', 'text', 'content-desc')): return a
def press(a): l, t, r, b = a['b']; adb('shell', 'input', 'tap', str((l + r) // 2), str((t + b) // 2))
def said(a): return (a.get('text') or a.get('content-desc') or '') if a else ''
rows = []
def ok(good, what): rows.append(bool(good)); print('ok ' if good else 'BAD', '|', what, flush=True)
def finish(why=''):
    log = adb('logcat', '-d', '-b', 'all')
    print('\n'.join(l[:300] for l in log.splitlines() if re.search(r'ReactNativeJS|E AndroidRuntime|libc\s+: Fatal|am_crash', l))[-6000:])
    print('RESULT', PART, f'{sum(rows)} of {len(rows)} right', why); sys.exit(0 if rows and all(rows) and not why else 1)
def tap(pattern, scrolls=8, low=2400):
    for i in range(scrolls + 1):
        a = find(pattern)
        if a and (a['b'][1] + a['b'][3]) // 2 < low: press(a); print('tapped', pattern, flush=True); time.sleep(2); return
        if i < scrolls: adb('shell', 'input', 'swipe', '30', '1400', '30', '1050', '400'); time.sleep(1)
    shot('missing-' + re.sub(r'\W+', '-', pattern)); print([a.get('resource-id') or a.get('text') for a in nodes() if a.get('resource-id') or a.get('text')]); finish(f'could not find {pattern}')
def wait(pattern, seconds):
    end = time.time() + seconds
    while time.time() < end:
        a = find(pattern)
        if a: return a
        time.sleep(1)
def online(on):
    for what in ('wifi', 'data'): adb('shell', 'svc', what, 'enable' if on else 'disable')
    for _ in range(40):
        time.sleep(1.5)
        if ('1 received' in adb('shell', 'ping', '-c', '1', '-W', '1', '10.0.2.2')) == on: break
    time.sleep(3); print('connection', 'on' if on else 'off', flush=True)
def to_list():
    adb('shell', 'monkey', '-p', APP, '-c', 'android.intent.category.LAUNCHER', '1')
    if not wait('home-start-workout', 90):
        shot('no-home'); log = adb('logcat', '-d', '-t', '1500'); print('\n'.join(l[:220] for l in log.splitlines() if 'liftonrecord' in l or 'ReactNative' in l)[-5000:])
        ok(False, 'Home did not open the first time'); adb('shell', 'am', 'force-stop', APP); time.sleep(3); adb('shell', 'monkey', '-p', APP, '-c', 'android.intent.category.LAUNCHER', '1')
        if not wait('home-start-workout', 90): finish('Home did not open')
    tap('home-start-workout')
    if not find('find-exercise'):
        # Opened anew, Cardio is still chosen from before: the tap takes it off, and Next stays where it is. Then tap it again.
        tap('group-Cardio', low=1750); shot('groups'); tap('next-pick')
        if not wait('find-exercise', 6): tap('group-Cardio', low=1750); shot('groups-again'); tap('next-pick')
    tap('find-exercise')
    adb('shell', 'input', 'text', NAME.replace(' ', '%s')); time.sleep(2)
    if 'mInputShown=true' in adb('shell', 'dumpsys', 'input_method'): adb('shell', 'input', 'keyevent', '4'); time.sleep(1)
def square():
    """The words over the picture at the left of the row; None when there are none."""
    a = find(f'ex-status-{SLUG}'); return a and a.get('text')
def drawn(pattern):
    """Is a built-in picture drawn there: its gray background, and an athlete on it?"""
    from PIL import Image
    a = find(pattern)
    if not a: return False
    px = list(Image.open(io.BytesIO(adb('exec-out', 'screencap', '-p', text=False))).convert('RGB').crop(a['b']).getdata())
    gray = sum(abs(r - 0x33) < 10 and abs(g - 0x37) < 10 and abs(b - 0x3c) < 10 for r, g, b in px) / len(px)
    light = sum(min(p) > 140 for p in px) / len(px)
    print(pattern, a['b'], 'gray', round(gray, 2), 'athlete', round(light, 3), flush=True)
    return gray > 0.25 and light > 0.01
def watch(read, title, picture_at=40):
    seen, shown, end = [], False, time.time() + 150
    while time.time() < end:
        before = sent(); text = read(); after = sent()
        m = re.search(r'(\d+)%', text or '')
        if not m:
            if seen or text is None: break
            continue
        n = int(m[1]); seen.append((n, before, after)); print('says', n, '% | sent', before, 'to', after, flush=True)
        if n >= picture_at and not shown: shown = True; shot(title)
    numbers = [n for n, _, _ in seen]
    ok(len(set(numbers)) >= 4, f'{title}: different numbers {sorted(set(numbers))}')
    ok(numbers == sorted(numbers), f'{title}: never goes down')
    ok(all(n <= after + 1 for n, _, after in seen), f'{title}: never ahead of what was sent')
    ok(all(n >= before - 12 for n, before, _ in seen), f'{title}: at most one step behind what was sent')
def on_page(): return said(find(r'Downloading the 3D animation, \d+%.*|model-download-progress'))
def to_model(pattern):
    for _ in range(14):
        a = find(pattern)
        if a and 300 < a['b'][1] and a['b'][3] < 1950: return a
        adb('shell', 'input', 'swipe', '30', '1400', '30', '1100', '400'); time.sleep(1)
def model_there(title):
    a = wait('model-drag', 60); ok(a, f'{title}: the 3D model shows'); to_model('model-drag'); time.sleep(4); shot(title)
    ok(not find('model-retry'), f'{title}: no error left')

print(adb('install', sys.argv[1])); adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1'); adb('logcat', '-b', 'all', '-c')
online(True)
to_list()
if PART == 'percent':
    ok(square() is None and drawn(f'ex-picture-{SLUG}'), f'before selecting: the picture, and no status ({square()})')
    tap(f'ex-pick-{SLUG}'); watch(square, 'list')
    time.sleep(3); ok(square() is None and drawn(f'ex-picture-{SLUG}'), f'afterwards the picture alone ({square()})'); shot('list-done')
    ok(net['asked'] == 1, f'downloaded {net["asked"]} time')
    # The same on the Workout page, from a clean start.
    adb('shell', 'pm', 'clear', APP); time.sleep(5); net.update(sent=0, asked=0, pause=8); to_list(); tap(f'ex-pick-{SLUG}'); tap('lets-go')
    ok(find('exercise-name|Set 1 done'), 'the workout is open while it downloads')
    to_model('model-player'); watch(on_page, 'page'); model_there('page-done')
    ok(net['asked'] == 1, f'downloaded {net["asked"]} time')
if PART == 'retry':
    online(False)
    tap(f'ex-pick-{SLUG}'); end = time.time() + 45
    while square() != 'Not saved' and time.time() < end: time.sleep(1)
    ok(square() == 'Not saved', f'with no connection the square says {square()}'); shot('not-saved')
    tap('lets-go'); ok(find('exercise-name|Set 1 done'), 'the workout opens with no connection')
    a = wait('model-retry|Try again', 45) or to_model('model-retry|Try again'); to_model('model-retry|Try again'); ok(a, 'Try again is there'); print('says', said(find('model-error-text')))
    tap('model-retry|Try again', scrolls=2); time.sleep(8); ok(wait('model-retry|Try again', 40), 'still no connection: it says so again'); shot('failed'); ok(net['asked'] == 0, 'nothing was downloaded')
    online(True); net['pause'] = 4; tap('model-retry|Try again', scrolls=2); watch(on_page, 'again'); model_there('again-done')
    ok(net['asked'] == 1, f'downloaded {net["asked"]} time')
    # Kept: it opens again with no connection.
    online(False); adb('shell', 'am', 'force-stop', APP); time.sleep(5); adb('shell', 'monkey', '-p', APP, '-c', 'android.intent.category.LAUNCHER', '1'); wait('home-start-workout', 90); tap('Resume|resume-bar-resume', scrolls=0); model_there('kept')
if PART == 'open':
    # The app stayed on its logo a few times after its data was cleared. Is that the app, or opening it while Android still closes it?
    def opens(how, times, before):
        good = 0
        for i in range(times):
            before(); adb('logcat', '-b', 'all', '-c'); adb('shell', 'monkey', '-p', APP, '-c', 'android.intent.category.LAUNCHER', '1'); a = wait('home-start-workout', 45); good += bool(a)
            print(how, i, 'opened' if a else 'STAYED ON THE LOGO', '| pid', adb('shell', 'pidof', APP).strip(), flush=True)
            if not a: shot(f'stuck-{len(rows)}-{i}'); print('\n'.join(l[:230] for l in adb('logcat', '-d', '-b', 'all').splitlines() if APP in l or 'ReactNative' in l or 'SoLoader' in l)[:9000], flush=True)
        ok(good == times, f'{how}: opened {good} of {times}')
    def clear(rest): adb('shell', 'pm', 'clear', APP); time.sleep(rest)
    def stop(): adb('shell', 'am', 'force-stop', APP); time.sleep(5)
    opens('closed and opened again', 8, stop); opens('cleared, five seconds, opened', 8, lambda: clear(5)); opens('cleared and opened at once', 8, lambda: clear(0))
    online(False); opens('no connection, closed and opened', 8, stop); opens('no connection, cleared, five seconds, opened', 8, lambda: clear(5))
if PART.startswith('good'):
    # The press that works, twelve times from a clean app: no connection, Try again fails, then a quick download that ends in the 3D model.
    alive = 0
    for i in range(12):
        if i: online(True); adb('shell', 'pm', 'clear', APP); time.sleep(5); to_list()
        net.update(pause=0, asked=0); online(False); tap(f'ex-pick-{SLUG}'); tap('lets-go'); wait('model-retry', 45); to_model('model-retry')
        tap('model-retry', scrolls=2); wait('model-retry', 40); online(True); pid = adb('shell', 'pidof', APP).strip(); tap('model-retry', scrolls=2)
        there = wait('model-drag', 40); time.sleep(3); stayed = bool(pid) and adb('shell', 'pidof', APP).strip() == pid; alive += stayed
        print('try', i, 'stayed open' if stayed else 'THE APP CLOSED', '| model', bool(there), flush=True)
        if not stayed: print('\n'.join(l[:220] for l in adb('logcat', '-d', '-b', 'crash').splitlines()[-40:] if 'Exception' in l or 'addView' in l))
    ok(alive == 12, f'the app stayed open: {alive} of 12')
if PART.startswith('many'):
    # Try again again and again beside the picture: the server says no each time, so the error box and the loading box keep swapping.
    net['fail'] = True; tap(f'ex-pick-{SLUG}'); tap('lets-go'); wait('model-retry', 45); to_model('model-retry')
    ok(find('model-error-picture'), 'the picture is beside Try again'); pid = adb('shell', 'pidof', APP).strip(); done = 0; shot('before')
    for i in range(40):
        a = wait('model-retry', 25)
        if not a or adb('shell', 'pidof', APP).strip() != pid: break
        press(a); time.sleep(1.5); done += adb('shell', 'pidof', APP).strip() == pid
    ok(done == 40, f'Try again pressed, and the app stayed open: {done} of 40'); print('asked the server', net['asked'], 'times')
    if done == 40: net.update(fail=False, asked=0, pause=1); wait('model-retry', 25); tap('model-retry', scrolls=2); model_there('after')
if PART == 'cut':
    tap(f'ex-pick-{SLUG}'); tap('lets-go'); to_model('model-player')
    end = time.time() + 60
    while sent() < 40 and time.time() < end: time.sleep(1)
    print('cut at', sent(), '%:', on_page()); online(False); began = time.time()
    a = wait('model-retry|Try again', 90); ok(a, f'cut off halfway: Try again comes after {round(time.time() - began)} s'); print('says', said(find('model-error-text'))); shot('cut')
    online(True); net['pause'] = 4; tap('model-retry|Try again', scrolls=2); watch(on_page, 'after-cut'); model_there('after-cut-done')
if PART == 'pictures':
    # Never a connection, and then a full phone: every row has its picture, and so has the Exercise page.
    def rows_drawn(when):
        good = seen = 0
        for _ in range(4):
            time.sleep(2)
            for a in [a for a in nodes() if a.get('resource-id', '').startswith('ex-picture-') and a['b'][1] > 300 and a['b'][3] < 1500]: seen += 1; good += drawn(a['resource-id'])
            adb('shell', 'input', 'swipe', '30', '1400', '30', '700', '400')
        ok(seen >= 8 and good == seen, f'{when}: {good} of {seen} rows have their picture')
    def page_drawn(when):
        tap(f'ex-pick-{SLUG}'); tap('lets-go'); time.sleep(3)
        ok(drawn('exercise-picture'), f'{when}: the picture at the top of the Exercise page'); shot(when + '-top')
        a = wait('model-retry', 45) or to_model('model-retry'); a = to_model('model-error-picture')
        ok(a and drawn('model-error-picture'), f'{when}: the picture in place of the 3D model'); print('says', [x.get('text') for x in nodes() if x.get('text')][:30]); shot(when + '-page')
    online(False); adb('shell', 'am', 'force-stop', APP); adb('shell', 'pm', 'clear', APP); time.sleep(5); to_list(); page_drawn('offline')
    adb('shell', 'pm', 'clear', APP); time.sleep(5); adb('shell', 'monkey', '-p', APP, '-c', 'android.intent.category.LAUNCHER', '1'); wait('home-start-workout', 90); tap('home-start-workout'); tap('group-Chest', low=1750); tap('next-pick'); rows_drawn('offline'); shot('offline-list')
    online(True); adb('shell', 'pm', 'clear', APP); time.sleep(5); adb('shell', 'monkey', '-p', APP, '-c', 'android.intent.category.LAUNCHER', '1'); wait('home-start-workout', 90); time.sleep(5)
    adb('shell', 'am', 'force-stop', APP)
    for mb in (4096, 1024, 256, 64, 16, 4, 1):
        for i in range(40):
            if 'No space' in (r := subprocess.run(['adb', 'shell', f'fallocate -l {mb}M /data/local/tmp/fill-{mb}-{i} 2>&1'], capture_output=True, text=True).stdout) or r.strip(): break
    print(adb('shell', 'df', '-h', '/data'))
    to_list(); page_drawn('full'); print('says', said(find('model-error-text')))
    adb('shell', 'rm -f /data/local/tmp/fill-*')
finish()
