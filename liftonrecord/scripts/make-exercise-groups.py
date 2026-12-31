"""Sorts every exercise into one of the nine muscle groups and one equipment type (GYM-06, GYM-83).
Stand-in until the server catalog (GYM-18, GYM-54). Reads ../src/exercises/*.json, writes src/data/exercise-groups.json
as {id: [group, equipment]} with group 0 to 6 = Chest, Back, Shoulders, Arms, Legs, Glutes, Core and
equipment 0 to 5 = Barbell, Dumbbell, Cable, Machine, Bodyweight, Other. After those two numbers comes everything else the
exercise uses (EXTRA below, and 0 to 3 again when it needs two of them), so a barbell with chains is under both.
The newer exercises (GYM-417) come from ../new-models/list.json, or the folder given as the first argument, and also fill
group 7 and 8 = Cardio and Stretching. The library has no exercises sorted into those two."""
import glob, json, os, re, collections, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', '..', 'src', 'exercises')
OUT = os.path.join(HERE, '..', 'src', 'data', 'exercise-groups.json')

def group(body: str) -> int:
    t = re.split(r' and |;|,', body.lower())[0] if not body.lower().startswith(('hips (', 'hips;')) else body.lower().split(';')[0]
    full = body.lower()
    if 'glute' in t or t.strip() == 'hips' or t.startswith('hips (glute'): return 5
    if t.startswith('hips'): return 4
    for words, g in (
        (('chest', 'pector', 'serratus'), 0),
        (('shoulder', 'deltoid', 'rotator', 'neck'), 2),
        (('back', 'lats', 'trapez', 'rhomboid', 'spinal'), 1),
        (('arm', 'biceps', 'triceps', 'forearm', 'brachi'), 3),
        (('thigh', 'leg', 'calf', 'calves', 'hamstring', 'quad', 'lower body', 'posterior chain'), 4),
        (('waist', 'core', 'abdominal', 'abs'), 6),
    ):
        if any(w in t for w in words): return g
    # Full body, weightlifting, plyometrics: sorted by the first muscle named, else Legs (mostly hips and thighs).
    for words, g in ((('glute',), 5), (('thigh', 'hip', 'quad'), 4), (('shoulder',), 2), (('back',), 1), (('chest',), 0)):
        if any(w in full for w in words): return g
    return 4

def equipment(items) -> int:
    kinds = [('barbell', 0), ('dumbbell', 1), ('cable', 2), ('machine', 3), ('body weight', 4), ('pull-up bar', 4)]
    for item in items:
        low = item.lower()
        for word, k in kinds:
            if word in low and not (word == 'machine' and 'cable' in low): return k
    return 5

# What else an exercise can use, by the words of its equipment list. The numbers follow equipmentNames in
# src/pick/library.ts: 6 and up are the filters added later. The order here is the one used to name an exercise whose
# first kind is Other: the first match is shown.
EXTRA = [
    (6, r'kettlebell'), (7, r'(weight|bumper) plates?'), (8, r'\bez\b'), (9, r'trap bar|hex bar'), (10, r'landmine'),
    (11, r'smith machine'), (15, r'medicine ball'), (21, r'sandbag'), (22, r'^(power |loaded |push )?sled'),
    (17, r'jump rope'), (18, r'battle ropes?|two long ropes'), (13, r'\bbands?\b(?! anchor)'), (14, r'\bchains?\b'),
    (16, r'(exercise|stability|swiss) ball|bosu'), (19, r'gymnastic ring|suspension|^rings?\b'),
    (23, r'foam roller'), (12, r'pull-up bar|^overhead bar|monkey bars'), (20, r'parallel bars|parallettes|dip station'),
    (0, r'^(2 |two )?(short )?barbells?\b|^(2 )?(axle|cambered|safety squat|buffalo) bars?'),
    (1, r'dumbbell'), (2, r'cable machine|^cable'),
    (3, r'machine(?!.*cable)|treadmill|ergometer|elliptical|\bbike\b|stepmill|reformer|leg press|hack squat|jammer arms|arc trainer|cross trainer|vertical climber'),
]
BAR_OR_MACHINE = {0, 3, 8, 9, 10, 11}

def extras(items, first: int) -> list:
    found = []
    for number, words in EXTRA:
        hits = [item for item in items if re.search(words, item.lower())]
        # A bar that only holds up straps or a band is not what the exercise is done on.
        if number == 12: hits = [item for item in hits if 'anchor' not in item.lower()]
        # "Cable machine" is a cable, not a machine.
        if number == 3: hits = [item for item in hits if 'cable' not in item.lower() and 'smith' not in item.lower()]
        if hits and number != first: found.append(number)
    # Plates that load a bar or a machine are not a plate exercise.
    if 7 in found and (first in BAR_OR_MACHINE or BAR_OR_MACHINE & set(found)): found.remove(7)
    return found

# Exercises whose group the reviews set by hand (GYM-242): the body part text names another group first.
GROUP_OVERRIDE = {
    # bodyPart says back, but the main muscles are hamstrings and glutes (Coratella et al. 2022, IJERPH 19:1903), like
    # dumbbell-stiff-leg-deadlift and dumbbell-romanian-deadlift, which sit in Legs.
    'barbell-stiff-legged-deadlift': 4,
}

out, count, eq = {}, collections.Counter(), collections.Counter()
for f in sorted(glob.glob(os.path.join(SRC, '*.json'))):
    e = json.load(open(f))['exercise']
    g, q = GROUP_OVERRIDE.get(e['id'], group(e['bodyPart'])), equipment(e.get('equipment', []))
    out[e['id']] = [g, q, *extras(e.get('equipment', []), q)]; count[g] += 1; eq[q] += 1
# The newer exercises: their kind says cardio or stretching, else the first body part they name decides, as above.
CARDIO = {'Cardio and drills', 'Cardio machines', 'Jumps', 'Jump rope', 'Boxing and kicks', 'Running and walking', 'Battle ropes', 'Jacks', 'Burpees'}
STRETCHING = {'Stretch', 'Partner stretch', 'Mobility and warm-up', 'Yoga', 'Foam roller and massage ball'}
# What a body weight exercise may stand on, hold on to or lie on.
PROPS = {'body weight', 'mat', 'wall', 'chair', 'chairs', 'bench', 'box', 'plyo box', 'partner', 'pull-up bar', 'parallel bars', 'low bar', 'step',
         'floor line', 'parallettes', 'blocks', 'two blocks', 'post', 'table', 'towel', 'glute ham developer', 'stairs', 'door frame', 'bar'}

# These body parts say nothing about the muscle, so the muscle words of the list decide.
VAGUE = ('seated', 'bands', 'mobility', 'breathing', 'upper body', 'lower body')

def new_group(kind: str, parts: str, muscles: str) -> int:
    if kind in CARDIO: return 7
    if kind in STRETCHING: return 8
    low = parts.lower()
    if low.startswith(('cardio', 'sprint', 'boxing', 'kickboxing')): return 7
    if low.startswith('glute'): return 5
    if low.startswith(('hips, core', 'core', 'waist', 'balance')): return 6
    if low.startswith(('foot', 'feet', 'ankle', 'shin', 'inner thigh', 'outer thigh', 'knee')): return 4
    if low.startswith(('wrist', 'hand', 'grip', 'finger', 'elbow')): return 3
    if low.startswith('hips'): return 5
    if low.startswith('neck'): return 2
    if low.startswith(VAGUE):
        for words, g in ((('chest',), 0), (('abs', 'obliques', 'hip flexors abs'), 6), (('lats', 'upper back', 'traps', 'lower back'), 1), (('front shoulders', 'side', 'shoulders', 'rear', 'rotator', 'serratus'), 2),
                         (('triceps', 'biceps', 'forearms'), 3), (('glutes', 'outer hips', 'hip flexors glutes'), 5)):
            if muscles.startswith(words): return g
        return 4
    return group(parts)

def new_equipment(text: str) -> int:
    items = [item.strip().lower() for item in text.split(',')]
    if all(item in PROPS for item in items): return 4
    for item in items:
        if 'cable' in item: return 2
        if 'machine' in item or 'reformer' in item: return 3
        if 'dumbbell' in item: return 1
        if 'barbell' in item or item in ('ez bar', 'trap bar', 'safety squat bar'): return 0
    return 5

NEW = os.path.join(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'new-models'), 'list.json')
for e in json.load(open(NEW)):
    parts, _, gear = e['sub'].partition(' \u00b7 ')
    g, q = new_group(e['kind'], parts, e['more']), new_equipment(gear)
    assert e['id'] not in out, e['id']
    out[e['id']] = [g, q, *extras([item.strip() for item in gear.split(',')], q)]; count[g] += 1; eq[q] += 1
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump(out, open(OUT, 'w'), separators=(',', ':'), sort_keys=True)
print(len(out), 'groups', dict(sorted(count.items())), 'equipment', dict(sorted(eq.items())))
