"""Sorts every exercise into one of the nine muscle groups and one equipment type (GYM-06, GYM-83).
Stand-in until the server catalog (GYM-18, GYM-54). Reads ../src/exercises/*.json, writes src/data/exercise-groups.json
as {id: [group, equipment]} with group 0 to 6 = Chest, Back, Shoulders, Arms, Legs, Glutes, Core and
equipment 0 to 5 = Barbell, Dumbbell, Cable, Machine, Bodyweight, Other.
Cardio and Stretching have no exercises yet, so nothing is sorted into them."""
import glob, json, os, re, collections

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
    out[e['id']] = [g, q]; count[g] += 1; eq[q] += 1
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump(out, open(OUT, 'w'), separators=(',', ':'), sort_keys=True)
print(len(out), 'groups', dict(sorted(count.items())), 'equipment', dict(sorted(eq.items())))
