// Sitting Windshield Wipers:
// seated on the mat leaning back about 30 degrees, hands planted on the floor beside the hips, legs
// together and long (knees soft), lifted about 40 degrees off the floor. Sweep both legs together to the right like a
// windshield wiper, back through the middle and to the left, the trunk and pelvis staying still. Bilateral. Seated base
// from family b7-35 seatedLean; hands planted with arm contacts (FK channels from a positional fit inside the rig limits);
// legs by FK (right hip abducts while the left adducts by the same angle, so the legs stay together).
const L = require('./lib');
const { V, r1, clone } = L;
const CA = require('./families/core-a');
const F = require('./families/b7-35');
const meta = require('./meta/sitting-windshield-wipers.json');

const S = F.seatedLean({ lean: 30, knee: 95 });
let base = clone(S.base); delete base.ik;
// hands on the floor beside the hips (forward of the shoulders: the trunk leans back over them)
const W0 = L.fk(base), Sh = W0.shoulder_r.p;
const d = L.reach(14), dy = Sh[1] - 2.4, h = Math.sqrt(d * d - dy * dy);
const HT = { r: [r1(Sh[0] + h * 0.35), 2.4, r1(Sh[2] + h * 0.45)] }; HT.l = [HT.r[0], 2.4, -HT.r[2]];
const contacts = CA.handContacts();
contacts.forEach((c) => { c.pole = [-0.3, 0.2, c.id === 'arm_r' ? 1 : -1]; });
base.ik = { arm_r: { target: HT.r, weight: 1 }, arm_l: { target: HT.l, weight: 1 } };
const Wi = L.fk(base, contacts);
for (const s of ['r', 'l']) {
  const q = F.armTo(base, s, Wi[`wrist_${s}`].p, { guess: { plane: 70, elev: 35, axial: 0, flex: 25 }, elbow: Wi[`elbow_${s}`].p, elbowW: 2, wrist: { pron: 0, flex: -60, dev: 0 } });
  console.log('  arm fit', s, q.__cost.toFixed(3), JSON.stringify(F.armOf(q, s)));
  base = F.strip(q);
}
base.ik = { arm_r: { target: HT.r, weight: 1 }, arm_l: { target: HT.l, weight: 1 } };
const B6 = require('./families/b6-13');
// legs: straight-ish, about LEG degrees off the floor
const LEG = 40;
const legsUp = B6.legsStraight(base, LEG, { knee: 10, dorsi: -25, abd: 0 });
function sweep(a) {
  const q = clone(legsUp);
  q.ch.hip_r = { flex: legsUp.ch.hip_r.flex, abd: r1(a - 3.5), rot: 0 };
  q.ch.hip_l = { flex: legsUp.ch.hip_l.flex, abd: r1(-a - 3.5), rot: 0 };
  return q;
}
const A = 20;
const poses = { mid: sweep(0), r1: sweep(A * 0.5), r2: sweep(A), r3: sweep(A * 1.04), l1: sweep(-A * 0.5), l2: sweep(-A), l3: sweep(-A * 1.04) };
const keyframes = [[0, 'mid'], [0.8, 'mid']];
let t = 0.8;
for (let i = 0; i < 2; i++) {
  keyframes.push([t + 0.5, 'r1'], [t + 1.0, 'r2'], [t + 1.25, 'r3'], [t + 1.7, 'r1'], [t + 2.1, 'mid'], [t + 2.6, 'l1'], [t + 3.1, 'l2'], [t + 3.35, 'l3'], [t + 3.8, 'l1'], [t + 4.2, 'mid']);
  t += 4.2;
}
keyframes.push([9.8, 'mid']);
const ex = F.mod(meta, poses, F.kf(keyframes), contacts);
F.setMeasure(ex, 'hipFlexion', 4, 4);
const legGap = (W) => V.len(V.sub(W.ankle_r.p, W.ankle_l.p));
const rep = CA.scan(ex, { feet: (W) => CA.minOf(W, ['foot_r', 'foot_l', 'calf_r', 'calf_l']), legGap });
const Wm = L.fk(poses.mid, contacts), Wr = L.fk(poses.r3, contacts);
F.setKin(ex, 'Leg sweep', `Legs together ${F.deg(CA.legFromFloor(Wm))} off the floor, pointing forward`, `${F.deg(A * 1.04)} to each side; feet ${Math.round(Wr.ankle_r.p[2])} cm out from the midline`);
F.setKin(ex, 'Trunk lean', `${F.deg(V.angle(V.sub(Wm.neck_c7.p, Wm.pelvis.p), [0, 1, 0]))} back from vertical, hands on the floor beside the hips`, 'Unchanged (trunk and pelvis still)');
F.setKin(ex, 'Knees', `${F.deg(CA.kneeOf(Wm, 'r'))} (soft)`, 'Unchanged');
F.setKin(ex, 'Tempo', 'Sit 0.8 s', 'About 1.2 s to each side with a short pause, two sweeps each way');
F.report('sitting-windshield-wipers', ex, rep, [rep.feet[0] < 2 && 'feet touch the floor']);
