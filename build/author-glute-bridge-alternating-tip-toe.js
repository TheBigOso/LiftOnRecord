// Glute Bridge Alternating Tip Toe:
// supine bridge (knees, hips and shoulders in one line), then, holding the hips high, the right heel rises onto
// the ball of the foot and lowers, then the left, twice each, and the hips lower. Bridge solve from
// author-glute-bridge-march.js (b6-14 makeBridge). The rising foot hands over to FK on an identical key, and its channels
// are fitted so the ball of the foot stays where it was planted while the heel lifts (L.solvePose).
const B = require('./families/b8-53');
const { r1, clone, dg, L } = B;
const meta = B.meta('glute-bridge-alternating-tip-toe');
const S = B.src('glute-bridge-march'), P = S.poses, C = S.contacts;
const LIFT = 5.5;   // cm the ankle rises
const top = P.top, Wt = L.fk(top, C);
const tip = (s, f) => { const p = clone(top); p.ik[`leg_${s}`].weight = 0; if (f === 0) return p;
  return B.legFit(p, s, C, [L.obj.at(`toe_${s}`, Wt[`toe_${s}`].p, 4), L.obj.atY(`ankle_${s}`, Wt[`ankle_${s}`].p[1] + LIFT * f, 4), (W) => [Math.min(0, B.H.bottomOf(W, `foot_${s}`) - 0.15) * 12]]); };
const poses = { lie: P.lie, u25: P.u25, u50: P.u50, u75: P.u75, top, touch: P.touch };
for (const s of ['r', 'l']) { poses[`${s}0`] = tip(s, 0); poses[`${s}5`] = tip(s, 0.55); poses[`${s}1`] = tip(s, 1); }
const heel = (ph, s) => [[`${s}0`, ph, 0.06], [`${s}5`, ph, 0.25], [`${s}1`, ph, 0.45], [`${s}1`, ph, 0.55], [`${s}5`, ph, 0.75], [`${s}0`, ph, 0.94], ['top', ph, 1]];
const list = [['lie', 'setup', 0], ['lie', 'setup', 1], ['u25', 'lift', 0.3], ['u50', 'lift', 0.55], ['u75', 'lift', 0.78], ['top', 'lift', 1],
  ...heel('tipR', 'r'), ...heel('tipL', 'l'), ...heel('tipR2', 'r'), ...heel('tipL2', 'l'),
  ['u75', 'lower', 0.25], ['u50', 'lower', 0.5], ['u25', 'lower', 0.75], ['touch', 'lower', 1], ['lie', 'reset', 0.4], ['lie', 'end']];
const ex = B.build(meta, { contacts: C, poses, list, props: S.props });
const W1 = L.fk(poses.r1, C);
const toeSlip = r1(B.V.len(B.V.sub(W1.toe_r.p, Wt.toe_r.p))), heelUp = r1(W1.ankle_r.p[1] - Wt.ankle_r.p[1]);
B.finish(ex, { kinRows: {
  'Hip flexion': [`≈${Math.round(P.lie.ch.hip_r.flex)}° (lying)`, `≈${Math.round(top.ch.hip_r.flex)}° in the bridge, held through the heel raises`],
  'Heel raise': ['Both feet flat', `Ankle rises ${heelUp} cm, ball of the foot stays put (moves ${toeSlip} cm); ankle ${dg(poses.r1.ch.ankle_r.dorsi)}`],
  'Hip height': [`Hip joint ${r1(L.fk(P.lie, C).hip_r.p[1])} cm above the floor`, `${r1(Wt.hip_r.p[1])} cm, held`],
  Tempo: ['Lying 0.8 s, 1.2 s up', 'About 1 s per heel raise, four raises'],
}, extra: [[toeSlip < 2, `ball of the foot slips ${toeSlip} cm`], [heelUp > 4, `heel lift only ${heelUp}`]] });
