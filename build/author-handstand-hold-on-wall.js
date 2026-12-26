// Handstand Hold on Wall: a static
// wall-supported handstand with the back to the wall. Hands just wider than the shoulders about a hand length from the wall,
// arms locked, shoulders pushed tall toward the ears, legs straight and together with the heels resting on the wall, body
// close to vertical with a slight lean into the wall. Hold, breathing steadily; the loop shows a small shoulder push-tall
// and settle. Bilateral. Same frame and solve as author-handstand-push-up.js (palms planted, legs FK, root x / y / pitch so
// the heels touch the wall face).
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./families/hips');
const P = require('./families/prone');
const X = require('./families/b6-14');
const B = require('./families/b7-30');
const ID = 'handstand-hold-on-wall';

const meta = B.meta({
  id: ID, name: 'Handstand Hold on Wall', aliases: ['Wall handstand hold', 'Back-to-wall handstand', 'Wall-supported handstand'],
  bodyPart: 'Shoulders (deltoids)', secondary: ['Arms (triceps)', 'Upper back (trapezius, serratus)', 'Waist (core)'], equipment: ['Body weight', 'Wall', 'Mat'],
  difficulty: 'Advanced', mechanics: 'Isometric (overhead support on locked arms)', plane: 'Sagittal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['ant_deltoid*', 'lat_deltoid*', 'triceps*'], synergist: ['upper_traps*', 'serratus*', 'pec*'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'glute_max*', 'forearm_flexors*', 'infraspinatus*'] },
  notes: { 'ant_deltoid*': 'The deltoids hold the whole body weight overhead (clinical opinion; overhead pressing positions load the deltoids, Marcolin 2015 for push-up variants).', 'upper_traps*': 'Upper trapezius and serratus anterior push the shoulders tall and rotate the shoulder blades up (clinical opinion).', 'triceps*': 'Triceps lock the elbows (clinical opinion).' },
  breathing: ['Breathe steadily through the hold; do not hold the breath.', 'Hold 10-30 s'],
  rx: ['3-5', '10-30 s holds', 'Static hold', '2-3 times a week', 'Longer holds, then hands closer to the wall (straighter body)'],
  phases: [
    ['setup', 'Handstand against the wall', 0, 1.0, 'natural', 0.9, 'Hands just wider than the shoulders a hand length from the wall, arms locked, heels on the wall.'],
    ['tall', 'Push tall', 1.0, 2.6, 'exhale', 1, 'Push the floor away: shoulders up toward the ears, ribs in, glutes and legs squeezed.'],
    ['hold', 'Hold', 2.6, 5.0, 'natural', 1, 'Hold the long line, breathing steadily, eyes on the floor between the hands.'],
    ['settle', 'Settle and keep holding', 5.0, 6.0, 'inhale', 0.9, 'Keep the arms locked; reset the push and continue the hold. Come down one leg at a time.'],
  ],
  mistakes: [['Bent elbows', 'Lock the arms; shorten the hold if they bend.'], ['Sinking into the shoulders', 'Push tall, shoulders by the ears.'], ['Big arch in the low back', 'Ribs in, squeeze the glutes; walk the hands closer to the wall.'], ['Holding the breath', 'Breathe steadily.']],
  kin: [['Hand placement', 'Hands just wider than the shoulders, about 10-25 cm from the wall (clinical opinion)', []], ['Elbow', 'Locked out (clinical opinion)', []], ['Shoulder flexion', 'Arms overhead, about 170-180 degrees from the trunk (clinical opinion)', []], ['Body line', 'Close to vertical, slight lean to the wall, heels resting on it (clinical opinion)', []], ['Tempo', 'Static hold (clinical opinion)', []]],
  sources: ['marcolin2015'],
  safety: { cautions: ['Wrist pain: warm the wrists up first; stop if it persists.', 'High blood pressure, glaucoma, or recent head, neck or shoulder injury: avoid inverted holds.', 'Learn to come down safely (one leg at a time, or a cartwheel out) before holding long.'], modify: ['Pike hold with the feet on a box.'], regressions: ['Pike hold on a box.', 'Wall walk part way up.'], progressions: ['Chest-to-wall handstand hold.', 'Longer holds, then shoulder taps.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' }, threeQuarter: { yaw: -40, pitch: 12, label: '3/4' } }, planted: ['arm_r', 'arm_l'], measure: 'trunkFlexion',
  props: [{ id: 'mat', kind: 'mat', center: [-6, 0, 0], size: [70, 0.6, 61] }],
});

const HZ = 23, PALM = 2.6, LEAN = 6;
const WR = [0, PALM, HZ], WL = [0, PALM, -HZ];
const handQ = (s) => { const q = Q.mul(Q.axis([0, 1, 0], 180), L.handRotR); return (s === 'r' ? q : Q.mirrorZ(q)).map((v) => +v.toFixed(6)); };
const contacts = [Object.assign(L.handContact('r'), { pole: [-0.8, 0, 0.6], handRot: handQ('r') }), Object.assign(L.handContact('l'), { pole: [-0.8, 0, -0.6], handRot: handQ('l') })];
const base = clone(L.POSES.standing().pose); delete base.ik;
Object.assign(base.ch, { hip_r: { flex: 0, abd: 1, rot: 0 }, hip_l: { flex: 0, abd: 1, rot: 0 }, knee_r: { flex: 2 }, knee_l: { flex: 2 }, ankle_r: { dorsi: -35 }, ankle_l: { dorsi: -35 },
  spine_l5: { rot: 0, flex: -4, latFlex: 0 }, spine_t12: { rot: 0, flex: 0, latFlex: 0 }, spine_t6: { rot: 0, flex: 0, latFlex: 0 }, sc_r: { protract: 6, elevate: 20 }, sc_l: { protract: 6, elevate: 20 },
  shoulder_r: { plane: 90, elev: 170, axial: 0 }, shoulder_l: { plane: 90, elev: 170, axial: 0 }, elbow_r: { flex: 6 }, elbow_l: { flex: 6 } });
base.root = { pos: [0, 120, 0], rot: { pitch: 180 } };
base.ik = { arm_r: { target: WR, weight: 1 }, arm_l: { target: WL, weight: 1 } };
const head = (p, f) => { p.ch.neck_c7 = { rot: 0, flex: r1(f * 0.45) }; p.ch.head_c1 = { rot: 0, flex: r1(f * 0.55) }; return p; };
const midSX = (W) => (W.shoulder_r.p[0] + W.shoulder_l.p[0]) / 2;
const backX = (W) => Math.max(...['calf_r', 'calf_l', 'foot_r', 'foot_l'].map((id) => H.frontOf(W, id)));
const lean = (W) => { const d = V.sub(W.ankle_r.p, W.wrist_r.p); return Math.atan2(d[0], d[1]) / R.DEG; };
const solve = (p, objs) => L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], objs, { iters: 500, contacts });
// tall: shoulders elevated (sc elevate 26), elbows locked; settle: shoulders a little lower (sc 18), elbows the same
function key(elev, elbow) {
  const p0 = head(clone(base), -8); p0.ch.sc_r = { protract: 6, elevate: elev }; p0.ch.sc_l = { protract: 6, elevate: elev };
  const s = solve(p0, [(W) => [(V.len(V.sub(W.shoulder_r.p, WR)) - L.reach(elbow)) * 4], (W) => [(lean(W) - LEAN) * 0.5], (W) => [(midSX(W) + 3) * 2]]);
  return s;
}
const tall = key(26, 5);
const WALL = r1(backX(L.fk(tall.pose, contacts)));
const wallKey = (elev, elbow) => {
  const p0 = head(clone(tall.pose), -8); p0.ch.sc_r = { protract: 6, elevate: elev }; p0.ch.sc_l = { protract: 6, elevate: elev };
  return solve(p0, [(W) => [(backX(W) - WALL) * 3], (W) => [(V.len(V.sub(W.shoulder_r.p, WR)) - L.reach(elbow)) * 4], (W) => [(midSX(W) + 3) * 1]]);
};
const settle = wallKey(19, 6), mid = wallKey(22.5, 5.5);
const fit = (pose) => {
  let p = clone(pose); p.ik = { arm_r: { target: WR, weight: 1 }, arm_l: { target: WL, weight: 1 } };
  const G = (sd) => [{ [`shoulder_${sd}`]: { plane: 90, elev: 170, axial: 0 }, [`elbow_${sd}`]: { flex: 8 } }, { [`shoulder_${sd}`]: { plane: 60, elev: 160, axial: 30 }, [`elbow_${sd}`]: { flex: 8 } }];
  for (const sd of ['r', 'l']) { p = H.fitArm(p, sd, contacts.find((c) => c.id === `arm_${sd}`), sd === 'r' ? WR : WL, G(sd)); delete p.__cost; }
  return p;
};
const poses = { settle: fit(settle.pose), mid: fit(mid.pose), tall: fit(tall.pose) };
X.wrapPoses(poses);
const keyframes = [[0, 'settle'], [1.0, 'settle'], [1.8, 'mid'], [2.6, 'tall'], [5.0, 'tall'], [5.5, 'mid'], [6.0, 'settle']].map(([t, pose]) => ({ t, pose }));
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = meta.props.concat([{ id: 'wall', kind: 'wall', center: [r1(WALL + 5), 0, 0], size: [10, 240, 160] }]);
const sw = P.sweep(ex);
const tl = R.buildTimeline(ex); let wallPen = -1e9, wallGap = 1e9;
for (let i = 0; i <= 300; i++) { const W = R.evalPose(rig, tl.pose((i / 300) * 6), contacts); wallPen = Math.max(wallPen, Math.max(...rig.shapes.map((s) => H.frontOf(W, s.id))) - WALL); wallGap = Math.min(wallGap, WALL - backX(W)); }
const Wt = L.fk(poses.tall, contacts), mt = R.measures(Wt);
const trunkFromVert = (W) => V.angle(V.sub(W.pelvis.p, W.neck_c7.p), [0, 1, 0]);
const set = H.setKin(ex);
set('Hand placement', 'setup', `Wrists ${2 * HZ} cm apart, ${r1(WALL)} cm from the wall face`); set('Hand placement', 'peak', 'Unchanged (hands planted)');
set('Elbow', 'setup', `≈${Math.round(mt.elbowR)}° (locked)`); set('Elbow', 'peak', 'Unchanged');
set('Shoulder flexion', 'setup', `Arm ${Math.round(V.angle(V.sub(Wt.elbow_r.p, Wt.shoulder_r.p), V.sub(Wt.pelvis.p, Wt.neck_c7.p)))}° from the trunk line`); set('Shoulder flexion', 'peak', 'Shoulder blades elevated 19-26° (push tall)');
set('Body line', 'setup', `Trunk ${Math.round(trunkFromVert(Wt))}° from vertical, heels on the wall`); set('Body line', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Static hold'); set('Tempo', 'peak', 'Push tall over 1.6 s, hold, settle; loop continues the hold');

const pk = X.fitMeasure(ex, 'trunkFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ WALL, costs: [tall.cost, mid.cost, settle.cost].map((c) => +c.toFixed(4)), sw, wallPen: r1(wallPen), wallGap: r1(wallGap), elbow: r1(mt.elbowR), pk: r1(pk), lim: B.limits(poses) })}`);
X.finishChecks(ex, ID, sw);
B.fail(ID, [(wallPen > 0.5 || wallGap > 0.5) && 'heels off the wall or body in the wall', B.limits(poses).length && 'limits']);
