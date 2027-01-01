"""Updating Ryan's phone from the build on it (1.8, or 1.7 if 1.8 was skipped) to 1.9 with a finished workout and an open one (GYM-462), at the times Ryan trains.
open: updated two hours in, so it must carry on, and close by itself once it is left for 9 hours.
close: updated the next day, so it must close at once, on the day it was done. Usage: walk_open.py OLD.apk NEW.apk open|close"""
exec(open('.github/phone.py').read())
OLD, NEW, mode = sys.argv[1:4]
FIRST, A, B = 'barbell-bench-press', 'one-arm-dumbbell-row', '10-meter-fly'
def ends(w): return datetime.datetime.fromtimestamp(w['finishedAt'] / 1000, LA).strftime('%a %d %b %H:%M')
setup(OLD); launch()
begin([FIRST]); log(1, 135); log(2, 140); scroll(12, up=True); tap('finish-workout', scrolls=0, wait=5); shot('finish-old'); tap('stats-done', scrolls=10, must=False, wait=4)
before = loop(); ok(len(before['workout']['finished']) == 1, 'the old app saved a finished workout'); stop(); launch()
begin([A, B]); log(1, 55); log(2, 60); before = loop(); stop()
print('the old app left open', rows(before, A), 'started', before['workout']['startedAt'], 'finished', [(w['name'], ends(w)) for w in before['workout']['finished']])
ok(before['session']['workoutInProgress'] and rows(before, A)[:2] == [(55, True), (60, True)], 'the old app has an open workout with two checked sets')
started = before['workout']['startedAt'] / 1000
clock(started + (2 if mode == 'open' else 20) * 3600)
adb('install', '-r', NEW, check=True); print('updated', version())
ok(loop() == before, 'installing the update changes nothing that is saved')
ANSWER = False; front(); time.sleep(6); ok(not find('terms-ask'), 'the terms agreed to in the old app are not asked again'); ANSWER = True
launch(); time.sleep(4); shot('home-updated'); now = loop(); print('on Home', texts()[:40])
same = [w for w in now['workout']['finished'] if w['finishedAt'] == before['workout']['finished'][0]['finishedAt']]
ok(same and same[0]['exercises'] == before['workout']['finished'][0]['exercises'], 'the finished workout is exactly as it was')
def closed(now, want_sets, want_end, when):
    new = [w for w in now['workout']['finished'] if w['finishedAt'] != before['workout']['finished'][0]['finishedAt']]
    ok(not now['session']['workoutInProgress'] and len(new) == 1, f'{when}: the open workout was closed and saved once ({len(new)})')
    if not new: return
    got = [(r['weight'], r['done']) for e in new[0]['exercises'] if e['id'] == A for r in e['sets'] if r['done']]
    ok(got == want_sets, f'{when}: its checked sets are kept: {got}'); ok(abs(new[0]['finishedAt'] / 1000 - want_end) < 90, f'{when}: it ends {ends(new[0])}, wanted {datetime.datetime.fromtimestamp(want_end, LA):%a %d %b %H:%M}')
if mode == 'open':
    ok(now['session']['workoutInProgress'] and rows(now, A) == rows(before, A) and now['workout']['startedAt'] == before['workout']['startedAt'], f'two hours in, the workout is still open with its sets: {rows(now, A)}')
    tap('resume-bar-resume|main-workout', scrolls=0, must=False, wait=7); shot('model-resumed'); print('workout page', texts()[:30])
    log(3, 65); now = loop(); ok(rows(now, A)[:3] == [(55, True), (60, True), (65, True)], f'a third set goes on from there: {rows(now, A)}')
    last = now['workout'].get('lastEntryAt', 0) / 1000; ok(abs(last - phone_now()) < 120, 'the time of the last set is kept')
    adb('shell', 'input', 'keyevent', '3'); time.sleep(3); clock(last + 7 * 3600); front(); ok(loop()['session']['workoutInProgress'], 'after 7 hours it is still open')
    adb('shell', 'input', 'keyevent', '3'); time.sleep(3); clock(last + 9 * 3600); front(); time.sleep(4); alive('coming back after 9 hours'); shot('home-closed')
    said = ' '.join(texts()); print('said', said[:600]); ok('left open' in said, 'Home says it was closed')
    closed(loop(), [(55, True), (60, True), (65, True)], last + 15 * 60, 'after 9 hours')
else:
    said = ' '.join(texts()); ok('left open' in said, 'Home says it was closed')
    closed(now, [(55, True), (60, True)], before['workout']['lastEntryAt'] / 1000 + 15 * 60, 'updated the next day')
# And the next workout is logged and kept as usual.
stop(); launch(); shot('home-after-restart'); count = len(loop()['workout']['finished'])
begin([FIRST]); at = [a.get('text') for a in nodes() if re.fullmatch(r'set-numbers-\d', a.get('resource-id', ''))]
ok(len(at) >= 2 and at[0].startswith('135') and at[1].startswith('140'), f"the next workout opens with last time's sets: {at}"); shot('model-next')
log(1, 145); scroll(12, up=True); tap('finish-workout', scrolls=0, wait=5); shot('finish-new'); stop(); launch(); now = loop()
ok(len(now['workout']['finished']) == count + 1 and now['workout']['finished'][0]['exercises'][0]['sets'][0]['weight'] == 145, 'the next workout is saved too, after a restart'); shot('recent-end')
done(mode)
