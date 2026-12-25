// Resistance Band Anti Rotation Dead Bug: lying on
// the back on a mat beside a rack, hips and knees at 90 degrees, both hands together on a band held straight above the
// chest; the band is looped round the rack upright on the right at hand height, so it pulls the arms toward the rack and
// the trunk must resist the turn. The legs take turns reaching long toward the floor (left, then right) and returning;
// the arms stay still. Trunk and leg motion are the authored dead bug (src/exercises/dead-bug.json, built by its author);
// here every pose gets both arms straight up with the hands together on the band (right arm solved, left mirrored).
// authoredSide 'right' (band on the right).
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/b3-shoulders');
const Z = require('./families/b8-35');
const B5 = require('./families/b5-bandpush');
const meta = require('./meta/resistance-band-anti-rotation-dead-bug.json');
const src = require('../src/exercises/dead-bug.json');

const contacts = clone(src.contacts || []), poses = {}, err = {};
const W0s = L.fk(src.poses.top, contacts), S = W0s.shoulder_r.p;
const T = [r1(S[0] - 7), r1(S[1] + 44), 4];
let g = { plane: 80, elev: 90, axial: 0, flex: 8, pron: 90 };
for (const [name, p] of Object.entries(src.poses)) {
  const q = F.solveArm(p, { wrist: T, palm: [0, 0, -1], wPalm: 3, guess: g });
  err[name] = q.__err.wrist; g = F.armGuess(q); F.mirrorArm(q); q.ch.sc_r = { protract: 10, elevate: 0 }; q.ch.sc_l = clone(q.ch.sc_r);
  poses[name] = q;
}
const RK = Z.rackSide([T[0], T[1], 85]), A = RK.anchor;
const W0 = L.fk(poses.top, contacts), WN = L.fk(poses.holdA, contacts);
Z.finish(meta, contacts, poses, clone(src.keyframes), [clone(src.props.find((p) => p.kind === 'mat')), RK.rack, B5.bandTwoHand({ anchor: A, color: B5.COLOR.medium })], {
  planted: [], ctx: { W0, WN, p0: poses.top, pN: poses.holdA, err },
  bandWhere: `looped round the rack upright on the right at ${A[1]} cm (hand height)`,
  text: { 'Hip flexion': [`${Z.d0(poses.top.ch.hip_l.flex)} (knees over the hips)`, `${Z.d0(poses.holdA.ch.hip_l.flex)} on the reaching leg`], 'Trunk rotation': ['None', 'None (the trunk resists the band)'] },
});
