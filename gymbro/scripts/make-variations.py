"""Writes the facts the Variations row needs for every exercise (GYM-907). Stand-in until the server catalog (GYM-18, GYM-54).
Reads ../src/exercises/*.json (the 2,871 library files) and writes src/data/exercise-variations.json as
{"muscles": [...], "equipment": [...], "x": {id: [difficulty, equipment, [target muscles], [helping muscles]]}}
with difficulty 0 Beginner, 1 Intermediate, 2 Advanced, equipment an index into "equipment", and muscles indexes into
"muscles" with the left and right side merged. The first target muscle is the main one. The rule that picks the
variations from these facts is src/workout/variations.ts.

Usage (from gymbro/):  python3 scripts/make-variations.py
"""
import collections, glob, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', '..', 'src', 'exercises')
OUT = os.path.join(HERE, '..', 'src', 'data', 'exercise-variations.json')

DIFFICULTY = {'Beginner': 0, 'Intermediate': 1, 'Advanced': 2}

# One muscle written two ways in the library files.
SAME_MUSCLE = {
    'pecs': 'pec',
    'abs': 'core',
    'rectus_abdominis': 'core',
    'iliopsoas': 'hip_flexors',
    'side_deltoid': 'lat_deltoid',
    'forearm_flex': 'forearm_flexors',
    'forearm_ext': 'forearm_extensors',
    'rectus_femoris': 'quads',
}

# The kind of equipment an item is. The first match wins.
EQUIPMENT = [
    ('Smith machine', ('smith',)),
    ('Cable', ('cable',)),
    ('Kettlebell', ('kettlebell',)),
    ('Dumbbell', ('dumbbell',)),
    ('Barbell', ('barbell', 'ez curl', 'ez bar', 'landmine', 'trap bar', 'hex bar', 'squat bar', 'weighted bar')),
    ('Machine', ('machine', 'sled', 'leg press', 'lever', 'plate-loaded')),
    ('Band', ('band',)),
    ('Medicine ball', ('medicine ball', 'slam ball', 'wall ball')),
    ('Weight plate', ('plate',)),
    ('Suspension or rings', ('suspension', 'suspender', 'ring', 'trx')),
    ('Stability ball', ('stability ball', 'swiss ball', 'exercise ball', 'bosu')),
    ('Body weight', ('body weight', 'bodyweight', 'pull-up', 'chin-up', 'chair', 'mat', 'wall', 'bench', 'dip', 'stool',
                     'bar', 'floor', 'step', 'box', 'none', 'towel', 'stick', 'dowel', 'sofa', 'table', 'couch', 'bed')),
]


def muscle(name: str) -> str:
    base = re.sub(r'_(r|l)$', '', name)
    return SAME_MUSCLE.get(base, base)


def unique(items):
    seen, out = set(), []
    for item in items:
        if item not in seen:
            seen.add(item)
            out.append(item)
    return out


def equipment(items) -> str:
    """The first listed item that is a weight or a machine. A bench, bar, wall or accessory (an anchor, a mat, cones)
    only counts when it is listed first and nothing after it is a weight or a machine."""
    items = items or ['Body weight']
    kinds = []
    for item in items:
        low = item.lower()
        kinds.append(next((kind for kind, words in EQUIPMENT if any(word in low for word in words)), 'Other'))
    return next((kind for kind in kinds if kind not in ('Body weight', 'Other')), kinds[0])


def targets(e) -> list:
    found = unique(muscle(m) for m in e.get('muscles', {}).get('target', []))
    if found:
        return found
    # Six shin and calf files list no target muscle; the body part names it.
    text = (e.get('bodyPart', '') + ' ' + e['id']).lower()
    return ['tibialis'] if ('shin' in text or 'tibialis' in text) else ['calves']


def main():
    rows, muscles, kinds = {}, [], [kind for kind, _ in EQUIPMENT] + ['Other']
    counts = collections.Counter()
    index = {}

    def at(name):
        if name not in index:
            index[name] = len(muscles)
            muscles.append(name)
        return index[name]

    for f in sorted(glob.glob(os.path.join(SRC, '*.json'))):
        e = json.load(open(f))['exercise']
        main_ = targets(e)
        helping = [m for m in unique(muscle(m) for m in e.get('muscles', {}).get('synergist', [])) if m not in main_]
        kind = equipment(e.get('equipment', []))
        counts[kind] += 1
        rows[e['id']] = [DIFFICULTY[e['difficulty']], kinds.index(kind), [at(m) for m in main_], [at(m) for m in helping]]
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    json.dump({'muscles': muscles, 'equipment': kinds, 'x': rows}, open(OUT, 'w'), separators=(',', ':'), sort_keys=True)
    print(len(rows), 'exercises,', len(muscles), 'muscles, equipment', dict(counts.most_common()))


if __name__ == '__main__':
    main()
