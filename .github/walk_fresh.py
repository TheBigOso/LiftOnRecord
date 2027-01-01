"""The very first start of a new install, many times: both databases must open, and I agree must be kept (GYM-467).
Usage: walk_fresh.py NEW.apk times"""
exec(open('.github/phone.py').read())
adb('root'); time.sleep(5); adb('wait-for-device'); adb('install', sys.argv[1], check=True); sh('settings put global hide_error_dialogs 1'); time.sleep(15)
refused = 0; times = int(sys.argv[2])
for i in range(times):
    sh(f'pm clear {APP}'); adb('logcat', '-b', 'all', '-c'); time.sleep(4); front()  # Android's own late cleanup after the clear must be over
    for _ in range(25):  # the emulator can take a while to open the app
        kept = sh(f'ls {HOME}/files/SQLite'); log = adb('logcat', '-d', '-s', 'ReactNativeJS')
        if 'ERR_OPEN_DATABASE' in log or 'gymbro-terms.db' in kept and 'gymbro-save.db' in kept: break
        time.sleep(1)
    time.sleep(1); log = adb('logcat', '-d', '-s', 'ReactNativeJS')
    bad = 'ERR_OPEN_DATABASE' in log or 'gymbro-terms.db' not in kept or 'gymbro-save.db' not in kept
    refused += bad
    if bad:
        print('start', i + 1, 'refused:', kept.split(), 'pid', pid(), '| top', sh('dumpsys activity activities | grep -i topResumed')[:160].strip(), '| js', log[-500:].strip())
        for l in adb('logcat', '-d').splitlines():
            if re.search(r'liftonrecord|AndroidRuntime|monkey|Monkey|ReactNative|SoLoader', l): print('   ', l[:230])
        shot('model-stuck'); front(); time.sleep(8); again = adb('logcat', '-d', '-s', 'ReactNativeJS')
        print('   opened once more: pid', pid(), sh(f'ls {HOME}/files/SQLite').split(), again[-200:].strip(), flush=True)
ok(not refused, f'a database was refused in {refused} of {times} first starts')
ANSWER = False; front(); start_pid = pid(); tap('terms-agree', scrolls=0, wait=4); stop(); front(); time.sleep(5); ok(find('home-start-workout') and not find('terms-ask'), 'I agree is kept after a restart')
done('fresh')
