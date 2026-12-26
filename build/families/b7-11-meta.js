// Batch 7, package b7-11: metadata for the b7-11 modules (build/meta/<id>.json). Run `node build/families/b7-11-meta.js
// [id ...]` to (re)write the meta files; the author scripts fill the measured kinematics rows and the check measure.
// Built on build/families/g3-meta.js (compact spec -> full meta; literature copied by id from the meta files already in
// the repo, so every citation is one the library already uses). movement reference pages are a movement reference only: they could
// not be read from this environment, so each movement follows the exercise name and standard coaching.
const fs = require('fs');
const path = require('path');
const G = require('./g3-meta');

const GV = (n, slug, title) => [String(n), '', title, false];
const EMG = 'Muscle glow colours and activation curves are illustrative, not measured EMG.';
const STOP = 'Stop if sharp pain, numbness, tingling or giving-way occurs.';

/* ---------------- shared blocks ---------------- */
const DL_MUSCLES = { target: ['glute_max*', 'hamstrings*', 'spinal_extensors*'], synergist: ['quads*', 'adductors*'], stabilizer: ['core', 'obliques*', 'lats*', 'upper_traps*', 'rhomboids_midtrap*', 'forearm_flexors*', 'calves*'] };
const DL_NOTES = {
  glute_max: 'Extends the hips to lockout.', hamstrings: 'Extend the hips with the glutes while the trunk is inclined.', spinal_extensors: 'Hold the back flat (isometric) under the load.',
  quads: 'Straighten the knees off the floor.', adductors: 'Help extend the hips, more so the wider the stance.', core: 'Bracing keeps the spine neutral.', obliques: 'Brace the trunk.',
  lats: 'Keep the bar close to the legs.', upper_traps: 'Hold the shoulders under the load.', rhomboids_midtrap: 'Keep the shoulder blades set.', forearm_flexors: 'Grip the bar.', calves: 'Steady the ankles.',
};
const DL_PHASES = (setup, pull, lock, lower, reset) => [
  ['setup', 'Set up, plates on the floor', 0, 1.0, 'inhale', 0.25, setup],
  ['pull', 'Pull', 1.0, 2.6, 'hold', 1.0, pull],
  ['lockout', 'Lockout', 2.6, 3.2, 'exhale', 0.55, lock],
  ['lower', 'Lower', 3.2, 5.0, 'hold', 0.75, lower],
  ['reset', 'Plates down, reset', 5.0, 5.8, 'natural', 0.2, reset],
];
const DL_RX = ['3-5', '3-6', 'Controlled pull, short lockout, controlled lowering; reset each rep on the floor', '1-2 times a week', 'Add 2.5-5 kg when every rep of every set stays flat-backed and smooth off the floor.'];
const DL_LOAD = { load: 'Barbell load is user-chosen: pick a weight you can pull with a flat back for every rep, leaving about 2-3 reps in reserve (RPE 7-8).', rest: '2-4 minutes between sets' };
const DL_BREATH = ['Breathe in and brace before the bar leaves the floor, hold the brace through the pull, breathe out at the top or once the plates are back on the floor.', 'About 1.6 s up, a short lockout, about 1.8 s down, reset on the floor'];
const DL_KIN = (extra = []) => [
  ['Knee flexion', 'Knees bent at the start, straight at lockout (common coaching)'],
  ['Hip flexion', 'Hips above the knees and below the shoulders at the start (clinical opinion); the conventional style starts with the hips higher and the trunk more inclined than the sumo style (Escamilla 2002)', ['escamilla2002']],
  ['Trunk inclination', 'Back flat; trunk inclined at the start and upright at lockout (Escamilla 2002)', ['escamilla2002']],
  ['Bar path', 'Bar starts over mid-foot and travels nearly straight up, close to the legs (common coaching)'],
  ...extra,
  ['Tempo', 'Controlled lift and lowering; reset on the floor between reps (clinical opinion)'],
];
const DL_MISTAKES = [
  ['Back rounding off the floor', 'Brace, pull the slack out of the bar and push the floor away with the chest up.'],
  ['Bar drifting away from the legs', 'Keep the lats tight so the bar slides up the shins and thighs.'],
  ['Hips shooting up first', 'Raise the hips and shoulders together until the bar passes the knees.'],
  ['Leaning back at lockout', 'Finish tall with the glutes; ribs stay down.'],
];
const DL_SAFETY = (extra = {}) => ({
  cautions: ['Learn the hip hinge with a light bar first; keep the back flat on every rep.', 'Lower the bar under control; do not drop it from lockout.', STOP, ...(extra.cautions || [])],
  modify: extra.modify || ['Tight hamstrings or hips: pull from blocks.'],
  regressions: extra.regressions || ['Barbell deadlift with a standard grip.', 'Trap-bar deadlift.', 'Rack pull from just below the knees.'],
  progressions: extra.progressions || ['Heavier bar in small steps.', 'Pause just off the floor.'],
});

const BENCH_MUSCLES = { target: ['pec*'], synergist: ['ant_deltoid*', 'triceps*'], stabilizer: ['serratus*', 'rhomboids_midtrap*', 'biceps*', 'forearm_flexors*', 'core'] };
const BENCH_NOTES = { pec: 'Main mover: brings the upper arms up and across.', ant_deltoid: 'Flexes the shoulders with the chest.', triceps: 'Straighten the elbows.', serratus: 'Holds the shoulder blades against the rib cage.', rhomboids_midtrap: 'Keep the shoulder blades drawn back and down on the bench.', biceps: 'Steady the elbows.', forearm_flexors: 'Grip the bar.', core: 'Bracing keeps the ribs down and the pelvis on the bench.' };
const BENCH_RX = ['3-5', '4-8', '2-0-1-0 (2 s down, no pause, 1 s up)', '1-2 times a week', 'Add reps to the top of the range, then add 1.25-2.5 kg.'];
const BENCH_LOAD = { load: 'Barbell load is user-chosen: pick a weight you can press for the target reps with 1-3 reps in reserve (RPE 7-9).', rest: '2-3 minutes between sets' };
const BENCH_PHASES = (setup, lower, bottom, press, reset, t = [0.8, 2.8, 3.1, 4.3, 5.0], labels = {}) => [
  ['setup', labels.setup || 'Arms straight, bar over the shoulders', 0, t[0], 'natural', 0.3, setup],
  ['lower', labels.lower || 'Lower', t[0], t[1], 'inhale', 0.7, lower],
  ['bottom', labels.bottom || 'Bar touches the chest', t[1], t[2], 'hold', 0.85, bottom],
  ['press', labels.press || 'Press up', t[2], t[3], 'exhale', 1.0, press],
  ['reset', labels.reset || 'Reset at the top', t[3], t[4], 'natural', 0.3, reset],
];
const BENCH_SAFETY = (extra = {}) => ({
  cautions: ['Press with a spotter, or in a rack with the safety arms set just below the chest.', 'Move the bar over the shoulders before lowering and back over the hooks before re-racking.', STOP, ...(extra.cautions || [])],
  modify: extra.modify || ['Shoulder discomfort: shorten the range (board or floor press) and tuck the elbows a little more.'],
  regressions: extra.regressions || ['Dumbbell bench press.', 'Push-up.'],
  progressions: extra.progressions || ['Heavier bar in small steps.', 'Pause on the chest (1-2 s).'],
});
const BENCH_KIN = (extra = []) => [
  ['Grip width', 'About 1.5 times shoulder width for a standard grip (Saeterbakken 2021 compared narrow, medium and wide grips)', ['saeterbakken2021']],
  ['Elbow flexion', 'Arms straight but not locked at the top; elbows deeply bent at the bottom (clinical opinion)'],
  ['Bar path', 'Bar touches the lower chest and returns over the shoulders (common coaching)'],
  ...extra,
  ['Tempo', 'Controlled: about 2 s down and 1-2 s up (clinical opinion; Rodríguez-Ridao 2020 used 2 s down and 2 s up)', ['rodriguez2020']],
];
const BENCH_MISTAKES = [
  ['Bouncing the bar off the chest', 'Lower under control and touch lightly before pressing.'],
  ['Elbows flaring straight out to the sides', 'Keep the elbows about 45-60 degrees from the trunk.'],
  ['Hips lifting off the bench', 'Keep the glutes on the bench.'],
  ['Wrists bent back under the bar', 'Stack the bar over the heel of the palm, wrist and forearm.'],
];

/* ---------------- the specs ---------------- */
const S = [];

S.push({
  id: 'barbell-standing-bent-knee-calf-raise-from-deficit', name: 'Barbell Standing Bent Knee Calf Raise from Deficit', aliases: ['Bent-knee barbell calf raise off a step', 'Barbell bent-knee deficit calf raise'],
  ref: GV(20759, 'barbell-standing-bent-knee-calf-raise-from-deficit', 'Barbell Standing Bent Knee Calf Raise from Deficit'), bodyPart: 'Calves', secondary: ['Thighs'],
  equipment: ['Barbell', 'Squat rack', 'Step platform'], difficulty: 'Intermediate', mechanics: 'Isolation (ankle)', plane: 'Sagittal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['calves*'], synergist: [], stabilizer: ['quads*', 'glute_max*', 'spinal_extensors*', 'core', 'upper_traps*', 'forearm_flexors*'], lengthened: ['calves*'] },
  notes: { calves: 'Plantar flex the ankles; with the knees bent the soleus does more of the work than the gastrocnemius (Hébert-Losier 2012).', quads: 'Hold the knees at a fixed bend.', glute_max: 'Hold the hips steady.', spinal_extensors: 'Keep the trunk upright under the bar.', core: 'Brace under the bar.', upper_traps: 'Shelf for the bar.', forearm_flexors: 'Hold the bar on the back.' },
  breathing: ['Breathe out as you rise onto the balls of the feet, breathe in as the heels sink below the step.', 'About 1 s up, 1 s squeeze, 2 s down, 1 s stretch at the bottom'],
  rx: ['3-4', '10-15', '1-1-2-1 (1 s up, 1 s squeeze, 2 s down, 1 s stretch)', '2-3 times a week', 'Add reps to the top of the range, then add 2.5-5 kg.'], rxExtra: { load: 'Barbell load is user-chosen: pick a weight you can raise through the full range for the target reps with 1-3 reps in reserve.', rest: '60-90 seconds between sets' },
  phases: [
    ['setup', 'Heels low off the step, knees bent', 0, 0.8, 'natural', 0.4, 'Bar on the upper back, balls of the feet on the edge of a step, knees bent about 25-30 degrees and held there, heels dropped below the step.'],
    ['rise', 'Rise', 0.8, 1.9, 'exhale', 1.0, 'Push through the balls of the feet and lift the heels as high as you can; the knees keep the same bend.'],
    ['hold', 'Squeeze at the top', 1.9, 2.6, 'hold', 0.9, 'Squeeze the calves for a moment at the top.'],
    ['lower', 'Lower', 2.6, 4.4, 'inhale', 0.6, 'Lower the heels slowly below the step.'],
    ['reset', 'Stretch at the bottom', 4.4, 5.2, 'natural', 0.45, 'Pause in the stretch without bouncing, then go again.'],
  ],
  mistakes: [['Straightening the knees as you rise', 'Hold the same knee bend all the way to keep the work on the soleus.'], ['Bouncing out of the bottom', 'Pause in the stretch, then rise.'], ['Short range', 'Let the heels sink below the step and rise fully onto the balls of the feet.'], ['Rolling onto the outside of the feet', 'Press through the big-toe side.']],
  kin: [['Knee flexion', 'Knees held bent; soleus activity relative to the gastrocnemius rises as the knee bends (Hébert-Losier 2012)', ['heberlosier2012']], ['Ankle range', 'Heels below the step at the bottom, full rise onto the balls of the feet at the top (common coaching; Kinoshita 2023 used a full-range standing raise)', ['kinoshita2023']], ['Tempo', 'Controlled, with a pause at the top and in the stretch (clinical opinion)']],
  sources: ['heberlosier2012', 'kinoshita2023'],
  safety: { cautions: ['Unrack the bar from a squat rack; set the step close to the rack.', 'Use a stable step that cannot slide; stand with the balls of the feet firmly on its edge.', STOP], modify: ['Balance: do it in a Smith machine or hold a dumbbell beside a support.'], regressions: ['Bodyweight bent-knee calf raise off a step.', 'Seated calf raise.'], progressions: ['Heavier bar.', 'Single-leg bent-knee raise holding a dumbbell.'] },
  camera: 'side', planted: [], measure: 'kneeFlexion',
});

S.push({
  id: 'barbell-bench-press-catch', name: 'Barbell Bench Press Catch', aliases: ['Bench press drop and catch', 'Bench press eccentric catch'],
  ref: GV(23072, 'barbell-bench-press-catch', 'Barbell Bench Press Catch'), bodyPart: 'Chest', secondary: ['Triceps', 'Front of the shoulders'],
  equipment: ['Barbell', 'Flat bench', 'Bench-press stands'], difficulty: 'Advanced', mechanics: 'Compound (shoulder and elbow)',
  muscles: BENCH_MUSCLES, notes: Object.assign({}, BENCH_NOTES, { pec: 'Stops the falling bar (fast eccentric) and then presses it.' }),
  breathing: ['Breathe in and brace at the top, hold it through the drop and catch, breathe out as you press.', 'About 0.5 s drop, 0.5 s catch, 1.1 s up'],
  rx: ['3-5', '3-5', 'Fast drop, firm catch a few cm above the chest, then press', '1 time a week', 'Raise the load only while every catch stays clean and above the chest.'], rxExtra: { load: 'Light to moderate: about 40-60% of your bench-press 1RM; the drill is about stopping the bar quickly, not the weight.', rest: '2-3 minutes between sets' },
  phases: BENCH_PHASES('Feet planted, shoulder blades back and down, overhand grip about 1.5 times shoulder width, bar unracked over the shoulders.',
    'Brace and let the bar drop quickly toward the chest, keeping the elbows under it.', 'Catch it hard a few centimetres above the chest: stop it dead and hold for a moment.',
    'Press back up over the shoulders.', 'Arms straight, re-brace and go again.', [0.8, 1.35, 1.9, 3.0, 3.8], { lower: 'Fast drop', bottom: 'Catch above the chest' }),
  mistakes: [['Letting the bar crash onto the chest', 'Catch it a few centimetres above the chest; start light.'], ['Elbows flaring as you catch', 'Keep the elbows about 45-60 degrees from the trunk.'], ['Losing the shoulder-blade set', 'Keep the upper back tight on the bench through the drop.'], ['Hips lifting as you press', 'Keep the glutes on the bench.']],
  kin: BENCH_KIN([['Catch height', 'The bar stops a few cm above the chest (drill set-up; clinical opinion)']]),
  sources: ['saeterbakken2021', 'rodriguez2020'], safety: BENCH_SAFETY({ cautions: ['Always use a spotter or safety arms set just below the catch height; this drill is not for maximal loads.'], regressions: ['Pause bench press.', 'Barbell bench press with a slow lowering.'], progressions: ['Shorter drop with a faster stop.', 'Slightly heavier bar.'] }),
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
});

S.push({
  id: 'barbell-california-press', name: 'Barbell California Press', aliases: ['California press', 'Close-grip press to skull crusher hybrid'],
  ref: GV(21857, 'barbell-california-press', 'Barbell California Press'), bodyPart: 'Chest', secondary: ['Triceps', 'Front of the shoulders'],
  equipment: ['Barbell', 'Flat bench', 'Bench-press stands'], difficulty: 'Advanced', mechanics: 'Compound (shoulder and elbow)',
  muscles: { target: ['triceps*', 'pec*'], synergist: ['ant_deltoid*'], stabilizer: ['serratus*', 'rhomboids_midtrap*', 'forearm_flexors*', 'core'] },
  notes: { triceps: 'Main mover: the elbows bend deeply and extend under load, part skull crusher, part close-grip press.', pec: 'Presses the upper arms back up from the tucked position.', ant_deltoid: 'Flexes the shoulders.', serratus: 'Holds the shoulder blades against the rib cage.', rhomboids_midtrap: 'Keep the shoulder blades set on the bench.', forearm_flexors: 'Grip the bar.', core: 'Keeps the ribs down.' },
  breathing: ['Breathe in as you lower, breathe out as you press.', 'About 2 s down, a short pause, 1.2 s up'],
  rx: ['3-4', '6-10', '2-1-1-0', '1-2 times a week', 'Add reps, then 1.25-2.5 kg.'], rxExtra: { load: 'Lighter than a close-grip bench press: pick a weight you can control for the target reps with 2-3 reps in reserve.', rest: '2 minutes between sets' },
  phases: BENCH_PHASES('Lie on the bench, feet planted, shoulder blades set; overhand grip about shoulder width, arms straight over the shoulders.',
    'Breathe in and lower the bar toward the lower chest, letting the elbows travel down toward the hips while they bend more than in a bench press (forearms tip back toward the head).',
    'Stop with the bar a few centimetres above the lower chest, elbows tucked and pointing toward the feet.', 'Press back up over the shoulders, extending the elbows hard.', 'Arms straight, re-brace and go again.', [0.8, 2.8, 3.2, 4.4, 5.1], { bottom: 'Bar above the lower chest' }),
  mistakes: [['Turning it into a plain bench press', 'Let the elbows bend more and the forearms tip back toward the head.'], ['Turning it into a skull crusher', 'Let the upper arms move down toward the trunk too; the bar travels toward the chest, not the face.'], ['Elbows flaring', 'Keep them tucked and pointing toward the feet.'], ['Bouncing off the chest', 'Stop a few cm above it.']],
  kin: [['Grip width', 'About shoulder width (close grip) (common coaching)'], ['Elbow flexion', 'Deeper elbow bend than a bench press at the bottom (common coaching)'], ['Upper arm angle', 'Upper arms move from vertical down toward the trunk, between a skull crusher and a close-grip press (common coaching)'], ['Bar path', 'From over the shoulders down toward the lower chest (common coaching)'], ['Tempo', 'Controlled lowering, firm press (clinical opinion)']],
  sources: [], safety: BENCH_SAFETY({ cautions: ['Elbow pain: shorten the range or use a slightly wider grip.'], regressions: ['Close-grip bench press.', 'Barbell lying triceps extension.'], progressions: ['Heavier bar.', 'Pause at the bottom.'] }),
  camera: 'side', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
});

S.push({
  id: 'barbell-close-grip-larsen-press', name: 'Barbell Close Grip Larsen Press', aliases: ['Close-grip Larsen press', 'Close-grip bench press with the legs up'],
  ref: GV(15748, 'barbell-close-grip-larsen-press', 'Barbell Close Grip Larsen Press'), bodyPart: 'Chest', secondary: ['Triceps', 'Core'],
  equipment: ['Barbell', 'Flat bench', 'Bench-press stands'], difficulty: 'Advanced', mechanics: 'Compound (shoulder and elbow)',
  muscles: { target: ['triceps*', 'pec*'], synergist: ['ant_deltoid*'], stabilizer: ['core', 'obliques*', 'hip_flexors*', 'serratus*', 'rhomboids_midtrap*', 'forearm_flexors*'] },
  notes: { triceps: 'Close grip: the elbows extend through a long range.', pec: 'Presses the upper arms up.', ant_deltoid: 'Flexes the shoulders.', core: 'With no leg drive the trunk must stay still on the bench by itself.', obliques: 'Stop the body rocking on the bench.', hip_flexors: 'Hold the straight legs up off the floor.', serratus: 'Holds the shoulder blades against the rib cage.', rhomboids_midtrap: 'Keep the shoulder blades set.', forearm_flexors: 'Grip the bar.' },
  breathing: ['Breathe in and brace as you lower, breathe out as you press.', 'About 2 s down, a short pause, 1.2 s up'],
  rx: ['3-4', '5-8', '2-1-1-0', '1-2 times a week', 'Add reps, then 1.25-2.5 kg.'], rxExtra: { load: 'Lighter than your close-grip bench press: pick a weight you can press without the body wobbling, 2-3 reps in reserve.', rest: '2-3 minutes between sets' },
  phases: BENCH_PHASES('Lie on the bench with the glutes near its end, legs straight out and lifted off the floor; overhand grip about shoulder width, bar over the shoulders.',
    'Lower the bar to the lower chest with the elbows tucked close to the sides; the legs stay up.', 'Touch lightly and pause without letting the legs drop.', 'Press back up over the shoulders without any leg drive.', 'Arms straight, legs still up, go again.', [0.8, 2.8, 3.3, 4.5, 5.2]),
  mistakes: [['Legs dropping to the floor for help', 'Keep the legs straight and up; go lighter if needed.'], ['Body rocking on the bench', 'Brace hard and press evenly with both arms.'], ['Elbows flaring', 'Tuck them about 20-30 degrees from the trunk.'], ['Hands too close', 'About shoulder width is enough.']],
  kin: [['Grip width', 'About shoulder width; narrow grips raise triceps activity (Saeterbakken 2021)', ['saeterbakken2021']], ['Elbow flexion', 'Arms straight at the top, deeply bent at the bottom (clinical opinion)'], ['Leg position', 'Legs straight and held off the floor: no leg drive (common coaching)'], ['Bar path', 'Bar touches the lower chest and returns over the shoulders (common coaching)'], ['Tempo', 'Controlled with a pause on the chest (clinical opinion)']],
  sources: ['saeterbakken2021'], safety: BENCH_SAFETY({ cautions: ['The body is less stable without the feet down: use a spotter or safeties.'], regressions: ['Close-grip bench press with the feet down.', 'Dumbbell Larsen press.'], progressions: ['Heavier bar.', 'Longer pause on the chest.'] }),
  camera: 'threeQuarter', planted: [], measure: 'trunkFlexion',
});

S.push({
  id: 'landmine-decline-single-arm-chest-press', name: 'Landmine Decline Single Arm Chest Press', aliases: ['Decline landmine one-arm press', 'Single-arm landmine press on a decline bench'],
  ref: GV(22095, 'landmine-decline-single-arm-chest-press', 'Landmine Decline Single Arm Chest Press'), bodyPart: 'Chest', secondary: ['Triceps', 'Front of the shoulders', 'Core'],
  equipment: ['Landmine', 'Barbell', 'Decline bench'], difficulty: 'Intermediate', mechanics: 'Compound (shoulder and elbow)', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['pec_r'], synergist: ['ant_deltoid_r', 'triceps_r'], stabilizer: ['serratus_r', 'obliques*', 'core', 'forearm_flexors_r', 'rhomboids_midtrap_r'] },
  notes: { pec_r: 'Main mover; the decline puts the press in line with the lower (sternal) fibres.', ant_deltoid_r: 'Flexes the shoulder.', triceps_r: 'Straightens the elbow.', serratus_r: 'Reaches the shoulder blade forward at the top.', obliques_r: 'Resist the twist of a one-arm load.', obliques_l: 'Resist the twist of a one-arm load.', core: 'Holds the body still on the bench.', forearm_flexors_r: 'Grip the end of the bar.', rhomboids_midtrap_r: 'Set the shoulder blade at the bottom.' },
  breathing: ['Breathe in as you lower the bar to the chest, breathe out as you press.', 'About 2 s down, 1 s up'],
  rx: ['3', '8-12 each side', '2-0-1-1', '1-2 times a week', 'Add reps, then a small plate.'], rxExtra: { load: 'Plate load on the landmine is user-chosen: 2-3 reps in reserve each side.', rest: '60-90 seconds between sides' },
  phases: [
    ['setup', 'Bar end at the right chest', 0, 0.8, 'natural', 0.35, 'Lie on the decline bench with the feet hooked under the rollers. Hold the end of the landmine bar in the right hand beside the lower chest; the left hand rests on the stomach.'],
    ['press', 'Press', 0.8, 2.0, 'exhale', 1.0, 'Press the bar end up along its arc until the arm is straight over the chest.'],
    ['top', 'Top', 2.0, 2.5, 'hold', 0.6, 'Reach the shoulder blade a little at the top without twisting the trunk.'],
    ['lower', 'Lower', 2.5, 4.4, 'inhale', 0.7, 'Lower the bar end back to the side of the chest, elbow about 45 degrees from the trunk.'],
    ['reset', 'Reset', 4.4, 5.0, 'natural', 0.35, 'Pause briefly at the chest, then press again.'],
  ],
  mistakes: [['Twisting the trunk to push', 'Keep both shoulder blades on the bench.'], ['Elbow flaring wide', 'Keep it about 45 degrees from the trunk.'], ['Feet loose under the rollers', 'Hook the feet firmly before you take the bar.'], ['Short range', 'Bring the bar end down to the side of the chest.']],
  kin: [['Decline', 'Head lower than the hips on the decline bench (set-up)'], ['Elbow flexion', 'Arm straight at the top, bent with the hand beside the chest at the bottom (clinical opinion)'], ['Bar angle', 'The bar end follows an arc about the pivot (landmine geometry)'], ['Tempo', 'Controlled (clinical opinion)']],
  sources: [], safety: { cautions: ['Get on and off a decline bench slowly; sit up with the bar end set down first.', 'Make sure the landmine pivot is anchored and the bar sleeve sits fully in it.', STOP], modify: ['Hard to get the bar into place: have a partner hand you the bar end.'], regressions: ['Landmine floor press.', 'Dumbbell decline bench press.'], progressions: ['Heavier plate.', 'Pause at the chest.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
});

S.push({
  id: 'barbell-feet-flat-bench-press', name: 'Barbell Feet Flat Bench Press', aliases: ['Bench press with the feet flat', 'Flat-foot bench press'],
  ref: GV(16503, 'barbell-feet-flat-bench-press', 'Barbell Feet Flat Bench Press'), bodyPart: 'Chest', secondary: ['Triceps', 'Front of the shoulders'],
  equipment: ['Barbell', 'Flat bench', 'Bench-press stands'], difficulty: 'Intermediate', mechanics: 'Compound (shoulder and elbow)',
  muscles: BENCH_MUSCLES, notes: BENCH_NOTES,
  breathing: ['Breathe in and brace as you lower the bar, hold it through the touch, breathe out as you press.', 'About 2.0 s down, 0.3 s touch, 1.2 s up'],
  rx: BENCH_RX, rxExtra: BENCH_LOAD,
  phases: BENCH_PHASES('Lie on the bench, feet flat on the floor in front of the knees (whole sole down, heels never lift), shoulder blades back and down; overhand grip about 1.5 times shoulder width.',
    'Lower the bar to the lower chest, elbows about 45-60 degrees from the trunk, heels staying down.', 'Touch lightly without bouncing.', 'Press back up over the shoulders without lifting the heels or the hips.', 'Arms straight, re-brace and go again.'),
  mistakes: [['Heels lifting', 'Keep the whole foot flat; set the feet a little forward if the heels pop up.'], ...BENCH_MISTAKES.slice(0, 3)],
  kin: BENCH_KIN([['Knee flexion', 'Feet flat on the floor, knees bent less than 90 degrees with the feet in front of the knees (set-up; common coaching)']]),
  sources: ['saeterbakken2021', 'rodriguez2020'], safety: BENCH_SAFETY(), camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
});

S.push({
  id: 'high-bar-incline-push-up', name: 'High Bar Incline Push-up', aliases: ['Incline push-up on a bar', 'Bar push-up (hands high)'],
  ref: GV(20629, 'high-bar-incline-push-up', 'High Bar Incline Push-up'), bodyPart: 'Chest', secondary: ['Triceps', 'Front of the shoulders', 'Core'],
  equipment: ['Bar in a rack (or Smith machine bar), set high'], difficulty: 'Beginner', mechanics: 'Compound (shoulder and elbow)', type: 'Strength',
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*', 'triceps*'], stabilizer: ['serratus*', 'core', 'obliques*', 'glute_max*', 'quads*', 'forearm_flexors*'] },
  notes: { pec: 'Main mover; less load than a floor push-up because the hands are high.', ant_deltoid: 'Flexes the shoulders.', triceps: 'Straighten the elbows.', serratus: 'Holds the shoulder blades on the rib cage.', core: 'Keeps the body in one line.', obliques: 'Keep the hips from twisting.', glute_max: 'Keep the hips from sagging.', quads: 'Keep the knees straight.', forearm_flexors: 'Grip the bar.' },
  breathing: ['Breathe in as you lower the chest to the bar, breathe out as you push away.', 'About 1.6 s down, 0.3 s pause, 1 s up'],
  rx: ['2-3', '10-20', '2-0-1-0', '2-3 times a week', 'Lower the bar a notch at a time until you can do floor push-ups.'], rxExtra: { load: 'Bodyweight; the higher the bar, the easier it is.', rest: '60-90 seconds between sets' },
  phases: [
    ['setup', 'Arms straight, body in one line', 0, 0.8, 'natural', 0.4, 'Grip a bar set about hip height, hands a little wider than the shoulders; walk the feet back until the body is in one straight line on the balls of the feet.'],
    ['lower', 'Lower', 0.8, 2.4, 'inhale', 0.75, 'Bend the elbows and bring the chest toward the bar, elbows about 30-45 degrees from the body.'],
    ['bottom', 'Chest near the bar', 2.4, 2.7, 'hold', 0.85, 'Stop with the chest just short of the bar.'],
    ['press', 'Push away', 2.7, 3.8, 'exhale', 1.0, 'Push the bar away until the arms are straight, body still in one line.'],
    ['reset', 'Top', 3.8, 4.6, 'natural', 0.4, 'Hold the line for a moment and go again.'],
  ],
  mistakes: [['Hips sagging or piking', 'Squeeze the glutes and brace: shoulders, hips and ankles in one line.'], ['Elbows flaring straight out', 'Keep them about 30-45 degrees from the body.'], ['Head poking forward', 'Keep the neck long; the chest reaches the bar first.'], ['Short range', 'Bring the chest close to the bar every rep.']],
  kin: [['Hand width', 'A little wider than shoulder width (Kim 2016 compared palm widths)', ['kim2016']], ['Elbow flexion', 'Arms straight at the top; about 90 degrees or more at the bottom (clinical opinion)'], ['Body line', 'Shoulders, hips and ankles in one straight line (common coaching)'], ['Load on the hands', 'Raising the hands lowers the share of body mass on them (Wurm 2010 measured it for incline push-ups)', ['wurm2010']], ['Tempo', 'Controlled (clinical opinion)']],
  sources: ['kim2016', 'wurm2010'], safety: { cautions: ['Make sure the bar is locked in the rack hooks or Smith machine and cannot roll.', 'Wear shoes that do not slip.', STOP], modify: ['Wrist discomfort: grip the bar so the wrist stays straight.'], regressions: ['Wall push-up.', 'Higher bar.'], progressions: ['Lower bar.', 'Floor push-up.'] },
  camera: 'side', planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], measure: 'trunkFlexion',
});

S.push({
  id: 'barbell-pin-bench-press-conventional-grip', name: 'Barbell Pin Bench Press Conventional grip', aliases: ['Pin press', 'Dead-stop bench press from pins', 'Bench press from the safety pins'],
  ref: GV(18278, 'barbell-pin-bench-press-conventional-grip', 'Barbell Pin Bench Press Conventional grip'), bodyPart: 'Chest', secondary: ['Triceps', 'Front of the shoulders'],
  equipment: ['Barbell', 'Flat bench', 'Power rack with safety pins'], difficulty: 'Intermediate', mechanics: 'Compound (shoulder and elbow)',
  muscles: BENCH_MUSCLES, notes: Object.assign({}, BENCH_NOTES, { pec: 'Main mover; it starts the press from a dead stop with no stretch reflex.', triceps: 'Straighten the elbows; pins set high load the lockout.' }),
  breathing: ['Breathe in and brace with the bar on the pins, breathe out as you press, breathe in again as you lower it back.', 'About 1.2 s up, a short lockout, 1.6 s down, 1 s dead stop on the pins'],
  rx: ['3-5', '3-6', 'Dead stop on the pins each rep', '1 time a week', 'Add 2.5 kg when every rep leaves the pins smoothly.'], rxExtra: BENCH_LOAD,
  phases: BENCH_PHASES('Set the safety pins a few centimetres above the chest. Lie on the bench under the bar, feet planted, shoulder blades set; overhand grip about 1.5 times shoulder width with the bar resting on the pins.',
    'Lower the bar under control back onto the pins.', 'Let the bar settle on the pins for a moment (dead stop), stay tight.', 'Brace and press the bar off the pins to straight arms over the shoulders.', 'Lock out, then lower again.', [0.9, 2.5, 3.5, 4.7, 5.4], { setup: 'Bar at the top', bottom: 'Dead stop on the pins' }),
  mistakes: [['Bouncing the bar off the pins', 'Let it settle fully, then press.'], ['Losing tightness on the pins', 'Keep the upper back set and the feet planted while the bar rests.'], ['Pins too low', 'Set them so the bar stops a few cm above the chest (or at the sticking point you train).'], ['Hips lifting', 'Keep the glutes on the bench.']],
  kin: BENCH_KIN([['Pin height', 'Bar rests a few cm above the chest on the pins (set-up; common coaching)']]),
  sources: ['saeterbakken2021', 'rodriguez2020'], safety: BENCH_SAFETY({ cautions: ['Check both pins are at the same height and fully inserted.'], regressions: ['Floor press.', 'Higher pins (shorter range).'], progressions: ['Lower pins.', 'Heavier bar.'] }),
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
});

S.push({
  id: 'sitting-prayer-chest-squeeze-on-a-chair', name: 'Sitting Prayer Chest Squeeze on a Chair', aliases: ['Seated palm press', 'Seated prayer squeeze', 'Isometric palm press'],
  ref: GV(19034, 'sitting-prayer-chest-squeeze-on-a-chair', 'Sitting Prayer Chest Squeeze on a Chair'), bodyPart: 'Chest', secondary: ['Front of the shoulders'],
  equipment: ['Chair (box)'], difficulty: 'Beginner', mechanics: 'Isolation (shoulder), isometric', type: 'Strength',
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*'], stabilizer: ['triceps*', 'serratus*', 'forearm_flexors*', 'core'] },
  notes: { pec: 'Squeezes the palms together (horizontal adduction against the other arm), held as an isometric contraction.', ant_deltoid: 'Helps hold the arms up in front.', triceps: 'Keep the elbows steady as the hands press out.', serratus: 'Holds the shoulder blades on the rib cage as the hands press forward.', forearm_flexors: 'Keep the wrists firm.', core: 'Sit tall.' },
  breathing: ['Breathe normally through each squeeze; do not hold the breath.', 'Squeeze about 2 s at the chest and 2 s with the arms out'],
  rx: ['2-3', '8-12 squeezes', '1 s out, 2 s squeeze, 1 s in, 2 s squeeze', '3-5 times a week', 'Hold each squeeze longer (up to 5-10 s) or press harder.'], rxExtra: { load: 'Bodyweight: the effort comes from how hard you press the palms together.', rest: '45-60 seconds between sets' },
  phases: [
    ['setup', 'Palms together at the chest', 0, 0.8, 'natural', 0.5, 'Sit tall on the front of a chair, feet flat. Press the palms together in front of the chest, fingers up, elbows out to the sides.'],
    ['press', 'Press the hands out', 0.8, 1.9, 'exhale', 0.85, 'Keep squeezing the palms together hard while you push the hands straight out in front of the chest.'],
    ['top', 'Squeeze, arms out', 1.9, 3.3, 'natural', 1.0, 'Hold the squeeze with the arms nearly straight.'],
    ['lower', 'Bring the hands back', 3.3, 4.4, 'inhale', 0.85, 'Draw the hands back to the chest, still pressing.'],
    ['reset', 'Squeeze at the chest', 4.4, 5.6, 'natural', 0.9, 'Squeeze hard at the chest, then go again.'],
  ],
  mistakes: [['Shrugging the shoulders', 'Keep the shoulders down and the neck long.'], ['Palms drifting apart', 'Press evenly so the hands stay in the middle.'], ['Slumping on the chair', 'Sit tall on the front of the seat.'], ['Holding the breath', 'Breathe steadily during the squeeze.']],
  kin: [['Arm position', 'Hands in the midline at chest height, elbows out to the sides (common coaching)'], ['Elbow flexion', 'Elbows bent with the hands at the chest, nearly straight with the arms out (common coaching)'], ['Tempo', 'Steady squeezes held for a few seconds (clinical opinion)']],
  sources: [], safety: { cautions: ['High blood pressure: keep breathing during the squeeze and press at a moderate effort.', 'Use a stable chair that cannot tip.', STOP], modify: ['Shoulder discomfort: keep the hands lower and closer to the chest.'], regressions: ['Squeeze at the chest only.'], progressions: ['Longer holds.', 'Squeeze a small ball or a plate between the palms.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
});

S.push({
  id: 'barbell-fat-bar-reverse-curl', name: 'Barbell Fat Bar Reverse Curl', aliases: ['Thick-bar reverse curl', 'Fat grip reverse curl'],
  ref: GV(22151, 'barbell-fat-bar-reverse-curl', 'Barbell Fat Bar Reverse Curl'), bodyPart: 'Forearms', secondary: ['Biceps'],
  equipment: ['Thick-handled barbell (or a barbell with thick grips)'], difficulty: 'Intermediate', mechanics: 'Isolation (elbow)',
  muscles: { target: ['forearm_extensors*', 'biceps*'], synergist: ['forearm_flexors*'], stabilizer: ['ant_deltoid*', 'core', 'upper_traps*'] },
  notes: { forearm_extensors: 'The brachioradialis and wrist extensors flex the elbow and hold the wrist straight with the palms down; the thick handle makes the grip work harder.', biceps: 'Flexes the elbow; less active with the palms down than in a regular curl (Coratella 2023).', forearm_flexors: 'Squeeze the thick handle.', ant_deltoid: 'Steadies the shoulder.', core: 'Keeps the trunk still.', upper_traps: 'Hold the shoulders down.' },
  breathing: ['Breathe out as you curl, breathe in as you lower.', 'About 1.2 s up, short squeeze, 2.4 s down'],
  rx: ['3', '8-12', '1-0-2-1', '1-2 times a week', 'Add reps, then a small plate.'], rxExtra: { load: 'Lighter than a regular reverse curl: the thick handle limits the load; keep 2-3 reps in reserve.', rest: '60-90 seconds between sets' },
  phases: [
    ['setup', 'Bar at the thighs, palms down', 0, 0.6, 'natural', 0.3, 'Stand tall, feet hip width; hold the thick bar overhand (palms down) about shoulder width, arms straight, bar at the thighs.'],
    ['lift', 'Curl', 0.6, 1.8, 'exhale', 1.0, 'Curl the bar up with the elbows pinned to your sides and the wrists straight, knuckles leading.'],
    ['top', 'Squeeze', 1.8, 2.1, 'hold', 0.85, 'Squeeze the handle hard at the top.'],
    ['lower', 'Lower', 2.1, 4.5, 'inhale', 0.7, 'Lower slowly to straight arms.'],
    ['reset', 'Bottom', 4.5, 5.4, 'natural', 0.3, 'Reset the grip and go again.'],
  ],
  mistakes: [['Swinging the bar up', 'Keep the trunk still; lighter bar.'], ['Wrists bending down', 'Keep the knuckles in line with the forearms.'], ['Elbows drifting forward', 'Pin the elbows at your sides.'], ['Grip loosening on the thick handle', 'Squeeze hard; finish the set before the grip fails.']],
  kin: [['Elbow flexion', 'From nearly straight to about 130 degrees (common coaching)'], ['Forearm rotation', 'Palms down (pronated) throughout (common coaching)'], ['Upper arm', 'Upper arms stay by the sides; only a small forward drift at the top (common coaching)'], ['Grip', 'Overhand on a thick handle (about 5 cm across): the brachioradialis is more active with the palms down than in a supinated curl (Coratella 2023)', ['coratella2023']], ['Bar clearance', 'Bar close to the body without touching it (common coaching)'], ['Tempo', 'Controlled with a slow lowering (clinical opinion)']],
  sources: ['coratella2023'], safety: { cautions: ['Elbow or wrist pain: lighter bar and a slightly wider grip.', STOP], modify: ['No thick bar: wrap a towel or fit thick grips over a regular bar.'], regressions: ['Reverse curl with a regular bar.', 'EZ-bar reverse curl.'], progressions: ['Heavier bar.', 'Slower lowering.'] },
  camera: 'side', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
});

const dl = (o) => Object.assign({ equipment: ['Barbell'], difficulty: 'Intermediate', mechanics: 'Compound (hip and knee)', bodyPart: 'Hips', secondary: ['Thighs', 'Back'], muscles: DL_MUSCLES, notes: DL_NOTES, breathing: DL_BREATH, rx: DL_RX, rxExtra: DL_LOAD, sources: ['escamilla2002'], camera: 'side', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'kneeFlexion' }, o);

S.push(dl({
  id: 'barbell-frog-stance-deadlift', name: 'Barbell Frog Stance Deadlift', aliases: ['Frog deadlift', 'Heels-together deadlift'],
  ref: GV(21315, 'barbell-frog-stance-deadlift', 'Barbell Frog Stance Deadlift'),
  muscles: { target: ['glute_max*', 'adductors*', 'quads*'], synergist: ['hamstrings*', 'spinal_extensors*'], stabilizer: DL_MUSCLES.stabilizer.concat(['glute_med*']) },
  notes: Object.assign({}, DL_NOTES, { adductors: 'The turned-out hips put the adductors in a strong pulling line.', quads: 'The upright trunk and deep knee bend give the knees more of the work.', glute_med: 'Push the knees out over the toes.' }),
  phases: DL_PHASES('Heels close together, toes turned well out (about 35-40 degrees) so the knees can open wide; squat down, push the knees out and grip the bar overhand with the hands inside the knees, chest up, back flat.',
    'Push the knees out and stand up, keeping the trunk fairly upright and the bar close.', 'Stand tall with the hips through.', 'Push the hips back, knees out again, and lower the bar to the floor.', 'Set the plates down and re-brace.'),
  mistakes: [['Knees caving in', 'Keep the knees pushed out over the turned-out toes.'], ...DL_MISTAKES.slice(0, 2), ['Hands outside the knees', 'Grip narrow, inside the knees.']],
  kin: DL_KIN([['Stance', 'Heels close together with the toes turned out wide (frog stance); knees track over the toes (common coaching)']]),
  safety: DL_SAFETY({ cautions: ['Hip or knee discomfort: turn the toes out less.'], regressions: ['Sumo deadlift.', 'Goblet squat with the heels together.'] }),
}));
S.push(dl({
  id: 'barbell-hook-grip-deadlift', name: 'Barbell Hook grip Deadlift', aliases: ['Hook-grip deadlift', 'Deadlift with a hook grip'],
  ref: GV(17598, 'barbell-hook-grip-deadlift', 'Barbell Hook grip Deadlift'),
  notes: Object.assign({}, DL_NOTES, { forearm_flexors: 'Hook grip: the thumb is wrapped under the index and middle fingers, which lock it to the bar; both palms face the body.' }),
  phases: DL_PHASES('Feet hip width under the bar, toes slightly out. Grip the bar overhand just outside the knees with a hook grip: thumb against the bar first, index and middle fingers wrapped over it. Hips down, chest up, back flat.',
    'Push the floor away, bar sliding up the shins, arms long; the hook grip holds the bar without squeezing the forearms.', 'Stand tall, hips through.', 'Hinge back and lower the bar along the legs to the floor.', 'Set the plates down; keep the hook as you re-brace.'),
  mistakes: [['Thumb sliding out of the hook', 'Set the thumb deep around the bar and pinch it with two fingers before you pull.'], ...DL_MISTAKES.slice(0, 3)],
  kin: DL_KIN([['Grip', 'Overhand hook grip just outside the knees, both palms toward the body (common coaching)']]),
  safety: DL_SAFETY({ cautions: ['The hook grip pinches the thumb: build up to it with lighter sets; tape the thumbs if needed.'] }),
}));
S.push(dl({
  id: 'barbell-mixed-grip-deadlift', name: 'Barbell Mixed grip Deadlift', aliases: ['Alternate-grip deadlift', 'Over-under grip deadlift'],
  ref: GV(17597, 'barbell-mixed-grip-deadlift', 'Barbell Mixed grip Deadlift'),
  notes: Object.assign({}, DL_NOTES, { biceps: 'The underhand arm stays straight: never curl the bar with it (the biceps is more exposed to strain in a mixed grip).', forearm_flexors: 'Grip the bar; one hand over and one under stops the bar rolling out of the hands.' }),
  muscles: { target: DL_MUSCLES.target, synergist: DL_MUSCLES.synergist, stabilizer: DL_MUSCLES.stabilizer.concat(['biceps*']) },
  phases: DL_PHASES('Feet hip width under the bar. Grip just outside the knees with one hand over (right, palm toward you) and one hand under (left, palm forward). Hips down, chest up, back flat, both arms straight.',
    'Push the floor away with the bar close to the legs; both elbows stay locked straight.', 'Stand tall, hips through.', 'Hinge back and lower the bar along the legs to the floor.', 'Set the plates down; switch which hand is under from set to set.'),
  mistakes: [['Bending the underhand elbow', 'Lock both arms straight before the bar leaves the floor.'], ['Always the same hand under', 'Alternate the under hand between sets.'], ...DL_MISTAKES.slice(0, 2)],
  kin: DL_KIN([['Grip', 'Mixed grip just outside the knees: right hand overhand, left hand underhand (common coaching)']]),
  safety: DL_SAFETY({ cautions: ['Keep the underhand arm straight: a bent elbow loads the biceps tendon.'] }),
}));
S.push(dl({
  id: 'barbell-snatch-grip-deadlift', name: 'Barbell Snatch grip Deadlift', aliases: ['Snatch-grip deadlift', 'Wide-grip deadlift'],
  ref: GV(17599, 'barbell-snatch-grip-deadlift', 'Barbell Snatch grip Deadlift'),
  muscles: { target: ['glute_max*', 'hamstrings*', 'spinal_extensors*'], synergist: ['quads*', 'upper_traps*', 'rhomboids_midtrap*'], stabilizer: ['core', 'obliques*', 'lats*', 'forearm_flexors*', 'lat_deltoid*', 'calves*'] },
  notes: Object.assign({}, DL_NOTES, { upper_traps: 'The wide grip makes the upper back hold the bar.', rhomboids_midtrap: 'Keep the shoulder blades set with the arms wide.', lat_deltoid: 'Hold the arms out.' }),
  phases: DL_PHASES('Feet hip width under the bar. Wide snatch grip (hands far outside the knees, about 1.6-1.8 times shoulder width), hips lower than a normal deadlift, chest up, back flat.',
    'Push the floor away, bar close to the legs, arms long and wide.', 'Stand tall; the bar sits at the hip crease.', 'Hinge back and lower the bar to the floor.', 'Set the plates down and re-brace.'),
  mistakes: [['Hips too high at the start', 'Sit the hips lower: the wide grip needs a deeper start.'], ['Upper back rounding', 'Pull the shoulder blades back before the bar leaves the floor.'], ...DL_MISTAKES.slice(1, 3)],
  kin: DL_KIN([['Grip', 'Snatch grip, much wider than shoulder width; the bar starts lower relative to the shoulders, so the hips start lower (common coaching)']]),
  safety: DL_SAFETY({ cautions: ['Use straps if the wide grip fails long before the legs.'], regressions: ['Conventional deadlift.', 'Snatch-grip Romanian deadlift.'] }),
}));
S.push(dl({
  id: 'barbell-sumo-deadlift-from-blocks', name: 'Barbell Sumo Deadlift from Blocks', aliases: ['Sumo block pull', 'Sumo deadlift off blocks'],
  ref: GV(21701, 'barbell-sumo-deadlift-from-blocks', 'Barbell Sumo Deadlift from Blocks'), equipment: ['Barbell', 'Pulling blocks'], sources: ['escamilla2002', 'hanen2025'],
  muscles: { target: ['glute_max*', 'quads*', 'adductors*'], synergist: ['hamstrings*', 'spinal_extensors*'], stabilizer: DL_MUSCLES.stabilizer.concat(['glute_med*']) },
  notes: Object.assign({}, DL_NOTES, { quads: 'The sumo stance gives the knees more of the work than a conventional pull (Escamilla 2002).', adductors: 'The wide stance puts the adductors to work extending the hips.', glute_med: 'Push the knees out over the toes.' }),
  phases: DL_PHASES('Plates on blocks about 10 cm high. Wide stance (feet about twice shoulder width), toes turned out, shins close to the bar; grip overhand with the hands inside the knees, chest up, hips down, back flat.',
    'Push the knees out and the floor away; the trunk stays fairly upright, bar close.', 'Stand tall, hips through.', 'Push the hips back, knees out, and lower the plates back onto the blocks.', 'Set the plates on the blocks and re-brace.'),
  mistakes: [['Knees caving in', 'Push the knees out over the toes all the way up.'], ['Hips rising first', 'Lift the chest and hips together.'], ['Dropping the plates onto the blocks', 'Lower under control so the blocks do not tip.'], ['Bar drifting forward', 'Keep it close to the shins.']],
  kin: DL_KIN([['Stance', 'Wide sumo stance with the toes out: trunk more upright and knees more bent than in the conventional style (Escamilla 2002; Hanen 2025)', ['escamilla2002', 'hanen2025']], ['Block height', 'Plates on blocks about 10 cm high: the bar starts higher than from the floor (set-up)']]),
  safety: DL_SAFETY({ cautions: ['Use solid, level blocks wide enough for the plates.'], regressions: ['Higher blocks.', 'Dumbbell sumo deadlift.'], progressions: ['Sumo deadlift from the floor.', 'Heavier bar.'] }),
}));

S.push({
  id: 'trap-bar-romanian-deadlift-from-deficit', name: 'Trap Bar Romanian Deadlift from Deficit', aliases: ['Hex-bar RDL from a deficit', 'Deficit trap-bar Romanian deadlift'],
  ref: GV(22160, 'trap-bar-romanian-deadlift-from-deficit', 'Trap Bar Romanian Deadlift from Deficit'), bodyPart: 'Hips', secondary: ['Thighs', 'Back'],
  equipment: ['Trap bar', 'Step platform'], difficulty: 'Intermediate', mechanics: 'Compound (hip)',
  muscles: { target: ['hamstrings*', 'glute_max*'], synergist: ['spinal_extensors*', 'adductors*'], stabilizer: ['core', 'obliques*', 'lats*', 'upper_traps*', 'forearm_flexors*', 'quads*'], lengthened: ['hamstrings*'] },
  notes: { hamstrings: 'Lengthen under load as the hips go back; the deficit stretches them further (Lee 2018: the Romanian style loads the hamstrings with the knees nearly straight).', glute_max: 'Extends the hips back to standing.', spinal_extensors: 'Hold the back flat.', adductors: 'Help extend the hips.', core: 'Brace the trunk.', obliques: 'Brace the trunk.', lats: 'Keep the handles close to the body line.', upper_traps: 'Hold the shoulders under the load.', forearm_flexors: 'Grip the handles.', quads: 'Hold the soft knee bend.' },
  breathing: ['Breathe in and brace at the top, hold it on the way down, breathe out as you stand.', 'About 2 s down, a short pause, 1.3 s up'],
  rx: ['3-4', '6-10', '3-0-1-1 (slow lowering)', '1-2 times a week', 'Add reps, then 2.5-5 kg.'], rxExtra: { load: 'Barbell load is user-chosen: 2-3 reps in reserve with a flat back.', rest: '2-3 minutes between sets' },
  phases: [
    ['setup', 'Standing tall on the platform', 0, 0.8, 'inhale', 0.3, 'Stand on a low platform inside the trap bar, feet hip width, holding the handles with straight arms (neutral grip, palms facing in). Soft knees, chest up.'],
    ['lower', 'Hinge down', 0.8, 2.8, 'hold', 0.8, 'Push the hips back with soft knees and a flat back, letting the bar sink below the platform until the hamstrings are stretched; the plates never touch the floor.'],
    ['bottom', 'Bottom', 2.8, 3.1, 'hold', 0.9, 'Pause briefly with the back flat.'],
    ['rise', 'Stand up', 3.1, 4.4, 'exhale', 1.0, 'Drive the hips forward and stand tall.'],
    ['reset', 'Top', 4.4, 5.1, 'natural', 0.3, 'Squeeze the glutes, re-brace and go again.'],
  ],
  mistakes: [['Squatting it down', 'Push the hips back; the knees bend only a little.'], ['Back rounding at the bottom', 'Stop where the back would start to round.'], ['Setting the plates on the floor', 'It is a Romanian deadlift: stop before the plates touch.'], ['Leaning back at the top', 'Finish tall with the glutes, ribs down.']],
  kin: [['Hip flexion', 'Hinge until the trunk is close to level or the hamstrings limit it (Lee 2018 compared Romanian and conventional deadlifts)', ['lee2018']], ['Knee flexion', 'Soft knees, about 15-25 degrees, nearly constant (common coaching)'], ['Trunk inclination', 'Back flat while the trunk tips forward (common coaching)'], ['Deficit', 'Standing on a low platform lets the bar travel lower (set-up)'], ['Tempo', 'Slow lowering, steady rise (clinical opinion)']],
  sources: ['lee2018', 'swinton2011'], safety: { cautions: ['Use a stable platform that fits inside the trap bar frame.', 'Keep the plates off the floor: a plate catching the floor jolts the back.', STOP], modify: ['Tight hamstrings: skip the platform.'], regressions: ['Trap-bar Romanian deadlift from the floor.', 'Dumbbell Romanian deadlift.'], progressions: ['Heavier bar.', 'Pause at the bottom.'] },
  camera: 'side', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'hipFlexion',
});

S.push({
  id: 'safety-bar-good-morning', name: 'Safety Bar Good Morning', aliases: ['Safety squat bar good morning', 'SSB good morning'],
  ref: GV(14746, 'safety-bar-good-morning', 'Safety Bar Good Morning'), bodyPart: 'Hips', secondary: ['Back', 'Thighs'],
  equipment: ['Safety squat bar', 'Squat rack'], difficulty: 'Intermediate', mechanics: 'Compound (hip)',
  muscles: { target: ['hamstrings*', 'glute_max*', 'spinal_extensors*'], synergist: ['adductors*'], stabilizer: ['core', 'obliques*', 'upper_traps*', 'rhomboids_midtrap*', 'biceps*', 'quads*'], lengthened: ['hamstrings*'] },
  notes: { hamstrings: 'Lengthen as the trunk tips forward and pull it back up (Vigotsky 2015 measured good-morning EMG).', glute_max: 'Extends the hips.', spinal_extensors: 'Hold the back flat under a bar that sits further forward than a straight bar.', adductors: 'Help extend the hips.', core: 'Brace the trunk.', obliques: 'Brace the trunk.', upper_traps: 'Shelf for the padded yoke.', rhomboids_midtrap: 'Keep the upper back tight.', biceps: 'Hold the handles down in front.', quads: 'Hold the soft knee bend.' },
  breathing: ['Breathe in and brace at the top, hold it on the way down, breathe out as you stand.', 'About 2 s down, a short pause, 1.4 s up'],
  rx: ['3-4', '6-10', '2-1-1-1', '1-2 times a week', 'Add reps, then 2.5-5 kg.'], rxExtra: { load: 'Moderate: start well below your squat weight; keep 2-3 reps in reserve with a flat back.', rest: '2 minutes between sets' },
  phases: [
    ['setup', 'Standing, bar on the upper back', 0, 0.8, 'inhale', 0.3, 'Safety squat bar on the upper back, hands on the handles in front of the shoulders, elbows down. Feet hip width, soft knees, brace.'],
    ['lower', 'Hinge forward', 0.8, 2.8, 'hold', 0.8, 'Push the hips back and tip the trunk forward with a flat back until it is close to level.'],
    ['bottom', 'Bottom', 2.8, 3.1, 'hold', 0.9, 'Pause without rounding.'],
    ['rise', 'Stand up', 3.1, 4.5, 'exhale', 1.0, 'Drive the hips forward and stand tall.'],
    ['reset', 'Top', 4.5, 5.2, 'natural', 0.3, 'Re-brace and go again.'],
  ],
  mistakes: [['Rounding the back', 'Stop the hinge where the back would round.'], ['Squatting down', 'Keep the knee bend small; the hips go back.'], ['Letting the handles drift up', 'Hold the handles down so the bar stays on the back.'], ['Looking up hard', 'Keep the neck in line with the trunk.']],
  kin: [['Hip flexion', 'Trunk close to level at the bottom; hip flexion about 75-90 degrees with soft knees (Vigotsky 2015)', ['vigotsky2015']], ['Knee flexion', 'Soft knees, about 15-25 degrees (Vigotsky 2015)', ['vigotsky2015']], ['Trunk inclination', 'Back flat (common coaching)'], ['Tempo', 'Controlled (clinical opinion)']],
  sources: ['vigotsky2015', 'mcgill1998'], safety: { cautions: ['Set up in a squat rack with the safety arms set below the bottom position.', 'Start light: the safety bar sits forward on the back and pulls the trunk down.', 'Low-back pain: stop and get advice.', STOP], modify: ['Tight hamstrings: bend the knees a little more and shorten the range.'], regressions: ['Dumbbell good morning.', 'Band good morning.'], progressions: ['Heavier bar.', 'Pause at the bottom.'] },
  camera: 'side', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'hipFlexion',
});

S.push({
  id: 'barbell-zercher-back-extension', name: 'Barbell Zercher Back Extension', aliases: ['Zercher hyperextension', 'Back extension holding a bar in the elbows'],
  ref: GV(20178, 'barbell-zercher-back-extension', 'Barbell Zercher Back Extension'), bodyPart: 'Hips', secondary: ['Back'],
  equipment: ['Barbell', 'Hyperextension bench (45 degrees)'], difficulty: 'Advanced', mechanics: 'Compound (hip and spine)',
  muscles: { target: ['spinal_extensors*', 'glute_max*', 'hamstrings*'], synergist: [], stabilizer: ['biceps*', 'core', 'upper_traps*', 'rhomboids_midtrap*', 'forearm_flexors*'] },
  notes: { spinal_extensors: 'Hold the back straight (or extend it) against the bar held in front.', glute_max: 'Extends the hips to bring the trunk up (Bourne 2017 measured back-extension EMG).', hamstrings: 'Extend the hips with the glutes.', biceps: 'Hold the elbows bent with the bar in their crooks.', core: 'Bracing keeps the spine neutral.', upper_traps: 'Hold the shoulders up under the bar.', rhomboids_midtrap: 'Keep the upper back tight.', forearm_flexors: 'Hands clasped in front.' },
  breathing: ['Breathe in at the top, lower with the breath held, breathe out as you rise.', 'About 2 s down, 1.3 s up'],
  rx: ['3', '8-12', '2-0-1-1', '1-2 times a week', 'Add reps, then 2.5 kg.'], rxExtra: { load: 'A light barbell in the elbow crooks: 2-3 reps in reserve.', rest: '90 seconds between sets' },
  phases: [
    ['setup', 'Body in line, bar in the elbows', 0, 0.8, 'inhale', 0.4, 'On a 45-degree hyperextension bench, hip bones just over the pad, heels under the rollers. Hold a barbell in the crooks of the elbows (Zercher hold), hands clasped in front of the chest; body in a straight line.'],
    ['lower', 'Lower', 0.8, 2.8, 'hold', 0.7, 'Hinge at the hips and lower the trunk with a flat back, the bar staying tight in the elbows.'],
    ['bottom', 'Bottom', 2.8, 3.1, 'hold', 0.8, 'Stop when the hamstrings are stretched, before the back rounds.'],
    ['rise', 'Rise', 3.1, 4.4, 'exhale', 1.0, 'Squeeze the glutes and raise the trunk back to a straight line.'],
    ['reset', 'Top', 4.4, 5.1, 'natural', 0.4, 'Hold the straight line for a moment; do not arch past it.'],
  ],
  mistakes: [['Over-arching at the top', 'Stop in a straight line from head to heels.'], ['Bar sliding down the forearms', 'Keep the elbows bent tight and the hands clasped.'], ['Rounding the back at the bottom', 'Lower only as far as the back stays flat.'], ['Pad too high', 'Set the pad just below the hip bones so the hips can bend.']],
  kin: [['Hip flexion', 'From a straight line at the top to about 60-80 degrees of hip flexion at the bottom (common coaching)'], ['Trunk inclination', 'In line with the legs at the top (McGill 1998 advises against hyperextending)', ['mcgill1998']], ['Bar hold', 'Bar in the crooks of the elbows, hands clasped (Zercher hold)'], ['Tempo', 'Controlled (clinical opinion)']],
  sources: ['bourne2017', 'mcgill1998'], safety: { cautions: ['Pad the bar or wear long sleeves: the Zercher hold presses on the inside of the elbows.', 'Start with an empty bar or small plates.', 'Low-back pain: stop and get advice.', STOP], modify: ['Elbow discomfort: hold a plate to the chest instead.'], regressions: ['45-degree back extension with the arms crossed.', 'Back extension holding a plate.'], progressions: ['Heavier bar.', 'Pause at the top.'] },
  camera: 'side', planted: ['leg_r', 'leg_l'], measure: 'hipFlexion',
});

const BY = Object.fromEntries(S.map((s) => [s.id, s]));
function writeOne(id) {
  const s = BY[id]; if (!s) throw new Error(`b7-11-meta: no spec ${id}`);
  const m = G.build(s);
  Object.assign(m.exercise.prescription, s.rxExtra || {});
  const txt = JSON.stringify(require('../clean-meta')(m), null, 1);
  if (txt.includes(String.fromCharCode(0xa7))) throw new Error(`${id}: section symbol`);
  fs.writeFileSync(path.join(__dirname, '../meta', `${id}.json`), txt);
  return m;
}
module.exports = { SPECS: S, writeOne, IDS: S.map((s) => s.id) };
if (require.main === module) { const ids = process.argv.slice(2); for (const id of ids.length ? ids : S.map((s) => s.id)) { writeOne(id); console.log(`meta ${id}`); } }
