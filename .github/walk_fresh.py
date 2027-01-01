"""The very first start of a new install, many times: both databases must open, and I agree must be kept (GYM-467).
Usage: walk_fresh.py NEW.apk times"""
exec(open('.github/phone.py').read())
adb('root'); time.sleep(5); adb('wait-for-device'); adb('install', sys.argv[1], check=True); sh('settings put global hide_error_dialogs 1'); time.sleep(15)
refused = 0; times = int(sys.argv[2])
for i in range(times):
    sh(f'pm clear {APP}'); adb('logcat', '-b', 'all', '-c'); front(); time.sleep(3)
    log = adb('logcat', '-d', '-s', 'ReactNativeJS'); kept = sh(f'ls {HOME}/files/SQLite')
    bad = 'ERR_OPEN_DATABASE' in log or 'gymbro-terms.db' not in kept or 'gymbro-save.db' not in kept
    refused += bad
    if bad: print('start', i + 1, 'refused:', kept.split(), log[-600:])
ok(not refused, f'a database was refused in {refused} of {times} first starts')
ANSWER = False; front(); tap('terms-agree', scrolls=0, wait=4); stop(); front(); time.sleep(5); ok(find('home-start-workout') and not find('terms-ask'), 'I agree is kept after a restart')
done('fresh')
