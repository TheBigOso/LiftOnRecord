// Lying Bent Knee Alternating Glute Raise:
// prone on a mat, arms overhead. The right knee bends to about 90 degrees (sole to the ceiling) and the thigh
// lifts off the mat by hip extension, holds and lowers as the leg straightens back down; then the left. Pelvis stays on
// the mat. Bilateral (both sides in one loop). Prone base from author-lying-alternate-hip-extension.js (b7-27 prone family).
const B = require('./families/b8-53');
const { r1, clone, dg } = B;
const meta = B.meta('lying-bent-knee-alternating-glute-raise');
const S = B.src('lying-alternate-hip-extension');
const rest = S.poses.rest, H0 = rest.ch.hip_r.flex, K0 = rest.ch.knee_r.flex, A0 = rest.ch.ankle_r.dorsi;
const TOP = H0 - 14, KNEE = 90, ANK = -20;
// fk: knee bend leads (first 40 percent of the lift), the thigh lift follows
const at = (s, f) => { const p = clone(rest), kb = Math.min(1, f / 0.45), th = Math.max(0, (f - 0.2) / 0.8);
  p.ch[`knee_${s}`] = { flex: r1(K0 + (KNEE - K0) * kb) }; p.ch[`ankle_${s}`] = { dorsi: r1(A0 + (ANK - A0) * kb) };
  p.ch[`hip_${s}`] = { flex: r1(H0 + (TOP - H0) * th), abd: rest.ch[`hip_${s}`].abd, rot: 0 }; return p; };
const poses = { rest };
for (const s of ['r', 'l']) for (const [k, f] of [['1', 0.3], ['2', 0.6], ['3', 1], ['h', 1.05]]) poses[`${s}${k}`] = at(s, f);
const list = [['rest', 'setup', 0], ['rest', 'setup', 1]];
for (const [s, U, Hd, D] of [['r', 'liftR', 'holdR', 'lowerR'], ['l', 'liftL', 'holdL', 'lowerL']])
  list.push([`${s}1`, U, 0.35], [`${s}2`, U, 0.7], [`${s}3`, U, 1], [`${s}h`, Hd, 0.6], [`${s}3`, Hd, 1], [`${s}2`, D, 0.35], [`${s}1`, D, 0.7], ['rest', D, 1]);
list.push(['rest', 'end']);
const ex = B.build(meta, { contacts: [], poses, list, props: S.props });
const W0 = B.L.fk(rest), W3 = B.L.fk(poses.r3);
const kneeLift = r1(W3.knee_r.p[1] - W0.knee_r.p[1]);
B.finish(ex, { kinRows: {
  'Hip extension': [`Hips ${dg(H0)} (lying)`, `${dg(H0 - TOP)} past the lying angle; knee ${kneeLift} cm off the mat`],
  Knee: [`${dg(K0)} (legs long)`, `${dg(KNEE)} on the lifting leg, sole to the ceiling`],
  Pelvis: ['On the mat', 'Unchanged (root fixed)'],
  Tempo: ['Lying 0.6 s', 'Per leg: 1 s up, 0.4 s hold, 1 s down'],
}, extra: [[kneeLift > 3, `knee lift only ${kneeLift} cm`]] });
