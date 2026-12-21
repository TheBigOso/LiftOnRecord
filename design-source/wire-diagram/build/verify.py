"""Checks ../data.json and ../index.html after a build. Run: python3 design-source/wire-diagram/build/verify.py
Exits 1 if any check fails. Prints the numbers that go in the change note."""
import json, re, os, sys, collections, subprocess, shutil, tempfile, glob
HERE = os.path.dirname(os.path.abspath(__file__))
D = os.path.join(HERE, '..')
num = lambda i: int(i[4:])
fails = []


def check(name, bad, show=8):
    bad = list(bad)
    print(('ok   ' if not bad else 'FAIL ') + name + ': ' + str(len(bad)) + (' ' + str(bad[:show]) if bad else ''))
    if bad: fails.append(name)


# valid JSON
for p in sorted(glob.glob(os.path.join(HERE, '*.json'))) + [os.path.join(D, 'data.json')]:
    try: json.load(open(p, encoding='utf-8'))
    except Exception as e: fails.append('json ' + p); print('FAIL json', p, e)
print('ok   valid JSON files:', len(glob.glob(os.path.join(HERE, '*.json'))) + 1)
data = json.load(open(os.path.join(D, 'data.json'), encoding='utf-8'))
meta = data[0]
issues = json.load(open(os.path.join(HERE, 'issues-%s.json' % meta['new_day']), encoding='utf-8'))
S = {x['board']: x for x in data if x['type'] == 'screen'}
T = {x['id']: x for x in data if x['type'] == 'ticket'}
ctls = [(s, sec, c) for s in S.values() for sec in s['sections'] for c in sec['controls']]
print('stamp:', meta['stamp'])
print('screens and lanes', len(S), '| controls', len(ctls), '| tickets', len(T), '| GitHub issues', len(issues))

gym_issue_ids = {m.group(1) for i in issues for m in [re.match(r'(GYM-\d+)\b', i['title'])] if m}
check('GYM ids that have a GitHub issue but no ticket entry', sorted(gym_issue_ids - set(T), key=num))
check('ticket entries with no GitHub issue', sorted((k for k, t in T.items() if not t['issue']), key=num))
used = collections.Counter(i for _, _, c in ctls for i in c['tickets'])
check('ticket entries on no control or lane (orphans)', sorted(set(T) - set(used), key=num))
check('control tickets that do not exist', sorted({i for i in used if i not in T}))
check('goes_to that does not resolve', [(s['board'], c['label'], c['goes_to']) for s, _, c in ctls if c['goes_to'] and c['goes_to'] not in S])
none = [(s['number'], c['label']) for s, _, c in ctls if not c['tickets']]
print('     controls with no GYM ticket:', len(none))
check('controls with no GYM ticket and no issue number in the name', [x for x in none if not re.search(r'issue #\d+', x[1])])

# every issue without a GYM id is named somewhere on the diagram
text = ' '.join(c['label'] + ' ' + c['does'] for _, _, c in ctls)
named = set()
for m in re.finditer(r'#(\d+)(?: to #(\d+))?', text):
    named |= set(range(int(m.group(1)), int(m.group(2) or m.group(1)) + 1))
plain = [i for i in issues if not re.match(r'GYM-\d+', i['title'])]
check('issues with no GYM id that the diagram does not name', [i['number'] for i in plain if i['number'] not in named])
old = [i for i in plain if i['number'] < 100]
print('     issues with no GYM id:', len(plain), '| old exercise animation issues (under #100):', len(old),
      '(%d open, %d closed), one note in F1' % (sum(i['state'] == 'OPEN' for i in old), sum(i['state'] == 'CLOSED' for i in old)),
      '| ideas and decisions:', len(plain) - len(old))

for p in ['data.json', 'index.html'] + ['build/' + os.path.basename(x) for x in glob.glob(os.path.join(HERE, '*')) if not x.endswith(('ticket-status-2026-12-11.json', 'base-screens.json', 'base-index.html', 'create_issues.py', '.pyc')) and os.path.isfile(x)]:
    s = open(os.path.join(D, p), encoding='utf-8').read()
    if p == 'data.json': s = json.dumps(json.loads(s), ensure_ascii=False)
    if any(ch in s for ch in '\u2014\u2013\u00a7'): fails.append('dash ' + p); print('FAIL em dash, en dash or section symbol in', p)
print('ok   no em dash, en dash or section symbol in the outputs' if not any(f.startswith('dash') for f in fails) else '')

# The rework of the app flow (GYM-311) is checked against its own day, not against the day this build speaks
# for, so every one of its checks keeps running after a later day has moved the same tickets on.
RWDAY = (meta.get('rework') or {}).get('day', meta['new_day'])
rwp = os.path.join(HERE, 'rework-%s.json' % RWDAY)
if os.path.exists(rwp):
    rw = json.load(open(rwp, encoding='utf-8'))
    days = sorted(os.path.basename(x)[14:24] for x in glob.glob(os.path.join(HERE, 'ticket-status-*.json')))
    prev = days[days.index(RWDAY) - 1]
    old = json.load(open(os.path.join(HERE, 'ticket-status-%s.json' % prev), encoding='utf-8'))
    new = {r['id']: r for r in json.load(open(os.path.join(HERE, 'ticket-status-%s.json' % RWDAY), encoding='utf-8'))}
    check('ticket records from %s not carried forward unchanged' % prev, [r['id'] for r in old if new.get(r['id']) != r])
    added = sorted(set(new) - {r['id'] for r in old}, key=num)
    print('     tickets added on %s: %d (%s to %s)' % (RWDAY, len(added), added[0], added[-1]))
    check('new tickets on no control or lane', [i for i in added if not used[i]])
    # As the rework day itself recorded them. A later day may have moved them on, and does.
    check('new tickets that were not marked not started or open on %s' % RWDAY,
          [i for i in added if new[i]['status'] not in ('not_started', 'process_open')])
    gone = [(s, c) for s, _, c in ctls if c['state'] == 'to_remove' and c.get('added') == rw['day']]
    print('     controls removed by the rework: %d | changed: %d | renamed everywhere: %d | new screens: %d | lines added after a match: %d | older tickets with a note: %d' % (
        len(gone), len(rw['changed']), sum(x['expect'] for x in rw['relabel_everywhere']), len(rw['new_boards']), sum(x['expect'] for x in rw.get('add_after_everywhere', [])), sum(1 for t in T.values() if t.get('rework_note'))))
    check('rework removals missing from the diagram', [] if len(gone) == len(rw['removed']) else [(len(gone), len(rw['removed']))])
    check('removed controls that still lead somewhere or do not say what they did before', [(s['board'], c['label']) for s, c in gone if c['goes_to'] or ' Before: ' not in c['does'] or not c['does'].startswith('Removed on ')])
    for x in rw['relabel_everywhere']:
        check('controls that still name the old wording "%s"' % x['find'], [(s['board'], c['label']) for s, _, c in ctls if x['find'] in c['label'] and x['replace'] not in c['label'] and c['state'] != 'to_remove' and re.search(x.get('only_if', ''), c['label'])])
        bar = [s['board'] for s, _, c in ctls if x['replace'] in c['label']]
        print('     controls that name "%s": %d on %d screens' % (x['replace'], len(bar), len(set(bar))))
    check('new screens that nothing leads to', [b['board'] for b in rw['new_boards'] if not any(c['goes_to'] == b['board'] for _, _, c in ctls)])
    check('new screens with no controls', [b['board'] for b in rw['new_boards'] if not sum(len(sec['controls']) for sec in S[b['board']]['sections'])])
    check('older tickets whose status the rework changed', [i for i in rw['ticket_notes'] if new[i]['status'] != {r['id']: r for r in old}[i]['status']])

# What changed since the rework (GYM-323): update-<DAY>.json. Same verbs, plus hidden.
upp = os.path.join(HERE, 'update-%s.json' % meta['new_day'])
if os.path.exists(upp):
    up = json.load(open(upp, encoding='utf-8'))
    days = sorted(os.path.basename(x)[14:24] for x in glob.glob(os.path.join(HERE, 'ticket-status-*.json')))
    uprev = days[days.index(meta['new_day']) - 1]
    before = {r['id']: r for r in json.load(open(os.path.join(HERE, 'ticket-status-%s.json' % uprev), encoding='utf-8'))}
    nowr = {r['id']: r for r in json.load(open(os.path.join(HERE, 'ticket-status-%s.json' % meta['new_day']), encoding='utf-8'))}
    check('ticket records dropped since %s' % uprev, sorted(set(before) - set(nowr), key=num))
    upadd = sorted(set(nowr) - set(before), key=num)
    moved = [i for i in before if nowr[i]['status'] != before[i]['status']]
    print('     tickets added on %s: %d (%s to %s) | statuses moved: %d %s' % (
        meta['new_day'], len(upadd), upadd[0], upadd[-1], len(moved), sorted(moved, key=num)))
    check('new tickets on no control or lane', [i for i in upadd if not used[i]])
    check('tickets whose status moved but carry no note on the diagram',
          [i for i in moved if not T[i].get('rework_note')])
    hid = [(s, c) for s, _, c in ctls if c['state'] == 'hidden']
    hidb = [b for b, x in S.items() if x.get('hidden')]
    print('     hidden by GYM-314: %d areas, %d whole boards (%s), %d features' % (len(up['hidden']), len(hidb), ', '.join(sorted(hidb)), len(hid)))
    byarea = collections.Counter([c['hidden_area'] for _, c in hid] + [x['hidden']['area'] for x in S.values() if x.get('hidden')])
    check('areas in the update file that hid nothing', [a['area'] for a in up['hidden'] if not byarea[a['area']]])
    print('     features hidden per area:', dict(byarea))
    check('hidden features that do not say they are still in the code',
          [(s['board'], c['label']) for s, c in hid if not c['does'].startswith('Hidden on ') or ' Before: ' not in c['does']])
    check('hidden features that were struck through as well', [(s['board'], c['label']) for s, c in hid if c['state'] == 'to_remove'])
    check('hidden features not dated %s' % meta['new_day'], [(s['board'], c['label']) for s, c in hid if c.get('added') != meta['new_day']])
    check('hidden boards that are not marked hidden on every one of their features',
          [b for b in hidb for sec in S[b]['sections'] for c in sec['controls'] if c['state'] not in ('hidden', 'to_remove')])
    check('new screens that nothing leads to', [b['board'] for b in up['new_boards'] if not any(c['goes_to'] == b['board'] for _, _, c in ctls)])
    check('new screens with no controls', [b['board'] for b in up['new_boards'] if not sum(len(sec['controls']) for sec in S[b['board']]['sections'])])
    for x in up['relabel_everywhere']:
        check('controls that still name the old wording "%s"' % x['find'],
              [(s['board'], c['label']) for s, _, c in ctls if x['find'] in c['label'] and x['replace'] not in c['label']
               and c['state'] != 'to_remove' and re.search(x.get('only_if', ''), c['label']) and not re.match(r'(BE|PR|FU)-', s['board'])])
    arch = (meta.get('archive') or {}).get('path')
    if arch:
        ap = os.path.join(D, arch)
        check('the archive the diagram links to is missing', [] if os.path.exists(ap) else [arch])
        check('the archive page does not carry its own data', [] if os.path.exists(ap) and 'ARCHIVED_ROWS' in open(ap, encoding='utf-8').read(400000) else [arch])
        check('the live page does not link to the archive', [] if arch in open(os.path.join(D, 'index.html'), encoding='utf-8').read() else [arch])

st = collections.Counter(t['status'] for t in T.values())
print('status counts:', ', '.join('%s %d' % (k, st[k]) for k in ['built', 'partly', 'branch', 'not_started', 'process_done', 'process_open', 'merged_into_other']), '| total', sum(st.values()))
print('controls changed or added on', meta['new_day'] + ':', sum(1 for _, _, c in ctls if c.get('added') == meta['new_day']))

node = shutil.which('node')
if node:
    html = open(os.path.join(D, 'index.html'), encoding='utf-8').read()
    js = '\n'.join(re.findall(r'<script>(.*?)</script>', html, re.S))
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False) as f: f.write(js)
    r = subprocess.run([node, '--check', f.name], capture_output=True, text=True); os.unlink(f.name)
    print('ok   node --check of the viewer script' if r.returncode == 0 else 'FAIL node --check ' + r.stderr[:300])
    if r.returncode: fails.append('node check')
    r = subprocess.run([node, os.path.join(HERE, 'smoke.js'), D], capture_output=True, text=True)
    ok = r.returncode == 0 and 'FAIL' not in r.stdout and 'lanes failed: false' in r.stdout
    print(('ok   ' if ok else 'FAIL ') + 'viewer smoke run (fake DOM): ' + ' / '.join(r.stdout.strip().splitlines()[:2])[:260])
    if not ok: fails.append('smoke'); print(r.stdout[-600:], r.stderr[-600:])
else:
    print('skip node checks: node not found')
print('RESULT:', 'all checks passed' if not fails else 'FAILED ' + ', '.join(fails))
sys.exit(1 if fails else 0)
