"""Shared by walk_open.py and walk_seven.py: walk.py's tools, the workouts as saved on the phone, and its clock."""
import datetime, json, sqlite3, tempfile, zoneinfo
src = open('.github/walk.py').read().split("\nmode = sys.argv[3]")[0]
exec(src)
LA = zoneinfo.ZoneInfo('America/Los_Angeles')
HOME = f'/data/data/{APP}'
fails = []
def ok(good, what):
    print('OK  ' if good else 'FAIL', what, flush=True)
    if not good: fails.append(what)
def sh(c): return adb('shell', c)
def loop():
    """The app's saved copy, read from its database."""
    d = tempfile.mkdtemp()
    for end in ('', '-wal'):
        data = adb('exec-out', 'cat', f'{HOME}/files/SQLite/gymbro-save.db{end}', text=False)
        if data and not data.startswith(b'cat:'): open(f'{d}/x.db{end}', 'wb').write(data)
    row = sqlite3.connect(f'{d}/x.db').execute("select value from meta where key='loop'").fetchone()
    return json.loads(row[0])
def files(): return sorted(l.split()[-1] for l in sh(f'ls -l {HOME}/files/exercise-models 2>/dev/null').splitlines()[1:])
def phone_now(): return int(sh('date +%s').strip())
def clock(to):
    sh(f'date @{int(to)}'); got = phone_now()
    if abs(got - to) > 20: finish(7, f'the clock could not be set: {got}, wanted {int(to)}')
    print('clock', datetime.datetime.fromtimestamp(got, LA).strftime('%a %d %b %H:%M'), sh('date').strip(), flush=True)
def setup(apk):
    """A phone in Ryan's time zone, late in the afternoon, when Ryan trains."""
    adb('root'); time.sleep(5); adb('wait-for-device')
    sh('settings put global auto_time 0; settings put global auto_time_zone 0; settings put global hide_error_dialogs 1')
    sh('cmd alarm set-timezone America/Los_Angeles; setprop persist.sys.timezone America/Los_Angeles')
    clock(datetime.datetime.now(LA).replace(hour=16, minute=30, second=0).timestamp())
    adb('install', apk, check=True); adb('logcat', '-b', 'all', '-c'); time.sleep(20); print('installed', version())
def pick(slug, typed=None):
    tap('find-exercise', scrolls=0, wait=2); adb('shell', 'input', 'text', (typed or slug).replace('-', '%s')); time.sleep(3); hide_keys()
    tap('ex-pick-' + slug, scrolls=6, wait=2, low=1900)
    scroll(6, up=True); tap('find-clear', scrolls=0, must=False, wait=1); hide_keys()
def begin(slugs):
    tap('home-start-workout', wait=4); tap('group-Chest', must=False); tap('next-pick', scrolls=0)
    for slug in slugs: pick(slug)
    tap('lets-go', scrolls=0, wait=9)
    if find('workout-start'): tap('workout-start', scrolls=0, must=False)
def keys(): return 'mInputShown=true' in adb('shell', 'dumpsys', 'input_method')
def log(n, weight):
    """Types a weight in set n and presses its Done button."""
    hide_keys()
    if not find(f'set-weight-{n}'): tap(f'set-{n}', scrolls=5, wait=2, low=1900); hide_keys()
    tap(f'set-weight-{n}', scrolls=6, wait=2, low=1700); adb('shell', 'input', 'text', str(weight)); time.sleep(1.5); hide_keys()
    tap(f'set-done-{n}', scrolls=6, wait=2.5, low=1850); hide_keys(); time.sleep(1.5)
def rows(saved, slug): return [(r['weight'], r['done']) for r in saved['workout']['sets'].get(slug, [])]
def stop(): adb('shell', 'am', 'force-stop', APP); time.sleep(2)
def front(): adb('shell', 'monkey', '-p', APP, '-c', 'android.intent.category.LAUNCHER', '1'); time.sleep(6)
def done(mode): finish(1 if fails else 0, f'{mode}: {len(fails)} failed: {fails}')
