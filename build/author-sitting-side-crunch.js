// Sitting Side Crunch: seated
// on the mat, knees bent, feet flat, trunk leaned back about 30 degrees, fingertips behind the head with the elbows wide.
// Draw the right knee up toward the chest while the trunk side-bends and turns to the right so the right elbow comes
// down toward the knee; return the foot to the floor, then the left side. The pelvis stays on the mat; the supporting
// foot stays planted, the lifting foot's contact is released while it is up (channels fitted to the planted foot).
// Bilateral (both sides in one loop). Seated base from family b7-35 seatedLean; cradle from core-b (each side solved).
const L = require('./lib');
const { V, clone } = L;
const CA = require('./families/core-a');
const CB = require('./families/core-b');
const F = require('./families/b7-35');
const meta = require('./meta/sitting-side-crunch.json');

const S = F.seatedLean({ lean: 30, knee: 95 });
const REF = { r: { shoulder: { plane: -5, elev: 126, axial: -125 }, elbow: { flex: 136 }, wrist: { pron: 35, flex: 16, dev: -20 }, sc: { protract: -2, elevate: 2 } } };
REF.l = clone(REF.r);
function arms(p) {
  for (const s of ['r', 'l']) {
    const cr = CB.cradle(p, { side: s, elbowAnt: -2, elbowOut: 18, guess: REF[s], ref: REF[s] }); delete cr.__cost; REF[s] = CB.armOf(cr, s);
    for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) p.ch[`${j}_${s}`] = clone(cr.ch[`${j}_${s}`]);
  }
  return p;
}
const sit = arms(S.turn(S.base, 0, { neckFlex: 8 }));
// side s at progress f: trunk side bend + turn toward s, knee s drawn up (foot released)
function crunch(s, f) {
  const sg = s === 'r' ? 1 : -1;
  let p = S.turn(S.base, 22 * f * sg, { lat: 28 * f * sg, neckFlex: 8 + 6 * f });
  for (const j of ['spine_t12', 'spine_t6']) p.ch[j].flex = F.r3((p.ch[j].flex || 0) + 5 * f);
  p = arms(p);
  const h0 = S.base.ch[`hip_${s}`], k0 = S.base.ch[`knee_${s}`];
  p.ch[`hip_${s}`] = { flex: F.r3(h0.flex + 38 * f), abd: F.r3(h0.abd + 8 * f), rot: F.r3(h0.rot) };
  p.ch[`knee_${s}`] = { flex: F.r3(k0.flex + 28 * f) };
  p.ch[`ankle_${s}`] = { dorsi: F.r3(S.base.ch[`ankle_${s}`].dorsi + 5 * f) };
  p.ik[`leg_${s}`].weight = f > 0 ? 0 : 1;
  return p;
}
const poses = { sit };
for (const s of ['r', 'l']) {
  const off = clone(sit); off.ik[`leg_${s}`].weight = 0; poses[`${s}Off`] = off;
  poses[`${s}1`] = crunch(s, 0.3); poses[`${s}2`] = crunch(s, 0.7); poses[`${s}3`] = crunch(s, 1); poses[`${s}4`] = crunch(s, 1.04);
}
const keyframes = [[0, 'sit'], [0.8, 'sit']];
let t = 0.8;
for (const s of ['r', 'l', 'r', 'l']) {
  keyframes.push([t + 0.08, `${s}Off`], [t + 0.35, `${s}1`], [t + 0.7, `${s}2`], [t + 1.0, `${s}3`], [t + 1.3, `${s}4`], [t + 1.65, `${s}2`], [t + 1.95, `${s}1`], [t + 2.15, `${s}Off`], [t + 2.25, 'sit']);
  t += 2.25;
}
keyframes.push([10.2, 'sit']);
const ex = F.mod(meta, poses, F.kf(keyframes), S.contacts);
F.setMeasure(ex, 'hipFlexion', 4, 4);
const rep = CA.scan(ex, { feet: (W) => CA.minOf(W, ['foot_r', 'foot_l']) });
const Wt = L.fk(poses.r4, S.contacts), Ws = L.fk(sit, S.contacts);
const gap = V.len(V.sub(Wt.elbow_r.p, Wt.knee_r.p)), gap0 = V.len(V.sub(Ws.elbow_r.p, Ws.knee_r.p));
const lat = (p) => p.ch.spine_l5.latFlex + p.ch.spine_t12.latFlex + p.ch.spine_t6.latFlex;
console.log('  elbow-knee', gap0.toFixed(1), '->', gap.toFixed(1));
F.setKin(ex, 'Trunk side bend', `Leaned back ${F.deg(V.angle(V.sub(Ws.neck_c7.p, Ws.pelvis.p), [0, 1, 0]))}, upright sideways`, `${F.deg(lat(poses.r4))} side bend with ${F.deg(22)} turn toward the knee`);
F.setKin(ex, 'Knee drive', `Feet flat, hips ${F.deg(S.base.ch.hip_r.flex)}`, `Hip ${F.deg(poses.r4.ch.hip_r.flex)}; elbow and knee ${Math.round(gap)} cm apart (from ${Math.round(gap0)} cm)`);
F.setKin(ex, 'Arms', 'Fingertips behind the head, elbows wide', 'Unchanged; the elbow travels with the trunk');
F.setKin(ex, 'Tempo', 'Sit 0.8 s', 'About 1 s in, 0.3 s squeeze, 0.9 s out per side, two per side');
F.report('sitting-side-crunch', ex, rep, [gap > gap0 - 8 && 'elbow and knee barely approach']);
