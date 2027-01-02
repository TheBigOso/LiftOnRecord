"""Gives every exercise its own number (GYM-483). Writes src/data/exercise-numbers.json: a list of exercise ids, where
the first is #1, the second #2 and so on. A number is never changed or used again, so this only ever ADDS at the end:
an id already in the list keeps its place, also when the exercise is renamed, hidden or taken out.

The first time: the 250 most common exercises, most common first, then the rest A to Z by the shown name.
After that, every exercise that has no number yet, A to Z, after the last one.
A hidden copy (src/exercises/spelling.ts) gets no number: it shows the number of the exercise shown in its place.

Run from liftonrecord/ after adding exercises:   python3 scripts/make-exercise-numbers.py
Only look, change nothing (fails when one is missing): python3 scripts/make-exercise-numbers.py --check
Two branches that both added exercises: keep the list of the one merged first, then run this again.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'src')
OUT = os.path.join(SRC, 'data', 'exercise-numbers.json')
read = lambda name: json.load(open(os.path.join(SRC, 'data', name), encoding='utf-8'))
source = lambda name: open(os.path.join(SRC, 'exercises', name), encoding='utf-8').read()

next200 = read('top250-next.json')
top = [row['slug'] for row in read('top50.json')] + [row['slug'] for row in next200]
names = {id_: name for id_, name, _ in read('exercise-index.json')}
names.update({row['slug']: row['name'] for row in next200 if row.get('name')})
names.update(re.findall(r"\{ id: '([^']+)', name: '([^']+)'", source('recovery.ts')))
copies = set(re.findall(r"'([^']+)': '[^']+'", source('spelling.ts').split('hiddenCopies')[1]))

numbered = json.load(open(OUT, encoding='utf-8')) if os.path.exists(OUT) else []
have = set(numbered)
assert len(have) == len(numbered), 'an exercise is in the list twice'
first = [id_ for id_ in top if not numbered and id_ in names and id_ not in copies]
new = list(dict.fromkeys(first + sorted((id_ for id_ in names if id_ not in have and id_ not in copies), key=lambda id_: (names[id_].lower(), id_))))
if '--check' in sys.argv:
    print(f'{len(numbered)} numbers, {len(new)} exercises without one {new[:5]}')
    sys.exit(1 if new else 0)
if new:
    with open(OUT, 'w', encoding='utf-8') as file: file.write('[\n' + ',\n'.join(json.dumps(id_, ensure_ascii=False) for id_ in numbered + new) + '\n]\n')
print(f'{len(new)} new numbers, #{len(numbered) + 1} to #{len(numbered) + len(new)}' if new else f'Nothing new: {len(numbered)} numbers')
