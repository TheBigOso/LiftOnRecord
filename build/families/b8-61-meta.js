// Meta specs for package b8-61. Run `node build/families/b8-61-meta.js [id ...]` to write build/meta/<id>.json through
// the g3-meta generator (reference block, activation curves, camera and checks come out the same way every time;
// sources are copied by id from meta files already in the repo). The authors read the meta files it writes.
const G = require('./g3-meta');

const GV = (n, slug, title, gif = false, fem = false) => [String(n), '', title, false];
const BASE = ['Stop if you feel sharp, pinching or radiating pain.'];
const TEMPO = (a) => ['Tempo', 'About ' + a + ' (clinical opinion)', []];

const SPECS = [];
const add = (s) => SPECS.push(s);

/* ---------------- GHD ---------------- */
add({
  id: 'glute-ham-sit-up', name: 'Glute Ham Sit-up', aliases: ['GHD sit-up', 'Glute-ham developer sit-up', 'GHD sit up'],
  ref: GV(16379, 'glute-ham-sit-up', 'Glute Ham Sit-up', false, true), bodyPart: 'Waist (abdominals and hip flexors)', secondary: ['Hips (hip flexors)', 'Thighs (quadriceps)'],
  equipment: ['Glute-ham developer (GHD)'], difficulty: 'Advanced', mechanics: 'Compound (hip flexion and trunk flexion through a long range)',
  muscles: { target: ['core', 'hip_flexors*'], synergist: ['obliques*', 'quads*'], stabilizer: ['spinal_extensors*'], lengthened: ['core', 'hip_flexors*'] },
  notes: { core: 'The abdominals hold the trunk and bring it up from below horizontal, a long lever under a big stretch (Escamilla 2006).', hip_flexors: 'Iliopsoas does most of the lifting from horizontal to upright (Andersson 1997).', obliques: 'Help flex the trunk and keep it square.', quads: 'Rectus femoris works with the hip flexors; the knees push straight against the rollers.', spinal_extensors: 'Control the lowering past horizontal.' },
  breathing: ['Breathe in as you lower back, breathe out as you sit up.', 'About 1.6 s down, 1.4 s up'],
  rx: ['3', '8-15', '2-0-1-1', '1-2 times a week', 'Lower further back, then hold a plate on the chest'],
  phases: [['setup', 'Sit up tall', 0, 0.6, 'natural', 0.3, 'Sit on the round pad facing the foot plate, ankles hooked under the rollers, knees slightly bent, arms crossed on the chest.'],
    ['lower', 'Lower back', 0.6, 2.4, 'inhale', 0.8, 'Lean back with the trunk long until it is a little below horizontal.'],
    ['bottom', 'Bottom', 2.4, 2.7, 'hold', 0.9, 'Brief pause at the bottom, ribs down.'],
    ['raise', 'Sit up', 2.7, 4.2, 'exhale', 1, 'Drive the shins into the rollers and sit all the way up past upright.'],
    ['top', 'Top', 4.2, 4.8, 'natural', 0.3, 'Sit tall over the hips, then go again.']],
  mistakes: [['Arching hard at the bottom', 'Keep the ribs down and stop a little below horizontal.'], ['Legs locked straight', 'Keep the knees soft and press the shins up into the rollers.'], ['Too many reps too soon', 'Start with few reps: the GHD sit-up loads the hip flexors and abdominals hard.']],
  kin: [['Hip flexion', 'From slight hip extension at the bottom to past 90 degrees sitting up (clinical opinion)'], ['Trunk', 'Lowers to about horizontal or a little below (clinical opinion)'], ['Knees', 'Slightly bent, shins against the rollers (clinical opinion)'], ['Seat', 'Buttocks on the pad, hips just behind it (clinical opinion)'], ['Arms', 'Crossed on the chest (clinical opinion)'], TEMPO('1.5 s down, 1.5 s up')],
  sources: ['escamilla2006', 'andersson1997'], camera: 'side', measure: 'hipFlexion', planted: ['leg_r', 'leg_l'],
  safety: { cautions: BASE.concat(['Low-back pain: do not go below horizontal.', 'Unaccustomed lifters: few reps at first; very sore abdominals are common after the first session.']), modify: ['Stop at horizontal.'], regressions: ['Decline sit-up.', 'Floor sit-up.'], progressions: ['Plate held on the chest.', 'Arms overhead.'] },
});
add({
  id: 'glute-ham-single-leg-hyperextension', name: 'Glute Ham Single Leg Hyperextension', aliases: ['GHD single-leg back extension', 'Single-leg GHD hip extension', 'One-leg glute-ham back extension'],
  ref: GV(10951, 'glute-ham-single-leg-hyperextension', 'Glute Ham Single Leg Hyperextension', true), bodyPart: 'Hips (glutes and hamstrings)', secondary: ['Back (spinal erectors)'],
  equipment: ['Glute-ham developer (GHD)'], difficulty: 'Advanced', mechanics: 'Compound (hip extension, one leg)', laterality: 'Unilateral (right leg; the player mirrors)', side: 'right',
  muscles: { target: ['glute_max_r', 'hamstrings_r'], synergist: ['spinal_extensors*', 'adductors_r'], stabilizer: ['glute_med_r', 'core', 'obliques*', 'glute_max_l'], lengthened: ['hamstrings_r'] },
  notes: { glute_max_r: 'The glute of the hooked leg extends the hip to lift the trunk back to the line.', hamstrings_r: 'The hamstrings of the hooked leg extend the hip and hold the knee straight against the plate.', spinal_extensors: 'Hold the back neutral through the hinge (Mayer 2002 style back extension work; clinical opinion).', adductors_r: 'Adductor magnus helps extend the hip.', glute_med_r: 'Keeps the pelvis level with one foot hooked.', glute_max_l: 'Holds the free leg in line.' },
  breathing: ['Breathe in as you hinge down, breathe out as you rise.', 'About 2 s down, 1.6 s up'],
  rx: ['2-3 per leg', '6-12', '2-1-1.5-0', '1-2 times a week', 'Pause at the top, then hold a plate'],
  phases: [['setup', 'Body straight', 0, 0.6, 'natural', 0.35, 'On the GHD face down, right foot hooked on the plate, left leg held just behind it, upper thighs on the round pad, arms crossed.'],
    ['lower', 'Hinge down', 0.6, 2.6, 'inhale', 0.5, 'Hinge down at the hips with a long, neutral back.'],
    ['bottom', 'Bottom', 2.6, 2.9, 'hold', 0.55, 'Pause briefly at the bottom.'],
    ['raise', 'Raise', 2.9, 4.6, 'exhale', 1, 'Drive the right hip into the pad and raise the trunk back to the line.'],
    ['top', 'Top', 4.6, 5.3, 'natural', 0.35, 'Stop with the body straight; do not arch past it.']],
  mistakes: [['Arching past the line at the top', 'Stop when the body is straight.'], ['Pelvis twisting toward the free leg', 'Keep both hips square to the pad.'], ['Rounding hard at the bottom', 'Hinge from the hips with a long back.']],
  kin: [['Hip flexion', 'From the straight line to about 70-80 degrees of hip flexion (clinical opinion)'], ['Trunk', 'From horizontal down toward vertical (clinical opinion)'], ['Hip pad', 'Upper thighs on the pad, hips free to hinge (clinical opinion)'], ['Free leg', 'Held straight a little behind the working leg (clinical opinion)'], ['Arms', 'Crossed on the chest (clinical opinion)'], TEMPO('2 s down, 1.5 s up')],
  sources: ['mcgill1998'], camera: 'side', measure: 'hipFlexion', planted: ['leg_r'],
  safety: { cautions: BASE.concat(['Low-back pain: shorten the range and keep the back neutral.']), modify: ['Smaller range.'], regressions: ['GHD back extension on both legs.', '45-degree one-leg hyperextension.'], progressions: ['Pause at the top.', 'Plate held on the chest.'] },
});

/* ---------------- neck ---------------- */
add({
  id: 'lying-neck-extension', name: 'Lying Neck Extension', aliases: ['Prone neck extension', 'Prone head lift on a bench', 'Lying prone neck raise'],
  ref: GV(22214, 'lying-neck-extension', 'Lying Neck Extension'), bodyPart: 'Neck (extensors)', secondary: ['Back (upper trapezius)'],
  equipment: ['Flat bench'], difficulty: 'Beginner', mechanics: 'Isolation (cervical extension)',
  muscles: { target: ['upper_traps*'], synergist: ['spinal_extensors*'], stabilizer: ['rhomboids_midtrap*'] },
  notes: { upper_traps: 'The rig has no separate neck extensor group: splenius, semispinalis, the suboccipitals and the upper trapezius lift the head; the glow on the upper neck region is approximate (clinical opinion).', rhomboids_midtrap: 'Hold the shoulder blades still.', spinal_extensors: 'The upper erectors steady the base of the neck and keep the upper back from arching.' },
  breathing: ['Breathe out as the head lifts, breathe in as it lowers.', 'About 1.5 s up, 0.5 s hold, 2 s down'],
  rx: ['2-3', '10-15', '1.5-0.5-2-0', '2-3 times a week', 'More reps and a longer hold, then a light plate on the back of the head'],
  phases: [['setup', 'Head lowered', 0, 0.7, 'natural', 0.2, 'Lie face down on a flat bench with the head and neck past its end, hands holding the sides of the pad; let the head hang, chin toward the chest.'],
    ['raise', 'Lift the head', 0.7, 2.2, 'exhale', 0.9, 'Slowly lift the head, nodding it back until the eyes look ahead.'],
    ['top', 'Hold', 2.2, 2.7, 'hold', 1, 'Pause with the head a little above level; shoulders down.'],
    ['lower', 'Lower', 2.7, 4.7, 'inhale', 0.5, 'Lower the head slowly back to the start.']],
  mistakes: [['Jerking the head up', 'Move slowly through the whole range.'], ['Shrugging the shoulders', 'Keep the shoulders down and the chest on the pad.'], ['Cranking far back', 'Stop a little above level.']],
  kin: [['Neck extension', 'From a lowered head to a little past level (clinical opinion)'], ['Head support', 'Head free past the end of the bench, chest supported (clinical opinion)'], TEMPO('1.5 s up, 0.5 s hold, 2 s down')],
  sources: [], camera: 'side', measure: 'trunkFlexion',
  safety: { cautions: BASE.concat(['Neck pain, dizziness or tingling in the arms: stop and get checked.', 'Keep the range small and slow; never jerk the head.']), modify: ['Smaller range.'], regressions: ['Chin tuck lying face down on the floor.'], progressions: ['Longer hold at the top.', 'Light plate on the back of the head.'] },
});

/* ---------------- floor: prone ---------------- */
add({
  id: 'reverse-flutter-kick-on-floor-hand-under-head', name: 'Reverse Flutter Kick on Floor (hand under head)', aliases: ['Prone flutter kick, hands under the head', 'Lying prone flutter kicks', 'Reverse flutter kicks'],
  ref: GV(10965, 'reverse-flutter-kick-on-floor-hand-under-head', 'Reverse Flutter Kick on Floor (hand under head)', true), bodyPart: 'Hips (glutes)', secondary: ['Thighs (hamstrings)', 'Back (lower back)'],
  equipment: ['Body weight', 'Exercise mat (optional)'], difficulty: 'Beginner', mechanics: 'Isolation (alternating hip extension)',
  muscles: { target: ['glute_max*'], synergist: ['hamstrings*', 'spinal_extensors*'], stabilizer: ['core', 'obliques*', 'glute_med*'] },
  notes: { glute_max: 'The glutes lift the straight legs and beat them up and down past the lying line.', hamstrings: 'Help extend the hips with the knees straight.', spinal_extensors: 'The low-back extensors hold the legs up with the pelvis on the mat.', core: 'The abdominals keep the pelvis pressed to the mat.', glute_med: 'Keeps the legs tracking straight.' },
  breathing: ['Breathe steadily through the kicks.', 'Small fast beats, about 2 per second each leg'],
  rx: ['2-3', '20-40 beats', '4-10 s of kicks', '2-4 times a week', 'Longer sets, then ankle weights'],
  phases: [['setup', 'Lie face down', 0, 0.8, 'natural', 0.1, 'Lie face down, hands under the forehead with the elbows out, legs long.'],
    ['lift', 'Lift the legs', 0.8, 1.4, 'exhale', 0.6, 'Squeeze the glutes and lift both straight legs a few centimetres off the mat.'],
    ['kick', 'Flutter kick', 1.4, 5.4, 'natural', 1, 'Kick the legs up and down in small fast alternating beats, knees straight, toes pointed.'],
    ['lower', 'Lower', 5.4, 6.0, 'inhale', 0.4, 'Bring the legs together and lower them to the mat.'],
    ['rest', 'Rest', 6.0, 6.6, 'natural', 0.1, 'Relax and repeat.']],
  mistakes: [['Bending the knees', 'Kick from the hips with the legs long.'], ['Arching the low back hard', 'Keep the beats small and the hips on the mat.'], ['Lifting the head', 'Keep the forehead on the hands.']],
  kin: [['Hip extension', 'Small beats a few degrees past the lying line (clinical opinion)'], ['Knee', 'Straight (clinical opinion)'], ['Kick amplitude', 'Feet a hand width or less off the mat (clinical opinion)'], ['Head and hands', 'Forehead on the hands, elbows out (clinical opinion)'], TEMPO('2 kicks per second each leg')],
  sources: ['macadam2019'], camera: 'side', measure: 'hipFlexion', planted: ['arm_r', 'arm_l'], still: ['pelvis'],
  safety: { cautions: BASE.concat(['Low-back pain with extension: keep the beats smaller or skip.']), modify: ['Smaller, slower beats.'], regressions: ['Prone alternating leg lift.'], progressions: ['Longer sets.', 'Ankle weights.'] },
});

/* ---------------- hanging ---------------- */
add({
  id: 'hanging-flutter-kick', name: 'Hanging Flutter Kick', aliases: ['Hanging scissor kicks', 'Hanging alternating leg kicks', 'Bar flutter kicks'],
  ref: GV(16196, 'hanging-flutter-kick', 'Hanging Flutter Kick'), bodyPart: 'Hips (hip flexors)', secondary: ['Waist (lower abdominals)', 'Forearms (grip)'],
  equipment: ['Pull-up bar'], difficulty: 'Intermediate', mechanics: 'Isolation (alternating hip flexion in a hang)',
  muscles: { target: ['hip_flexors*', 'core'], synergist: ['quads*', 'obliques*'], stabilizer: ['lats*', 'forearm_flexors*', 'serratus*'] },
  notes: { hip_flexors: 'Iliopsoas and rectus femoris hold the straight legs up and drive each kick (Andersson 1997).', core: 'The abdominals hold the pelvis so the legs can hang out in front without the low back arching (Escamilla 2006).', quads: 'Hold the knees straight.', obliques: 'Stop the body twisting with each kick.', lats: 'Keep the shoulders set down in the hang.', forearm_flexors: 'Hold the grip on the bar.', serratus: 'Steadies the shoulder blades overhead.' },
  breathing: ['Breathe steadily through the kicks.', 'About 2 kicks per second each leg'],
  rx: ['3', '16-30 beats', 'Steady small kicks', '2-3 times a week', 'Longer sets, then hold the legs higher'],
  phases: [['setup', 'Dead hang', 0, 0.6, 'natural', 0.3, 'Hang from the bar, hands a little wider than the shoulders, legs together.'],
    ['set', 'Set the shoulders', 0.6, 0.9, 'natural', 0.4, 'Pull the shoulder blades down without bending the elbows.'],
    ['lift', 'Lift the legs', 0.9, 1.6, 'exhale', 0.8, 'Lift both straight legs to about 40 degrees in front.'],
    ['kick', 'Flutter kick', 1.6, 5.6, 'natural', 1, 'Kick the legs up and down in small alternating beats, knees straight, without swinging.'],
    ['lower', 'Lower', 5.6, 6.7, 'inhale', 0.5, 'Bring the legs together and lower them under control.'],
    ['reset', 'Hang', 6.7, 7.2, 'natural', 0.3, 'Settle in the hang, then go again.']],
  mistakes: [['Swinging the body', 'Brace the abs and keep the kicks small.'], ['Bending the knees', 'Keep the legs long and the toes pointed.'], ['Shrugging into the ears', 'Keep the shoulder blades set down.']],
  kin: [['Hip flexion', 'Legs held at about 30-50 degrees with small kicks around it (clinical opinion)'], ['Kick amplitude', 'Small alternating beats (clinical opinion)'], ['Knees', 'Nearly straight (clinical opinion)'], ['Body swing', 'Minimal; the body stays under the hands (clinical opinion)'], TEMPO('2 kicks per second each leg')],
  sources: ['andersson1997', 'escamilla2006'], camera: 'threeQuarter', measure: 'hipFlexion', planted: ['arm_r', 'arm_l'],
  safety: { cautions: BASE.concat(['Shoulder pain in the hang: keep the shoulders set or skip.', 'Grip fatigue: step down before the grip fails.']), modify: ['Knees bent (hanging knee flutter).'], regressions: ['Captain\'s chair flutter kicks.', 'Lying flutter kicks.'], progressions: ['Higher leg position.', 'Longer sets.'] },
});

/* ---------------- floor: supine ---------------- */
add({
  id: 'lying-leg-hip-side-raise-on-floor', name: 'Lying Leg Hip Side Raise on Floor', aliases: ['Side-to-side lying hip raise', 'Diagonal leg-hip raise', 'Supine side hip lift'],
  ref: GV(10189, 'lying-leg-hip-side-raise-on-floor', 'Lying Leg Hip Side Raise on Floor', true), bodyPart: 'Waist (lower abdominals and obliques)', secondary: ['Hips (hip flexors)'],
  equipment: ['Body weight', 'Exercise mat (optional)'], difficulty: 'Intermediate', mechanics: 'Compound (hip flexion with a posterior pelvic tilt to each side)', plane: 'Multiplanar', laterality: 'Bilateral, alternating sides',
  muscles: { target: ['core', 'obliques*'], synergist: ['hip_flexors*', 'adductors*'], stabilizer: ['lats*', 'triceps*', 'quads*'] },
  notes: { core: 'The lower rectus abdominis curls the pelvis up off the mat (Escamilla 2006).', obliques: 'The obliques steer the lift toward each side and control the return.', hip_flexors: 'Lift the straight legs to vertical (Andersson 1997).', adductors: 'Hold the legs together as they angle to the side.', lats: 'The arms press into the mat to anchor the upper body.', triceps: 'Press the hands down.', quads: 'Keep the knees straight.' },
  breathing: ['Breathe out as the hips lift, breathe in as they lower.', 'About 1 s up, 1 s down each side'],
  rx: ['2-3', '6-10 per side', '1-0.5-1-0', '2-3 times a week', 'Slower lowering, then a small hold at the top'],
  phases: [['setup', 'Legs hover', 0, 0.6, 'natural', 0.3, 'Lie on your back, arms by your sides palms down, legs straight with the heels just off the mat.'],
    ['raise', 'Legs to vertical', 0.6, 1.95, 'natural', 0.6, 'Raise the straight legs until they point at the ceiling.'],
    ['liftR', 'Hips up to the right', 1.95, 3.8, 'exhale', 1, 'Curl the hips off the mat and drive the feet up and over toward the right, then roll back down to vertical.'],
    ['liftL', 'Hips up to the left', 3.8, 5.65, 'exhale', 1, 'Now curl up and drive the feet toward the left, and roll back down.'],
    ['lower', 'Lower the legs', 5.65, 7.15, 'inhale', 0.5, 'Lower the straight legs slowly to the hover.'],
    ['reset', 'Hover', 7.15, 7.7, 'natural', 0.3, 'Hold the hover, then go again.']],
  mistakes: [['Swinging the legs for momentum', 'Lift the hips with the abdominals, slowly.'], ['Rolling onto the neck', 'Keep the upper back and head on the mat.'], ['Dropping the hips down fast', 'Roll down one vertebra at a time.']],
  kin: [['Legs from the floor', 'From a low hover to about vertical (clinical opinion)'], ['Hip flexion', 'About 90-100 degrees at the top (clinical opinion)'], ['Side lean', 'Legs angled 10-20 degrees to each side (clinical opinion)'], ['Pelvis roll', 'Buttocks lift a few cm off the mat (clinical opinion)'], ['Upper back', 'Stays on the mat (clinical opinion)'], TEMPO('1 s up, 1 s down each side')],
  sources: ['escamilla2006', 'andersson1997'], camera: 'threeQuarter', measure: 'hipFlexion', planted: ['arm_r', 'arm_l'],
  safety: { cautions: BASE.concat(['Low-back pain: keep the legs bent or skip the side lean.']), modify: ['Bent knees.'], regressions: ['Lying leg hip raise on floor.', 'Reverse crunch.'], progressions: ['Slower lowering.', 'Pause at the top of each side.'] },
});

/* ---------------- push-ups ---------------- */
const PUSH_M = { target: ['pec*', 'triceps*', 'ant_deltoid*'], synergist: ['serratus*'], stabilizer: ['core', 'obliques*', 'rhomboids_midtrap*', 'glute_max*'] };
const PUSH_N = { pec: 'Main mover: presses the body away from the floor.', triceps: 'Straighten the elbows.', ant_deltoid: 'Flexes the shoulders in the press.', serratus: 'Holds the shoulder blades on the ribs.', core: 'Keeps the body in one line.', obliques: 'Resist the trunk twisting.', rhomboids_midtrap: 'Control the shoulder blades as the body lowers.', glute_max: 'Keeps the hips from sagging.' };
add({
  id: 'explosive-kneeling-push-up', name: 'Explosive Kneeling Push-Up', aliases: ['Kneeling plyo push-up', 'Plyometric push-up on the knees', 'Kneeling power push-up'],
  ref: GV(16832, 'explosive-kneeling-push-up', 'Explosive Kneeling Push-Up'), bodyPart: 'Chest', secondary: ['Upper Arms', 'Shoulders'],
  equipment: ['Body weight', 'Exercise mat'], difficulty: 'Intermediate', mechanics: 'Compound (plyometric horizontal press)',
  muscles: PUSH_M, notes: Object.assign({}, PUSH_N, { pec: 'Main mover: drives the body up fast enough for the hands to leave the floor (Marcolin 2015 on push-up variants).' }),
  breathing: ['Breathe in as you lower, breathe out sharply on the push.', 'About 1 s down, explosive up'],
  rx: ['3-5', '4-8', 'Controlled down, explosive up', '1-2 times a week', 'More height, then full plyo push-ups from the toes'],
  phases: [['setup', 'Knee plank', 0, 0.7, 'natural', 0.35, 'Knees on the mat behind the hips, hands a little wider than the shoulders, body straight from knees to head.'],
    ['lower', 'Lower', 0.7, 1.6, 'inhale', 0.7, 'Lower the chest toward the floor under control.'],
    ['explode', 'Explode', 1.6, 1.9, 'exhale', 1, 'Push the floor away as hard as you can.'],
    ['flight', 'Hands off', 1.9, 2.2, 'exhale', 0.6, 'The hands leave the floor for a moment; body stays straight.'],
    ['land', 'Land', 2.2, 2.7, 'natural', 0.8, 'Land softly on the same spot and let the elbows give.'],
    ['reset', 'Reset', 2.7, 3.6, 'natural', 0.35, 'Press back to the top and reset before the next rep.']],
  mistakes: [['Hips piking or sagging', 'Keep a straight line from the knees to the head.'], ['Landing on locked elbows', 'Land with soft elbows and absorb.'], ['Slow push', 'Every rep is as fast as you can push.']],
  kin: [['Elbow flexion', 'About 90 degrees or more at the bottom (clinical opinion)'], ['Hand clearance in flight', 'Hands just leave the floor (clinical opinion)'], ['Body line', 'Knees to head straight and rigid (clinical opinion)'], ['Hand width', 'Shoulder width or a little wider (Kim 2016)', ['kim2016']], ['Tempo', 'Controlled down, explosive up (clinical opinion)']],
  sources: ['kim2016', 'marcolin2015'], camera: 'side', measure: 'trunkFlexion', planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'],
  safety: { cautions: BASE.concat(['Wrist or shoulder pain: stop; build up with kneeling push-ups first.']), modify: ['Smaller push (hands barely lift).'], regressions: ['Kneeling push-up.', 'Incline plyo push-up on a bench.'], progressions: ['Plyo push-up.', 'Kneeling clap push-up.'] },
});

add({
  id: 'kneeling-half-triceps-extension', name: 'Kneeling Half Triceps Extension', aliases: ['Kneeling bodyweight triceps extension', 'Kneeling floor skull crusher', 'Kneeling triceps press to forearms'],
  ref: GV(11296, 'kneeling-half-triceps-extension', 'Kneeling Half Triceps Extension', true), bodyPart: 'Upper Arms (triceps)', secondary: ['Chest', 'Shoulders', 'Core'],
  equipment: ['Body weight', 'Exercise mat'], difficulty: 'Beginner', mechanics: 'Isolation (elbow extension under body weight)',
  muscles: { target: ['triceps*'], synergist: ['ant_deltoid*', 'pec*', 'serratus*'], stabilizer: ['core', 'obliques*', 'glute_max*', 'lats*'] },
  notes: { triceps: 'Straighten the elbows against part of the body weight, from the forearms back up to the hands.', ant_deltoid: 'Holds the upper arms as the body moves over the hands.', pec: 'Steadies the shoulders.', serratus: 'Keeps the shoulder blades on the ribs.', core: 'Keeps the body straight from the knees to the head.', obliques: 'Resist twisting.', glute_max: 'Keeps the hips from sagging.', lats: 'Control the upper arms as the elbows bend back.' },
  breathing: ['Breathe in as you lower to the forearms, breathe out as you press up.', 'About 2 s down, 1 s up'],
  rx: ['3', '8-15', '2-0-1-0', '2-3 times a week', 'More reps, then the full version from the toes'],
  phases: [['setup', 'Knee plank', 0, 0.8, 'natural', 0.35, 'Knees on the mat behind the hips, palms flat and close together a little ahead of the shoulders, body straight from knees to head.'],
    ['lower', 'Lower to the forearms', 0.8, 2.6, 'inhale', 0.7, 'Bend the elbows straight back until the forearms reach the floor.'],
    ['bottom', 'Forearms down', 2.6, 2.9, 'inhale', 0.8, 'Forearms on the floor, upper arms about vertical; hips stay in line.'],
    ['press', 'Press up', 2.9, 4.0, 'exhale', 1, 'Press through the palms until the arms are straight again.'],
    ['reset', 'Top', 4.0, 5.0, 'natural', 0.35, 'Arms straight; go again.']],
  mistakes: [['Elbows flaring out', 'Keep the elbows pointing back toward the knees.'], ['Hips piking', 'Keep the knees, hips and shoulders in one line.'], ['Dropping onto the forearms', 'Lower slowly and touch down softly.']],
  kin: [['Hand width', 'Hands close, about 20 cm apart (clinical opinion)'], ['Elbow flexion', 'From straight to about 90-100 degrees with the forearms on the floor (clinical opinion)'], ['Elbow tuck (upper arm from the trunk)', 'Elbows track straight back (clinical opinion)'], ['Body line', 'Knees to head straight throughout (clinical opinion)'], ['Wrist extension', 'Palms flat (clinical opinion)'], TEMPO('2 s down, 1 s up')],
  sources: [], camera: 'side', measure: 'trunkFlexion', planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'],
  safety: { cautions: BASE.concat(['Elbow or wrist pain: shorten the range or raise the hands on a bench.']), modify: ['Hands on a bench (incline).'], regressions: ['Incline bodyweight triceps extension on a bench.'], progressions: ['Bodyweight triceps extension from plank position.'] },
});

add({
  id: 'elbow-lift-reverse-push-up', name: 'Elbow Lift - Reverse Push-Up', aliases: ['Supine elbow press', 'Reverse push-up on the elbows', 'Lying elbow press-up'],
  ref: GV(5138, 'elbow-lift-reverse-push-up', 'Elbow Lift - Reverse Push-Up'), bodyPart: 'Back (mid-back and rear shoulders)', secondary: ['Shoulders (rear deltoids)', 'Back (spinal erectors)'],
  equipment: ['Body weight', 'Exercise mat'], difficulty: 'Beginner', mechanics: 'Compound (shoulder extension and scapular retraction, closed chain)',
  muscles: { target: ['rhomboids_midtrap*', 'post_deltoid*'], synergist: ['lats*', 'spinal_extensors*', 'triceps*'], stabilizer: ['core', 'glute_max*', 'upper_traps*'] },
  notes: { rhomboids_midtrap: 'Squeeze the shoulder blades together as the elbows press down and the chest lifts.', post_deltoid: 'Extends the shoulders, driving the elbows into the mat.', lats: 'Help press the upper arms down.', spinal_extensors: 'The upper-back extensors lift the chest.', triceps: 'Long head assists shoulder extension.', core: 'Keeps the ribs from flaring.', glute_max: 'Keeps the pelvis steady with the feet planted.', upper_traps: 'Steady the neck as the head lifts with the chest.' },
  breathing: ['Breathe in as the chest lifts, breathe out as you lower.', 'About 1.2 s up, 1 s hold, 1.5 s down'],
  rx: ['2-3', '10-15', '1-1-1.5-0', '2-4 times a week', 'Longer holds, then a band across the chest'],
  phases: [['setup', 'Lie back', 0, 0.7, 'natural', 0.2, 'Lie on your back, knees bent and feet flat, upper arms out from the sides with the elbows bent 90 degrees and the forearms pointing up.'],
    ['lift', 'Press the elbows down', 0.7, 1.9, 'inhale', 0.9, 'Drive the elbows into the mat and lift the upper back and chest off it.'],
    ['top', 'Hold', 1.9, 2.9, 'hold', 1, 'Hold with the shoulder blades squeezed and the chest proud; the hips stay down.'],
    ['lower', 'Lower', 2.9, 4.4, 'exhale', 0.5, 'Lower the upper back slowly to the mat.'],
    ['reset', 'Rest', 4.4, 5.0, 'natural', 0.15, 'Relax briefly and repeat.']],
  mistakes: [['Lifting the hips', 'Keep the pelvis on the mat; only the upper back lifts.'], ['Shrugging', 'Keep the shoulders away from the ears.'], ['Cranking the neck back', 'Keep the head in line with the trunk.']],
  kin: [['Upper back lift', 'Upper back a few cm off the mat (clinical opinion)'], ['Elbows', 'Bent about 90 degrees, pressed into the mat (clinical opinion)'], ['Thoracic extension', 'Chest proud, a little upper-back extension (clinical opinion)'], ['Pelvis', 'Stays on the mat (clinical opinion)'], TEMPO('1 s up, 1 s hold, 1.5 s down')],
  sources: [], camera: 'threeQuarter', measure: 'trunkFlexion', planted: ['leg_r', 'leg_l'],
  safety: { cautions: BASE.concat(['Shoulder pain at the front of the shoulder: bring the elbows closer to the sides and lift less.']), modify: ['Smaller lift.'], regressions: ['Supine shoulder blade squeeze without lifting.'], progressions: ['Longer holds.', 'Prone Y-T-W raises.'] },
});

/* ---------------- planks ---------------- */
add({
  id: 'front-plank-with-twist', name: 'Front Plank with Twist', aliases: ['Forearm plank hip twist', 'Plank hip rotations', 'Plank twists'],
  ref: GV(8692, 'front-plank-with-twist', 'Front Plank with Twist'), bodyPart: 'Waist (obliques)', secondary: ['Shoulders', 'Core'],
  equipment: ['Body weight', 'Exercise mat'], difficulty: 'Intermediate', mechanics: 'Compound (anti-extension plank with trunk rotation)', plane: 'Transverse',
  muscles: { target: ['obliques*', 'core'], synergist: ['serratus*', 'glute_med*'], stabilizer: ['ant_deltoid*', 'pec*', 'quads*', 'glute_max*', 'spinal_extensors*'] },
  notes: { obliques: 'The obliques turn the hips side to side and stop them dropping (Escamilla 2016).', core: 'Holds the plank while the trunk twists (Schoenfeld 2014).', serratus: 'Keeps the shoulder blades on the ribs over the forearms.', glute_med: 'Steadies the pelvis as it turns.', ant_deltoid: 'Hold the shoulders over the elbows.', pec: 'Steadies the shoulders.', quads: 'Keep the knees straight.', glute_max: 'Keeps the hips from sagging.', spinal_extensors: 'Keep the back long.' },
  breathing: ['Breathe out as the hips turn, breathe in through the middle.', 'About 1 s each way'],
  rx: ['2-3', '8-12 per side', 'Controlled, 0.5 s hold', '2-3 times a week', 'Slower twists, then a longer hold each side'],
  phases: [['setup', 'Forearm plank', 0, 0.8, 'natural', 0.5, 'Forearm plank: elbows under the shoulders, body straight from head to heels.'],
    ['twistR', 'Twist right', 0.8, 1.8, 'exhale', 0.9, 'Turn the hips toward the right, letting them dip toward the floor; the shoulders stay square.'],
    ['holdR', 'Hold', 1.8, 2.2, 'hold', 1, 'Pause for a moment.'],
    ['back1', 'Back to centre', 2.2, 3.0, 'inhale', 0.6, 'Turn back to the plank.'],
    ['twistL', 'Twist left', 3.0, 4.0, 'exhale', 0.9, 'Now turn the hips toward the left.'],
    ['holdL', 'Hold', 4.0, 4.4, 'hold', 1, 'Pause.'],
    ['back2', 'Back to centre', 4.4, 5.2, 'inhale', 0.6, 'Back to the plank; repeat.']],
  mistakes: [['Hips piking up', 'Keep the body long while the hips turn.'], ['Shoulders rocking with the hips', 'Keep the shoulders square over the elbows.'], ['Rushing', 'Turn slowly and pause each side.']],
  kin: [['Hip rotation', 'About 30-45 degrees each side (clinical opinion)'], ['Chest', 'Stays nearly square over the elbows (clinical opinion)'], ['Support', 'Forearms and balls of the feet (clinical opinion)'], TEMPO('1 s each way with a short pause')],
  sources: ['escamilla2016', 'schoenfeld2014'], camera: 'threeQuarter', measure: 'trunkFlexion', planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'],
  safety: { cautions: BASE.concat(['Low-back pain with twisting: make the turn smaller or hold a plain plank.']), modify: ['Knees down.'], regressions: ['Forearm plank.', 'Kneeling plank with twist.'], progressions: ['Slower twists.', 'Side plank hip dips.'] },
});

add({
  id: 'full-planche-push-up', name: 'Full Planche Push-up', aliases: ['Planche push-up', 'Full planche press', 'Floor planche push-up'],
  ref: GV(13334, 'full-planche-push-up', 'Full Planche Push-up'), bodyPart: 'Waist (core) and shoulders', secondary: ['Shoulders (front deltoids)', 'Upper Arms (triceps)', 'Chest'],
  equipment: ['Body weight', 'Exercise mat (optional)'], difficulty: 'Advanced', mechanics: 'Compound (push-up in a full planche: the body held level on the hands only)',
  muscles: { target: ['core', 'ant_deltoid*', 'triceps*'], synergist: ['pec*', 'serratus*', 'biceps*', 'glute_max*'], stabilizer: ['obliques*', 'forearm_flexors*', 'lats*', 'spinal_extensors*', 'quads*'] },
  notes: { core: 'Holds the straight level body on the long lever (clinical opinion).', ant_deltoid: 'Holds the shoulders far in front of the hands against the whole body weight.', triceps: 'Bend and straighten the elbows (McKenzie 2022).', pec: 'Helps press the body up (McKenzie 2022).', serratus: 'Protracts and holds the shoulder blades.', biceps: 'Steady the straight-arm lean.', glute_max: 'Keeps the hips in the line.', obliques: 'Keep the body from twisting.', forearm_flexors: 'Grip the floor through the fingers.', lats: 'Keep the shoulders down.', spinal_extensors: 'Stop the hips from piking.', quads: 'Keep the knees straight.' },
  breathing: ['Brace; breathe in on the way down, out as you press.', 'About 2 s down, 1.5 s up'],
  rx: ['3-5', '1-5', '2-1-1.5-0', '2 times a week', 'From straddle planche push-ups, then more reps'],
  phases: [['setup', 'Full planche', 0, 0.6, 'natural', 0.8, 'Full planche: hands on the floor by the waist, fingers turned back, body straight and level, feet off the floor.'],
    ['lower', 'Lower', 0.6, 2.6, 'inhale', 0.85, 'Bend the elbows back along the body and lower the level body toward the floor, leaning further forward.'],
    ['bottom', 'Bottom', 2.6, 2.9, 'hold', 0.9, 'Chest just above the floor, body still level.'],
    ['press', 'Press', 2.9, 4.4, 'exhale', 1, 'Press back to straight arms without piking or dropping the feet.'],
    ['reset', 'Hold', 4.4, 5.0, 'natural', 0.8, 'Hold the planche, then go again.']],
  mistakes: [['Piking at the hips', 'Squeeze the glutes; one straight line from shoulders to feet.'], ['Shoulders drifting back', 'Keep leaning forward so the weight stays over the hands.'], ['Feet dropping', 'Lean more and brace harder.']],
  kin: [['Elbow flexion', 'Straight to about 90 degrees at the bottom (clinical opinion)', ['mckenzie2022']], ['Body line', 'Straight and level through the rep (clinical opinion)'], ['Shoulder lean', 'Shoulders well in front of the hands, more at the bottom (clinical opinion)'], ['Hands', 'Fingers turned back or out to spare the wrists (clinical opinion)'], TEMPO('2 s down, 1.5 s up')],
  sources: ['mckenzie2022'], camera: 'side', measure: 'trunkFlexion', planted: ['arm_r', 'arm_l'],
  safety: { cautions: BASE.concat(['Very demanding on the wrists, elbows and shoulders: build up over months with planche leans and tuck and straddle planche work.']), modify: ['Straddle the legs.', 'Tuck the knees.'], regressions: ['Straddle planche push-up.', 'Planche lean push-up with the feet down.'], progressions: ['Pause at the bottom.', 'Planche push-up on rings.'] },
});

add({
  id: 'handstand-push-up-from-kneeling-position', name: 'Handstand Push-up from Kneeling Position', aliases: ['Kneeling box handstand push-up', 'Box pike push-up on the knees', 'Knee-supported handstand push-up'],
  ref: GV(23840, 'handstand-push-up-from-kneeling-position', 'Handstand Push-up from Kneeling Position'), bodyPart: 'Shoulders', secondary: ['Upper Arms (triceps)', 'Back (upper trapezius)', 'Core'],
  equipment: ['Box or bench', 'Body weight'], difficulty: 'Advanced', mechanics: 'Compound (vertical press, inverted)',
  muscles: { target: ['ant_deltoid*', 'triceps*', 'lat_deltoid*'], synergist: ['pec*', 'upper_traps*', 'serratus*'], stabilizer: ['core', 'infraspinatus*', 'quads*', 'hip_flexors*'] },
  notes: { ant_deltoid: 'Main mover: presses the inverted body up overhead.', triceps: 'Straighten the elbows.', lat_deltoid: 'Helps press overhead.', pec: 'Upper fibres help the press.', upper_traps: 'Rotate the shoulder blades upward and hold the shoulders overhead.', serratus: 'Rotates and holds the shoulder blades.', core: 'Keeps the stacked trunk from arching.', infraspinatus: 'Centres the shoulder.', quads: 'Hold the knees on the box.', hip_flexors: 'Hold the hips high over the shoulders.' },
  breathing: ['Breathe in as you lower, breathe out as you press.', 'About 2 s down, 1 s up'],
  rx: ['3-4', '5-10', '2-1-1-0', '2 times a week', 'Higher box, then wall handstand push-ups'],
  phases: [['setup', 'Inverted on the knees', 0, 0.8, 'natural', 0.4, 'Knees and shins on a hip-high box behind you, hands shoulder width on the floor, hips stacked over the shoulders, arms straight.'],
    ['lower', 'Lower', 0.8, 2.7, 'inhale', 0.8, 'Bend the elbows and lower the top of the head toward the floor just in front of the hands.'],
    ['bottom', 'Bottom', 2.7, 3.0, 'hold', 0.9, 'Head just above the floor; elbows over the wrists.'],
    ['press', 'Press', 3.0, 4.1, 'exhale', 1, 'Press the floor away back to straight arms.'],
    ['reset', 'Top', 4.1, 5.0, 'natural', 0.4, 'Hips stay high; go again.']],
  mistakes: [['Hips drifting back off the shoulders', 'Keep the hips stacked over the shoulders.'], ['Elbows flaring wide', 'Elbows about 45 degrees out, over the wrists.'], ['Dropping onto the head', 'Lower under control and stop just above the floor.']],
  kin: [['Hip angle (trunk to legs)', 'Hips flexed about 90 degrees with the thighs about vertical (clinical opinion)'], ['Elbow flexion', 'Straight to about 90 degrees or more at the bottom (clinical opinion)'], ['Trunk angle', 'Near vertical, upside down (clinical opinion)'], ['Head position at the bottom', 'Head just in front of the hands (clinical opinion)'], ['Hand width', 'About shoulder width (clinical opinion)'], TEMPO('2 s down, 1 s up')],
  sources: [], camera: 'side', measure: 'hipFlexion', planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'],
  safety: { cautions: BASE.concat(['Shoulder, neck or wrist pain: stop.', 'High blood pressure, glaucoma or dizziness when upside down: skip inverted work.']), modify: ['Lower box.'], regressions: ['Pike push-up.', 'Elevated pike push-up.'], progressions: ['Wall handstand push-up.', 'Freestanding handstand push-up.'] },
});

/* ---------------- lunges ---------------- */
add({
  id: 'forward-to-side-to-rear-lunge', name: 'Forward to Side to Rear Lunge', aliases: ['Three-way lunge', 'Lunge matrix', 'Clock lunge (front, side, back)'],
  ref: GV(9214, 'forward-to-side-to-rear-lunge', 'Forward to Side to Rear Lunge', true, true), bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes, adductors)', 'Core'],
  equipment: ['Body weight'], difficulty: 'Intermediate', mechanics: 'Compound (lunges in three directions)', plane: 'Multiplanar', laterality: 'Unilateral (right leg steps; the player mirrors)', side: 'right',
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'hamstrings*', 'calves*'], stabilizer: ['glute_med*', 'core', 'spinal_extensors*'] },
  notes: { quads: 'Control each lunge down and drive back up (Farrokhi 2008).', glute_max: 'Extends the hips out of each lunge, more in the side and rear lunges.', adductors: 'Work hard in the side lunge as the straight leg lengthens.', hamstrings: 'Assist hip extension.', calves: 'Steady the feet and roll the back heel up in the forward lunge.', glute_med: 'Keeps the pelvis level during each step.', core: 'Keeps the trunk tall.', spinal_extensors: 'Hold the back flat as the trunk hinges.' },
  breathing: ['Breathe in as you lower into each lunge, breathe out as you push back.', 'About 1 s down and 1 s up each lunge'],
  rx: ['2-3 per leg', '4-6 rounds (one forward, side and rear lunge each)', 'Controlled', '2-3 times a week', 'More rounds, then hold dumbbells'],
  phases: [['setup', 'Stand tall', 0, 0.6, 'natural', 0.1, 'Stand tall, feet hip width, hands on the hips.'],
    ['forward', 'Forward lunge', 0.6, 4.4, 'inhale', 0.9, 'Step the right foot forward, lower until both knees are about 90 degrees, push back to standing.'],
    ['side', 'Side lunge', 4.4, 8.2, 'inhale', 0.9, 'Step the right foot out to the side, sit back over it with the left leg straight, push back.'],
    ['rear', 'Rear lunge', 8.2, 12.1, 'inhale', 0.9, 'Step the right foot back, lower the right knee toward the floor, step back in.'],
    ['reset', 'Stand', 12.1, 12.6, 'natural', 0.1, 'Stand tall; go again.']],
  mistakes: [['Front knee caving in', 'Keep the knee over the second toe in every direction.'], ['Short, choppy steps', 'Step far enough to bend the front knee to about 90 degrees.'], ['Rounding the back', 'Hinge at the hips with the chest up.']],
  kin: [['Forward lunge', 'Front knee about 90 degrees, back knee just above the floor (clinical opinion)'], ['Side lunge', 'Stepping knee about 80-90 degrees, other leg straight (Riemann 2013 in the side lunge meta; clinical opinion)'], ['Rear lunge', 'Front knee about 90 degrees (clinical opinion)'], ['Trunk inclination', 'Upright to slightly forward (Farrokhi 2008)', ['farrokhi2008']], TEMPO('1 s down, 1 s up each lunge')],
  sources: ['farrokhi2008', 'song2023'], camera: 'threeQuarter', measure: 'kneeFlexion', planted: ['leg_r', 'leg_l'],
  safety: { cautions: BASE.concat(['Knee pain: shorten the steps and the depth.', 'Balance concerns: do one direction at a time near a support.']), modify: ['Smaller steps.'], regressions: ['Forward lunge.', 'Side lunge.', 'Rear lunge.'], progressions: ['Goblet three-way lunge.', 'Add a fourth direction (crossover).'] },
});

/* ---------------- derived from an existing meta file (same movement engine, new reference and texts) ---------------- */
// d: { from, id, name, aliases, ref, set: { 'exercise.x.y': value }, cues: { phaseId: text }, phases: { id: label } }
const fs = require('fs'), path = require('path');
const DERIVED = [];
function derive(d) {
  const m = JSON.parse(fs.readFileSync(path.join(__dirname, '../meta', `${d.from}.json`), 'utf8'));
  const [productRef, url, title] = d.ref;
  const D0 = m.timeline.duration;
  m.exercise.id = d.id; m.exercise.name = d.name; m.exercise.aliases = d.aliases;
  m.exercise.reference = { source: '', productRef, title, url, listing: `${/animated-gifs/.test(url) ? 'Animated GIF' : 'Video'} (title and number from the catalog listing; the page could not be read from this environment, so the movement follows the exercise name and standard coaching)`, note: '' };
  const gv = m.exercise.sources.find((x) => x.id === 'movement-reference');
  if (gv) Object.assign(gv, { title: `${title}, ${/animated-gifs/.test(url) ? 'animated GIF' : 'video'} (movement reference)`, url });
  for (const [k, v] of Object.entries(d.set || {})) { const ks = k.split('.'); let o = m; for (let i = 0; i < ks.length - 1; i++) o = o[/^\d+$/.test(ks[i]) ? +ks[i] : ks[i]]; o[ks[ks.length - 1]] = v; }
  for (const [ph, txt] of Object.entries(d.cues || {})) { const c = m.exercise.cues.find((x) => x.phase === ph); if (!c) throw new Error(`${d.id}: no cue for ${ph}`); c.text = txt; }
  for (const [ph, lab] of Object.entries(d.phases || {})) { const p = m.timeline.phases.find((x) => x.id === ph); p.label = lab; }
  for (const k of m.exercise.kinematics) { k.setup = ''; k.peak = ''; }
  if (m.timeline.duration !== D0) for (const a of Object.values(m.activation)) for (const pt of a) pt[0] = +(pt[0] * m.timeline.duration / D0).toFixed(3); // activation curves follow a new loop length
  const txt = JSON.stringify(require('../clean-meta')(m), null, 1);
  if (txt.includes(String.fromCharCode(0xa7))) throw new Error(`${d.id}: section symbol`);
  fs.writeFileSync(path.join(__dirname, '../meta', `${d.id}.json`), txt);
}
const dadd = (d) => DERIVED.push(d);

dadd({
  from: 'side-lunge', id: 'elevated-side-lunge', name: 'Elevated Side Lunge', aliases: ['Lateral lunge onto a step', 'Step-up side lunge', 'Side lunge to a box'],
  ref: GV(11529, 'elevated-side-lunge', 'Elevated Side Lunge', true),
  set: { 'exercise.equipment': ['Body weight', 'Step or low box (20 cm)'], 'exercise.secondaryBodyParts': ['Hips (glutes, adductors)'],
    'exercise.safety.regressions': ['Side lunge on the floor.', 'Lateral step-up.'], 'exercise.safety.progressions': ['Goblet elevated side lunge.', 'Higher step.'],
    'exercise.mistakes': [{ id: 'm1', mistake: 'Knee caving in past the toes', fix: 'Push the knee out in line with the foot on the step.' }, { id: 'm2', mistake: 'Landing on the edge of the step', fix: 'Place the whole foot on the step before you sit back.' }, { id: 'm3', mistake: 'Rounding the back', fix: 'Hinge at the hips with the chest up.' }] },
  cues: { setup: 'Stand tall beside a low step, feet hip width, arms forward.', step: 'Take a wide step to the side and place the whole foot on the step, toes forward.', lower: 'Breathe in and sit the hips back over the foot on the step; keep the other leg straight and both heels down.', rise: 'Breathe out and push off the step back to the middle.', reset: 'Stand tall and reset; alternate sides.' },
  phases: { step: 'Step out onto the step' },
});

dadd({
  from: 'three-point-standing-hops', id: 'forward-hops', name: 'Forward Hops', aliases: ['Two-foot forward hops', 'Forward bunny hops', 'Pogo hops forward'],
  ref: GV(3667, 'forward-hops', 'Forward Hops', true),
  set: { 'exercise.bodyPart': 'Calves', 'exercise.secondaryBodyParts': ['Thighs (quadriceps)', 'Hips (glutes)'], 'exercise.plane': 'Sagittal', 'exercise.equipment': ['Body weight'],
    'props': [{ id: 'markCenter', kind: 'box', center: [6, 0, 0], size: [7, 0.3, 7], color: '#d9dde3' }, { id: 'markForward', kind: 'box', center: [36, 0, 0], size: [7, 0.3, 7], color: '#ff7a1a' }, { id: 'markForward2', kind: 'box', center: [66, 0, 0], size: [7, 0.3, 7], color: '#ff7a1a' }],
    'timeline.phases': [{ id: 'fwd1', label: 'Two hops forward', start: 0, end: 1, breath: 'natural', cue: 'c1' }, { id: 'back1', label: 'Two hops back', start: 1, end: 2, breath: 'natural', cue: 'c2' }, { id: 'fwd2', label: 'Two hops forward', start: 2, end: 3, breath: 'natural', cue: 'c3' }, { id: 'back2', label: 'Two hops back', start: 3, end: 4, breath: 'natural', cue: 'c4' }],
    'exercise.cues': [{ id: 'c1', phase: 'fwd1', text: 'Stand tall, feet hip-width, arms bent in front of the chest. Hop forward with both feet, then again.' }, { id: 'c2', phase: 'back1', text: 'Hop back the same way to the start, landing softly on the balls of the feet.' }, { id: 'c3', phase: 'fwd2', text: 'Keep the hops small and quick: bounce straight out of each landing, ankles springy, knees soft.' }, { id: 'c4', phase: 'back2', text: 'Feet together on every take-off and landing; trunk tall, arms quiet.' }],
    'guides': [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0, to: 2, label: 'Right foot path, forward and back' }],
    'checks.measure': { name: 'rootTravel', min: 55, max: 70 }, 'timeline.duration': 4,
    'exercise.kinematics.3.measure': 'Hop distance',
    'exercise.kinematics.3.norm': 'About 20-40 cm per hop (estimate)',
    'exercise.mistakes': [{ id: 'm1', mistake: 'Landing flat-footed or heels first with a loud thud', fix: 'Land on the balls of the feet and let the heels lower slightly; aim for quiet contacts.' }, { id: 'm2', mistake: 'Stiff, locked knees at touchdown', fix: 'Keep a small knee bend at contact.' }, { id: 'm3', mistake: 'Knees caving inward', fix: 'Push the knees out over the toes.' }, { id: 'm4', mistake: 'Hops too long, so each landing becomes a sink and reset', fix: 'Shrink the hop; the drill is about quick, springy contacts.' }, { id: 'm5', mistake: 'Leaning the trunk forward or flailing the arms', fix: 'Chest up, arms bent in front, core lightly braced.' }],
    'exercise.safety.regressions': ['Small heel-raise bounces in place.', 'Forward hops with a reset between hops.'], 'exercise.safety.progressions': ['Faster rhythm with shorter ground contacts.', 'Longer hops.', 'Single-leg forward hops.'] },
});

if (require.main === module) {
  const only = process.argv.slice(2);
  for (const s of SPECS) if (!only.length || only.includes(s.id)) { G.write(s); console.log('meta', s.id); }
  for (const d of DERIVED) if (!only.length || only.includes(d.id)) { derive(d); console.log('meta (derived)', d.id); }
}
module.exports = { SPECS, DERIVED };
