// Dumbbell Drive Front Raise: standing tall, feet hip width
// (planted), knees soft. One dumbbell is held by its ends in both hands (attach.with) in front of the thighs. Long arms
// raise it forward to shoulder height (knuckles turning from forward to up), then the "drive": a steering-wheel turn to the
// right, through level to the left and back to level, with the arms held at shoulder height; then a slow lowering to the
// thighs. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const G = require('./families/b6-06');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-drive-front-raise.json');
const ID = meta.exercise.id;

const LEN = 28, GAP = 23, TURN = +(process.env.TURN || 65), REACH = +(process.env.REACH || 57), E0 = +(process.env.E0 || 24), E1 = 86;
const base = F.standing({ stance: 12, knee: 6 });
const W0 = L.fk(base.pose, base.contacts), mid = V.scale(V.add(W0.shoulder_r.p, W0.shoulder_l.p), 0.5);
let prev = null;
const poses = {}, err = {};
function at(nm, el, phi, f) {
  const p = L.clone(base.pose); p.ch.sc_r = p.ch.sc_l = { protract: r1(2 + 6 * f), elevate: r1(4 * f * f) };
  const e = el * B.D2R, a = phi * B.D2R, c = V.add(mid, V.scale([Math.sin(e), -Math.cos(e), 0], REACH));
  const knuckle = [Math.cos(e), Math.sin(e), 0], ax = [0, -Math.sin(a), Math.cos(a)];
  const up = V.norm(V.add(V.scale(knuckle, Math.cos(a)), V.scale(V.cross(ax, knuckle), 0)));
  const q = B.wheelKey(p, c, ax, B.perp(up, ax), prev, { gap: GAP }); prev = q; err[nm] = [q.__err, +q.__cost.toFixed(3)]; poses[nm] = G.strip(q);
}
const N = 14;
for (let i = 0; i <= N; i++) at(`k${i}`, E0 + (E1 - E0) * (i / N), 0, i / N);
const T = (k) => (TURN * k) / 4;
for (const [nm, phi] of [['r1', T(1)], ['r2', T(2)], ['r3', T(3)], ['r4', T(4)], ['b3', T(3)], ['b2', T(2)], ['b1', T(1)], ['c1', 0], ['l1', -T(1)], ['l2', -T(2)], ['l3', -T(3)], ['l4', -T(4)], ['m3', -T(3)], ['m2', -T(2)], ['m1', -T(1)]]) at(nm, E1, phi, 1);
const kf = B.seqFrames(meta, [['setup', []], ['raise', Array.from({ length: N }, (_, i) => `k${i + 1}`)], ['turnR', ['r1', 'r2', 'r3', 'r4']], ['turnL', ['b3', 'b2', 'b1', 'c1', 'l1', 'l2', 'l3', 'l4']], ['level', ['m3', 'm2', 'm1', `k${N}`]], ['lower', Array.from({ length: N }, (_, i) => `k${N - 1 - i}`)]], 'k0');
const ex = H.module_(meta, base.contacts, poses, kf);
ex.props = [{ id: 'db', kind: 'dumbbell', size: [LEN, 11, 11], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' } }];
let clr = { d: 1e9 }, gap = [1e9, -1e9]; const gapT = [0, 0];
const tl = L.R.buildTimeline(ex);
for (let i = 0; i <= 300; i++) { const t = (i / 300) * tl.duration, W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts); const c = B.wheelClear(W, LEN); if (c.d < clr.d) clr = { d: +c.d.toFixed(2), what: c.what, t: +t.toFixed(2) }; const g = G.gapOf(W); if (g < gap[0] || g > gap[1]) gapT[g < gap[0] ? 0 : 1] = +t.toFixed(2); gap = [Math.min(gap[0], g), Math.max(gap[1], g)]; }
const Wb = L.fk(poses.k0, base.contacts), Wt = L.fk(poses[`k${N}`], base.contacts), Wr = L.fk(poses.r4, base.contacts);
const tilt = (W) => { const d = V.sub(G.gripPt(W, 'r'), G.gripPt(W, 'l')); return Math.atan2(-d[1], d[2]) / B.D2R; };
B.kin(ex, {
  'Shoulder flexion': [`${B.deg(B.humElev(Wb))} (dumbbell at the thighs)`, `${B.deg(B.humElev(Wt))} (shoulder height), held through the turns`],
  'Dumbbell turn': ['Level', `${B.deg(tilt(Wr))} each way`],
  'Elbow flexion': [B.deg(B.elbowAng(Wb)), B.deg(B.elbowAng(Wt))],
  Trunk: ['Upright, square', 'Unchanged'],
  Tempo: ['Pause 0.6 s at the thighs', '1.5 s up, turns 0.9 + 1.2 + 0.6 s, 2.0 s down'],
});
B.fitMeasure(ex);
B.finish(ID, ex, { extra: [clr.d < -0.3 && `dumbbell clearance ${JSON.stringify(clr)}`, gap[1] - gap[0] > 1.5 && `grip gap varies ${gap}`], log: { err, clr, gap: gap.map(r1), gapT } });
