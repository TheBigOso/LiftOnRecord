// Handstand Shoulder Tap against the Wall:
// a back-to-wall handstand, hands just wider than the shoulders a hand length from the wall, arms locked, heels
// resting on the wall. Shift the weight onto the left hand, lift the right hand and tap the right shoulder, put it back;
// re-centre, shift onto the right hand and tap with the left. Bilateral (alternating). Same frame and solve as
// author-handstand-hold-on-wall.js (palms planted, legs FK, root x / y / pitch so the heels touch the wall face); the shift
// is a sideways slide of the root toward the support hand (the heels stay on the wall); the lifted arm is channel-driven
// (contact weight 0) onto a wrist target at the front of its shoulder.
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./families/hips');
const P = require('./families/prone');
const X = require('./families/b6-14');
const B = require('./families/b7-30');
const C = require('./families/b7-22-chair');
const K = require('./families/b8-52');
const ID = 'handstand-shoulder-tap-against-the-wall';

const meta = K.proneMeta({
  id: ID, name: 'Handstand Shoulder Tap against the Wall', aliases: ['Wall handstand shoulder taps', 'Back-to-wall handstand taps', 'Wall-supported handstand shoulder touch'],
  bodyPart: 'Shoulders (deltoids)', secondary: ['Arms (triceps)', 'Upper back (trapezius, serratus)', 'Waist (core, obliques)'], equipment: ['Body weight', 'Wall', 'Mat'],
  difficulty: 'Advanced', mechanics: 'Isometric overhead support with alternating single-arm support', plane: 'Frontal', laterality: 'Bilateral, alternating',
  muscles: { target: ['ant_deltoid*', 'lat_deltoid*', 'triceps*'], synergist: ['upper_traps*', 'serratus*', 'pec*'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'glute_max*', 'forearm_flexors*', 'infraspinatus*'] },
  notes: { 'ant_deltoid*': 'The deltoids hold the body overhead; for each tap the support arm carries nearly all of it alone (clinical opinion; Marcolin 2015 for overhead push-up variants).', 'obliques*': 'Obliques and the core stop the body twisting when one hand leaves the floor (clinical opinion).', 'triceps*': 'Triceps keep the support elbow locked (clinical opinion).' },
  breathing: ['Breathe steadily; exhale on each tap, do not hold the breath.', 'One breath per tap'],
  rx: ['3-5', '4-10 taps per side', 'Slow, about 1 s per tap', '2-3 times a week', 'More taps, then the chest-to-wall version'],
  phases: [
    ['setup', 'Handstand against the wall', 0, 0.8, 'natural', 0.85, 'Hands just wider than the shoulders a hand length from the wall, arms locked, heels on the wall.'],
    ['shiftL', 'Weight to the left hand', 0.8, 1.3, 'natural', 0.95, 'Shift the weight onto the left hand, body long.'],
    ['tapR', 'Right hand taps', 1.3, 1.9, 'exhale', 1, 'Lift the right hand and tap the right shoulder.'],
    ['downR', 'Hand back down', 1.9, 2.5, 'inhale', 1, 'Place the hand back on the floor, fingers spread.'],
    ['centre', 'Re-centre', 2.5, 3.0, 'natural', 0.9, 'Push tall through both hands.'],
    ['shiftR', 'Weight to the right hand', 3.0, 3.5, 'natural', 0.95, 'Shift onto the right hand.'],
    ['tapL', 'Left hand taps', 3.5, 4.1, 'exhale', 1, 'Lift the left hand and tap the left shoulder.'],
    ['downL', 'Hand back down', 4.1, 4.7, 'inhale', 1, 'Place the hand back on the floor, fingers spread.'],
    ['hold', 'Re-centre and hold', 4.7, 5.6, 'natural', 0.85, 'Re-centre, push tall and keep alternating. Come down one leg at a time.'],
  ],
  mistakes: [['Bent support elbow', 'Lock the support arm before the other hand lifts.'], ['Lifting the hand before the weight shifts', 'Shift first, then tap.'], ['Twisting the hips off the wall', 'Squeeze the glutes and legs; keep both heels on the wall.'], ['Holding the breath', 'Breathe out on each tap.']],
  kin: [['Hand placement', 'Hands just wider than the shoulders, about 10-25 cm from the wall (clinical opinion)'], ['Support elbow', 'Locked out (clinical opinion)'], ['Weight shift', 'Body slides a few cm toward the support hand before each tap (clinical opinion)'], ['Tap', 'Free hand comes up to its own shoulder (clinical opinion)'], ['Tempo', 'Slow, about 1 s per tap (clinical opinion)']],
  sources: ['marcolin2015'],
  safety: { cautions: ['Wrist pain: warm the wrists up first; stop if it persists.', 'High blood pressure, glaucoma, or recent head, neck or shoulder injury: avoid inverted work.', 'Learn to come down safely (one leg at a time, or a cartwheel out) first.'], modify: ['Smaller taps: lift the hand just off the floor.'], regressions: ['Handstand hold on the wall.', 'Pike shoulder taps on a box.'], progressions: ['Chest-to-wall handstand shoulder taps.', 'More taps per side.'] },
  camera: 'front', cameraOver: { front: { yaw: -90, pitch: 6, label: 'Front' }, side: { yaw: 0, pitch: 6, label: 'Side' }, threeQuarter: { yaw: -45, pitch: 10, label: '3/4' } }, planted: [], measure: 'trunkFlexion',
  props: [{ id: 'mat', kind: 'mat', center: [-6, 0, 0], size: [70, 0.6, 61] }],
}, 16145, 'Handstand Shoulder Tap against the Wall');

const HZ = 23, PALM = 2.6, LEAN = 6, SHIFT = +(process.env.SHIFT || 7);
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
const tall = (() => { const p0 = head(clone(base), -8); p0.ch.sc_r = { protract: 6, elevate: 24 }; p0.ch.sc_l = { protract: 6, elevate: 24 };
  return solve(p0, [(W) => [(V.len(V.sub(W.shoulder_r.p, WR)) - L.reach(5)) * 4], (W) => [(lean(W) - LEAN) * 0.5], (W) => [(midSX(W) + 3) * 2]]); })();
const WALL = r1(backX(L.fk(tall.pose, contacts)));
// key: root z shifted toward the support (left) hand by `z`; the heels stay on the wall; both arms refit to their hands
const G = (sd) => [{ [`shoulder_${sd}`]: { plane: 90, elev: 170, axial: 0 }, [`elbow_${sd}`]: { flex: 8 } }, { [`shoulder_${sd}`]: { plane: 60, elev: 160, axial: 30 }, [`elbow_${sd}`]: { flex: 8 } }];
function key(z) {
  const p0 = head(clone(tall.pose), -8); p0.root.pos[2] = r1(-z);
  // support side shoulder stays locked: distance shoulder-hand on the left at full reach
  const s = solve(p0, [(W) => [(backX(W) - WALL) * 3], (W) => [(V.len(V.sub(W.shoulder_l.p, WL)) - L.reach(5)) * 4], (W) => [(midSX(W) + 3) * 1]]);
  let p = s.pose; p.ik = { arm_r: { target: WR, weight: 1 }, arm_l: { target: WL, weight: 1 } };
  for (const sd of ['r', 'l']) { p = H.fitArm(p, sd, contacts.find((c) => c.id === `arm_${sd}`), sd === 'r' ? WR : WL, G(sd)); delete p.__cost; }
  return p;
}
const centre = key(0), shift = key(SHIFT);
// tap: right arm released (weight 0) and solved onto the front of the right shoulder
function tap(f) {
  const p = clone(shift); p.ik.arm_r.weight = 0;
  const W = L.fk(p, contacts);
  const S = W.shoulder_r.p, T0 = W.wrist_r.p, Tt = V.add(S, [-11, -11, 3]);
  const tgt = V.add(T0, V.scale(V.sub(Tt, T0), f));
  // arc the hand away from the floor and the face on the way
  const lift = Math.sin(Math.PI * f) * 6; tgt[0] -= lift;
  const q = F38.armTo(p, 'r', tgt, { ref: prev, refW: 0.01, guess: [prev, { plane: 90, elev: 130, axial: 0, elbow: 90 }, { plane: 70, elev: 110, axial: 20, elbow: 130 }] });
  console.log('  tap', f, 'cost', q.__cost.toFixed(3), JSON.stringify(q.ch.shoulder_r), q.ch.elbow_r.flex);
  delete q.__cost; prev = F38.armOf(q, 'r');
  q.ik = clone(p.ik); return q;
}
const F38 = require('./families/b7-38');
let prev = F38.armOf(shift, 'r');
const tapA = tap(0.2), tapM = tap(0.55), tapT = tap(1);
const mirror = (p) => { const q = C.mirror(p); return q; };
const poses = { centre, shift, tapA, tapM, tapT, shiftB: mirror(shift), tapAB: mirror(tapA), tapMB: mirror(tapM), tapTB: mirror(tapT) };
X.wrapPoses(poses);
const keyframes = [[0, 'centre'], [0.8, 'centre'], [1.3, 'shift'], [1.42, 'tapA'], [1.62, 'tapM'], [1.9, 'tapT'], [2.18, 'tapM'], [2.38, 'tapA'], [2.5, 'shift'], [3.0, 'centre'], [3.5, 'shiftB'], [3.62, 'tapAB'], [3.82, 'tapMB'], [4.1, 'tapTB'], [4.38, 'tapMB'], [4.58, 'tapAB'], [4.7, 'shiftB'], [5.2, 'centre'], [5.6, 'centre']].map(([t, pose]) => ({ t, pose }));
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = meta.props.concat([{ id: 'wall', kind: 'wall', center: [r1(WALL + 5), 0, 0], size: [10, 240, 160] }]);
const sw = P.sweep(ex);
const tl = R.buildTimeline(ex); let wallPen = -1e9, wallGap = 1e9, handFloor = 1e9;
for (let i = 0; i <= 400; i++) { const t = (i / 400) * ex.timeline.duration, pz = tl.pose(t), W = R.evalPose(rig, pz, contacts); wallPen = Math.max(wallPen, Math.max(...rig.shapes.map((s) => H.frontOf(W, s.id))) - WALL); wallGap = Math.min(wallGap, WALL - backX(W)); }
const Wc = L.fk(centre, contacts), Wt = L.fk(tapT, contacts), mt = R.measures(Wc);
const handGap = V.len(V.sub(Wt.wrist_r.p, Wt.shoulder_r.p));
const trunkFromVert = (W) => V.angle(V.sub(W.pelvis.p, W.neck_c7.p), [0, 1, 0]);
const set = H.setKin(ex);
set('Hand placement', 'setup', `Wrists ${2 * HZ} cm apart, ${r1(WALL)} cm from the wall face`); set('Hand placement', 'peak', 'Support hand planted; the tapping hand returns to the same spot');
set('Support elbow', 'setup', `≈${Math.round(mt.elbowR)}° (locked)`); set('Support elbow', 'peak', `≈${Math.round(R.measures(Wt).elbowL)}° on the support side during the tap`);
set('Weight shift', 'setup', `Centred, trunk ${Math.round(trunkFromVert(Wc))}° from vertical, heels on the wall`); set('Weight shift', 'peak', `Body slides ${SHIFT} cm toward the support hand`);
set('Tap', 'setup', 'Both hands on the floor'); set('Tap', 'peak', `Wrist ${r1(handGap)} cm from the shoulder joint (hand on the front of the shoulder)`);
set('Tempo', 'setup', '0.8 s hold'); set('Tempo', 'peak', '0.5 s shift, 0.6 s up, 0.6 s down, 0.5 s re-centre per side');

const pk = X.fitMeasure(ex, 'trunkFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ WALL, cost: +tall.cost.toFixed(4), sw, wallPen: r1(wallPen), wallGap: r1(wallGap), handGap: r1(handGap), pk: r1(pk), lim: B.limits(poses) })}`);
X.finishChecks(ex, ID, sw);
B.fail(ID, [(wallPen > 0.5 || wallGap > 0.5) && 'heels off the wall or body in the wall', B.limits(poses).length && 'limits', handGap > 18 && 'hand far from the shoulder']);
