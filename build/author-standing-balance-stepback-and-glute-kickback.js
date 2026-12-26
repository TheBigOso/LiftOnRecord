// Standing Balance Stepback and Glute Kickback:
// hands on the hips, slight forward lean, balanced on the left leg with the right knee bent. The right
// foot reaches back and taps the toes lightly on the floor behind, then the nearly straight leg kicks back and up
// (glute kickback), taps again, kicks again, and returns under the hip. Balance base copied from
// author-resistance-band-standing-balance-glute-kickback.js (no band); the toe tap is fitted with L.solvePose so the toes
// just touch the floor (no weight on them: the left foot stays the only planted contact).
const B = require('./families/b8-53');
const { r1, clone, dg, L } = B;
const meta = B.meta('standing-balance-stepback-and-glute-kickback');
const S = B.src('resistance-band-standing-balance-glute-kickback'), P = S.poses, C = S.contacts;
const leg = (base, hip, knee, ank) => { const p = clone(base); p.ch.hip_r = { flex: r1(hip), abd: 2, rot: 0 }; p.ch.knee_r = { flex: r1(knee) }; p.ch.ankle_r = { dorsi: r1(ank) }; return p; };
const W0 = L.fk(P.rest, C);
const tapSol = L.solvePose(leg(P.rest, -5, 25, -40), ['ch.hip_r.flex', 'ch.knee_r.flex', 'ch.ankle_r.dorsi'], [
  (W) => [(B.H.bottomOf(W, 'foot_r') - 0.4) * 6, (W.toe_r.p[0] - (W0.ankle_l.p[0] - 34)) * 1],
  L.obj.reg('ch.knee_r.flex', 20, 0.3), L.obj.reg('ch.ankle_r.dorsi', -45, 0.1)]);
const tap = tapSol.pose;
const kick = leg(P.rest, -18, 14, -25), kickH = leg(P.rest, -20, 13, -26);
const mixLeg = (a, b, f) => leg(P.rest, a.ch.hip_r.flex + (b.ch.hip_r.flex - a.ch.hip_r.flex) * f, a.ch.knee_r.flex + (b.ch.knee_r.flex - a.ch.knee_r.flex) * f, a.ch.ankle_r.dorsi + (b.ch.ankle_r.dorsi - a.ch.ankle_r.dorsi) * f);
// swing back from the bent-knee balance: foot passes well above the floor (knee stays bent mid-swing)
const sw1 = leg(P.rest, 12, 60, -25), sw2 = mixLeg(tap, kick, 0.5); sw2.ch.knee_r.flex = r1(sw2.ch.knee_r.flex + 8);
const poses = { rest: P.rest, sw1, tap, sw2, kick, kickH, near: P.near };
const list = [['rest', 'setup', 0], ['rest', 'setup', 1], ['sw1', 'step1', 0.45], ['tap', 'step1', 1],
  ['sw2', 'kick1', 0.45], ['kick', 'kick1', 0.9], ['kickH', 'kick1', 1], ['sw2', 'step2', 0.5], ['tap', 'step2', 1],
  ['sw2', 'kick2', 0.45], ['kick', 'kick2', 0.9], ['kickH', 'kick2', 1], ['sw1', 'return', 0.55], ['near', 'return', 0.9], ['rest', 'return', 1], ['rest', 'end']];
const ex = B.build(meta, { contacts: C, poses, list, props: [S.props[0]] });
const Wt = L.fk(tap, C), Wk = L.fk(kickH, C);
const tapY = r1(B.H.bottomOf(Wt, 'foot_r'));
const swingMin = B.minOver(ex, ['foot_r'], (pz, t) => !((t > 1.4 && t < 1.8) || (t > 3.0 && t < 3.4)));
B.finish(ex, { kinRows: {
  'Hip extension': [`Right hip ${dg(P.rest.ch.hip_r.flex)} flexed, knee ${dg(P.rest.ch.knee_r.flex)} (balance)`, `${dg(-kickH.ch.hip_r.flex)} past neutral on the kick, knee ${dg(kickH.ch.knee_r.flex)}; foot ${r1(B.H.bottomOf(Wk, 'foot_r'))} cm up`],
  'Toe tap': ['Right foot off the floor', `Toes ${tapY} cm above the floor, ${r1(W0.ankle_l.p[0] - Wt.toe_r.p[0])} cm behind the standing heel`],
  Trunk: [`Lean ${dg(-P.rest.root.rot.pitch)} forward, hands on the hips`, 'Unchanged; left foot planted throughout'],
  Tempo: ['Balance 0.8 s', '0.8 s per tap and per kick, 1 s return'],
}, extra: [[tapY >= 0 && tapY < 1.5, `toe tap off (${tapY})`], [swingMin > 1, `foot scuffs mid-swing (${r1(swingMin)})`]] });
console.log('  tap', JSON.stringify(tap.ch.hip_r), tap.ch.knee_r, tap.ch.ankle_r, 'swing min', r1(swingMin));
