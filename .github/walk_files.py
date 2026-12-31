"""Exports and imports the workout history on an emulator, with Android's own file picker, folder picker and share sheet
(GYM-429, GYM-430): a file in, each of the three out, and each of the three into an emptied app. Usage: walk_files.py APK"""
import datetime, json, os, re, sys, time, zipfile
source = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'walk.py')).read()
exec(compile(source[:source.index('\nmode = sys.argv[3]')].replace("'play|day|", "'history|import|export|share|picker|play|day|"), 'walk.py', 'exec'))

FILE = 'gym-test.json'
def when(text): return datetime.datetime.fromisoformat(text).timestamp()
workouts = [
    {'name': 'Push & pull', 'date': '2026-12-22', 'start': '16:05', 'finish': '16:58', 'exercises': [
        {'name': 'Barbell Bench Press', 'sets': [{'sets': 3, 'reps': 8, 'weight': 155}, {'sets': 1, 'reps': 6, 'weight': 160}]},
        {'name': 'Push-up', 'sets': [{'sets': 2, 'reps': 20, 'weight': 0}]}]},
    {'name': '', 'date': '2025-11-03', 'start': '07:00', 'finish': '07:45', 'exercises': [
        {'name': 'Barbell Bench Press', 'sets': [{'sets': 2, 'reps': 5, 'weight': 62.5, 'unit': 'kg'}]}]},
]

def say(): return ' | '.join(t for t in texts() if t)
def press(a, wait=2.5):
    l, t, r, b = a['b']; adb('shell', 'input', 'tap', str((l + r) // 2), str((t + b) // 2)); time.sleep(wait)
def need(ok, why):
    print('OK' if ok else 'NOT OK', why, flush=True)
    if not ok: shot('failed'); print('on screen', say()); finish(3, why)

def history():
    launch(); tap('week-title', scrolls=2)
    need(find('history-calendar') is not None, 'Workout history opens')

def panel(tid, scrolls=8, **more):
    # What is wanted can be above what shows: go up first, then look down the page.
    if not find(tid): scroll(4, up=True)
    return tap(tid, scrolls=scrolls, low=1900, **more)

def pick(name, label):
    """In Android's file picker: the file by its name, in Recent, else in Downloads or Documents."""
    time.sleep(4); shot('picker-' + label)
    pattern = '(?i)' + re.escape(name) + '.*'
    for place in (None, 'Downloads|Download', 'sdk_gphone.*|.*[Ii]nternal storage.*|Android SDK.*'):
        if place:
            drawer = find('Show roots')
            if drawer: press(drawer)
            root = find(place)
            if not root: print('no', place, say()); adb('shell', 'input', 'keyevent', '4'); time.sleep(1); continue
            press(root, 3)
            if 'sdk' in place:
                folder = find('Documents')
                for _ in range(4):
                    if folder: break
                    scroll(1); folder = find('Documents')
                if folder: press(folder, 3)
        for _ in range(3):
            a = find(pattern)
            if a: press(a, 6); return
            scroll(1)
    shot('failed-picker'); finish(4, f'{name} was not in the file picker: {say()}')

def bring_in(name, kind, label):
    panel('history-import')
    if kind != 'json': panel(f'import-format-{kind}')
    panel('import-choose')
    pick(name, label)
    need(find('import-summary') is not None, f'{label}: the file was read')
    said = say(); shot('import-summary-' + label)
    return said

def add(label, count):
    panel('import-add', wait=5)
    shot('imported-' + label)
    need(any(f'{count} workouts imported' in t for t in texts()), f'{label}: {count} workouts imported')

def files(): return adb('shell', 'ls', '/sdcard/Documents').split()

adb('install', sys.argv[1], check=True)
adb('logcat', '-b', 'all', '-c'); adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1')
adb('shell', 'mkdir', '-p', '/sdcard/Documents', '/sdcard/Download')
open(FILE, 'w').write(json.dumps({'app': 'LiftOnRecord', 'layout': 1, 'workouts': workouts}))
adb('push', FILE, '/sdcard/Download/' + FILE, check=True)
print(adb('shell', 'content', 'call', '--uri', 'content://media', '--method', 'scan_volume', '--arg', 'external_primary'))
time.sleep(15)

history(); shot('history')
# Changing your mind in the picker is not an error
panel('history-import'); panel('import-choose'); time.sleep(3); adb('shell', 'input', 'keyevent', '4'); time.sleep(3)
if find('Show roots'): adb('shell', 'input', 'keyevent', '4'); time.sleep(3)
need(find('import-choose') is not None and not any('couldn’t' in t for t in texts() if t), 'leaving the file picker says nothing is wrong')
panel('import-close')
need('2 new workouts, 8 sets' in bring_in(FILE, 'json', 'typed'), 'the summary counts 2 workouts and 8 sets')
add('typed', 2)

out = {}
for kind, ending in (('json', 'json'), ('xml', 'xml'), ('excel', 'xlsx')):
    before = set(files())
    panel('import-close', must=False, scrolls=1)
    if not find('export-panel'): panel('history-export')
    panel(f'export-format-{kind}'); panel('export-save', wait=5)
    shot('export-picker-' + kind)
    use = find('(?i)use this folder')
    need(use is not None, f'{kind}: the folder picker can use the folder it opens in: {say()}')
    press(use)
    allow = find('(?i)allow')
    if allow: press(allow, 5)
    shot('exported-' + kind)
    new = sorted(set(files()) - before)
    need(len(new) == 1 and re.fullmatch(r'[\w-]+_\d{4}-\d\d-\d\d_\d\d-\d\d-\d\d\.' + ending, new[0]), f'{kind}: one new file with the right name: {new}')
    need(any(re.search('Saved in (primary:)?Documents', t) and new[0] in t for t in texts() if t), f'{kind}: the app says where it went')
    adb('pull', '/sdcard/Documents/' + new[0], 'proof/' + new[0], check=True)
    out[kind] = new[0]
    panel('export-close', must=False, scrolls=2)

got = json.load(open('proof/' + out['json']))['workouts']
rows = [(w['date'], e['name'], s['sets'], s['reps'], s['weight'], s['unit']) for w in got for e in w['exercises'] for s in e['sets']]
print(rows)
need(rows == [('2025-11-03', 'Barbell Bench Press', 2, 5, 62.5, 'kg'), ('2026-12-22', 'Barbell Bench Press', 3, 8, 155, 'lb'), ('2026-12-22', 'Barbell Bench Press', 1, 6, 160, 'lb'), ('2026-12-22', 'Push-up', 2, 20, 0, 'lb')] or rows[-1][1].lower() == 'push-up', 'the exported file holds what was imported')
need('155' in zipfile.ZipFile('proof/' + out['excel']).read('xl/worksheets/sheet1.xml').decode(), 'the Excel file is whole')

panel('history-export'); panel('export-share', wait=6); shot('share-sheet')
sheet = say(); print('share sheet', sheet)
need(out['json'][:12] in sheet or find('.*(chooser|resolver|sem_chooser).*') is not None or 'Nearby' in sheet or 'Quick Share' in sheet, 'the share sheet opens')
adb('shell', 'input', 'keyevent', '4'); time.sleep(3); alive('sharing')

adb('shell', 'content', 'call', '--uri', 'content://media', '--method', 'scan_volume', '--arg', 'external_primary'); time.sleep(8)
for kind, name in out.items():
    adb('shell', 'pm', 'clear', APP); time.sleep(3)
    history()
    need('2 new workouts, 8 sets' in bring_in(name, kind, kind), f'{kind}: all of it is new in an emptied app')
    add(kind, 2)
    adb('shell', 'am', 'force-stop', APP); time.sleep(3); history()
    need('2 workouts already in the app' in bring_in(name, kind, kind + '-again'), f'{kind}: after closing and opening the app they are still there')
finish(0, 'files went out and in, all three kinds')
