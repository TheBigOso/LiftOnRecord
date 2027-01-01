"""Starts the app many times in a row and counts the starts where it closed by itself (Android's memory checker, see
liftonrecord/plugins/without-memory-sampler.js). Usage: walk_starts.py APP.apk new|old times [forced]
forced: the checker is switched on for the app, to show that this is what closed it. Otherwise it starts as on a phone."""
import re, subprocess, sys, time
APP = 'com.liftonrecord.trial'
def adb(*a): return subprocess.run(['adb', *a], capture_output=True, text=True, errors='replace', timeout=300).stdout
def sh(c): return adb('shell', c)
kind, times, forced = sys.argv[2], int(sys.argv[3]), sys.argv[4:] == ['forced']
adb('root'); time.sleep(5); adb('wait-for-device'); print(adb('install', sys.argv[1]).strip())
sh('settings put global hide_error_dialogs 1')
# Watching every block fills the checker before the app's code runs, so it takes about one in 40 and has room for many.
if forced:
    for name, value in (('sample_rate', 40), ('process_sampling', 1), ('max_allocs', 30000)):
        sh(f'setprop libc.debug.gwp_asan.{name}.app_default {value}'); print(name, sh(f'getprop libc.debug.gwp_asan.{name}.app_default').strip())
time.sleep(20); closed = 0
if kind == 'new':
    # The terms are answered first (GYM-467), so that every counted start opens the whole app.
    sh(f'monkey -p {APP} -c android.intent.category.LAUNCHER 1')
    for _ in range(20):
        time.sleep(3); sh('uiautomator dump --compressed /sdcard/ui.xml')
        box = re.search(r'resource-id="terms-agree"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', sh('cat /sdcard/ui.xml'))
        if box: l, t, r, b = map(int, box.groups()); sh(f'input tap {(l + r) // 2} {(t + b) // 2}'); time.sleep(6); break
    else: print('RESULT the terms did not show'); sys.exit(1)
for i in range(times):
    adb('logcat', '-b', 'all', '-c'); sh('am force-stop ' + APP); time.sleep(1)
    sh(f'monkey -p {APP} -c android.intent.category.LAUNCHER 1')
    pid = ''
    for _ in range(20):
        time.sleep(.5); pid = sh('pidof ' + APP).strip()
        if pid: break
    time.sleep(9); now = sh('pidof ' + APP).strip()
    if not pid or now != pid:
        closed += 1; log = adb('logcat', '-d', '-b', 'all')
        if closed <= 2: print(f'start {i + 1} closed'); print('\n'.join(l[:220] for l in log.splitlines() if re.search(r'F DEBUG|am_crash|AndroidRuntime|has died.*lifton|liftonrecord.*has died', l))[:6000])
print(f'RESULT {kind}: closed by itself {closed} of {times} starts')
sys.exit(1 if kind == 'new' and closed else 0)
