"""Sorts exercises into the seven extra categories (GYM-418): Strongman, Calisthenics, Jump rope, Olympic lifts,
Plyometrics, Yoga, Agility and speed. A category is a second label: every exercise keeps its muscle group, and one
exercise can be in several categories. Reads the names (exercise-index.json), the equipment (exercise-groups.json) and
the kinds in ../new-models/list.json. Writes src/data/exercise-categories.json as {category: [exercise id, ...]}.

Run from liftonrecord/:  python3 scripts/make-exercise-categories.py          (add --show Yoga to print one list)
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, '..', 'src', 'data')
read = lambda *path: json.load(open(os.path.join(*path)))
names = {id_: name for id_, name, _ in read(DATA, 'exercise-index.json')}
groups = read(DATA, 'exercise-groups.json')
kinds = {e['id']: e['kind'] for e in read(HERE, '..', '..', 'new-models', 'list.json')}

STILL = {'Stretch', 'Partner stretch', 'Mobility and warm-up', 'Yoga', 'Foam roller and massage ball'}
rx = lambda text: re.compile(text, re.I)

ROPE = rx(r'jump(ing)? ?rope|\brope (skip|jump)|skipping rope|double under|single under')
STRONG = rx(r"strongman|\batlas\b|\byoke (walk|carry|squat|lift|run)|farmer|\blog (clean|press|lift|push|carry|row|squat|deadlift|viper)|\baxle\b|\btires?\b"
            r"|\bstone (load|lift|carry|to|shoulder|over|press|squat|extension|lap)|sandbag|\bkegs?\b|circus|husafel|conan|viking press|power stairs|car deadlift|truck pull"
            r"|(frame|suitcase|waiter|zercher|bear hug|overhead|rack|racked|plate|dumbbell|kettlebell|barbell|trap bar|sled|front|bottoms.up) (carry|carries)|loaded carry|hercules hold"
            r"|\bprowler|\bsled (push|pull|drag|row|walk|march|sprint)|(backward|forward|reverse|lateral|low|high) sled|sledgehammer|(goblet|filly|offset load|high low|biceps) carry|power sled (rear drag|backward push|anti rotation forward walk)")
CALIS = rx(r"push.?ups?\b|pull.?ups?\b|chin.?ups?\b|muscle.?ups?\b|\bdips?\b|handstand|planche|(front|back|elbow) lever|\bl.?sit\b|\bv.?sit\b|human flag|pistol squat|shrimp squat|sissy squat|dragon squat"
           r"|burpee|inverted row|body(weight)? row|skin the cat|german hang|inverted hang|toes.to.bar|knees.to.elbow|hanging (leg|knee|straight|oblique|windshield)|leg raise|hollow (body|hold|rock)|dragon flag"
           r"|\bplank|bear crawl|crab walk|mountain climber|nordic|bodyweight .*(squat|lunge|calf)|air squat|glute bridge|superman")
# "Pull-up bar", "in push-up position" and lifts done with other gear are not the exercise itself.
NOT_CALIS = rx(r"weighted|\bband(s|ed)?\b|resistance|\bball\b|bosu|\bwheel|roller|foam roll|sled|dumbbell|kettlebell|barbell|cable|machine|landmine|smith|stretch|chain|vest|partner|jump rope|rope climb|wobble|slider|towel (slide|pike)|treadmill|on (a|the) chair|standing .*leg raise|(sitting|seated) .*leg raise")
OLYMPIC = rx(r'\bsnatch|\bcleans?\b|\bjerk')
NOT_OLYMPIC = rx(r'kettlebell|sandbag|\bkeg|\blog\b|axle|\bstone|medicine ball|stretch|band |clubbell|plate|landmine|circus|\bcarry\b|front squat \(clean grip\)|(snatch|clean).grip (?!deadlift|snatch)|bottoms.up')
PLYO = rx(r'\bplyo|\bjump(s|ing|ed)?\b|\bhop(s|ping)?\b|\bbound(s|ing)?\b|\bleaps?\b|depth drop|drop landing|clap(ping)? push|\bpogo')
NOT_PLYO = rx(r'jump(ing)? ?rope|skipping rope|jumping.?jack|\bjacks?\b|stretch|jump shrug pull|ladder|\bcones?\b|without jump')
YOGA = rx(r'\bpose\b|\byoga\b|asana\b|chaturanga|sun salutation|vinyasa|downward.(facing.)?dog|upward.(facing.)?dog')
AGILITY = rx(r'agility|\bladder\b|\bcones?\b|\bshuttle|\bsprint|\bshuffle|backpedal|carioca|quick feet|\b[ab].(skip|switch|march)\b|high knees? (run|skip|sprint)|acceleration|\bfly(ing)? (sprint|\d)|10 meter fly|falling start|hurdle (run|drill|hop)|stick drill|\bpro agility|reaction drill|change of direction|zig.?zag|wall drill|butt kicks?|\b(back|dot|line|l|lateral w|speed|fast leg|hurdle power) drill\b|\bc.(skip|run)\b|\bskip(ping)?\b.*(forward|backward|arm)|(forward|backward|lateral|crossover) skip|deceleration|dead leg')
NOT_AGILITY = rx(r'jump rope|ladder (climb|barrel)|climb|pilates|sprinter (crunch|sit)|sprint(er)? stretch|stretch|cycl|bike|boxing|dumbbell|smith|plank|suspender|hip toss|ali shuffle|jack|line drill, |infinity')

def categories(id_, name):
    kind, equipment = kinds.get(id_, ''), groups[id_][1]
    still = kind in STILL
    if ROPE.search(name) or kind == 'Jump rope': yield 'Jump rope'
    if ((STRONG.search(name) and 'over Sandbag' not in name) or kind in ('Strongman', 'Carries and strongman')) and not still: yield 'Strongman'
    if CALIS.search(name) and not NOT_CALIS.search(name) and not still and equipment in (4, 5): yield 'Calisthenics'
    if OLYMPIC.search(name) and not NOT_OLYMPIC.search(name) and not still: yield 'Olympic lifts'
    if (PLYO.search(name) or kind == 'Jumps') and not NOT_PLYO.search(name) and kind != 'Jump rope' and not still: yield 'Plyometrics'
    if YOGA.search(name) or kind == 'Yoga': yield 'Yoga'
    if AGILITY.search(name) and not NOT_AGILITY.search(name) and not still: yield 'Agility and speed'

out = {name: [] for name in ('Strongman', 'Calisthenics', 'Jump rope', 'Olympic lifts', 'Plyometrics', 'Yoga', 'Agility and speed')}
# The order of exercise-index.json, A to Z.
for id_, name in names.items():
    if id_ in groups:
        for category in categories(id_, name): out[category].append(id_)
if '--show' in sys.argv:
    for id_ in out[sys.argv[sys.argv.index('--show') + 1]]: print(names[id_], '|', kinds.get(id_, 'library'))
else:
    json.dump(out, open(os.path.join(DATA, 'exercise-categories.json'), 'w'), separators=(',', ':'))
    print({name: len(ids) for name, ids in out.items()})
