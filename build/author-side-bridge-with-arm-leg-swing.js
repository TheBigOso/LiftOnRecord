// Side Bridge with Arm Leg Swing:
// forearm side bridge on the right elbow, feet stacked; the top (left) arm reaches up and the top leg lifts a little,
// then arm and leg swing forward together and back behind the body line, twice, and return to the middle; the hips stay
// high and still. Side plank solve (root, supporting forearm and feet contacts) copied from author-side-plank-raise.js; the
// top leg hands over to FK on an identical key as there.
const B = require('./families/b8-53');
const { r1, clone, dg, L } = B;
const meta = B.meta('side-bridge-with-arm-leg-swing');
const S = B.src('side-plank-raise'), P = S.poses, C = S.contacts;
const off = P.off, ABD = 14;
const key = (hip, arm) => { const p = clone(off); p.ch.hip_l = { flex: r1(hip), abd: ABD, rot: 0 }; p.ch.knee_l = { flex: 3 }; p.ch.ankle_l = { dorsi: -20 };
  p.ch.shoulder_l = { plane: r1(arm[0]), elev: r1(arm[1]), axial: 0 }; p.ch.elbow_l = { flex: 6 }; p.ch.wrist_l = { pron: 0, flex: 0, dev: 0 }; p.ch.sc_l = { protract: 4, elevate: 4 }; return p; };
const UP = [0, 90], FWD = [72, 98], BACK = [-42, 82];
const lerpA = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
const poses = { hold: P.hold, off: P.off, lift: key(-1, lerpA([140, 49], UP, 0.5)), mid: key(0, UP), f5: key(18, lerpA(UP, FWD, 0.5)), f: key(36, FWD), b5: key(-8, lerpA(UP, BACK, 0.5)), b: key(-16, BACK) };
poses.lift.ch.hip_l.abd = 5;
const list = [['hold', 'setup', 0], ['hold', 'setup', 0.3], ['off', 'setup', 0.36], ['lift', 'setup', 0.65], ['mid', 'setup', 1],
  ['f5', 'fwd1', 0.45], ['f', 'fwd1', 1], ['mid', 'back1', 0.45], ['b5', 'back1', 0.7], ['b', 'back1', 1],
  ['mid', 'fwd2', 0.4], ['f5', 'fwd2', 0.65], ['f', 'fwd2', 1], ['mid', 'back2', 0.45], ['b5', 'back2', 0.7], ['b', 'back2', 1],
  ['b5', 'hold', 0.25], ['mid', 'hold', 0.5], ['lift', 'hold', 0.75], ['off', 'hold', 0.93], ['hold', 'hold', 1], ['hold', 'end']];
const dd = new Map(); for (const e of list) dd.set(`${e[1]}:${e[2]}`, e);
const ex = B.build(meta, { contacts: C, poses, list: [...dd.values()], props: S.props });
const AG = require('./families/b6-20');
let gap = 1e9; for (const n of ['f', 'b', 'mid']) { const Wn = L.fk(poses[n], C); gap = Math.min(gap, AG.shapeGap(Wn, ['hand_l', 'forearm_l'], ['head', 'thigh_l', 'quad_l', 'shank_l', 'thigh_r', 'chest', 'ribcage']).d, AG.shapeGap(Wn, ['upperarm_l'], ['head']).d); }
const fmin = B.minOver(ex, ['foot_l', 'shank_l'], (pz) => pz.ik.leg_l.weight < 0.02 && pz.ch.hip_l.abd > 8);
const W = L.fk(P.hold, C), line = B.V.angle(B.V.sub(W.neck_c7.p, W.pelvis.p), B.V.sub(W.pelvis.p, W.ankle_r.p));
B.finish(ex, { kinRows: {
  'Body line': [`Head to bottom foot within ${dg(line)} of straight`, 'Unchanged: forearm and bottom foot planted, root fixed'],
  'Top leg': ['Stacked on the bottom foot', `Lifted ${dg(ABD)}, swings from ${dg(36)} forward to ${dg(16)} back`],
  'Top arm': ['Hand on the hip', `Reaches up, swings ${dg(FWD[0])} forward and ${dg(-BACK[0])} back with the leg`],
  Tempo: ['Side bridge 0.8 s', '1 s per swing, four swings, 1 s back to the stack'],
}, extra: [[gap > 0, `top arm hits the body (${gap})`], [fmin > 1, `top foot drops to the floor (${r1(fmin)})`]] });
console.log('  arm gap', gap, 'foot min', r1(fmin));
