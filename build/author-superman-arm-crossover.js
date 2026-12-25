// Superman Arm Crossover: prone
// on a mat, arms overhead. Lift into the superman (chest, arms and legs off the mat), then sweep the straight arms in and
// cross them overhead, right over left, open a little, cross left over right, twice each, open and lower. Bilateral.
// Prone base and superman lift from author-around-the-world-superman.js (superman family); the arms cross at the
// wrists with the top arm a hand's depth higher (b7-26 armArmGap keeps the forearms and hands apart).
const B = require('./families/b8-53');
const { r1, clone, dg, R, rig } = B;
const AG = require('./families/b7-26');
const meta = B.meta('superman-arm-crossover');
const S = B.src('around-the-world-superman');
const rest = S.poses.rest, up50 = S.poses.up50, a0 = S.poses.a0;
const TOP = { plane: 140, elev: 153 }, LOW = { plane: 129, elev: 139 };
const arms = (r, l) => { const p = clone(a0); p.ch.shoulder_r = { plane: r.plane, elev: r.elev, axial: 0 }; p.ch.shoulder_l = { plane: l.plane, elev: l.elev, axial: 0 }; return p; };
const mid = (a, b) => ({ plane: (a.plane + b.plane) / 2, elev: (a.elev + b.elev) / 2 });
const OPEN = { plane: 104, elev: 148 };   // arms in a little from shoulder width, between crossings
const poses = { rest, up50, a0, xr: arms(TOP, LOW), xl: arms(LOW, TOP), op: arms(OPEN, OPEN), xr50: arms(mid(TOP, OPEN), mid(LOW, OPEN)), xl50: arms(mid(LOW, OPEN), mid(TOP, OPEN)) };
const cross = (ph, a, b) => [[`${a}50`, ph, 0.45], [a, ph, 0.8], [a, ph, 1]];
const list = [['rest', 'setup', 0], ['rest', 'setup', 1], ['up50', 'lift', 0.45], ['a0', 'lift', 1],
  ...cross('crossR', 'xr'), ['op', 'crossL', 0.3], ...cross('crossL', 'xl').slice(1), ['op', 'crossR2', 0.3], ...cross('crossR2', 'xr').slice(1), ['op', 'crossL2', 0.3], ...cross('crossL2', 'xl').slice(1),
  ['a0', 'open', 1], ['up50', 'lower', 0.45], ['rest', 'lower', 1], ['rest', 'end']];
const ex = B.build(meta, { contacts: [], poses, list, props: S.props });
let gap = 1e9, handLow = 1e9; const tl = R.buildTimeline(ex);
for (let i = 0; i <= 400; i++) { const t = (i / 400) * tl.duration; if (t < 1.6 || t > 5.4) continue; const W = R.evalPose(rig, tl.pose(t), ex.contacts); gap = Math.min(gap, AG.armArmGap(W)); handLow = Math.min(handLow, B.H.bottomOf(W, 'hand_r'), B.H.bottomOf(W, 'hand_l')); }
const Wx = B.L.fk(poses.xr);
B.finish(ex, { kinRows: {
  'Trunk extension': ['Chest on the mat', `Spine extension ${dg(-a0.ch.spine_l5.flex - a0.ch.spine_t12.flex - a0.ch.spine_t6.flex)} in total, held through the crossovers`],
  'Hip extension': [`Hips ${dg(rest.ch.hip_r.flex)}`, `${dg(rest.ch.hip_r.flex - a0.ch.hip_r.flex)} lift, held`],
  Arms: ['Overhead on the mat', `Crossed at the wrists: top hand ${r1(Wx.wrist_r.p[1] - Wx.wrist_l.p[1])} cm above the lower one; hands at least ${r1(handLow)} cm off the mat`],
  Tempo: ['Lying 0.8 s, 0.8 s lift', '0.8 s per crossover, four crossovers'],
}, extra: [[gap > 0, `arms collide (gap ${r1(gap)})`], [handLow > 1, `hands touch the mat (${r1(handLow)})`]] });
console.log('  arm gap', r1(gap), 'hand low', r1(handLow));
