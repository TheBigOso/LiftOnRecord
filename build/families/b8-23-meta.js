// Batch 8, package b8-23: metadata for the b8-23 modules (build/meta/<id>.json). `node build/families/b8-23-meta.js [id ...]`
// (re)writes the meta files; the author scripts fill the measured kinematics rows, props and measure windows. The meta
// builder (make) is imported from build/families/b7-31-meta.js; literature is cited only from sources already used in the
// repo. movement reference links are movement references only (the pages could not be read here).
const fs = require('fs'), path = require('path');
const { make } = require('./b7-31-meta');
const META = path.join(__dirname, '../meta');
const both = (...ids) => ids.flatMap((i) => (i === 'core' ? ['core'] : [`${i}_r`, `${i}_l`]));
const right = (...ids) => ids.flatMap((i) => (i === 'core' ? ['core'] : [`${i}_r`]));
const CAM = (yaw = 50, pitch = 14, def = 'threeQuarter') => ({ default: def, presets: { threeQuarter: { yaw, pitch, label: '3/4' }, front: { yaw: 90, pitch: 8, label: 'Front' }, side: { yaw: 0, pitch: 6, label: 'Side' }, back: { yaw: -120, pitch: 18, label: 'Back' }, top: { yaw: 70, pitch: 70, label: 'Top' } } });
const FRONT_ACT = { ant_deltoid: [0.1, 0.8], lat_deltoid: [0.08, 0.4], pec: [0.08, 0.45], serratus: [0.08, 0.55], upper_traps: [0.08, 0.5], infraspinatus: [0.06, 0.35], rhomboids_midtrap: [0.06, 0.3], core: [0.1, 0.25], spinal_extensors: [0.1, 0.25], forearm_flexors: [0.15, 0.45], triceps: [0.06, 0.2], lats: [0.05, 0.2], obliques: [0.08, 0.2] };
const ABS_ACT = { core: [0.15, 0.85], obliques: [0.12, 0.6], hip_flexors: [0.1, 0.5], ant_deltoid: [0.1, 0.3], forearm_flexors: [0.15, 0.35], quads: [0.05, 0.2], spinal_extensors: [0.05, 0.15], serratus: [0.05, 0.2], pec: [0.05, 0.2] };
const PLATE = 'Weight plate';
const STAND = { measure: { name: 'kneeFlexion', min: 0, max: 20 } };

const SPECS = [];
const add = (s) => SPECS.push(s);

/* ---------------- plate raises, holds and drivers ---------------- */
add({
  id: 'weighted-plate-standing-high-front-raise', name: 'Weighted Plate Standing High Front Raise', url: '',
  aliases: ['Plate front raise to overhead', 'Plate high front raise', 'Full-range plate front raise'],
  bodyPart: 'Shoulders (anterior deltoid)', secondary: ['Serratus anterior', 'Upper trapezius', 'Upper chest', 'Forearms (grip)'], equipment: [PLATE],
  mechanics: 'Isolation (shoulder flexion, full range)', plane: 'Sagittal',
  interp: 'authored holding one weight plate by its rim at 3 and 9 o\'clock in front of the thighs and raising it with long arms past shoulder height to above the head, then lowering it slowly',
  muscles: { target: both('ant_deltoid'), synergist: both('serratus', 'upper_traps', 'pec', 'lat_deltoid'), stabilizer: [...both('forearm_flexors'), 'core', ...both('spinal_extensors')] },
  act: Object.assign({}, FRONT_ACT, { serratus: [0.08, 0.7], upper_traps: [0.08, 0.65] }),
  breathing: { pattern: 'Breathe out as the plate rises, breathe in as it lowers.', cadence: 'About 2 s up, short hold, about 2.2 s down' },
  prescription: { reps: '10-12', load: 'Light plate (2.5-10 kg)', tempo: '2-0.4-2.2-0.5 (up-hold-down-pause, seconds)', progression: 'Heavier plate, then a slower lowering' },
  phases: [
    ['setup', 'Plate at the thighs', 0.5, 'natural', 'Stand tall, feet hip width, knees soft, a plate held by the rim at 3 and 9 o\'clock in front of the thighs.', 0.15],
    ['raise', 'Raise high', 2.0, 'exhale', 'Raise the plate with long arms past shoulder height and on up above the head.', 0.8],
    ['top', 'Overhead', 0.4, 'hold', 'Plate above the head, ribs down, no arch in the low back.', 1],
    ['lower', 'Lower', 2.2, 'inhale', 'Lower the plate slowly in front of you back to the thighs.', 0.35],
    ['reset', 'Pause', 0.5, 'natural', 'Short pause at the thighs, then repeat.', 0.15],
  ],
  mistakes: [['Arching the low back to get the plate higher', 'Ribs down, glutes lightly braced; stop where the trunk starts to lean back.'], ['Swinging the plate up', 'Raise it smoothly; use a lighter plate.'], ['Bending the elbows a lot', 'Keep the arms long with soft elbows.']],
  kin: [['Shoulder flexion', 'From about 15-20 degrees at the thighs to about 150-160 degrees above the head (clinical opinion; full flexion about 160-180 degrees, Soucie 2011).', ['soucie2011']], ['Grip', 'Rim at 3 and 9 o\'clock (clinical opinion)'], ['Trunk', 'Upright, no lean back (clinical opinion)'], ['Tempo', 'About 2 s up, 2 s down (clinical opinion)']],
  sources: ['coratella2020', 'soucie2011'],
  safety: { cautions: ['The plate passes over the head: use one you can control and keep it in front of the face.'], modify: ['Shoulder pain overhead: stop at shoulder height.'], regressions: ['Plate front raise to shoulder height.', 'Lighter plate.'], progressions: ['Heavier plate.', 'Pause 2 s at the top.'] },
  notes: { ant_deltoid: 'Raises the arms forward through the whole arc (Coratella 2020).', serratus: 'Rotates the shoulder blades upward so the arms can pass shoulder height.' },
  pathLabel: 'Plate up past shoulder height to overhead', pathPhase: 'raise', camera: CAM(60, 10), checks: STAND,
});

add({
  id: 'weighted-front-raise-hold', name: 'Weighted Front Raise Hold', url: '',
  aliases: ['Plate front raise hold', 'Isometric plate front hold', 'Front plate hold'],
  bodyPart: 'Shoulders (anterior deltoid)', secondary: ['Upper chest', 'Serratus anterior', 'Upper trapezius', 'Core'], equipment: [PLATE],
  mechanics: 'Isolation (isometric shoulder flexion hold)', plane: 'Sagittal',
  interp: 'authored with one weight plate held by its rim at 3 and 9 o\'clock: raised with long arms to shoulder height, held still for several seconds, then lowered',
  muscles: { target: both('ant_deltoid'), synergist: both('lat_deltoid', 'pec', 'serratus', 'upper_traps'), stabilizer: [...both('forearm_flexors', 'spinal_extensors'), 'core'] },
  act: Object.assign({}, FRONT_ACT, { ant_deltoid: [0.1, 0.85], core: [0.1, 0.35] }),
  breathing: { pattern: 'Breathe out as the plate rises, then breathe slowly and steadily through the hold; do not hold the breath.', cadence: 'About 1.5 s up, 6 s hold, 2 s down' },
  prescription: { sets: '2-3', reps: '3-5 holds', load: 'Light plate (2.5-10 kg)', rest: '60 s', tempo: '1.5 s up, 6 s hold, 2 s down', progression: 'Longer holds (up to 20-30 s), then a heavier plate' },
  phases: [
    ['setup', 'Plate at the thighs', 0.5, 'natural', 'Stand tall, feet hip width, knees soft, a plate held by the rim at 3 and 9 o\'clock in front of the thighs.', 0.15],
    ['raise', 'Raise', 1.5, 'exhale', 'Raise the plate with long arms to shoulder height.', 0.8],
    ['top', 'Hold', 6.0, 'natural', 'Hold the plate still at shoulder height; shoulders down, ribs down, breathe slowly.', 1],
    ['lower', 'Lower', 2.0, 'inhale', 'Lower the plate slowly back to the thighs.', 0.35],
    ['reset', 'Rest', 0.6, 'natural', 'Short rest at the thighs, then repeat.', 0.15],
  ],
  mistakes: [['Plate sinking during the hold', 'Keep it at shoulder height; shorten the hold or use a lighter plate.'], ['Leaning back to carry the plate', 'Brace the trunk, ribs down.'], ['Holding the breath', 'Breathe slowly through the hold.']],
  kin: [['Shoulder flexion', 'From about 15-20 degrees to about 90 degrees, held (clinical opinion; the front raise loads the anterior deltoid most, Coratella 2020).', ['coratella2020']], ['Grip', 'Rim at 3 and 9 o\'clock (clinical opinion)'], ['Trunk', 'Upright and still (clinical opinion)'], ['Tempo', 'About 1.5 s up, 6 s hold, 2 s down (clinical opinion)']],
  sources: ['coratella2020', 'campos2020'],
  safety: { cautions: ['Isometric holds raise blood pressure: keep breathing and stop if you feel dizzy.'], modify: ['Shoulder pain: hold a little below shoulder height.'], regressions: ['Shorter holds.', 'Lighter plate.'], progressions: ['Longer holds.', 'Heavier plate.'] },
  notes: { ant_deltoid: 'Holds the arms at shoulder height against the plate (Coratella 2020).' },
  pathLabel: 'Plate up to shoulder height and held', pathPhase: 'raise', camera: CAM(55, 10), checks: STAND,
});
add({
  id: 'weighted-seated-plate-driver', name: 'Weighted Seated Plate Driver', url: '',
  aliases: ['Seated plate steering wheel', 'Seated plate driver', 'Seated plate wheel turn'],
  bodyPart: 'Shoulders (anterior deltoid)', secondary: ['Rotator cuff', 'Forearms', 'Core (anti-rotation)'], equipment: [PLATE, 'Flat bench'],
  mechanics: 'Isolation (isometric shoulder flexion with plate rotation)', plane: 'Multiplanar',
  interp: 'authored seated on a flat bench, a weight plate held by its rim at 3 and 9 o\'clock with long arms at shoulder height, turned like a steering wheel to the right, through level to the left and back to level',
  muscles: { target: both('ant_deltoid'), synergist: both('lat_deltoid', 'pec', 'serratus', 'upper_traps', 'infraspinatus'), stabilizer: [...both('forearm_flexors', 'obliques', 'spinal_extensors'), 'core'] },
  act: Object.assign({}, FRONT_ACT, { infraspinatus: [0.1, 0.45], forearm_flexors: [0.25, 0.55], obliques: [0.1, 0.35], ant_deltoid: [0.5, 0.8] }),
  breathing: { pattern: 'Breathe steadily through the turns; do not hold the breath.', cadence: 'About 1.2 s per turn' },
  prescription: { reps: '8-12 turns each way', load: 'Light plate (5-10 kg)', tempo: 'About 1.2 s per turn', progression: 'Heavier plate, or a longer set' },
  phases: [
    ['setup', 'Plate at shoulder height', 0.6, 'natural', 'Sit tall on a bench, feet flat; hold a plate by the rim at 3 and 9 o\'clock out in front at shoulder height, arms long.', 0.5],
    ['turnR', 'Turn right', 1.2, 'natural', 'Turn the plate to the right like a steering wheel; the arms stay at shoulder height.', 0.9],
    ['turnL', 'Turn left', 2.0, 'natural', 'Turn it back through level and on to the left.', 0.95],
    ['level', 'Level', 1.0, 'natural', 'Bring the plate back to level.', 0.7],
    ['reset', 'Pause', 0.4, 'natural', 'Short pause, then repeat.', 0.5],
  ],
  mistakes: [['Arms dropping during the turns', 'Keep the plate at shoulder height.'], ['Twisting the trunk with the plate', 'Hips and ribs square; only the arms turn the plate.'], ['Slumping on the bench', 'Sit tall, chest up.']],
  kin: [['Shoulder flexion', 'About 90 degrees (shoulder height), held (clinical opinion; Coratella 2020).', ['coratella2020']], ['Plate rotation', 'About 45-60 degrees each way, like a steering wheel (clinical opinion)'], ['Grip', 'Rim at 3 and 9 o\'clock (clinical opinion)'], ['Trunk', 'Upright and square on the bench (clinical opinion)'], ['Tempo', 'About 1.2 s per turn (clinical opinion)']],
  sources: ['coratella2020', 'campos2020'],
  safety: { modify: ['Shoulder pain: hold the plate a little lower and turn less.'], regressions: ['Lighter plate.', 'Plate held at shoulder height without turning.'], progressions: ['Heavier plate.', 'Standing plate driver.'] },
  notes: { ant_deltoid: 'Holds the arms at shoulder height throughout (Coratella 2020).', infraspinatus: 'Rotator cuff: one arm turns out, the other in, as the plate turns.', obliques: 'Keep the trunk square against the turning load.' },
  pathLabel: 'Plate turns right, then left', pathPhase: 'turnL', camera: CAM(55, 10), checks: { measure: { name: 'hipFlexion', min: 60, max: 110 } },
});
add({
  id: 'weighted-standing-curl', name: 'Weighted Standing Curl', url: '',
  aliases: ['Plate curl', 'Standing plate curl', 'Two-hand plate biceps curl'],
  bodyPart: 'Upper Arms (biceps)', secondary: ['Forearms', 'Anterior deltoid'], equipment: [PLATE],
  mechanics: 'Isolation (elbow flexion)', plane: 'Sagittal',
  interp: 'authored holding one weight plate by its rim at 3 and 9 o\'clock in front of the thighs (palms facing each other) and curling it up toward the chest with the elbows kept at the sides',
  muscles: { target: both('biceps'), synergist: both('forearm_flexors', 'forearm_extensors'), stabilizer: [...both('ant_deltoid'), 'core'] },
  act: { biceps: [0.12, 0.85], forearm_flexors: [0.25, 0.6], forearm_extensors: [0.1, 0.35], ant_deltoid: [0.08, 0.3], core: [0.1, 0.2] },
  breathing: { pattern: 'Breathe out as you curl, breathe in as you lower.', cadence: 'About 1.2 s up, short squeeze, about 2.2 s down' },
  prescription: { reps: '10-15', load: 'Plate of 5-20 kg', tempo: '1.2-0.3-2.2-0.5 (up-squeeze-down-pause, seconds)', progression: 'Heavier plate, then a slower lowering' },
  phases: [
    ['setup', 'Plate at the thighs', 0.5, 'natural', 'Stand tall, feet hip width, a plate held by the rim at 3 and 9 o\'clock in front of the thighs, elbows at the sides.', 0.15],
    ['raise', 'Curl', 1.2, 'exhale', 'Curl the plate up toward the chest; elbows stay pinned at the sides.', 0.8],
    ['top', 'Squeeze', 0.3, 'hold', 'Squeeze the biceps with the plate in front of the chest.', 1],
    ['lower', 'Lower', 2.2, 'inhale', 'Lower the plate slowly to the thighs.', 0.35],
    ['reset', 'Pause', 0.5, 'natural', 'Short pause, then repeat.', 0.15],
  ],
  mistakes: [['Elbows drifting forward', 'Keep the elbows by the sides; only the forearms move.'], ['Swinging the plate up with the hips', 'Stand still; use a lighter plate.'], ['Dropping the plate on the way down', 'Lower under control.']],
  kin: [['Elbow flexion', 'From about 25-30 degrees (plate at the thighs) to about 120-130 degrees (clinical opinion; curl loading of the biceps, Marcolin 2018).', ['marcolin2018']], ['Upper arm', 'Close to the trunk, little shoulder movement (clinical opinion)'], ['Grip', 'Rim at 3 and 9 o\'clock, palms facing each other (clinical opinion)'], ['Tempo', 'About 1.2 s up, 2.2 s down (clinical opinion)']],
  sources: ['marcolin2018', 'coratella2023'],
  safety: { modify: ['Wrist discomfort: a smaller plate.'], regressions: ['Lighter plate.'], progressions: ['Heavier plate.', 'Slower lowering (3-4 s).'] },
  notes: { biceps: 'Bends the elbows to lift the plate.', forearm_flexors: 'Grip the plate rim.' },
  pathLabel: 'Plate curls up to the chest', pathPhase: 'raise', camera: CAM(50, 10), checks: { measure: { name: 'trunkFlexion', min: 0, max: 10 } },
});
add({
  id: 'plate-pinch', name: 'Plate Pinch', url: '',
  aliases: ['Plate pinch hold', 'Pinch grip plate hold', 'Standing plate pinch'],
  bodyPart: 'Forearms (grip)', secondary: ['Upper trapezius', 'Core'], equipment: [PLATE],
  mechanics: 'Isolation (isometric pinch grip)', plane: 'Sagittal',
  interp: 'authored standing tall with a smooth weight plate pinched by its rim between the fingers and the thumb in each hand, arms long at the sides, held for time (two thin plates pinched together are a common alternative)',
  muscles: { target: both('forearm_flexors'), synergist: both('forearm_extensors'), stabilizer: [...both('upper_traps'), 'core'] },
  act: { forearm_flexors: [0.6, 0.85], forearm_extensors: [0.3, 0.45], upper_traps: [0.2, 0.35], core: [0.1, 0.2] },
  breathing: { pattern: 'Breathe slowly and steadily through the hold.', cadence: 'Hold 20-40 s' },
  prescription: { sets: '3', reps: '1 hold of 20-40 s', load: 'Smooth plate(s) you can pinch for the whole hold', rest: '60-90 s', tempo: 'Static hold', progression: 'Longer holds, then heavier or wider plates' },
  phases: [
    ['setup', 'Pick up', 0.8, 'natural', 'Stand tall, feet hip width; pinch a plate by its rim in each hand, thumb on one face, fingers on the other, arms long at the sides.', 0.6],
    ['hold', 'Pinch and hold', 4.0, 'natural', 'Squeeze the fingers and thumb hard and hold; shoulders down, stand tall, breathe.', 1],
    ['reset', 'Keep squeezing', 0.8, 'natural', 'Keep the pinch until the time is up, then set the plates down.', 0.8],
  ],
  mistakes: [['Shrugging the shoulders', 'Shoulders down and back; only the hands work.'], ['Letting the plate slide toward the fingertips', 'Pinch deep, close to the palm.'], ['Leaning to one side', 'Stand tall, equal load in both hands.']],
  kin: [['Arm position', 'Long at the sides (clinical opinion)'], ['Grip', 'Pinch: thumb on one face, fingers on the other (clinical opinion; grip training, Szymanski 2004)', ['szymanski2004']], ['Trunk', 'Upright and still (clinical opinion)'], ['Tempo', 'Static hold 20-40 s (clinical opinion)']],
  sources: ['szymanski2004', 'jht2012'],
  safety: { cautions: ['Set the plates down under control; do not let them drop on the feet.'], modify: ['Thumb pain: a lighter or thinner plate.'], regressions: ['Lighter plates.', 'Shorter holds.'], progressions: ['Longer holds.', 'Two plates pinched together, or a wider plate.'] },
  notes: { forearm_flexors: 'The finger and thumb flexors pinch the plate (isometric).', forearm_extensors: 'Hold the wrist straight.' },
  pathLabel: 'Hands hold still at the sides', pathPhase: 'hold', camera: CAM(40, 10), checks: { measure: { name: 'trunkFlexion', min: 0, max: 10 } },
});
add({
  id: 'weighted-plate-standing-lateral-pulse-raise', name: 'Weighted Plate Standing Lateral Pulse Raise', url: '',
  aliases: ['Plate lateral raise pulses', 'Plate pinch lateral pulse', 'Lateral raise pulses with plates'],
  bodyPart: 'Shoulders (lateral deltoid)', secondary: ['Upper trapezius', 'Supraspinatus', 'Forearms (grip)'], equipment: [PLATE],
  mechanics: 'Isolation (shoulder abduction, partial-range pulses)', plane: 'Frontal',
  interp: 'authored with a small weight plate pinched by the rim in each hand: the arms rise out to the sides to shoulder height, make four short pulses (down a few inches and back up), then lower',
  muscles: { target: both('lat_deltoid'), synergist: both('ant_deltoid', 'upper_traps', 'serratus', 'post_deltoid'), stabilizer: [...both('infraspinatus', 'forearm_flexors'), 'core'] },
  act: { lat_deltoid: [0.1, 0.9], ant_deltoid: [0.08, 0.45], upper_traps: [0.08, 0.6], serratus: [0.08, 0.5], post_deltoid: [0.06, 0.35], infraspinatus: [0.06, 0.4], forearm_flexors: [0.3, 0.55], core: [0.1, 0.2] },
  breathing: { pattern: 'Breathe out as the arms rise, breathe in short sips through the pulses, breathe in as they lower.', cadence: 'About 1.5 s up, 4 pulses of about 0.7 s, 2 s down' },
  prescription: { reps: '8-12', load: 'Light plates (1.25-5 kg)', tempo: '1.5 s up, 4 pulses, 2 s down', progression: 'More pulses, then heavier plates' },
  phases: [
    ['setup', 'Plates at the sides', 0.5, 'natural', 'Stand tall, feet hip width; pinch a small plate in each hand, arms at the sides, elbows soft.', 0.15],
    ['raise', 'Raise', 1.5, 'exhale', 'Raise the arms out to the sides to shoulder height.', 0.8],
    ['pulse', 'Pulse', 2.8, 'natural', 'Pulse: lower a few inches and lift back to shoulder height, four times.', 1],
    ['lower', 'Lower', 2.0, 'inhale', 'Lower the plates slowly to the sides.', 0.35],
    ['reset', 'Pause', 0.4, 'natural', 'Short pause, then repeat.', 0.15],
  ],
  mistakes: [['Shrugging into the pulses', 'Shoulders down; the arms move, not the shoulder blades.'], ['Swinging with the trunk', 'Stand still; lighter plates.'], ['Pulses getting bigger and lower', 'Keep each pulse short, near shoulder height.']],
  kin: [['Shoulder abduction', 'From the sides to about 80-90 degrees, pulsing between about 70 and 90 degrees (clinical opinion; lateral raise, Coratella 2020).', ['coratella2020']], ['Elbow flexion', 'Soft, fixed (clinical opinion)'], ['Grip', 'Pinched plate rim (clinical opinion)'], ['Tempo', 'About 1.5 s up, 4 pulses, 2 s down (clinical opinion)']],
  sources: ['coratella2020', 'campos2020'],
  safety: { modify: ['Shoulder pinch: raise a little in front of the body (scapular plane) and lower the top.'], regressions: ['Without plates.', 'Fewer pulses.'], progressions: ['More pulses.', 'Heavier plates.'] },
  notes: { lat_deltoid: 'Holds the arms out near shoulder height through the pulses (Coratella 2020).', forearm_flexors: 'Pinch the plates.' },
  pathLabel: 'Arms out to shoulder height, then pulses', pathPhase: 'raise', camera: CAM(70, 10), checks: STAND,
});
add({
  id: 'weighted-plate-seated-neutral-grip-wrist-curl', name: 'Weighted Plate Seated Neutral grip Wrist Curl', url: '',
  aliases: ['Seated plate hammer wrist curl', 'Plate radial deviation curl', 'Seated neutral-grip plate wrist curl'],
  bodyPart: 'Forearms', secondary: [], equipment: [PLATE, 'Flat bench'],
  mechanics: 'Isolation (wrist radial deviation)', plane: 'Sagittal',
  interp: 'authored seated on the end of a bench, forearms along the thighs with the thumbs up, a small plate pinched by the rim in each hand; only the wrists move, tipping the plates down toward the little finger and cocking them up toward the thumb',
  muscles: { target: both('forearm_flexors', 'forearm_extensors'), synergist: [], stabilizer: [...both('biceps'), 'core'] },
  act: { forearm_flexors: [0.3, 0.8], forearm_extensors: [0.3, 0.75], biceps: [0.1, 0.2], core: [0.08, 0.15] },
  breathing: { pattern: 'Breathe out as the plates cock up, breathe in as they lower.', cadence: 'About 1 s up, short hold, about 1.7 s down' },
  prescription: { reps: '12-20', load: 'Small plates (1.25-5 kg)', tempo: '1-0.4-1.7-0.4 (up-hold-down-pause, seconds)', progression: 'Heavier plates, then a longer hold at the top' },
  phases: [
    ['setup', 'Plates tipped down', 0.5, 'natural', 'Sit on the end of a bench, forearms along the thighs, thumbs up, a small plate pinched in each hand just past the knees; let the plates tip down.', 0.2],
    ['curl', 'Cock up', 1.0, 'exhale', 'Cock the plates up toward the thumbs; forearms stay on the thighs.', 0.8],
    ['top', 'Hold', 0.4, 'hold', 'Hold the top briefly.', 1],
    ['lower', 'Lower', 1.7, 'inhale', 'Lower the plates slowly toward the little fingers.', 0.4],
    ['reset', 'Pause', 0.4, 'natural', 'Short pause at the bottom, then repeat.', 0.2],
  ],
  mistakes: [['Lifting the forearms off the thighs', 'Keep the forearms still; only the wrists move.'], ['Bouncing at the bottom', 'Lower slowly and pause.'], ['Turning the palms down', 'Keep the thumbs up (neutral grip).']],
  kin: [['Wrist deviation (radial/ulnar)', 'About 20 degrees ulnar to about 15-20 degrees radial deviation (clinical opinion; wrist ranges, Ryu 1991).', ['ryu1991']], ['Forearm on the thigh', 'Forearms along the thighs, wrists just past the knees (clinical opinion)'], ['Trunk lean', 'Leaning forward from the hips (clinical opinion)'], ['Tempo', 'About 1 s up, 1.7 s down (clinical opinion)']],
  sources: ['ryu1991', 'szymanski2004', 'jht2012'],
  safety: { modify: ['Wrist pain: smaller range.'], regressions: ['Lighter plates.'], progressions: ['Heavier plates.', 'Slower lowering.'] },
  notes: { forearm_flexors: 'The radial wrist flexors cock the hand up toward the thumb (with the radial extensors).', forearm_extensors: 'The radial wrist extensors share the radial deviation.' },
  pathLabel: 'Plates cock up toward the thumb', pathPhase: 'curl', camera: CAM(35, 12), checks: { stillJoints: [], measure: { name: 'trunkFlexion', min: 20, max: 60 } },
});

/* ---------------- floor core with a plate ---------------- */
add({
  id: 'weighted-seated-tuck-crunch-on-floor', name: 'Weighted Seated Tuck Crunch on Floor', url: '',
  aliases: ['Weighted seated knee tuck', 'Plate seated tuck crunch', 'Weighted in-and-out (hands free)'],
  bodyPart: 'Waist (rectus abdominis)', secondary: ['Hip flexors', 'Obliques'], equipment: [PLATE, 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip and trunk flexion)', plane: 'Sagittal',
  interp: 'authored balanced on the seat with a weight plate hugged to the chest (no hands on the floor): from leaning back with the legs long and hovering, the knees draw in toward the chest as the trunk curls up to meet them, then the legs push back out',
  muscles: { target: ['core', ...both('hip_flexors')], synergist: [...both('obliques'), ...both('quads')], stabilizer: [...both('ant_deltoid', 'forearm_flexors')], lengthened: both('spinal_extensors') },
  act: Object.assign({}, ABS_ACT, { core: [0.35, 0.85], hip_flexors: [0.35, 0.7], quads: [0.25, 0.15] }),
  breathing: { pattern: 'Breathe out as the knees come in, breathe in as the legs extend.', cadence: 'About 1.2 s in, 0.5 s hold, 1.8 s out' },
  prescription: { reps: '10-15', load: 'Plate of 5-10 kg hugged to the chest', tempo: '1.2-0.5-1.8-0.7 (in-hold-out-pause, seconds)', progression: 'Heavier plate, then slower reps' },
  phases: [
    ['setup', 'Lean back, legs out', 0.8, 'natural', 'Sit on the mat, hug a plate to the chest, lean back and lift the legs long just off the floor, balancing on the seat.', 0.4],
    ['in', 'Tuck', 1.2, 'exhale', 'Pull the knees to the chest and curl the trunk forward to meet them.', 1],
    ['hold', 'Squeeze', 0.5, 'hold', 'Squeeze the abs; feet stay off the floor.', 0.9],
    ['out', 'Extend', 1.8, 'inhale', 'Push the legs back out and lean back with control.', 0.45],
    ['reset', 'Hover', 0.7, 'natural', 'Hold the legs long just off the floor; repeat.', 0.4],
  ],
  mistakes: [['Feet touching down between reps', 'Keep them hovering; make the range smaller.'], ['Rounding the shoulders and dropping the chest', 'Chest up, plate tight to the chest.'], ['Rocking with momentum', 'Pause in and out.']],
  kin: [['Hip flexion', 'From about 45-50 degrees (legs out) to about 110-125 degrees (knees in) (clinical opinion; hip flexor and abdominal loading, Escamilla 2006).', ['escamilla2006']], ['Knee flexion', 'From near straight to about 100-120 degrees (clinical opinion)'], ['Trunk', 'Leaned back about 40-50 degrees, curling forward as the knees come in (clinical opinion)'], ['Plate', 'Hugged to the chest (clinical opinion)'], ['Tempo', 'About 1.2 s in, 1.8 s out (clinical opinion)']],
  sources: ['escamilla2006', 'mcgill1998'],
  safety: { cautions: ['Low-back pain: keep the legs higher and the range smaller.'], modify: ['Hands on the floor behind you for balance.'], regressions: ['Seated tuck crunch without a plate.', 'Hands on the floor.'], progressions: ['Heavier plate.', 'Plate held at arm\'s length.'] },
  notes: { core: 'Rectus abdominis curls the trunk and pelvis together (Escamilla 2006).', hip_flexors: 'Draw the legs in and hold them off the floor (Escamilla 2006).' },
  pathLabel: 'Knees in to the chest', pathPhase: 'in', camera: CAM(10, 8, 'side'), checks: { plantedContacts: [], measure: { name: 'hipFlexion', min: 90, max: 130 } },
  guides: [],
});
add({
  id: 'weighted-straight-leg-toe-touch-crunch', name: 'Weighted Straight Leg Toe Touch Crunch', url: '',
  aliases: ['Weighted toe touch crunch', 'Plate toe reach', 'Weighted vertical-leg crunch'],
  bodyPart: 'Waist (rectus abdominis)', secondary: ['Obliques', 'Anterior deltoid'], equipment: [PLATE, 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Isolation (trunk flexion)', plane: 'Sagittal',
  interp: 'authored supine with both legs straight up toward the ceiling, a weight plate held in both hands at 3 and 9 o\'clock with long arms; the head and shoulder blades curl off the mat as the plate reaches up toward the toes, then lower',
  muscles: { target: ['core'], synergist: [...both('obliques'), ...both('ant_deltoid')], stabilizer: [...both('hip_flexors', 'forearm_flexors', 'serratus')] },
  act: Object.assign({}, ABS_ACT, { core: [0.15, 0.85], ant_deltoid: [0.2, 0.4], hip_flexors: [0.2, 0.3] }),
  breathing: { pattern: 'Breathe out as you reach up, breathe in as you lower.', cadence: 'About 1 s up, short hold, about 1.5 s down' },
  prescription: { reps: '12-20', load: 'Light plate (2.5-10 kg)', tempo: '1-0.4-1.5-0.4 (up-hold-down-pause, seconds)', progression: 'Heavier plate, then a longer pause at the top' },
  phases: [
    ['setup', 'Legs up, plate overhead', 0.6, 'natural', 'Lie on your back, legs straight up toward the ceiling, plate held in both hands with long arms above the chest.', 0.15],
    ['curl', 'Reach up', 1.0, 'exhale', 'Curl the head and shoulder blades off the mat and reach the plate up toward the toes.', 0.85],
    ['squeeze', 'Squeeze', 0.4, 'hold', 'Squeeze the abs at the top; legs stay still.', 1],
    ['lower', 'Lower', 1.5, 'inhale', 'Lower the shoulders back down with control.', 0.3],
    ['rest', 'Pause', 0.4, 'natural', 'Short pause, then repeat.', 0.15],
  ],
  mistakes: [['Swinging the legs toward the plate', 'Legs stay still and vertical; the trunk does the work.'], ['Pulling with the neck', 'Keep the chin slightly tucked and lead with the chest.'], ['Bending the arms', 'Keep the arms long; the plate travels up, not toward the face.']],
  kin: [['Trunk curl', 'Shoulder blades off the mat (about 25-35 degrees of upper trunk flexion) (clinical opinion; crunch loading, Escamilla 2006).', ['escamilla2006']], ['Hip flexion', 'About 80-90 degrees, still (clinical opinion)'], ['Plate', 'Held in both hands at 3 and 9 o\'clock, arms long (clinical opinion)'], ['Tempo', 'About 1 s up, 1.5 s down (clinical opinion)']],
  sources: ['escamilla2006', 'sarti1996'],
  safety: { cautions: ['The plate is held over the face: use one you can grip securely.'], modify: ['Tight hamstrings: bend the knees a little.'], regressions: ['Toe touch crunch without a plate.'], progressions: ['Heavier plate.', 'Slower lowering.'] },
  notes: { core: 'Rectus abdominis curls the upper trunk off the mat (Escamilla 2006).', ant_deltoid: 'Holds the plate up at arm\'s length.' },
  pathLabel: 'Plate reaches up toward the toes', pathPhase: 'curl', camera: CAM(15, 12, 'side'), checks: { plantedContacts: [], measure: { name: 'trunkFlexion', min: 60, max: 90 } },
});
add({
  id: 'weighted-lying-twist', name: 'Weighted Lying Twist', url: '',
  aliases: ['Weighted lying knee drop twist', 'Plate windshield wiper (bent knee)', 'Supine weighted rotation'],
  bodyPart: 'Waist (obliques)', secondary: ['Rectus abdominis', 'Hip flexors', 'Anterior deltoid'], equipment: [PLATE, 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Isolation (trunk rotation)', plane: 'Transverse',
  interp: 'authored supine with the hips and knees bent to about 90 degrees (legs off the floor) and a weight plate held straight up over the chest in both hands; the knees lower together to the right and then to the left while the plate and shoulders stay still',
  muscles: { target: [...both('obliques')], synergist: ['core', ...both('hip_flexors')], stabilizer: [...both('ant_deltoid', 'forearm_flexors', 'lats')] },
  act: Object.assign({}, ABS_ACT, { obliques: [0.15, 0.8], core: [0.2, 0.5], ant_deltoid: [0.25, 0.35], lats: [0.08, 0.2] }),
  breathing: { pattern: 'Breathe in as the knees lower to the side, breathe out as you bring them back to the middle.', cadence: 'About 2 s down, 1.5 s back, each side' },
  prescription: { reps: '8-12 each side', load: 'Light plate (2.5-10 kg)', tempo: '1.6-0.5-1.5 (down-pause-back, seconds) each side', progression: 'Heavier plate, then straighter legs' },
  phases: [
    ['setup', 'Knees up, plate up', 0.6, 'natural', 'Lie on your back, hips and knees bent to 90 degrees, legs off the floor; hold a plate straight up over the chest.', 0.2],
    ['right', 'Knees to the right', 2.1, 'inhale', 'Lower both knees together to the right; the plate and shoulders stay still.', 0.85],
    ['center1', 'Back to the middle', 1.5, 'exhale', 'Pull the knees back to the middle with the obliques.', 0.5],
    ['left', 'Knees to the left', 2.1, 'inhale', 'Lower both knees together to the left.', 0.85],
    ['center2', 'Back to the middle', 1.9, 'exhale', 'Pull them back to the middle and repeat.', 0.3],
  ],
  mistakes: [['Shoulders lifting off the mat', 'Keep the upper back heavy; make the twist smaller.'], ['Knees separating', 'Keep the knees and feet together.'], ['Plate drifting with the legs', 'Keep the arms vertical, plate over the chest.']],
  kin: [['Pelvis rotation', 'About 40-60 degrees each side (clinical opinion)'], ['Hip and knee flexion', 'About 90 degrees each, held (clinical opinion)'], ['Plate', 'Straight up over the chest, still (clinical opinion)'], ['Tempo', 'About 2 s down, 1.5 s back (clinical opinion; oblique activation in rotation, McGill 1998)', ['mcgill1998']]],
  sources: ['mcgill1998', 'escamilla2006'],
  safety: { cautions: ['Low-back pain: smaller range and slower.', 'The plate is held over the face: use one you can grip securely.'], modify: ['Feet on the floor (knee drops).'], regressions: ['Without a plate.', 'Feet on the floor.'], progressions: ['Heavier plate.', 'Legs straighter.'] },
  notes: { obliques: 'Control the knees down to the side and pull them back (McGill 1998).', ant_deltoid: 'Holds the plate up over the chest.' },
  pathLabel: 'Knees lower to the side', pathPhase: 'right', camera: CAM(70, 35), checks: { plantedContacts: [], measure: { name: 'hipFlexion', min: 70, max: 110 } },
});

/* ---------------- medicine ball and stability ball ---------------- */
const MB = 'Medicine ball';
add({
  id: 'medicine-ball-single-leg-balance-throw', name: 'Medicine Ball Single Leg Balance Throw', url: '',
  aliases: ['Single-leg medicine ball chest pass', 'One-leg med ball wall throw', 'Single-leg balance chest throw'],
  bodyPart: 'Waist (core stability)', secondary: ['Chest', 'Shoulders', 'Hips (glute medius)', 'Calves'], equipment: [MB], difficulty: 'Intermediate',
  mechanics: 'Compound (horizontal push with single-leg balance)', plane: 'Sagittal', uni: true, laterality: 'Unilateral (stance on one leg)',
  interp: 'authored standing on the left leg with the right knee lifted, a medicine ball held at the chest; the ball is pushed out explosively in a chest pass to arm\'s length (the release point; the ball stays between the hands) and brought back, keeping the balance on one leg',
  muscles: { target: ['core', 'glute_med_l'], synergist: [...both('pec', 'triceps', 'ant_deltoid')], stabilizer: ['calves_l', 'quads_l', 'glute_max_l', 'hip_flexors_r', ...both('obliques', 'forearm_flexors')] },
  act: { core: [0.25, 0.7], glute_med: [0.3, 0.6], pec: [0.1, 0.7], triceps: [0.1, 0.7], ant_deltoid: [0.1, 0.6], calves: [0.3, 0.5], quads: [0.25, 0.4], glute_max: [0.2, 0.35], hip_flexors: [0.3, 0.35], obliques: [0.2, 0.45], forearm_flexors: [0.2, 0.35] },
  breathing: { pattern: 'Breathe in with the ball at the chest, breathe out sharply as you throw.', cadence: 'About 0.4 s throw, then reset' },
  prescription: { sets: '2-3', reps: '6-10 each leg', load: 'Light soft medicine ball (2-4 kg)', rest: '45-60 s', tempo: 'Explosive throw, controlled catch', progression: 'Heavier ball, then faster throws' },
  phases: [
    ['setup', 'Balance', 0.8, 'inhale', 'Stand on the left leg, right knee lifted, ball at the chest, elbows down, trunk tall.', 0.35],
    ['throw', 'Chest pass', 0.5, 'exhale', 'Push the ball out hard from the chest to arm\'s length and release.', 1],
    ['finish', 'Follow through', 0.5, 'natural', 'Arms long, stay balanced on one leg.', 0.6],
    ['return', 'Catch', 0.9, 'inhale', 'Catch and bring the ball back to the chest, soft elbows, still on one leg.', 0.5],
    ['reset', 'Reset', 0.8, 'natural', 'Settle the balance and repeat.', 0.35],
  ],
  mistakes: [['Putting the lifted foot down', 'Slow down and use a lighter ball; reset if needed.'], ['Leaning back as you throw', 'Brace the trunk and throw straight ahead.'], ['Locking the stance knee', 'Keep a soft knee.']],
  kin: [['Stance', 'Single leg, soft knee, other knee lifted (clinical opinion; instability raises trunk muscle demand, Behm 2010)', ['behm2010']], ['Elbow extension', 'From the chest to arm\'s length (clinical opinion)'], ['Ball', 'Held between the hands; the release point is shown, not the flight (standard coaching)'], ['Tempo', 'Explosive throw (clinical opinion; medicine ball power test, Stockbrugger 2006)', ['stockbrugger2006']]],
  sources: ['behm2010', 'stockbrugger2006'],
  safety: { cautions: ['Throw against a solid wall or to a partner with a clear area; use a soft ball.', 'Stand next to a support if your balance is unsure.'], modify: ['Lifted foot resting lightly on the stance ankle.'], regressions: ['Two-foot chest pass.', 'Single-leg balance holding the ball at the chest.'], progressions: ['Heavier ball.', 'Overhead throw on one leg.'] },
  notes: { core: 'Keeps the trunk still on one leg as the arms throw (Behm 2010).', glute_med_l: 'Holds the pelvis level on the stance leg.', pec: 'Pushes the ball out from the chest.' },
  pathLabel: 'Ball pushed out from the chest', pathPhase: 'throw', camera: CAM(35, 10), checks: { plantedContacts: ['leg_l'], measure: { name: 'kneeFlexion', min: 0, max: 20 } },
});
add({
  id: 'medicine-ball-kneeling-throw', name: 'Medicine Ball Kneeling Throw', url: '',
  aliases: ['Tall-kneeling overhead medicine ball throw', 'Kneeling soccer throw', 'Kneeling overhead med ball pass'],
  bodyPart: 'Waist (rectus abdominis)', secondary: ['Shoulders', 'Upper back (lats)', 'Triceps', 'Hips'], equipment: [MB, 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Compound (overhead throw from tall kneeling)', plane: 'Sagittal',
  interp: 'authored tall-kneeling on a mat with the toes tucked, a medicine ball held in both hands; the ball is taken back over and behind the head with the trunk arching a little, then thrown forward explosively (a soccer-style throw) to a release in front at about head height (the release point is shown; the ball stays between the hands)',
  muscles: { target: ['core', ...both('lats')], synergist: [...both('triceps', 'ant_deltoid', 'pec', 'obliques')], stabilizer: [...both('glute_max', 'quads', 'forearm_flexors')], lengthened: [] },
  act: { core: [0.15, 0.85], lats: [0.1, 0.7], triceps: [0.1, 0.65], ant_deltoid: [0.1, 0.5], pec: [0.1, 0.5], obliques: [0.1, 0.5], glute_max: [0.25, 0.45], quads: [0.2, 0.3], forearm_flexors: [0.2, 0.35] },
  breathing: { pattern: 'Breathe in as the ball goes back overhead, breathe out sharply as you throw.', cadence: 'About 0.9 s back, 0.4 s throw' },
  prescription: { sets: '3', reps: '6-10', load: 'Soft medicine ball (2-5 kg)', rest: '60 s', tempo: 'Controlled load, explosive throw', progression: 'Heavier ball, then throw for distance' },
  phases: [
    ['setup', 'Tall kneeling', 0.6, 'natural', 'Kneel tall on a mat, toes tucked, hips over the knees, ball held in both hands in front of the chest.', 0.15],
    ['load', 'Ball overhead', 0.9, 'inhale', 'Take the ball up and back behind the head, a slight arch through the trunk.', 0.45],
    ['throw', 'Throw', 0.4, 'exhale', 'Crunch the trunk forward and whip the ball over the head, releasing it in front at head height.', 1],
    ['finish', 'Follow through', 0.5, 'natural', 'Arms long toward the target, hips stay over the knees.', 0.5],
    ['reset', 'Reset', 1.0, 'natural', 'Bring the ball back to the chest and repeat.', 0.15],
  ],
  mistakes: [['Sitting back on the heels', 'Keep the hips over the knees; squeeze the glutes.'], ['Big arch in the low back at the load', 'Only a slight arch; ribs stay connected.'], ['Throwing with the arms alone', 'Start the throw with the trunk crunch.']],
  kin: [['Shoulder flexion', 'From the chest to about 170-180 degrees behind the head, then forward to about 110-120 degrees at release (clinical opinion)'], ['Trunk', 'Slight extension at the load, flexing forward through the throw (clinical opinion; medicine ball power, Stockbrugger 2006)', ['stockbrugger2006']], ['Hips', 'Over the knees, glutes tight (clinical opinion)'], ['Tempo', 'About 0.9 s load, 0.4 s throw (clinical opinion)']],
  sources: ['stockbrugger2006', 'escamilla2006'],
  safety: { cautions: ['Throw against a solid wall or to a partner with a clear area; use a soft ball.', 'Kneel on a mat or pad.'], modify: ['Shoulder pain overhead: chest pass from kneeling instead.'], regressions: ['Kneeling overhead reach without the throw.', 'Lighter ball.'], progressions: ['Heavier ball.', 'Standing overhead throw.'] },
  notes: { core: 'Rectus abdominis snaps the trunk forward to start the throw.', lats: 'Pull the arms down and forward from overhead.' },
  pathLabel: 'Ball from behind the head forward to release', pathPhase: 'throw', camera: CAM(10, 8, 'side'), checks: { measure: { name: 'trunkFlexion', min: 0, max: 30 } },
});
add({
  id: 'medicine-ball-woodchop-bulgarian-split-squat', name: 'Medicine Ball Woodchop Bulgarian Split Squat', url: '',
  aliases: ['Bulgarian split squat with medicine ball chop', 'Rear-foot-elevated split squat woodchop', 'Med ball chop split squat'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Waist (obliques)', 'Shoulders'], equipment: [MB, 'Flat bench'], difficulty: 'Advanced',
  mechanics: 'Compound (single-leg squat with a diagonal chop)', plane: 'Multiplanar', uni: true, laterality: 'Unilateral (right leg in front)',
  interp: 'authored with the top of the left foot on a bench behind and the right foot a long step ahead; standing tall the ball is held high over the left shoulder with long arms, and as the body lowers into the split squat the ball chops diagonally down across the body to the outside of the right knee, then rises back up the same diagonal as the body stands',
  muscles: { target: ['quads_r', 'glute_max_r', ...both('obliques')], synergist: ['hamstrings_r', 'adductors_r', 'glute_med_r', 'core', ...both('lats', 'ant_deltoid')], stabilizer: [...both('spinal_extensors', 'forearm_flexors'), 'hip_flexors_l'], lengthened: ['hip_flexors_l'] },
  act: { quads: [0.15, 0.85], glute_max: [0.15, 0.75], obliques: [0.15, 0.7], hamstrings: [0.1, 0.45], adductors: [0.1, 0.4], glute_med: [0.2, 0.5], core: [0.15, 0.5], lats: [0.1, 0.45], ant_deltoid: [0.15, 0.4], spinal_extensors: [0.15, 0.4], forearm_flexors: [0.2, 0.35], hip_flexors: [0.1, 0.25] },
  breathing: { pattern: 'Breathe in at the top, breathe out as you chop down, breathe in as you rise.', cadence: 'About 1.6 s down, short pause, 1.4 s up' },
  prescription: { sets: '2-3 per side', reps: '8-10', load: 'Medicine ball (2-5 kg)', rest: '60-90 s', tempo: '1.6-0.3-1.4-0.7 (down-pause-up-pause, seconds)', progression: 'Heavier ball, then a deeper split squat' },
  phases: [
    ['setup', 'Ball high', 0.7, 'inhale', 'Rear foot laces down on the bench, front foot a long step ahead; hold the ball high over the left shoulder with long arms.', 0.3],
    ['lower', 'Chop down', 1.6, 'exhale', 'Lower into the split squat while chopping the ball diagonally down to the outside of the front knee.', 0.9],
    ['bottom', 'Bottom', 0.3, 'hold', 'Front thigh about parallel, ball beside the front knee, trunk turned toward the front leg.', 1],
    ['rise', 'Rise and lift', 1.4, 'inhale', 'Drive up through the front heel and lift the ball back up the diagonal over the left shoulder.', 0.8],
    ['reset', 'Reset', 0.7, 'natural', 'Stand tall with the ball high, then repeat; switch sides after the set.', 0.3],
  ],
  mistakes: [['Front knee caving in during the chop', 'Keep the knee over the middle of the foot as you turn.'], ['Chopping with the arms only', 'Turn the trunk with the chop; the ball follows the shoulders.'], ['Pushing off the rear foot', 'The rear foot only balances.']],
  kin: [['Front knee flexion', 'From soft to about 90-95 degrees at the bottom (clinical opinion; split squat demand, Song 2023)', ['song2023']], ['Trunk rotation', 'From turned toward the rear-leg side at the top to turned toward the front leg at the bottom (clinical opinion)'], ['Ball path', 'High over the rear-leg shoulder to the outside of the front knee (standard coaching)'], ['Rear foot', 'Laces down on a bench about knee height (clinical opinion)'], ['Tempo', 'About 1.6 s down, 1.4 s up (clinical opinion)']],
  sources: ['song2023', 'mausehund2019'],
  safety: { cautions: ['Balance: set up next to a support; step out of the rear-foot position carefully.', 'Use a light ball and a smooth chop.'], modify: ['Knee pain: shallower split squat.'], regressions: ['Split squat with the rear foot on the floor and the same chop.', 'Bulgarian split squat holding the ball at the chest.'], progressions: ['Heavier ball.', 'Deeper range.'] },
  notes: { quads_r: 'Straighten the front knee out of the split squat.', glute_max_r: 'Extends the front hip.', obliques_r: 'Turn and control the trunk through the diagonal chop.', obliques_l: 'Turn and control the trunk through the diagonal chop.' },
  pathLabel: 'Ball chops down across the body', pathPhase: 'lower', camera: CAM(40, 12), checks: { plantedContacts: ['leg_r', 'bench_l'], measure: { name: 'kneeFlexion', min: 60, max: 110 } },
});
add({
  id: 'squat-with-ball-behind-back', name: 'Squat with Ball behind Back', url: '',
  aliases: ['Stability ball wall squat', 'Swiss ball wall squat', 'Ball wall squat'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Adductors', 'Core'], equipment: ['Stability ball', 'Wall'],
  mechanics: 'Compound (squat with back support)', plane: 'Sagittal',
  interp: 'authored with a 65 cm stability ball pinned between the low back and a wall, feet planted a little ahead of the hips and hip width apart, arms reaching forward; the body squats down until the thighs are about parallel, the ball sliding down the wall with the back, then stands back up',
  muscles: { target: [...both('quads')], synergist: [...both('glute_max', 'adductors')], stabilizer: ['core', ...both('hamstrings', 'calves', 'ant_deltoid')] },
  act: { quads: [0.1, 0.75], glute_max: [0.08, 0.5], adductors: [0.08, 0.4], core: [0.1, 0.25], hamstrings: [0.08, 0.25], calves: [0.08, 0.2], ant_deltoid: [0.15, 0.25] },
  breathing: { pattern: 'Breathe in on the way down, breathe out as you stand.', cadence: 'About 2 s down, short pause, 1.5 s up' },
  prescription: { reps: '10-15', load: 'Body weight (dumbbells at the sides to progress)', tempo: '2-0.5-1.5-0.5 (down-pause-up-pause, seconds)', progression: 'Slower lowering, then dumbbells, then one leg' },
  phases: [
    ['setup', 'Lean on the ball', 0.6, 'natural', 'Stand with a stability ball between the low back and a wall, feet hip width and a little ahead of the hips, arms reaching forward.', 0.15],
    ['lower', 'Squat down', 2.0, 'inhale', 'Bend the knees and sit down, rolling the ball down the wall with the back.', 0.8],
    ['bottom', 'Bottom', 0.5, 'hold', 'Thighs about parallel, knees over the feet, back against the ball.', 1],
    ['rise', 'Stand up', 1.5, 'exhale', 'Push through the whole foot and stand back up, the ball rolling up the wall.', 0.7],
    ['reset', 'Pause', 0.5, 'natural', 'Short pause at the top, then repeat.', 0.15],
  ],
  mistakes: [['Feet too close to the wall', 'Step the feet forward so the knees stay over the ankles at the bottom.'], ['Knees caving in', 'Push the knees out over the toes.'], ['Rising onto the toes', 'Keep the heels down; push through the whole foot.']],
  kin: [['Knee flexion', 'From nearly straight to about 90 degrees (thighs about parallel) (clinical opinion; squat knee loading, Escamilla 1998).', ['escamilla1998']], ['Hip flexion', 'To about 80-90 degrees at the bottom (clinical opinion)'], ['Trunk', 'Upright, back on the ball (clinical opinion)'], ['Ball', 'Pinned between the low back and the wall (standard technique)'], ['Tempo', 'About 2 s down, 1.5 s up (clinical opinion)']],
  sources: ['escamilla1998', 'anderson2005'],
  safety: { cautions: ['Use a ball rated for exercise on a non-slip floor.', 'Knee pain: stop higher.'], modify: ['Smaller range.'], regressions: ['Partial range.', 'Box squat.'], progressions: ['Dumbbells at the sides.', 'Single-leg ball wall squat.', 'Hold the bottom 5 s.'] },
  notes: { quads: 'Straighten the knees to stand.', glute_max: 'Extends the hips out of the bottom.' },
  pathLabel: 'Hips down along the wall', pathPhase: 'lower', camera: CAM(60, 12), checks: { measure: { name: 'kneeFlexion', min: 70, max: 110 } },
});

/* ---------------- planks ---------------- */
add({
  id: 'plank-prone-plate-switch', name: 'Plank Prone Plate Switch', url: '',
  aliases: ['Plank plate drag', 'High plank plate pull-through', 'Plank plate transfer'],
  bodyPart: 'Waist (core, anti-rotation)', secondary: ['Shoulders', 'Chest', 'Obliques'], equipment: [PLATE], difficulty: 'Intermediate',
  mechanics: 'Compound (anti-rotation plank with a one-arm reach)', plane: 'Transverse', uni: true, laterality: 'Unilateral (right hand moves the plate)',
  interp: 'authored in a high plank on the hands and the balls of the feet with a small plate lying flat on the floor outside the right hand; the right hand takes the plate by the rim and slides it across the floor in front of the hands to the left side, lets it rest, and slides it back, while the hips stay level (the player mirrors the other side)',
  muscles: { target: ['core', ...both('obliques')], synergist: [...both('ant_deltoid', 'serratus'), 'pec_l', 'triceps_l'], stabilizer: [...both('glute_max', 'quads'), 'forearm_flexors_r', 'lat_deltoid_l'] },
  act: { core: [0.35, 0.65], obliques: [0.3, 0.7], ant_deltoid: [0.3, 0.55], serratus: [0.3, 0.55], pec: [0.25, 0.5], triceps: [0.25, 0.5], glute_max: [0.2, 0.3], quads: [0.2, 0.3], forearm_flexors: [0.1, 0.3], lat_deltoid: [0.2, 0.4] },
  breathing: { pattern: 'Breathe steadily; breathe out as the plate slides across.', cadence: 'About 1.6 s across, short pause, 1.6 s back' },
  prescription: { sets: '3', reps: '6-10 slides each way', load: 'Light plate (2.5-5 kg)', rest: '45-60 s', tempo: 'About 1.6 s each slide', progression: 'Heavier plate, then feet closer together' },
  phases: [
    ['setup', 'High plank', 0.8, 'natural', 'High plank on the hands and the balls of the feet, body in one line, a small plate flat on the floor outside the right hand, held by the rim.', 0.4],
    ['across', 'Slide across', 1.6, 'exhale', 'Slide the plate across the floor in front of the hands to the left side; hips stay level and square.', 1],
    ['rest', 'Pause', 0.5, 'natural', 'Plate on the left side, body still.', 0.8],
    ['back', 'Slide back', 1.6, 'exhale', 'Slide it back to the right side.', 1],
    ['reset', 'Reset', 0.5, 'natural', 'Steady plank; repeat, then switch hands.', 0.4],
  ],
  mistakes: [['Hips rotating toward the moving arm', 'Squeeze the glutes and brace; widen the feet if needed.'], ['Hips sagging', 'Keep the body in one line from heels to head.'], ['Lifting the plate instead of sliding it', 'Keep it on the floor; slow and smooth.']],
  kin: [['Body line', 'Straight from heels to head (clinical opinion; plank trunk demand, Calatayud 2015)', ['calatayud2015']], ['Support', 'Left hand and both feet while the right hand moves the plate (clinical opinion)'], ['Plate path', 'Across the floor in front of the hands (standard coaching)'], ['Tempo', 'About 1.6 s per slide (clinical opinion)']],
  sources: ['calatayud2015', 'mcgill1998'],
  safety: { cautions: ['Use a smooth floor or a plate with a flat face so it slides easily.', 'Wrist pain: plank on the fists or on dumbbell handles.'], modify: ['Feet wider for a steadier base.'], regressions: ['From the knees.', 'Plank shoulder taps.'], progressions: ['Heavier plate.', 'Feet together.'] },
  notes: { core: 'Holds the body line on three points of support.', obliques: 'Resist the hips turning as one hand leaves the floor.', serratus: 'Keeps the supporting shoulder blade flat on the rib cage.' },
  pathLabel: 'Plate slides across in front of the hands', pathPhase: 'across', camera: CAM(25, 35), checks: { plantedContacts: ['arm_l', 'leg_r', 'leg_l'], measure: { name: 'trunkFlexion', min: 60, max: 100 } },
});

add({
  id: 'side-plank-lift-on-a-padded-stool', name: 'Side Plank Lift on a Padded Stool', url: '',
  aliases: ['Elevated side plank hip lift', 'Incline side plank hip raise', 'Side plank dip on a stool'],
  bodyPart: 'Waist (obliques)', secondary: ['Hips (glute medius)', 'Shoulders'], equipment: ['Padded stool'],
  mechanics: 'Isolation (lateral trunk flexion, hip lift)', plane: 'Frontal', uni: true, laterality: 'Unilateral (right side down)',
  interp: 'authored as a forearm side plank with the right forearm on a padded stool (about 45 cm high) and the feet stacked on the floor, the top arm resting along the side; the hips lower toward the floor and lift back up to a straight line, repeatedly (the player mirrors the other side)',
  muscles: { target: ['obliques_r', 'core'], synergist: ['glute_med_r', 'obliques_l'], stabilizer: ['lat_deltoid_r', 'serratus_r', 'infraspinatus_r', 'spinal_extensors_r', 'adductors_l'] },
  act: { obliques: [0.2, 0.6], core: [0.2, 0.45], glute_med: [0.15, 0.45], lat_deltoid: [0.2, 0.35], serratus: [0.2, 0.35], infraspinatus: [0.15, 0.25], spinal_extensors: [0.1, 0.2], adductors: [0.1, 0.2] },
  breathing: { pattern: 'Breathe in as the hips lower, breathe out as you lift them.', cadence: 'About 1.5 s down, 1.2 s up' },
  prescription: { sets: '2-3 per side', reps: '10-15', load: 'Body weight (the stool makes it easier than a floor side plank)', rest: '30-60 s', tempo: '1.5-0.3-1.2-0.6 (down-pause-up-hold, seconds)', progression: 'Lower stool, then floor side plank hip lifts' },
  phases: [
    ['setup', 'Side plank', 0.6, 'natural', 'Right forearm on a padded stool, elbow under the shoulder, feet stacked on the floor, body in one line, top arm along the side.', 0.4],
    ['lower', 'Lower the hips', 1.5, 'inhale', 'Lower the hips toward the floor under control.', 0.5],
    ['bottom', 'Bottom', 0.3, 'hold', 'Hips low, shoulder still stacked over the elbow.', 0.55],
    ['lift', 'Lift', 1.2, 'exhale', 'Lift the hips back up to a straight line by squeezing the waist on the down side.', 1],
    ['reset', 'Hold', 0.6, 'natural', 'Hold the straight line briefly, then repeat; switch sides after the set.', 0.7],
  ],
  mistakes: [['Shoulder sinking toward the ear', 'Push the forearm into the stool, shoulder away from the ear.'], ['Hips rolling forward or back', 'Keep the hips stacked; body in one plane.'], ['Dropping fast', 'Lower slowly; lift with the waist.']],
  kin: [['Hip drop', 'About 10-15 cm below the straight line (clinical opinion)'], ['Body line', 'Straight at the top, feet to shoulders (clinical opinion; side bridge demand, McGill 1998)', ['mcgill1998']], ['Elbow', 'Under the shoulder on the stool (clinical opinion)'], ['Tempo', 'About 1.5 s down, 1.2 s up (clinical opinion)']],
  sources: ['mcgill1998', 'escamilla2006'],
  safety: { cautions: ['Use a stable stool or box that cannot slide; pad it for the forearm.', 'Shoulder pain: stop.'], modify: ['Bend the knees (shorter lever).'], regressions: ['Hold the elevated side plank without the lifts.', 'Knees bent on the floor.'], progressions: ['Floor side plank hip lifts.', 'Top leg raised.'] },
  notes: { obliques_r: 'Side-bend the trunk to lift the hips (McGill 1998).', glute_med_r: 'Lifts the pelvis from below.', lat_deltoid_r: 'Holds the supporting shoulder.' },
  pathLabel: 'Hips lift back to a straight line', pathPhase: 'lift', camera: CAM(40, 15), checks: { plantedContacts: ['arm_r', 'leg_r', 'leg_l'], measure: { name: 'trunkFlexion', min: 40, max: 100 } },
});

/* ---------------- rings and suspension straps ---------------- */
const RINGS = ['Gymnastic rings (one strap per ring)', 'Pull-up bar or ring frame (anchor)'];
const RING_CAUTIONS = ['Check the anchor, straps and buckles before each set.', 'Wrist or elbow pain: shorten the hold or use a regression (clinical opinion).'];
add({
  id: 'ring-tuck-planche', name: 'Ring Tuck Planche', url: '',
  aliases: ['Tuck planche on rings', 'Ring tuck planche hold', 'Gymnastic ring tuck planche'],
  bodyPart: 'Waist (core) and shoulders', secondary: ['Front shoulders', 'Chest', 'Serratus anterior', 'Biceps'], equipment: RINGS, difficulty: 'Advanced',
  mechanics: 'Isometric (straight-arm shoulder flexion with the knees tucked)', plane: 'Sagittal',
  interp: 'authored on rings at about hip height: straight arms, shoulders protracted and leaning ahead of the hands, the knees tucked tight to the chest and the feet off the floor, back rounded and roughly level; set up, lean a little further and brace, hold, ease back',
  muscles: { target: [...both('ant_deltoid'), 'core'], synergist: [...both('pec', 'serratus', 'biceps', 'triceps')], stabilizer: [...both('obliques', 'hip_flexors', 'forearm_flexors', 'lats')] },
  act: { ant_deltoid: [0.45, 0.9], core: [0.4, 0.8], pec: [0.3, 0.6], serratus: [0.35, 0.75], biceps: [0.3, 0.6], triceps: [0.3, 0.55], obliques: [0.25, 0.45], hip_flexors: [0.3, 0.55], forearm_flexors: [0.35, 0.5], lats: [0.2, 0.35] },
  breathing: { pattern: 'Brace and breathe shallowly through the hold; do not hold the breath.', cadence: 'Hold 3-10 s' },
  prescription: { sets: '4-6', reps: '3-10 s hold', load: 'Body weight', rest: '90-120 s', tempo: 'Hold', progression: 'Advanced tuck (flatter back, hips further from the chest), then straddle planche' },
  phases: [
    ['setup', 'Set up', 0.8, 'natural', 'Rings at about hip height; support on straight arms, then lean forward and tuck the knees to the chest, feet off the floor.', 0.5],
    ['brace', 'Brace', 0.8, 'exhale', 'Push the rings down and away (protract), lock the elbows, round the back.', 0.8],
    ['hold', 'Hold the tuck planche', 4.0, 'natural', 'Hold the hips at about shoulder height, knees tight to the chest, shoulders ahead of the hands.', 0.85],
    ['release', 'Ease off', 0.8, 'inhale', 'Lean back slightly to ease off.', 0.6],
    ['reset', 'Reset', 0.6, 'natural', 'Reset and repeat.', 0.5],
  ],
  mistakes: [['Bent elbows', 'Lock the arms straight; shorten the hold.'], ['Not leaning far enough', 'Shoulders must sit ahead of the hands to balance the tucked legs.'], ['Shoulder blades pinched back', 'Push the rings away (protract) the whole time.']],
  kin: [['Tuck', 'Hips and knees fully bent, knees at the chest (clinical opinion)'], ['Shoulder lean', 'Shoulders ahead of the hands; straight-arm planche work loads the front shoulders and biceps strongly (clinical opinion)'], ['Rings', 'Straps hang near vertical just outside the hands (geometry)'], ['Tempo', 'Short maximal holds (clinical opinion; scapular protraction, Ludewig 2004)', ['ludewig2004']]],
  sources: ['mckenzie2022', 'ludewig2004', 'mcgill1998'],
  safety: { cautions: [...RING_CAUTIONS, 'Straight-arm strength stresses the biceps tendon and elbows: build up over months.'], modify: ['Toes lightly on the floor (planche lean).'], regressions: ['Ring support hold.', 'Floor tuck planche on parallettes.'], progressions: ['Advanced tuck planche.', 'Straddle planche on rings.'] },
  notes: { ant_deltoid: 'Holds the straight arms forward against the body\'s weight.', serratus: 'Protracts the shoulder blades (Ludewig 2004).', core: 'Holds the tuck and the rounded back.' },
  pathLabel: 'Lean forward into the tuck planche', pathPhase: 'brace', camera: CAM(60, 10), checks: { plantedContacts: ['arm_r', 'arm_l'], measure: { name: 'rootTravel', min: 0, max: 20 } },
});
add({
  id: 'suspender-oblique-rollout', name: 'Suspender Oblique Rollout', url: '',
  aliases: ['Suspension trainer oblique fallout', 'TRX oblique rollout', 'Diagonal suspension fallout'],
  bodyPart: 'Waist (obliques)', secondary: ['Rectus abdominis', 'Lats', 'Shoulders'], equipment: ['Suspension trainer straps', 'Pull-up bar (anchor)'], difficulty: 'Intermediate',
  mechanics: 'Compound (straight-arm anti-extension with a diagonal reach)', plane: 'Multiplanar',
  interp: 'authored facing away from a suspension anchor, a handle in each hand, leaning forward on the balls of the feet with the body straight; keeping the arms straight, the handles sweep forward and up diagonally to the right of the head as the body falls forward in one line, then press down to return (the player mirrors the other side)',
  muscles: { target: [...both('obliques'), 'core'], synergist: [...both('lats', 'ant_deltoid', 'serratus')], stabilizer: [...both('glute_max', 'quads', 'triceps', 'forearm_flexors')], lengthened: [] },
  act: { obliques: [0.15, 0.8], core: [0.2, 0.85], lats: [0.15, 0.6], ant_deltoid: [0.15, 0.5], serratus: [0.15, 0.5], glute_max: [0.15, 0.35], quads: [0.15, 0.3], triceps: [0.15, 0.3], forearm_flexors: [0.2, 0.35] },
  breathing: { pattern: 'Breathe in as you fall forward, breathe out as you press the handles down to return.', cadence: 'About 2 s out, short hold, 1.6 s back' },
  prescription: { sets: '2-3 per side', reps: '6-10', load: 'Body weight (steeper body angle is harder)', rest: '60 s', tempo: '2-0.5-1.6-0.5 (out-hold-back-pause, seconds)', progression: 'Walk the feet back for a lower body angle' },
  phases: [
    ['setup', 'Lean on the handles', 0.8, 'natural', 'Face away from the anchor, handles in front of the chest, arms straight, leaning forward on the balls of the feet with the body straight.', 0.2],
    ['lower', 'Fall out diagonally', 2.0, 'inhale', 'Keep the arms straight and let the handles sweep up and to the right of the head as the body falls forward in one line.', 0.85],
    ['bottom', 'Hold', 0.5, 'hold', 'Hold the stretched position; ribs down, hips square, no sag.', 1],
    ['press', 'Press back', 1.6, 'exhale', 'Press the handles down and back along the same diagonal to return.', 0.75],
    ['reset', 'Reset', 0.5, 'natural', 'Reset and repeat; switch sides after the set.', 0.2],
  ],
  mistakes: [['Hips sagging', 'Brace and squeeze the glutes; stop where you can hold the line.'], ['Hips twisting toward the reach', 'Keep the hips square to the floor.'], ['Bending the elbows', 'Keep the arms straight; shorten the range.']],
  kin: [['Body angle', 'From about 60-70 degrees to about 30 degrees above the floor (clinical opinion)'], ['Shoulder flexion', 'Arms straight from in front of the chest to beside the head on the reach side (clinical opinion; suspension fallout core demand, McGill 2010)', ['mcgill2010']], ['Straps', 'Anchor behind and above, straps taut (geometry)'], ['Tempo', 'About 2 s out, 1.6 s back (clinical opinion)']],
  sources: ['mcgill2010', 'calatayud2015'],
  safety: { cautions: ['Check the anchor and straps before each set.', 'Low-back pain: smaller range, steeper body angle.'], modify: ['Steeper body angle (feet closer to the anchor).'], regressions: ['Straight suspension fallout.', 'Kneeling version.'], progressions: ['Lower body angle.', 'Slower lowering.'] },
  notes: { obliques: 'Resist the trunk bending and turning as the arms reach diagonally.', core: 'Resists extension as the body falls forward.', lats: 'Pull the handles back down to return.' },
  pathLabel: 'Handles sweep up and to the right', pathPhase: 'lower', camera: CAM(60, 15), checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'trunkFlexion', min: 0, max: 90 } },
});

/* ---------------- incline Svend press ---------------- */
add({
  id: 'incline-svend-press', name: 'Incline Svend Press', url: '',
  aliases: ['Incline squeeze press', 'Incline bench Svend press', 'Incline plate-squeeze press (dumbbell)'],
  bodyPart: 'Chest (upper pectorals)', secondary: ['Anterior deltoid', 'Triceps'], equipment: ['Dumbbell', 'Adjustable bench (incline)'],
  mechanics: 'Compound (isometric palm squeeze with a press)', plane: 'Sagittal',
  interp: 'authored lying back on a bench inclined about 35 degrees, feet flat, one dumbbell held horizontally across the body and squeezed between flat palms over the upper chest (fingers pointing up and away); squeezing hard, the hands press out from the chest until the arms are almost straight, then return (the load is squeezed between the palms as in the library\'s Svend presses; the plate gear is only held by the rim)',
  muscles: { target: [...both('pec')], synergist: [...both('ant_deltoid', 'triceps')], stabilizer: [...both('serratus', 'forearm_flexors'), 'core'] },
  act: { pec: [0.25, 0.85], ant_deltoid: [0.2, 0.6], triceps: [0.15, 0.55], serratus: [0.1, 0.4], forearm_flexors: [0.25, 0.45], core: [0.08, 0.15] },
  breathing: { pattern: 'Breathe out as you press, breathe in as the hands come back.', cadence: 'About 1.5 s out, 1 s squeeze, 1.5 s back' },
  prescription: { sets: '3', reps: '10-15', load: 'Light dumbbell (or two small plates) squeezed hard', rest: '45-60 s', tempo: '1.5-1-1.5-0.5 (press-squeeze-return-pause, seconds)', progression: 'Heavier dumbbell, then longer squeezes' },
  phases: [
    ['setup', 'Palms together over the chest', 0.8, 'natural', 'Lie back on an incline bench, feet flat; squeeze a dumbbell between flat palms over the upper chest, elbows out.', 0.35],
    ['press', 'Press out', 1.5, 'exhale', 'Squeeze hard and press the dumbbell straight out from the chest.', 0.8],
    ['squeeze', 'Squeeze', 0.9, 'exhale', 'Arms almost straight; keep squeezing the palms together.', 0.9],
    ['lower', 'Return', 1.5, 'inhale', 'Bring the dumbbell back to just above the chest, still squeezing.', 0.5],
    ['reset', 'Reset', 0.5, 'natural', 'Reset and go again.', 0.35],
  ],
  mistakes: [['Letting the squeeze go soft', 'Squeeze the dumbbell for the whole rep.'], ['Shrugging toward the ears', 'Keep the shoulders down on the pad.'], ['Arching off the bench', 'Keep the back on the pad.']],
  kin: [['Grip', 'Dumbbell squeezed between flat palms throughout (clinical opinion)'], ['Elbow flexion', 'Well bent at the chest, almost straight at the end (clinical opinion)'], ['Bench angle', 'About 30-45 degrees; incline pressing shifts work toward the upper pectorals (clinical opinion; Saeterbakken 2011)', ['saeterbakken2011']], ['Tempo', 'About 1.5 s out, 1 s squeeze, 1.5 s back (clinical opinion)']],
  sources: ['saeterbakken2011', 'campos2020'],
  safety: { cautions: ['Use a light dumbbell you can squeeze securely; it is held over the face and chest.'], modify: ['Wrist discomfort: point the fingers more upward.'], regressions: ['Lying floor Svend press.', 'Standing Svend press.'], progressions: ['Heavier dumbbell.', 'Longer squeeze holds.'] },
  notes: { pec: 'Main target: the palm squeeze is horizontal adduction held isometrically while the arms press out; the incline biases the clavicular fibres.', ant_deltoid: 'Raises the arms out from the chest.', triceps: 'Straightens the elbows.' },
  pathLabel: 'Dumbbell presses out from the chest', pathPhase: 'press', camera: CAM(40, 12), checks: { measure: { name: 'trunkFlexion', min: 30, max: 80 } },
});

/* ---------------- standing plate complexes ---------------- */
add({
  id: 'weighted-plate-side-twist-from-squat', name: 'Weighted Plate Side Twist from Squat', url: '',
  aliases: ['Plate squat to rotation', 'Squat to plate twist', 'Plate squat with alternating rotation'],
  bodyPart: 'Thighs and waist', secondary: ['Hips (glutes)', 'Obliques', 'Shoulders'], equipment: [PLATE], difficulty: 'Intermediate',
  mechanics: 'Compound (squat with trunk rotation)', plane: 'Multiplanar',
  interp: 'authored holding a weight plate by the rim in front of the chest: squat down, then drive up while turning the trunk and hips to the right and pushing the plate out to the right at shoulder height with long arms; back down to the squat, then up turning to the left; the feet stay planted (the catalogue lists it under plyometrics: done briskly, the drive can finish on the toes)',
  muscles: { target: [...both('quads', 'glute_max', 'obliques')], synergist: [...both('adductors', 'hamstrings', 'ant_deltoid'), 'core'], stabilizer: [...both('calves', 'spinal_extensors', 'forearm_flexors', 'serratus')] },
  act: { quads: [0.15, 0.75], glute_max: [0.15, 0.65], obliques: [0.1, 0.65], adductors: [0.1, 0.4], hamstrings: [0.1, 0.35], ant_deltoid: [0.15, 0.55], core: [0.15, 0.5], calves: [0.1, 0.35], spinal_extensors: [0.15, 0.35], forearm_flexors: [0.2, 0.4], serratus: [0.1, 0.35] },
  breathing: { pattern: 'Breathe in on the way down, breathe out as you drive up and turn.', cadence: 'About 1 s down, 1 s up and turn, each side' },
  prescription: { sets: '2-3', reps: '6-10 each side', load: 'Plate of 5-15 kg', rest: '60-90 s', tempo: 'Controlled squat, brisk drive and turn', progression: 'Heavier plate, then a faster drive' },
  phases: [
    ['setup', 'Plate at the chest', 0.5, 'natural', 'Stand with the feet a little wider than the hips, a plate held by the rim in front of the chest.', 0.15],
    ['squat1', 'Squat', 1.0, 'inhale', 'Squat down with the plate at the chest, chest up.', 0.6],
    ['twistR', 'Drive up and turn right', 1.0, 'exhale', 'Drive up, turn the hips and trunk to the right and push the plate out to the right at shoulder height.', 1],
    ['squat2', 'Back to the squat', 1.0, 'inhale', 'Bring the plate back to the chest as you squat again.', 0.6],
    ['twistL', 'Drive up and turn left', 1.0, 'exhale', 'Drive up turning to the left, plate out to the left.', 1],
    ['reset', 'Stand', 0.8, 'natural', 'Bring the plate back to the chest and stand; repeat.', 0.15],
  ],
  mistakes: [['Twisting the knees', 'Let the hips and the back foot pivot; knees track over the toes.'], ['Rounding the back in the squat', 'Chest up, plate close to the chest.'], ['Arms doing all the turning', 'Turn the hips and trunk together.']],
  kin: [['Knee flexion', 'From nearly straight to about 90-100 degrees in the squat (clinical opinion; squat knee loading, Escamilla 1998)', ['escamilla1998']], ['Trunk rotation', 'About 40-60 degrees to each side at the top (clinical opinion)'], ['Plate', 'At the chest in the squat, out at shoulder height with long arms in the turn (clinical opinion)'], ['Tempo', 'About 1 s down, 1 s up and turn (clinical opinion)']],
  sources: ['escamilla1998', 'ikeda2009'],
  safety: { cautions: ['Turn on a clear floor; keep the plate under control at the end of each turn.'], modify: ['Back pain: smaller turn, lighter plate.'], regressions: ['Plate squat without the turn.', 'Standing plate rotation.'], progressions: ['Heavier plate.', 'Faster drive onto the toes.'] },
  notes: { quads: 'Straighten the knees out of the squat.', obliques: 'Turn the trunk with the plate and stop it at the end of the turn (Ikeda 2009).', ant_deltoid: 'Push the plate out to arm\'s length.' },
  pathLabel: 'Plate out to the right as you rise', pathPhase: 'twistR', camera: CAM(70, 12), checks: { measure: { name: 'kneeFlexion', min: 60, max: 110 } },
});

add({
  id: 'weighted-plate-deadlift-rear-lunge-with-overhead-press', name: 'Weighted Plate Deadlift Rear Lunge with Overhead Press', url: '',
  aliases: ['Plate RDL to reverse lunge to press', 'Plate deadlift, lunge and press complex', 'Plate Romanian deadlift reverse lunge overhead press'],
  bodyPart: 'Hips (glutes, hamstrings)', secondary: ['Thighs (quadriceps)', 'Shoulders', 'Core'], equipment: [PLATE], difficulty: 'Intermediate',
  mechanics: 'Compound (hip hinge, single-leg squat and vertical press complex)', plane: 'Sagittal', uni: true, laterality: 'Unilateral (right leg steps back)',
  interp: 'authored as one complex with a weight plate held by the rim: a Romanian deadlift (hips back, plate down the front of the legs to the shins) and back up, the plate brought up to the chest, a reverse lunge with the right leg stepping back and in again, then the plate pressed overhead and lowered back to the thighs (the player mirrors the stepping leg)',
  muscles: { target: [...both('glute_max', 'hamstrings'), 'quads_l'], synergist: [...both('spinal_extensors', 'ant_deltoid', 'triceps', 'adductors'), 'quads_r'], stabilizer: ['core', ...both('upper_traps', 'serratus', 'forearm_flexors', 'calves', 'glute_med')] },
  act: { glute_max: [0.1, 0.75], hamstrings: [0.1, 0.7], quads: [0.1, 0.7], spinal_extensors: [0.15, 0.55], ant_deltoid: [0.1, 0.65], triceps: [0.1, 0.55], adductors: [0.1, 0.4], core: [0.15, 0.45], upper_traps: [0.1, 0.45], serratus: [0.1, 0.45], forearm_flexors: [0.2, 0.4], calves: [0.1, 0.3], glute_med: [0.1, 0.4] },
  breathing: { pattern: 'Breathe in as you hinge, out as you stand; in as you step back, out as you drive up; out as you press.', cadence: 'About 1.2 s down and 1 s up in the deadlift, about 3.7 s for the lunge, 1 s press' },
  prescription: { sets: '2-3', reps: '5-8 each leg', load: 'Plate of 5-15 kg', rest: '60-90 s', tempo: 'Controlled throughout', progression: 'Heavier plate, then a pause at the bottom of each part' },
  phases: [
    ['setup', 'Plate at the thighs', 0.5, 'natural', 'Stand tall, feet hip width, a plate held by the rim at 3 and 9 o\'clock in front of the thighs.', 0.15],
    ['hinge', 'Deadlift down', 1.2, 'inhale', 'Push the hips back with soft knees and a flat back; the plate slides down the front of the legs to the shins.', 0.8],
    ['rise', 'Stand up', 1.0, 'exhale', 'Drive the hips forward and stand tall.', 0.7],
    ['rack', 'Plate to the chest', 0.6, 'natural', 'Bring the plate up in front of the chest, elbows bent.', 0.3],
    ['lunge', 'Reverse lunge', 3.65, 'inhale', 'Step the right foot back, lower the back knee toward the floor, drive up through the front heel and step in.', 0.85],
    ['press', 'Press overhead', 1.0, 'exhale', 'Press the plate up overhead, ribs down.', 0.8],
    ['lower', 'Lower', 1.4, 'inhale', 'Lower the plate to the chest and back down to the thighs.', 0.3],
  ],
  mistakes: [['Rounding the back in the deadlift', 'Hinge from the hips with a long, flat back; stop at mid-shin.'], ['Front knee caving in the lunge', 'Keep the front knee over the middle of the foot.'], ['Arching the low back in the press', 'Ribs down, glutes tight.']],
  kin: [['Hip flexion', 'About 70-90 degrees at the bottom of the deadlift with soft knees (clinical opinion; hip hinge loading, McAllister 2014)', ['mcallister2014']], ['Front knee', 'About 90 degrees at the bottom of the lunge (clinical opinion)'], ['Shoulder flexion', 'To about 160-170 degrees overhead in the press (clinical opinion)'], ['Plate', 'At the thighs, down the shins, at the chest, then overhead (standard coaching)'], ['Tempo', 'Controlled throughout (clinical opinion)']],
  sources: ['mcallister2014', 'song2023'],
  safety: { cautions: ['Shoulder pain overhead: finish with the plate at the chest instead of the press.', 'Step back on a clear, non-slip floor.'], modify: ['Shorter lunge step.'], regressions: ['Each part on its own: plate deadlift, plate reverse lunge, plate press.'], progressions: ['Heavier plate.', 'Alternate legs every rep.'] },
  notes: { glute_max: 'Extends the hips in the deadlift and out of the lunge.', hamstrings: 'Lengthen and work as the hips hinge back (McAllister 2014).', quads_l: 'The front (left) knee extensors drive the rise from the lunge.', ant_deltoid: 'Presses the plate overhead.' },
  pathLabel: 'Hips back, plate down the legs', pathPhase: 'hinge', camera: CAM(50, 12), checks: { plantedContacts: ['leg_l', 'leg_r', 'ball_r'], measure: { name: 'kneeFlexion', min: 60, max: 120 } },
});

function write(id) {
  const s = SPECS.find((x) => x.id === id); if (!s) throw new Error(`no spec ${id}`);
  const m = make(s);
  fs.writeFileSync(path.join(META, `${s.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1) + '\n');
  return m;
}
if (require.main === module) {
  const only = new Set(process.argv.slice(2));
  for (const s of SPECS) { if (only.size && !only.has(s.id)) continue; write(s.id); console.log(`wrote build/meta/${s.id}.json`); }
}
module.exports = { SPECS, write, both, right, CAM };
