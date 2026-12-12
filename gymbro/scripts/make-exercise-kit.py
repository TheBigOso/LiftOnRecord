"""Gives every exercise a real equipment type and the gym kit it needs (GYM-910, issue #910).

Stand-in until the server catalog (GYM-18, GYM-54) carries the same facts. Reads the `equipment` list of every
../src/exercises/*.json (the equipment_items of the catalog) and writes src/data/exercise-kit.json:

  {"types": [type names], "kit": [kit names], "ex": {id: [type, need, need, ...]}, "otherReasons": {id: reason}}

- type: what the Equipment filter and every exercise row show. 0 to 4 stay Barbell, Dumbbell, Cable, Machine and
  Bodyweight as scripts/make-exercise-groups.py sorts them, except that Smith machine and landmine exercises get their
  own type. The 681 exercises that file calls "Other" are split into real types (kettlebell, resistance band,
  suspension trainer and so on). An exercise is left in Other only with a reason in OTHER_REASONS; this script stops
  with an error if one is left without a reason.
- need: one piece of kit the exercise can't be done without (an index into "kit"), or a list of indexes when any one
  of them will do ("flat bench or box"). The My gym list in Workout settings hides an exercise when the person has
  turned off every choice of one of its needs. Everyday things (a mat, a wall, a chair, a towel), cable handles and
  band anchors are never needs: anyone can find one.

Exercise names are never changed here; only the type and kit are worked out.
Usage (from gymbro/):  python3 scripts/make-exercise-kit.py [out.json]   (default src/data/exercise-kit.json)
"""
import collections, glob, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', '..', 'src', 'exercises')
GROUPS = os.path.join(HERE, '..', 'src', 'data', 'exercise-groups.json')
OUT = os.path.join(HERE, '..', 'src', 'data', 'exercise-kit.json')

TYPES = [
    'Barbell', 'Dumbbell', 'Cable', 'Machine', 'Bodyweight',  # 0 to 4, as in exercise-groups.json
    'Smith machine', 'Landmine', 'Kettlebell', 'Resistance band', 'Suspension trainer', 'Medicine ball',
    'Stability ball', 'Weight plate', 'EZ curl bar', 'Specialty bar', 'Sled', 'Sandbag', 'Ab wheel',
    'Balance trainer', 'Strongman', 'Bench', 'Box or step', 'Back extension or GHD', 'Other',
]
T = {name: i for i, name in enumerate(TYPES)}

KIT = [
    'Barbell', 'Dumbbells', 'Cable machine', 'Weight machines', 'Smith machine', 'Landmine', 'Kettlebells',
    'Resistance bands', 'Suspension trainer or rings', 'Medicine ball', 'Stability ball', 'Weight plates',
    'EZ curl bar', 'Specialty bars (trap, safety squat, axle)', 'Bench', 'Squat rack', 'Pull-up bar', 'Dip station',
    'Box or step', 'Back extension or GHD', 'Sled', 'Ab wheel', 'BOSU or balance pad', 'Sandbag',
    'Strongman gear (stone, mace)',
]
K = {name: i for i, name in enumerate(KIT)}
FREE = -1  # an everyday thing anyone has, or a part that comes with other kit

# Exercises that stay in Other, with the reason (GYM-910: "No exercise remains in Other without a reason noted").
OTHER_REASONS = {
    'wrist-roller': 'A wrist roller is a one-off tool (a handle on a rope with a small weight); no type of its own.',
}


def has(text, *words):
    return any(w in text for w in words)


def word(text, w):
    return re.search(r'\b' + re.escape(w) + r'\b', text) is not None


def kit_of(part):
    """The kit one piece of an equipment line needs: an index into KIT, FREE, or None when unknown (also free)."""
    p = part.strip()
    if not p:
        return None
    if has(p, 'smith'): return K['Smith machine']
    if has(p, 'landmine'): return K['Landmine']
    if has(p, 'cable'): return K['Cable machine']
    if has(p, 'kettlebell'): return K['Kettlebells']
    if has(p, 'trap bar', 'trap (hex) bar', 'hex bar', 'safety squat bar', 'axle bar', 'cambered', 'asymmetrically weighted bar', 'thick-handled barbell'):
        return K['Specialty bars (trap, safety squat, axle)']
    if has(p, 'ez curl', 'ez-curl', 'ez bar'): return K['EZ curl bar']
    if has(p, 'barbell'): return K['Barbell']
    if has(p, 'dumbbell'): return K['Dumbbells']
    if has(p, 'power sled', 'push sled', 'torque tank'): return K['Sled']
    if has(p, 'hyperextension', 'back extension', 'ghd', 'glute-ham', 'glute ham'): return K['Back extension or GHD']
    if has(p, 'machine', 'lever', 'leg press', 'selectorized', 'plate-loaded', 'plate loaded', 'hack squat', 'pec deck', 'sled', 'lat pulldown'):
        return K['Weight machines']
    if has(p, 'medicine ball', 'slam ball'): return K['Medicine ball']
    if has(p, 'stone', 'steel mace'): return K['Strongman gear (stone, mace)']
    if has(p, 'sandbag', 'weighted bag'): return K['Sandbag']
    if has(p, 'stability ball', 'exercise ball'): return K['Stability ball']
    if has(p, 'bosu', 'balance pad', 'balance cushion', 'air cushion', 'air pillow', 'balance disk'): return K['BOSU or balance pad']
    if has(p, 'ab wheel'): return K['Ab wheel']
    if has(p, 'suspension', 'rings', 'ring frame'): return K['Suspension trainer or rings']
    if has(p, 'resistance band', 'mini band', 'loop resistance band', 'heavy resistance band'): return K['Resistance bands']
    if has(p, 'captain', 'dip station', 'dip cage', 'power tower', 'parallel bars'): return K['Dip station']
    # Everyday things, anchors, supports and small parts: never a reason to hide an exercise.
    if has(p, 'anchor', 'support', 'heel', 'wall', 'floor', 'chair', 'stool', 'table', 'towel', 'stick', 'dowel', 'door',
           'tennis ball', 'soft ball', 'pillow', 'cone', 'marker', 'tape', 'partner', 'spotter', 'body weight', 'bodyweight',
           'strap', 'belt', 'vest', 'harness', 'arm blaster', 'ankle weight', 'weighted pad', 'chest pad', 'bar pad',
           'foot plate', 'board', 'loading platform', 'pulling block', 'parallettes', 'push-up block', 'band bar') \
            or word(p, 'mat') or word(p, 'none') or word(p, 'knee pad') or word(p, 'kneeling pad'):
        return FREE
    if has(p, 'pull-up bar'): return K['Pull-up bar']
    if has(p, 'rack', 'squat stand', 'squat cage', 'bench-press stands'): return K['Squat rack']
    if has(p, 'plate'): return K['Weight plates']
    if has(p, 'bench', 'preacher', 'slant board'): return K['Bench']
    if has(p, 'box', 'step', 'plyo', 'platform', 'block'): return K['Box or step']
    return None


# Bars set low for inverted rows: a rack, a Smith machine or a low pull-up bar all work.
LOW_BAR = [K['Squat rack'], K['Smith machine'], K['Pull-up bar']]


def need_of(item):
    """What one equipment line needs: None (nothing to hide by), an index, or a list of indexes (any one will do)."""
    low = item.lower().strip()
    if low.startswith(('fixed bar', 'low bar', 'bar in a rack')) or (low.startswith('straight bar (') and 'pull-up' in low):
        return LOW_BAR
    if has(low, '(optional', 'optional)', '(not drawn)'):
        return None
    # "flat bench or box", "pull-up bar (or rings)": split into the choices. Any free choice means no need at all.
    parts = re.split(r'\s+or\s+|\(or\s+', low)
    choices = []
    for part in parts:
        k = kit_of(part)
        if k is None or k == FREE:
            if len(parts) > 1 and k == FREE:
                return None
            if len(parts) == 1:
                return None
            continue
        if k not in choices:
            choices.append(k)
    if not choices:
        return None
    return choices[0] if len(choices) == 1 else sorted(choices)


# Which type an exercise that was "Other" gets, from the first of its needs found in this order.
TYPE_FROM_KIT = [
    ('Weight machines', 'Machine'), ('Kettlebells', 'Kettlebell'), ('Specialty bars (trap, safety squat, axle)', 'Specialty bar'),
    ('EZ curl bar', 'EZ curl bar'), ('Strongman gear (stone, mace)', 'Strongman'), ('Medicine ball', 'Medicine ball'),
    ('Sandbag', 'Sandbag'), ('Sled', 'Sled'), ('Suspension trainer or rings', 'Suspension trainer'), ('Ab wheel', 'Ab wheel'),
    ('BOSU or balance pad', 'Balance trainer'), ('Stability ball', 'Stability ball'), ('Resistance bands', 'Resistance band'),
    ('Back extension or GHD', 'Back extension or GHD'), ('Weight plates', 'Weight plate'), ('Dip station', 'Bodyweight'),
    ('Pull-up bar', 'Bodyweight'), ('Squat rack', 'Bodyweight'), ('Box or step', 'Box or step'), ('Bench', 'Bench'),
]


def main():
    groups = json.load(open(GROUPS))
    out, otherReasons = {}, {}
    types, needs = collections.Counter(), collections.Counter()
    unexplained = []
    for f in sorted(glob.glob(os.path.join(SRC, '*.json'))):
        e = json.load(open(f))['exercise']
        if e['id'] not in groups:
            continue
        items = e.get('equipment', [])
        old = groups[e['id']][1]
        reqs = []
        for item in items:
            n = need_of(item)
            if n is not None and n not in reqs:
                reqs.append(n)
        # Smith machine and landmine get their own type only when the exercise needs one (not when it is one choice of a few).
        if K['Smith machine'] in reqs:
            t = T['Smith machine']
        elif K['Landmine'] in reqs:
            t = T['Landmine']
        elif old < 5:
            t = old
        elif e['id'] in OTHER_REASONS:
            t = T['Other']
            otherReasons[e['id']] = OTHER_REASONS[e['id']]
        else:
            flat = [r if isinstance(r, int) else r[0] for r in reqs]
            t = None
            for kit, name in TYPE_FROM_KIT:
                if K[kit] in flat:
                    t = T[name]
                    break
            if t is None:
                # Nothing to hide by: only everyday things (a chair, a wall, a mat, a towel) or a support any of several
                # things can be, so it is a bodyweight exercise.
                known = [kit_of(part) for item in items for part in re.split(r'\s+or\s+|\(or\s+', item.lower()) if part.strip()]
                if not reqs and known and None not in known:
                    t = T['Bodyweight']
                else:
                    unexplained.append((e['id'], items))
                    t = T['Other']
        out[e['id']] = [t, *reqs]
        types[TYPES[t]] += 1
        for r in reqs:
            for k in ([r] if isinstance(r, int) else r):
                needs[KIT[k]] += 1
    if unexplained:
        for i, items in unexplained:
            print('Other without a reason:', i, items, file=sys.stderr)
        sys.exit(1)
    data = {'types': TYPES, 'kit': KIT, 'ex': out, 'otherReasons': otherReasons}
    with open(sys.argv[1] if len(sys.argv) > 1 else OUT, 'w') as f:
        json.dump(data, f, separators=(',', ':'), sort_keys=False)
    print(len(out), 'exercises')
    print('types', dict(types.most_common()))
    print('needs', dict(needs.most_common()))


if __name__ == '__main__':
    main()
