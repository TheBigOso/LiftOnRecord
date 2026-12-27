// Frog Tuck Crunch:
// supine on a mat, fingertips
// behind the head, elbows wide, shoulders curled just off the mat, legs long and hovering a hand's width above the mat
// with the heels together. Pull the knees in toward the chest with the knees opening out (hips flexed, abducted and
// turned out, heels together: the frog) while the upper trunk curls up to meet them, then press the legs back out long
// and lower the curl a little. The pelvis stays on the mat. Bilateral. Lying base and cradle from core-a / core-b (as
// author-frog-crunch.js), frog legs from b6-19 frogLeg.
const L = require('./lib');
const { V, r1, clone } = L;
const CA = require('./families/core-a');
const CB = require('./families/core-b');
const B9 = require('./families/b6-19');
const F = require('./families/b7-35');
const meta = require('./meta/frog-crunch-2.json');

const B = CA.lie({ kneeFlex: 0, headRest: 'hands' });
const lie = B.pose, NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
let ARM = null;
function body(k) {
  const p = CA.spine(clone(lie), lie, { l5: k.l5 || 0, t12: k.t12 || 0, t6: k.t6 || 0 });
  CA.neck(p, k.neck == null ? NECK0 : k.neck);
  let q = CB.cradle(p, { floor: k.floor ? 0.2 : 1.0, elbowAnt: -3, elbowOut: 20, guess: ARM, ref: k.floor ? ARM : null });
  ARM = CB.armOf(q, 'r'); delete q.__cost;
  if (k.tuck == null) q = CA.setLegs(q, { heel: k.heel, knee: 3, dorsi: -20, abd: -2 });
  else {
    const u = k.tuck;
    for (const s of ['r', 'l']) q = B9.frogLeg(q, s, { F: r1(20 + 85 * u), K: r1(20 + 95 * u), A: r1(8 + 22 * u), heelZ: 5, dorsi: -20 });
  }
  return q;
}
const seed = body({ t12: 20, t6: 16, l5: 2, neck: 30, heel: 12 });
const poses = {
  lie: body({ floor: true, heel: 0.2 }),
  hollow: body({ l5: 0.5, t12: 8, t6: 10, neck: 24, heel: 12 }),
  t1: body({ l5: 1, t12: 12, t6: 12, neck: 26, tuck: 0.35 }),
  t2: body({ l5: 1.5, t12: 17, t6: 14, neck: 28, tuck: 0.7 }),
  tuck: body({ l5: 2, t12: 21, t6: 16, neck: 30, tuck: 1 }),
  tuckHold: body({ l5: 2.2, t12: 21.5, t6: 16.5, neck: 30, tuck: 1.03 }),
};
const keyframes = [[0, 'lie'], [0.6, 'lie'], [1.2, 'hollow']];
let t = 1.2;
for (let i = 0; i < 2; i++) { keyframes.push([t + 0.35, 't1'], [t + 0.7, 't2'], [t + 1.0, 'tuck'], [t + 1.35, 'tuckHold'], [t + 1.75, 't2'], [t + 2.1, 't1'], [t + 2.5, 'hollow']); t += 2.5; }
keyframes.push([t + 0.7, 'lie'], [7.0, 'lie']);
const ex = F.mod(meta, poses, F.kf(keyframes), []);
F.setMeasure(ex, 'hipFlexion', 4, 4);
const rep = CA.scan(ex, { pelvis: (W) => CA.minOf(W, ['buttock_r', 'pelvis']), feet: (W) => CA.minOf(W, ['foot_r', 'calf_r']), knees: (W) => V.len(V.sub(W.knee_r.p, W.knee_l.p)) });
const Wh = L.fk(poses.hollow), Wt = L.fk(poses.tuckHold), pk = poses.tuckHold;
F.setKin(ex, 'Upper trunk curl', `${F.deg(CA.upperFromFloor(Wh))} (shoulders just off the mat)`, `${F.deg(CA.upperFromFloor(Wt))} at the tuck`);
F.setKin(ex, 'Hips and knees', `Legs long, heels ${r1(CA.minOf(Wh, ['foot_r', 'calf_r']))} cm off the mat`, `Hips ${F.deg(pk.ch.hip_r.flex)} flexed, ${F.deg(pk.ch.hip_r.abd)} abducted; knees ${F.deg(CA.kneeOf(Wt, 'r'))}, ${Math.round(V.len(V.sub(Wt.knee_r.p, Wt.knee_l.p)))} cm apart, heels together`);
F.setKin(ex, 'Pelvis', 'On the mat', 'Stays on the mat');
F.setKin(ex, 'Tempo', 'Lie 0.6 s, set 0.6 s', 'About 1 s in, 0.35 s squeeze, 1.15 s out, two reps');
F.report('frog-crunch-2', ex, rep, [rep.feet[0] < 0.5 && 'feet touch the mat during the reps' && false]);
