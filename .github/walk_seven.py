"""What is new in Pixel build 1.7, on an emulator with the real downloads. Usage: walk_seven.py NEW.apk"""
exec(open('.github/phone.py').read())
W, TO, SWIM = 'barbell-bench-press', 'one-arm-dumbbell-row', 'swimming-crawl-style'
setup(sys.argv[1])
# The terms (GYM-467), with the phone's back button
ANSWER = False; front()
for _ in range(20):
    if find('terms-ask'): break
    time.sleep(2)
start_pid = pid(); shot('home-terms'); tap('read-terms', scrolls=2); ok(find('legal-terms|terms-reading'), 'the terms open'); shot('home-terms-text')
adb('shell', 'input', 'keyevent', '4'); time.sleep(3); alive('back from the terms'); ok(find('terms-agree'), "the phone's back button goes back to the question")
tap('terms-agree', scrolls=0, wait=5); ok(find('home-start-workout'), 'I agree opens Home'); stop(); front(); time.sleep(6); start_pid = pid()
ok(not find('terms-ask') and find('home-start-workout'), 'after a restart it does not ask again')
# The data warning (GYM-465): nothing downloads before it is answered
tap('home-start-workout', wait=4); tap('group-Chest'); tap('next-pick', scrolls=0); pick(W); time.sleep(5)
scroll(6, up=True); shot('model-warning'); ok(find('data-warning-ok'), 'the data warning shows'); ok(not [f for f in files() if W in f], f'nothing downloaded yet: {files()}')
tap('data-warning-ok', scrolls=3); time.sleep(8); ok([f for f in files() if W in f], f'after OK it downloads: {files()}'); ANSWER = True
pick('sauna'); pick(SWIM)
tap('lets-go', scrolls=0, wait=9)
if find('workout-start'): tap('workout-start', scrolls=0, must=False)
# Uncheck a set (GYM-468)
log(1, 135); shot('model-set-1-done'); ok(rows(loop(), W)[0] == (135, True), 'set 1 is done')
scroll(12, up=True); tap('set-uncheck-1', scrolls=6, wait=2.5, low=1850); hide_keys(); time.sleep(1.5); shot('model-unchecked'); ok(rows(loop(), W)[0] == (135, False), f'pressing the green check makes it not done, with its weight: {rows(loop(), W)}')
tap('set-done-1', scrolls=6, wait=2.5, low=1850); hide_keys(); ok(rows(loop(), W)[0] == (135, True), 'and done again')
# The keyboard's own check mark key (GYM-469): weight, reps, the next set; after the bottom set the keyboard closes
def keyboard_top():
    out = adb('shell', 'dumpsys', 'window')
    for m in re.finditer(r'type=ime[^\n]*?frame=\[(\d+),(\d+)\]\[(\d+),(\d+)\][^\n]*?visible=true', out):
        if int(m[4]) - int(m[2]) > 300: return int(m[2])
    return None
def cursor(): return next((a.get('resource-id') for a in nodes() if a.get('focused') == 'true' and 'EditText' in a.get('class', '')), None)
def check_key(name, want):
    top = keyboard_top()
    if not top: ok(False, f'{name}: the keyboard is not up'); return
    adb('logcat', '-c'); adb('shell', 'input', 'tap', '945', str(int(top + (2337 - top) * .75))); time.sleep(2.5); alive(name)
    hides = len(re.findall(r'onRequestHide|onHidden', adb('logcat', '-d', '-s', 'ImeTracker'))); now, at = keyboard_top(), cursor(); shot('model-key-' + name)
    if want is None: ok(not now, f'{name}: the keyboard closed'); return
    box = find(want); ok(now and at == want and hides == 0, f'{name}: cursor in {at}, wanted {want}; keyboard up {bool(now)}, asked to close {hides} times')
    ok(box and now and box['b'][3] <= now, f"{name}: the box is above the keyboard: {box and box['b']}, keyboard at {now}")
def type_(text): adb('shell', 'input', 'text', text); time.sleep(1.5)
saved_row = lambda n: loop()['workout']['sets'][W][n - 1]
total = len(rows(loop(), W)); print('sets', total)
if not find('set-weight-2'): tap('set-2', scrolls=5, wait=2.5, low=1900)
tap('set-weight-2', scrolls=5, wait=2.5, low=1700); shot('model-key-before')
for k in range(2, total + 1):
    type_(str(140 + 5 * k)); check_key(f'weight-{k}', f'set-reps-{k}'); ok(not saved_row(k)['done'], f'set {k} is not done yet after its weight')
    type_(str(4 + k)); check_key(f'reps-{k}', f'set-weight-{k + 1}' if k < total else None); r = saved_row(k)
    ok((r['weight'], r['reps'], r['done']) == (140 + 5 * k, 4 + k, True), f'set {k} is saved as typed and done: {r}')
hide_keys()
# Change the exercise (GYM-463)
kept = rows(loop(), W); scroll(12, up=True); tap('exercise-change', scrolls=2, wait=3); tap('change-find', scrolls=2, wait=2); adb('shell', 'input', 'text', 'one%sarm%sdumbbell%srow'); time.sleep(3); shot('model-change-list')
a = find('change-to-' + TO); ok(a, 'the right exercise is found with the keyboard open')
tap('change-to-' + TO, scrolls=4, wait=5, low=1900); shot('model-changed'); now = loop(); ok(rows(now, TO) == kept and W not in now['session']['pickedExercises'], f'its sets moved along: {rows(now, TO)}')
tap('exercise-changed-undo', scrolls=3, wait=4); ok(rows(loop(), W) == kept, 'Undo puts it back')
# By time (GYM-471, GYM-472)
scroll(12, up=True); tap('strip-next', scrolls=0, wait=6); shot('model-sauna'); ok(find('time-card') or find('set-minutes-1'), 'the sauna asks for minutes')
tap('time-done-1', scrolls=6, wait=3, low=1850); got = loop()['workout']['sets'].get('sauna', []); ok(got and got[0].get('minutes') == 15 and got[0]['done'], f'the sauna is saved: {got}')
scroll(12, up=True); tap('strip-next', scrolls=0, wait=6); tap('set-minutes-1', scrolls=5, wait=2, low=1700); adb('shell', 'input', 'text', '25'); time.sleep(1.5); shot('model-swim-typing'); hide_keys()
tap('time-done-1', scrolls=6, wait=3, low=1850); got = loop()['workout']['sets'].get(SWIM, []); ok(got and got[0].get('minutes') == 25 and got[0]['done'], f'the swim is saved: {got}'); shot('model-swim')
# The timer beside the icon (GYM-473): from the workout's start, also after the app was closed
def timer():
    said = (find('workout-timer') or {}).get('text', ''); parts = [int(x) for x in said.split(':')] if re.fullmatch(r'[\d:]+', said) else []
    return sum(x * 60 ** i for i, x in enumerate(reversed(parts))) if parts else None
def right(): return abs((timer() or -999) - (phone_now() - loop()['workout']['startedAt'] / 1000)) < 12
ok(right(), f'the timer counts from the start: {timer()}'); shot('model-timer'); stop(); launch(); ok(right(), f'and after the app was closed: {timer()}'); shot('home-timer')
adb('shell', 'input', 'keyevent', '3'); time.sleep(40); front(); ok(right(), f'and after 40 seconds in the background: {timer()}')
tap('resume-bar-resume|main-workout', scrolls=0, must=False, wait=6)
for _ in range(3):
    if find('finish-workout'): break
    tap('strip-next', scrolls=0, must=False, wait=5)
# Finish, then put it on yesterday (GYM-461)
scroll(12, up=True); tap('finish-workout', scrolls=0, wait=5); shot('finish'); ok(not find('workout-timer'), 'the timer is gone after Finish'); said = ' '.join(texts()); ok(re.search(r'4\d min', said), 'the page after Finish counts the 15 and 25 minutes as time training'); was = loop()['workout']['finished'][0]
yesterday = datetime.datetime.fromtimestamp(was['finishedAt'] / 1000, LA) - datetime.timedelta(days=1)
tap('stats-change-day', scrolls=14, wait=2.5, low=1850); scroll(1)
if yesterday.day > datetime.datetime.fromtimestamp(was['finishedAt'] / 1000, LA).day: tap('stats-change-day-earlier', scrolls=3, low=1850)
tap(f'stats-change-day-{yesterday:%Y-%m-%d}', scrolls=5, wait=3, low=1900); shot('finish-moved'); moved = loop()['workout']['finished'][0]
ok(datetime.datetime.fromtimestamp(moved['finishedAt'] / 1000, LA).date() == yesterday.date() and moved['exercises'] == was['exercises'], f"moved to yesterday with everything in it: {datetime.datetime.fromtimestamp(moved['finishedAt'] / 1000, LA)}")
# Downloads off (GYM-464)
stop(); launch(); tap('profile-button', scrolls=0, wait=4); tap('auto-download-off', scrolls=25, wait=2, low=1900); shot('model-setting'); ok(loop()['session'].get('autoDownload') == 'off', 'automatic downloads are off')
stop(); launch(); had = files(); tap('home-start-workout', wait=4); tap('group-Chest', must=False); tap('next-pick', scrolls=0); pick('10-meter-fly'); time.sleep(8); ok(files() == had, 'with it off, picking an exercise downloads nothing'); shot('model-off')
done('new in 1.7')
