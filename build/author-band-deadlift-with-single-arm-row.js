// Band Deadlift with Single Arm Row: standing on a
// band under each foot (anchorJoint toe_r / toe_l), feet hip width, a band end in each hand in front of the thighs. Hinge
// with a long back (Romanian deadlift) until the trunk is well forward, hold the hinge and row the right elbow up and back
// past the ribs (forearm in line with the band to the right foot), lower the arm, then stand up. Hinge body and hanging arms
// are the authored dumbbell Romanian deadlift (src/exercises/dumbbell-romanian-deadlift.json, built by its author); the
// row keys are solved on its bottom pose (b8-35 rowKeys). authoredSide 'right' (row arm).
const L = require('./lib');
const { V, clone } = L;
const Z = require('./families/b8-35');
const B5 = require('./families/b5-bandpush');
const meta = require('./meta/band-deadlift-with-single-arm-row.json');
const src = require('../src/exercises/dumbbell-romanian-deadlift.json');

const contacts = clone(src.contacts), poses = clone(src.poses), P = Z.ph(meta);
const bottom = poses.h7, Wb = L.fk(bottom, contacts);
const tAx = V.norm(V.sub(Wb.neck_c7.p, Wb.pelvis.p));
const U1 = V.norm(V.add(V.add(V.scale(tAx, -0.8), [0, 0.35, 0]), [0, 0, 0.22]));
const rk = Z.rowKeys(bottom, contacts, 'r', { U1, anchor: (W) => W.toe_r.p, palm0: [0, 0, -1], guess: { plane: 80, elev: 30, axial: 0, flex: 5, pron: 90 }, sc: (f) => ({ protract: L.r1(8 - 20 * Z.ease(f)), elevate: 0 }) });
const err = rk.map((k) => k.__e.wrist);
rk.forEach((k, i) => { if (i) poses[`row${i}`] = k; });
const N = rk.length - 1, FS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const rowKf = FS.map((f, i) => ({ t: +(P.row[0] + (P.row[1] - P.row[0]) * require('./families/b6-10').inv(f)).toFixed(3), pose: i ? `row${i}` : 'h7' }));
const backKf = FS.slice().reverse().map((f, i) => ({ t: +(P.reach[0] + (P.reach[1] - P.reach[0]) * require('./families/b6-10').inv(1 - f)).toFixed(3), pose: N - i ? `row${N - i}` : 'h7' }));
const kf = Z.joinKf([{ t: 0, pose: 'h0' }], Z.retime(src.keyframes, 0.8, 3.0, P.lower[0], P.lower[1]), rowKf, backKf, Z.retime(src.keyframes, 3.3, 4.6, P.rise[0], P.rise[1]), [{ t: meta.timeline.duration, pose: 'h0' }]);
delete poses.settle;
Z.cleanE(poses);
const W0 = L.fk(poses.h0, contacts), WN = L.fk(poses[`row${N}`], contacts);
Z.finish(meta, contacts, poses, kf, B5.bandProps({ anchorJoint: 'toe_r', sides: ['r', 'l'], color: B5.COLOR.medium }), {
  skip: /^(hand|thumb|forearm)_[rl]$|^(foot|toe)_[rl]$/, ctx: { W0, WN, err },
  bandWhere: 'one under each foot (ball of the foot)',
  text: { 'Hip flexion': [`${Z.d0(poses.h0.ch.hip_r.flex)} standing`, `${Z.d0(bottom.ch.hip_r.flex)} at the bottom of the hinge`], Trunk: [`${Z.d0(Z.trunkV(W0))} from vertical`, `${Z.d0(Z.trunkV(Wb))} from vertical, held through the row`] },
});
