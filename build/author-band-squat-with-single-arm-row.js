// Band Squat with Single Arm Row: facing a rack,
// feet shoulder width (planted leg contacts), the band looped round the upright at chest height in line with the right
// shoulder; the right hand holds it with the arm long toward the anchor, the left hand on the hip. Squat down and stand up
// with the right arm staying long toward the band, then row the right elbow back past the ribs (forearm in line with the
// band) and reach long again. Squat body: the authored bodyweight squat (src/exercises/bodyweight-squat.json, built by its
// author); the right arm is re-solved toward the anchor on every squat pose, the left hand placed on the hip, and the row
// keys solved on the standing pose (b8-35 rowKeys). authoredSide 'right' (row arm).
const L = require('./lib');
const { V, r1, clone } = L;
const G = require('./families/b6-10');
const S2 = require('./families/b4-shoulders2');
const Z = require('./families/b8-35');
const meta = require('./meta/band-squat-with-single-arm-row.json');
const src = require('../src/exercises/bodyweight-squat.json');

const contacts = clone(src.contacts), P = Z.ph(meta), poses = {};
const Ws = L.fk(src.poses.stand, contacts), S0 = Ws.shoulder_r.p;
const RK = Z.rackFront([r1(S0[0] + 100), r1(S0[1] - 18), r1(S0[2])]), A = RK.anchor;
const g0 = { plane: 80, elev: 80, axial: 0, flex: 5, pron: 90 };
const err = {};
for (const [n, p0] of Object.entries(src.poses)) {
  const p = S2.leftOnHip(clone(p0)); p.ch.neck_c7 = { rot: 0, flex: 0 }; p.ch.head_c1 = { rot: 0, flex: 4 };
  const W = L.fk(p, contacts), u = V.norm(V.sub(A, W.shoulder_r.p));
  const q = Z.rowKeys(p, contacts, 'r', { U0: u, U1: u, anchor: A, FS: [0], guess: g0 })[0];
  err[n] = q.__e.wrist; poses[n] = q;
}
const rk = Z.rowKeys(poses.stand, contacts, 'r', { U1: V.norm([-0.45, -0.86, 0.24]), anchor: A, guess: g0, sc: (f) => ({ protract: r1(8 - 22 * Z.ease(f)), elevate: 0 }) });
err.row = rk.map((k) => k.__e.wrist);
rk.forEach((k, i) => { if (i) poses[`row${i}`] = k; });
const N = rk.length - 1, FS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const rowKf = FS.map((f, i) => ({ t: +(P.row[0] + (P.row[1] - P.row[0]) * G.inv(f)).toFixed(3), pose: i ? `row${i}` : 'stand' }));
const backKf = FS.slice().reverse().map((f, i) => ({ t: +(P.reach[0] + (P.reach[1] - P.reach[0]) * G.inv(1 - f)).toFixed(3), pose: N - i ? `row${N - i}` : 'stand' }));
const kf = Z.joinKf([{ t: 0, pose: 'stand' }], Z.retime(src.keyframes, 0.8, 2.8, P.lower[0], P.lower[1]), Z.retime(src.keyframes, 2.8, 3.2, P.bottom[0], P.bottom[1]), Z.retime(src.keyframes, 3.2, 4.4, P.rise[0], P.rise[1]), rowKf, backKf, [{ t: meta.timeline.duration, pose: 'stand' }]);
Z.cleanE(poses);
const W0 = L.fk(poses.stand, contacts), WN = L.fk(poses[`row${N}`], contacts), Wb = L.fk(poses.bottom, contacts);
Z.finish(meta, contacts, poses, kf, [RK.rack, ...Z.bands(A)], {
  ctx: { W0, WN, err },
  bandWhere: `looped round the rack upright ${r1(A[0] - S0[0])} cm in front of the right shoulder at ${A[1]} cm`,
  text: { 'Knee flexion': [Z.d0(require('./families/hips').kneeOf(W0, 'r')), `${Z.d0(require('./families/hips').kneeOf(Wb, 'r'))} at the bottom of the squat`] },
});
