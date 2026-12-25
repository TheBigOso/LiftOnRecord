// Lying Ab Press: supine on a
// mat with the hips and knees at about 90 degrees (tabletop), arms resting by the sides. Curl the head and shoulders up
// and press both palms into the fronts of the thighs just above the knees while the thighs press back into the hands
// (an isometric push that keeps the abdominals braced), hold, release and lower. The pelvis stays on the mat and the legs
// hold the tabletop. Bilateral. Lying base from core-a; tabletop legs from b6-13 legsBent; arms solved onto the thighs.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const CA = require('./families/core-a');
const B6 = require('./families/b6-13');
const F = require('./families/b7-35');
const meta = require('./meta/lying-ab-press.json');

const B = CA.lie({ kneeFlex: 0 });
const lie0 = B6.legsBent(B.pose, 88, 90, { dorsi: -15 });
const NECK0 = r1(lie0.ch.neck_c7.flex + lie0.ch.head_c1.flex);
// arms resting by the sides on the mat
function armsDown(p) {
  const W = L.fk(p);
  for (const s of ['r', 'l']) {
    const S = W[`shoulder_${s}`].p, sg = s === 'r' ? 1 : -1, d = L.reach(8);
    const tgt = [S[0] + Math.sqrt(Math.max(1, d * d - (S[1] - 4) ** 2 - 36)), 4, S[2] + 6 * sg];
    p = F.strip(F.armTo(p, s, tgt, { guess: { plane: 20, elev: 15, axial: 0, flex: 8 }, wrist: { pron: 0, flex: 0, dev: 0 }, extra: (Wx) => CA.ARM_IDS(s).map((id) => Math.min(0, CA.bottomOf(Wx, id) - 0.3) * 3) }));
  }
  return p;
}
// palms on the front of the thighs, a hand-width above the knees
let G = null;
function press(p, push = 0) {
  const W = L.fk(p);
  for (const s of ['r', 'l']) {
    const k = W[`knee_${s}`].p, h = W[`hip_${s}`].p, along = V.add(k, V.scale(V.sub(h, k), 0.18));
    const front = V.norm(V.sub([W.shoulder_r.p[0], k[1], k[2]], [k[0], k[1], k[2]])); // toward the shoulders (the thigh front faces the chest)
    const tgt = V.add(along, V.add(V.scale(front, 9 - push), [0, 2, 0]));
    p = F.armTo(p, s, tgt, { guess: G ? G[s] : { plane: 85, elev: 55, axial: 0, flex: 20 }, wrist: { pron: 0, flex: -35, dev: 0 } });
    G = Object.assign(G || {}, { [s]: F.armOf(p, s) }); F.strip(p);
  }
  return p;
}
function body(k) {
  const p = CA.spine(clone(lie0), lie0, { l5: k.l5 || 0, t12: k.t12 || 0, t6: k.t6 || 0 });
  CA.neck(p, k.neck == null ? NECK0 : k.neck);
  return k.arms === 'down' ? armsDown(p) : press(p, k.push || 0);
}
const curl = { l5: 2, t12: 18, t6: 14, neck: 28 };
const poses = {
  rest: body({ arms: 'down' }),
  peel: body({ l5: 0.5, t12: 6, t6: 8, neck: 20 }),
  top: body(curl),
  pr1: body(Object.assign({}, curl, { push: 1.2, t12: 18.5 })),
  pr2: body(Object.assign({}, curl, { push: 0.6, t12: 18.3 })),
  down: body({ l5: 0.5, t12: 5, t6: 6, neck: 18 }),
};
const keyframes = [[0, 'rest'], [0.8, 'rest'], [1.3, 'peel'], [1.9, 'top'], [2.4, 'pr1'], [3.4, 'pr2'], [3.9, 'pr1'], [4.4, 'top'], [5.1, 'down'], [5.6, 'rest'], [6.4, 'rest']];
const ex = F.mod(meta, poses, F.kf(keyframes), []);
F.setMeasure(ex, 'trunkFlexion', 3, 3);
const rep = CA.scan(ex, { pelvis: (W) => CA.minOf(W, ['buttock_r', 'pelvis']), thighs: (W) => B6.lowPt(W, 'thigh_r')[1] });
const Wt = L.fk(poses.pr1), Wr = L.fk(poses.rest);
const handGap = Math.min(...['r', 'l'].map((s) => V.len(V.sub(Wt[`wrist_${s}`].p, Wt[`knee_${s}`].p))));
F.setKin(ex, 'Upper trunk curl', `${F.deg(CA.upperFromFloor(Wr))} (resting)`, `${F.deg(CA.upperFromFloor(Wt))}, shoulder blades off the mat`);
F.setKin(ex, 'Hands on thighs', 'Arms by the sides on the mat', `Palms on the thighs, wrists ${Math.round(handGap)} cm from the knees, pressing`);
F.setKin(ex, 'Legs', `Tabletop: hips ${F.deg(lie0.ch.hip_r.flex)}, knees ${F.deg(CA.kneeOf(Wr, 'r'))}`, 'Unchanged (thighs press back into the hands)');
F.setKin(ex, 'Tempo', 'Rest 0.8 s', 'About 1.1 s up, 2 s press, 1.7 s down');
F.report('lying-ab-press', ex, rep);
