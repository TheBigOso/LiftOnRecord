"""Builds ../data.json for the wire diagram. Run from anywhere: python3 design-source/wire-diagram/build/build_data.py

Inputs, all in this folder or the repo:
  base-screens.json                the 18 mockup screens the diagram started from (2026-12-06)
  ticket-status-<DAY>.json         one record per ticket: status, what is left, and the controls it adds to screens
  future.json                      the Future and decisions lane
  issues-<DAY>.json                GitHub issues (number, title, state), for the issue link on each ticket
  tickets-extra.json               ticket text that is not in frontend-tickets.md on main (branch only or issue only)
  ../../../frontend-tickets.md     ticket text for everything else
Do not edit data.json by hand: change an input and run this again, then build_html.py and verify.py.
"""
import json, collections, re, os
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
DAY = '2026-12-12'
load = lambda name: json.load(open(os.path.join(HERE, name), encoding='utf-8'))
clean = lambda s: (s or '').replace('\u2014', ', ').replace('\u2013', ' to ').replace('\u00a7', 'section ')
num = lambda i: int(i[4:])

R = {r['id']: r for r in load('ticket-status-%s.json' % DAY)}

# ticket text: frontend-tickets.md on main first, then the extra file
T = {}
parts = re.split(r'(?m)^## (GYM-\d+) (.*)$', open(os.path.join(ROOT, 'frontend-tickets.md'), encoding='utf-8').read())
for i in range(1, len(parts), 3):
    body = re.split(r'(?m)^# ', parts[i + 2])[0].strip()  # a "# Layer N" heading ends the ticket before it
    T[parts[i]] = {'id': parts[i], 'title': parts[i + 1].strip(), 'body': body, 'only_branch': None}
for t in load('tickets-extra.json'):
    if t['id'] not in T:
        T[t['id']] = {'id': t['id'], 'title': t['title'], 'body': t['body'], 'only_branch': t.get('only_branch')}
T = [T[i] for i in sorted(T, key=num)]
assert {t['id'] for t in T} == set(R), (sorted(set(R) - {t['id'] for t in T}), sorted({t['id'] for t in T} - set(R)))

# GitHub issues per ticket. The ticket's own issue is the lowest open one titled "GYM-N ...", else the lowest closed one.
IDX = {t['id']: [] for t in T}
for i in sorted(load('issues-%s.json' % DAY), key=lambda i: i['number']):
    m = re.match(r'(GYM-\d+)(\.\d+)?\b', i['title'])
    if m and m.group(1) in IDX:
        IDX[m.group(1)].append({'n': i['number'], 'state': i['state'].lower(), 'sub': bool(m.group(2))})

out = [{'type': 'meta', 'stamp': 'tickets as of %s, GYM-00 to GYM-284 and every GitHub issue, checked against main' % DAY, 'new_day': DAY}]
screens = load('base-screens.json')
S = {s['board']: s for s in screens}
S['History'] = {'type': 'screen', 'board': 'History', 'number': '3a', 'title': 'Workout history', 'purpose': 'Opens from the This week title on Home: a calendar of the days you trained at 2 weeks, Month or Year, with totals, the tapped day\'s workout and sessions per muscle group (GYM-272, on main).', 'sections': []}
S['SavedDetail'] = {'type': 'screen', 'board': 'SavedDetail', 'number': '4b', 'title': 'Saved workout detail', 'purpose': 'Opens when a saved workout is tapped on Pick exercises: shows its exercises and Last done, with Start, Edit and Share (GYM-249, on main).', 'sections': []}
S['SavedEdit'] = {'type': 'screen', 'board': 'SavedEdit', 'number': '4c', 'title': 'Edit saved workout', 'purpose': 'Rename a saved workout, reorder, remove or add exercises, then Save or Cancel (GYM-249, on main).', 'sections': []}
order = [s['board'] for s in screens]
order.insert(order.index('Home') + 1, 'History')
order.insert(order.index('Picker') + 1, 'SavedDetail')
order.insert(order.index('SavedDetail') + 1, 'SavedEdit')
added = 0
for r in sorted(R.values(), key=lambda r: num(r['id'])):
    for c in r.get('new_controls') or []:
        s = S[c['board']]
        sec = next((x for x in s['sections'] if x['name'].lower() == c['section'].lower()), None)
        if not sec:
            sec = {'name': clean(c['section']), 'controls': []}
            nav = [i for i, x in enumerate(s['sections']) if re.match('navigation', x['name'], re.I)]
            s['sections'].insert(nav[0] if nav else len(s['sections']), sec)
        sec['controls'].append({'label': clean(c['label']), 'kind': c.get('kind') or 'text', 'does': clean(c['does']), 'goes_to': c.get('goes_to'),
            'tickets': c['tickets'] if 'tickets' in c else [r['id']], 'answers': [], 'status': 'covered', 'plan': c.get('plan') or 'both', 'state': c.get('state') or 'to_add', 'added': c.get('added') or '2026-12-11'})
        added += 1
# Section order where the app now differs from the mockup: Home (GYM-280, GYM-254) and the Exercise page (GYM-283).
SECTION_ORDER = {
    'Home': ['Search and focus', 'Week calendar', 'Muscle groups', 'Today card', 'Banner ad', 'Not trained lately', 'Favorites', 'Recent workouts', 'Saved workouts', 'Last session'],
    'Player': ['Top bar and workout strip', 'Top of the screen', 'Sets and reps', 'Records', 'Picked for today and How to do it', '3D model and working muscles', 'Animation', 'Why it works and Your stats'],
    'History': ['Top bar', 'Calendar', 'Planned, not built'],
}
for b, names in SECTION_ORDER.items():
    have = [x['name'] for x in S[b]['sections']]
    assert all(n in have for n in names), (b, [n for n in names if n not in have])
    S[b]['sections'].sort(key=lambda x: names.index(x['name']) if x['name'] in names else len(names))
# back end lane
BE = ['Database', 'Sign-in', 'Rust service', 'Storage and models', 'Exercise content pipeline', 'Payments and plans', 'Email', 'Push', 'AI', 'Roles and admin', 'Abuse limits and moderation', 'Backups and monitoring', 'Release and stores']
BEP = {'Database': 'Postgres on Supabase (project gymbro-dev): tables, row-level security, migrations. Live, but the app does not use it yet because the server switch is off.',
 'Sign-in': 'Supabase sign-in: email and password, magic link, Apple, Google and Facebook, sessions that come back after sign in.',
 'Rust service': 'The Rust api and worker in services/. Written and tested, never launched.',
 'Storage and models': 'Supabase Storage for the 3D models and photos, with downloads saved for offline use.',
 'Exercise content pipeline': 'Getting the 2,871 exercise animations ready and into the app.',
 'Payments and plans': 'Free and Pro plans, store purchases, receipts and the plan on the profile.',
 'Email': 'Sign-up, reset and notice emails.', 'Push': 'Phone notifications: device tokens, keys and sends.',
 'AI': 'Claude calls from the server: the AI coach and the daily feedback report.', 'Roles and admin': 'Developer and admin roles and the Developer panel.',
 'Abuse limits and moderation': 'Rate limits, photo checks and reports.', 'Backups and monitoring': 'Backups, error tracking and monitoring.',
 'Release and stores': 'Store builds, go-live and the store listing.'}
title = {t['id']: re.sub(r'\s+', ' ', t['title']) for t in T}
bylane = collections.defaultdict(list)
for r in R.values():
    if r.get('backend_part'): bylane[r['backend_part']].append(r)
be_boards = []
for p in BE:
    rs = sorted(bylane.get(p, []), key=lambda r: num(r['id']))
    if not rs: continue
    b = 'BE-' + re.sub(r'\W+', '', p); be_boards.append(b)
    done = [r for r in rs if r['status'] in ('built', 'process_done')]; todo = [r for r in rs if r not in done]
    secs = []
    for name, grp in (('Built (still needs your check)', done), ('Not finished', todo)):
        if grp: secs.append({'name': name, 'controls': [{'label': title[r['id']][:110], 'kind': 'part', 'does': clean(r['evidence']), 'goes_to': None, 'tickets': [r['id']], 'answers': [], 'status': 'covered', 'plan': 'both', 'state': 'backend', 'uses': [x for x in r.get('screens', []) if x in S]} for r in grp]})
    S[b] = {'type': 'screen', 'board': b, 'number': 'B' + str(len(be_boards)), 'title': p, 'purpose': BEP[p], 'sections': secs}
# process lane
PR = {'Planning and tickets': ['GYM-00', 'GYM-24', 'GYM-29', 'GYM-30', 'GYM-31', 'GYM-32', 'GYM-69', 'GYM-99', 'GYM-100', 'GYM-154', 'GYM-155', 'GYM-156', 'GYM-211', 'GYM-212', 'GYM-261', 'GYM-271'],
    'Testing and checks': ['GYM-28', 'GYM-41', 'GYM-49', 'GYM-59', 'GYM-80', 'GYM-217', 'GYM-220', 'GYM-222', 'GYM-263'],
    'Research and the exercise library': ['GYM-23', 'GYM-37', 'GYM-64', 'GYM-193', 'GYM-239', 'GYM-242', 'GYM-259']}
PRP = {'Planning and tickets': 'How the work is planned: tickets, the project manager, decisions and reviews. Not a feature on a screen.',
 'Testing and checks': 'Validation, walkthroughs and the release gate. Not a feature on a screen.',
 'Research and the exercise library': 'Research and the reviews of the exercise library. Not a feature on a screen.'}
fu = load('future.json'); S[fu['board']] = dict(fu, type='screen')
in_future = {i for sec in fu['sections'] for c in sec['controls'] for i in c['tickets']}
proc = [r['id'] for r in R.values() if r['home'] == 'process' and not r.get('backend_part')]
assert set(proc) <= set(sum(PR.values(), [])) | in_future, set(proc) - set(sum(PR.values(), [])) - in_future
pr_boards = []
for p, ids in PR.items():
    b = 'PR-' + re.sub(r'\W+', '', p); pr_boards.append(b)
    ids = [i for i in ids if i in R]
    S[b] = {'type': 'screen', 'board': b, 'number': 'P' + str(len(pr_boards)), 'title': p, 'purpose': PRP[p], 'sections': [{'name': 'Tickets', 'controls': [{'label': title[i][:110], 'kind': 'part', 'does': clean(R[i]['evidence']), 'goes_to': None, 'tickets': [i], 'answers': [], 'status': 'covered', 'plan': 'both', 'state': 'backend', 'uses': []} for i in ids]}]}
for b in order + be_boards + pr_boards + [fu['board']]: out.append(S[b])
# tickets
for t in T:
    r = R[t['id']]
    par = [x for x in IDX[t['id']] if not x['sub']]
    own = ([x for x in par if x['state'] == 'open'] or par or [None])[0]
    out.append({'type': 'ticket', 'id': t['id'], 'title': clean(t['title']), 'body': clean(t['body']),
      'status': r['status'], 'parts': clean(r.get('parts')), 'evidence': clean(r.get('evidence')), 'branch': r.get('branch') or t.get('only_branch'),
      'switched_on': r.get('switched_on'), 'home': r['home'], 'backend_part': r.get('backend_part'), 'needs': r.get('needs'),
      'running_cost': r.get('running_cost'), 'cost_note': clean(r.get('cost_note')), 'core': r.get('core'),
      'issue': own['n'] if own else None, 'issue_state': own['state'] if own else None, 'sub_issues': sum(1 for x in IDX[t['id']] if x['sub']),
      'other_issues': [x['n'] for x in par if x is not own],
      'text_only_on_branch': t.get('only_branch'), 'new': num(t['id']) >= 199})
json.dump(out, open(os.path.join(HERE, '..', 'data.json'), 'w', encoding='utf-8'), separators=(',', ':'))
# quick checks (verify.py does the full set)
tix = {x['id'] for x in out if x['type'] == 'ticket'}; used = collections.Counter(); badref = []
nctl = 0
for s in out:
    if s.get('type') != 'screen': continue
    for sec in s['sections']:
        for c in sec['controls']:
            nctl += 1
            for i in c['tickets']:
                used[i] += 1
                if i not in tix: badref.append((i, s['board'], c['label']))
            if c['goes_to'] and c['goes_to'] not in S: badref.append(('goes_to', c['goes_to']))
print('screens', sum(1 for x in out if x['type'] == 'screen'), 'controls', nctl, 'added', added, 'tickets', len(tix))
print('not attached', sorted(tix - set(used), key=num)); print('bad refs', badref[:10], len(badref))
print('dash/section left', sum(1 for x in out for v in json.dumps(x, ensure_ascii=False) if v in '\u2014\u2013\u00a7'))
