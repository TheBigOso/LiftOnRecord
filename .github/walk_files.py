"""GYM-447, on an emulator: where the downloaded exercises are, what an update, a clean-up and deleting the app do to
them (place), and what a full phone does (full). Usage: walk_files.py OLD.apk NEW.apk place|full-old|full-new"""
import sqlite3, tempfile
src = open('.github/walk.py').read().split("\nmode = sys.argv[3]")[0]
a, b = "adb('shell', 'uiautomator', 'dump', '--compressed', '/sdcard/ui.xml')", "adb('shell', 'cat', '/sdcard/ui.xml')"
assert a in src and b in src
# The page is read without writing a file on the phone, which a full one would refuse.
src = src.replace(a, 'pass').replace(b, "adb('exec-out', 'uiautomator', 'dump', '--compressed', '/dev/tty')")
src = src.replace('capture_output=True, text=text, timeout=400)', "capture_output=True, text=text, timeout=400, **({'errors': 'replace'} if text else {}))")
exec(src)
OLD, NEW, mode = sys.argv[1:4]
HOME = f'/data/data/{APP}'
WITH, WITHOUT = 'barbell-bench-press', '10-meter-fly'  # with and without a picture that ships with the app
fails = []
def ok(good, what):
    print('OK  ' if good else 'FAIL', what, flush=True)
    if not good: fails.append(what)
def sh(c): return adb('shell', c)
def files(): return sorted(l.split()[-1] for l in sh(f'ls -l {HOME}/files/exercise-models 2>/dev/null').splitlines()[1:])
def free(): return int(sh('df -k /data').splitlines()[-1].split()[3]) // 1024
def net(on):
    for x in ('wifi', 'data'): adb('shell', 'svc', x, 'enable' if on else 'disable')
    time.sleep(8 if on else 3)
def pick(name):
    tap('find-exercise', scrolls=0, wait=2); adb('shell', 'input', 'text', name.replace('-', '%s')); time.sleep(3); hide_keys()
    tap('ex-pick-' + name, scrolls=6, wait=2, low=1900)
    time.sleep(6); shot('list-model-' + name)
    print('row', name, 'picture:', bool(find('ex-picture-' + name)), 'square says', texts()[:40])
    scroll(6, up=True); tap('find-clear', scrolls=0, must=False, wait=1); hide_keys()
def open_workout(names):
    tap('Build a workout|home-start-workout|start-workout'); tap('group-Chest'); tap('next-pick', scrolls=0); tap('Clear', scrolls=0, must=False)
    for name in names: pick(name)
    tap('lets-go', scrolls=0, wait=10)
def look(label):
    """Down to the 3D box; what it shows."""
    for _ in range(14):
        if find('model-drag|model-error'): break
        scroll(1)
    scroll(1); time.sleep(3); shot(label + '-model')
    got = 'plays' if find('model-drag') else 'error' if find('model-error') else 'neither'
    said = [t for t in texts() if re.search('full|room|space|connection|load|saved', t)]
    print(label, '3D box:', got, '| picture beside the error:', bool(find('model-error-picture')), '|', said, flush=True)
    return got, ' '.join(said)
def loop():
    """The workout as it is saved on the phone."""
    d = tempfile.mkdtemp()
    for end in ('', '-wal'):
        data = adb('exec-out', 'cat', f'{HOME}/files/SQLite/gymbro-save.db{end}', text=False)
        if data and not data.startswith(b'cat:'): open(f'{d}/x.db{end}', 'wb').write(data)
    try:
        row = sqlite3.connect(f'{d}/x.db').execute("select value from meta where key='loop'").fetchone()
        return row[0] if row else ''
    except Exception as e: return f'unreadable: {e}'
def done_sets(): return len(re.findall(r'"done":true', loop()))
def set_done(n):
    scroll(16, up=True)
    if not find(f'set-done-{n}|set-editor-{n}|set-weight-{n}'): tap(f'set-{n}', scrolls=6, wait=1.5, low=1900)
    tap(f'set-done-{n}', scrolls=6, wait=3, low=1850); hide_keys(); time.sleep(2)
def fill(leave):
    sh('rm -f /data/fill*'); time.sleep(1)
    print('free before', free(), 'MB'); sh(f'fallocate -l {(free() - leave) * 1024 * 1024} /data/fill1')
    if not leave: sh('dd if=/dev/zero of=/data/fill2 bs=1m 2>/dev/null; dd if=/dev/zero of=/data/fill3 bs=4k 2>/dev/null')
    print('free now', free(), 'MB', sh('df -k /data').splitlines()[-1], flush=True)

adb('root'); time.sleep(5); adb('wait-for-device')
print('root:', sh('id')[:30], '| screen read:', len(nodes()))
adb('install', NEW if mode in ('full-new', 'levels', 'retry-new', 'warn', 'again-new', 'stress') else OLD, check=True)
adb('logcat', '-b', 'all', '-c'); sh('settings put global hide_error_dialogs 1'); time.sleep(20)
print('installed', version(), '| backup allowed:', 'ALLOW_BACKUP' in adb('shell', 'dumpsys', 'package', APP))

if mode == 'place':
    launch(); open_workout([WITH, WITHOUT]); ok(look('old')[0] == 'plays', '1.5 plays a downloaded model')
    before = files(); print('files', before, sh(f'ls -ld {HOME}/files/exercise-models'))
    ok(len(before) >= 2, "1.5 saves them in the app's private files folder")
    out = sh(f"find /sdcard/ /data/media -name '*.glb' -o -name '*{APP}*' 2>/dev/null"); print('shared storage:', out)
    ok('.glb' not in out, 'nothing on the shared storage')
    other = sh("run-as com.android.shell ls 2>&1; su 2000 ls " + HOME + " 2>&1"); print('another user of the phone sees:', other[-120:])
    set_done(1); n = done_sets(); print('sets done', n)
    adb('install', '-r', NEW, check=True); print('updated', version())
    ok(set(before) <= set(files()), 'an update keeps every file'); ok(done_sets() == n and n > 0, 'an update keeps the logged set')
    sh(f'mkdir -p {HOME}/cache; echo x > {HOME}/cache/probe; chmod 666 {HOME}/cache/probe'); sh('pm trim-caches 999999999999'); time.sleep(5)
    print('cache after the clean-up:', sh(f'ls {HOME}/cache'))
    ok(set(before) <= set(files()), "the phone's own clean-up keeps every file")
    net(False); launch(); tap('resume-bar-resume|main-workout', scrolls=0, must=False, wait=6)
    ok(look('updated-offline')[0] == 'plays', 'after the update it plays with no internet'); net(True)
    adb('shell', 'am', 'force-stop', APP); print('uninstall', adb('uninstall', APP)); time.sleep(3)
    left = sh(f"find /data /sdcard/ \\( -name '*{APP}*' -o -name '*exercise-models*' -o -name '10-meter-fly*' \\) -not -path '/proc/*' 2>/dev/null"); print('left behind:', left or 'nothing')
    ok('.glb' not in left and 'exercise-models' not in left and f'/data/{APP}' not in left, 'deleting the app removes every file')
    adb('install', NEW, check=True); print('after installing again', files(), 'sets', done_sets()); ok(not files(), 'a new install starts with none')
elif mode == 'warn':
    # A phone that gets full during a workout (GYM-459).
    def warned():
        said = ' '.join(texts()); return 'full' if 'Your phone is full' in said and 'not being saved' in said else 'unread' if 'cannot be opened' in said else 'other' if 'not being saved' in said else ''
    launch(); open_workout([WITH]); set_done(1); ok(done_sets() == 1 and not warned(), 'with room the set is saved, no warning')
    fill(0); set_done(2); time.sleep(3); shot('warn-model'); ok(warned() == 'full', f'full: the warning shows ({warned()})'); ok(done_sets() == 1, 'the second set is not on the phone yet')
    sh('rm -f /data/fill*'); time.sleep(12); alive('getting room again'); shot('room-again-model')
    ok(not warned(), 'room again: the warning goes by itself'); ok(done_sets() == 2, f'both sets are on the phone ({done_sets()})')
    fill(0); adb('shell', 'am', 'force-stop', APP); time.sleep(3); launch(); shot('home-opened-full')
    print('opened on a full phone, warning:', repr(warned()), [t for t in texts()][:40]); ok(done_sets() == 2, 'opening it on a full phone keeps both sets')
    sh('rm -f /data/fill*'); time.sleep(10); print('room again, warning:', repr(warned()))
    adb('shell', 'am', 'force-stop', APP); time.sleep(3); launch(); ok(done_sets() == 2 and not warned(), 'after a restart with room both sets are there, no warning')
    tap('resume-bar-resume|main-workout', scrolls=0, must=False, wait=6); shot('after-restart-model'); ok(any('2 of 4 sets done' in t for t in texts()), 'the workout page shows both')
elif mode == 'stress':
    # Try again beside a picture closed the app about every second time: many times over, without and with a connection.
    for i in range(7):
        sh(f'pm clear {APP}'); net(True); launch(); net(False); open_workout([WITH]); ok(look(f'stress-{i}')[0] == 'error', f'{i}: an error')
        for k in range(4): tap('model-retry', scrolls=5, wait=2, low=1880); alive(f'Try again {i}.{k} without a connection')
        net(True); tap('model-retry', scrolls=5, wait=1, low=1880)
        for _ in range(4): time.sleep(3); alive(f'Try again {i} with a connection')
        ok(look(f'after-{i}')[0] == 'plays', f'{i}: Try again works')
elif mode.startswith('again'):
    # The case that closed the app once: Try again after the app was closed and opened with a workout going. Four times over.
    for i, name in enumerate([WITH, WITHOUT, WITH, WITH]):
        sh(f'pm clear {APP}'); net(True); launch(); net(False); open_workout([name, WITHOUT if name == WITH else WITH]); look(f'first-{i}'); set_done(1)
        adb('shell', 'am', 'force-stop', APP); time.sleep(2); launch(); tap('resume-bar-resume|main-workout', scrolls=0, must=False, wait=6)
        ok(look(f'again-{i}')[0] == 'error', f'{i} {name}: an error after opening again'); net(True); tap('model-retry', scrolls=3, wait=1)
        for _ in range(5): time.sleep(3); alive(f'Try again {i} {name}')
        ok(look(f'after-{i}')[0] == 'plays', f'{i} {name}: Try again works after opening again')
elif mode.startswith('retry'):
    # Try again after a failed download, once the connection is back, on several exercises.
    names = [WITH, WITHOUT, 'one-arm-dumbbell-row', 'double-under-jump-rope']
    launch(); net(False); open_workout(names)
    for i, name in enumerate(names):
        got, _ = look(f'retry-{i}'); ok(got == 'error', f'{name}: no connection, so an error')
        net(True); tap('model-retry', scrolls=3, wait=1)
        for _ in range(4): time.sleep(3); alive('Try again on ' + name)
        ok(look(f'after-{i}')[0] == 'plays', f'{name}: Try again works')
        net(False); scroll(16, up=True)
        if i < len(names) - 1: tap('strip-next', scrolls=0, wait=6)
elif mode == 'levels':
    # Which amount of free space still lets the app save a set, and what the phone answers when it does not.
    launch(); open_workout([WITH]); scroll(16, up=True)
    uid = sh(f'stat -c %u {HOME}').strip(); print('file system', sh('mount | grep " /data "')[:300], '| app user', uid)
    print('settings', sh('settings list global | grep -i storage; settings get secure sysui_qs_tiles')[:200])
    was = loop(); print('saved at the start', len(was))
    for leave in (3000, 600, 300, 150, 100, 60, 30, 0):
        fill(leave); avail = free()
        put = sh(f'su {uid} sh -c "dd if=/dev/zero of={HOME}/files/probe bs=4k count=64 2>&1"').strip().splitlines()[-1:]; sh(f'rm -f {HOME}/files/probe')
        before = loop(); tap('sets-more', scrolls=4, wait=4, low=1900); now = loop()
        print('LEVEL', leave, 'free', avail, '| app user can write:', put, '| saved:', now != before, '| lengths', len(before), len(now), '|', ' '.join(sh(f'ls -l {HOME}/files/SQLite').split()[-24:]), flush=True)
    print('app said', [l[-260:] for l in adb('logcat', '-d', text=False).decode('utf8', 'replace').splitlines() if re.search('could not be saved|trimmed|SQLITE|disk is full|No space|ENOSPC', l)][-12:])
    sh('rm -f /data/fill*')
else:
    launch(); fill(250 if mode == 'full-new' else 0)
    open_workout([WITH, WITHOUT]); got, said = look('full')
    ok(got == 'error', 'the 3D model cannot be saved'); ok('full' in said and 'No connection' not in said, 'it says the phone is full, not no connection')
    ok(bool(find('model-error-picture')), "the exercise's picture shows")
    set_done(1); n = done_sets(); ok(n == 1, f'the set is saved on the phone ({n})')
    adb('shell', 'am', 'force-stop', APP); time.sleep(2); launch(); print('opens again on a full phone; sets saved:', done_sets())
    ok(done_sets() >= 1, 'the first set is still there after a restart')
    tap('resume-bar-resume|main-workout', scrolls=0, must=False, wait=6)
    sh('rm -f /data/fill*'); time.sleep(3); print('free again', free(), 'MB')
    look('before-try-again')
    if tap('model-retry', scrolls=3, must=False, wait=15): ok(look('try-again')[0] == 'plays', 'Try again works once there is space')
    left = sh(f'ls -l {HOME}/cache | grep model-download'); ok(not left.strip(), 'no half downloads left behind ' + left)
finish(1 if fails and mode != 'full-old' else 0, f'{mode}: {len(fails)} failed: {fails}')
