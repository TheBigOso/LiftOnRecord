// Dumbbell Bear Plank Pass Through:
// bear plank (left hand flat under the shoulder, balls of the feet planted hip width, hips over the knees, knees hovering a
// few centimetres off the floor, back flat; b7-29 bearBase). The right hand grips a dumbbell resting on the floor behind
// and outside its own hand position and pulls it under the body toward the left side (low, just off the floor, its centre
// a little past the midline under the left half of the chest, behind the planted left hand), pauses, then brings it back;
// hips stay level and square. The dumbbell stays in the right hand (it cannot change hands), so each set
// works one arm; the player mirrors for the other side. Right arm solved onto the handle each key (b3-chest solveArmDB).
const F = require('./families/b7-29');
const { L, V, r1, clone, H } = F;
const CH = require('./families/b3-chest');
const CU = require('./families/b3-curls');
const B = require('./families/b8-45');
const E = (k, d) => +(process.env[k] ?? d);
const meta = F.meta({
  id: 'dumbbell-bear-plank-pass-through', name: 'Dumbbell Bear Plank Pass Through', url: '',
  aliases: ['Bear plank dumbbell drag', 'Bear hover pull-through', 'Dumbbell bear pull-through'],
  bodyPart: 'Waist (core, obliques)', secondary: ['Shoulders', 'Thighs (quadriceps, holding the hover)'], equipment: ['Dumbbell (hex)', 'Exercise mat'],
  difficulty: 'Intermediate', mechanics: 'Compound (anti-rotation hold with a one-arm drag)', plane: 'Transverse', laterality: 'Unilateral (one arm drags, the player mirrors)', side: 'right',
  muscles: { target: ['core', 'obliques*'], synergist: ['lats_r', 'post_deltoid_r', 'ant_deltoid_l', 'serratus*'], stabilizer: ['triceps_l', 'quads*', 'hip_flexors*', 'glute_med*', 'spinal_extensors*', 'forearm_flexors_r'] },
  notes: { core: 'Holds the back flat on three points while the arm drags the load (clinical opinion; quadruped work, Kelly 2016).', 'obliques*': 'Resist the trunk twisting as the support shifts and the arm pulls across.', lats_r: 'Pull the dumbbell across and back.', post_deltoid_r: 'Draws the dumbbell back to the right side.', ant_deltoid_l: 'Holds the body up on the planted arm.', 'serratus*': 'Keep the shoulder blades flat on the ribs.', triceps_l: 'Keep the planted elbow straight.', 'quads*': 'Hold the knees bent and hovering.', 'hip_flexors*': 'Hold the hips over the knees.', 'glute_med*': 'Keep the pelvis level.', 'spinal_extensors*': 'Keep the back flat.', forearm_flexors_r: 'Grip the handle.' },
  breathing: ['Breathe out as you drag across, in as you drag back; never hold the breath.', 'About 1.6 s each way'],
  rx: ['2-3', '6-10 drags per side', 'about 1.6 s each way', '2-3 times a week', 'Heavier dumbbell, then a slower drag'],
  phases: [['setup', 'Bear hover', 0, 0.8, 'natural', 0.5, 'Bear plank: left hand under the shoulder, knees hovering; the right hand grips a dumbbell on the floor behind and outside it.'],
    ['across', 'Drag under the body', 0.8, 2.4, 'exhale', 1, 'Pull the dumbbell low under your body to the left side; hips stay level and square.'],
    ['hold', 'Pause', 2.4, 2.8, 'natural', 0.9, 'Pause with the dumbbell behind the left hand; knees still hovering.'],
    ['back', 'Drag back', 2.8, 4.4, 'inhale', 1, 'Bring it back to the right side under control.'],
    ['reset', 'Hover', 4.4, 5.0, 'natural', 0.5, 'Hold the hover; repeat, then switch arms.']],
  mistakes: [['Hips rocking or twisting', 'Brace and keep the hips level and square to the floor.'], ['Knees touching the floor', 'Keep them hovering a few centimetres up.'], ['Lifting and throwing the dumbbell', 'Keep it low and move it smoothly.']],
  kin: [['Bear position', 'Hips over the knees, knees 3-5 cm off the floor, back flat (clinical opinion)'], ['Drag path', 'Under the body from one side to the other, behind the planted hand (clinical opinion)'], ['Pelvis', 'Level and square on three points (clinical opinion; Kelly 2016)', ['kelly2016']], ['Tempo', 'About 1.5 s each way (clinical opinion)']],
  sources: ['kelly2016'],
  safety: { cautions: ['Use a hex dumbbell that cannot roll; wrist discomfort: make a fist on the planted hand.'], modify: ['Knees down on the floor.'], regressions: ['Bear plank hold.', 'Bear plank shoulder taps.'], progressions: ['Heavier dumbbell.', 'Pause at each side.'] },
  camera: 'side', planted: ['arm_l', 'leg_r', 'leg_l'], props: [F.MAT(0, 190, 70)],
});
const BB = F.bearBase();
const W0 = BB.W, hx = BB.HAND.r[0];
const DX = E('DX', -16), ZS = E('ZS', 24), ZE = E('ZE', -4), DR = E('DR', 10), DSIZE = [30, 2 * DR, 2 * DR]; // dumbbell centre line behind the hands; start / end z
const base = clone(BB.pose); base.ik.arm_r.weight = 0;
const seeds = [{ shoulder_r: { plane: 90, elev: 75, axial: 0 }, elbow_r: { flex: 10 }, wrist_r: { pron: 90, flex: 0, dev: 0 } }, { shoulder_r: { plane: 60, elev: 70, axial: 30 }, elbow_r: { flex: 20 }, wrist_r: { pron: 0, flex: 0, dev: 0 } }, { shoulder_r: { plane: 100, elev: 80, axial: -40 }, elbow_r: { flex: 15 }, wrist_r: { pron: 150, flex: 0, dev: 0 } }];
let prev = null; const errs = [];
function key(f) { // f: 0 = right side, 1 = left side
  const q = clone(base), s = Math.sin(Math.PI * f) ** 1, tw = E('TW', 0) * f;
  q.ch.spine_t12 = { rot: r1(-tw * 0.5), flex: 0, latFlex: 0 }; q.ch.spine_t6 = { rot: r1(-tw * 0.5), flex: 0, latFlex: 0 };
  q.ch.sc_r = { protract: r1(8 + 14 * f), elevate: 0 };
  const c = [r1(hx + DX - 3 * s), r1(DR + E('LIFT', 4) * s), r1(ZS + (ZE - ZS) * f)];
  const out = CH.solveArmDB(q, { c, ax: [0, 0, 1], signed: false, seeds: prev ? [{ shoulder_r: prev.ch.shoulder_r, elbow_r: prev.ch.elbow_r, wrist_r: prev.ch.wrist_r }] : seeds, wristW: 0.15 });
  errs.push(+out.__cost.toFixed(3)); delete out.__cost; prev = out; return out;
}
const FS = [0, 0.15, 0.3, 0.5, 0.7, 0.85, 1];
const poses = {}; FS.forEach((f, i) => { poses[`k${i}`] = key(f); });
const kf = [['k0', 0], ['k0', 0.8]];
FS.slice(1).forEach((f, i) => kf.push([`k${i + 1}`, +(0.8 + 1.6 * F.ease(f)).toFixed(3)]));
kf.push(['k6', 2.8]);
FS.slice(0, -1).reverse().forEach((f, i) => kf.push([`k${FS.length - 2 - i}`, +(2.8 + 1.6 * F.ease(1 - f)).toFixed(3)]));
kf.push(['k0', 5.0]);
const ex = H.module_(meta, BB.contacts, poses, F.keys(kf));
ex.props = [...ex.props.filter((p) => p.kind !== 'dumbbell'), Object.assign(CH.dumbbellProp('r'), { size: DSIZE })];
const cl = CU.loopCheck(ex, { sides: ['r'] });
const rep = F.CA.scan(ex, { knees: (W) => Math.min(H.bottomOf(W, 'shank_l'), H.bottomOf(W, 'shank_r')) });
const set = H.setKin(ex), We = L.fk(poses.k6, BB.contacts);
set('Bear position', 'setup', `Trunk ${BB.A}° above level, hips ${Math.round(base.ch.hip_r.flex)}°, knees ${r1(rep.knees[0])} cm off the floor`); set('Bear position', 'peak', 'Unchanged (three points planted)');
set('Drag path', 'setup', `Dumbbell ${-DX} cm behind the hands, ${ZS} cm right of the midline`); set('Drag path', 'peak', `Centre ${-ZE} cm left of the midline (the dumbbell under the left half of the chest), lifted ${E('LIFT', 4)} cm mid-path`);
set('Pelvis', 'setup', 'Level'); set('Pelvis', 'peak', 'Level and square');
set('Tempo', 'setup', 'Hover 0.8 s'); set('Tempo', 'peak', '1.6 s across, 0.4 s pause, 1.6 s back');
const dbLow = Math.min(...Object.values(poses).map((q) => CH.dbAt(L.fk(q, BB.contacts), 'r').c[1] - DR));
console.log(`dbLow ${r1(dbLow)} arm costs ${errs} dumbbell clearance ${JSON.stringify(cl.body)} dbFloor ${cl.dbFloor}`);
F.finish(ex, rep, { extra: [rep.knees[0] < 1 && `knee touches ${rep.knees[0]}`, cl.body.d < -0.5 && `dumbbell into the body ${cl.body.id}`, dbLow < -0.3 && 'dumbbell into the floor', Math.max(...errs) > 1 && 'arm not solved'] });
if (process.env.DEBUG) for (const [k, q] of Object.entries(poses)) { const W = L.fk(q, BB.contacts); console.log(k, r1(H.bottomOf(W, 'hand_r')), CH.dbAt(W, 'r').c.map(r1), JSON.stringify(q.ch.shoulder_r), JSON.stringify(q.ch.elbow_r), JSON.stringify(q.ch.wrist_r)); }
