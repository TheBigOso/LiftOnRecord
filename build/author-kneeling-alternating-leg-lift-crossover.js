// Kneeling Alternating Leg Lift Crossover:
// on all fours, the right leg straightens and lifts back to about hip height, sweeps across behind the left
// leg (hip adduction of the straight leg) and back out, then bends and sets the knee down; then the left. Bilateral.
// All-fours base and straight-leg kick from author-straight-leg-kickback-kneeling.js; the left side is the mirror.
const B = require('./families/b8-53');
const { r1, clone, dg, L, R, rig } = B;
const meta = B.meta('kneeling-alternating-leg-lift-crossover');
const S = B.src('straight-leg-kickback-kneeling'), P = S.poses, C = S.contacts;
const top = clone(P.top); top.ch.hip_r.flex = -10;   // to about hip height
const ADD = -22;
const across = (f) => { const p = clone(top); p.ch.hip_r = { flex: r1(-10 + 5 * f), abd: r1(ADD * f), rot: 0 }; return p; };
const R_ = { fours: P.fours, peel: P.peel, k1: P.k1, k2: P.k2, k3: P.k3, top, x5: across(0.55), x: across(1), near: P.near };
const poses = {};
for (const [k, p] of Object.entries(R_)) { poses[k === 'fours' ? 'fours' : `r_${k}`] = p; if (k !== 'fours') poses[`l_${k}`] = B.mirror(p); }
const side = (s, U, X, D) => [[`${s}_peel`, U, 0.12], [`${s}_k1`, U, 0.4], [`${s}_k2`, U, 0.62], [`${s}_k3`, U, 0.82], [`${s}_top`, U, 1],
  [`${s}_x5`, X, 0.25], [`${s}_x`, X, 0.5], [`${s}_x5`, X, 0.75], [`${s}_top`, X, 1], [`${s}_k3`, D, 0.2], [`${s}_k2`, D, 0.45], [`${s}_k1`, D, 0.72], [`${s}_near`, D, 0.88], ['fours', D, 1]];
const list = [['fours', 'setup', 0], ['fours', 'setup', 1], ...side('r', 'liftR', 'crossR', 'lowerR'), ...side('l', 'liftL', 'crossL', 'lowerL'), ['fours', 'end']];
const ex = B.build(meta, { contacts: C, poses, list, props: S.props });
// free foot must clear the floor and the other leg
const shp = require('./families/b6-20');
let gap = 1e9, fmin = 1e9; const tl = R.buildTimeline(ex);
for (let i = 0; i <= 400; i++) { const t = (i / 400) * tl.duration, pz = tl.pose(t); const s = pz.ik.leg_r.weight < 0.5 ? 'r' : pz.ik.leg_l.weight < 0.5 ? 'l' : null; if (!s) continue; const o = s === 'r' ? 'l' : 'r';
  if ((pz.ch[`knee_${s}`].flex) > 40) continue; const W = R.evalPose(rig, pz, ex.contacts);
  gap = Math.min(gap, shp.shapeGap(W, [`foot_${s}`, `shank_${s}`], [`shank_${o}`, `calf_${o}`, `foot_${o}`, `thigh_${o}`]).d); fmin = Math.min(fmin, B.H.bottomOf(W, `foot_${s}`)); }
const Wx = L.fk(poses.r_x, C);
B.finish(ex, { kinRows: {
  'Hip extension': [`Hips ${dg(P.fours.ch.hip_r.flex)} on all fours`, `Straight leg lifted to hip ${dg(top.ch.hip_r.flex)} (about hip height)`],
  Crossover: ['Knees under the hips', `Adducts ${dg(-ADD)}: foot ${r1(-Wx.ankle_r.p[2])} cm across the midline, behind the support leg`],
  Trunk: ['Back flat', 'Unchanged; hands and support knee planted'],
  Tempo: ['All fours 0.6 s', '0.8 s lift, 0.8 s across and back, 0.8 s down per leg'],
}, extra: [[gap > 0.5, `legs collide (gap ${r1(gap)})`], [fmin > 1, `free foot drags (${r1(fmin)})`]] });
console.log('  leg gap', r1(gap), 'foot min', r1(fmin));
