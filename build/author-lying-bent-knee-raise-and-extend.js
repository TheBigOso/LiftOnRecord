// Lying Bent Knee Raise and Extend:
// supine on a mat, knees bent, feet on the mat, arms by the sides palms down. The feet lift and the knees come
// over the hips (tabletop, hips and knees at 90 degrees), the legs straighten out on a diagonal, bend back to tabletop and
// the feet return to the mat. Bilateral. Supine base (root, spine, planted hands) copied from author-lying-knee-raise.js;
// the feet-down leg shape is that of the glute bridge start (author-glute-bridge-march.js), fitted to the mat.
const B = require('./families/b8-53');
const { r1, clone, dg, L } = B;
const meta = B.meta('lying-bent-knee-raise-and-extend');
const S = B.src('lying-knee-raise'), C = S.contacts, base = S.poses.hover;
const GB = B.src('glute-bridge-march').poses.lie;
const legs = (hip, knee, ank) => { const p = clone(base); for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: r1(hip), abd: base.ch.hip_r.abd, rot: base.ch.hip_r.rot }; p.ch[`knee_${s}`] = { flex: r1(knee) }; p.ch[`ankle_${s}`] = { dorsi: r1(ank) }; } return p; };
const down0 = legs(GB.ch.hip_r.flex, GB.ch.knee_r.flex, GB.ch.ankle_r.dorsi);
const fit = L.solvePose(down0, ['ch.hip_r.flex'], [(W) => [(B.H.bottomOf(W, 'foot_r') - 0.3) * 5]], { contacts: C }).pose;
const HD = fit.ch.hip_r.flex, KD = GB.ch.knee_r.flex, AD = GB.ch.ankle_r.dorsi;
const down = legs(HD, KD, AD), lift = legs(HD + 12, KD - 5, AD + 10), table = legs(90, 90, -15), ext50 = legs(70, 45, -18), ext = legs(52, 3, -22), extH = legs(50, 2, -22);
const poses = { down, lift, mid: legs(68, 92, -18), table, ext50, ext, extH };
const list = [['down', 'setup', 0], ['down', 'setup', 1], ['lift', 'raise', 0.25], ['mid', 'raise', 0.6], ['table', 'raise', 1],
  ['ext50', 'extend', 0.5], ['ext', 'extend', 0.9], ['extH', 'extend', 1], ['ext50', 'bend', 0.5], ['table', 'bend', 1],
  ['mid', 'lower', 0.4], ['lift', 'lower', 0.8], ['down', 'lower', 1], ['down', 'end']];
const ex = B.build(meta, { contacts: C, poses, list, props: S.props });
const fmin = B.minOver(ex, ['foot_r', 'foot_l'], (pz, t) => t > 0.9 && t < 4.1);
const We = L.fk(ext, C);
B.finish(ex, { kinRows: {
  'Hip flexion': [`≈${Math.round(HD)}°, feet on the mat`, `90° at tabletop, ${dg(ext.ch.hip_r.flex)} with the legs extended`],
  Knee: [`≈${Math.round(KD)}°`, `90° at tabletop, ${dg(ext.ch.knee_r.flex)} extended (heels ${r1(B.H.bottomOf(We, 'foot_r'))} cm above the mat)`],
  'Low back': ['On the mat', 'Unchanged (pelvis and spine fixed; hands planted)'],
  Tempo: ['Lying 0.6 s', '0.9 s raise, 1 s extend, 1 s back, 0.9 s down'],
}, extra: [[fmin > 2, `feet touch the mat mid-move (${r1(fmin)})`]] });
