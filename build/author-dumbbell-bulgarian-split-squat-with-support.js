// Dumbbell Bulgarian Split Squat with Support: the Bulgarian split squat of
// author-dumbbell-bulgarian-split-squat.js (laces of the left foot on a 45 cm bench behind, right foot about a leg length
// ahead, pelvis dropping until the front thigh is about parallel) with one dumbbell in the left hand and the right hand
// resting on top of a tall box beside the front foot for balance (planted hand contact). The leg and trunk motion is the
// authored module's (src/exercises/dumbbell-bulgarian-split-squat.json); only the arms change. Authored right leg in front.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const B = require('./families/b3-legs');
const K = require('./families/b4-squats2');
const H = require('./families/b7-15');
const base = require('../src/exercises/dumbbell-bulgarian-split-squat.json');

const m = H.meta({
  id: 'dumbbell-bulgarian-split-squat-with-support', name: 'Dumbbell Bulgarian Split Squat with Support', url: '',
  aliases: ['Supported Bulgarian split squat', 'Single-dumbbell rear-foot-elevated split squat with hand support', 'Assisted-balance Bulgarian split squat'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Hamstrings'], equipment: ['Dumbbell (one)', 'Flat bench', 'Box or sturdy support'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip, knee and ankle)', plane: 'Sagittal', laterality: 'Unilateral (switch legs)', side: 'right',
  muscles: { target: ['quads_r', 'glute_max_r'], synergist: ['hamstrings_r', 'adductors_r', 'calves_r'], stabilizer: ['glute_med_r', 'core', 'obliques*', 'forearm_flexors_l', 'upper_traps_l', 'spinal_extensors*'], lengthened: ['hip_flexors_l', 'quads_l'] },
  notes: { quads_r: 'Front-leg knee extensor; the main mover of the split squat (clinical opinion; Song 2023).', glute_max_r: 'Front-leg hip extensor, more with a forward trunk lean (clinical opinion).',
    glute_med_r: 'Steadies the pelvis; the hand support reduces the balance demand so more load can go to the front leg (clinical opinion).', hip_flexors_l: 'Stretched on the rear leg (clinical opinion).' },
  breathing: ['Breathe in as you lower, out as you rise.', 'About 1.8 s down, 1.1 s up'],
  rx: ['3', '8-12 each leg', '2-0-1-0', '2 times a week', 'Heavier dumbbell; the hand support lets you load the front leg without balance limiting the set.'],
  phases: [['setup', 'Rear foot on the bench, hand on the support', 0, 0.8, 'natural', 0.2, 'Laces of the back foot on the bench, front foot a leg length ahead, dumbbell in the left hand, right hand on the box.'],
    ['lower', 'Lower', 0.8, 2.6, 'inhale', 0.7, 'Drop the back knee straight down; lightly touch the support only for balance.'],
    ['bottom', 'Bottom', 2.6, 2.9, 'hold', 0.75, 'Front thigh about parallel, front heel down.'],
    ['rise', 'Rise', 2.9, 4.0, 'exhale', 1, 'Drive through the front heel and stand up.'],
    ['reset', 'Reset', 4.0, 5.0, 'natural', 0.2, 'Stay tall and reset.']],
  mistakes: [['Pushing hard with the supporting hand', 'Use the support for balance only; the front leg does the work.'], ['Front heel lifting', 'Move the front foot further forward.'],
    ['Back knee crashing down', 'Lower under control to just above the floor.'], ['Twisting toward the dumbbell side', 'Keep the hips and shoulders square.']],
  kin: [['Stance length', 'About one leg length between the feet (Song 2023 on step length)', ['song2023']], ['Front knee flexion', 'About 90-100 degrees, thigh about parallel (clinical opinion)', []],
    ['Supporting hand', 'Light touch on a stable support at about hip height (clinical opinion)', []], ['Trunk inclination', 'Slight forward lean (clinical opinion)', []], ['Tempo', 'About 2 s down, 1 s up (clinical opinion)', []]],
  sources: ['song2023', 'hiplunge2009'],
  safety: { cautions: ['Use a support that cannot tip or slide.'], modify: ['Knee pain: smaller range or a lower bench.'], regressions: ['Split squat with support.', 'Bodyweight Bulgarian split squat with support.'], progressions: ['Heavier dumbbell.', 'Dumbbell Bulgarian split squat without support.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 100], label: 'Front knee about 95' }],
  planted: ['leg_r', 'bench_l', 'arm_r'], still: ['ankle_r', 'toe_r'], measure: 'kneeFlexion',
});

const handC = L.handContact('r');
const contacts = [...clone(base.contacts), handC];
const handRot = handC.handRot, palm = Q.rot(handRot, [1, 0, 0]), thumb = Q.rot(handRot, [0, 0, 1]);
// support: the right hand rests on a box top beside and a little ahead of the right shoulder at the top of the rep
const W0 = L.fk(base.poses.top, base.contacts), S0 = W0.shoulder_r.p;
const target = [r1(S0[0] + 19), r1(S0[1] - 33), r1(S0[2] + 26)];
const WRIST_UP = 2.6; // wrist height above the surface for a flat palm (as in the plank pose)
const support = { id: 'support', kind: 'box', center: [target[0] + 4, 0, target[2] + 3], size: [30, r1(target[1] - WRIST_UP), 30] };
const poses = {};
let g = { plane: 60, elev: 40, axial: 0, flex: 20, pron: 90 }, err = 0;
for (const [k, p0] of Object.entries(base.poses)) {
  let p = clone(p0);
  const q = H.armTo(p, { wrist: target, palm, thumb, wPalm: 3, wThumb: 3 }, g);
  err = Math.max(err, q.__err.wrist); g = H.guessOf(q);
  p = H.copyArm(p, q, 'r'); p.ch.sc_r = { protract: 4, elevate: 2 };
  p.ik = Object.assign(clone(p0.ik), { arm_r: { target: target.slice(), weight: 1 } });
  poses[k] = p;
}
const props = [clone(base.props.find((x) => x.kind === 'bench')), support, B.heldProp('l')];
const ex = H.assemble(m, { contacts, poses, keyframes: clone(base.keyframes), props });
const rep = K.scan(ex, { holds: [{ side: 'l' }], planted: ['leg_r', 'bench_l', 'arm_r'], box: { center: support.center, size: support.size } });
// legs vs the support box
let legBox = 1e9;
{ const tl = L.R.buildTimeline(ex); const c = support.center, s = support.size;
  for (let i = 0; i <= 300; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 300) * 5), contacts); for (const j of ['knee_r', 'hip_r', 'ankle_r', 'elbow_r']) { const p = W[j].p; const dx = Math.abs(p[0] - c[0]) - s[0] / 2, dz = Math.abs(p[2] - c[2]) - s[2] / 2, dy = p[1] - s[1]; legBox = Math.min(legBox, Math.max(dx, dz, dy)); } } }
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts);
const kneeOf = (W, s) => 180 - V.angle(V.sub(W[`hip_${s}`].p, W[`knee_${s}`].p), V.sub(W[`ankle_${s}`].p, W[`knee_${s}`].p));
H.kin(ex, {
  'Stance length': ['84 cm between ankle centres, laces of the rear foot on a 45 cm bench', 'Unchanged'],
  'Front knee flexion': [`≈${Math.round(kneeOf(Wt, 'r'))}°`, `≈${Math.round(kneeOf(Wb, 'r'))}°`],
  'Supporting hand': [`Right palm flat on a ${support.size[1]} cm box beside the front foot`, `Elbow ≈${Math.round(poses.top.ch.elbow_r.flex)}° at the top, ≈${Math.round(poses.bottom.ch.elbow_r.flex)}° at the bottom`],
  'Trunk inclination': [`≈${Math.round(V.angle(V.sub(Wt.neck_c7.p, Wt.pelvis.p), [0, 1, 0]))}°`, `≈${Math.round(V.angle(V.sub(Wb.neck_c7.p, Wb.pelvis.p), [0, 1, 0]))}° forward`],
  Tempo: ['Hold 0.8 s', '1.8 s down, 0.3 s pause, 1.1 s up, 1.0 s reset'],
});
H.finish(ex, m, { pad: 6, extra: { clear: rep.clear, dbFloor: rep.dbFloor, armErr: r1(err), legBox: r1(legBox), target, box: support.size }, fails: rep.clear.d < -0.5 || err > 1.5 || legBox < 2 ? ['clearance or arm reach'] : [] });
