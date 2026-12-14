#!/usr/bin/env python3
"""Merge the research ratings from the Exercise Master Audit workbook onto the exercise library.

Run from the repo root:  python3 research/exercise-studies/merge.py <path to the .xlsx export>

It only ADDS. It writes its own files in research/exercise-studies/ and never touches
src/exercises/ or build/meta/ (the sources already listed there stay as they are).
If one of its own files already holds a different rating for the same exercise and slot,
it stops and lists the differences instead of overwriting (pass --replace to accept them).
"""
import csv, json, os, re, subprocess, sys, collections

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SCALE = {5: 'Exact movement and setup studied', 4: 'Exercise studied directly, with some setup details uncertain',
         3: 'Close variation or one part of a mixed protocol', 2: 'Related muscle group, equipment or movement only',
         1: 'Different exercise or unrelated paper'}

def table(ws, must_have):
    rows = [r for r in ws.iter_rows(values_only=True)]
    hi = next(i for i, r in enumerate(rows) if r and must_have in [c for c in r if c is not None])
    head = [str(c).strip() if c is not None else '' for c in rows[hi]]
    return [{head[i]: r[i] for i in range(len(head)) if head[i]} for r in rows[hi + 1:] if any(c is not None for c in r)]

def clean(v):
    if v is None: return ''
    if isinstance(v, float) and v == int(v): return str(int(v))
    return re.sub(r'\s+', ' ', str(v)).strip()

def repo_ids():
    out = subprocess.check_output(['git', '-C', ROOT, 'ls-tree', '-r', '--name-only', 'HEAD', 'src/exercises'], text=True)
    return {os.path.basename(p)[:-5] for p in out.split() if p.endswith('.json')}

def existing_sources(ex_id):
    try:
        return subprocess.check_output(['git', '-C', ROOT, 'show', f'HEAD:build/meta/{ex_id}.json'], text=True, stderr=subprocess.DEVNULL)
    except subprocess.CalledProcessError:
        return ''

def main():
    import openpyxl
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    replace = '--replace' in sys.argv
    wb = openpyxl.load_workbook(args[0], read_only=True, data_only=True)
    tabs = [ws.title for ws in wb.worksheets]
    studies = table(wb['Studies'], 'PMID')
    catalog = {clean(c['Exercise ID']): c for c in table(wb['Catalog'], 'Exercise ID')}
    proposals = table(wb['Research'], 'PMID A')

    rows, problems = [], []
    for s in studies:
        ex = clean(s['Exercise ID']); pmid = clean(s['PMID']); fit = int(float(s['Study fit / 5']))
        rows.append({'exercise_id': ex, 'exercise': clean(s['Exercise']), 'slot': int(float(s['Slot'])), 'pmid': pmid,
                     'title': clean(s['PubMed title']), 'journal': clean(s['Journal']),
                     'url': f'https://pubmed.ncbi.nlm.nih.gov/{pmid}/', 'fit': fit, 'fit_meaning': SCALE[fit],
                     'status': clean(s['Review status']), 'text_check': clean(s['Text check']),
                     'reason': clean(s['Reason for score']), 'reviewer': clean(s['Reviewer']),
                     'training_category': clean(s['Training category']),
                     'additional_categories': clean(catalog.get(ex, {}).get('Additional categories'))})
    rows.sort(key=lambda r: (r['exercise_id'], r['slot']))

    ids = repo_ids(); seen = collections.Counter(r['exercise_id'] for r in rows)
    if set(seen) - ids: problems.append(f'{len(set(seen) - ids)} exercise ids in the workbook are not in src/exercises: {sorted(set(seen) - ids)[:5]}')
    if ids - set(seen): problems.append(f'{len(ids - set(seen))} library exercises have no rating: {sorted(ids - set(seen))[:5]}')
    if any(n != 2 for n in seen.values()): problems.append('an exercise does not have exactly two references')
    if any(not re.fullmatch(r'\d{6,9}', r['pmid']) for r in rows): problems.append('a PMID is not a number')
    if any(not r['reason'] or not r['title'] for r in rows): problems.append('a row has no title or no reason')
    by = collections.defaultdict(dict)
    for r in rows: by[r['exercise_id']][r['slot']] = r
    for ex, c in catalog.items():
        if (clean(c.get('PubMed 1')), clean(c.get('PubMed 2'))) != (by[ex][1]['pmid'], by[ex][2]['pmid']):
            problems.append(f'Catalog and Studies tabs disagree on the papers for {ex}'); break
    titles = collections.defaultdict(set)
    for r in rows: titles[r['pmid']].add(r['title'])
    if any(len(t) > 1 for t in titles.values()): problems.append('one PMID carries two different titles')
    if problems:
        print('STOPPED, nothing written:'); [print(' -', p) for p in problems]; sys.exit(1)

    # Is the paper already one of the sources we list for that exercise? (build/meta/<id>.json, left untouched.)
    for ex in sorted(by):
        blob = existing_sources(ex)
        for r in by[ex].values(): r['already_in_our_sources'] = 'yes' if r['pmid'] in blob else 'no'

    out_csv = os.path.join(HERE, 'studies.csv')
    if os.path.exists(out_csv) and not replace:
        old = {(o['exercise_id'], o['slot']): o for o in csv.DictReader(open(out_csv, encoding='utf-8'))}
        diff = [(k, old[k]['pmid'], old[k]['fit'], r['pmid'], r['fit']) for r in rows
                for k in [(r['exercise_id'], str(r['slot']))] if k in old and (old[k]['pmid'], old[k]['fit']) != (r['pmid'], str(r['fit']))]
        if diff:
            print(f'STOPPED, nothing written: {len(diff)} ratings already on file would change. First few:')
            [print('  ', d) for d in diff[:10]]; print('Run again with --replace to accept the new ones.'); sys.exit(1)

    cols = ['exercise_id', 'exercise', 'slot', 'pmid', 'title', 'journal', 'url', 'fit', 'fit_meaning', 'status', 'text_check',
            'reason', 'reviewer', 'training_category', 'additional_categories', 'already_in_our_sources']
    with open(out_csv, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=cols, lineterminator='\n'); w.writeheader(); w.writerows(rows)

    merged = {}
    for ex in sorted(by):
        a, b = by[ex][1], by[ex][2]
        merged[ex] = {'name': a['exercise'], 'trainingCategory': a['training_category'],
                      'additionalCategories': [x.strip() for x in a['additional_categories'].split(',') if x.strip()],
                      'bestFit': max(a['fit'], b['fit']),
                      'studies': [{k2: r[k] for k, k2 in [('slot', 'slot'), ('pmid', 'pmid'), ('title', 'title'), ('journal', 'journal'),
                                                       ('url', 'url'), ('fit', 'fit'), ('status', 'status'), ('text_check', 'textCheck'),
                                                       ('reason', 'reason'), ('reviewer', 'reviewer'),
                                                       ('already_in_our_sources', 'alreadyInOurSources')]} for r in (a, b)]}
    meta = {'_about': 'Research ratings merged onto the exercise library. Fit rates how relevant a paper is to the exercise, '
                      'from 1 to 5. It does not rate study quality or show a health benefit. Added beside the sources in '
                      'build/meta, which are unchanged.',
            'snapshot': '2026-12-12', 'scale': {str(k): v for k, v in SCALE.items()}, 'exercises': merged}
    with open(os.path.join(HERE, 'by-exercise.json'), 'w', encoding='utf-8') as f:
        json.dump(meta, f, ensure_ascii=False, indent=1); f.write('\n')

    papers = collections.defaultdict(lambda: {'uses': 0, 'fits': collections.Counter()})
    for r in rows:
        p = papers[r['pmid']]; p.update(title=r['title'], journal=r['journal'], url=r['url']); p['uses'] += 1; p['fits'][r['fit']] += 1
    with open(os.path.join(HERE, 'papers.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f, lineterminator='\n'); w.writerow(['pmid', 'title', 'journal', 'url', 'uses', 'fit_5', 'fit_4', 'fit_3', 'fit_2', 'fit_1', 'best_fit'])
        for pm, p in sorted(papers.items(), key=lambda kv: (-kv[1]['uses'], kv[0])):
            w.writerow([pm, p['title'], p['journal'], p['url'], p['uses']] + [p['fits'][k] for k in (5, 4, 3, 2, 1)] + [max(p['fits'])])

    with open(os.path.join(HERE, 'proposed-exercises.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f, lineterminator='\n'); w.writerow(['proposal_id', 'exercise', 'fit', 'evidence_scope', 'limits', 'pmid_a', 'title_a', 'pmid_b', 'title_b'])
        for p in proposals:
            w.writerow([clean(p['ID']), clean(p['Exercise']), clean(p['Fit / 5']), clean(p['Evidence scope']), clean(p['Interpretation and limits']),
                        clean(p['PMID A']), clean(p['PubMed A']), clean(p['PMID B']), clean(p['PubMed B'])])

    fit = collections.Counter(r['fit'] for r in rows); best = collections.Counter(m['bestFit'] for m in merged.values())
    both_weak = sum(1 for m in merged.values() if m['bestFit'] <= 2)
    summary = {'tabs': tabs, 'exercises': len(merged), 'ratings': len(rows), 'papers': len(papers),
               'ratings_by_fit': {str(k): fit[k] for k in (5, 4, 3, 2, 1)},
               'exercises_by_best_fit': {str(k): best[k] for k in (5, 4, 3, 2, 1)},
               'exercises_where_both_papers_are_2_or_lower': both_weak,
               'already_in_our_sources': sum(1 for r in rows if r['already_in_our_sources'] == 'yes'),
               'proposed_exercises': len(proposals)}
    with open(os.path.join(HERE, 'summary.json'), 'w', encoding='utf-8') as f:
        json.dump(summary, f, indent=1); f.write('\n')
    print(json.dumps(summary, indent=1))

if __name__ == '__main__':
    main()
