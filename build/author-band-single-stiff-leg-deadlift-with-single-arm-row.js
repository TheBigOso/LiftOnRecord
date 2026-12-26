// Band Single Stiff Leg Deadlift with Single Arm Row:
// facing a rack with the band looped low round the upright in front, standing on the right leg (planted), the band
// handle in the left hand. Hinge at the right hip with a long back, the left leg reaching straight back, the left arm long
// toward the anchor; at the bottom row the left elbow back past the ribs (forearm in line with the band), reach long again,
// then stand up on the right leg. Hinge body is the authored single-leg Romanian deadlift (src/exercises/
// single-leg-dumbbell-romanian-deadlift.json, contralateral load, built by its author); the left-arm row keys are solved on
// its bottom pose on the mirror image (b8-35 rowKeys). authoredSide 'right' (stance leg).
const L = require('./lib');
const { V, r1, clone } = L;
const G = require('./families/b6-10');
const Z = require('./families/b8-35');
const meta = require('./meta/band-single-stiff-leg-deadlift-with-single-arm-row.json');
const src = require('../src/exercises/single-leg-dumbbell-romanian-deadlift.json');

const contacts = clone(src.contacts), poses = clone(src.poses), P = Z.ph(meta);
const bottom = poses.h7, Wb = L.fk(bottom, contacts), W0s = L.fk(poses.h0, contacts);
const RK = Z.rackFront([r1(W0s.toe_r.p[0] + 95), 22, r1(Wb.wrist_l.p[2])]), A = RK.anchor;
const tAx = V.norm(V.sub(Wb.neck_c7.p, Wb.pelvis.p));
// arm reaching toward the anchor at the bottom (one solve), then the row from there
const reach = Z.rowKeys(bottom, contacts, 'l', { U0: V.norm(V.sub(A, Wb.shoulder_l.p)), U1: V.norm(V.sub(A, Wb.shoulder_l.p)), anchor: A, FS: [0], guess: { plane: 80, elev: 60, axial: 0, flex: 5, pron: 90 } })[0];
const U1 = V.norm(V.add(V.scale(tAx, -0.4), [0, -0.88, -0.18]));
const rk = Z.rowKeys(reach, contacts, 'l', { U1, anchor: A, palm0: [0, 0, 1], guess: { plane: 80, elev: 60, axial: 0, flex: 5, pron: 90 }, sc: (f) => ({ protract: r1(8 - 20 * Z.ease(f)), elevate: 0 }) });
const err = rk.map((k) => k.__e.wrist);
// blend the left arm from its hanging position (h5..h7) toward the reach so it points at the band at the bottom
const ARM = ['shoulder_l', 'elbow_l', 'wrist_l', 'sc_l'];
const mix = (p, q, w) => { const o = clone(p); for (const j of ARM) for (const c in q.ch[j]) o.ch[j][c] = r1(p.ch[j][c] + (q.ch[j][c] - p.ch[j][c]) * w); return o; };
for (const [n, w] of [['h5', 0.35], ['h6', 0.7], ['h7', 1]]) poses[n] = mix(poses[n], rk[0], w);
rk.forEach((k, i) => { if (i) poses[`row${i}`] = k; });
const N = rk.length - 1, FS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const rowKf = FS.map((f, i) => ({ t: +(P.row[0] + (P.row[1] - P.row[0]) * G.inv(f)).toFixed(3), pose: i ? `row${i}` : 'h7' }));
const backKf = FS.slice().reverse().map((f, i) => ({ t: +(P.reach[0] + (P.reach[1] - P.reach[0]) * G.inv(1 - f)).toFixed(3), pose: N - i ? `row${N - i}` : 'h7' }));
const kf = Z.joinKf([{ t: 0, pose: 'h0' }], Z.retime(src.keyframes, 0.8, 3.0, P.lower[0], P.lower[1]), rowKf, backKf, Z.retime(src.keyframes, 3.4, 5.0, P.rise[0], P.rise[1]), [{ t: meta.timeline.duration, pose: 'h0' }]);
delete poses.settle;
Z.cleanE(poses);
const W0 = L.fk(poses.h0, contacts), WN = L.fk(poses[`row${N}`], contacts);
Z.finish(meta, contacts, poses, kf, [RK.rack, ...Z.bands(Z.mz(A), ['l'])], {
  planted: ['leg_r'], side: 'l', ctx: { W0, WN, err },
  bandWhere: `looped low round the rack upright in front at ${A[1]} cm`,
  text: { 'Hip flexion': [`${Z.d0(poses.h0.ch.hip_r.flex)} standing on the right leg`, `${Z.d0(bottom.ch.hip_r.flex)} at the bottom (right hip)`], Trunk: [`${Z.d0(Z.trunkV(W0))} from vertical`, `${Z.d0(Z.trunkV(Wb))} from vertical, held through the row`] },
});
