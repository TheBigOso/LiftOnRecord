"""What is new in Pixel build 1.6, on an emulator with the real downloads. Usage: walk_new.py NEW.apk"""
src = open('.github/walk.py').read().split("\nmode = sys.argv[3]")[0]
exec(src)
fails = []
def ok(good, what):
    print('OK  ' if good else 'FAIL', what, flush=True)
    if not good: fails.append(what)
def ids(prefix): return [a['resource-id'] for a in nodes() if a.get('resource-id', '').startswith(prefix)]
def search(words, slug):
    tap('find-exercise', scrolls=0, wait=2); adb('shell', 'input', 'text', words.replace(' ', '%s')); time.sleep(2.5)
    ok(tap('ex-pick-' + slug, scrolls=6, wait=2.5, low=1900, must=False), f'{slug} is found and picked')
    ok('mInputShown=true' not in adb('shell', 'dumpsys', 'input_method'), 'picking an exercise closed the keyboard')
    scroll(6, up=True); tap('find-clear', scrolls=0, must=False, wait=1); hide_keys()
adb('install', sys.argv[1], check=True); adb('logcat', '-b', 'all', '-c'); adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1'); time.sleep(20)
print('installed', version()); launch()
tap('Build a workout|home-start-workout|start-workout'); shot('model-groups')
at = lambda t: (find(t) or {'b': None})['b']
first, chest = at('all-groups'), at('group-Chest')
ok(first and chest and (first[1], first[0]) < (chest[1], chest[0]), f'All is before Chest: {first} {chest}')
tap('star-All', scrolls=0); second = at('all-groups')
ok(second is None or second[1] > first[1], f'unstarred, All is no longer first: {second}'); shot('model-all-unstarred')
tap('star-All', scrolls=12, low=1800); scroll(12, up=True); ok(at('all-groups') == first, 'starred again, All is first')
tap('next-pick', scrolls=0); shot('model-list')
ok(find('change-muscles') and not find('today-bar'), 'Change is beside the title, the row of muscles is gone')
picks = [('machine chest press straight', 'machine-chest-press-straight-bar'), ('machine shoulder press plate straight', 'machine-shoulder-press-plate-loaded-straight-bar'), ('lat pulldown', 'cable-bar-lateral-pulldown'), ('seated chest press machine', 'lever-chest-press')]
for words, slug in picks: search(words, slug)
tap('lets-go', scrolls=0, wait=8)
for i, (_, slug) in enumerate(picks):
    play(f'new-model-{i}'); ok(bool(find('model-drag')) and not find('model-error'), f'{slug}: the 3D model shows'); shot(f'model-{slug}')
    scroll(16, up=True)
    if i == 0:
        # Remove a set, Undo, remove again (GYM-441)
        rows = lambda: len([x for x in ids('set-row-')])
        
        if not find('set-remove-1|set-done-1|set-weight-1'): tap('set-1', must=False, wait=2)  # a tap on the open set would close it
        tap('set-remove-1', scrolls=4, wait=2, low=1900); hide_keys(); shot('model-set-removed')
        ok(find('set-undo'), 'a removed set can be undone'); tap('set-undo', scrolls=2, wait=2, low=1900); ok(not find('set-undo'), 'Undo brought it back'); hide_keys(); scroll(16, up=True)
    if i < len(picks) - 1: tap('strip-next', scrolls=0, wait=8)
# Tiles (GYM-448)
tap('menu-button', scrolls=0, must=False); tap('Workout settings', scrolls=2, must=False)
if tap('list-size-tiles', scrolls=20, must=False, low=1900):
    adb('shell', 'input', 'keyevent', '4'); time.sleep(3); shot('model-after-settings')
else: ok(False, 'the list size setting is there')
finish(1 if fails else 0, f'new: {len(fails)} failed: {fails}')
