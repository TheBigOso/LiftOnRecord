// Meta generator for package b7-24 (body-weight calf, shin and upper-back drills). `node build/families/b7-24-meta.js`
// writes build/meta/<id>.json for every exercise below; the authors fill the kinematics setup / peak values.
const fs = require('fs'), path = require('path');
const META = path.join(__dirname, '../meta');

// sources already used in the repo, by id
const SRC = {};
for (const f of fs.readdirSync(META)) { try { const m = JSON.parse(fs.readFileSync(path.join(META, f), 'utf8')); for (const s of m.exercise.sources || []) if (s.id !== 'movement-reference' && !SRC[s.id]) SRC[s.id] = s; } catch (e) { /* skip */ } }
const src = (...ids) => ids.map((id) => { if (!SRC[id]) throw new Error(`no source ${id}`); return SRC[id]; });
const NOTE = 'Reference used only to identify the movement. This rig, model and animation are original.';
const LISTING = 'Page could not be read; the movement is taken from the exercise name and standard coaching.';
const gv = (num, slug, name) => ({ id: 'movement-reference', title: `${name} (male), video (movement reference only; page not readable here)`, url: '' });
const both = (...m) => m.flatMap((x) => (x === 'core' ? ['core'] : [`${x}_r`, `${x}_l`]));
const CAMERA = { default: 'threeQuarter', presets: { threeQuarter: { yaw: -45, pitch: 12, label: '3/4' }, front: { yaw: 90, pitch: 8, label: 'Front' }, side: { yaw: 0, pitch: 6, label: 'Side' }, back: { yaw: -120, pitch: 18, label: 'Back' }, top: { yaw: 70, pitch: 70, label: 'Top' } } };
const CAMERA_FRONT = { default: 'threeQuarter', presets: Object.assign({}, CAMERA.presets, { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } }) }; // wall behind the athlete
const CAUTION = 'Muscle glow colours and activation curves are illustrative, not measured EMG.';
const kin = (measure, norm, sources = []) => ({ measure, setup: '', peak: '', norm, sources });
const ph = (id, label, start, end, breath, cue) => ({ id, label, start, end, breath, cue });
const cue = (id, phase, text) => ({ id, phase, text });
const mis = (id, mistake, fix) => ({ id, mistake, fix });
// activation: same curve for every listed muscle
const act = (out, muscles, pts) => { for (const m of muscles) out[m] = pts.map((p) => p.slice()); return out; };
const notes = (o) => { const out = {}; for (const [k, v] of Object.entries(o)) { if (k === 'core' || /_(r|l)$/.test(k)) out[k] = v; else { out[`${k}_r`] = v; out[`${k}_l`] = v; } } return out; };

function build(o) {
  const slug = (o.url.match(/videos\/\d+-(.*)-male\.html/) || [])[1], num = (o.url.match(/videos\/(\d+)-/) || [])[1];
  return {
    exercise: {
      id: o.id, name: o.name, aliases: o.aliases,
      reference: { source: '', productRef: num, title: `${o.name} (male)`, url: o.url, listing: LISTING, note: NOTE },
      type: 'Strength', bodyPart: o.bodyPart, secondaryBodyParts: o.secondary, equipment: o.equipment, difficulty: o.difficulty || 'Beginner',
      mechanics: o.mechanics, plane: o.plane || 'Sagittal', laterality: o.laterality || 'Bilateral, symmetric', authoredSide: o.side || 'bilateral',
      muscles: o.muscles, breathing: o.breathing, prescription: o.prescription, cues: o.cues, mistakes: o.mistakes, kinematics: o.kinematics,
      sources: [gv(num, slug, o.name), ...src(...(o.sources || []))],
      safety: { cautions: ['Stop if sharp pain, numbness or cramping occurs.', ...(o.cautions || []), CAUTION], modify: o.modify, regressions: o.regressions, progressions: o.progressions },
      muscleNotes: notes(o.notes),
    },
    camera: o.camera || CAMERA, props: o.props || [],
    timeline: { duration: o.D, fps: 60, loop: true, interpolation: 'monotoneCubic', phases: o.phases },
    activation: o.activation, guides: o.guides || [],
    checks: Object.assign({ stillJoints: [], plantedContacts: [], floorTolerance: 0.5, measure: { name: 'rootTravel', min: 0, max: 99 } }, o.checks || {}),
  };
}

const CALF_NOTE = 'Gastrocnemius and soleus lift the heels; plantar flexor activity rises with heel height (Fujisawa 2015).';
const TIB_NOTE = 'The calves lengthen as the toes come up. The main movers, tibialis anterior and the toe extensors on the front of the shin, are not separate regions on this rig, so they do not glow.';
const WALL = (x = 60) => ({ id: 'wall', kind: 'wall', center: [x, 0, 0], size: [10, 200, 120] });
const calfAct = (D, pts) => pts; // explicit points
const E = [];

/* 1. Hands Release Push-up */
E.push(build({
  id: 'hands-release-push-up', name: 'Hands Release Push-up', url: '',
  aliases: ['Hand-release push-up', 'HRPU', 'Release push-up', 'T push-up (hands off the floor)'],
  bodyPart: 'Back', secondary: ['Chest', 'Upper Arms', 'Front of the shoulders', 'Core'], equipment: ['Body weight', 'Exercise mat (optional)'],
  mechanics: 'Compound (shoulder, elbow and shoulder blades)', difficulty: 'Intermediate',
  muscles: { target: both('pec', 'triceps', 'rhomboids_midtrap'), synergist: both('ant_deltoid', 'post_deltoid', 'serratus'), stabilizer: ['core', ...both('glute_max', 'quads')] },
  breathing: { pattern: 'Inhale on the way down, breathe out while pressing up.', cadence: 'About 1.6 s down, 1.2 s with the hands off the mat, 1.2 s up' },
  prescription: { sets: '3', reps: '6-15', tempo: '2-1-1-1', frequency: '2-3 times a week', progression: 'Slower lowering, then more reps in a set time, then a weighted vest' },
  cues: [cue('c1', 'setup', 'High plank, hands a little wider than the shoulders, body in one line from head to heels.'), cue('c2', 'lower', 'Breathe in and lower as one piece until the chest and thighs rest on the mat.'),
    cue('c3', 'release', 'Lift both hands just off the mat: squeeze the shoulder blades together, then put the palms back down in the same spot.'), cue('c4', 'press', 'Breathe out, brace and press the whole body up in one line.'), cue('c5', 'reset', 'Arms straight at the top; go again.')],
  mistakes: [mis('m1', 'Hips lifting first on the way up', 'Brace the trunk and glutes so the chest and hips rise together.'), mis('m2', 'Sagging lower back on the mat', 'Keep the belly braced even while resting.'),
    mis('m3', 'Hands land in a new place', 'Lift the hands only a few centimetres and return them to the same marks.'), mis('m4', 'Elbows flared straight out', 'Elbows about 45 degrees from the trunk.')],
  kinematics: [kin('Hand width', 'A little wider than the shoulders (Kim 2016 compared palm widths)', ['kim2016']), kin('Elbow flexion', 'Full range: the chest reaches the floor (standard for the hand-release push-up test)'),
    kin('Elbow tuck (upper arm from the trunk)', 'About 45 degrees (clinical opinion)'), kin('Body line', 'Straight from the head to the heels (clinical opinion)'), kin('Hand release', 'Hands lift a few cm while the shoulder blades squeeze together (clinical opinion)'), kin('Tempo', 'Controlled, with a full stop on the mat (clinical opinion)')],
  sources: ['kim2016', 'calatayud2015'],
  cautions: ['Lower with control; do not drop onto the chest.'], modify: ['Wrist pain: hold push-up handles or make fists.', 'Shoulder pain: narrower hands, smaller range.'],
  regressions: ['Hands on a bench (incline).', 'From the knees.'], progressions: ['Slower lowering.', 'Weighted vest.', 'Lift the hands out into a T at the bottom.'],
  notes: { pec: 'Chest muscles press the body up from the floor (Calatayud 2015 found push-up and bench press activity comparable at similar loads).', triceps: 'Straightens the elbows from a full dead stop.', rhomboids_midtrap: 'Squeezes the shoulder blades together to lift the hands off the mat (clinical opinion).',
    ant_deltoid: 'Helps press the arms forward from the bottom.', post_deltoid: 'Helps lift the hands off the mat at the bottom (clinical opinion).', serratus: 'Spreads the shoulder blades at the top of the press.', core: 'Keeps the body one piece so the hips and chest rise together.', glute_max: 'Keeps the hips in line.', quads: 'Keep the knees straight.' },
  props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [183, 0.6, 61] }],
  D: 5.6, phases: [ph('setup', 'High plank', 0, 0.8, 'natural', 'c1'), ph('lower', 'Lower to the mat', 0.8, 2.4, 'inhale', 'c2'), ph('release', 'Hands off the mat', 2.4, 3.6, 'natural', 'c3'), ph('press', 'Press up as one piece', 3.6, 4.8, 'exhale', 'c4'), ph('reset', 'Reset at the top', 4.8, 5.6, 'natural', 'c5')],
  activation: (() => { const a = {}; act(a, both('pec', 'triceps'), [[0, 0.3], [0.8, 0.3], [2.4, 0.55], [2.6, 0.2], [3.4, 0.2], [3.6, 0.4], [4.2, 0.9], [4.8, 0.32], [5.6, 0.3]]); act(a, both('rhomboids_midtrap', 'post_deltoid'), [[0, 0.15], [2.4, 0.2], [2.8, 0.7], [3.2, 0.7], [3.6, 0.2], [5.6, 0.15]]); act(a, both('ant_deltoid', 'serratus'), [[0, 0.25], [0.8, 0.25], [2.4, 0.45], [2.6, 0.15], [3.6, 0.35], [4.2, 0.75], [4.8, 0.28], [5.6, 0.25]]); act(a, ['core'], [[0, 0.4], [5.6, 0.4]]); act(a, both('glute_max', 'quads'), [[0, 0.25], [5.6, 0.25]]); return a; })(),
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.8, to: 2.4, label: 'Elbows travel back along the ribs' }, { id: 'wristLift', kind: 'path', joint: 'wrist_r', from: 2.4, to: 3.6, label: 'Hands lift a few cm and come back to the same spot' }],
  checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], measure: { name: 'trunkFlexion', min: 0, max: 180 } },
}));

/* 2. Bent Over Back Extension Scapula Adduction */
E.push(build({
  id: 'bent-over-back-extension-scapula-adduction', name: 'Bent Over Back Extension Scapula Adduction', url: '',
  aliases: ['Bent-over W raise', 'Hinge back extension with shoulder blade squeeze', 'Bent-over scapular retraction'],
  bodyPart: 'Back', secondary: ['Lower back', 'Hamstrings', 'Rear shoulders'], equipment: ['Body weight'], mechanics: 'Compound (hip and trunk extension, shoulder blade retraction)',
  muscles: { target: both('rhomboids_midtrap', 'spinal_extensors'), synergist: both('post_deltoid', 'infraspinatus', 'glute_max', 'hamstrings'), stabilizer: ['core', ...both('upper_traps', 'quads')], lengthened: both('hamstrings') },
  breathing: { pattern: 'Breathe out as you lift the chest and squeeze, breathe in as you lower.', cadence: 'About 1.4 s up, 1 s hold, 1.6 s down' },
  prescription: { sets: '2-3', reps: '10-15', tempo: '1-1-2-0', frequency: '2-4 times a week', progression: 'Longer holds, then light dumbbells or plates in the hands' },
  cues: [cue('c1', 'setup', 'Feet hip width, knees soft, hinge at the hips until the chest faces the floor; back flat, arms hanging.'), cue('c2', 'lift', 'Breathe out, raise the chest by pushing the hips forward and pull the elbows back and out into a W.'),
    cue('c3', 'hold', 'Squeeze the shoulder blades together and down; neck long, back flat.'), cue('c4', 'lower', 'Breathe in, hinge back down and let the arms hang again.'), cue('c5', 'reset', 'Back flat, shoulder blades relaxed; go again.')],
  mistakes: [mis('m1', 'Rounding the lower back at the bottom', 'Hinge only as far as the back stays flat.'), mis('m2', 'Shrugging toward the ears', 'Squeeze the blades back and down.'), mis('m3', 'Cranking the head up', 'Keep the neck in line with the back, eyes on the floor ahead.'), mis('m4', 'Standing all the way up', 'Stop with the trunk still leaning well forward; the work is the back and the squeeze.')],
  kinematics: [kin('Trunk inclination', 'Hinge to about 70 degrees from vertical with a flat back (clinical opinion)'), kin('Shoulder blade retraction', 'Shoulder blades squeeze back about 15-20 degrees (Oyama 2010 measured clavicle retraction in scapular exercises)', ['oyama2010']), kin('Arm position', 'Elbows bent, pulled back and out into a W (clinical opinion)'), kin('Knees', 'Soft, about 15-20 degrees (clinical opinion)'), kin('Tempo', 'Slow, with a hold at the top (clinical opinion)')],
  sources: ['oyama2010', 'ekstrom2003'],
  cautions: ['Low back pain: keep the hinge shallow.'], modify: ['Hands on the thighs between reps if the back tires.'], regressions: ['Standing scapular retraction (upright).', 'Prone Y-T-W on the floor.'], progressions: ['Light dumbbells in the hands.', 'Longer hold at the top.'],
  notes: { rhomboids_midtrap: 'Pull the shoulder blades together in the W; middle trapezius work is high in prone and bent-over retraction drills (Ekstrom 2003).', spinal_extensors: 'Hold the back flat and lift the trunk out of the hinge.', post_deltoid: 'Draws the elbows back and out.', infraspinatus: 'Turns the upper arms out in the W (clinical opinion).',
    glute_max: 'Drives the hips forward to raise the trunk.', hamstrings: 'Lengthen in the hinge and help raise the trunk.', core: 'Braces the trunk in the hinge.', upper_traps: 'Should stay quiet; no shrug.', quads: 'Keep the knees soft and steady.' },
  D: 5.2, phases: [ph('setup', 'Bent over, arms hanging', 0, 0.8, 'natural', 'c1'), ph('lift', 'Lift the chest, pull into a W', 0.8, 2.2, 'exhale', 'c2'), ph('hold', 'Squeeze', 2.2, 3.2, 'natural', 'c3'), ph('lower', 'Hinge back down', 3.2, 4.8, 'inhale', 'c4'), ph('reset', 'Reset', 4.8, 5.2, 'natural', 'c5')],
  activation: (() => { const a = {}; act(a, both('rhomboids_midtrap', 'post_deltoid', 'infraspinatus'), [[0, 0.15], [0.8, 0.15], [2.2, 0.8], [3.2, 0.85], [4.8, 0.2], [5.2, 0.15]]); act(a, both('spinal_extensors'), [[0, 0.45], [0.8, 0.45], [2.2, 0.7], [3.2, 0.7], [4.8, 0.45], [5.2, 0.45]]); act(a, both('glute_max', 'hamstrings'), [[0, 0.35], [1.5, 0.55], [3.2, 0.45], [5.2, 0.35]]); act(a, ['core'], [[0, 0.3], [5.2, 0.3]]); return a; })(),
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.8, to: 2.2, label: 'Elbows draw back and out into a W' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'trunkFlexion', min: 0, max: 180 } },
}));

/* 3. Bodyweight Standing Scapula Row */
E.push(build({
  id: 'bodyweight-standing-scapula-row', name: 'Bodyweight Standing Scapula Row', url: '',
  aliases: ['Standing scapular row', 'Straight-arm scapula row', 'Scap row (standing)', 'Standing scapular retraction with arms forward'],
  bodyPart: 'Back', secondary: ['Rear shoulders'], equipment: ['Body weight'], mechanics: 'Isolation (shoulder blade retraction and protraction)',
  muscles: { target: both('rhomboids_midtrap'), synergist: both('post_deltoid', 'serratus'), stabilizer: ['core', ...both('upper_traps')] },
  breathing: { pattern: 'Breathe out as the shoulder blades squeeze, breathe in as they reach forward.', cadence: 'About 1.2 s back, 1 s hold, 1.2 s forward' },
  prescription: { sets: '2-3', reps: '12-20', tempo: '1-1-1-1', frequency: 'Daily as a warm-up or 3 times a week', progression: 'Band or cable scapula row, then inverted-row scapula pulls' },
  cues: [cue('c1', 'setup', 'Stand tall, feet hip width, arms straight out in front at shoulder height, palms facing each other.'), cue('c2', 'reach', 'Let the shoulder blades glide forward so the hands reach a little further.'),
    cue('c3', 'squeeze', 'Breathe out and pull the shoulder blades back and together, arms straight; the hands come back a few centimetres.'), cue('c4', 'hold', 'Hold the squeeze; shoulders down, neck long.'), cue('c5', 'release', 'Breathe in and let the blades glide forward again.')],
  mistakes: [mis('m1', 'Bending the elbows', 'Arms stay straight; only the shoulder blades move.'), mis('m2', 'Shrugging', 'Shoulders stay down away from the ears.'), mis('m3', 'Arching the low back', 'Ribs down, belly braced; the trunk stays still.')],
  kinematics: [kin('Shoulder blade retraction and protraction', 'Clavicle retraction and protraction of about 15-20 degrees each way in scapular drills (Oyama 2010)', ['oyama2010']), kin('Arms', 'Straight, forward at shoulder height (clinical opinion)'), kin('Trunk', 'Tall and still (clinical opinion)'), kin('Tempo', 'Slow, with a short hold (clinical opinion)')],
  sources: ['oyama2010', 'ludewig2004'], modify: ['Shoulder discomfort: arms a little lower.'], regressions: ['Seated scapula adduction.'], progressions: ['Hold a band between the hands or row against a cable.', 'Scapula pull on a low bar (inverted row position).'],
  notes: { rhomboids_midtrap: 'Pull the shoulder blades back and together.', post_deltoid: 'Helps hold the straight arms as they draw back.', serratus: 'Glides the shoulder blades forward around the ribs in the reach (Ludewig 2004 studied serratus balance in scapular drills).', core: 'Keeps the trunk still.', upper_traps: 'Should stay quiet; no shrug.' },
  D: 6.4, phases: [ph('setup', 'Arms forward', 0, 0.8, 'natural', 'c1'), ph('reach', 'Reach forward', 0.8, 1.8, 'inhale', 'c2'), ph('squeeze', 'Squeeze back', 1.8, 3.0, 'exhale', 'c3'), ph('hold', 'Hold', 3.0, 4.0, 'natural', 'c4'), ph('release', 'Release forward', 4.0, 6.4, 'inhale', 'c5')],
  activation: (() => { const a = {}; act(a, both('rhomboids_midtrap'), [[0, 0.15], [1.8, 0.1], [3.0, 0.7], [4.0, 0.75], [5.2, 0.2], [6.4, 0.15]]); act(a, both('post_deltoid'), [[0, 0.2], [3.0, 0.45], [4.0, 0.45], [6.4, 0.2]]); act(a, both('serratus'), [[0, 0.2], [1.8, 0.55], [3.0, 0.15], [5.6, 0.35], [6.4, 0.2]]); act(a, ['core'], [[0, 0.15], [6.4, 0.15]]); return a; })(),
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1.8, to: 3.0, label: 'Hands come back a few cm, arms straight' }],
  checks: { stillJoints: ['pelvis'], plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'rootTravel', min: 0, max: 0.5 } },
}));

/* 4/5. Wall-sit heel lifts */
const wallSitCommon = (o) => build(Object.assign({
  bodyPart: 'Calves', secondary: ['Quadriceps', 'Glutes'], equipment: ['Body weight', 'Wall'], mechanics: 'Isolation (ankle plantarflexion) in an isometric wall sit',
  muscles: { target: both('calves'), synergist: both('quads'), stabilizer: ['core', ...both('glute_max', 'adductors')] },
  prescription: { sets: '2-3', reps: '12-20 lifts (or 30-45 s)', tempo: '1-1-1-0', frequency: '2-3 times a week', progression: 'Longer sets, then a dumbbell on the thighs' },
  kinematics: [kin('Knee flexion', 'About 90 degrees in the wall sit; intensity rises as the knee angle closes (Goldring 2014)', ['goldring2014']), kin('Ankle plantarflexion', 'Heels lift as high as the balls of the feet allow while the thighs stay put (clinical opinion)'), kin('Heel height', 'A few centimetres; the seated position limits the lift compared with standing (clinical opinion)'), kin('Back on the wall', 'Back flat on the wall throughout; the weight shifts toward the forefoot in the lift (Biscarini 2022 studied weight shifts in wall squats)', ['biscarini2022']), kin('Tempo', 'Controlled lifts, no bouncing (clinical opinion)')],
  sources: ['goldring2014', 'biscarini2022', 'fujisawa2015'],
  cautions: ['Knee pain: sit higher on the wall (less knee bend).', 'High blood pressure: isometric holds raise blood pressure (Goldring 2014); keep breathing.'], modify: ['Sit higher on the wall for less knee load.'], regressions: ['Standing calf raise.', 'Wall sit without the heel lifts.'], progressions: ['Lower sit (thighs level).', 'Dumbbell on the thighs.', 'Longer sets.'],
  props: [WALL(-30)], camera: CAMERA_FRONT,
  checks: { stillJoints: ['pelvis'], plantedContacts: [], measure: { name: 'kneeFlexion', min: 0, max: 180 } },
}, o));
E.push(wallSitCommon({
  id: 'double-heel-lift-sit-against-wall', name: 'Double Heel Lift Sit against Wall', url: '',
  aliases: ['Wall sit calf raise', 'Wall sit heel raise (both feet)', 'Wall squat heel lift', 'Bodyweight calf raise wall sit'],
  breathing: { pattern: 'Breathe steadily: out as the heels lift, in as they lower.', cadence: 'About 1 s up, 0.5 s pause, 1 s down' },
  cues: [cue('c1', 'setup', 'Back flat on the wall, slide down until the thighs are nearly level, feet hip width and under the knees; hands on the thighs.'), cue('c2', 'lift', 'Breathe out and lift both heels, pressing through the balls of the feet.'), cue('c3', 'lower', 'Breathe in and lower the heels to the floor; thighs and back stay put.'), cue('c4', 'repeat', 'Lift again, keeping the sit the whole set.')],
  mistakes: [mis('m1', 'Sliding up the wall as the heels lift', 'Hold the hips at the same height; only the heels move.'), mis('m2', 'Knees drifting in', 'Knees in line with the second toe.'), mis('m3', 'Holding the breath', 'Breathe with each lift.')],
  notes: { calves: `${CALF_NOTE} With the knees bent to 90 degrees the soleus does more of the lifting (clinical opinion).`, quads: 'Hold the wall sit isometrically (Goldring 2014).', core: 'Keeps the back flat on the wall.', glute_max: 'Helps hold the sit.', adductors: 'Keep the knees in line.' },
  D: 6.0, phases: [ph('setup', 'Wall sit', 0, 0.8, 'natural', 'c1'), ph('lift', 'Heels up', 0.8, 1.8, 'exhale', 'c2'), ph('lower', 'Heels down', 1.8, 3.0, 'inhale', 'c3'), ph('repeat', 'Lift again', 3.0, 6.0, 'natural', 'c4')],
  activation: (() => { const a = {}; act(a, both('calves'), [[0, 0.2], [0.8, 0.2], [1.6, 0.85], [2.0, 0.85], [2.8, 0.25], [3.6, 0.2], [4.4, 0.85], [4.8, 0.85], [5.6, 0.25], [6.0, 0.2]]); act(a, both('quads'), [[0, 0.6], [6.0, 0.6]]); act(a, both('glute_max', 'adductors'), [[0, 0.3], [6.0, 0.3]]); act(a, ['core'], [[0, 0.25], [6.0, 0.25]]); return a; })(),
  guides: [{ id: 'heelPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 1.8, label: 'Heels rise about the balls of the feet' }],
}));
E.push(wallSitCommon({
  id: 'alternate-heel-tap-sit-against-wall', name: 'Alternate Heel Tap Sit against Wall', url: '',
  aliases: ['Wall sit alternating heel raise', 'Wall sit single heel lifts', 'Alternating heel taps in a wall sit'], laterality: 'Alternating (both sides in the loop)',
  breathing: { pattern: 'Breathe steadily; out on each lift.', cadence: 'About 0.8 s per lift, one side then the other' },
  cues: [cue('c1', 'setup', 'Back flat on the wall, slide down until the thighs are nearly level, feet hip width under the knees; hands on the thighs.'), cue('c2', 'right', 'Lift the right heel high, then tap it back down.'), cue('c3', 'left', 'Lift the left heel high, then tap it back down.'), cue('c4', 'repeat', 'Keep alternating; hips and back stay still on the wall.')],
  mistakes: [mis('m1', 'Hips rocking side to side', 'Keep the pelvis level and pressed to the wall.'), mis('m2', 'Small lazy lifts', 'Lift each heel as high as the ball of the foot allows.'), mis('m3', 'Sliding up the wall', 'Hold the sit height for the whole set.')],
  notes: { calves: `${CALF_NOTE} Each heel works in turn while the other foot stays flat.`, quads: 'Hold the wall sit isometrically (Goldring 2014).', core: 'Keeps the back flat and the pelvis level.', glute_max: 'Helps hold the sit.', adductors: 'Keep the knees in line.' },
  D: 4.8, phases: [ph('setup', 'Wall sit', 0, 0.6, 'natural', 'c1'), ph('right', 'Right heel up and down', 0.6, 1.8, 'exhale', 'c2'), ph('left', 'Left heel up and down', 1.8, 3.0, 'exhale', 'c3'), ph('repeat', 'Right, then left again', 3.0, 4.8, 'natural', 'c4')],
  activation: (() => { const a = {}; a.calves_r = [[0, 0.2], [0.6, 0.2], [1.1, 0.85], [1.6, 0.3], [2.6, 0.2], [3.2, 0.85], [3.7, 0.3], [4.8, 0.2]]; a.calves_l = [[0, 0.2], [1.8, 0.2], [2.3, 0.85], [2.8, 0.3], [3.8, 0.2], [4.3, 0.85], [4.8, 0.3]]; act(a, both('quads'), [[0, 0.6], [4.8, 0.6]]); act(a, both('glute_max', 'adductors'), [[0, 0.3], [4.8, 0.3]]); act(a, ['core'], [[0, 0.3], [4.8, 0.3]]); return a; })(),
  guides: [{ id: 'heelPath', kind: 'path', joint: 'ankle_r', from: 0.6, to: 1.2, label: 'Right heel rises about the ball of the foot' }],
}));

/* 6/7. Calf raises with arm drills */
const armCalf = (o) => build(Object.assign({
  bodyPart: 'Calves', equipment: ['Body weight'], mechanics: 'Isolation (ankle plantarflexion) with an arm drill', plane: 'Multiplanar',
  prescription: { sets: '2-3', reps: '12-20', tempo: '1-1-2-0', frequency: '3-5 times a week', progression: 'Single-leg version, then light dumbbells for the arm drill' },
  kinematics: [kin('Ankle plantarflexion', 'Rise as high as possible; heel-raise activity rises with height (Fujisawa 2015)', ['fujisawa2015']), kin('Heel height', 'About 9-11 cm in a small study of standing heel raises (Zellers 2019)', ['zellers2019']), kin('Knee', 'Straight but not locked (clinical opinion)'), kin('Arms', ''), kin('Tempo', 'Fujisawa 2015 used 1 s up and 1 s down; a slower lowering is common in training', ['fujisawa2015'])],
  sources: ['fujisawa2015', 'zellers2019'],
  modify: ['Poor balance: stand near a wall and touch it between reps.', 'Shoulder discomfort: smaller arm movement or arms lower.'], regressions: ['Standing calf raise with the hands on a wall.'], progressions: ['Single-leg calf raise.', 'Light dumbbells in the hands.'],
  checks: { plantedContacts: [], measure: { name: 'rootTravel', min: 0, max: 99 } },
}, o));
E.push(armCalf({
  id: 'calf-raise-internal-external-arms-rotation', name: 'Calf Raise Internal External Arms Rotation', url: '',
  aliases: ['Calf raise with arm rotations', 'Goalpost calf raise', 'Heel raise with shoulder external rotation'], secondary: ['Shoulders', 'Upper back'],
  muscles: { target: both('calves'), synergist: both('infraspinatus', 'post_deltoid', 'lat_deltoid'), stabilizer: ['core', ...both('rhomboids_midtrap', 'quads', 'glute_med')] },
  breathing: { pattern: 'Breathe out as you rise and turn the arms up, in as you lower and turn them down.', cadence: 'About 1 s up, 0.8 s pause, 1.8 s down' },
  cues: [cue('c1', 'setup', 'Stand tall, feet hip width; upper arms out to the sides at shoulder height, elbows bent 90 degrees, hands forward.'), cue('c2', 'rise', 'Breathe out, rise onto the balls of the feet and turn the forearms up to point at the ceiling.'),
    cue('c3', 'hold', 'Pause high; elbows stay level with the shoulders, shoulder blades back.'), cue('c4', 'lower', 'Breathe in, lower the heels slowly and turn the forearms forward and down.'), cue('c5', 'reset', 'Heels down, forearms below level; go again.')],
  mistakes: [mis('m1', 'Elbows dropping', 'Keep the upper arms level with the shoulders the whole time.'), mis('m2', 'Arching the back as the arms turn up', 'Ribs down, belly braced.'), mis('m3', 'Half reps at the ankles', 'Rise as high as you can each time.')],
  notes: { calves: CALF_NOTE, infraspinatus: 'Turns the upper arms out (external rotation) as the forearms point up (clinical opinion).', post_deltoid: 'Holds the arms back in line with the shoulders.', lat_deltoid: 'Holds the upper arms up at shoulder height.', core: 'Keeps the body tall.', rhomboids_midtrap: 'Holds the shoulder blades back.', quads: 'Keep the knees straight but soft.', glute_med: 'Keeps the pelvis steady.' },
  D: 5.0, phases: [ph('setup', 'Heels down, forearms forward', 0, 0.8, 'natural', 'c1'), ph('rise', 'Rise, forearms up', 0.8, 1.8, 'exhale', 'c2'), ph('hold', 'Pause high', 1.8, 2.6, 'natural', 'c3'), ph('lower', 'Lower, forearms down', 2.6, 4.4, 'inhale', 'c4'), ph('reset', 'Reset', 4.4, 5.0, 'natural', 'c5')],
  activation: (() => { const a = {}; act(a, both('calves'), [[0, 0.15], [0.8, 0.17], [1.8, 0.9], [2.6, 0.95], [3.5, 0.55], [4.4, 0.18], [5.0, 0.15]]); act(a, both('infraspinatus', 'post_deltoid'), [[0, 0.25], [0.8, 0.25], [1.8, 0.7], [2.6, 0.7], [4.4, 0.25], [5.0, 0.25]]); act(a, both('lat_deltoid'), [[0, 0.4], [5.0, 0.4]]); act(a, both('rhomboids_midtrap'), [[0, 0.3], [5.0, 0.3]]); act(a, ['core'], [[0, 0.15], [5.0, 0.15]]); act(a, both('quads', 'glute_med'), [[0, 0.2], [5.0, 0.2]]); return a; })(),
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 1.8, label: 'Forearm turns up about the elbow' }, { id: 'heelPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 1.8, label: 'Heel rises about the ball of the foot' }],
}));
E.push(armCalf({
  id: 'standing-calf-raise-with-arms-circle', name: 'Standing Calf Raise with Arms Circle', url: '',
  aliases: ['Calf raise with arm circles', 'Heel raise arm circles', 'T-arm calf raise circles'], secondary: ['Shoulders'],
  muscles: { target: both('calves'), synergist: both('lat_deltoid', 'ant_deltoid', 'post_deltoid'), stabilizer: ['core', ...both('upper_traps', 'quads', 'glute_med')] },
  breathing: { pattern: 'Breathe out as you rise, in as you lower; keep breathing with the circles.', cadence: 'About 1 s up, 0.8 s pause, 1.8 s down; about one arm circle per second' },
  cues: [cue('c1', 'setup', 'Stand tall, feet hip width; arms straight out to the sides at shoulder height, palms down.'), cue('c2', 'rise', 'Keep the arms drawing small forward circles and rise onto the balls of the feet.'), cue('c3', 'hold', 'Pause high; circles stay small and even.'), cue('c4', 'lower', 'Lower the heels slowly; the arms keep circling.'), cue('c5', 'reset', 'Heels down; go again.')],
  mistakes: [mis('m1', 'Arms sinking below shoulder height', 'Keep the hands level with the shoulders.'), mis('m2', 'Shrugging', 'Shoulders down, neck long.'), mis('m3', 'Rushing the heels down', 'Lower over about 2 s.')],
  notes: { calves: CALF_NOTE, lat_deltoid: 'Holds the straight arms out at shoulder height.', ant_deltoid: 'Drives the front of each circle.', post_deltoid: 'Drives the back of each circle.', core: 'Keeps the body tall.', upper_traps: 'Supports the arms; avoid shrugging.', quads: 'Keep the knees straight but soft.', glute_med: 'Keeps the pelvis steady.' },
  D: 5.0, phases: [ph('setup', 'Heels down, arms circling', 0, 0.8, 'natural', 'c1'), ph('rise', 'Rise', 0.8, 1.8, 'exhale', 'c2'), ph('hold', 'Pause high', 1.8, 2.6, 'natural', 'c3'), ph('lower', 'Lower slowly', 2.6, 4.4, 'inhale', 'c4'), ph('reset', 'Reset', 4.4, 5.0, 'natural', 'c5')],
  activation: (() => { const a = {}; act(a, both('calves'), [[0, 0.15], [0.8, 0.17], [1.8, 0.9], [2.6, 0.95], [3.5, 0.55], [4.4, 0.18], [5.0, 0.15]]); act(a, both('lat_deltoid'), [[0, 0.5], [5.0, 0.5]]); act(a, both('ant_deltoid', 'post_deltoid', 'upper_traps'), [[0, 0.3], [5.0, 0.3]]); act(a, ['core'], [[0, 0.15], [5.0, 0.15]]); act(a, both('quads', 'glute_med'), [[0, 0.2], [5.0, 0.2]]); return a; })(),
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0, to: 1.0, label: 'Small forward arm circle' }, { id: 'heelPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 1.8, label: 'Heel rises about the ball of the foot' }],
}));

/* 8. Standing Single Leg Concentration Calf Raise */
E.push(build({
  id: 'standing-single-leg-concentration-calf-raise', name: 'Standing Single Leg Concentration Calf Raise', url: '',
  aliases: ['Slow single-leg calf raise', 'Single-leg calf raise with a squeeze', 'Concentration heel raise'], laterality: 'Unilateral', side: 'right',
  bodyPart: 'Calves', secondary: ['Core'], equipment: ['Body weight', 'Wall (one hand for balance)'], mechanics: 'Isolation (ankle plantarflexion)', difficulty: 'Intermediate',
  muscles: { target: ['calves_r'], synergist: [], stabilizer: ['glute_med_r', 'quads_r', 'core'] },
  breathing: { pattern: 'Breathe out as you rise and squeeze, in as you lower.', cadence: 'About 1.2 s up, 2 s squeeze, 2.4 s down' },
  prescription: { sets: '2-4 per leg', reps: '8-15', tempo: '1-2-3-0', frequency: '2-4 times a week', progression: 'Off a step edge for more range, then a dumbbell in the free hand' },
  cues: [cue('c1', 'setup', 'Stand on the right foot, left foot hooked lightly behind the right ankle; left fingertips on the wall, right hand on the hip.'), cue('c2', 'rise', 'Breathe out and rise slowly onto the ball of the foot as high as you can.'), cue('c3', 'squeeze', 'Hold the top and squeeze the calf hard for two seconds.'), cue('c4', 'lower', 'Breathe in and lower over about three seconds.'), cue('c5', 'reset', 'Heel touches lightly; go again.')],
  mistakes: [mis('m1', 'Bouncing out of the bottom', 'Start each rep from a still heel.'), mis('m2', 'Ankle rolling out', 'Keep the pressure over the big and second toes.'), mis('m3', 'Leaning on the wall', 'Fingertips only, for balance.'), mis('m4', 'Bending the standing knee', 'Straight but soft.')],
  kinematics: [kin('Ankle plantarflexion', 'Rise as high as possible; heel-rise height and reps are standard measures of calf capacity (Hebert-Losier 2017)', ['heberlosier2017']), kin('Heel height', 'Several centimetres in single-leg heel-rise testing (Hebert-Losier 2017)', ['heberlosier2017']), kin('Knee', 'Straight but soft; knee angle changes how much the gastrocnemius works (Hebert-Losier 2012)', ['heberlosier2012']), kin('Support', 'One hand on the wall (clinical opinion)'), kin('Tempo', 'Slow, with a two-second squeeze at the top (clinical opinion)')],
  sources: ['heberlosier2017', 'heberlosier2012', 'kinoshita2023'],
  cautions: ['Achilles pain: smaller range, as advised by a clinician.'], modify: ['Poor balance: both hands on the wall.'], regressions: ['Two-leg calf raise.', 'One leg floor calf raise at normal tempo.'], progressions: ['From a step edge.', 'Dumbbell in the free hand.'],
  notes: { calves_r: `${CALF_NOTE} The slow tempo and top squeeze keep the muscle working longer each rep; standing raises grew the gastrocnemius more than seated ones (Kinoshita 2023).`, glute_med_r: 'Holds the pelvis level over the standing leg.', quads_r: 'Keeps the standing knee straight but soft.', core: 'Keeps the body tall over the foot.' },
  props: [WALL(60)],
  D: 7.0, phases: [ph('setup', 'Heel down', 0, 0.8, 'natural', 'c1'), ph('rise', 'Rise slowly', 0.8, 2.0, 'exhale', 'c2'), ph('squeeze', 'Squeeze at the top', 2.0, 4.0, 'natural', 'c3'), ph('lower', 'Lower over 3 s', 4.0, 6.4, 'inhale', 'c4'), ph('reset', 'Reset', 6.4, 7.0, 'natural', 'c5')],
  activation: { calves_r: [[0, 0.15], [0.8, 0.17], [2.0, 0.92], [4.0, 1.0], [5.2, 0.6], [6.4, 0.18], [7.0, 0.15]], glute_med_r: [[0, 0.35], [7.0, 0.35]], quads_r: [[0, 0.2], [7.0, 0.2]], core: [[0, 0.2], [7.0, 0.2]] },
  guides: [{ id: 'heelPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Heel rises about the ball of the foot' }],
  checks: { stillJoints: ['wrist_l'], plantedContacts: ['arm_l'], measure: { name: 'rootTravel', min: 0, max: 99 } },
}));

/* 9/10. Wall-supported tibialis raises */
const tib = (o) => build(Object.assign({
  bodyPart: 'Calves', secondary: ['Shins'], equipment: ['Body weight', 'Wall'], mechanics: 'Isolation (ankle dorsiflexion)',
  muscles: { target: [], synergist: [], stabilizer: ['core', ...both('quads')], lengthened: both('calves') },
  breathing: { pattern: 'Breathe steadily; out as the toes come up.', cadence: 'About 1 s up, 0.5 s hold, 1.2 s down' },
  prescription: { sets: '2-3', reps: '15-25', tempo: '1-1-1-0', frequency: '3-5 times a week', progression: 'Feet further from the wall, then a single leg, then a tib bar or plate' },
  kinematics: [kin('Ankle dorsiflexion', 'Toes and the ball of the foot lift clear while the heels stay down (clinical opinion; the tibialis anterior is the main dorsiflexor)'), kin('Toe lift', 'As high as possible without the heels lifting (clinical opinion)'), kin('Body', ''), kin('Tempo', 'Controlled, with a short hold at the top (clinical opinion)')],
  sources: ['docherty2005'],
  cautions: ['Shin pain that is sharp or worsens: stop and seek advice.'], modify: ['Feet closer to the wall for an easier set.'], regressions: ['Seated toe raises.', 'Heel walk for short distances.'], progressions: ['Feet further from the wall.', 'Single-leg version.', 'Tib bar or a plate on the feet.'],
  checks: { stillJoints: ['pelvis'], plantedContacts: [], measure: { name: 'rootTravel', min: 0, max: 0.5 } },
}, o));
E.push(tib({
  id: 'standing-tibialis-raise-wall-supported', name: 'Standing Tibialis Raise Wall Supported', url: '',
  aliases: ['Wall tib raise', 'Tibialis raise (back on the wall)', 'Wall toe raise', 'Bodyweight tibialis raise wall supported'],
  cues: [cue('c1', 'setup', 'Lean the back and hips on a wall, feet hip width and about a foot length out from it, legs straight.'), cue('c2', 'lift', 'Pull the toes and the balls of the feet up toward the shins as high as you can; heels stay down.'), cue('c3', 'hold', 'Hold the top for a moment.'), cue('c4', 'lower', 'Lower the toes slowly, just touching the floor before the next rep.')],
  mistakes: [mis('m1', 'Heels lifting or the body sliding', 'Keep the heels planted and the back on the wall.'), mis('m2', 'Slapping the toes down', 'Lower slowly.'), mis('m3', 'Bending the knees', 'Legs straight; the work is at the ankles.')],
  notes: { calves: TIB_NOTE, core: 'Keeps the body in one line leaning on the wall.', quads: 'Keep the knees straight.' },
  props: [WALL(-30)], camera: CAMERA_FRONT,
  D: 4.0, phases: [ph('setup', 'Lean on the wall', 0, 0.6, 'natural', 'c1'), ph('lift', 'Toes up', 0.6, 1.6, 'exhale', 'c2'), ph('hold', 'Hold', 1.6, 2.2, 'natural', 'c3'), ph('lower', 'Toes down', 2.2, 4.0, 'inhale', 'c4')],
  activation: (() => { const a = {}; act(a, both('quads'), [[0, 0.2], [4.0, 0.2]]); act(a, ['core'], [[0, 0.2], [4.0, 0.2]]); return a; })(),
  guides: [{ id: 'toePath', kind: 'path', joint: 'toe_r', from: 0.6, to: 1.6, label: 'Toes lift about the heel' }],
}));
E.push(tib({
  id: 'standing-floor-tibialis-raise-wall-supported', name: 'Standing Floor Tibialis Raise Wall Supported', url: '',
  aliases: ['Standing toe raise facing a wall', 'Floor tib raise with hand support', 'Standing dorsiflexion raise'],
  cues: [cue('c1', 'setup', 'Stand tall facing a wall, feet hip width, fingertips resting on the wall at chest height.'), cue('c2', 'lift', 'Shift a touch onto the heels and pull the toes and balls of the feet up as high as you can.'), cue('c3', 'hold', 'Hold the top for a moment; hips stay over the heels.'), cue('c4', 'lower', 'Lower the toes slowly to the floor.')],
  mistakes: [mis('m1', 'Hips swinging far back', 'A small shift onto the heels is enough; use the wall for balance.'), mis('m2', 'Slapping the toes down', 'Lower slowly.'), mis('m3', 'Bending at the hips', 'Stand tall.')],
  notes: { calves: TIB_NOTE, core: 'Keeps the body tall while the weight sits on the heels.', quads: 'Keep the knees straight but soft.' },
  props: [WALL(60)],
  D: 4.0, phases: [ph('setup', 'Stand tall', 0, 0.6, 'natural', 'c1'), ph('lift', 'Toes up', 0.6, 1.6, 'exhale', 'c2'), ph('hold', 'Hold', 1.6, 2.2, 'natural', 'c3'), ph('lower', 'Toes down', 2.2, 4.0, 'inhale', 'c4')],
  activation: (() => { const a = {}; act(a, both('quads'), [[0, 0.2], [4.0, 0.2]]); act(a, ['core'], [[0, 0.25], [4.0, 0.25]]); return a; })(),
  guides: [{ id: 'toePath', kind: 'path', joint: 'toe_r', from: 0.6, to: 1.6, label: 'Toes lift about the heel' }],
  checks: { stillJoints: ['wrist_r', 'wrist_l'], plantedContacts: ['arm_r', 'arm_l'], measure: { name: 'rootTravel', min: 0, max: 99 } },
}));

module.exports = { E };
if (require.main === module) {
  const only = new Set(process.argv.slice(2));
  for (const m of E) { if (only.size && !only.has(m.exercise.id)) continue; const s = JSON.stringify(require('../clean-meta')(m), null, 1); if (/\u00a7/.test(s)) throw new Error('section symbol'); fs.writeFileSync(path.join(META, `${m.exercise.id}.json`), s + '\n'); console.log('meta', m.exercise.id); }
}
