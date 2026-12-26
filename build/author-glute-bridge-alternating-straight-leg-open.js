// Glute Bridge Alternating Straight Leg Open:
// supine bridge, then, hips high and level, the right knee straightens so the leg extends in line
// with the thigh, the straight leg opens out to the side (hip abduction) and closes, the knee bends and the foot sets
// down; then the left; the hips lower. Bridge solve from author-glute-bridge-march.js (b6-14 makeBridge); the moving leg
// hands over to FK on an identical key as in the march.
const B = require('./families/b8-53');
const { r1, clone, dg, L } = B;
const meta = B.meta('glute-bridge-alternating-straight-leg-open');
const S = B.src('glute-bridge-march'), P = S.poses, C = S.contacts;
const top = P.top, H0 = top.ch.hip_r.flex, K0 = top.ch.knee_r.flex, A0 = top.ch.ankle_r.dorsi, ABD = 30;
const leg = (s, knee, abd = top.ch.hip_r.abd, ank = A0) => { const p = clone(top); p.ik[`leg_${s}`].weight = 0;
  p.ch[`hip_${s}`] = { flex: H0, abd: r1(abd), rot: top.ch.hip_r.rot }; p.ch[`knee_${s}`] = { flex: r1(knee) }; p.ch[`ankle_${s}`] = { dorsi: r1(ank) }; return p; };
const poses = { lie: P.lie, u25: P.u25, u50: P.u50, u75: P.u75, top, touch: P.touch };
for (const s of ['r', 'l']) {
  poses[`${s}0`] = leg(s, K0); poses[`${s}k`] = leg(s, K0 * 0.45, undefined, A0 * 0.6); poses[`${s}x`] = leg(s, 2, undefined, -20);
  poses[`${s}o5`] = leg(s, 2, ABD * 0.55, -20); poses[`${s}o`] = leg(s, 2, ABD, -20);
}
const side = (s, E, O, D) => [[`${s}0`, E, 0.08], [`${s}k`, E, 0.5], [`${s}x`, E, 1], [`${s}o5`, O, 0.25], [`${s}o`, O, 0.5], [`${s}o5`, O, 0.75], [`${s}x`, O, 1], [`${s}k`, D, 0.5], [`${s}0`, D, 0.92], ['top', D, 1]];
const list = [['lie', 'setup', 0], ['lie', 'setup', 1], ['u25', 'lift', 0.3], ['u50', 'lift', 0.55], ['u75', 'lift', 0.78], ['top', 'lift', 1],
  ...side('r', 'extR', 'openR', 'downR'), ...side('l', 'extL', 'openL', 'downL'),
  ['u75', 'lower', 0.25], ['u50', 'lower', 0.5], ['u25', 'lower', 0.75], ['touch', 'lower', 1], ['lie', 'reset', 0.4], ['lie', 'end']];
const ex = B.build(meta, { contacts: C, poses, list, props: S.props });
const footMin = Math.min(B.minOver(ex, ['foot_r', 'shank_r'], (pz) => pz.ik.leg_r.weight < 0.02 && pz.ch.knee_r.flex < 60), B.minOver(ex, ['foot_l', 'shank_l'], (pz) => pz.ik.leg_l.weight < 0.02 && pz.ch.knee_l.flex < 60));
const Wt = L.fk(top, C), Wo = L.fk(poses.ro, C);
B.finish(ex, { kinRows: {
  'Hip flexion': [`≈${Math.round(P.lie.ch.hip_r.flex)}° (lying)`, `≈${Math.round(H0)}° on the standing leg in the bridge`],
  'Free leg': ['Both feet planted', `Knee straightens to ${dg(2)}, leg in line with the thigh, then opens ${dg(ABD - top.ch.hip_r.abd)} (foot ${r1(Wo.ankle_r.p[2] - Wt.ankle_r.p[2])} cm out)`],
  'Hip height': [`Hip joint ${r1(L.fk(P.lie, C).hip_r.p[1])} cm above the floor`, `${r1(Wt.hip_r.p[1])} cm, held level`],
  Tempo: ['Lying 0.8 s, 1.2 s up', '0.8 s extend, 0.8 s open and close, 0.8 s down per leg'],
}, extra: [[footMin > 1, `free leg near the floor (${r1(footMin)})`]] });
