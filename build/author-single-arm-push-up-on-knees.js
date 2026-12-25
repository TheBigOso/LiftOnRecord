// Single Arm Push-up (on knees):
// a one-arm push-up from the knees. Knees on the mat a little apart, shins down, body straight from
// the knees to the head; the right hand is planted under the middle of the chest, the left arm lies along the side of the
// body. Lower the chest toward the floor as one piece (the working elbow bends and tucks in, the trunk tilts slightly
// toward the free side), then press back up. Knee plank from b6-14 makeKneePush (knees on their mat points, legs
// planted); each key is solved here for the root position, pitch and roll with only the right hand planted; the free arm
// uses the arm-by-the-side channels of author-one-arm-front-plank.js, mirrored to the left. Authored with the right arm
// working; the player mirrors.
const L = require('./lib');
const { V, Q, r1, clone, fk, solvePose } = L;
const H = require('./families/hips');
const X = require('./families/b6-14');
const B = require('./families/b4-floorpush');
const M = require('./families/b8-54');
const ID = 'single-arm-push-up-on-knees';

const meta = M.pushMeta({
  id: ID, name: 'Single Arm Push-up (on knees)', url: '', knees: true,
  aliases: ['Kneeling one-arm push-up', 'One-arm knee push-up', 'Single-arm modified push-up'], side: 'right', laterality: 'Unilateral (one arm; switch sides)', difficulty: 'Intermediate',
  secondary: ['Upper Arms', 'Shoulders', 'Waist'], camera: 'threeQuarter',
  muscles: { target: ['pec_r', 'triceps_r', 'ant_deltoid_r'], synergist: ['serratus_r', 'obliques*'], stabilizer: ['core', 'rhomboids_midtrap_r', 'glute_max*', 'lats_r', 'rotator_cuff_r'] },
  notes: { pec_r: 'Main mover: presses the body away from the floor on one arm.', triceps_r: 'Straightens the elbow; works hard because the elbow stays tucked.', ant_deltoid_r: 'Flexes the shoulder in the press.', serratus_r: 'Holds the shoulder blade on the ribs.', obliques: 'Resist the trunk twisting toward the free side (clinical opinion).', core: 'Keeps the body straight from the knees to the head.', rhomboids_midtrap_r: 'Control the shoulder blade as the body lowers.', glute_max: 'Keeps the hips from piking or sagging.', lats_r: 'Steady the shoulder at the bottom.', rotator_cuff_r: 'Centres the shoulder under the load.' },
  breathing: ['Breathe in as you lower, out as you press up.', 'About 1.8 s down, short pause, about 1.2 s up'],
  rx: ['3', '4-8 per arm', '2-0-1-1', '2-3 times a week', 'More reps, then a deeper range, then the full one-arm push-up from the toes'],
  phases: [
    ['setup', 'One-arm knee plank', 0, 0.6, 'natural', 0.4, 'Knees on the mat a little apart, right hand under the middle of the chest, left arm along the side, body straight from the knees to the head.'],
    ['lower', 'Lower', 0.6, 2.4, 'inhale', 0.8, 'Lower the chest toward the floor as one piece, the elbow bending back close to the body.'],
    ['bottom', 'Bottom', 2.4, 2.7, 'hold', 1, 'Pause a few centimetres above the floor; hips stay in line.'],
    ['press', 'Press up', 2.7, 3.9, 'exhale', 0.9, 'Press the floor away until the arm is straight, without twisting.'],
    ['reset', 'Top', 3.9, 4.5, 'natural', 0.4, 'Arm straight; repeat, then switch arms.'],
  ],
  mistakes: [['Trunk twisting open toward the free side', 'Keep both shoulders level and the hips square; widen the knees.'], ['Hips piking up', 'Keep one line from the knees to the head.'], ['Elbow flaring out', 'Let the elbow travel back close to the ribs.'], ['Hand too far out to the side', 'Plant it under the middle of the chest.']],
  safety: { regressions: ['Kneeling push-up on two hands.', 'Incline one-arm push-up with the hand on a bench.'], progressions: ['Full one-arm push-up from the toes.', 'Slower lowering.'] },
});
meta.exercise.kinematics[0] = { measure: 'Hand placement', setup: '', peak: '', norm: 'One hand under the middle of the chest (clinical opinion)', sources: [] };
const HAND_Z = 7, BOT = 13;
const F = X.makeKneePush({ handZ: HAND_Z, flarePole: [-1, 0.15, 0.25] });
const { K, AT, contacts } = F;
const legC = contacts.filter((c) => c.id.startsWith('leg_'));
// free left arm along the side (channels of the one-arm plank hold, mirrored)
const FREE = { shoulder: { plane: -48.4, elev: 22.7, axial: 0 }, elbow: { flex: 12 }, wrist: { pron: 0, flex: 0, dev: 0 } };
const sag = (a, b) => Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]) / L.R.DEG;
const trunkDir = (W) => V.norm(V.sub(W.neck_c7.p, W.pelvis.p));
function body(hx, { armD, chestY, u, seed }) {
  const p = clone(seed || F.base);
  p.ch.sc_r = { protract: r1(8 - 8 * u), elevate: 0 }; p.ch.sc_l = { protract: 4, elevate: 0 };
  const f = 3 - 7 * u; p.ch.neck_c7 = { rot: 0, flex: r1(f * 0.45) }; p.ch.head_c1 = { rot: 0, flex: r1(f * 0.55) };
  ['spine_l5', 'spine_t12', 'spine_t6'].forEach((j) => { p.ch[j] = { rot: 0, flex: 0, latFlex: 0 }; });
  p.ch.shoulder_l = clone(FREE.shoulder); p.ch.elbow_l = clone(FREE.elbow); p.ch.wrist_l = clone(FREE.wrist);
  p.ik = { leg_r: { target: AT.r, weight: 1 }, leg_l: { target: AT.l, weight: 1 } };
  const WR = [r1(hx), B.PALM, HAND_Z];
  const objs = [
    (W) => [...V.sub(W.knee_r.p, K.r), ...V.sub(W.knee_l.p, K.l)].map((v) => v * 4),
    (W) => [(sag(V.sub(W.hip_l.p, W.knee_l.p), trunkDir(W)) - F.BEND0) * 0.4],
    (W, q) => [(q.root.rot.roll || 0) * 0.05, (q.root.rot.yaw || 0) * 0.2, (W.shoulder_r.p[0] - hx) * 0.3],
    armD != null ? (W) => [(V.len(V.sub(W.shoulder_r.p, WR)) - armD) * 4] : (W) => [(B.chestMinY(W) - chestY) * 4],
  ];
  const s = solvePose(p, ['root.pos.0', 'root.pos.1', 'root.pos.2', 'root.rot.pitch', 'root.rot.roll', 'root.rot.yaw'], objs, { iters: 600, contacts: legC });
  let q = s.pose; q.ik = { arm_r: { target: WR, weight: 1 }, arm_l: { target: [0, 0, 0], weight: 0 }, leg_r: { target: AT.r, weight: 1 }, leg_l: { target: AT.l, weight: 1 } };
  for (const sd of ['r', 'l']) q = B.matchLeg(q, sd, contacts);
  q = B.matchArm(q, 'r', contacts);
  q.root.rot = { pitch: r1(q.root.rot.pitch), roll: r1(q.root.rot.roll || 0), yaw: r1(q.root.rot.yaw || 0) };
  return q;
}
// hand x so the right shoulder sits over the wrist at the top
const HX = r1(K.r[0] + 62);
const top = body(HX, { armD: L.reach(14), u: 0 });
const cTop = B.chestMinY(fk(top, contacts));
const T = { hold: 0.6, down: 1.8, pause: 0.3, up: 1.2, D: 4.5 };
const poses = { top }, keyframes = [{ t: 0, pose: 'top' }, { t: T.hold, pose: 'top' }];
let prev = top;
const at = (u) => { const q = body(HX, { chestY: cTop + (BOT - cTop) * u, u, seed: prev }); prev = q; return q; };
const ND = 6, NU = 4;
for (let i = 1; i < ND; i++) { const n = `down${i}`; poses[n] = at(X.ease(i / ND)); keyframes.push({ t: +(T.hold + (T.down * i) / ND).toFixed(3), pose: n }); }
poses.bottom = at(1); keyframes.push({ t: T.hold + T.down, pose: 'bottom' }, { t: T.hold + T.down + T.pause, pose: 'bottom' });
const t2 = T.hold + T.down + T.pause;
for (let i = 1; i < NU; i++) { const n = `up${i}`; poses[n] = at(1 - X.ease(i / NU)); keyframes.push({ t: +(t2 + (T.up * i) / NU).toFixed(3), pose: n }); }
keyframes.push({ t: t2 + T.up, pose: 'top' }, { t: T.D, pose: 'top' });
X.wrapPoses && X.wrapPoses(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const sw = F.sweep(ex);
const Wt = fk(top, contacts), Wb = fk(poses.bottom, contacts), m = (W) => L.R.measures(W);
const set = H.setKin(ex);
set('Hand placement', 'setup', `Right wrist ${HAND_Z} cm right of the midline, under the chest`); set('Hand placement', 'peak', 'Unchanged (planted)');
set('Elbow flexion', 'setup', `≈${Math.round(m(Wt).elbowR)}°`); set('Elbow flexion', 'peak', `≈${Math.round(m(Wb).elbowR)}° at the bottom`);
set('Elbow tuck (upper arm from the trunk)', 'setup', 'Arm under the chest'); set('Elbow tuck (upper arm from the trunk)', 'peak', `Elbow travels back close to the ribs (flare ${Math.round(B.elbowFlare(Wb, 'r'))}°)`);
set('Body line', 'setup', 'Knees to head in one line'); set('Body line', 'peak', `Held; trunk roll ${poses.bottom.root.rot.roll}°`);
set('Wrist extension', 'setup', `≈${Math.round(B.wristExt(Wt, 'r'))}°`); set('Wrist extension', 'peak', `≈${Math.round(B.wristExt(Wb, 'r'))}°`);
set('Tempo', 'setup', `${T.hold} s hold`); set('Tempo', 'peak', `${T.down} s down, ${T.pause} s pause, ${T.up} s up`);
ex.checks.plantedContacts = ['arm_r', 'leg_r', 'leg_l'];
const pk = X.fitMeasure(ex, 'trunkFlexion');
let low = 1e9; H.loopReport(ex, { probe: (W) => { low = Math.min(low, H.bottomOf(W, 'hand_l'), H.bottomOf(W, 'forearm_l')); } });
const clr = require('./families/b7-25').armClear(Wb, ['l']);
console.log(`${ID}: wrote ${L.write(ex)} HX ${HX}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)} chest ${cTop.toFixed(1)}->${B.chestMinY(Wb).toFixed(1)} elbow ${Math.round(m(Wt).elbowR)}/${Math.round(m(Wb).elbowR)} roll ${poses.bottom.root.rot.roll} yaw ${poses.bottom.root.rot.yaw} freeLow ${low.toFixed(1)} clr ${clr.toFixed(1)} shX-wr ${(Wt.shoulder_r.p[0] - HX).toFixed(1)}`);
X.finishChecks(ex, ID, sw);
if (sw.knee > 1.5 || low < 0) { console.error('FAIL: knee drift or free arm low'); process.exitCode = 1; }
