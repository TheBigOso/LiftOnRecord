// Dumbbell Standing Driver:
// standing tall, feet hip width (planted), knees soft. One dumbbell is held by its ends in both hands (attach.with),
// arms long in front at shoulder height. The dumbbell turns like a steering wheel about a quarter turn to the right (left
// hand up, right hand down), back through level, a quarter turn to the left, and back to level; the arms stay at shoulder
// height and the trunk stays square. Bilateral.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const G = require('./families/b6-06');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-standing-driver.json');
const ID = meta.exercise.id;

const LEN = 28, GAP = 23, TURN = +(process.env.TURN || 75), REACH = +(process.env.REACH || 57);
const base = F.standing({ stance: 12, knee: 6 });
base.pose.ch.sc_r = base.pose.ch.sc_l = { protract: 8, elevate: 4 };
const W0 = L.fk(base.pose, base.contacts), mid = V.scale(V.add(W0.shoulder_r.p, W0.shoulder_l.p), 0.5);
const C = V.add(mid, [REACH, -4, 0]);
let prev = null;
const poses = {}, err = {};
const at = (phi) => { const a = phi * B.D2R, ax = [0, -Math.sin(a), Math.cos(a)], up = [0, Math.cos(a), Math.sin(a)]; const q = B.wheelKey(base.pose, C, ax, up, prev, { gap: GAP }); prev = q; return q; };
const seq = [['c0', 0], ['r1', TURN / 3], ['r2', (2 * TURN) / 3], ['r3', TURN], ['b2', (2 * TURN) / 3], ['b1', TURN / 3], ['l1', -TURN / 3], ['l2', (-2 * TURN) / 3], ['l3', -TURN]];
for (const [nm, phi] of seq) { const q = at(phi); err[nm] = [q.__err, +q.__cost.toFixed(3)]; poses[nm] = G.strip(q); }
prev = poses.l3; for (const [nm, phi] of [['m2', (-2 * TURN) / 3], ['m1', -TURN / 3]]) { const q = at(phi); err[nm] = [q.__err, +q.__cost.toFixed(3)]; poses[nm] = G.strip(q); }
const kf = B.seqFrames(meta, [['setup', []], ['turnR', ['r1', 'r2', 'r3']], ['backC', ['b2', 'b1', 'c0']], ['turnL', ['l1', 'l2', 'l3']], ['back', ['m2', 'm1', 'c0']]], 'c0');
const ex = H.module_(meta, base.contacts, poses, kf);
ex.props = [{ id: 'db', kind: 'dumbbell', size: [LEN, 11, 11], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' } }];
let clr = { d: 1e9 }, gap = [1e9, -1e9];
const tl = L.R.buildTimeline(ex);
for (let i = 0; i <= 300; i++) { const t = (i / 300) * tl.duration, W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts); const c = B.wheelClear(W, LEN); if (c.d < clr.d) clr = { d: +c.d.toFixed(2), what: c.what, t: +t.toFixed(2) }; const g = G.gapOf(W); gap = [Math.min(gap[0], g), Math.max(gap[1], g)]; }
const Wc = L.fk(poses.c0, base.contacts), Wr = L.fk(poses.r3, base.contacts);
const tilt = (W) => { const d = V.sub(G.gripPt(W, 'r'), G.gripPt(W, 'l')); return Math.atan2(-d[1], d[2]) / B.D2R; };
B.kin(ex, {
  'Shoulder flexion': [`${B.deg(B.humElev(Wc))}, hands at shoulder height`, 'Held through the turns'],
  'Dumbbell turn': ['Level', `${B.deg(tilt(Wr))} to each side`],
  'Elbow flexion': [B.deg(B.elbowAng(Wc)), `${B.deg(B.elbowAng(Wr, 'r'))} / ${B.deg(B.elbowAng(Wr, 'l'))} (right / left) at the right turn`],
  Trunk: ['Upright, square', 'Unchanged'],
  Tempo: ['Hold 0.6 s', 'About 1.2 s to each side, 1.0 s back to level'],
});
B.fitMeasure(ex);
B.finish(ID, ex, { extra: [clr.d < -0.3 && `dumbbell clearance ${JSON.stringify(clr)}`, gap[1] - gap[0] > 1.5 && `grip gap varies ${gap}`], log: { err, clr, gap: gap.map(r1) } });
