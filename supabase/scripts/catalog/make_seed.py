#!/usr/bin/env python3
"""Makes the exercise catalog seed (GYM-01.7, GYM-54.3) from the library's animation files.

Reads every <repo>/src/exercises/*.json (the RepRig animation files) and sorts each exercise into a muscle group
and an equipment type with the same rules the app uses today: the group() and equipment() functions are read
straight out of liftonrecord/scripts/make-exercise-groups.py, so there is one set of sorting rules, not two.

Writes one SQL file that inserts or updates every exercise in public.exercises in one transaction (one catalog
version). Rows whose content did not change are left alone, so their version does not move and apps download
nothing for them. Exercises no longer in the library get removed_at (they are never deleted).

Standard library only.

    python3 supabase/scripts/catalog/make_seed.py --dry-run
    python3 supabase/scripts/catalog/make_seed.py --out supabase/scripts/catalog/out/seed.sql
    psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/scripts/catalog/out/seed.sql

The exercise folder defaults to <repo>/src/exercises; pass --src (or set GYM_EXERCISES_DIR) when it lives elsewhere,
for example in a sparse checkout that does not have the animation files.
"""
import argparse
import ast
import collections
import glob
import hashlib
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
SORTER = os.path.join(REPO, 'liftonrecord', 'scripts', 'make-exercise-groups.py')
APP_GROUPS = os.path.join(REPO, 'liftonrecord', 'src', 'data', 'exercise-groups.json')

GROUPS = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core', 'Cardio', 'Stretching']
EQUIPMENT = ['Barbell', 'Dumbbell', 'Cable', 'Machine', 'Bodyweight', 'Other']

# Storage keys in the catalog bucket behind the CDN (GYM-54, GYM-18.2). The upload pipeline writes files here.
MODEL_KEY = 'models/{id}.json'
STILL_KEY = 'stills/{id}.webp'
PREVIEW_KEY = 'previews/{id}.mp4'

COLUMNS = ['id', 'name', 'nicknames', 'muscle_group', 'equipment', 'equipment_items', 'body_part',
           'secondary_body_parts', 'type', 'difficulty', 'target_muscles', 'model_path', 'model_sha256',
           'length_seconds', 'still_path', 'preview_path', 'rig']


def load_sorter(path):
    """Returns group(body_part) and equipment(items) from make-exercise-groups.py without running the rest of it
    (that script writes a file when run)."""
    tree = ast.parse(open(path, encoding='utf-8').read(), path)
    keep = [n for n in tree.body if isinstance(n, (ast.Import, ast.ImportFrom))
            or (isinstance(n, ast.FunctionDef) and n.name in ('group', 'equipment'))]
    names = {n.name for n in keep if isinstance(n, ast.FunctionDef)}
    if names != {'group', 'equipment'}:
        sys.exit(f'{path}: expected functions group() and equipment(), found {sorted(names)}')
    space = {}
    exec(compile(ast.Module(body=keep, type_ignores=[]), path, 'exec'), space)
    return space['group'], space['equipment']


def text_list(value):
    if not isinstance(value, list):
        return []
    return [str(v).strip() for v in value if isinstance(v, (str, int, float)) and str(v).strip()]


def read_exercises(src, group, equipment):
    rows, problems = [], []
    files = sorted(glob.glob(os.path.join(src, '*.json')))
    for f in files:
        raw = open(f, 'rb').read()
        try:
            doc = json.loads(raw)
            e = doc['exercise']
            ex_id, name = e['id'], e['name'].strip()
        except (ValueError, KeyError, AttributeError) as err:
            problems.append(f'{os.path.basename(f)}: unreadable ({err})')
            continue
        if os.path.basename(f)[:-5] != ex_id:
            problems.append(f'{os.path.basename(f)}: file name does not match id {ex_id}')
        body = e.get('bodyPart') or ''
        items = text_list(e.get('equipment'))
        duration = (doc.get('timeline') or {}).get('duration')
        rows.append({
            'id': ex_id,
            'name': name,
            'nicknames': text_list(e.get('aliases')),
            'muscle_group': GROUPS[group(body)],
            'equipment': EQUIPMENT[equipment(items)],
            'equipment_items': items,
            'body_part': body or None,
            'secondary_body_parts': text_list(e.get('secondaryBodyParts')),
            'type': e.get('type'),
            'difficulty': e.get('difficulty'),
            'target_muscles': text_list((e.get('muscles') or {}).get('target')),
            'model_path': MODEL_KEY.format(id=ex_id),
            'model_sha256': hashlib.sha256(raw).hexdigest(),
            'length_seconds': round(float(duration), 2) if isinstance(duration, (int, float)) and duration > 0 else None,
            'still_path': STILL_KEY.format(id=ex_id),
            'preview_path': PREVIEW_KEY.format(id=ex_id),
            'rig': (doc.get('rig') or {}).get('ref'),
        })
    return files, rows, problems


def sql_text(value):
    if value is None:
        return 'null'
    return "'" + str(value).replace("'", "''") + "'"


def sql_value(value):
    if value is None:
        return 'null'
    if isinstance(value, list):
        return "'{}'::text[]" if not value else 'array[' + ', '.join(sql_text(v) for v in value) + ']::text[]'
    if isinstance(value, (int, float)):
        return repr(value)
    return sql_text(value)


def make_sql(rows, mark_removed=True):
    out = ['-- Exercise catalog seed made by supabase/scripts/catalog/make_seed.py. Do not edit by hand.',
           f'-- {len(rows)} exercises.',
           'begin;',
           f"insert into public.exercises ({', '.join(COLUMNS)}, removed_at) values"]
    values = [f"  ({', '.join(sql_value(r[c]) for c in COLUMNS)}, null)" for r in rows]
    out.append(',\n'.join(values))
    changed = [c for c in COLUMNS if c != 'id'] + ['removed_at']
    out.append('on conflict (id) do update set ' + ', '.join(f'{c} = excluded.{c}' for c in changed))
    out.append('  where (' + ', '.join(f'exercises.{c}' for c in changed) + ')')
    out.append('    is distinct from (' + ', '.join(f'excluded.{c}' for c in changed) + ');')
    if mark_removed and rows:
        out.append('update public.exercises set removed_at = now()')
        out.append('  where removed_at is null and not (id = any (array[')
        out.append(',\n'.join('    ' + sql_text(r['id']) for r in rows))
        out.append('  ]::text[]));')
    out.append('commit;')
    return '\n'.join(out) + '\n'


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--src', default=os.environ.get('GYM_EXERCISES_DIR', os.path.join(REPO, 'src', 'exercises')),
                    help='folder with the exercise animation files (default <repo>/src/exercises)')
    ap.add_argument('--sorter', default=SORTER, help='path to make-exercise-groups.py')
    ap.add_argument('--out', help='where to write the seed SQL')
    ap.add_argument('--dry-run', action='store_true', help='print counts only, write nothing')
    ap.add_argument('--keep-missing', action='store_true',
                    help='do not mark exercises that are missing from the folder as removed')
    args = ap.parse_args()

    if not os.path.isdir(args.src):
        sys.exit(f'No exercise folder at {args.src}. Pass --src or set GYM_EXERCISES_DIR.')
    group, equipment = load_sorter(args.sorter)
    files, rows, problems = read_exercises(args.src, group, equipment)
    if not rows:
        sys.exit(f'No exercises found in {args.src}.')
    ids = [r['id'] for r in rows]
    dupes = [i for i, n in collections.Counter(ids).items() if n > 1]
    if dupes:
        sys.exit(f'Duplicate exercise ids: {dupes[:10]}')

    sql = make_sql(rows, mark_removed=not args.keep_missing)
    by_group = collections.Counter(r['muscle_group'] for r in rows)
    by_equipment = collections.Counter(r['equipment'] for r in rows)
    print(f'files {len(files)}, exercises {len(rows)}, problems {len(problems)}')
    print('groups ' + ', '.join(f'{g} {by_group.get(g, 0)}' for g in GROUPS))
    print('equipment ' + ', '.join(f'{q} {by_equipment.get(q, 0)}' for q in EQUIPMENT))
    print(f"nicknames {sum(len(r['nicknames']) for r in rows)}, "
          f"without nicknames {sum(1 for r in rows if not r['nicknames'])}, "
          f"without length {sum(1 for r in rows if r['length_seconds'] is None)}")
    print(f'seed size {len(sql.encode()) / 1e6:.2f} MB')
    if os.path.exists(APP_GROUPS):
        app = json.load(open(APP_GROUPS))
        differ = [r['id'] for r in rows if r['id'] in app
                  and [GROUPS.index(r['muscle_group']), EQUIPMENT.index(r['equipment'])] != app[r['id']]]
        missing = [r['id'] for r in rows if r['id'] not in app]
        print(f'matches the app file liftonrecord/src/data/exercise-groups.json: {len(rows) - len(differ) - len(missing)}, '
              f'different {len(differ)}, not in app file {len(missing)}')
    for p in problems[:20]:
        print('problem:', p)

    if args.dry_run:
        return
    if not args.out:
        sys.exit('Pass --out <file> to write the seed, or --dry-run.')
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, 'w', encoding='utf-8') as f:
        f.write(sql)
    print(f'wrote {args.out}')


if __name__ == '__main__':
    main()
