// Batch 8 package b8-46: meta specs. `node build/families/b8-46-specs.js [id ...]` (re)writes build/meta/<id>.json from
// the closest existing module's meta (see b8-46-meta.js derive). The authors then fill the measured kinematics.
const { derive, write, both, addMuscle, moveMuscle } = require('./b8-46-meta');
const S = [];
const add = (src, o) => S.push([src, o]);

add('dumbbell-prone-incline-curl', {
  id: 'dumbbell-prone-incline-twist-curl', name: 'Dumbbell Prone Incline Twist Curl', url: '',
  aliases: ['Prone incline supinating curl', 'Chest-supported twist curl', 'Incline prone hammer-to-supinated curl'],
  interp: 'authored as the prone incline curl starting from a neutral (palms-in) grip and turning the palms up during the curl',
  cues: ['Set the back pad to about 45 degrees. Lie chest-down on it with the chin just over the top, feet on the floor behind, arms hanging straight down, palms facing each other.',
    'Breathe out and curl both dumbbells toward the shoulders, turning the palms up (little fingers lead the twist) as they rise; the upper arms stay vertical.',
    'Squeeze at the top with the palms facing you; chest stays on the pad.',
    'Breathe in and lower slowly, turning the palms back to face each other as the arms straighten.',
    'Arms hanging straight down, palms in, repeat.'],
  mistakes: [['Turning the wrists only at the top', 'Turn the forearms smoothly through the whole curl.'], ['Elbows swinging forward as the weight rises', 'Keep the upper arms vertical; only the forearms move.'], ['Lifting the chest off the pad', 'Keep the chest and hips against the pad.'], ['Half reps at the bottom', 'Straighten the arms fully each rep.']],
  mod: (m) => { m.exercise.muscleNotes.biceps_r = 'Prime mover: bends the elbow and supinates the forearm, so the twist from palms-in to palms-up adds its second job (biceps is a strong supinator).'; m.guides[0].label = 'Dumbbells curl up and twist from straight below the shoulders'; },
});

add('dumbbell-lying-biceps-curl', {
  id: 'dumbbell-lying-wide-curl', name: 'Dumbbell Lying Wide Curl', url: '',
  aliases: ['Lying wide-arm dumbbell curl', 'Supine wide curl', 'Flat bench wide lying curl'],
  interp: 'authored as the supine flat-bench curl with the upper arms hanging out wide to the sides (well abducted) below the bench line',
  cues: ['Lie on your back on a flat bench, feet flat on the floor. Let the arms hang down and well out to the sides below the bench, palms up toward the ceiling.',
    'Breathe out and curl the dumbbells up toward the shoulders; the upper arms stay out wide where they hang.',
    'Squeeze at the top; shoulders stay on the bench.',
    'Breathe in and lower slowly until the arms are straight again, out to the sides.',
    'Pause briefly in the stretch, then repeat.'],
  mistakes: [['Letting the elbows drift in toward the body', 'Keep the upper arms out wide; only the forearms move.'], ['Lifting the elbows up toward the ceiling', 'Keep the upper arms hanging below the bench line.'], ['Arching the back off the bench', 'Keep the hips and shoulders on the pad, feet planted.'], ['Going too heavy for the stretched position', 'Use a lighter dumbbell than for a standing curl.']],
  mod: (m) => { m.guides[0].label = 'Dumbbells curl up from out wide below the bench'; },
});

const TWF = (incline) => ({
  aliases: incline ? ['Incline twisting dumbbell fly', 'Incline twist flye', 'Incline fly with a twist'] : ['Twisting dumbbell fly', 'Flat twist fly', 'Dumbbell fly with a twist'],
  interp: `authored on a ${incline ? '30-degree incline' : 'flat'} bench: palms toward the feet with the handles in line at the top, the hands turning to face each other early in the opening and palms up in the stretch (the twist), the reverse on the way up`,
  cues: [`${incline ? 'Set the back pad to 30 degrees, glutes in the crease, upper back and head on the pad' : 'Lie on a flat bench'}, feet planted; dumbbells over the ${incline ? 'upper ' : ''}chest with the palms toward the feet and the handles in line, elbows softly bent.`,
    'Breathe in and open the arms in a wide arc, turning the palms to face each other and then up toward the ceiling; keep the elbow bend fixed.',
    'Stop when the upper arms are about level with the bench and the chest is stretched; palms face the ceiling.',
    'Breathe out and hug the dumbbells back up along the same arc, turning the palms toward the feet again near the top.',
    'Squeeze the chest at the top with the inner ends of the dumbbells close but not touching; repeat.'],
  mistakes: [['Turning the fly into a press (elbows bending and straightening)', 'Fix a soft bend in the elbows and keep it all the way down and up.'], ['Twisting with the wrists only', 'Let the whole forearm and upper arm turn smoothly through the arc; keep the wrists straight.'], ['Lowering too far', 'Stop when the upper arms are about level with the bench.'], ['Too heavy a weight', 'Use a much lighter dumbbell than for a press.']],
  mod: (m) => { m.exercise.kinematics.find((k) => k.measure.startsWith('Grip')).norm = 'Palms toward the feet at the top, turning to palms up in the stretch (the twist; clinical opinion, as the decline twist fly in this library)'; m.guides[0].label = 'Wide arc with a twist, elbows fixed'; },
});
add('dumbbell-fly', Object.assign(TWF(false), { id: 'dumbbell-twisted-fly', name: 'Dumbbell Twisted Fly', url: '' }));
add('incline-dumbbell-fly', Object.assign(TWF(true), { id: 'dumbbell-incline-twisted-flyes', name: 'Dumbbell Incline Twisted Flyes', url: '' }));

add('hyght-dumbbell-fly', {
  id: 'dumbbell-seated-hyght-fly', name: 'Dumbbell Seated Hyght Fly', url: '',
  aliases: ['Seated Hyght fly', 'Seated palms-up V raise', 'Upright supinated V fly'],
  bodyPart: 'Shoulders (front and middle deltoid)', secondaryBodyParts: ['Upper chest (clavicular pectoralis)', 'Upper trapezius and serratus anterior', 'Biceps'],
  interp: 'authored seated on an adjustable bench with the back pad near upright (80 degrees): palms up, arms from out to the sides at shoulder level up and in to a V overhead, in front of the face',
  cues: ['Back pad near upright, glutes in the crease, feet planted; arms out to the sides at shoulder level, elbows softly bent, palms turned up.',
    'Breathe out and sweep the dumbbells up and in, keeping the palms up, until they meet overhead a little in front of the face in a V.',
    'Dumbbells together overhead; squeeze the shoulders for a two-count without shrugging.',
    'Breathe in and open the arms back out along the same arc, palms still up, to shoulder level.',
    'Arms wide at shoulder level; start the next rep without bouncing.'],
  labels: ['Arms out wide, palms up', 'Sweep up and in', 'Squeeze overhead', 'Open back out', 'Arms wide'],
  mistakes: [['Turning the palms to face each other', 'Keep the palms up all the way; the turned-up hands make the V shape.'], ['Bending the elbows more to press the weight', 'Hold the same soft bend; it is a raise, not a press.'], ['Shrugging as the hands meet', 'Keep the shoulders down away from the ears.'], ['Arching the low back off the pad', 'Keep the back on the pad and the ribs down; use lighter dumbbells.']],
  mod: (m) => {
    moveMuscle(m, 'pec_r', 'synergist'); moveMuscle(m, 'pec_l', 'synergist'); m.exercise.muscles.lengthened = [];
    addMuscle(m, 'target', 'lat_deltoid_r', 'ant_deltoid_r', 0.9); addMuscle(m, 'target', 'lat_deltoid_l', 'ant_deltoid_l', 0.9);
    addMuscle(m, 'synergist', 'upper_traps_r', 'serratus_r', 1); addMuscle(m, 'synergist', 'upper_traps_l', 'serratus_l', 1);
    Object.assign(m.exercise.muscleNotes, { ant_deltoid_r: 'Prime mover: raises the arms forward and up with the palms turned up (external rotation).', ant_deltoid_l: 'Prime mover: raises the arms forward and up with the palms turned up (external rotation).', lat_deltoid_r: 'Lifts the arms from out to the sides up overhead.', lat_deltoid_l: 'Lifts the arms from out to the sides up overhead.', upper_traps_r: 'Rotates and lifts the shoulder blade as the arms go overhead.', upper_traps_l: 'Rotates and lifts the shoulder blade as the arms go overhead.', pec_r: 'The upper (clavicular) fibres help bring the arms up and in.', pec_l: 'The upper (clavicular) fibres help bring the arms up and in.' });
    m.guides[0].label = 'Sweep up and in to a V overhead'; m.exercise.mechanics = 'Isolation (shoulder elevation)';
  },
});

add('dumbbell-prone-w-raise', {
  id: 'dumbbell-rear-delt-fly-45-degrees', name: 'Dumbbell Rear Delt Fly (45 degrees)', url: '',
  aliases: ['Chest-supported rear delt fly', 'Incline prone reverse fly', '45-degree incline rear delt raise'],
  bodyPart: 'Shoulders (posterior deltoid)', secondaryBodyParts: ['Upper back (rhomboids, middle trapezius)', 'Rotator cuff (infraspinatus, teres minor)'],
  mechanics: 'Isolation (shoulder horizontal abduction)', plane: 'Transverse',
  interp: 'authored lying chest-down on a 45-degree incline bench; the arms hang with the palms facing in and sweep out to the sides with soft elbows until about level with the back',
  cues: ['Set the back pad to 45 degrees. Straddle the seat and lie chest-down, chin just over the top, balls of the feet on the floor. Arms hang straight down, palms facing in, elbows soft.',
    'Breathe out and sweep both arms out to the sides in a wide arc, leading with the elbows, until they are about level with the back.',
    'Squeeze the back of the shoulders and the shoulder blades for a moment; chest stays on the pad.',
    'Breathe in and lower the arms slowly along the same arc.',
    'Arms hanging under the shoulders; brief pause, then repeat.'],
  labels: ['Chest on the pad, arms hanging', 'Sweep out', 'Squeeze', 'Lower slowly', 'Pause'],
  mistakes: [['Bending the elbows and rowing', 'Keep a soft, fixed bend; the arms sweep out, they do not pull back.'], ['Lifting the chest off the pad', 'Keep the chest on the pad; only the arms move.'], ['Shrugging toward the ears', 'Keep the neck long and the shoulders down.'], ['Swinging heavy dumbbells', 'Use light dumbbells and a slow lowering.']],
  kin: [['Horizontal abduction', 'Arms from hanging to about level with the back; a neutral grip suits the posterior deltoid (Schoenfeld 2013).', ['schoenfeld2013']], ['Elbow flexion', 'Soft and fixed, about 10-20 degrees (clinical opinion)'], ['Grip', 'Neutral, palms facing in while hanging (clinical opinion)'], ['Bench angle', '45-degree back pad, chest supported (clinical opinion)'], ['Tempo', 'About 1.4 s out, 0.6 s squeeze, 2 s down (clinical opinion)']],
  mod: (m) => {
    for (const s of ['r', 'l']) { moveMuscle(m, `post_deltoid_${s}`, 'target'); moveMuscle(m, `infraspinatus_${s}`, 'synergist'); moveMuscle(m, `rhomboids_midtrap_${s}`, 'synergist'); }
    m.exercise.muscles.target = m.exercise.muscles.target.filter((x) => !/infraspinatus|rhomboids/.test(x));
    for (const s of ['r', 'l']) { const a = m.activation[`post_deltoid_${s}`], b = m.activation[`rhomboids_midtrap_${s}`]; m.activation[`post_deltoid_${s}`] = b.map(([t, v]) => [t, v]); m.activation[`rhomboids_midtrap_${s}`] = a.map(([t, v]) => [t, +Math.min(1, v * 1.1).toFixed(3)]); }
    const n = 'Prime mover: draws the arm out and back (horizontal abduction) with the chest supported; a neutral grip suits it (Schoenfeld 2013).';
    Object.assign(m.exercise.muscleNotes, { post_deltoid_r: n, post_deltoid_l: n, rhomboids_midtrap_r: 'Squeeze the shoulder blades together at the top.', rhomboids_midtrap_l: 'Squeeze the shoulder blades together at the top.' });
    if (!m.exercise.sources.find((s) => s.id === 'schoenfeld2013')) m.exercise.sources.push(require('./b8-46-meta').src('schoenfeld2013'));
    m.guides[0].label = 'Arms sweep out to the sides';
  },
});

add('dumbbell-rear-delt-fly', {
  id: 'dumbbell-rotation-reverse-fly', name: 'Dumbbell Rotation Reverse Fly', url: '',
  aliases: ['Rotating reverse fly', 'Bent-over reverse fly with rotation', 'Pronated-to-neutral rear delt fly'],
  interp: 'authored as the bent-over reverse fly starting with the palms facing back (handles in line) and rotating the forearms through the sweep so the palms face the floor, thumbs toward the head, at the top',
  cues: ['Feet hip width, knees soft, hinge at the hips until the trunk is nearly parallel to the floor with a flat back. Dumbbells hang under the shoulders, palms facing back, handles in line.',
    'Breathe out and sweep the arms out to the sides with soft elbows, rotating the hands so the thumbs turn toward your head as the arms rise.',
    'Arms about level with the back, palms facing the floor; squeeze the shoulder blades together briefly.',
    'Lower slowly back under the shoulders, rotating the palms back to face behind you; keep the trunk still.',
    'Stay in the hinge, reset and repeat.'],
  mistakes: [['Rising out of the hinge', 'Keep the trunk nearly parallel to the floor; rest if the back rounds.'], ['Rotating only at the top', 'Turn the hands smoothly through the whole sweep.'], ['Bending the elbows and rowing', 'Keep a soft, fixed elbow; the arms sweep out.'], ['Shrugging', 'Lead with the elbows and keep the shoulders away from the ears.']],
  mod: (m) => { m.exercise.kinematics.find((k) => k.measure.startsWith('Grip')).norm = 'Palms back (pronated) at the bottom, rotating to palms down with the thumbs toward the head at the top (clinical opinion)'; m.guides[0].label = 'Arms sweep out while the hands rotate'; },
});

add('dumbbell-alternate-shoulder-press', {
  id: 'dumbbell-half-kneeling-filly-press', name: 'Dumbbell Half Kneeling Filly Press', url: '',
  aliases: ['Half-kneeling alternating dumbbell press', 'Filly press (half kneeling)', 'Half-kneeling one-up one-down press'],
  equipment: ['Dumbbell', 'Mat (knee pad)'], secondaryBodyParts: ['Triceps', 'Core (anti-lateral flexion)', 'Glutes (half-kneeling hip)'],
  interp: 'authored half kneeling (right knee down on a pad, left foot forward), both dumbbells racked at the shoulders; one arm presses while the other holds at the shoulder, then the other arm (the filly press)',
  phases: [
    ['setup', 'Both dumbbells at the shoulders', 0.7, 'natural', 'Half kneel on a pad: right knee down under the hip, left foot flat in front, both knees about 90 degrees, trunk tall. Both dumbbells at the shoulders, palms forward.'],
    ['pressR', 'Right arm presses', 1.5, 'exhale', 'Squeeze the down-side glute, brace and press the right dumbbell straight up while the left stays at the shoulder.'],
    ['topR', 'Right arm overhead', 0.3, 'hold', 'Right arm nearly straight over the shoulder, ribs down, no lean.'],
    ['lowerR', 'Right arm lowers', 1.8, 'inhale', 'Lower the right dumbbell back to the shoulder under control.'],
    ['switch', 'Both at the shoulders', 0.6, 'natural', 'Both dumbbells at the shoulders; stay tall.'],
    ['pressL', 'Left arm presses', 1.5, 'exhale', 'Press the left dumbbell straight up while the right holds at the shoulder.'],
    ['topL', 'Left arm overhead', 0.3, 'hold', 'Left arm nearly straight overhead; the trunk stays square and still.'],
    ['lowerL', 'Left arm lowers', 1.8, 'inhale', 'Lower the left dumbbell back to the shoulder.'],
    ['reset', 'Both at the shoulders', 0.5, 'natural', 'Reset tall and repeat.']],
  mistakes: [['Leaning away from the pressing arm', 'Brace the trunk and squeeze the down-side glute; stay stacked over the knee.'], ['Letting the resting dumbbell drift down', 'Keep the other dumbbell at the shoulder the whole time.'], ['Arching the low back', 'Ribs down and glute tight; press only as high as you can without arching.'], ['Pressing forward of the head', 'Press straight up over the shoulder.']],
  kin: [['Stance', 'Half kneeling, both knees about 90 degrees, down thigh vertical (clinical opinion)'], ['Shoulder elevation', 'From about 80-90 degrees (dumbbell at the shoulder) to about 160-170 degrees overhead (clinical opinion)'], ['Elbow flexion', 'From about 90 degrees to nearly straight (clinical opinion)'], ['Opposite arm', 'Holds at the shoulder while the other presses (the filly pattern; clinical opinion)'], ['Tempo', 'About 1.5 s up, 0.3 s at the top, 1.8 s down per arm (clinical opinion)']],
  mod: (m) => {
    for (const id of ['glute_max_r', 'glute_max_l', 'glute_med_r', 'glute_med_l']) m.exercise.muscles.stabilizer.push(id), m.activation[id] = m.activation.core.map(([t, v]) => [t, +Math.min(1, v * 1.1).toFixed(3)]);
    m.exercise.muscleNotes.glute_max_r = 'The down-side glute squeezes to keep the hip open and the pelvis stacked under the trunk.';
    m.exercise.muscleNotes.obliques_r = m.exercise.muscleNotes.obliques_l = 'Resist the side bend toward or away from the pressing arm (anti-lateral flexion).';
    m.checks.measure = { name: 'kneeFlexion', min: 70, max: 110 };
    m.props = [];
  },
});

add('dumbbell-front-raise-shoulders-press-combo', {
  id: 'dumbbell-standing-hammer-curl-to-press', name: 'Dumbbell Standing Hammer Curl to Press', url: '',
  aliases: ['Hammer curl and press', 'Neutral-grip curl to overhead press', 'Dumbbell hammer curl press combo'],
  bodyPart: 'Shoulders (anterior and middle deltoid)', secondaryBodyParts: ['Biceps and brachioradialis', 'Triceps', 'Upper trapezius'],
  mechanics: 'Compound combo (hammer curl, then a neutral-grip overhead press)',
  interp: 'authored standing with a neutral (palms-in) grip throughout: hammer curl to the shoulders, press overhead, lower to the shoulders, uncurl',
  phases: [
    ['setup', 'Dumbbells at the sides', 0.5, 'natural', 'Stand tall, feet hip width, knees soft. Dumbbells at the sides, palms facing in.'],
    ['curl', 'Hammer curl', 1.3, 'exhale', 'Curl both dumbbells to the front of the shoulders with the palms facing in, elbows by the sides.'],
    ['press', 'Press overhead', 1.3, 'exhale', 'Keep the palms facing in and press both dumbbells straight up to nearly straight arms.'],
    ['top', 'Overhead', 0.3, 'hold', 'Arms long overhead, biceps by the ears, ribs down.'],
    ['lower', 'Back to the shoulders', 1.6, 'inhale', 'Lower the dumbbells back to the front of the shoulders under control.'],
    ['return', 'Uncurl', 1.4, 'inhale', 'Uncurl slowly until the arms hang at the sides again, palms in.']],
  mistakes: [['Swinging the curl with the hips', 'Stand tall and keep the elbows by the sides during the curl.'], ['Arching the back in the press', 'Brace, ribs down, squeeze the glutes; press straight up.'], ['Turning the palms forward', 'Keep the neutral grip (palms facing in) from the hang to overhead.'], ['Dropping out of the press', 'Lower to the shoulders under control before uncurling.']],
  kin: [['Elbow flexion', 'From nearly straight to about 130-145 degrees in the curl, nearly straight overhead (clinical opinion)'], ['Shoulder elevation (press)', 'From about 30-45 degrees (dumbbells at the shoulders, elbows forward) to about 160-170 degrees overhead (clinical opinion)'], ['Grip', 'Neutral, palms facing in throughout (clinical opinion; Coratella 2023 compared curl grips).', ['coratella2023']], ['Trunk', 'Upright, knees soft (clinical opinion)'], ['Tempo', 'Curl 1.3 s, press 1.3 s, lower 1.6 s, uncurl 1.4 s (clinical opinion)']],
  mod: (m) => {
    addMuscle(m, 'target', 'biceps_r', 'triceps_r', 1); addMuscle(m, 'target', 'biceps_l', 'triceps_l', 1);
    m.exercise.muscleNotes.biceps_r = m.exercise.muscleNotes.biceps_l = 'Bends the elbow in the hammer curl, with the brachioradialis (forearm) working hard in the neutral grip (Coratella 2023).';
    m.exercise.muscleNotes.forearm_flexors_r = m.exercise.muscleNotes.forearm_flexors_l = 'Grip; the brachioradialis helps the hammer curl.';
    for (const s of ['r', 'l']) moveMuscle(m, `pec_${s}`, 'stabilizer');
    if (!m.exercise.sources.find((x) => x.id === 'coratella2023')) m.exercise.sources.push(require('./b8-46-meta').src('coratella2023'));
    m.guides[0].label = 'Hammer curl to the shoulders';
  },
});

add('flutter-kicks', {
  id: 'weighted-dumbbell-flutter-kick', name: 'Weighted Dumbbell Flutter Kick', url: '',
  aliases: ['Dumbbell flutter kicks', 'Flutter kicks holding a dumbbell overhead', 'Weighted lying flutter kick'],
  equipment: ['Dumbbell', 'Exercise mat (optional)'], secondaryBodyParts: ['Core', 'Shoulders (isometric hold)'], difficulty: 'Intermediate',
  interp: 'authored lying on the back holding one dumbbell by its ends in both hands with straight arms over the chest while the legs flutter',
  cues: ['Lie flat, legs straight and together. Hold one dumbbell by its ends with both hands, arms straight up over the chest.',
    'Brace and lift both heels a little off the mat; low back stays down and the dumbbell stays over the chest.',
    'Kick small and fast, one leg up as the other goes down; knees long, toes pointed. Keep breathing.',
    'Bring the legs together and lower them to the mat under control; arms stay up.',
    'Rest briefly and repeat the set.'],
  mistakes: [['Low back arching off the mat', 'Press the low back down; raise the legs a little higher if it lifts.'], ['Letting the dumbbell drift toward the face', 'Keep the arms vertical, the dumbbell over the chest.'], ['Big slow scissors instead of flutters', 'Small, quick kicks from the hips with long knees.'], ['Holding the breath', 'Breathe steadily through the kicks.']],
  mod: (m) => {
    m.checks.plantedContacts = [];
    addMuscle(m, 'stabilizer', 'ant_deltoid_r', 'obliques_r', 1); addMuscle(m, 'stabilizer', 'ant_deltoid_l', 'obliques_l', 1);
    addMuscle(m, 'stabilizer', 'triceps_r', 'obliques_r', 0.8); addMuscle(m, 'stabilizer', 'triceps_l', 'obliques_l', 0.8);
    Object.assign(m.exercise.muscleNotes, { ant_deltoid_r: 'Holds the straight arms and the dumbbell over the chest.', ant_deltoid_l: 'Holds the straight arms and the dumbbell over the chest.', triceps_r: 'Keeps the elbows straight under the dumbbell.', triceps_l: 'Keeps the elbows straight under the dumbbell.' });
    m.exercise.safety.cautions.unshift('Hold a dumbbell you can keep safely over the chest; set it down beside you before resting.');
  },
});

add('medicine-ball-crunch', {
  id: 'dumbbell-crunch-hold-with-legs-off', name: 'Dumbbell Crunch Hold with Legs Off', url: '',
  aliases: ['Weighted crunch hold, legs up', 'Dumbbell tabletop crunch hold', 'Isometric dumbbell crunch with legs raised'],
  equipment: ['Dumbbell', 'Mat'], difficulty: 'Intermediate', mechanics: 'Isometric (trunk flexion hold, hips held flexed)',
  interp: 'authored supine with the legs off the floor in a tabletop (hips and knees about 90 degrees), one dumbbell held by its ends over the chest on straight arms; curl up and hold the crunch, then lower',
  phases: [
    ['setup', 'Legs up, dumbbell up', 0.8, 'natural', 'Lie on your back, lift the legs into a tabletop (hips and knees about 90 degrees). Hold one dumbbell by its ends with straight arms over the chest.'],
    ['up', 'Curl up', 1.0, 'exhale', 'Breathe out and curl the head and shoulders up, reaching the dumbbell toward the ceiling.'],
    ['hold', 'Hold the crunch', 3.0, 'natural', 'Hold the curled position with short breaths; low back pressed down, legs still.'],
    ['down', 'Lower with control', 1.4, 'inhale', 'Lower the shoulder blades, then the head; legs stay up.'],
    ['reset', 'Reset', 0.8, 'natural', 'Rest briefly with the legs and the dumbbell up; repeat.']],
  mistakes: [['Letting the legs drop or swing', 'Keep the hips and knees at about 90 degrees and still.'], ['Holding the breath', 'Take short breaths through the hold.'], ['Low back lifting off the mat', 'Press the low back down; curl only until the shoulder blades clear.'], ['Letting the dumbbell drift over the face', 'Arms stay vertical to the trunk, dumbbell over the chest.']],
  kin: [['Upper trunk', 'About 25-45 degrees off the mat (clinical opinion); crunches excite the rectus abdominis (Escamilla 2006)', ['escamilla2006']], ['Lumbar', 'Low back stays on the mat (Escamilla 2006)'], ['Arms', 'Straight, perpendicular to the trunk, holding the dumbbell by its ends (standard technique)'], ['Hips and knees', 'Tabletop: hips and knees about 90 degrees, feet off the floor (standard setup)'], ['Tempo', 'Curl 1 s, hold 3 s, lower 1.4 s (clinical opinion)']],
  mod: (m) => {
    m.checks.plantedContacts = []; m.checks.stillJoints = ['pelvis'];
    addMuscle(m, 'synergist', 'hip_flexors_r', 'core', 0.6); addMuscle(m, 'synergist', 'hip_flexors_l', 'core', 0.6);
    m.exercise.muscleNotes.hip_flexors_r = m.exercise.muscleNotes.hip_flexors_l = 'Hold the legs up in the tabletop (clinical opinion).';
    m.exercise.muscleNotes.core = 'Rectus abdominis holds the curled trunk (Escamilla 2006); the dumbbell over the chest adds load.';
    m.exercise.safety.cautions = m.exercise.safety.cautions.map((c) => c.replace('Hold the ball securely so it cannot fall on the face.', 'Hold the dumbbell securely by its ends so it cannot fall on the face.'));
    m.exercise.safety.progressions = ['Heavier dumbbell.', 'Longer holds.', 'Straighten the legs more.']; m.exercise.safety.regressions = ['Feet on the floor.', 'No weight.'];
    m.exercise.safety.modify = ['Neck strain: lighter dumbbell, smaller curl.'];
    m.guides[0] = { id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 1.8, label: 'Dumbbell rises toward the ceiling' };
    m.camera.default = 'threeQuarter';
  },
});

add('medicine-ball-crunch', {
  id: 'dumbbell-crunch-up', name: 'Dumbbell Crunch-up', url: '',
  aliases: ['Dumbbell reach crunch', 'Straight-arm dumbbell crunch', 'Weighted crunch-up'],
  equipment: ['Dumbbell', 'Mat'],
  interp: 'authored supine with the knees bent and the feet flat, one dumbbell held by its ends over the chest on straight arms; curl up pushing the dumbbell toward the ceiling, lower with control',
  cues: ['Lie on your back, knees bent, feet flat; hold one dumbbell by its ends with the arms straight over the chest.',
    'Breathe out and curl the head and shoulders up, pushing the dumbbell up toward the ceiling.',
    'Squeeze the abs; low back stays on the mat.',
    'Breathe in and lower the shoulder blades, then the head.',
    'Rest briefly with the arms still up; repeat.'],
  labels: ['Lie, dumbbell up', 'Curl up', 'Squeeze', 'Lower with control', 'Reset'],
  mistakes: [['Swinging the dumbbell forward to sit up', 'Keep the arms vertical to the trunk; the abs lift you.'], ['Lifting the low back', 'Curl only until the shoulder blades clear the mat.'], ['Tucking the chin hard', 'Keep a fist of space between chin and chest.'], ['Bending the elbows', 'Arms long and locked.']],
  mod: (m) => {
    m.exercise.kinematics[2].norm = 'Straight, perpendicular to the trunk, holding the dumbbell by its ends (standard technique)';
    m.exercise.muscleNotes.core = 'Rectus abdominis curls the trunk (Escamilla 2006); the dumbbell held over the chest adds load.';
    m.exercise.safety.cautions = m.exercise.safety.cautions.map((c) => c.replace('Hold the ball securely so it cannot fall on the face.', 'Hold the dumbbell securely by its ends so it cannot fall on the face.'));
    m.exercise.safety.progressions = ['Heavier dumbbell.', 'Dumbbell crunch hold with the legs off the floor.']; m.exercise.safety.modify = ['Neck strain: lighter dumbbell, smaller curl.'];
    m.guides[0] = { id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 1.8, label: 'Dumbbell rises toward the ceiling' };
    m.camera.default = 'threeQuarter';
  },
});

add('dumbbell-russian-twist-with-legs-floor-off', {
  id: 'dumbbell-seated-tuck-twisting-crunch-on-floor', name: 'Dumbbell Seated Tuck Twisting Crunch on Floor', url: '',
  aliases: ['Dumbbell seated tuck crunch with twist', 'Weighted seated knee tuck and twist', 'Seated twisting tuck-up with dumbbell'],
  bodyPart: 'Waist (abdominals and obliques)', secondaryBodyParts: ['Hip flexors', 'Obliques'], mechanics: 'Compound core (trunk flexion with rotation, hip flexion)', plane: 'Multiplanar', difficulty: 'Intermediate',
  interp: 'authored seated on the floor, leaning back with the feet off the floor, one dumbbell held by its ends at the chest: the knees tuck in while the trunk comes up to meet them and turns the dumbbell to one side, then the legs extend and the trunk leans back again; alternate sides',
  phases: [
    ['setup', 'Lean back, legs long', 0.6, 'natural', 'Sit on the floor, lean back with a long spine, legs extended with the heels off the floor. Hold one dumbbell by its ends in front of the chest.'],
    ['tuckR', 'Tuck and twist right', 1.2, 'exhale', 'Breathe out, pull the knees in toward the chest as the trunk comes up to meet them, and turn the dumbbell toward the right hip.'],
    ['holdR', 'Squeeze', 0.3, 'hold', 'Squeeze the abs and obliques; feet stay off the floor.'],
    ['openR', 'Extend', 1.3, 'inhale', 'Breathe in, turn back to the middle, push the legs out long and lean back again.'],
    ['tuckL', 'Tuck and twist left', 1.2, 'exhale', 'Pull the knees in and turn the dumbbell toward the left hip.'],
    ['holdL', 'Squeeze', 0.3, 'hold', 'Squeeze; balance on the seat.'],
    ['openL', 'Extend', 1.3, 'inhale', 'Extend the legs and lean back to the start.']],
  mistakes: [['Feet touching down between reps', 'Keep the heels hovering the whole set; bend the knees more if needed.'], ['Rounding and collapsing the chest', 'Keep a long spine and lead the twist from the ribs.'], ['Swinging the dumbbell with the arms', 'The dumbbell stays in front of the chest and turns with the trunk.'], ['Rushing', 'Control the extension as much as the tuck.']],
  kin: [['Trunk lean', 'Leaned back about 40-60 degrees from vertical, coming up as the knees tuck (clinical opinion)'], ['Trunk rotation', 'About 25-40 degrees each way, mostly thoracic (clinical opinion)'], ['Legs', 'From nearly straight with the heels off the floor to knees tucked toward the chest (clinical opinion)'], ['Dumbbell', 'Held by the ends in front of the chest (standard technique)'], ['Tempo', 'About 1.2 s tuck and twist, 1.3 s extend, per side (clinical opinion)']],
  mod: (m) => { m.checks.stillJoints = []; m.guides[0] = { id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.8, label: 'Dumbbell turns to the hip as the knees tuck' }; for (const s of ['r', 'l']) moveMuscle(m, `hip_flexors_${s}`, 'target'); moveMuscle(m, 'core', 'target'); },
});

add('lying-raised-shoulders-windshield-wiper', {
  id: 'dumbbell-floor-wiper', name: 'Dumbbell Floor Wiper', url: '',
  aliases: ['Floor wipers with a dumbbell', 'Dumbbell windshield wiper (arms locked out)', 'Lying dumbbell floor wiper'],
  equipment: ['Dumbbell', 'Mat'], secondaryBodyParts: ['Hips (hip flexors)', 'Shoulders and triceps (holding the dumbbell)'],
  interp: 'authored lying on the back with one dumbbell held by its ends on straight arms over the chest (the floor wiper usually done with a barbell pressed up), straight legs pointing up and sweeping side to side by rolling the pelvis while the upper back stays flat',
  cues: ['Lie on your back, press one dumbbell up over the chest with straight arms (held by its ends), legs straight and together pointing up.',
    'Keeping the upper back and shoulders flat, lower the legs together toward the right by rolling the pelvis; stop before the hips pull the shoulders off the mat, then bring them back up through the middle.',
    'Lower the legs to the left the same way and return to the middle; the dumbbell stays over the chest.',
    'Legs up in the middle; breathe and repeat.'],
  labels: ['Dumbbell up, legs up', 'To the right', 'To the left', 'Middle'],
  mistakes: [['Shoulders lifting off the mat as the legs drop', 'Shorten the range; the upper back and the dumbbell stay still.'], ['Bending the knees to cheat the range', 'Keep the legs long and together.'], ['Letting the dumbbell drift over the face', 'Keep the arms vertical, the dumbbell over the chest.'], ['Dropping the legs fast', 'Lower slowly and pull back with the obliques.']],
  kin: [['Pelvis roll', 'Legs lowered about 40-60 degrees to each side, upper back flat (clinical opinion)'], ['Upper trunk', 'Flat on the mat, arms locked out over the chest holding the dumbbell (standard technique)'], ['Hip flexion', 'About 80-90 degrees, legs pointing up (standard technique)'], ['Tempo', 'Slow, about 1.6 s down and 1.6 s back per side (clinical opinion)']],
  mod: (m) => {
    m.checks.plantedContacts = []; m.exercise.difficulty = 'Advanced';
    for (const s of ['r', 'l']) { moveMuscle(m, `lats_${s}`, 'stabilizer'); addMuscle(m, 'stabilizer', `triceps_${s}`, `quads_${s}`, 1); addMuscle(m, 'stabilizer', `ant_deltoid_${s}`, `quads_${s}`, 1.1); }
    Object.assign(m.exercise.muscleNotes, { triceps_r: 'Keep the elbows locked under the dumbbell.', triceps_l: 'Keep the elbows locked under the dumbbell.', ant_deltoid_r: 'Hold the straight arms up over the chest.', ant_deltoid_l: 'Hold the straight arms up over the chest.' });
    m.exercise.safety.cautions.unshift('Hold a dumbbell you can keep safely over the chest; lower it to the side before resting.');
    m.exercise.safety.regressions = ['Bent-knee floor wiper.', 'Smaller range.', 'No dumbbell, arms out on the floor.'];
    m.exercise.safety.progressions = ['Heavier dumbbell, or a barbell pressed up.', 'Touch the feet toward the floor on each side.'];
  },
});

add('band-decline-sit-up', {
  id: 'single-dumbbell-decline-overhead-sit-up', name: 'Single Dumbbell Decline Overhead Sit-up', url: '',
  aliases: ['Decline sit-up with a dumbbell overhead', 'Weighted overhead decline sit-up', 'Decline straight-arm overhead sit-up'],
  equipment: ['Dumbbell', 'Decline bench'], difficulty: 'Advanced', secondaryBodyParts: ['Hip flexors', 'Obliques', 'Shoulders (holding the dumbbell overhead)'],
  interp: 'authored on a 25-degree decline bench with the feet hooked, one dumbbell held by its ends on straight arms overhead in line with the trunk throughout the sit-up',
  cues: ['Lie on the decline bench, feet hooked under the roller, knees bent. Hold one dumbbell by its ends with straight arms overhead, biceps by the ears.',
    'Brace and curl the head and shoulder blades up, keeping the arms locked beside the ears.',
    'Keep curling and sit all the way up; the dumbbell stays overhead in line with the trunk.',
    'Pause tall at the top; do not let the arms drop forward.',
    'Roll back down slowly, low back first, then the shoulder blades, arms still overhead.',
    'Rest briefly on the board and repeat.'],
  mistakes: [['Swinging the arms forward to get up', 'Keep the arms beside the ears; the abs do the work.'], ['Dropping back down fast', 'Roll down over 2 s.'], ['Bending the elbows', 'Arms long and locked.'], ['Arching the low back at the bottom', 'Keep the ribs down and lower under control.']],
  kin: [['Trunk (pelvis to C7) from the board', 'From lying to about 80-90 degrees up from the board (standard technique)'], ['Lumbar flexion', 'Low back curls as the trunk rises (Escamilla 2006)', ['escamilla2006']], ['Thoracic flexion (T12 and T6 segments)', 'Upper back curls first (clinical opinion)'], ['Hip flexion', 'Hip flexors finish the sit-up (Escamilla 2006)', ['escamilla2006']], ['Arms', 'Straight overhead in line with the trunk, holding the dumbbell (standard technique)']],
  mod: (m) => {
    if (!m.exercise.sources.find((x) => x.id === 'escamilla2006')) m.exercise.sources.push(require('./b8-46-meta').src('escamilla2006'));
    for (const s of ['r', 'l']) { addMuscle(m, 'stabilizer', `ant_deltoid_${s}`, 'core', 0.6); addMuscle(m, 'stabilizer', `triceps_${s}`, 'core', 0.4); }
    Object.assign(m.exercise.muscleNotes, { ant_deltoid_r: 'Hold the arms overhead (clinical opinion).', ant_deltoid_l: 'Hold the arms overhead (clinical opinion).', triceps_r: 'Keep the elbows straight (clinical opinion).', triceps_l: 'Keep the elbows straight (clinical opinion).', core: 'Rectus abdominis curls the trunk; the dumbbell overhead lengthens the lever and makes it harder (Escamilla 2006 on sit-up muscle activity).' });
    m.exercise.safety.cautions.unshift('Hold the dumbbell securely by its ends; set it down beside the bench before resting.');
    m.exercise.safety.regressions = ['Decline sit-up with the hands behind the head.', 'Dumbbell held on the chest.', 'Lower decline.'];
    m.exercise.safety.progressions = ['Heavier dumbbell.', 'Steeper decline.'];
    m.props = [];
  },
});

add('dumbbell-power-clean', {
  id: 'dumbbell-single-power-clean', name: 'Dumbbell Single Power Clean', url: '',
  aliases: ['Single-arm dumbbell power clean', 'One-arm DB power clean', 'Dumbbell one-hand clean from the floor'],
  laterality: 'Unilateral', authoredSide: 'right', secondaryBodyParts: ['Shoulders and upper back (traps)', 'Lower back', 'Obliques (one-sided load)', 'Calves', 'Forearms (grip)'],
  interp: 'authored with one dumbbell in the right hand starting on the floor beside the right foot, the free arm relaxed at the side; caught on the right shoulder in a quarter squat',
  cues: ['Dumbbell on the floor beside the right foot; hips back and down, flat back, chest up, right arm long, left arm relaxed.',
    'Push the floor away; keep the back angle until the dumbbell passes the knee.',
    'Jump the hips through: extend hips, knees and ankles explosively, shrug and pull the right elbow high and out.',
    'Turn the elbow under and catch the dumbbell on the right shoulder in a quarter squat, trunk square.',
    'Stand up tall with the dumbbell racked.',
    'Hold the rack position briefly; do not lean to the side.',
    'Lower the dumbbell to the side, then hinge and set it back on the floor beside the foot with a flat back.',
    'Reset, brace, repeat; switch hands after the set.'],
  mistakes: [['Curling the dumbbell up', 'Drive it with the hips and legs; the arm only guides it.'], ['Leaning or twisting toward the dumbbell', 'Brace and stay square under the one dumbbell.'], ['Rounding the back at the floor', 'Chest up, hips back; start from a higher block if needed.'], ['Catching with straight legs', 'Absorb it in a quarter squat.']],
  mod: (m) => {
    const drop = ['upper_traps_l', 'lat_deltoid_l', 'ant_deltoid_l', 'biceps_l', 'forearm_flexors_l'];
    const g = m.exercise.muscles; for (const k of Object.keys(g)) g[k] = g[k].filter((x) => !drop.includes(x));
    for (const x of drop) { delete m.activation[x]; delete m.exercise.muscleNotes[x]; }
    for (const sd of ['r', 'l']) addMuscle(m, 'stabilizer', `obliques_${sd}`, 'core', 1);
    m.exercise.muscleNotes.obliques_r = m.exercise.muscleNotes.obliques_l = 'Resist the side bend and twist of a single dumbbell (clinical opinion).';
    m.exercise.prescription.reps = '2-5 each arm';
    m.guides[0].label = 'Dumbbell close to the body';
  },
});

add('dumbbell-lying-rear-delt-row', {
  id: 'dumbbell-lying-close-grip-parallel-row-on-rack', name: 'Dumbbell Lying Close Grip Parallel Row on Rack', url: '',
  aliases: ['Prone neutral-grip dumbbell row', 'Chest-supported close-grip dumbbell row', 'Lying parallel-grip row on a high bench'],
  bodyPart: 'Back (lats and mid back)', secondaryBodyParts: ['Upper back (rhomboids, middle trapezius)', 'Rear deltoid', 'Biceps'], mechanics: 'Compound (shoulder extension and elbow flexion)', plane: 'Sagittal',
  equipment: ['Dumbbell', 'Flat bench (raised, as on a rack)'],
  interp: 'authored lying face down on a raised flat bench (as set up on a rack) with the dumbbells hanging close beside the bench, neutral (parallel) grip, rowing with the elbows tucked close to the body toward the hips',
  cues: ['Lie face down on a high flat bench with the chin just past the end, legs straddling the bench, balls of the feet on the floor. Dumbbells hang close beside the bench under the shoulders, palms facing each other.',
    'Breathe out and row the dumbbells up toward the lower ribs, elbows tight to the sides and driving back toward the hips.',
    'Elbows past the body line, shoulder blades squeezed together; chest stays on the bench.',
    'Breathe in and lower under control back to nearly straight arms.',
    'Let the shoulder blades glide apart a little; chest stays down; repeat.'],
  labels: ['Arms hanging', 'Row the elbows back', 'Squeeze', 'Lower under control', 'Pause at the bottom'],
  mistakes: [['Flaring the elbows out wide', 'Keep the elbows close to the sides; pull toward the hips.'], ['Lifting the chest off the bench', 'Keep the chest on the pad; only the arms and shoulder blades move.'], ['Shrugging the dumbbells up', 'Pull the shoulder blades back and down.'], ['Short, jerky reps', 'Lower all the way to nearly straight arms each rep.']],
  kin: [['Bench and chest support', 'Chest supported on a raised flat bench so the arms hang freely (clinical opinion)'], ['Elbow path', 'Elbows close to the trunk, moving back toward the hips (shoulder extension); a close-elbow row loads the lats and mid back more than the rear deltoid (Franke 2015).', ['franke2015']], ['Elbow flexion', 'From nearly straight to about 90-100 degrees (clinical opinion)'], ['Grip', 'Neutral (parallel), palms facing each other (clinical opinion)'], ['Feet', 'Straddling the bench, balls of the feet on the floor (clinical opinion)'], ['Tempo', 'About 1.2 s up, 0.4 s squeeze, 2 s down (clinical opinion)']],
  mod: (m) => {
    for (const sd of ['r', 'l']) { addMuscle(m, 'target', `lats_${sd}`, `post_deltoid_${sd}`, 1); moveMuscle(m, `rhomboids_midtrap_${sd}`, 'target'); moveMuscle(m, `post_deltoid_${sd}`, 'synergist'); m.exercise.muscles.synergist = m.exercise.muscles.synergist.filter((x) => x !== `lat_deltoid_${sd}`); delete m.activation[`lat_deltoid_${sd}`]; delete m.exercise.muscleNotes[`lat_deltoid_${sd}`]; }
    for (const sd of ['r', 'l']) { const a = m.activation[`post_deltoid_${sd}`]; m.activation[`post_deltoid_${sd}`] = a.map(([t, v]) => [t, +(v * 0.6).toFixed(3)]); }
    const n = 'Prime mover: pulls the upper arm back along the side (shoulder extension) with the elbows tucked.';
    Object.assign(m.exercise.muscleNotes, { lats_r: n, lats_l: n, post_deltoid_r: 'Assists the row; works less than with the elbows out wide (Franke 2015).', post_deltoid_l: 'Assists the row; works less than with the elbows out wide (Franke 2015).' });
    m.guides = (m.guides || []).map((g) => (g.kind === 'path' ? Object.assign(g, { label: 'Elbows back toward the hips' }) : g));
  },
});

add('dumbbell-lunge', {
  id: 'dumbbell-contralateral-forward-lunge', name: 'Dumbbell Contralateral Forward Lunge', url: '',
  aliases: ['Offset-load forward lunge', 'Single dumbbell contralateral lunge', 'Opposite-hand dumbbell forward lunge'],
  equipment: ['Dumbbell'], laterality: 'Unilateral (authored with the right leg forward)', secondaryBodyParts: ['Glutes (glute medius)', 'Obliques (offset load)', 'Hamstrings', 'Calves'],
  interp: 'authored as the forward lunge with one dumbbell in the hand opposite the front leg (right leg forward, dumbbell in the left hand)',
  cues: ['Stand tall, feet hip width, one dumbbell in the left hand at the side, palm facing in; the right arm hangs free.',
    'Take a long step forward with the right foot and land heel first; the dumbbell hangs straight down and the shoulders stay level.',
    'Breathe in and lower the back knee toward the floor; back heel up, chest tall, front knee over the toes.',
    'Breathe out and push off the front foot to step back to standing without leaning toward the dumbbell.',
    'Stand tall and reset; switch the dumbbell to the right hand to lunge with the left leg.'],
  mistakes: [['Leaning toward the dumbbell side', 'Brace the trunk and keep the shoulders level.'], ['Front knee caving inward', 'Keep the front knee over the 2nd-3rd toe; the glute medius works hard here.'], ['Back knee slamming the floor', 'Lower under control and stop just above the floor.'], ['Front heel lifting', 'Lengthen the step and keep the weight in the front heel.']],
  kin: [['Step length (ankle centres)', 'About 70-90 cm, or a step long enough that the front shin stays near vertical (clinical opinion)'], ['Front knee flexion', 'About 90 degrees at the bottom (clinical opinion)'], ['Back knee', 'Just above the floor (clinical opinion)'], ['Trunk inclination', 'Upright or slightly forward (clinical opinion)'], ['Dumbbell', 'One dumbbell in the hand opposite the front leg, hanging straight down (clinical opinion)'], ['Tempo', 'About 1 s down, 1 s up (clinical opinion)']],
  mod: (m) => {
    const g = m.exercise.muscles; for (const k of Object.keys(g)) g[k] = g[k].filter((x) => !['forearm_flexors_r', 'upper_traps_r', 'glute_med_l'].includes(x));
    for (const x of ['forearm_flexors_r', 'upper_traps_r', 'glute_med_l']) { delete m.activation[x]; delete m.exercise.muscleNotes[x]; }
    moveMuscle(m, 'glute_med_r', 'synergist'); m.activation.glute_med_r = m.activation.glute_med_r.map(([t, v]) => [t, +Math.min(1, v * 1.4).toFixed(3)]);
    addMuscle(m, 'stabilizer', 'obliques_r', 'core', 1.1); addMuscle(m, 'stabilizer', 'obliques_l', 'core', 1.1);
    Object.assign(m.exercise.muscleNotes, { glute_med_r: 'Keeps the pelvis level and the front knee over the toes; the load in the opposite hand raises its demand (contralateral loading).', obliques_r: 'Resist the side bend toward the dumbbell.', obliques_l: 'Resist the side bend toward the dumbbell.' });
  },
});

add('dumbbell-lunge', {
  id: 'dumbbell-forward-lunge-triceps-extension', name: 'Dumbbell Forward Lunge Triceps Extension', url: '',
  aliases: ['Forward lunge with overhead triceps extension', 'Lunge and overhead extension combo', 'Dumbbell lunge to French press'],
  bodyPart: 'Upper arms (triceps)', secondaryBodyParts: ['Thighs (quadriceps)', 'Glutes', 'Core'], equipment: ['Dumbbell'], mechanics: 'Compound combo (forward lunge, then an overhead elbow extension in the bottom position)', difficulty: 'Intermediate',
  interp: 'authored holding one dumbbell overhead in both hands under the top plate: step into a forward lunge with the arms straight overhead, do one overhead triceps extension in the bottom position, then push back to standing',
  phases: [
    ['setup', 'Stand tall, dumbbell overhead', 0.8, 'natural', 'Stand tall, feet hip width, one dumbbell held overhead in both hands, palms up under the top plate, arms straight beside the head.'],
    ['step', 'Step forward', 0.8, 'natural', 'Take a long step forward with the right foot and land heel first; the dumbbell stays overhead.'],
    ['lower', 'Lower', 1.0, 'inhale', 'Lower the back knee toward the floor; chest tall, ribs down.'],
    ['extDown', 'Lower the dumbbell', 1.2, 'inhale', 'Hold the lunge and bend the elbows to lower the dumbbell behind the head; upper arms stay beside the ears.'],
    ['extUp', 'Extend', 1.0, 'exhale', 'Straighten the elbows to press the dumbbell back overhead.'],
    ['rise', 'Push back to standing', 2.0, 'exhale', 'Push off the front foot and step back to standing with the dumbbell overhead.'],
    ['reset', 'Stand, reset', 1.4, 'natural', 'Stand tall and reset; alternate legs.']],
  mistakes: [['Elbows flaring out in the extension', 'Keep the upper arms close to the head, elbows pointing up.'], ['Arching the low back under the dumbbell', 'Ribs down, glutes on; keep the trunk tall.'], ['Front knee caving inward', 'Keep the front knee over the 2nd-3rd toe.'], ['Back knee slamming the floor', 'Lower under control and stop just above the floor.']],
  kin: [['Step length (ankle centres)', 'About 70-90 cm (clinical opinion)'], ['Front knee flexion', 'About 90 degrees at the bottom (clinical opinion)'], ['Back knee', 'Just above the floor (clinical opinion)'], ['Elbow flexion', 'From nearly straight overhead to about 100-120 degrees behind the head (clinical opinion)'], ['Trunk inclination', 'Upright (clinical opinion)'], ['Tempo', 'Step and lower 1.8 s, extension 1.2 s down and 1 s up, rise 2 s (clinical opinion)']],
  mod: (m) => {
    const g = m.exercise.muscles; g.stabilizer = g.stabilizer.filter((x) => !/upper_traps/.test(x));
    for (const x of ['upper_traps_r', 'upper_traps_l']) { delete m.activation[x]; delete m.exercise.muscleNotes[x]; }
    m.exercise.muscles.target = ['triceps_r', 'triceps_l', ...g.target];
    m.activation.triceps_r = m.activation.quads_r.map(([t, v]) => [t, v]); m.activation.triceps_l = m.activation.quads_l.map(([t, v]) => [t, v]);
    addMuscle(m, 'stabilizer', 'ant_deltoid_r', 'core', 1); addMuscle(m, 'stabilizer', 'ant_deltoid_l', 'core', 1);
    Object.assign(m.exercise.muscleNotes, { triceps_r: 'Prime mover of the extension: straightens the elbow overhead, the long head working in its lengthened position (clinical opinion).', triceps_l: 'Prime mover of the extension: straightens the elbow overhead, the long head working in its lengthened position (clinical opinion).', ant_deltoid_r: 'Hold the upper arms up beside the head.', ant_deltoid_l: 'Hold the upper arms up beside the head.' });
    m.guides = [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [100, 120], label: 'Elbows about 110 at the bottom of the extension' }];
  },
});

add('dumbbell-lateral-raise', {
  id: 'strongman-crucifix-hold', name: 'StrongMan Crucifix Hold', url: '',
  aliases: ['Crucifix hold', 'Dumbbell crucifix hold', 'Strongman iron cross hold (lateral)'],
  type: 'Strength (isometric)', bodyPart: 'Shoulders (lateral deltoid)', secondaryBodyParts: ['Upper trapezius', 'Rotator cuff', 'Grip and core'], mechanics: 'Isometric (shoulder abduction hold)', difficulty: 'Advanced',
  interp: 'authored standing with a dumbbell in each hand: raise the straight arms out to the sides to shoulder height (palms down) and hold them there as long as possible, the strongman crucifix event done with dumbbells instead of hammers or axes',
  phases: [
    ['setup', 'Dumbbells at the sides', 0.6, 'natural', 'Stand tall, feet hip width, knees soft, a dumbbell in each hand at the sides, arms straight.'],
    ['raise', 'Raise to the cross', 1.6, 'exhale', 'Brace and raise both straight arms out to the sides to shoulder height, palms down.'],
    ['hold', 'Hold the crucifix', 5.0, 'natural', 'Hold the arms level with the shoulders in a straight line; ribs down, shoulders away from the ears, breathe in short breaths.'],
    ['lower', 'Lower', 1.6, 'inhale', 'Lower the dumbbells to the sides under control.'],
    ['reset', 'Rest', 0.8, 'natural', 'Shake out the arms and rest before the next hold.']],
  mistakes: [['Leaning back to keep the arms up', 'Stand tall with the ribs down; stop the hold when the posture breaks.'], ['Bending the elbows', 'Keep the arms long; a bent elbow shortens the lever and is not counted in competition.'], ['Shrugging into the ears', 'Keep the shoulders down while the arms stay level.'], ['Letting the arms drift forward', 'Hold them out to the sides in line with the shoulders.']],
  kin: [['Shoulder abduction (hold)', 'About 90 degrees: arms level with the shoulders (strongman crucifix standard; clinical opinion)'], ['Plane of elevation', 'In line with the shoulders, frontal plane (clinical opinion)'], ['Elbow flexion', 'Straight, close to 0-10 degrees (clinical opinion)'], ['Hold time', 'Held as long as possible; trained as timed holds (clinical opinion)'], ['Tempo', 'Raise 1.6 s, hold 5 s here (longer in practice), lower 1.6 s (clinical opinion)']],
  prescription: { sets: '3-5', reps: '1 hold of 10-60 s', tempo: 'Raise, hold, lower under control', rest: '90-180 s', progression: 'Longer holds, then heavier dumbbells' },
  mod: (m) => {
    m.guides = [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.2, label: 'Arms out to shoulder height, then held' }];
    m.exercise.safety.cautions.unshift('Long isometric holds raise blood pressure: breathe through the hold and stop if you feel dizzy.');
    m.exercise.safety.regressions = ['Lighter dumbbells.', 'Shorter holds.', 'Bent-arm hold.'];
    m.exercise.safety.progressions = ['Longer holds.', 'Heavier dumbbells.', 'Hold implements by one end (longer lever), as in competition.'];
  },
});

add('dumbbell-staggered-stance-romanian-deadlift', {
  id: 'dumbbell-single-leg-deadlift-with-stepbox-support', name: 'Dumbbell Single Leg Deadlift with Stepbox Support', url: '',
  aliases: ['Rear-foot-supported single leg deadlift', 'Single leg RDL with the back foot on a step', 'Step-supported single leg dumbbell deadlift'],
  equipment: ['Dumbbell', 'Step box'], laterality: 'Unilateral (the front leg works; the back foot rests on a step for balance)',
  interp: 'authored as a single leg deadlift on the right leg with the ball of the left foot resting on a 20 cm step box behind for support, a dumbbell in each hand in front of the thighs',
  cues: ['Stand on the right leg with a soft knee, the ball of the left foot resting on a low step box about two foot-lengths behind; a dumbbell in each hand in front of the thighs.',
    'Hinge at the right hip with a flat back, hips travelling back, the dumbbells sliding down the front of the leg; the back foot only steadies you.',
    'Pause with the dumbbells about mid-shin and a stretch in the back of the right thigh.',
    'Drive the right hip forward and stand tall.',
    'Reset tall on the right leg; switch legs after the set.'],
  mistakes: [['Pushing off the back foot', 'Keep most of the weight on the front leg; the step is only for balance.'], ['Rounding the back', 'Keep the spine neutral; stop the hinge where the back starts to round.'], ['Bending the front knee into a squat', 'Keep a soft, nearly fixed knee; the hips move back.'], ['Hips twisting open', 'Keep the pelvis square to the floor.']],
  mod: (m) => {
    m.exercise.kinematics.find((k) => k.measure.startsWith('Stance')).norm = 'Front foot flat, back foot on its ball on a low step behind for balance (clinical opinion)';
    m.guides = (m.guides || []);
  },
});

if (require.main === module) {
  const only = new Set(process.argv.slice(2));
  for (const [src, o] of S) { if (only.size && !only.has(o.id)) continue; console.log('wrote', write(derive(src, o))); }
}
module.exports = { S, both };
