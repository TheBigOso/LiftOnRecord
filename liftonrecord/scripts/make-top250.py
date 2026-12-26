"""Makes src/data/top250-next.json, the next 200 most common gym exercises in the library after the top 50 (GYM-240).

Together with src/data/top50.json they are the top 250. Same fields and same rules as scripts/make-top50.py: the name
and muscle group come from src/data/exercise-index.json and exercise-groups.json, the muscles, equipment, camera
angle and clip length from build/meta/<slug>.json. The reasons for each pick are in docs/plans/top250.md.

Cardio and Stretching have no exercise lists in the library yet (GYM-123), so the library sorts every exercise into
one of the other seven groups. The Cardio and Stretching picks below keep the group named here; the library group
each one has today is listed in docs/plans/top250.md. Every other pick must match its library group, except the few in GROUP_DIFFERS (GYM-242 reviews).

Run from liftonrecord/:  python3 scripts/make-top250.py
It writes the list and src/exercises/top250-assets.ts (the still pictures). The models are not bundled: GYM-241 serves them
from storage.
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = os.path.dirname(ROOT)

NEXT200 = {
    'Chest': ['barbell-pause-incline-bench-press', 'incline-dumbbell-fly', 'chest-dip', 'lever-pec-deck-fly',
              'barbell-decline-wide-grip-press', 'cable-low-fly', 'incline-push-up', 'decline-push-up',
              'wide-hand-push-up', 'kneeling-push-up', 'dumbbell-pullover', 'smith-bench-press',
              'lever-incline-hammer-chest-press', 'lever-decline-chest-press', 'dumbbell-floor-press',
              'dumbbell-squeeze-press', 'lever-seated-fly', 'incline-dumbbell-hammer-press',
              'barbell-reverse-grip-bench-press', 'plyo-push-up', 'smith-incline-wide-grip-bench-press',
              'dumbbell-decline-fly', 'cable-seated-chest-press', 'cable-decline-fly'],
    'Back': ['cable-straight-arm-pulldown', 'dumbbell-bent-over-row', 'assisted-pull-up', 'cable-close-grip-front-lat-pulldown',
             'chest-supported-dumbbell-row', 'high-bar-inverted-row', 'neutral-grip-chin-up', 'wide-grip-pull-up',
             'cable-neutral-grip-lat-pulldown', 'cable-reverse-grip-pulldown', 'dumbbell-shrug', 'barbell-reverse-grip-bent-over-row',
             'cable-seated-wide-grip-row', 'cable-one-arm-lat-pulldown', 'lever-stack-seated-low-row', 'lever-lying-t-bar-row',
             'cable-high-row', 'trap-bar-standing-shrug', 'dumbbell-renegade-row', 'lever-front-pulldown',
             'superman', 'bird-dog', 'barbell-rack-pull', 'pull-up-negative', 'scapula-pull-up'],
    'Shoulders': ['dumbbell-arnold-press', 'barbell-seated-overhead-press', 'standing-dumbbell-overhead-press', 'cable-lateral-raise',
                  'lever-stack-seated-shoulders-press', 'lever-seated-reverse-fly', 'dumbbell-upright-row', 'barbell-wide-grip-upright-row',
                  'cable-cross-over-revers-fly', 'landmine-press', 'push-press', 'pike-push-up', 'seated-dumbbell-lateral-raise',
                  'smith-standing-military-press', 'dumbbell-external-rotation', 'lever-standing-lateral-raise', 'handstand-push-up',
                  'dumbbell-z-press', 'kettlebell-strict-press', 'ez-bar-standing-front-raise', 'lying-rear-lateral-raise', 'dumbbell-lu-raise'],
    'Arms': ['barbell-close-grip-bench-press', 'diamond-push-up', 'triceps-dip', 'dumbbell-concentration-curl', 'dumbbell-incline-curl',
             'cable-biceps-curl-sz-bar', 'dumbbell-kickback', 'cable-high-pulley-overhead-tricep-extension', 'cable-hammer-curl-with-rope-male',
             'cable-one-arm-triceps-pushdown', 'cable-reverse-grip-pushdown', 'barbell-reverse-curl', 'dumbbell-spider-curl',
             'dumbbell-seated-zottman-curl', 'dumbbell-drag-curl', 'cable-preacher-curl', 'lever-bicep-curl', 'lever-triceps-dip-plate-loaded',
             'dumbbell-wrist-curl', 'dumbbell-reverse-wrist-curl', 'dumbbell-skull-crusher', 'dumbbell-cross-body-hammer-curl',
             'dumbbell-alternate-biceps-curl', 'barbell-jm-bench-press', 'dumbbell-seated-preacher-curl', 'wrist-roller'],
    'Legs': ['barbell-front-chest-squat', 'sled-hack-squat', 'lever-lying-knee-flexion', 'bodyweight-squat', 'walking-lunge',
             'bodyweight-rear-lunge', 'split-squat', 'barbell-lateral-lunge', 'dumbbell-step-up', 'dumbbell-front-squat', 'smith-squat',
             'lever-seated-calf-press', 'dumbbell-sumo-squat', 'sissy-squat', 'nordic-hamstring-curl', 'glute-ham-raise',
             'lever-seated-hip-adduction', 'lever-belt-squat', 'lever-pendulum-squat-plate-loaded', 'sled-calf-press-on-leg-press',
             'donkey-calf-raise', 'bodyweight-single-leg-squat', 'barbell-stiff-legged-deadlift', 'dumbbell-stiff-leg-deadlift', 'trap-bar-deadlift',
             'lever-horizontal-leg-press', 'barbell-hack-squat', 'dumbbell-goblet-walking-lunge', 'barbell-overhead-squat',
             'single-leg-calf-raise-off-step', 'dumbbell-plyo-squat'],
    'Glutes': ['dumbbell-hip-thrust', 'single-leg-hip-thrust', 'hip-thrusts', 'dumbbell-sumo-deadlift', 'barbell-paused-sumo-deadlift',
               'cable-kneeling-pull-through', 'cable-hip-abduction', 'fire-hydrant', 'donkey-kick', 'hip-clam-shell',
               'single-leg-dumbbell-romanian-deadlift', 'dumbbell-deadlift', 'barbell-low-bar-squat', 'box-squat', 'dumbbell-curtsy-lunge',
               'reverse-hyper-on-flat-bench', 'barbell-stiff-leg-good-morning', 'glute-bridge-march', 'elevated-single-leg-bridge',
               'bodyweight-frog-pump', 'dumbbell-lateral-walk', 'lever-glute-press'],
    'Core': ['sit-up', 'air-bike', 'dead-bug', 'hanging-straight-leg-raise', 'hanging-toes-to-bar', 'cable-kneeling-crunch',
             'wheel-rollout', 'v-up', 'reverse-crunch', 'oblique-crunch', 'cable-half-kneeling-pallof-press', 'cable-standing-wood-chopper',
             'dumbbell-side-bend', 'hollow-body-hover', 'decline-crunch', 'decline-sit-up', 'plank-shoulder-tap',
             'lever-seated-crunch-chest-pad', 'alternate-heel-touchers', 'lever-abdominal-leg-raise', 'plank-on-hands',
             'leg-raise-dragon-flag', 'l-sit', 'twisting-crunch', 'dumbbell-windmill', 'weighted-crunch-bent-knee'],
    'Cardio': ['squat-thrust', 'kettlebell-swing', 'jack-step', 'plank-jack', 'power-sled-push', 'dumbbell-thruster',
               'dumbbell-farmers-carry', 'burpee-jump-box', 'one-to-two-jump-box', 'jab-crosses', 'forward-hops', 'shuffle-hops'],
    'Stretching': ['kneeling-back-rotation-stretch', 'lying-arms-slide', 'three-leg-dog-pose', 'back-forward-leg-swings',
                   'side-to-side-leg-swings', 'inchworm', 'circles-arm', 'cossack-squat', 'lying-crossed-legs-twist',
                   'wide-stance-thoracic-rotation', 'dumbbell-halo', 'standing-shoulders-full-flexion'],
}

GROUPS = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core', 'Cardio', 'Stretching']
EQUIPMENT = ['Barbell', 'Dumbbell', 'Cable', 'Machine', 'Bodyweight', 'Other']

# Rig muscle ids in plain words, the same words as scripts/make-top50.py.
MUSCLES = {
    'pec': 'Chest', 'ant_deltoid': 'Front shoulders', 'lat_deltoid': 'Side shoulders', 'post_deltoid': 'Rear shoulders',
    'triceps': 'Triceps', 'biceps': 'Biceps', 'forearm_flexors': 'Forearms', 'forearm_extensors': 'Forearms',
    'lats': 'Lats', 'rhomboids_midtrap': 'Upper back', 'upper_traps': 'Upper traps', 'infraspinatus': 'Rotator cuff',
    'serratus': 'Serratus', 'spinal_extensors': 'Lower back', 'core': 'Abs', 'obliques': 'Obliques',
    'glute_max': 'Glutes', 'glute_med': 'Side glutes', 'quads': 'Quads', 'hamstrings': 'Hamstrings',
    'adductors': 'Inner thighs', 'hip_flexors': 'Hip flexors', 'calves': 'Calves',
    # Other spellings a few library meta files use for the same rig groups.
    'pecs': 'Chest', 'forearm_flex': 'Forearms', 'forearm_ext': 'Forearms', 'brachioradialis': 'Forearms',
    'brachialis': 'Biceps', 'rear_deltoid': 'Rear shoulders', 'side_deltoid': 'Side shoulders', 'abs': 'Abs',
    'rectus_abdominis': 'Abs', 'transverse_abdominis': 'Abs', 'iliopsoas': 'Hip flexors', 'rectus_femoris': 'Quads',
    'lower_traps': 'Upper back', 'teres_major': 'Lats', 'tfl': 'Side glutes',
}


def plain(ids):
    out = []
    for raw in ids:
        base = raw[:-2] if raw.endswith(('_r', '_l')) else raw
        name = MUSCLES.get(base)
        if name is None:
            sys.exit(f'unknown muscle id {raw}')
        if name not in out:
            out.append(name)
    return out


# The GYM-242 reviews (one file per exercise in /home/claude/wt/top250-reviews/<slug>.md, research and frames) changed
# the data below. Each change names its reason; the muscle changes name their source.

# Picks the app shows in another group than the library's (library group in the comment).
GROUP_DIFFERS = {
    # barbell-stiff-legged-deadlift was here (library Back); GYM-242 moved it to Legs in exercise-groups.json itself.
}

# Display names where the library name is unclear, misspelt or not in Title Case (the slug and model path stay).
NAMES = {
    'air-bike': 'Bicycle Crunch',  # in most gyms "air bike" is the fan cardio bike; the meta aliases list bicycle crunch
    'cable-cross-over-revers-fly': 'Cable Crossover Reverse Fly',  # library: "Cable Cross over Revers Fly"
    'cable-one-arm-lat-pulldown': 'Cable One Arm Lat Pulldown',  # library: "Cable one arm lat pulldown"
    'cable-reverse-grip-pushdown': 'Cable Reverse Grip Pushdown',  # library: "Cable Reverse grip Pushdown"
    'box-squat': 'Bodyweight Box Squat',  # the model has no bar; "Box Squat" in most gyms means the barbell box squat
    'circles-arm': 'Arm Circles',  # library: "Circles Arm"
}

# Equipment text where the library's is too short, says required for something optional, or misses what the model shows.
EQUIPMENT_OVERRIDE = {
    'cable-cross-over-revers-fly': ['Cable crossover (two pulleys at shoulder height)', 'Two D-handles or cable ends'],
    'cable-half-kneeling-pallof-press': ['Cable machine (pulley at chest height)', 'D-handle'],
    'cable-reverse-grip-pulldown': ['Cable machine (high pulley)', 'Lat bar', 'Flat bench'],
    'sit-up': ['Body weight', 'Exercise mat (optional)', 'Foot anchor (optional)'],  # the model's feet stay down without one
    'wheel-rollout': ['Ab wheel', 'Exercise mat (optional)'],  # the model has no mat
    'kneeling-push-up': ['Body weight', 'Mat'],  # the model has a mat, like wide-hand-push-up
}

# The still picture is drawn from three quarters unless equipment hides the body there or another angle reads better.
STILL_VIEW = {
    'barbell-front-chest-squat': 'front',  # the bottom with nothing in front of the body, as barbell-full-squat
    'barbell-low-bar-squat': 'front',  # as barbell-full-squat
    'barbell-rack-pull': 'front',  # the body framed inside the rack with nothing in front of it
    'cable-cross-over-revers-fly': 'front',  # both arms open
    'cable-lateral-raise': 'front',  # the raising arm is behind the body from three quarters
    'cable-preacher-curl': 'side',  # the pad hides the arms from three quarters
    'cable-standing-wood-chopper': 'front',  # the diagonal chop reads across the body
    'donkey-calf-raise': 'side',  # the bench hides the feet from three quarters
    'dumbbell-decline-fly': 'side',  # the arc reads from the side
    'fire-hydrant': 'back',  # the knee lifting out to the side
    'hip-clam-shell': 'front',  # from above the hips (front pitch 40 in render-thumbs.py VIEWS), the knee opening reads
    'lever-seated-hip-adduction': 'front',  # knees open, pads inside the knees
    'lever-seated-reverse-fly': 'back',  # arms open and shoulder blades squeezed; the stack hides the front
    'side-to-side-leg-swings': 'front',  # the leg swinging across the body
    'single-leg-calf-raise-off-step': 'side',  # heel above and below the step edge
    'sled-calf-press-on-leg-press': 'side',  # the ankle action reads plainer
    'smith-bench-press': 'front',  # no upright or plate in front of the body
    'smith-incline-wide-grip-bench-press': 'front',  # as smith-bench-press
    'smith-squat': 'front',  # the bottom with no plate in the way
    'smith-standing-military-press': 'front',  # both elbows visible, no plate in the way
}

# The still moment, where the peak of the main muscles is not the clearest picture.
STILL_AT = {
    'barbell-front-chest-squat': 3.0,  # the bottom
    'barbell-lateral-lunge': 2.8,  # the deepest point
    'barbell-low-bar-squat': 3.0,  # the bottom
    'bodyweight-rear-lunge': 2.8,  # the bottom
    'bodyweight-single-leg-squat': 2.95,  # the bottom
    'bodyweight-squat': 3.0,  # the bottom
    'chest-dip': 2.8,  # the bottom
    'decline-crunch': 1.65,  # the top of the curl
    'diamond-push-up': 2.75,  # the bottom
    'donkey-calf-raise': 2.2,  # heels at the top
    'dumbbell-farmers-carry': 1.9,  # mid stride (0.0 was standing still)
    'dumbbell-goblet-walking-lunge': 2.0,  # the bottom of a step
    'dumbbell-renegade-row': 4.75,  # a dumbbell at the top of the row
    'dumbbell-seated-zottman-curl': 3.0,  # palms down on the way down, the Zottman turn
    'dumbbell-sumo-squat': 3.0,  # the bottom
    'ez-bar-standing-front-raise': 1.5,  # bar at shoulder height
    'fire-hydrant': 2.3,  # the middle of the pause
    'forward-hops': 2.25,  # in flight going forward
    'handstand-push-up': 3.55,  # head near the floor
    'hip-clam-shell': 2.3,  # knee open
    'hollow-body-hover': 5.0,  # the hold
    'inchworm': 3.4,  # the standing fold walking out
    'jab-crosses': 1.58,  # the cross fully out, trunk turned
    'kneeling-back-rotation-stretch': 4.6,  # the arm turned up to the ceiling
    'lever-seated-crunch-chest-pad': 1.9,  # the bottom of the crunch
    'lever-seated-hip-adduction': 0.6,  # knees open
    'lever-seated-reverse-fly': 1.8,  # arms fully open
    'lying-arms-slide': 2.4,  # arms overhead
    'pike-push-up': 2.85,  # the bottom
    'plank-jack': 3.85,  # feet wide
    'plyo-push-up': 2.05,  # the flight
    'power-sled-push': 2.0,  # mid drive (0.0 was the start)
    'side-to-side-leg-swings': 4.7,  # the leg out to the side
    'single-leg-dumbbell-romanian-deadlift': 3.25,  # the bottom
    'smith-squat': 3.0,  # the bottom
    'smith-standing-military-press': 2.9,  # bar at the top of the chest
    'split-squat': 2.75,  # the bottom
    'triceps-dip': 2.75,  # the bottom
    'walking-lunge': 2.4,  # the bottom
    'weighted-crunch-bent-knee': 2.0,  # the top of the crunch
}

# Muscle changes over the library meta, each from a cited source in the GYM-242 reviews: (main, helpers).
MUSCLES_OVERRIDE = {
    # The arms only push a light handle out; the obliques, abs and erector spinae do the work and the glutes hold the
    # pelvis (Pallof press EMG pilot, Int J Exerc Sci conference abstracts 8(9):12, https://digitalcommons.wku.edu/ijesab/vol8/iss9/12).
    'cable-half-kneeling-pallof-press': (['Obliques', 'Abs'], ['Glutes', 'Lower back']),
    # ACE lists abs, back, chest and shoulders for the supine spinal twist
    # (https://www.acefitness.org/resources/everyone/exercise-library/229/supine-spinal-twist-with-rib-grab-and-progressions);
    # the hip flexors are not lengthened with the hips bent to 90 degrees.
    'lying-crossed-legs-twist': (['Obliques'], ['Lower back', 'Glutes', 'Chest', 'Abs']),
    # ACE inchworm (abs, arms, back, chest, shoulders); the standing fold is the main hamstring stretch.
    'inchworm': (['Abs', 'Front shoulders', 'Hamstrings'], ['Serratus', 'Chest', 'Triceps']),
    # ACE T-spine rotation: the lumbar spine stays still, the work is in the obliques and thoracic spine and the reaching
    # side's chest lengthens.
    'kneeling-back-rotation-stretch': (['Obliques', 'Upper back'], ['Rear shoulders', 'Rotator cuff', 'Chest', 'Lower back']),
    # Decline press: chest, front delt and triceps activity similar to the flat press (Saeterbakken et al. 2017, J Hum
    # Kinet 57:61, https://pmc.ncbi.nlm.nih.gov/articles/PMC5504579), as lever-chest-press in the top 50.
    'lever-decline-chest-press': (['Chest', 'Front shoulders', 'Triceps'], ['Serratus']),
    # Incline and wide grip: front delt up, triceps down (Rodriguez-Ridao et al. 2020, IJERPH 17:7339,
    # https://pmc.ncbi.nlm.nih.gov/articles/PMC7579505/; Saeterbakken et al. 2021, IJERPH 18:6444).
    'smith-incline-wide-grip-bench-press': (['Chest', 'Front shoulders'], ['Triceps', 'Serratus']),
    # The back pad holds the trunk, so the lower back does not work (Powerlifting Technique pendulum squat guide,
    # https://powerliftingtechnique.com/pendulum-squat/).
    'lever-pendulum-squat-plate-loaded': (['Quads', 'Glutes'], ['Inner thighs', 'Hamstrings', 'Calves']),
    # Gluteus maximus activity "relatively low during all variations" (Sarabon et al. 2019, PLOS ONE,
    # https://pmc.ncbi.nlm.nih.gov/articles/PMC6808554).
    'nordic-hamstring-curl': (['Hamstrings'], ['Calves']),
    # NASM plank: primary rectus and transverse abdominis; secondary erector spinae, obliques, serratus, shoulders.
    'plank-on-hands': (['Abs'], ['Obliques', 'Serratus', 'Front shoulders', 'Chest', 'Lower back']),
    # StrengthLog dragon flag: secondary obliques and lats (https://www.strengthlog.com/dragon-flag/).
    'leg-raise-dragon-flag': (['Abs', 'Hip flexors'], ['Obliques', 'Lats', 'Glutes', 'Quads']),
    # Bilateral carry: external oblique 11 to 14 percent MVIC, more than rectus abdominis (Ellestad et al. 2024, Int J
    # Exerc Sci 17(1):480, https://pmc.ncbi.nlm.nih.gov/articles/PMC11042841).
    'dumbbell-farmers-carry': (['Forearms', 'Upper traps', 'Abs'], ['Obliques', 'Side glutes', 'Glutes', 'Quads', 'Calves', 'Lower back']),
    # The wide stance lengthens the inner thighs and the hinge loads the hamstrings (the library meta lists both).
    'wide-stance-thoracic-rotation': (['Obliques'], ['Lower back', 'Upper back', 'Inner thighs', 'Hamstrings']),
    # The raised leg's hip flexors lengthen (Medibank three legged dog).
    'three-leg-dog-pose': (['Hamstrings', 'Calves', 'Glutes'], ['Front shoulders', 'Triceps', 'Quads', 'Hip flexors']),
    # NASM burpee: core is a secondary mover (the plank hold).
    'squat-thrust': (['Quads', 'Glutes', 'Hip flexors'], ['Abs', 'Hamstrings', 'Calves', 'Chest', 'Triceps', 'Front shoulders']),
    # NASM straight arm plank: shoulder stabilizers secondary; the calves push the hops.
    'plank-jack': (['Abs', 'Obliques'], ['Side glutes', 'Inner thighs', 'Front shoulders', 'Calves']),
    # More anterior trunk activity than the back squat (Aspe and Swinton 2014, J Strength Cond Res,
    # https://eprints.glos.ac.uk/3067/); the shoulders and upper traps hold the bar overhead.
    'barbell-overhead-squat': (['Quads', 'Glutes'], ['Inner thighs', 'Hamstrings', 'Lower back', 'Abs', 'Side shoulders', 'Upper traps', 'Calves']),
}


def main():
    first = {r['slug'] for r in json.load(open(os.path.join(ROOT, 'src/data/top50.json')))}
    index = {row[0]: row[1] for row in json.load(open(os.path.join(ROOT, 'src/data/exercise-index.json')))}
    sorted_ = json.load(open(os.path.join(ROOT, 'src/data/exercise-groups.json')))
    rows, problems = [], []
    for group, slugs in NEXT200.items():
        for rank, slug in enumerate(slugs, 1):
            path = os.path.join(REPO, 'build/meta', f'{slug}.json')
            if not os.path.exists(path) or slug not in sorted_ or slug not in index:
                problems.append(f'{slug} is not in the library'); continue
            if slug in first:
                problems.append(f'{slug} is already in the top 50'); continue
            meta = json.load(open(path))
            ex = meta['exercise']
            g, e = sorted_[slug]
            if group not in ('Cardio', 'Stretching') and GROUPS[g] != group and GROUP_DIFFERS.get(slug) != GROUPS[g]:
                problems.append(f'{slug} is listed under {GROUPS[g]} in the library, not {group}'); continue
            main_ = plain(ex['muscles'].get('target', []))
            helpers = [m for m in plain(ex['muscles'].get('synergist', [])) if m not in main_]
            peaks = []
            for muscle in ex['muscles'].get('target', []):
                curve = meta.get('activation', {}).get(muscle)
                if curve:
                    peaks.append(max(curve, key=lambda point: point[1])[0])
            peaks.sort()
            still = round(float(peaks[len(peaks) // 2]), 2) if peaks else round(float(meta['timeline']['duration']) / 2, 2)
            still = STILL_AT.get(slug, still)
            if slug in MUSCLES_OVERRIDE:
                main_, helpers = MUSCLES_OVERRIDE[slug]
            rows.append({
                'slug': slug, 'name': NAMES.get(slug, index[slug]), 'group': group, 'rankInGroup': rank,
                'main': main_, 'helpers': helpers, 'equipmentType': EQUIPMENT[e], 'equipment': EQUIPMENT_OVERRIDE.get(slug, ex['equipment']),
                'seconds': float(meta['timeline']['duration']), 'stillAt': still,
                'stillView': STILL_VIEW.get(slug, 'threeQuarter'),
            })
    for table in (GROUP_DIFFERS, NAMES, EQUIPMENT_OVERRIDE, STILL_VIEW, STILL_AT, MUSCLES_OVERRIDE):
        problems += [f'{slug} has a change but is not in the list' for slug in table if slug not in {r['slug'] for r in rows}]
    for r in rows:
        if not 0 <= r['stillAt'] <= r['seconds']:
            problems.append(f"{r['slug']} still moment {r['stillAt']} is outside its {r['seconds']} s clip")
        if set(r['main']) & set(r['helpers']):
            problems.append(f"{r['slug']} lists a muscle as main and helper")
        if not set(r['main'] + r['helpers']) <= set(MUSCLES.values()):
            problems.append(f"{r['slug']} has a muscle name the app does not know")
    if len({r['slug'] for r in rows}) != len(rows):
        problems.append('a slug is listed twice')
    if problems or len(rows) != 200:
        sys.exit('\n'.join(problems + [f'expected 200 different exercises, got {len(rows)}']))
    with open(os.path.join(ROOT, 'src/data/top250-next.json'), 'w') as f:
        json.dump(rows, f, indent=1)
        f.write('\n')
    # The still pictures are small (under 20 KB each) and ship with the app, like the top 50's; the models do not
    # (GYM-241 serves them from storage), so this file lists pictures only.
    lines = ['/** Made by scripts/make-top250.py from src/data/top250-next.json (GYM-240, GYM-242). Do not edit by hand. */', '',
             '/** The still picture of each of the next 200 exercises, rendered by scripts/render-thumbs.py --list top250. */',
             'export const pictures: Record<string, number> = {']
    lines += [f"  '{r['slug']}': require('@/assets/exercises/{r['slug']}.webp')," for r in rows]
    lines += ['};', '']
    with open(os.path.join(ROOT, 'src/exercises/top250-assets.ts'), 'w') as f:
        f.write('\n'.join(lines))
    print('wrote 200 exercises', {g: len(s) for g, s in NEXT200.items()})


main()
