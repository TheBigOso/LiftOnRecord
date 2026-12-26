"""Makes src/data/top50.json, the 50 most common gym exercises in the library (GYM-235).

The list below is in rank order inside each muscle group (most common first). Everything else comes from the library:
the name and muscle group from src/data/exercise-index.json and exercise-groups.json (the same files the exercise list
reads, so an exercise is always listed under the same group), and the muscles, equipment, camera angles and clip
length from build/meta/<slug>.json. The reasons for each pick are in docs/plans/top50.md.

Run from liftonrecord/:  python3 scripts/make-top50.py
It also copies each model from ../exports/<slug>.glb to assets/models/<slug>.glb (test builds bundle
only these 50; server builds download every model from Supabase Storage, GYM-241).
"""
import json, os, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = os.path.dirname(ROOT)

TOP50 = {
    'Chest': ['barbell-bench-press', 'incline-dumbbell-press', 'dumbbell-bench-press', 'push-up', 'dumbbell-fly', 'cable-standing-crossover', 'lever-chest-press'],
    'Back': ['pull-up', 'cable-bar-lateral-pulldown', 'cable-low-seated-row', 'barbell-bent-over-wide-grip-row', 'one-arm-dumbbell-row', 'chin-up', 'lever-t-bar-row-plate-loaded', 'hyperextension'],
    'Shoulders': ['barbell-standing-shoulders-press', 'seated-dumbbell-shoulder-press', 'dumbbell-lateral-raise', 'cable-standing-face-pull', 'dumbbell-rear-delt-fly', 'dumbbell-front-raise'],
    'Arms': ['dumbbell-biceps-curl', 'dumbbell-hammer-curl', 'cable-pushdown', 'ez-barbell-curl', 'barbell-lying-triceps-extension-skull-crusher', 'seated-dumbbell-overhead-triceps-extension', 'barbell-preacher-curl', 'bench-dip'],
    'Legs': ['barbell-full-squat', 'sled-45-degrees-leg-press', 'dumbbell-romanian-deadlift', 'dumbbell-lunge', 'lever-leg-extension', 'lever-seated-leg-curl', 'dumbbell-goblet-squat', 'dumbbell-bulgarian-split-squat', 'standing-calf-raise'],
    'Glutes': ['barbell-deadlift', 'barbell-hip-thrust-inside-rack', 'glute-bridge', 'step-up', 'cable-kneeling-glute-kickback', 'lever-seated-hip-abduction'],
    'Core': ['front-plank', 'crunch', 'hanging-knee-raise', 'russian-twist', 'side-plank', 'lying-leg-raise'],
}

GROUPS = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core', 'Cardio', 'Stretching']
EQUIPMENT = ['Barbell', 'Dumbbell', 'Cable', 'Machine', 'Bodyweight', 'Other']

# Rig muscle ids in plain words (scientific names stay in the player's highlights only).
MUSCLES = {
    'pec': 'Chest', 'ant_deltoid': 'Front shoulders', 'lat_deltoid': 'Side shoulders', 'post_deltoid': 'Rear shoulders',
    'triceps': 'Triceps', 'biceps': 'Biceps', 'forearm_flexors': 'Forearms', 'forearm_extensors': 'Forearms',
    'lats': 'Lats', 'rhomboids_midtrap': 'Upper back', 'upper_traps': 'Upper traps', 'infraspinatus': 'Rotator cuff',
    'serratus': 'Serratus', 'spinal_extensors': 'Lower back', 'core': 'Abs', 'obliques': 'Obliques',
    'glute_max': 'Glutes', 'glute_med': 'Side glutes', 'quads': 'Quads', 'hamstrings': 'Hamstrings',
    'adductors': 'Inner thighs', 'hip_flexors': 'Hip flexors', 'calves': 'Calves',
}


# The still picture is drawn from three quarters (between Front and Side) unless a machine or cable tower would hide the
# body, or (GYM-239 reviews in /home/claude/wt/top50-reviews) another angle reads more clearly in a small row.
STILL_VIEW = {
    'cable-kneeling-glute-kickback': 'side',
    'sled-45-degrees-leg-press': 'side',
    'cable-low-seated-row': 'side',
    'cable-pushdown': 'side',
    'ez-barbell-curl': 'front',  # from three quarters a plate covers the torso and near forearm
    'one-arm-dumbbell-row': 'side',  # from three quarters the rowing arm is behind the torso and bench
    'barbell-full-squat': 'front',  # the bottom of the squat with nothing in front of the body
}

# The still moment, where the peak of the main muscles is not the clearest picture (GYM-239 reviews).
STILL_AT = {
    'bench-dip': 2.75,  # the bottom of the dip; the peak caught the arms almost straight
    'barbell-full-squat': 3.0,  # the bottom of the squat
    'dumbbell-lunge': 2.8,  # the deepest point
    'dumbbell-goblet-squat': 3.0,  # the bottom
    'russian-twist': 1.45,  # a full turn to one side, now that the model's twist is pure rotation (GYM-239 fx-move)
}

# Muscle changes over the library meta, each from a cited source in the GYM-239 reviews: (main, helpers).
MUSCLES_OVERRIDE = {
    # Same movement as the bench press, which lists them as main; anterior deltoid and triceps activity match the
    # bench press (Muyor et al. 2023, J Hum Kinet 87:23-34).
    'lever-chest-press': (['Chest', 'Front shoulders', 'Triceps'], ['Serratus']),
    # The 45 degree Roman chair gave the highest biceps femoris activity of the three hinges tested
    # (J Sports Sci Med 2021, https://pmc.ncbi.nlm.nih.gov/articles/PMC8057707).
    'hyperextension': (['Lower back', 'Glutes', 'Hamstrings'], ['Inner thighs']),
    # NASM lists quadriceps and glutes as the primary movers (https://www.nasm.org/resource-center/exercise-library/leg-press).
    'sled-45-degrees-leg-press': (['Quads', 'Glutes'], ['Inner thighs', 'Hamstrings']),
    # Gluteus medius about 58 percent MVIC in the bridge (Lehecka et al. 2017, IJSPT 12(4)).
    'glute-bridge': (['Glutes'], ['Hamstrings', 'Side glutes', 'Inner thighs']),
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


def main():
    index = {row[0]: row[1] for row in json.load(open(os.path.join(ROOT, 'src/data/exercise-index.json')))}
    sorted_ = json.load(open(os.path.join(ROOT, 'src/data/exercise-groups.json')))
    rows = []
    for group, slugs in TOP50.items():
        for rank, slug in enumerate(slugs, 1):
            meta = json.load(open(os.path.join(REPO, 'build/meta', f'{slug}.json')))
            ex = meta['exercise']
            g, e = sorted_[slug]
            if GROUPS[g] != group:
                sys.exit(f'{slug} is listed under {GROUPS[g]} in the library, not {group}')
            main_ = plain(ex['muscles'].get('target', []))
            helpers = [m for m in plain(ex['muscles'].get('synergist', [])) if m not in main_]
            # The still picture shows the moment the main muscles work hardest (the peak of their activation curves).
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
                'slug': slug,
                'name': index[slug],
                'group': group,
                'rankInGroup': rank,
                'main': main_,
                'helpers': helpers,
                'equipmentType': EQUIPMENT[e],
                'equipment': ex['equipment'],
                'seconds': float(meta['timeline']['duration']),
                'stillAt': still,
                'stillView': STILL_VIEW.get(slug, 'threeQuarter'),
            })
    if len(rows) != 50 or len({r['slug'] for r in rows}) != 50:
        sys.exit(f'expected 50 different exercises, got {len(rows)}')
    with open(os.path.join(ROOT, 'src/data/top50.json'), 'w') as f:
        json.dump(rows, f, indent=1)
        f.write('\n')
    os.makedirs(os.path.join(ROOT, 'assets/models'), exist_ok=True)
    for r in rows:
        src = os.path.join(REPO, 'exports', f"{r['slug']}.glb")
        dst = os.path.join(ROOT, 'assets/models', f"{r['slug']}.glb")
        if os.path.exists(src) and (not os.path.exists(dst) or os.path.getsize(dst) != os.path.getsize(src)):
            shutil.copyfile(src, dst)
    # The static requires Metro needs, one per exercise.
    lines = ['/** Made by scripts/make-top50.py from src/data/top50.json (GYM-235). Do not edit by hand. */', '',
             '/** The still picture of each top 50 exercise (GYM-237), rendered by scripts/render-thumbs.mjs. */',
             'export const pictures: Record<string, number> = {']
    lines += [f"  '{r['slug']}': require('@/assets/exercises/{r['slug']}.webp')," for r in rows]
    lines += ['};', '']
    with open(os.path.join(ROOT, 'src/exercises/assets.ts'), 'w') as f:
        f.write('\n'.join(lines))
    # The bundled models live in their own file (GYM-241): src/exercises/model-source.ts requires it only in builds
    # that bundle the models (test builds and builds with no server), so a server build carries none of them.
    lines = ['/** Made by scripts/make-top50.py from src/data/top50.json (GYM-235, GYM-241). Do not edit by hand. */', '',
             '/* eslint-disable @typescript-eslint/no-require-imports */', '',
             '/**',
             ' * The bundled 3D model of each top 50 exercise (GYM-238). Only test builds and builds with no server load this',
             ' * file (src/exercises/model-source.ts); server builds download the models from Supabase Storage instead.',
             ' */',
             'export const models: Record<string, number> = {']
    lines += [f"  '{r['slug']}': require('@/assets/models/{r['slug']}.glb')," for r in rows]
    lines += ['};', '']
    with open(os.path.join(ROOT, 'src/exercises/model-assets.ts'), 'w') as f:
        f.write('\n'.join(lines))
    print(f'wrote {len(rows)} exercises')


main()
