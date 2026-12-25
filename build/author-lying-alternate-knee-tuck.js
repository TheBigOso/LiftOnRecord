// Lying Alternate Knee Tuck: supine
// on a mat, arms by the sides palms down (planted hands), low back pressed down, both legs straight and hovering a few cm
// off the mat. The right knee bends and pulls in toward the chest while the left leg keeps hovering, then the right leg
// extends back out to hover; then the left. Base from b6-19 supineHands / core-a setLeg (the straight-leg setter). The left
// half is the right half mirrored. Bilateral, alternating.
const L = require('./lib');
const { r1, clone } = L;
const C = require('./families/core-a');
const F = require('./families/b6-19');
const K = require('./families/b7-28');
const meta = require('./families/b7-28-meta').write('lying-alternate-knee-tuck');
const ENV = (k, d) => +(process.env[k] ?? d);
const { base, HC } = F.supineHands({ abd: 14 });
const HOVER = ENV('HOVER', 7);
const hover = C.setLegs(base, { heel: HOVER, knee: 3, dorsi: -25 });
const h0 = hover.ch.hip_r, TUCK_HIP = ENV('HIP', 115), TUCK_KNEE = ENV('KNEE', 125);
function tuck(f) { // right leg: 0 = hovering straight, 1 = knee to the chest
  const q = clone(hover), e = f * f * (3 - 2 * f);
  q.ch.hip_r = { flex: r1(h0.flex + (TUCK_HIP - h0.flex) * f), abd: h0.abd, rot: 0 };
  q.ch.knee_r = { flex: r1(3 + (TUCK_KNEE - 3) * Math.min(1, e * 1.25)) };
  q.ch.ankle_r = { dorsi: r1(-25 + 15 * f) };
  return q;
}
const poses = { hover, r1: tuck(0.25), r2: tuck(0.55), r3: tuck(0.8), rTop: tuck(1) };
for (const n of ['r1', 'r2', 'r3', 'rTop']) poses[n.replace('r', 'l')] = K.mirrorPose(poses[n]);
K.wrapAll(poses);
const keyframes = K.kfAt(meta, [['setup', 0, 'hover'], ['setup', 1, 'hover'], ['tuckR', 0.3, 'r1'], ['tuckR', 0.6, 'r2'], ['tuckR', 0.82, 'r3'], ['tuckR', 1, 'rTop'], ['outR', 0.2, 'r3'], ['outR', 0.45, 'r2'], ['outR', 0.72, 'r1'], ['outR', 1, 'hover'],
  ['tuckL', 0.3, 'l1'], ['tuckL', 0.6, 'l2'], ['tuckL', 0.82, 'l3'], ['tuckL', 1, 'lTop'], ['outL', 0.2, 'l3'], ['outL', 0.45, 'l2'], ['outL', 0.72, 'l1'], ['outL', 1, 'hover']]);
const ex = C.buildModule(meta, poses, keyframes, HC);
ex.props = [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 62] }];
let heelMin = 1e9, thighChest = 1e9;
const rep = C.scan(ex, { legL: (W) => C.minOf(W, ['foot_l', 'calf_l', 'shank_l']) });
{ const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 600; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 600) * ex.timeline.duration), HC); heelMin = Math.min(heelMin, C.minOf(W, ['foot_l', 'calf_l', 'shank_l', 'foot_r', 'calf_r', 'shank_r'])); } }
const Wt = L.fk(poses.rTop, HC), Wh = L.fk(hover, HC);
K.kinFill(ex, {
  'Hip flexion': [`≈${Math.round(h0.flex)}° (legs hovering)`, `≈${Math.round(poses.rTop.ch.hip_r.flex)}° with the knee at ≈${Math.round(C.kneeOf(Wt, 'r'))}°`],
  'Straight leg': [`Heels ${r1(C.minOf(Wh, ['foot_r', 'calf_r', 'shank_r']))} cm off the mat`, `Lowest point ${r1(heelMin)} cm over the loop`], 'Low back': ['Pelvis and back on the mat', 'Unchanged'], Tempo: ['0.6 s hover', '1 s in, 1 s out, each side'],
});
K.measureFit(ex, 'hipFlexion', 5);
C.guard(meta.exercise.id, rep, [heelMin < 2 && `a leg touches the mat (${r1(heelMin)} cm)`]);
console.log(`Lying Alternate Knee Tuck: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} heelMin ${r1(heelMin)} hover ${JSON.stringify(h0)} measure ${JSON.stringify(ex.checks.measure)}`);
