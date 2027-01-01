"""What is new in Pixel build 1.8, on an emulator with the real downloads. Usage: walk_eight.py OLD.apk NEW.apk update|new
update: 1.7 with a finished and a saved workout, 1.8 over it: only the made-up workouts go (GYM-474). Then Fix sets
(GYM-912) and the question about a weight far off last time (GYM-917). new: the recovery models, typos, many sets."""
exec(open('.github/phone.py').read())
OLD, NEW, mode = sys.argv[1:4]
W = 'barbell-bench-press'
def type_(text): adb('shell', 'input', 'text', text); time.sleep(1.5)
def weight_in(n, text):
    """Types a weight in set n and presses Done, without answering a question."""
    hide_keys()
    if not find(f'set-weight-{n}'): tap(f'set-{n}', scrolls=5, wait=2, low=1900); hide_keys()
    tap(f'set-weight-{n}', scrolls=6, wait=2, low=1700); type_(text); hide_keys(); tap(f'set-done-{n}', scrolls=6, wait=3, low=1850)
def end(): hide_keys(); scroll(14, up=True); tap('finish-workout', scrolls=0, wait=5); tap('stats-done', scrolls=12, must=False, wait=4); stop(); launch()
names = lambda loop_: [(w['id'], w['name']) for w in loop_['saved']['saved']]
if mode == 'update':
    setup(OLD); launch(); begin([W]); log(1, 135); log(2, 140); end()
    tap('recent-day-1', scrolls=8, wait=3); tap('day-save-0', scrolls=8, wait=3); time.sleep(2); before = loop(); stop()
    print('1.7 had saved', names(before), 'removed', [e['workout']['id'] for e in before['saved']['removed']], 'finished', len(before['workout']['finished']))
    ok(len(before['workout']['finished']) == 1, '1.7 has one finished workout')
    adb('install', '-r', NEW, check=True); print('updated', version()); ok(loop() == before, 'installing changes nothing that is saved')
    launch(); time.sleep(4); shot('home-updated'); now = loop(); print('1.8 has saved', names(now), 'removed', [e['workout']['id'] for e in now['saved']['removed']])
    ok(now['workout']['finished'] == before['workout']['finished'], 'the finished workout is exactly as it was')
    left = [w for w in before['saved']['saved'] if w not in now['saved']['saved']]
    print('went away:', [(w['id'], w['name'], [e['id'] for e in w['exercises']]) for w in left])
    own = [w for w in before['saved']['saved'] if [e['id'] for e in w['exercises']] == [W]]
    ok(len(own) == 1 and own[0] in now['saved']['saved'], 'the workout saved in 1.7 is still saved, unchanged')
    ok(len(now['saved']['saved']) == 1, f"only Ryan's own saved workout is left: {names(now)}")
    for part in ('session', 'weighIns'): ok(now[part] == before[part], f'{part} is as it was')
    # Fix sets, from the day on Home
    tap('recent-day-1', scrolls=8, wait=3); tap('day-fix-0', scrolls=8, wait=3, low=2000); shot('day-fix')
    tap('past-weight-0-2', scrolls=2, wait=2); adb('shell', 'input', 'keyevent', '123', *['67'] * 6); type_('150'); shot('day-fix-typing')
    keys_up = keys(); box = find('past-weight-0-2'); print('keyboard up', keys_up, 'box', box and box['b'], box and box.get('text')); hide_keys()
    tap('past-save', scrolls=3, wait=3); time.sleep(1); got = [(r['weight'], r['done']) for r in loop()['workout']['finished'][0]['exercises'][0]['sets'] if r['done']]
    ok(got == [(135, True), (150, True)], f'Fix sets changed the second set: {got}'); shot('day-fixed'); stop(); launch()
    # A weight far off last time is asked about; a near one is not
    begin([W]); weight_in(1, '1350'); shot('model-question'); q = find('set-question-1'); print('asked', q and q.get('text')); ok(q and find('set-keep-1') and find('set-fix-1'), 'a weight ten times too heavy is asked about')
    ok(not rows(loop(), W)[0][1], 'and the set is not done yet'); tap('set-fix-1', scrolls=3, wait=3, low=2000); shot('model-change-it'); ok(keys(), 'Change it opens the keyboard on the weight')
    adb('shell', 'input', 'keyevent', '123', *['67'] * 6); type_('140'); hide_keys(); tap('set-done-1', scrolls=6, wait=3, low=1850); ok(rows(loop(), W)[0] == (140, True) and not find('set-question-1'), f'140 is taken without a question: {rows(loop(), W)}')
    weight_in(2, '200'); ok(find('set-keep-2'), '200 is asked about'); tap('set-keep-2', scrolls=3, wait=3, low=2000); ok(rows(loop(), W)[1] == (200, True), f'Keep it keeps it and the set is done: {rows(loop(), W)}'); hide_keys()
    end(); ok(len(loop()['workout']['finished']) == 2, 'the next workout is saved, after a restart')
else:
    setup(NEW); launch(); first = loop(); ok(not first['saved']['saved'] and not first['workout']['finished'] and not find('recent-row-1'), 'a new phone starts with no made-up workouts')
    tap('home-start-workout', wait=4); tap('group-Chest', must=False); tap('next-pick', scrolls=0)
    pick(W, 'benhc-pres')
    PLACES = ['sauna', 'steam-room', 'hot-tub', 'cold-plunge']
    for slug in PLACES: pick(slug)
    tap('lets-go', scrolls=0, wait=9)
    if find('workout-start'): tap('workout-start', scrolls=0, must=False)
    log(1, 135); hide_keys()
    for _ in range(12):
        n = int((find('sets-count') or {'text': '0'})['text'] or 0)
        if n >= 12: break
        tap('sets-more', scrolls=3, wait=1, low=1900, must=False) or scroll(8, up=True)
    hide_keys(); n = len(rows(loop(), W)); ok(n == 12, f'12 sets, more than the old 10: {n}'); shot('model-twelve')
    scroll(14, up=True)
    for i, slug in enumerate(PLACES):
        tap('strip-next', scrolls=0, wait=12); print('page', [a.get('text') for a in nodes() if a.get('resource-id') == 'exercise-name'])
        shot('model-' + slug); play(slug)
        ok(find('model-drag') and not find('model-error') and not find('model-stand-in'), f'{slug}: its 3D model shows')
        ok([f for f in files() if slug in f], f'{slug}: downloaded'); scroll(14, up=True)
        tap('time-done-1', scrolls=8, wait=3, low=1850); got = loop()['workout']['sets'].get(slug, []); ok(got and got[0]['done'] and got[0].get('minutes') == (5 if slug == 'cold-plunge' else 15), f'{slug}: saved: {got}')
        scroll(14, up=True)
    tap('finish-workout', scrolls=0, wait=5); shot('finish'); stop(); launch(); done_ = loop()['workout']['finished']; ok(len(done_) == 1 and len(done_[0]['exercises']) == 5, 'finished and kept after a restart')
    tap('menu-button', scrolls=0); shot('model-menu')
done(mode)
