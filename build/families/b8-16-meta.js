// Package b8-16: metadata for the b8-16 modules (build/meta/<id>.json). Run `node build/families/b8-16-meta.js [id ...]`
// to (re)write the meta files; the author scripts fill the measured kinematics rows, the props and the check measure.
// Built on build/families/g3-meta.js (compact spec -> full meta; literature copied by id from the meta files already in the
// repo). movement reference pages are a movement reference only: they could not be read from this environment, so each movement
// follows the exercise name and standard coaching.
const G = require('./g3-meta');

const GV = (url, title) => [(url.match(/\/(\d+)-/) || [])[1], url, title, false];
const V_ = (n, slug) => '';
const STOP = 'Stop if sharp pain, numbness, tingling or giving-way occurs.';

/* ---------------- shared blocks ---------------- */
const OLY_M = { target: ['glute_max*', 'quads*', 'hamstrings*', 'upper_traps*'], synergist: ['calves*', 'ant_deltoid*', 'lat_deltoid*', 'triceps*', 'spinal_extensors*', 'serratus*'], stabilizer: ['core', 'obliques*', 'rhomboids_midtrap*', 'forearm_flexors*', 'lats*'] };
const OLY_NOTES = {
  glute_max: 'Drives the hip extension of the jump.', quads: 'Extend the knees in the jump and in the squat.', hamstrings: 'Hold the back angle in the pull and extend the hips.',
  upper_traps: 'The big shrug at the top of the pull, then holding the bar up.', calves: 'Rise onto the balls of the feet at full extension.', ant_deltoid: 'Lifts the bar and turns the arms over.',
  lat_deltoid: 'Elbows high and out in the pull.', triceps: 'Lock the elbows overhead.', spinal_extensors: 'Hold the back flat under the bar.', serratus: 'Turns the shoulder blades up to hold the bar overhead.',
  core: 'Brace from set-up to the finish.', obliques: 'Part of the brace.', rhomboids_midtrap: 'Keep the shoulder blades set.', forearm_flexors: 'Hold the bar (hook grip in practice).', lats: 'Keep the bar close to the body in the pull.',
};
const OLY_RX = ['3-6', '1-3', 'Controlled first pull, explosive second pull', '1-3 times a week, early in the session', 'Add load in small steps once the positions are stable.'];
const OLY_LOAD = { load: 'Barbell load is user-chosen: technique-limited, every rep fast and crisp (NSCA guidance for power exercises).', rest: '2-4 minutes between sets' };
const OLY_SAFETY = (extra = {}) => ({
  cautions: ['Learn the lift with a dowel or an empty bar under coaching; use bumper plates and a clear platform.', ...(extra.cautions || []), STOP],
  modify: extra.modify || [], regressions: extra.regressions || [], progressions: extra.progressions || [],
});
const PULL_PHASES = (setup, pull) => [['setup', 'Set up: plates on the floor', 0, 0.8, 'inhale', 0.25, setup], ['pull', 'First pull', 0.8, 1.6, 'hold', 0.8, pull]];
const SETUP_SN = 'Wide snatch grip (bar in the hip crease when standing), feet hip width, hips a little lower than in a deadlift, chest up, back flat.';
const SETUP_CL = 'Overhand grip just outside the shoulders, feet hip to shoulder width, shins to the bar, chest up, back flat.';
const PULL_TXT = 'Push the floor away; the bar slides up the shins and the thighs with the back angle held.';
const PRESS_M = { target: ['ant_deltoid*', 'lat_deltoid*', 'triceps*'], synergist: ['upper_traps*', 'serratus*', 'pec*'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'glute_max*', 'forearm_flexors*', 'rhomboids_midtrap*'] };
const PRESS_NOTES = { ant_deltoid: 'Main mover: lifts the upper arms forward and up.', lat_deltoid: 'Raises the arms through the top half.', triceps: 'Straighten the elbows to lockout.', upper_traps: 'Shrug up and hold the bar overhead.', serratus: 'Turns the shoulder blades up under the bar.', pec: 'Upper fibres help start the press off the shoulders.', core: 'Bracing stops the lower back arching.', obliques: 'Part of the brace.', spinal_extensors: 'Hold the trunk tall under the bar.', glute_max: 'Squeezed to keep the pelvis level.', forearm_flexors: 'Grip the bar.', rhomboids_midtrap: 'Steady the shoulder blades.' };
const THR_M = { target: ['quads*', 'glute_max*', 'ant_deltoid*', 'triceps*'], synergist: ['lat_deltoid*', 'adductors*', 'hamstrings*', 'upper_traps*', 'serratus*', 'calves*'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'rhomboids_midtrap*', 'forearm_flexors*'] };
const THR_NOTES = Object.assign({}, PRESS_NOTES, { quads: 'Main movers out of the front squat.', glute_max: 'Extend the hips out of the squat.', adductors: 'Help extend the hips in the deep squat.', hamstrings: 'Help extend the hips.', calves: 'Steady the ankles and finish the drive.', spinal_extensors: 'Keep the trunk upright under the bar in the rack.' });

const SPECS = {
  'barbell-standing-shoulders-press': {
    name: 'Barbell Standing Shoulders Press', aliases: ['Barbell overhead press', 'Standing military press', 'Strict press'],
    ref: GV(V_(12798, 'barbell-standing-shoulders-press'), 'Barbell Standing Shoulders Press'), bodyPart: 'Shoulders', secondary: ['Triceps', 'Upper back'], equipment: ['Barbell'],
    mechanics: 'Compound (shoulder, elbow)', plane: 'Sagittal', muscles: PRESS_M, notes: PRESS_NOTES, camera: 'threeQuarter',
    breathing: ['Breathe in and brace with the bar on the shoulders, hold through the press, breathe out at the top.', 'About 1.2 s up, short lockout, 1.5 s down'],
    rx: ['3-5', '5-8', '1-0-1.5-0 (1 s up, 1.5 s down)', '1-2 times a week', 'Add 1-2.5 kg when every set reaches the top of the rep range.'],
    phases: [
      ['setup', 'Bar on the front of the shoulders', 0, 0.8, 'inhale', 0.3, 'Bar on the front of the shoulders, grip just outside them, forearms vertical, elbows a little in front of the bar; glutes and abs tight.'],
      ['press', 'Press overhead', 0.8, 2.0, 'hold', 1.0, 'Press straight up: chin back as the bar passes the face, then head through once it is past the forehead.'],
      ['lockout', 'Lock out', 2.0, 2.5, 'exhale', 0.6, 'Elbows locked, bar over the shoulders and the middle of the feet, shrug up into it.'],
      ['lower', 'Lower to the shoulders', 2.5, 4.0, 'inhale', 0.7, 'Lower under control, head back out of the way, bar back onto the shoulders.'],
      ['reset', 'Reset in the rack', 4.0, 4.6, 'natural', 0.3, 'Re-brace before the next rep.'],
    ],
    mistakes: [['Leaning back to press', 'Squeeze the glutes and keep the ribs down; the trunk stays upright.'], ['Bar travelling forward around the face', 'Move the head back, press straight up and finish over the shoulders.'], ['Knees dipping to help the bar', 'That is a push press; keep the knees straight for a strict press.'], ['Elbows flared out wide at the start', 'Start with the forearms vertical and the elbows a little in front of the bar.']],
    kin: [['Start', 'Bar on the front of the shoulders, forearms about vertical (common coaching)'], ['Lockout', 'Arms straight overhead with the bar over the shoulders and mid-foot (common coaching)'], ['Trunk', 'Trunk upright, no lean back (clinical opinion; standing presses load the trunk more than seated presses, Saeterbakken 2013)', ['saeterbakken2013']], ['Tempo', 'Controlled press and lowering (clinical opinion)']],
    sources: ['saeterbakken2013'], safety: { cautions: ['Press in a rack with the safety arms set at shoulder height when the bar is heavy.', STOP], modify: ['Shoulder pain overhead: press a landmine instead.'], regressions: ['Seated dumbbell shoulder press.', 'Landmine press.'], progressions: ['Push press.', 'Heavier bar in small steps.'] },
    planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
  },
  'barbell-squat-to-shoulder-press': {
    name: 'Barbell Squat to Shoulder Press', aliases: ['Barbell thruster', 'Front squat to press'],
    ref: GV('', 'Barbell Squat to Shoulder Press'), bodyPart: 'Thighs', secondary: ['Shoulders', 'Hips', 'Triceps'], equipment: ['Barbell'],
    mechanics: 'Compound (hip, knee, ankle, shoulder, elbow)', muscles: THR_M, notes: THR_NOTES, camera: 'threeQuarter', difficulty: 'Intermediate',
    breathing: ['Breathe in and brace at the top, hold down through the squat and the drive, breathe out as the bar locks out.', 'About 1.4 s down, drive and press about 0.9 s'],
    rx: ['3-5', '6-10', 'Controlled squat, one continuous drive into the press', '1-2 times a week', 'Add reps, then load, while the bar path stays vertical.'],
    phases: [
      ['setup', 'Bar in the front rack', 0, 0.8, 'inhale', 0.3, 'Bar on the front of the shoulders, elbows up, feet about shoulder width with the toes a little out.'],
      ['squat', 'Front squat down', 0.8, 2.2, 'hold', 0.7, 'Sit down between the heels with the elbows high and the trunk upright, to just below parallel.'],
      ['bottom', 'Bottom of the squat', 2.2, 2.4, 'hold', 0.85, 'Stay tight at the bottom: knees out over the toes, heels down.'],
      ['drive', 'Drive up and press', 2.4, 3.3, 'hold', 1.0, 'Drive up hard and use that momentum to press the bar straight up as the legs straighten.'],
      ['lockout', 'Lock out overhead', 3.3, 3.8, 'exhale', 0.6, 'Arms locked, bar over the shoulders and mid-foot, legs straight.'],
      ['lower', 'Bar back to the shoulders', 3.8, 5.0, 'inhale', 0.5, 'Lower the bar back into the rack, softening the knees to absorb it.'],
      ['reset', 'Reset', 5.0, 5.4, 'natural', 0.3, 'Re-brace before the next rep.'],
    ],
    mistakes: [['Elbows dropping in the squat', 'Keep the elbows high so the bar stays on the shoulders.'], ['Pressing before the legs finish', 'Let the leg drive start the bar moving, then press through.'], ['Heels lifting at the bottom', 'Sit back between the heels; widen the stance a little if needed.'], ['Bar finishing in front of the head', 'Head through at the top: bar over the shoulders and mid-foot.']],
    kin: [['Knee flexion', 'Squat to about parallel or a little below (CrossFit 2019 thruster guide)', ['crossfit2019']], ['Trunk', 'Trunk upright with the bar in the front rack (Gullett 2009 compared front and back squats)', ['frontsquat2009']], ['Lockout', 'Arms straight overhead, bar over the shoulders and mid-foot (common coaching)'], ['Tempo', 'Controlled squat, continuous drive into the press (clinical opinion)']],
    sources: ['crossfit2019', 'frontsquat2009'], safety: { cautions: ['Use a weight you can press overhead from the squat with a vertical bar path; squat in a rack with safety arms when heavy.', STOP], modify: ['Limited wrist or shoulder mobility in the rack: use dumbbells (dumbbell thruster).'], regressions: ['Dumbbell thruster.', 'Front squat and strict press done separately.'], progressions: ['Squat clean thruster (cluster).', 'Heavier bar in small steps.'] },
    planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
  },
  'barbell-snatch-pull': {
    name: 'Barbell Snatch Pull', aliases: ['Snatch pull', 'Snatch-grip pull'],
    ref: GV(V_(11606, 'barbell-snatch-pull'), 'Barbell Snatch Pull'), bodyPart: 'Weightlifting', secondary: ['Hips', 'Thighs', 'Upper back'], equipment: ['Barbell'],
    mechanics: 'Compound (hip, knee, ankle)', muscles: { target: ['glute_max*', 'hamstrings*', 'quads*', 'upper_traps*'], synergist: ['calves*', 'spinal_extensors*', 'adductors*'], stabilizer: ['core', 'obliques*', 'lats*', 'rhomboids_midtrap*', 'forearm_flexors*'] }, notes: Object.assign({}, OLY_NOTES, { adductors: 'Help extend the hips off the floor.' }), camera: 'threeQuarter', difficulty: 'Intermediate',
    breathing: ['Breathe in and brace at the floor, hold through the pull, breathe out at the top or once the plates are down.', 'First pull about 0.8 s, extension about 0.4 s'],
    rx: ['3-5', '2-4', 'Controlled first pull, explosive extension', '1-2 times a week', 'Pulls can be loaded above your best snatch (often 90-110 %) once the positions hold.'],
    phases: [...PULL_PHASES(SETUP_SN, PULL_TXT),
      ['extend', 'Jump and shrug', 1.6, 2.0, 'hold', 1.0, 'As the bar reaches the hips, extend hips, knees and ankles onto the balls of the feet and shrug; arms stay long.'],
      ['finish', 'Heels down, stand tall', 2.0, 2.5, 'exhale', 0.4, 'Come back down onto flat feet standing tall, bar in the hip crease.'],
      ['lower', 'Lower to the floor', 2.5, 4.5, 'hold', 0.6, 'Hinge the bar down the thighs and the shins to the floor with the back flat.'],
      ['reset', 'Plates on the floor, reset', 4.5, 5.1, 'natural', 0.2, 'Reset the start position.']],
    mistakes: [['Bending the arms during the pull', 'Arms stay long like ropes; the legs and hips move the bar.'], ['Bar swinging away from the hips', 'Keep the lats tight so the bar brushes the thighs and the hip crease.'], ['Hips rising faster than the shoulders off the floor', 'Hold the back angle until the bar is past the knees.'], ['Cutting the extension short', 'Finish tall on the balls of the feet with a big shrug.']],
    kin: [['Start', 'Floor start with a wide grip; first pull with the back angle held (NSCA power clean guide for the pull)', ['nsca_clean']], ['Extension', 'Full extension of hips, knees and ankles with a shrug, arms straight (common coaching; Suchomel 2014 on pull derivatives)', ['suchomel2014']], ['Grip', 'Wide snatch grip, bar in the hip crease when standing (clinical opinion)'], ['Tempo', 'Controlled first pull, explosive second pull (clinical opinion)']],
    sources: ['nsca_clean', 'suchomel2014'], safety: OLY_SAFETY({ cautions: ['Use straps or a hook grip for heavy pulls; keep the back flat.'], modify: ['Pull from blocks or the hang for a shorter range.'], regressions: ['Snatch-grip deadlift.', 'Snatch-grip Romanian deadlift.'], progressions: ['Snatch high pull.', 'Power snatch.'] }),
    planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
  },
  'snatch-high-pull': {
    name: 'Snatch High Pull', aliases: ['Barbell snatch high pull', 'Snatch-grip high pull'],
    ref: GV(V_(11909, 'snatch-high-pull'), 'Snatch High Pull'), bodyPart: 'Weightlifting', secondary: ['Hips', 'Shoulders', 'Upper back'], equipment: ['Barbell'],
    mechanics: 'Compound (hip, knee, ankle, shoulder, elbow)', muscles: { target: ['glute_max*', 'hamstrings*', 'quads*', 'upper_traps*'], synergist: ['calves*', 'lat_deltoid*', 'post_deltoid*', 'biceps*', 'spinal_extensors*', 'rhomboids_midtrap*'], stabilizer: ['core', 'obliques*', 'lats*', 'forearm_flexors*'] }, notes: Object.assign({}, OLY_NOTES, { post_deltoid: 'Pull the elbows up and back.', biceps: 'Bend the elbows as the bar rises.', rhomboids_midtrap: 'Pull the shoulder blades in at the top.' }), camera: 'threeQuarter', difficulty: 'Advanced',
    breathing: ['Breathe in and brace at the floor, hold through the pull, breathe out as the bar comes back down.', 'First pull about 0.8 s, jump and pull about 0.45 s'],
    rx: ['3-5', '2-4', 'Controlled first pull, explosive jump and high pull', '1-2 times a week', 'Add load in small steps while the bar stays close and the elbows stay high.'],
    phases: [...PULL_PHASES(SETUP_SN, PULL_TXT),
      ['highpull', 'Jump, shrug, pull high', 1.6, 2.05, 'hold', 1.0, 'Jump and shrug as the bar reaches the hips, then pull the elbows high and out so the bar rises close to the lower chest.'],
      ['return', 'Bar back to the hips', 2.05, 2.7, 'exhale', 0.5, 'Let the bar back down to the hips, heels down, standing tall.'],
      ['lower', 'Lower to the floor', 2.7, 4.6, 'hold', 0.6, 'Hinge the bar down the thighs and the shins to the floor with the back flat.'],
      ['reset', 'Plates on the floor, reset', 4.6, 5.2, 'natural', 0.2, 'Reset the start position.']],
    mistakes: [['Pulling with the arms early', 'Arms long until the hips have finished the jump.'], ['Elbows dropping below the bar', 'Lead with the elbows, high and out.'], ['Bar swinging away from the body', 'Keep the bar close; brush the hips.'], ['Leaning back at the top', 'Finish tall and vertical, not behind the feet.']],
    kin: [['Start', 'Floor start with a wide grip; first pull with the back angle held (NSCA power clean guide for the pull)', ['nsca_clean']], ['High pull', 'Full extension and shrug, then elbows high and out with the bar near the lower chest (common coaching; Suchomel 2014 on pull derivatives)', ['suchomel2014']], ['Grip', 'Wide snatch grip, bar in the hip crease when standing (clinical opinion)'], ['Tempo', 'Controlled first pull, explosive second pull (clinical opinion)']],
    sources: ['nsca_clean', 'suchomel2014'], safety: OLY_SAFETY({ modify: ['Hang snatch high pull for a shorter pull.'], regressions: ['Snatch pull.', 'Snatch-grip deadlift.'], progressions: ['Power snatch.', 'Snatch.'] }),
    planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
  },
  'barbell-snatch': {
    name: 'Barbell Snatch', aliases: ['Squat snatch', 'Full snatch'],
    ref: GV(V_(11623, 'barbell-snatch'), 'Barbell Snatch'), bodyPart: 'Weightlifting', secondary: ['Thighs', 'Hips', 'Shoulders'], equipment: ['Barbell'],
    mechanics: 'Compound (hip, knee, ankle, shoulder, elbow)', muscles: Object.assign({}, OLY_M, { synergist: [...OLY_M.synergist, 'adductors*'] }), notes: Object.assign({}, OLY_NOTES, { adductors: 'Help hold the deep overhead squat.' }), camera: 'threeQuarter', difficulty: 'Advanced',
    breathing: ['Breathe in and brace at the floor, hold through the pull, the catch and the stand; breathe out once standing with the bar overhead.', 'First pull about 0.8 s, jump and catch about 0.7 s, stand about 1.3 s'],
    rx: OLY_RX, phases: [...PULL_PHASES(SETUP_SN, PULL_TXT),
      ['snatch', 'Jump, pull under, catch in the overhead squat', 1.6, 2.3, 'hold', 1.0, 'Jump and shrug, pull yourself under with the elbows high, and catch the bar on locked arms in a full overhead squat.'],
      ['stand', 'Stand up with the bar overhead', 2.3, 3.6, 'exhale', 0.8, 'Stand up out of the overhead squat with the bar over the back of the neck, arms locked.'],
      ['lower', 'To the hips, then the floor', 3.6, 6.5, 'hold', 0.5, 'Lower the bar in front of the face to the hips, then to the floor like a deadlift.'],
      ['reset', 'Plates on the floor, reset', 6.5, 7.1, 'natural', 0.2, 'Reset the start position.']],
    mistakes: [['Pulling with the arms early', 'Arms long until the hips have finished the jump.'], ['Catching with soft elbows', 'Punch up and lock the arms as you land in the squat.'], ['Bar drifting in front at the bottom', 'Bar over the back of the neck and mid-foot; chest up.'], ['Heels lifting in the catch', 'Feet flat; sit straight down between the heels.']],
    kin: [['Start', 'Floor start with a wide grip; first pull with the back angle held (NSCA power clean guide for the pull)', ['nsca_clean']], ['Catch', 'Full overhead squat on locked arms, bar over mid-foot (common coaching; Aspe 2014 on the overhead squat)', ['aspe2014']], ['Grip', 'Wide snatch grip, bar in the hip crease when standing (clinical opinion)'], ['Tempo', 'Controlled first pull, explosive second pull, fast pull under (clinical opinion)']],
    sources: ['nsca_clean', 'aspe2014'], safety: OLY_SAFETY({ cautions: ['Know how to miss: push the bar away and step out from under it.', 'Needs good overhead squat mobility.'], modify: ['Power snatch (catch higher) while the overhead squat develops.'], regressions: ['Power snatch.', 'Overhead squat.', 'Snatch high pull.'], progressions: ['Snatch from blocks.', 'Snatch complexes.'] }),
    planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
  },
  'power-clean-thruster': {
    name: 'Power Clean Thruster', aliases: ['Clean and thruster', 'Barbell power clean to thruster'],
    ref: GV(V_(11908, 'power-clean-thruster'), 'Power Clean Thruster'), bodyPart: 'Weightlifting', secondary: ['Thighs', 'Hips', 'Shoulders'], equipment: ['Barbell'],
    mechanics: 'Compound (hip, knee, ankle, shoulder, elbow)', muscles: Object.assign({}, OLY_M, { synergist: [...OLY_M.synergist, 'adductors*'] }), notes: Object.assign({}, OLY_NOTES, THR_NOTES), camera: 'threeQuarter', difficulty: 'Advanced',
    breathing: ['Brace at the floor and hold through the clean; take a breath in the rack, hold through the squat and the drive, breathe out at lockout.', 'Clean about 1.4 s, squat about 1.1 s, drive and press about 0.8 s'],
    rx: ['3-5', '3-6', 'Explosive clean, controlled squat, continuous drive into the press', '1-2 times a week', 'Add load in small steps while every catch and press stays crisp.'],
    phases: [...PULL_PHASES(SETUP_CL, PULL_TXT),
      ['clean', 'Jump, pull under, catch on the shoulders', 1.6, 2.2, 'hold', 1.0, 'Jump and shrug, pull under, and catch the bar on the front of the shoulders in a quarter squat, elbows up.'],
      ['stand', 'Stand, bar in the rack', 2.2, 2.8, 'inhale', 0.4, 'Stand tall with the bar on the shoulders and take a breath.'],
      ['squat', 'Front squat', 2.8, 3.9, 'hold', 0.7, 'Sit down between the heels with the elbows high, to about parallel.'],
      ['drive', 'Drive up and press', 3.9, 4.7, 'hold', 1.0, 'Drive up and press the bar straight up as the legs straighten.'],
      ['lockout', 'Lock out overhead', 4.7, 5.1, 'exhale', 0.6, 'Arms locked, bar over the shoulders and mid-foot.'],
      ['lower', 'To the shoulders, then the floor', 5.1, 8.0, 'hold', 0.5, 'Lower the bar to the shoulders, then down in front of the body and to the floor like a deadlift.'],
      ['reset', 'Plates on the floor, reset', 8.0, 8.6, 'natural', 0.2, 'Reset the start position.']],
    mistakes: [['Pulling with the arms early', 'Arms long until the hips have finished the jump.'], ['Catching with the elbows down', 'Whip the elbows round fast so the bar lands on the shoulders.'], ['Elbows dropping in the squat', 'Keep the elbows high so the bar stays on the shoulders.'], ['Pressing before the legs finish', 'Let the leg drive start the bar moving, then press through.']],
    kin: [['Start', 'Floor start; first pull with the back angle held (NSCA power clean guide)', ['nsca_clean']], ['Catch', 'Power clean caught in a quarter squat on the front of the shoulders (NSCA power clean guide)', ['nsca_clean']], ['Knee flexion', 'Front squat to about parallel before the drive (CrossFit 2019 thruster guide)', ['crossfit2019']], ['Lockout', 'Arms straight overhead, bar over the shoulders and mid-foot (common coaching)'], ['Tempo', 'Explosive clean, controlled squat, continuous drive into the press (clinical opinion)']],
    sources: ['nsca_clean', 'crossfit2019'], safety: OLY_SAFETY({ cautions: ['Shoulder pain overhead: stop at the clean and front squat.'], regressions: ['Hang power clean.', 'Barbell thruster.'], progressions: ['Squat clean thruster (cluster).'] }),
    planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
  },
  cluster: {
    name: 'Cluster', aliases: ['Squat clean thruster', 'Barbell cluster'],
    ref: GV(V_(11911, 'cluster'), 'Cluster'), bodyPart: 'Weightlifting', secondary: ['Thighs', 'Hips', 'Shoulders'], equipment: ['Barbell'],
    mechanics: 'Compound (hip, knee, ankle, shoulder, elbow)', muscles: Object.assign({}, OLY_M, { synergist: [...OLY_M.synergist, 'adductors*'] }), notes: Object.assign({}, OLY_NOTES, THR_NOTES), camera: 'threeQuarter', difficulty: 'Advanced',
    breathing: ['Brace at the floor and hold through the clean, the bounce out of the squat and the press; breathe out at lockout.', 'Clean into the squat about 0.8 s, drive and press about 0.9 s'],
    rx: ['3-5', '2-5', 'Explosive clean into the squat, rebound straight into the thruster', '1-2 times a week', 'Add load in small steps while the catch stays deep and upright.'],
    phases: [...PULL_PHASES(SETUP_CL, PULL_TXT),
      ['clean', 'Jump, pull under, catch in the front squat', 1.6, 2.4, 'hold', 1.0, 'Jump and shrug, pull under fast and catch the bar on the shoulders in a full front squat, elbows up.'],
      ['drive', 'Drive out of the squat and press', 2.4, 3.3, 'hold', 1.0, 'Rebound out of the bottom and drive straight up, pressing the bar overhead as the legs straighten.'],
      ['lockout', 'Lock out overhead', 3.3, 3.8, 'exhale', 0.6, 'Arms locked, bar over the shoulders and mid-foot.'],
      ['lower', 'To the shoulders, then the floor', 3.8, 6.8, 'hold', 0.5, 'Lower the bar to the shoulders, then down in front of the body and to the floor like a deadlift.'],
      ['reset', 'Plates on the floor, reset', 6.8, 7.4, 'natural', 0.2, 'Reset the start position.']],
    mistakes: [['Pulling with the arms early', 'Arms long until the hips have finished the jump.'], ['Catching with the elbows down and the chest folding', 'Fast elbows, chest up, sit straight down.'], ['Pausing in the bottom', 'Use the rebound: drive straight out into the press.'], ['Bar finishing in front of the head', 'Head through at the top: bar over the shoulders and mid-foot.']],
    kin: [['Start', 'Floor start; first pull with the back angle held (NSCA power clean guide)', ['nsca_clean']], ['Catch', 'Squat clean caught in a full front squat (common coaching; Gullett 2009 on the front squat)', ['frontsquat2009']], ['Lockout', 'Arms straight overhead, bar over the shoulders and mid-foot (CrossFit 2019 thruster guide)', ['crossfit2019']], ['Tempo', 'Explosive clean, continuous drive out of the squat into the press (clinical opinion)']],
    sources: ['nsca_clean', 'frontsquat2009', 'crossfit2019'], safety: OLY_SAFETY({ cautions: ['Needs good front-rack and deep squat mobility.'], regressions: ['Power clean thruster.', 'Barbell thruster.'], progressions: ['Heavier bar in small steps.'] }),
    planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
  },
};
Object.assign(SPECS, require('./b8-16-specs')({ GV, V_, STOP, OLY_M, OLY_NOTES, OLY_SAFETY, PULL_PHASES, SETUP_SN, SETUP_CL, PULL_TXT, PRESS_M, PRESS_NOTES, THR_M, THR_NOTES }));

// Close variants of an existing module: meta derived from the model's meta (b7-12.js derive; same phases, kinematics rows,
// activation and checks), with the identity, reference and text that differ
const DERIVED = {
  'landmine-sitting-180s': ['landmine-kneeling-180s', {
    url: V_(22843, 'landmine-sitting-180s-male'), name: 'Landmine Sitting 180s', aliases: ['Seated landmine 180', 'Seated landmine rainbow', 'Seated landmine rotation'],
    equipment: ['Landmine (barbell in a floor pivot)', 'Weight plate', 'Mat'], bodyPart: 'Waist', secondaryBodyParts: ['Shoulders', 'Core'],
    cueText: {
      c1: 'Sit on a mat facing the landmine, knees bent and feet flat close together, trunk leaned back slightly with a long spine; hold the end of the bar in both hands at arm\'s length in front of the chest.',
      c2: 'Breathe out and sweep the bar down to the outside of the right hip, turning the chest with it while the pelvis stays on the floor; bring it back up through the middle.',
      c4: 'Arms stay long; sit tall and let the trunk do the turning.',
    },
    mistakes: [{ id: 'm1', mistake: 'Bending the elbows', fix: 'Keep the arms long; the bar travels on a wide arc.' }, { id: 'm2', mistake: 'Slumping back onto the lower back', fix: 'Sit tall on the sit bones with a long spine.' }, { id: 'm3', mistake: 'Rushing and letting the bar pull you', fix: 'Control the bar down and stop it beside the hip.' }, { id: 'm4', mistake: 'Feet sliding or lifting', fix: 'Press the heels into the floor; shorten the arc if needed.' }],
    safety: { cautions: ['Seat the bar end firmly in the pivot; keep the area around the arc clear.', 'Low-back pain: shorten the arc and sit taller (clinical opinion).', STOP, 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Smaller arcs, or the bar alone.'], regressions: ['Seated twist with no load.', 'Landmine kneeling 180s with a short arc.'], progressions: ['Add a plate.', 'Feet lifted off the floor.'] },
  }],
  'dumbbell-lying-floor-squeeze-press': ['dumbbell-squeeze-press', {
    url: V_(22003, 'dumbbell-lying-floor-squeeze-press'), name: 'Dumbbell Lying Floor Squeeze Press', aliases: ['Dumbbell floor squeeze press', 'Floor crush press'],
    equipment: ['Dumbbell', 'Mat'],
    mistakes: [{ id: 'm1', mistake: 'Letting the dumbbells drift apart', fix: 'Push them together with the palms the whole time; that inward squeeze is the point of the exercise.' }, { id: 'm2', mistake: 'Elbows flaring out', fix: 'Keep the elbows close to the body.' }, { id: 'm3', mistake: 'Dumbbells crashing onto the chest', fix: 'Lower under control and stop just above the sternum.' }, { id: 'm4', mistake: 'Pressing toward the face', fix: 'Press straight up over the lower chest.' }],
    cueText: {
      c1: 'Lie on a mat with the knees bent and feet flat; hold the dumbbells straight up over the chest with the palms facing and the dumbbells pressed together.',
      c2: 'Keep squeezing them together and lower with the elbows tucked until the dumbbells nearly touch the chest; the floor stops the upper arms just below.',
      c3: 'Pause just above the chest; do not relax the squeeze.',
    },
    kinematics: [
      { measure: 'Dumbbell contact', setup: '', peak: '', norm: 'Dumbbells pressed together the whole rep (common coaching)', sources: [] },
      { measure: 'Elbow flexion', setup: '', peak: '', norm: 'Arms straight but not locked at the top; the floor limits the depth (clinical opinion)', sources: [] },
      { measure: 'Elbow tuck (upper arm from the trunk)', setup: '', peak: '', norm: 'Elbows close to the body, well under 45 degrees (common coaching)', sources: [] },
      { measure: 'Upper arm on the floor', setup: '', peak: '', norm: 'The floor limits how far the elbows can drop, a shorter range than the bench version (common coaching)', sources: [] },
      { measure: 'Knee flexion (feet planted)', setup: '', peak: '', norm: 'Knees bent, feet flat (clinical opinion)', sources: [] },
      { measure: 'Tempo', setup: '', peak: '', norm: 'Controlled lowering, short pause on the floor (clinical opinion)', sources: [] },
    ],
    top: { props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [183, 0.6, 61] }, { id: 'dbR', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_r', grip: 'handle' } }, { id: 'dbL', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_l', grip: 'handle' } }] },
    safety: { cautions: ['Get into position by lying back with the dumbbells held on the chest.', STOP, 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Lighter dumbbells or a single dumbbell held by the plates.'], regressions: ['Push-up on the knees.', 'Dumbbell floor press.'], progressions: ['Dumbbell squeeze press on a bench.', 'Pause longer on the floor.'] },
  }],
  'dumbbell-alternate-bench-press-high-start': ['dumbbell-alternating-floor-press', {
    url: V_(13958, 'dumbbell-alternate-bench-press-high-start'), name: 'Dumbbell Alternate Bench Press (high start)', aliases: ['Alternating dumbbell bench press', 'Dumbbell alternating press, arms up'],
    equipment: ['Dumbbell', 'Flat bench'],
    cueText: {
      c1: 'Lie on a flat bench, feet flat on the floor, both dumbbells pressed straight up over the shoulders with the palms toward the feet.',
      c3: 'Pause with the dumbbell beside the chest for a moment; keep the hips and ribs still.',
    },
    mistakes: [{ id: 'm1', mistake: 'The waiting arm drifting down', fix: 'Keep the top arm straight over the shoulder while the other works.' }, { id: 'm2', mistake: 'Trunk rolling toward the working arm', fix: 'Brace and keep both shoulder blades on the bench.' }, { id: 'm3', mistake: 'Dropping the dumbbell into the bottom', fix: 'Lower under control to chest level.' }, { id: 'm4', mistake: 'Elbows flared to 90 degrees', fix: 'Keep them about 45 degrees from the body.' }],
    labels: { setup: 'Both arms straight over the shoulders', bottomR: 'Right dumbbell beside the chest', bottomL: 'Left dumbbell beside the chest' },
    kinNorm: { 'Elbow flexion': 'Arms straight but not locked at the top; about 90 degrees or a little more at the bottom (clinical opinion)' },
    dropKin: ['Upper arm on the floor'],
    top: { props: [{ id: 'bench', kind: 'bench', center: [20, 0, 0], size: [40, 45, 30], backAngle: 0, backLength: 80, backSide: -1 }, { id: 'dbR', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_r', grip: 'handle' } }, { id: 'dbL', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_l', grip: 'handle' } }] },
    safety: { cautions: ['Keep the working dumbbell over the elbow; lower only as far as the shoulder is comfortable.', 'Get into position by lying back with the dumbbells on the thighs and kicking them up one at a time.', STOP, 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Floor version to limit the depth.'], regressions: ['Dumbbell alternating floor press.', 'Dumbbell bench press (both arms together).'], progressions: ['Heavier dumbbells.', 'Single-arm dumbbell bench press.'] },
  }],
  'landmine-one-leg-stiff-leg-deadlift': ['single-leg-dumbbell-romanian-deadlift', {
    url: V_(11524, 'landmine-one-leg-stiff-leg-deadlift'), name: 'Landmine One Leg Stiff Leg Deadlift', aliases: ['Landmine single-leg stiff-leg deadlift', 'Landmine single-leg RDL'],
    equipment: ['Landmine (barbell in a floor pivot)', 'Weight plate'],
    cueText: {
      c1: 'Face the landmine and stand on the right leg, knee almost straight; hold the end of the bar in the left hand beside the thigh, left foot just off the floor.',
      c2: 'Hinge at the right hip: the chest goes down and the bar end follows its arc down in front of the shin as the left leg reaches back.',
      c3: 'Stop when the trunk is about level or the hamstring is stretched; hips stay square, standing knee stays nearly straight.',
    },
    mistakes: [{ id: 'm1', mistake: 'Bending the standing knee into a squat', fix: 'Keep the knee nearly straight; the movement is at the hip.' }, { id: 'm2', mistake: 'Rounding the back to reach the bar down', fix: 'Stop where the back stays flat.' }, { id: 'm3', mistake: 'Hips opening toward the free-leg side', fix: 'Point the free foot at the floor and keep the pelvis square.' }, { id: 'm4', mistake: 'Letting the bar pull the shoulder forward', fix: 'Keep the shoulder set and the arm long.' }],
    safety: { cautions: ['Seat the bar end in the pivot and keep the floor clear.', 'Hamstring or low-back pain: shorten the range.', STOP, 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Touch the free toes down for balance.'], regressions: ['Single-leg Romanian deadlift with the body weight.', 'Landmine Romanian deadlift on two legs.'], progressions: ['Add a plate.', 'Pause at the bottom.'] },
  }],
  'barbell-seated-shrug': ['barbell-seated-front-raise', {
    url: V_(16187, 'barbell-seated-shrug'), name: 'Barbell Seated Shrug', aliases: ['Seated barbell shrug'], bodyPart: 'Back', secondaryBodyParts: ['Neck', 'Forearms'],
    muscles: { target: ['upper_traps*'], synergist: ['rhomboids_midtrap*'], stabilizer: ['forearm_flexors*', 'spinal_extensors*', 'core'] },
    muscleNotes: { upper_traps_r: 'Main mover: lifts the shoulder blades toward the ears.', upper_traps_l: 'Main mover: lifts the shoulder blades toward the ears.', rhomboids_midtrap_r: 'Help lift and draw the shoulder blades in at the top.', rhomboids_midtrap_l: 'Help lift and draw the shoulder blades in at the top.', forearm_flexors_r: 'Grip the bar.', forearm_flexors_l: 'Grip the bar.', spinal_extensors_r: 'Keep the trunk tall on the bench.', spinal_extensors_l: 'Keep the trunk tall on the bench.', core: 'Bracing keeps the trunk still.' },
    cueText: {
      c1: 'Sit tall on the end of a bench, feet flat; hold the bar with an overhand grip about shoulder width, arms straight, bar just in front of the thighs.',
      c2: 'Shrug the shoulders straight up toward the ears; the arms stay straight.',
      c3: 'Squeeze at the top for a moment.',
      c4: 'Lower slowly to a full stretch.',
      c5: 'Stay tall; no rolling the shoulders.',
    },
    mistakes: [{ id: 'm1', mistake: 'Bending the elbows to lift the bar', fix: 'Arms stay straight like ropes; only the shoulders move.' }, { id: 'm2', mistake: 'Rolling the shoulders in circles', fix: 'Straight up and straight down.' }, { id: 'm3', mistake: 'Leaning back to help', fix: 'Sit tall with the trunk still.' }, { id: 'm4', mistake: 'Short, bouncy reps', fix: 'Pause at the top and lower all the way.' }],
    kinematics: [
      { measure: 'Shoulder elevation', setup: '', peak: '', norm: 'Shoulder blades rise toward the ears, then lower to a full stretch (common coaching)', sources: [] },
      { measure: 'Elbow flexion', setup: '', peak: '', norm: 'Arms straight through the rep (common coaching)', sources: [] },
      { measure: 'Grip width', setup: '', peak: '', norm: 'Overhand, about shoulder width (common coaching)', sources: [] },
      { measure: 'Seat', setup: '', peak: '', norm: 'Seated tall, feet flat (clinical opinion)', sources: [] },
      { measure: 'Tempo', setup: '', peak: '', norm: 'Controlled, with a short squeeze at the top (clinical opinion)', sources: [] },
    ],
    labels: { setup: 'Bar in front of the thighs', raise: 'Shrug up', top: 'Squeeze', lower: 'Lower', reset: 'Full stretch' },
    prescription: { sets: '3-4', reps: '10-15', tempo: '1-1-2-0 (1 s up, 1 s squeeze, 2 s down)', frequency: '1-2 times a week', progression: 'Add load once all sets reach 15 clean reps.', load: 'Barbell load is user-chosen: pick a weight you can lift to a full shrug with straight arms, leaving 1-3 reps in reserve.', rest: '60-90 s between sets' },
    breathing: { pattern: 'Breathe out as you shrug up, in as you lower.', cadence: '1 s up, short squeeze, 2 s down' },
    safety: { cautions: ['Neck pain: smaller range and lighter bar.', STOP, 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Dumbbells at the sides.'], regressions: ['Dumbbell shrug.'], progressions: ['Standing barbell shrug.', 'Pause 2 s at the top.'] },
  }],
  'barbell-split-stance-rdl': ['dumbbell-staggered-stance-romanian-deadlift', {
    url: V_(22008, 'barbell-split-stance-rdl'), name: 'Barbell Split Stance RDL', aliases: ['Barbell staggered-stance Romanian deadlift', 'Barbell B-stance RDL', 'Barbell kickstand RDL'],
    equipment: ['Barbell'],
    cueText: {
      c1: 'Right foot flat; left foot back with its toes about level with or a little behind the right heel, heel up. Overhand grip just outside the thighs, front knee soft, most of the weight on the right foot.',
      c2: 'Push the hips back, keep the back flat and slide the bar down the front of the legs; the back leg just steadies you.',
      c4: 'Drive the right hip forward to stand tall, bar close to the legs.',
    },
    addKin: { measure: 'Bar path', setup: '', peak: '', norm: 'Bar close to the legs, over the front foot (common coaching)', sources: [] },
    safety: { cautions: ['Low-back pain: shorten the range and keep the spine neutral.', 'Lower the bar under control; do not drop it from the top.', STOP, 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Lighter bar or dumbbells.'], regressions: ['Dumbbell staggered-stance Romanian deadlift.', 'Barbell Romanian deadlift (both feet flat).'], progressions: ['Heavier bar in small steps.', 'Single-leg Romanian deadlift.'] },
    prescription: { sets: '3-4', reps: '8-10 per side', tempo: '2-1-1-0 (2 s down, short pause, 1 s up)', frequency: '1-2 times a week', progression: 'Add 2.5 kg when every rep of every set stays flat-backed.', load: 'Barbell load is user-chosen: pick a weight you can lower with a flat back for every rep, with 1-3 reps in reserve.', rest: '90-120 s between sides' },
  }],
  'landmine-overhead-rear-lunge': ['weighted-plate-overhead-reverse-lunge', {
    url: V_(18284, 'landmine-overhead-rear-lunge'), name: 'Landmine Overhead Rear Lunge', aliases: ['Landmine overhead reverse lunge', 'Overhead landmine lunge'],
    equipment: ['Landmine (barbell in a floor pivot)', 'Weight plate'], bodyPart: 'Thighs',
    cueText: {
      c1: 'Face the landmine and hold the end of the bar overhead in both hands on long arms, the bar angled down to the pivot; feet hip width, ribs down.',
      c2: 'Step the right foot straight back onto its ball; the arms stay locked.',
      c3: 'Lower until the front knee is about 90 degrees and the back knee is just above the floor; the bar end follows its arc.',
      c5: 'Stand tall with the bar end overhead; alternate legs.',
    },
    mistakes: [{ id: 'm1', mistake: 'Elbows bending as you lower', fix: 'Keep the arms locked; let the bar end ride its arc.' }, { id: 'm2', mistake: 'Arching the low back', fix: 'Brace and keep the ribs down.' }, { id: 'm3', mistake: 'Leaning into the bar', fix: 'Stay tall over the front foot; the bar only steadies you.' }, { id: 'm4', mistake: 'Front knee caving inward', fix: 'Keep the front knee over the 2nd-3rd toe.' }],
    breathing: { pattern: 'Inhale as you step back and lower, exhale as you drive up; keep the trunk braced under the bar.', cadence: 'About 0.75 s step back, 1 s down, 2.3 s up and in' },
    labels: { setup: 'Bar end overhead' },
    safety: { cautions: ['Seat the bar end firmly in the pivot; keep the area around you clear.', 'Shoulder pain overhead: hold the bar end at the chest instead.', STOP, 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Shorter step and a shallower lunge.'], regressions: ['Bodyweight reverse lunge with the arms overhead.', 'Landmine reverse lunge holding the bar end at the chest.'], progressions: ['Add a plate.', 'Pause at the bottom.'] },
  }],
};
const SUBS = {
  'barbell-split-stance-rdl': [['Grip the dumbbells.', 'Grip the bar.'], ['Keep the dumbbells close to the legs.', 'Keep the bar close to the legs.'], ['the pull of the dumbbells', 'the pull of the bar'], ['Dumbbells slide down the thighs', 'Bar slides down the thighs']],
  'dumbbell-lying-floor-squeeze-press': [['set on the bench', 'set on the floor']],
  'landmine-one-leg-stiff-leg-deadlift': [['User-chosen dumbbell held in the hand opposite the standing leg', 'User-chosen plate on the landmine, bar end held in the hand opposite the standing leg'], ['twist toward the dumbbell', 'twist toward the bar'], ['Grip the dumbbell.', 'Grip the bar end.'], ['Keep the dumbbell arm close to the body.', 'Keep the bar arm long and the shoulder set.'], ['Dumbbell down by the standing shin', 'Bar end down in front of the standing shin']],
};
const FIX = {
  'landmine-overhead-rear-lunge': (m) => {
    const e = m.exercise; e.kinematics = e.kinematics.map((k) => (k.measure === 'Plate' ? { measure: 'Bar end', setup: '', peak: '', norm: 'Arms locked overhead; the bar end follows its arc as the hips drop (common coaching)', sources: [] } : k));
    for (const k of Object.keys(e.muscleNotes || {})) e.muscleNotes[k] = e.muscleNotes[k].replace(/the plate/g, 'the bar end').replace(/plate/g, 'bar');
    if (e.prescription) { e.prescription.load = 'User-chosen plate on the landmine; leave 2-3 reps in reserve.'; e.prescription.progression = 'Add a plate, then a barbell overhead lunge.'; }
  },
  'barbell-seated-shrug': (m) => { m.exercise.sources = m.exercise.sources.filter((x) => x.id === 'movement-reference'); m.guides = [{ id: 'shrug', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.4, label: 'Straight up, arms long' }]; },
};
function writeDerived(id) {
  const [base, over] = DERIVED[id]; let m = require('./b7-12').derive(base, id, over);
  if (FIX[id]) { FIX[id](m); require('fs').writeFileSync(require('path').join(__dirname, `../meta/${id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1)); }
  if (SUBS[id]) { let t = JSON.stringify(m); for (const [a, b] of SUBS[id]) t = t.split(a).join(b); m = JSON.parse(t); require('fs').writeFileSync(require('path').join(__dirname, `../meta/${id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1)); }
  return m;
}
function write(id) {
  if (DERIVED[id]) return writeDerived(id);
  const s = SPECS[id]; if (!s) throw new Error(`b8-16-meta: no spec ${id}`);
  const m = G.write(Object.assign({ id }, s));
  if (/Weightlifting/.test(s.bodyPart)) Object.assign(m.exercise.prescription, OLY_LOAD);
  if (s.rxExtra) Object.assign(m.exercise.prescription, s.rxExtra);
  require('fs').writeFileSync(require('path').join(__dirname, `../meta/${id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}
module.exports = { SPECS, DERIVED, write };
if (require.main === module) { const ids = process.argv.slice(2); for (const id of ids.length ? ids : [...Object.keys(SPECS), ...Object.keys(DERIVED)]) { write(id); console.log(`meta ${id}`); } }
