// Dumbbell Overhead Split Squat: long split stance, right foot forward and
// flat, left heel up on the ball of the foot, both dumbbells locked out overhead (palms in, arms vertical in the world).
// The pelvis drops straight down until the front knee is about 90 degrees and the back knee is just above the floor,
// then rises; the arms stay locked overhead. Both feet planted. Authored right leg forward (the player mirrors).
// Built on author-split-squat.js with the locked overhead arm of author-dumbbell-overhead-lunge.js on both sides.
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-legs');
const K = require('./families/b4-squats2');
const H = require('./families/b7-15');

const m = H.meta({
  id: 'dumbbell-overhead-split-squat', name: 'Dumbbell Overhead Split Squat', url: '',
  aliases: ['Overhead dumbbell split squat', 'Split squat with dumbbells overhead', 'Overhead static lunge'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Shoulders', 'Core'], equipment: ['Dumbbell (two)'], difficulty: 'Advanced',
  mechanics: 'Compound (hip, knee and ankle) with an isometric overhead hold', plane: 'Sagittal', laterality: 'Unilateral stance (switch legs)', side: 'right',
  muscles: { target: ['quads_r', 'glute_max_r'], synergist: ['hamstrings_r', 'adductors_r', 'quads_l', 'calves_r'], stabilizer: ['lat_deltoid*', 'ant_deltoid*', 'triceps*', 'upper_traps*', 'serratus*', 'core', 'spinal_extensors*', 'glute_med_r'], lengthened: ['hip_flexors_l'] },
  notes: { quads_r: 'Front-leg knee extensor (Song 2023 for split squat step length).', glute_max_r: 'Front-leg hip extensor (clinical opinion).', lat_deltoid: 'Holds the dumbbells overhead (clinical opinion).',
    serratus: 'Upwardly rotates the shoulder blades to hold the arms overhead (clinical opinion).', core: 'Keeps the ribs down against the overhead load (clinical opinion).' },
  breathing: ['Breathe in and brace before you lower, breathe out as you rise; keep the brace so the ribs stay down.', 'About 1.8 s down, 1.1 s up'],
  rx: ['3', '6-10 each leg', '2-0-1-0', '2 times a week', 'Heavier dumbbells, or a pause at the bottom. Overhead strength limits the load; pick one you can lock out comfortably.'],
  phases: [['setup', 'Split stance, dumbbells overhead', 0, 0.8, 'natural', 0.25, 'Long split stance, back heel up, press both dumbbells overhead, arms locked, palms in.'],
    ['lower', 'Lower', 0.8, 2.6, 'inhale', 0.7, 'Brace and drop the hips straight down; the arms stay vertical.'],
    ['bottom', 'Bottom', 2.6, 2.9, 'hold', 0.75, 'Front knee about 90 degrees, back knee just off the floor, biceps by the ears.'],
    ['rise', 'Rise', 2.9, 4.0, 'exhale', 1, 'Drive through the front foot and rise; keep the dumbbells stacked over the shoulders.'],
    ['reset', 'Reset', 4.0, 5.0, 'natural', 0.25, 'Reset the brace, arms locked.']],
  mistakes: [['Arms drifting forward', 'Keep the dumbbells stacked over the shoulders and hips, biceps by the ears.'], ['Arching the low back', 'Brace and keep the ribs down; use lighter dumbbells.'],
    ['Elbows bending', 'Lock the elbows out and push the dumbbells up.'], ['Front heel lifting', 'Lengthen the stance and keep the weight through the front heel.']],
  kin: [['Step length', 'About one leg length between the feet (Song 2023)', ['song2023']], ['Front knee', 'About 90 degrees at the bottom (clinical opinion)', []], ['Back knee', 'Just above the floor (common coaching)', []],
    ['Overhead arms', 'Arms vertical over the shoulders, elbows locked (common coaching)', []], ['Trunk inclination', 'Upright: the overhead load keeps the trunk tall (clinical opinion)', []], ['Tempo', 'About 2 s down and 1 s up (clinical opinion)', []]],
  sources: ['song2023', 'saeterbakken2013'],
  safety: { cautions: ['Shoulder pain or limited overhead mobility: skip the overhead hold.'], modify: ['Hold one dumbbell overhead or both at the shoulders.'], regressions: ['Split squat with the dumbbells at the sides.', 'Overhead split squat with a light plate.'], progressions: ['Heavier dumbbells.', 'Overhead walking lunge.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' }, threeQuarter: { yaw: 40, pitch: 14, label: '3/4' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 100], label: 'Front knee about 90' }],
  planted: ['leg_r', 'ball_l'], still: ['ankle_r', 'ankle_l', 'toe_r'], measure: 'kneeFlexion',
});

const F = makeFamily({ toe: 6, half: 9 });
const FRONT = 38, BACK = -42;
const base = (pitch) => ({ root: [5, 80, 0], pitch, spine: { l5: -2, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: FRONT }, l: { c: 'ball', x: BACK } } });
const top = F.solveRoot(base(-6), { knee: 22, side: 'r', paths: ['root.0', 'root.1'], extra: [(W) => [(F.kneeOf(W, 'l') - 33) * 0.5]] });
const bot = F.solveRoot(base(-6), { knee: 92, side: 'r', paths: ['root.0', 'root.1'], extra: [(W) => [(W.knee_l.p[1] - 14) * 0.5]] });
const LOCK = { 'ch.shoulder_r.plane': 6.7, 'ch.shoulder_r.elev': 158, 'ch.shoulder_r.axial': -96, 'ch.elbow_r.flex': 13, 'ch.wrist_r.pron': 17, 'ch.wrist_r.flex': -8, 'ch.wrist_r.dev': -1 };
let armErr = 0;
const arms = (p) => { const q = K.pressArm(p, { wrist: [0, r1(L.reach(5) - 0.3), 1.5], elbowHint: [0.2, 0, 1], sc: { protract: 4, elevate: 18 } }, LOCK); armErr = Math.max(armErr, q.__err.wrist); return K.mirrorArms(q); };
const at = (f) => { const s = clone(top); s.root = top.root.map((v, i) => r1(v + (bot.root[i] - v) * f)); s.pitch = r1(top.pitch + (bot.pitch - top.pitch) * f); s.arms = arms; return F.pose(s); };
const poses = { top: at(0), d25: at(0.25), d50: at(0.5), d75: at(0.75), bottom: at(1), r50: at(0.5), settle: at(0.99) };
const keyframes = [{ t: 0, pose: 'top' }, { t: 0.8, pose: 'top' }, { t: 1.25, pose: 'd25' }, { t: 1.7, pose: 'd50' }, { t: 2.15, pose: 'd75' }, { t: 2.6, pose: 'bottom' },
  { t: 2.75, pose: 'settle' }, { t: 2.9, pose: 'bottom' }, { t: 3.45, pose: 'r50' }, { t: 4.0, pose: 'top' }, { t: 5.0, pose: 'top' }];
const ex = H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [B.heldProp('r'), B.heldProp('l')] });
const rep = K.scan(ex, { holds: [{ side: 'r' }, { side: 'l' }], planted: ['leg_r', 'ball_l'] });
const Wt = F.fk(poses.top), Wb = F.fk(poses.bottom), armV = (W) => V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), [0, 1, 0]);
H.kin(ex, {
  'Step length': [`${FRONT - BACK} cm between ankle centres, feet 18 cm apart sideways`, 'Unchanged'],
  'Front knee': [`≈${Math.round(F.kneeOf(Wt, 'r'))}°`, `≈${Math.round(F.kneeOf(Wb, 'r'))}°`],
  'Back knee': [`≈${Math.round(F.kneeOf(Wt, 'l'))}°`, `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`],
  'Overhead arms': [`Wrists ${r1(armV(Wt))}° from vertical over the shoulders, elbows ≈${Math.round(poses.top.ch.elbow_r.flex)}°`, `≈${r1(armV(Wb))}° from vertical at the bottom`],
  'Trunk inclination': [`≈${Math.round(F.trunkLean(Wt))}°`, `≈${Math.round(F.trunkLean(Wb))}°`],
  Tempo: ['Hold 0.8 s', '1.8 s down, 0.3 s pause, 1.1 s up, 1.0 s reset'],
});
H.finish(ex, m, { pad: 6, extra: { clear: rep.clear, dbFloor: rep.dbFloor, jump: rep.jump, armErr: r1(armErr) }, fails: rep.clear.d < -0.5 || armErr > 2 ? ['dumbbell clearance or arm solve'] : [] });
