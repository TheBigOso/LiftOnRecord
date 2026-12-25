// Reverse Air Cycling. Supine
// on a mat, arms by the sides palms down (planted hands), hips and knees bent with the feet in the air. The legs pedal
// in circles BACKWARD (reverse of riding a bicycle on the back): each foot reaches away from the hips along the low
// side of its circle and is pulled back in along the high side; the legs stay half a turn apart. Four turns per loop;
// the pelvis stays on the mat. Ankle path: an ellipse in the leg's sagittal plane, solved per key (hip and knee).
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/core-a');
const K = require('./families/b7-37');
const meta = require('./meta/reverse-air-cycling.json');

const { pose: base, HC } = K.supineHands({ kneeFlex: 0 });
const W0 = L.fk(base, HC), HIP = { r: W0.hip_r.p, l: W0.hip_l.p };
const CX = 47, CY = 38, RX = 15, RY = 11;
function legTo(p, s, th) {
  const tgt = [HIP[s][0] + CX + RX * Math.cos(th), HIP[s][1] + CY + RY * Math.sin(th)];
  let q = K.legHK(p, s, 75, 70, -12);
  q = L.solvePose(q, [`ch.hip_${s}.flex`, `ch.knee_${s}.flex`], [(W) => [(W[`ankle_${s}`].p[0] - tgt[0]) * 2, (W[`ankle_${s}`].p[1] - tgt[1]) * 2]], { iters: 200 }).pose;
  q.ch[`hip_${s}`].flex = r1(q.ch[`hip_${s}`].flex); q.ch[`knee_${s}`].flex = r1(q.ch[`knee_${s}`].flex);
  q.ch[`ankle_${s}`] = { dorsi: r1(-12 - 10 * Math.cos(th)) }; // toes point a little more on the far reach
  return q;
}
const N = 8, poses = {};
for (let i = 0; i < N; i++) { const th = Math.PI + (2 * Math.PI * i) / N; poses[`k${i}`] = legTo(legTo(base, 'r', th), 'l', th + Math.PI); }
// start / end: both feet at the middle of the circle
poses.start = legTo(legTo(base, 'r', Math.PI), 'l', Math.PI);
{ const s = clone(base); poses.start = K.legHK(K.legHK(s, 'r', 78, 80, -15), 'l', 78, 80, -15); }
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const turns = 4, dt = (T.pedal.end - T.pedal.start) / (turns * N);
const kl = [['start', 0], ['start', T.setup.end * 0.5]];
for (let i = 0; i <= turns * N; i++) kl.push([`k${i % N}`, T.pedal.start + i * dt]);
kl.push(['start', T.reset.end - 0.15], ['start', T.reset.end]);
const ex = C.buildModule(meta, poses, K.keysFrom(kl), HC);
K.finish('reverse-air-cycling', ex, { fns: { feet: (W) => C.minOf(W, ['foot_r', 'foot_l', 'calf_r', 'calf_l']), pelvis: (W) => C.minOf(W, ['buttock_r', 'pelvis']), knee: (W) => C.kneeOf(W, 'r') }, extra: (rep) => [rep.feet[0] < 3 && 'feet near the mat'] });
for (const n of ['k0', 'k2', 'k4', 'k6']) console.log('  ', n, poses[n].ch.hip_r.flex, poses[n].ch.knee_r.flex);
