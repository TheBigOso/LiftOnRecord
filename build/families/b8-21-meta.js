// b8-21 meta generator: node build/families/b8-21-meta.js [id ...] (all when no ids)
const { mk } = require('./b8-21');
const GV = '';
const want = new Set(process.argv.slice(2));
const E = [];
const add = (model, o) => E.push([model, o]);

add('dumbbell-front-raise', { id: 'dumbbell-standing-neutral-grip-front-raises', name: 'Dumbbell Standing Neutral Grip Front Raises', url: GV + 'videos/21595-dumbbell-standing-neutral-grip-front-raises.html',
  aliases: ['Neutral-grip dumbbell front raise', 'Hammer-grip front raise', 'Thumbs-up front raise', 'Palms-in front raise'],
  cues: { setup: 'Stand tall, feet about hip width, knees soft. Dumbbells beside the front of the thighs, palms facing each other (thumbs forward).',
    raise: 'Raise both arms straight forward, thumbs up and palms facing in, elbows soft, to shoulder height.',
    top: 'Pause with the hands at shoulder height, palms still facing each other; ribs down, no lean back.',
    lower: 'Lower in about 2 s along the same path, keeping the thumbs up.', reset: 'Dumbbells back beside the thighs; reset and repeat.' },
  mistakes: [['Swinging the trunk back to lift the weight', 'Brace, knees soft, lighter dumbbells.'], ['Letting the palms turn down', 'Keep the thumbs pointing up and the palms facing each other the whole rep.'], ['Raising above the shoulders with a shrug', 'Stop at shoulder height with the shoulders down.'], ['Dropping the dumbbells fast', 'Take about 2 s to lower.']] });

add('dumbbell-front-raise', { id: 'dumbbell-standing-neutral-grip-to-pronated-grip-front-raises', name: 'Dumbbell Standing Neutral Grip to Pronated Grip Front Raises', url: GV + 'videos/21887-dumbbell-standing-neutral-grip-to-pronated-grip-front-raises.html',
  aliases: ['Rotating front raise', 'Neutral-to-pronated dumbbell front raise', 'Hammer-to-overhand front raise', 'Twisting-grip front raise'],
  cues: { setup: 'Stand tall, feet about hip width, knees soft. Dumbbells beside the front of the thighs, palms facing each other.',
    raise: 'Raise both arms forward and turn the palms down as they rise, so the grip is overhand by shoulder height.',
    top: 'Pause at shoulder height with the palms down and the handles in line; shoulders down.',
    lower: 'Lower in about 2 s, turning the palms back in as the hands return to the thighs.', reset: 'Palms facing each other at the thighs; reset and repeat.' },
  mistakes: [['Rotating late at the top only', 'Turn the palms steadily through the whole raise.'], ['Leaning back', 'Brace the trunk and keep the knees soft.'], ['Shrugging at the top', 'Stop at shoulder height, shoulders down.'], ['Bending the elbows a lot', 'Keep a small, fixed elbow bend.']],
  edit: (m, e) => { e.kinematics.find((k) => k.measure === 'Grip').norm = 'Neutral (palms in) at the bottom, turning to pronated (palms down) by shoulder height (clinical opinion)'; } });

add('dumbbell-lateral-raise', { id: 'dumbbell-lateral-raise-hold', name: 'Dumbbell Lateral Raise Hold', url: GV + 'videos/22052-dumbbell-lateral-raise-hold-male.html',
  aliases: ['Isometric dumbbell lateral raise', 'Lateral raise iso hold', 'Static side raise hold', 'Dumbbell side raise hold'],
  remap: [[2.4, 2.4], [2.8, 6.4]],
  cues: { setup: 'Stand tall, feet about hip width, knees soft, dumbbells beside the thighs, palms in.',
    raise: 'Raise the arms out to the sides, a little in front of the body, to about shoulder height.',
    top: 'Hold still at shoulder height for about 4 s: elbows soft, thumbs forward, shoulders down, breathe steadily.',
    lower: 'Lower slowly to the sides.', reset: 'Relax the shoulders briefly and repeat the hold.' },
  mistakes: [['Letting the arms sag during the hold', 'Pick a weight you can hold at shoulder height; stop the set when the arms drop.'], ['Shrugging the shoulders up', 'Keep the shoulders down and the neck long.'], ['Holding the breath', 'Breathe slowly through the hold.'], ['Leaning to the side or back', 'Stand tall with the trunk braced.']],
  breathing: { pattern: 'Breathe out as you raise, breathe slowly and steadily through the hold, breathe in as you lower.', cadence: 'About 1.8 s up, 4 s hold, 2 s down' },
  edit: (m, e) => { m.timeline.phases.find((p) => p.id === 'top').label = 'Hold at shoulder height'; m.timeline.phases.find((p) => p.id === 'top').breath = 'hold'; e.prescription.reps = '3-6 holds of 4-10 s'; e.prescription.tempo = '1.8 s up, hold, 2 s down'; } });

const L2F = { phases: [['setup', 'Dumbbells at the sides', 0, 0.6, 'inhale'], ['raise', 'Raise out to the sides', 0.6, 2.2, 'exhale'], ['sweep', 'Sweep to the front', 2.2, 3.2, 'hold'], ['lower', 'Lower from the front', 3.2, 4.8, 'inhale'], ['reset', 'Back to the sides', 4.8, 5.6, 'hold']],
  remap: [[0.6, 0.6], [2.4, 2.2], [2.8, 3.2], [4.8, 4.8], [5.4, 5.6]],
  cues: { raise: 'Raise both arms out to the sides, elbows soft, to shoulder height.', sweep: 'Keep the hands at shoulder height and sweep them forward until they are in front of the shoulders, palms down.',
    lower: 'Lower the dumbbells in front of you in about 1.5 s.', reset: 'Bring the dumbbells back beside the thighs, palms in, and repeat.' },
  mistakes: [['Dropping the arms during the sweep', 'Keep the hands at shoulder height while they travel to the front.'], ['Swinging the trunk', 'Brace, knees soft, lighter dumbbells.'], ['Shrugging', 'Shoulders down, neck long.'], ['Rushing the lowering', 'About 1.5 s down from the front.']] };
add('dumbbell-lateral-raise', { id: 'dumbbell-lateral-to-front-raise', name: 'Dumbbell Lateral to Front Raise', url: GV + 'videos/11587-dumbbell-lateral-to-front-raise.html',
  aliases: ['Lateral-to-front raise', 'Side-to-front dumbbell raise', 'Lateral raise front sweep', 'Dumbbell L-to-front raise'], ...L2F,
  cues: { setup: 'Stand tall, feet about hip width, knees soft, dumbbells beside the thighs with palms in.', ...L2F.cues },
  edit: (m, e) => { e.kinematics.find((k) => k.measure.startsWith('Plane')).norm = 'Arms in the scapular plane on the way up, then horizontally adducted to the front (about 80-90 degrees) at shoulder height (clinical opinion)'; } });
add('seated-dumbbell-lateral-raise', { id: 'dumbbell-seated-lateral-to-front-raise', name: 'Dumbbell Seated Lateral to Front Raise', url: GV + 'animated-gifs/10268-dumbbell-seated-lateral-to-front-raise.html',
  aliases: ['Seated lateral-to-front raise', 'Seated side-to-front dumbbell raise', 'Seated lateral raise front sweep'], ...L2F,
  cues: { setup: 'Sit tall on the end of a flat bench, feet flat, dumbbells hanging beside the bench with palms in.', ...L2F.cues },
  edit: (m, e) => { e.kinematics.find((k) => k.measure.startsWith('Plane')).norm = 'Arms in the scapular plane on the way up, then horizontally adducted to the front (about 80-90 degrees) at shoulder height (clinical opinion)'; } });

add('standing-dumbbell-overhead-press', { id: 'dumbbell-standing-palms-in-press', name: 'Dumbbell Standing Palms In Press', url: GV + 'videos/13770-dumbbell-standing-palms-in-press.html',
  aliases: ['Standing neutral-grip dumbbell press', 'Standing hammer-grip shoulder press', 'Palms-in overhead press', 'Standing DB neutral press'],
  cues: { setup: 'Stand tall, feet about hip width, knees soft, ribs down. Dumbbells at the shoulders with the palms facing each other and the elbows forward, under the wrists.',
    press: 'Breathe out and press straight up, palms still facing in; keep the ribs down.', top: 'Arms nearly straight over the shoulders, palms facing each other.',
    lower: 'Lower in about 2 s to the front of the shoulders, elbows forward.', reset: 'Brace again and repeat.' },
  mistakes: [['Leaning back and arching the low back', 'Squeeze the glutes and brace; lighter dumbbells.'], ['Letting the elbows flare out to the sides', 'Keep the elbows forward with the palms facing in.'], ['Using the legs', 'Knees stay soft and still.'], ['Half reps', 'Lower to the shoulders and press to nearly straight arms.']],
  edit: (m, e) => { e.kinematics.find((k) => k.measure.startsWith('Plane')).norm = 'Elbows well in front of the body (about 50-70 degrees) with the neutral grip (clinical opinion)'; } });
add('seated-dumbbell-shoulder-press', { id: 'dumbbell-seated-shoulder-press-parallel-grip', name: 'Dumbbell Seated Shoulder Press (parallel grip)', url: GV + 'videos/13767-dumbbell-seated-shoulder-press-parallel-grip.html',
  aliases: ['Seated neutral-grip dumbbell press', 'Seated hammer-grip shoulder press', 'Seated palms-in dumbbell press', 'Parallel-grip seated DB press'],
  cues: { setup: 'Sit on the bench with the back pad nearly upright, back and buttocks on the pad, feet flat. Dumbbells at the shoulders, palms facing each other, elbows forward.',
    press: 'Breathe out and press straight up, palms still facing in.', top: 'Arms nearly straight overhead, dumbbells over the shoulders, palms in.',
    lower: 'Lower in about 2 s to the front of the shoulders.', reset: 'Brace and repeat.' },
  mistakes: [['Arching off the back pad', 'Keep the back and buttocks on the pad, ribs down.'], ['Elbows flaring out', 'Keep the elbows forward under the wrists.'], ['Bouncing out of the bottom', 'Pause briefly at the shoulders.'], ['Locking the elbows hard', 'Stop just short of lockout.']],
  edit: (m, e) => { e.kinematics.find((k) => k.measure.startsWith('Plane')).norm = 'Elbows well in front of the body (about 50-70 degrees) with the neutral grip (clinical opinion)'; } });
add('standing-dumbbell-overhead-press', { id: 'dumbbell-half-kneeling-military-press', name: 'Dumbbell Half Kneeling Military Press', url: GV + 'videos/22583-dumbbell-half-kneeling-military-press.html',
  aliases: ['Half-kneeling dumbbell shoulder press (two arms)', 'Half-kneeling double dumbbell press', 'Kneeling DB military press'],
  laterality: 'Bilateral (staggered half-kneeling stance)', authoredSide: 'right',
  cues: { setup: 'Kneel on the right knee with the toes tucked, left foot flat in front, both knees about 90 degrees; squeeze the right glute. Dumbbells at the shoulders, palms forward.',
    press: 'Breathe out and press both dumbbells up and slightly in; ribs down, hips square.', top: 'Arms nearly straight overhead, trunk tall over the down knee.',
    lower: 'Lower in about 2 s to shoulder height.', reset: 'Brace again and repeat; switch the down knee each set.' },
  mistakes: [['Arching the low back', 'Squeeze the glute of the down leg and keep the ribs down.'], ['Leaning or twisting over the front leg', 'Keep the hips square and the trunk vertical.'], ['Elbows flaring behind the body', 'Elbows a little in front of the shoulders.'], ['Half reps', 'Lower to the shoulders, press to nearly straight arms.']],
  edit: (m, e) => { m.checks.measure = { name: 'kneeFlexion', min: 80, max: 115 }; const t = e.kinematics.find((k) => k.measure === 'Trunk'); t.measure = 'Trunk and stance'; t.norm = 'Down thigh about vertical, both knees about 90 degrees, trunk upright (clinical opinion)'; e.safety.modify[1] = 'Knee discomfort: put a folded mat under the down knee.'; } });

add('dumbbell-shrug', { id: 'dumbbell-leaning-forward-shrug', name: 'Dumbbell Leaning Forward Shrug', url: GV + 'videos/22913-dumbbell-leaning-forward-shrug-male.html',
  aliases: ['Bent-forward dumbbell shrug', 'Hinged dumbbell shrug', 'Forward-lean shrug', 'Incline-trunk dumbbell shrug'],
  cues: { setup: 'Hinge forward at the hips about 30-35 degrees with a flat back and soft knees; dumbbells hang straight down from the shoulders, palms facing in.',
    raise: 'Shrug the shoulders up toward the ears (and slightly back toward the spine), arms long.', hold: 'Squeeze for 1 s at the top without bending the elbows.',
    lower: 'Lower the shoulders slowly to a slight stretch.', reset: 'Keep the hinge and repeat.' },
  mistakes: [['Rolling the shoulders in circles', 'Lift straight up along the spine and lower the same way.'], ['Bending the elbows to pull', 'Arms stay long; only the shoulder blades move.'], ['Rounding the back', 'Hold a flat back from the hips.'], ['Standing up out of the lean', 'Keep the trunk angle fixed through the set.']],
  edit: (m, e) => { e.secondaryBodyParts = Array.from(new Set([...(e.secondaryBodyParts || []), 'Middle back (rhomboids)'])); const t = e.kinematics.find((k) => k.measure.startsWith('Arm')); t.norm = 'Arms hang straight down from the shoulders with the trunk leaning about 30-35 degrees forward (clinical opinion)'; } });
add('dumbbell-shrug', { id: 'dumbbell-seated-gittleson-shrug', name: 'Dumbbell Seated Gittleson Shrug', url: GV + 'animated-gifs/10120-dumbbell-seated-gittleson-shrug.html',
  aliases: ['Seated Gittleson shrug', 'Seated dumbbell shrug (Gittleson)', 'Bench-end dumbbell shrug'], equipment: ['Dumbbell', 'Flat bench'],
  cues: { setup: 'Sit tall on the end of a flat bench, feet flat, trunk leaning very slightly forward; dumbbells hang straight down beside the bench, palms facing in.',
    raise: 'Shrug the shoulders straight up toward the ears, arms long.', hold: 'Squeeze for 1 s at the top.',
    lower: 'Lower slowly to a slight stretch.', reset: 'Stay seated tall and repeat.' },
  mistakes: [['Rolling the shoulders', 'Lift straight up and lower straight down.'], ['Bending the elbows', 'Arms stay long; the hands only rise with the shoulders.'], ['Slumping on the bench', 'Sit tall with the chest up.'], ['Jerking the weight up', 'About 1 s up, 1.5 s down.']],
  edit: (m, e) => { const t = e.kinematics.find((k) => k.measure.startsWith('Arm')); t.norm = 'Arms hang straight down beside the bench (clinical opinion)'; } });
add('barbell-lying-seal-row-on-rack', { id: 'dumbbell-lying-neutral-grip-row-on-rack', name: 'Dumbbell Lying Neutral Grip Row on Rack', url: GV + 'videos/19813-dumbbell-lying-neutral-grip-row-on-rack.html',
  aliases: ['Dumbbell seal row', 'Neutral-grip dumbbell seal row', 'Dumbbell lying row on a raised bench', 'Prone dumbbell row on rack'], equipment: ['Dumbbell', 'Flat bench', 'Power rack'],
  cues: { setup: 'Lie face down on a high flat bench set up in a rack, chest and thighs on the pad, chin past the end, legs straight. Dumbbells hang straight down, palms facing each other.',
    pull: 'Row both dumbbells up, elbows close to the sides, until the dumbbells reach the sides of the bench.', squeeze: 'Squeeze the shoulder blades together for a moment; chest stays on the pad.',
    lower: 'Lower slowly to long arms.', reset: 'Let the shoulder blades spread slightly and repeat.' },
  mistakes: [['Lifting the chest off the pad', 'Keep the chest and thighs on the bench; only the arms move.'], ['Flaring the elbows wide', 'Keep the palms facing in and the elbows close to the body.'], ['Short pulls', 'Row until the dumbbells reach the bench sides.'], ['Dropping the weights', 'Lower in about 2 s.']] });
add('dumbbell-bent-over-row', { id: 'dumbbell-head-supported-row', name: 'Dumbbell Head Supported Row', url: GV + 'videos/16195-dumbbell-head-supported-row.html',
  aliases: ['Head-supported dumbbell row', 'Forehead-on-bench bent-over row', 'Supported bent-over dumbbell row'], equipment: ['Dumbbell', 'Adjustable bench'],
  cues: { setup: 'Stand behind an incline bench, hinge forward with a flat back and rest the forehead on the top of the pad. Dumbbells hang straight down, palms facing in.',
    pull: 'Row both dumbbells to the lower ribs, elbows driving up and back close to the body.', squeeze: 'Squeeze the shoulder blades together; the forehead stays lightly on the pad.',
    lower: 'Lower slowly to straight arms.', reset: 'Hold the hinge and repeat.' },
  mistakes: [['Pushing hard into the pad with the head', 'Rest the forehead lightly; the hips and back hold the hinge.'], ['Rounding the back', 'Hinge from the hips with a flat back.'], ['Jerking with the legs or trunk', 'The trunk stays still; only the arms move.'], ['Flaring the elbows', 'Elbows close to the sides.']] });

add('incline-dumbbell-fly', { id: 'dumbbell-incline-twisted-fly', name: 'Dumbbell Incline Twisted Fly', url: GV + 'videos/13761-dumbbell-incline-twisted-fly.html',
  aliases: ['Incline twisting dumbbell fly', 'Incline fly with a twist', 'Incline rotating fly', 'Incline pronated-to-neutral fly'],
  cues: { setup: 'Lie on the bench with the back pad at about 30 degrees, feet planted. Dumbbells over the upper chest with the palms toward the feet and the handles in line.',
    lower: 'Open the arms in a wide arc with soft elbows, turning the palms to face each other and then up as the dumbbells lower.', bottom: 'Pause in the stretch with the upper arms about level with the pad.',
    press: 'Sweep back up along the arc, turning the palms back toward the feet as the dumbbells meet over the chest.', reset: 'Squeeze the chest at the top and repeat.' },
  mistakes: [['Turning the hands only at the very top', 'Rotate steadily through the first half of the arc.'], ['Bending the elbows into a press', 'Keep the same soft elbow bend all the way.'], ['Going too deep', 'Stop with the upper arms about level with the pad.'], ['Clanging the dumbbells together', 'Stop with the inner ends a few centimetres apart.']],
  edit: (m, e) => { e.kinematics.find((k) => k.measure === 'Grip').norm = 'Pronated (palms toward the feet) over the chest, turning to neutral and palms up in the stretch (clinical opinion)'; } });
add('dumbbell-lying-on-floor-hammer-press', { id: 'dumbbell-reverse-press-on-floor', name: 'Dumbbell Reverse Press on Floor', url: GV + 'videos/15698-dumbbell-reverse-press-on-floor.html',
  aliases: ['Reverse-grip dumbbell floor press', 'Underhand dumbbell floor press', 'Supinated dumbbell floor press'],
  cues: { setup: 'Lie on the floor, knees bent and feet flat. Dumbbells over the chest with an underhand grip: palms toward the head, handles across the body.',
    lower: 'Lower the dumbbells toward the lower chest, elbows tight to the sides, until the upper arms touch the floor.', bottom: 'Pause briefly with the upper arms resting on the floor.',
    press: 'Press straight back up over the chest, keeping the palms toward the head.', reset: 'Arms nearly straight; repeat.' },
  mistakes: [['Flaring the elbows wide', 'Keep the elbows tight to the sides with the underhand grip.'], ['Bouncing the elbows off the floor', 'Touch and pause briefly.'], ['Bending the wrists back', 'Stack the wrists over the forearms.'], ['Arching off the floor', 'Keep the ribs down and the back flat.']],
  edit: (m, e) => { const t = e.kinematics.find((k) => k.measure === 'Elbow tuck'); t.norm = 'Elbows about 15-25 degrees from the trunk with the supinated grip (clinical opinion)'; } });
add('band-decline-close-grip-press', { id: 'dumbbell-decline-hammer-press', name: 'Dumbbell Decline Hammer Press', url: GV + 'videos/14579-dumbbell-decline-hammer-press.html',
  aliases: ['Decline neutral-grip dumbbell press', 'Decline dumbbell hammer press', 'Decline palms-in dumbbell press'], equipment: ['Dumbbell', 'Decline bench'],
  cues: { setup: 'Lie on a decline bench, feet hooked under the rollers. Dumbbells over the lower chest with a neutral grip (palms facing each other).',
    lower: 'Lower the dumbbells beside the lower chest, elbows tucked about 30 degrees from the trunk.', bottom: 'Pause briefly with the dumbbells beside the chest.',
    press: 'Press straight back up over the lower chest, palms still facing each other.', reset: 'Arms nearly straight; repeat.' },
  mistakes: [['Flaring the elbows wide', 'Keep the palms facing in and the elbows close to the body.'], ['Bouncing the dumbbells off the chest', 'Pause briefly at the bottom.'], ['Lifting the hips off the bench', 'Keep the hips and back on the pad, feet hooked.'], ['Sitting up fast at the end of the set', 'Bring the dumbbells to the chest and sit up slowly.']],
  edit: (m, e) => { const g = e.kinematics.find((k) => k.measure === 'Grip width'); g.measure = 'Grip'; g.norm = 'Neutral grip, dumbbells about shoulder width apart (clinical opinion)'; } });

add('dumbbell-military-press-russian-twist-with-legs-floor-off', { id: 'dumbbell-seated-military-press-in-out-leg-raise-on-floor', name: 'Dumbbell Seated Military Press In Out Leg Raise on Floor', url: GV + 'videos/16923-dumbbell-seated-military-press-in-out-leg-raise-on-floor.html',
  aliases: ['V-sit dumbbell press with leg in-and-out', 'Seated press and tuck', 'Dumbbell press in-and-out (feet off the floor)'],
  phases: [['setup', 'Brace in the V-sit', 0, 0.8, 'inhale'], ['press', 'Press up, legs out', 0.8, 2.3, 'exhale'], ['top', 'Arms up, legs long', 2.3, 2.7, 'hold'], ['lower', 'Lower, knees in', 2.7, 4.5, 'inhale'], ['reset', 'Knees in, dumbbells at the shoulders', 4.5, 5.2, 'hold']],
  cues: { setup: 'Sit on the mat, lean back about 45 degrees with a long spine, knees bent and both feet just off the floor. Dumbbells at the shoulders, palms forward.',
    press: 'Press both dumbbells overhead while you straighten the legs out in front, feet still off the floor.', top: 'Arms straight over the shoulders, legs long and low; ribs down.',
    lower: 'Lower the dumbbells to the shoulders as you pull the knees back in toward the chest.', reset: 'Hold the V-sit with the feet off the floor and repeat.' },
  mistakes: [['Feet touching down', 'Keep the heels just off the floor the whole set.'], ['Rounding the back as the legs go out', 'Keep a long spine and the lean fixed.'], ['Pressing forward instead of up', 'Finish with the dumbbells over the shoulders.'], ['Rushing the tuck', 'Pull the knees in as slowly as the dumbbells lower.']],
  edit: (m, e) => {
    const T = [0, 0.8, 1.55, 2.3, 2.7, 3.6, 4.5, 5.2];
    for (const k of Object.keys(m.activation)) { const v = m.activation[k].map((x) => x[1]), lo = Math.min(...v), hi = Math.max(...v); const r = (x) => +x.toFixed(2); m.activation[k] = [[0, r(lo)], [0.8, r(lo)], [1.55, r(hi)], [2.3, r(0.8 * hi)], [2.7, r(0.75 * hi)], [3.6, r(0.7 * hi)], [4.5, r(lo)], [5.2, r(lo)]]; }
    e.muscles.target = ['core', 'hip_flexors', 'ant_deltoid_r', 'ant_deltoid_l']; e.muscles.synergist = e.muscles.synergist.filter((x) => x !== 'hip_flexors').concat(['obliques_r', 'obliques_l']);
    const tr = e.kinematics.find((k) => k.measure === 'Trunk rotation'); tr.measure = 'Knee extension'; tr.norm = 'Knees bent about 90-100 degrees when tucked, nearly straight with the legs out (clinical opinion)'; tr.sources = [];
    m.guides = (m.guides || []).filter((g) => g.from == null || g.to <= 5.2);
  } });

add('decline-cross-sit-up', { id: 'dumbbell-decline-overhead-sit-up', name: 'Dumbbell Decline Overhead Sit-up', url: GV + 'videos/14325-dumbbell-decline-overhead-sit-up.html',
  aliases: ['Decline sit-up with dumbbell overhead', 'Weighted decline overhead sit-up', 'Decline arms-overhead dumbbell sit-up'], equipment: ['Dumbbell', 'Decline bench (slant board with ankle roller)'], difficulty: 'Advanced',
  cues: { lie: 'Lie on the decline bench with the feet hooked under the roller. Hold one dumbbell by its ends with both hands, arms straight overhead, angled up past the face.',
    up: 'Curl the chin and chest up, then sit up toward the thighs, keeping the arms straight and the dumbbell overhead.', top: 'Pause at the top with the dumbbell held above the head, arms by the ears.',
    down: 'Roll down slowly, keeping the arms fixed, until the shoulder blades touch the pad.', rest: 'Brace and repeat.' },
  mistakes: [['Swinging the arms forward to throw the body up', 'Keep the arms fixed overhead; the trunk does the work.'], ['Letting the dumbbell drop toward the face', 'Lock the elbows and hold the dumbbell over the head.'], ['Dropping back fast', 'Lower for about 2-3 s.'], ['Pulling with the hip flexors only, back flat', 'Curl the spine up one segment at a time.']],
  edit: (m, e) => { e.muscles.stabilizer = Array.from(new Set([...(e.muscles.stabilizer || []), 'ant_deltoid_r', 'ant_deltoid_l', 'triceps_r', 'triceps_l', 'serratus_r', 'serratus_l'])); for (const k of ['ant_deltoid_r', 'ant_deltoid_l', 'triceps_r', 'triceps_l', 'serratus_r', 'serratus_l']) m.activation[k] = [[0, 0.3], [2.4, 0.4], [5.5, 0.35], [6.4, 0.3]]; e.safety.cautions = [...e.safety.cautions, 'Hold the dumbbell firmly by both ends; use a light weight and never let it travel over the face.']; } });

add('dumbbell-front-raise', { id: 'dumbbell-kneeling-low-fly', name: 'Dumbbell Kneeling Low Fly', url: GV + 'videos/22916-dumbbell-kneeling-low-fly-male.html',
  aliases: ['Tall-kneeling dumbbell low-to-high fly', 'Kneeling dumbbell upward fly', 'Kneeling low fly'], bodyPart: 'Chest (upper pectorals)', secondary: ['Shoulders (front deltoid)', 'Core'], equipment: ['Dumbbell', 'Mat'],
  cues: { setup: 'Kneel tall on a mat, knees under the hips, glutes squeezed. Dumbbells low and a little out to the sides, palms facing forward, elbows soft.',
    raise: 'Sweep both arms forward, up and in, palms up, until the dumbbells meet in front of the upper chest.', top: 'Squeeze the chest for a moment with the hands at chest height, elbows soft.',
    lower: 'Open the arms back down and out along the same arc in about 2 s.', reset: 'Dumbbells low by the hips; repeat.' },
  mistakes: [['Leaning back to swing the weight', 'Kneel tall with the glutes and abs braced.'], ['Bending the elbows into a curl', 'Keep the same soft elbow bend.'], ['Raising above the shoulders', 'Stop with the hands at about upper-chest height.'], ['Sitting back onto the heels', 'Keep the hips over the knees.']],
  edit: (m, e) => {
    const act = m.activation, ad = act.ant_deltoid_r;
    e.muscles = { target: ['pec_r', 'pec_l', 'ant_deltoid_r', 'ant_deltoid_l'], synergist: ['biceps_r', 'biceps_l', 'serratus_r', 'serratus_l'], stabilizer: ['core', 'glute_max_r', 'glute_max_l', 'spinal_extensors_r', 'spinal_extensors_l'] };
    const sc = (k) => ad.map(([t, v]) => [t, +(v * k).toFixed(2)]);
    m.activation = { pec_r: sc(1), pec_l: sc(1), ant_deltoid_r: sc(0.9), ant_deltoid_l: sc(0.9), biceps_r: sc(0.4), biceps_l: sc(0.4), serratus_r: sc(0.45), serratus_l: sc(0.45), core: sc(0.4), glute_max_r: sc(0.3), glute_max_l: sc(0.3), spinal_extensors_r: sc(0.3), spinal_extensors_l: sc(0.3) };
    e.muscleNotes = { pec_r: 'Main mover: horizontal adduction and flexion lift the arm up and in (clavicular head emphasis; clinical opinion).', pec_l: 'Main mover (clavicular head emphasis; clinical opinion).', ant_deltoid_r: 'Flexes the shoulder through the upward arc (clinical opinion).', ant_deltoid_l: 'Flexes the shoulder through the upward arc (clinical opinion).' };
    const sf = e.kinematics.find((k) => k.measure.startsWith('Shoulder flexion')); sf.norm = 'From the arms low and out at about 25 degrees to about 75-85 degrees of flexion in front of the chest (clinical opinion)';
    e.kinematics.find((k) => k.measure === 'Grip').norm = 'Palms forward and up (supinated) through the arc (clinical opinion)';
    e.kinematics.find((k) => k.measure === 'Trunk').norm = 'Tall kneeling, hips over the knees (clinical opinion)';
  } });

add('dumbbell-pronate-grip-triceps-extension', { id: 'dumbbell-lying-elbow-press', name: 'Dumbbell Lying Elbow Press', url: GV + 'videos/22771-dumbbell-lying-elbow-press.html',
  aliases: ['Dumbbell Tate press', 'Tate press', 'Elbows-out dumbbell triceps press', 'Lying elbow-out extension'],
  cues: { setup: 'Lie on a flat bench, feet flat. Hold the dumbbells over the chest with an overhand grip, palms toward the feet, handles in one line.',
    lower: 'Bend the elbows and let them flare out to the sides, folding the forearms in until the inner ends of the dumbbells nearly touch the chest.', bottom: 'Pause just above the chest; keep the wrists firm.',
    press: 'Straighten the elbows to press the dumbbells back up over the chest, squeezing the triceps.', top: 'Arms straight, dumbbells over the chest; repeat.' },
  mistakes: [['Turning it into a bench press', 'Let the elbows flare and bend; the upper arms do not drive the weight.'], ['Dropping the dumbbells onto the chest', 'Lower slowly and stop just above the chest.'], ['Wrists bending back', 'Keep the wrists straight and the grip firm.'], ['Going too heavy', 'Use light to moderate dumbbells you can control at the elbows.']],
  edit: (m, e) => { e.kinematics.find((k) => k.measure === 'Upper arm angle').norm = 'From vertical at the top to about 50-60 degrees out to the side at the bottom, elbows flared (clinical opinion)'; e.kinematics.find((k) => k.measure === 'Dumbbell clearance').norm = 'Inner dumbbell ends stop just above the chest (common coaching)'; e.muscles.lengthened = []; } });

add('cable-forearm-pronation', { id: 'dumbbell-lying-pronation-on-floor', name: 'Dumbbell Lying Pronation on Floor', url: GV + 'videos/14641-dumbbell-lying-pronation-on-floor.html',
  aliases: ['Lying dumbbell forearm pronation', 'Supine dumbbell pronation', 'Floor forearm pronation with dumbbell'], equipment: ['Dumbbell', 'Mat'],
  cues: { setup: 'Lie on your back on the mat, knees bent and feet flat. Right upper arm resting on the floor beside the body, elbow bent so the forearm points straight up; dumbbell in the hand, palm turned toward your head.',
    turn: 'Keeping the elbow and upper arm still on the floor, turn the forearm so the palm rotates through facing in to facing your feet.', hold: 'Pause with the palm turned fully down toward the feet.',
    return: 'Turn slowly back to the start.', reset: 'Relax the grip a moment and repeat; switch arms each set.' },
  mistakes: [['Lifting the elbow off the floor', 'Keep the upper arm resting on the floor; only the forearm turns.'], ['Rotating the whole shoulder', 'Keep the forearm vertical and turn it about its own axis.'], ['Going too heavy', 'Use a light dumbbell, or hold it nearer one end for more leverage.'], ['Rushing the return', 'About 2 s back to the start.']],
  edit: (m, e) => { const c = e.kinematics.find((k) => k.measure === 'Cable'); c.measure = 'Elbow'; c.norm = 'Elbow bent about 90 degrees, upper arm resting on the floor (common coaching)'; c.sources = [];
    const f = e.kinematics.find((k) => k.measure === 'Forearm support'); f.norm = 'Upper arm on the floor; the forearm stays vertical (common coaching)';
    m.checks.stillJoints = ['elbow_r', 'wrist_r']; } });

module.exports = { E };
if (require.main === module) for (const [model, o] of E) if (!want.size || want.has(o.id)) { mk(model, o); console.log('meta', o.id); }
