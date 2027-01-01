"""What is new in Pixel build 1.9, on an emulator. Usage: walk_nine.py OLD.apk NEW.apk update|sets|screen
update: 1.8 with a finished and a saved workout, 1.9 over it: nothing saved changes, then Fresh ideas and Never tried
(GYM-908). sets: one-tap sets with plus and minus on the rows (GYM-916), and where a workout is saved (GYM-397).
screen: the screen stays on in a workout only, with the phone set to sleep after 15 seconds (GYM-916)."""
exec(open('.github/phone.py').read())
OLD, NEW, mode = sys.argv[1:4]
W, ROW = 'barbell-bench-press', 'one-arm-dumbbell-row'
def end(): hide_keys(); scroll(14, up=True); tap('finish-workout', scrolls=0, wait=5)
def home(): tap('stats-done', scrolls=12, must=False, wait=4); stop(); launch()
def ids(prefix): return [a['resource-id'][len(prefix):] for a in nodes() if a.get('resource-id', '').startswith(prefix) and not a['resource-id'].endswith('-when')]
def sets(slug=W): return [(r['weight'], r['reps'], r['done']) for r in loop()['workout']['sets'].get(slug, [])]
if mode == 'update':
    setup(OLD); launch(); begin([W]); log(1, 135); log(2, 140); end(); home()
    tap('recent-day-1', scrolls=8, wait=3); tap('day-save-0', scrolls=8, wait=3); time.sleep(2); before = loop(); stop()
    ok(len(before['workout']['finished']) == 1 and len(before['saved']['saved']) == 1, '1.8 has one finished and one saved workout')
    adb('install', '-r', NEW, check=True); print('updated', version()); ok(loop() == before, 'installing changes nothing that is saved')
    ANSWER = False; front(); time.sleep(6); ok(find('home-start-workout') and not find('terms-ask'), 'it opens on Home: no login, no terms again'); ANSWER = True
    launch(); time.sleep(4); shot('home-updated'); now = loop()
    for part in ('session', 'weighIns', 'saved'): ok(now[part] == before[part], f'{part} is as it was')
    ok(now['workout']['finished'] == before['workout']['finished'], 'the finished workout is exactly as it was')
    # Fresh ideas, the last card on Home
    for _ in range(14):
        if find('fresh-ideas-shuffle'): break
        scroll(1)
    scroll(2); first = ids('fresh-idea-'); shot('home-fresh-ideas'); print('ideas', first, texts()[-30:])
    ok(first and W not in first, f'Fresh ideas shows exercises, without the one done today: {first}')
    for _ in range(4):
        if find('fresh-ideas-shuffle'): break
        scroll(1, up=True)
    tap('fresh-ideas-shuffle', scrolls=0, wait=3); scroll(1); other = ids('fresh-idea-'); ok(other and other != first, f'Shuffle gives others: {other}')
    tap('fresh-idea-' + other[0], scrolls=3, wait=9, low=2100); shot('model-idea'); ok(find('view-add'), 'an idea opens its page with Add')
    stop(); launch()
    # Never tried, on Pick exercises
    tap('home-start-workout', wait=4); tap('group-Chest', must=False); tap('next-pick', scrolls=0)
    def listed(): scroll(3, up=True); tap('find-clear', scrolls=0, must=False, wait=1); tap('find-exercise', scrolls=0, wait=2); adb('shell', 'input', 'text', W.replace('-', '%s')); time.sleep(3); hide_keys(); return bool(find('ex-pick-' + W))
    ok(listed(), 'Barbell Bench Press is in the list')
    if not find('never-tried'): tap('filters-toggle', scrolls=0, wait=2)
    tap('never-tried', scrolls=0, wait=3); shot('model-never-tried'); ok(not listed(), 'Never tried leaves out the one that was done'); shot('model-never-tried-search')
elif mode == 'sets':
    setup(NEW); launch(); begin([W]); hide_keys()
    for _ in range(6):
        if find('set-tick-1') and find('set-quick-2'): break
        scroll(1)
    shot('model-rows'); start = sets(); print('sets at the start', start)
    tap('set-tick-1', scrolls=4, wait=2.5, low=1900); time.sleep(1); got = sets()
    ok(got[0][2] and got[0][:2] == (start[0][:2] if start else got[0][:2]), f'one tap logs set 1 at its numbers: {got}'); ok(not keys(), 'without the keyboard'); shot('model-one-tap')
    ok(not got[1][2], 'set 2 still waits')
    # Set 2 is open now, so set 3 has plus and minus on its row
    b4 = got[2]; tap('set-quick-weight-more-3', scrolls=6, wait=2, low=1900); tap('set-quick-weight-more-3', scrolls=6, wait=2, low=1900); tap('set-quick-weight-less-3', scrolls=6, wait=2, low=1900); tap('set-quick-reps-more-3', scrolls=6, wait=2, low=1900); time.sleep(1)
    got = sets(); ok(got[2][0] > b4[0] and got[2][1] == b4[1] + 1 and not got[2][2], f'plus and minus on the row: {b4} became {got[2]}'); ok(not got[1][2], 'and set 2 still waits')
    tap('set-tick-3', scrolls=4, wait=2.5, low=1900); time.sleep(1); ok(sets()[2] == (*got[2][:2], True), f'one tap logs set 3 at the changed numbers: {sets()}')
    # Quick taps, one after the other, straight after each other
    hide_keys(); a = find('set-tick-2') or (scroll(3, up=True), find('set-tick-2'))[1]; l, t, r, b = a['b']
    adb('shell', 'input', 'tap', str((l + r) // 2), str((t + b) // 2)); time.sleep(.4); late = find('set-tick-4'); print('set 4 at once', late and late['b'])
    if late: l, t, r, b = late['b']; adb('shell', 'input', 'tap', str((l + r) // 2), str((t + b) // 2))
    time.sleep(2); got = sets(); ok(got[1][2] and (not late or got[3][2]), f'quick taps land: {got}'); shot('model-all-tapped')
    end(); shot('finish'); said = ' '.join(t or '' for t in texts())
    for _ in range(5):
        if 'Saved on this phone only' in said: break
        scroll(1); said = ' '.join(t or '' for t in texts())
    ok('Saved on this phone only' in said, 'after Finish it says where the workout is saved'); shot('finish-saved-where')
    want = sum(d for *_, d in got); home(); done_ = loop()['workout']['finished']
    ok(len(done_) == 1 and sum(s['done'] for s in done_[0]['exercises'][0]['sets']) == want, f'the {want} tapped sets are kept after a restart')
else:
    def awake(): return re.findall(r'mWakefulness=(\w+)', sh('dumpsys power'))[:1] == ['Awake']
    def wake(): sh('input keyevent 224; wm dismiss-keyguard'); time.sleep(2); ok(awake(), 'the screen is on')
    def rest(want, what):
        """45 seconds without a touch: does the screen sleep?"""
        print('holds it on:', re.findall(r'\S*KEEP_SCREEN_ON\S*', sh('dumpsys window windows'))[:2]); time.sleep(45)
        got = awake(); ok(got == want, f'{what}: the screen is {"on" if got else "off"}'); wake()
    setup(NEW); sh('settings put global stay_on_while_plugged_in 0; settings put system screen_off_timeout 15000; locksettings set-disabled true; settings put secure doze_enabled 0')
    print('sleeps after', sh('settings get system screen_off_timeout').strip(), 'plugged', sh('settings get global stay_on_while_plugged_in').strip()); wake(); launch()
    rest(False, 'Home, no workout'); launch()
    wake(); sh('settings put system screen_off_timeout 600000'); begin([W]); log(1, 135); hide_keys(); sh('settings put system screen_off_timeout 15000')
    rest(True, 'in a workout'); shot('model-still-on')
    adb('shell', 'input', 'keyevent', '3'); time.sleep(3); rest(False, 'a workout open, but another app in front')
    front(); rest(True, 'back in the workout')
    sh('settings put system screen_off_timeout 600000'); tap('resume-bar-resume', scrolls=0, must=False, wait=5); end(); shot('finish'); sh('settings put system screen_off_timeout 15000')
    rest(False, 'after Finish')
done(mode)
