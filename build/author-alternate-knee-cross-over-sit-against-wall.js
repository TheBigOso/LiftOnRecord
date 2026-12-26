// Alternate Knee Cross Over Sit against Wall:
// hold a wall sit (back flat on the wall, feet hip width a thigh length out, knees about 90 degrees, arms hanging
// by the sides). Lift the right knee up and draw it across toward the left side (hip flexion with adduction and a little
// internal rotation, knee kept bent), lower it back to its spot; then the left. The pelvis stays on the wall. Wall squat base
// (b7-28 wallSquat); the lifted leg's foot contact goes to weight 0 (FK channels from the fitted bottom pose, so lift-off
// is seamless). The left half of the loop is the right half mirrored. Bilateral, alternating.
const L = require('./lib');
const { r1, clone } = L;
const K = require('./families/b7-28');
const F = require('./families/squat');
const H = require('./families/hips');
const meta = require('./families/b7-28-meta').write('alternate-knee-cross-over-sit-against-wall');
const ENV = (k, d) => +(process.env[k] ?? d);
const r = K.wallSquat(meta, { kneeBottom: 90, kneeOut: 0.5, depths: { stand: 0, bottom: 1 }, keyframes: [{ t: 0, pose: 'bottom' }] });
const { ex } = r, B = r.poses.bottom;
const FLEX = ENV('FLEX', 28), ADD = ENV('ADD', 20), ROT = ENV('ROT', 8);
function cross(f) { // f: 0 = foot on the floor, 1 = knee up and across
  const q = clone(B), h = B.ch.hip_r;
  q.ch.hip_r = { flex: r1(h.flex + FLEX * f), abd: r1(h.abd - ADD * Math.min(1, f * 1.15)), rot: r1(h.rot + ROT * f) };
  q.ch.knee_r = { flex: r1(B.ch.knee_r.flex + 6 * f) };
  q.ch.ankle_r = { dorsi: r1(B.ch.ankle_r.dorsi - 12 * f) };
  q.ik.leg_r.weight = f > 0 ? 0 : 1;
  return q;
}
const poses = { sit: B, r1: cross(0.08), r2: cross(0.4), r3: cross(0.75), rTop: cross(1) };
for (const n of ['r1', 'r2', 'r3', 'rTop']) poses[n.replace('r', 'l')] = K.mirrorPose(poses[n]);
const sq = [['hold', 0, 'sit'], ['hold', 1, 'sit'], ['right', 0.08, 'r1'], ['right', 0.25, 'r2'], ['right', 0.38, 'r3'], ['right', 0.5, 'rTop'], ['right', 0.62, 'r3'], ['right', 0.78, 'r2'], ['right', 0.94, 'r1'], ['right', 1, 'sit'], ['mid', 1, 'sit']];
const keyframes = K.kfAt(meta, [...sq, ...sq.slice(2, 10).map(([p, f, n]) => [p === 'right' ? 'left' : p, f, n.replace('r', 'l').replace('sit', 'sit')]), ['reset', 1, 'sit']]);
K.wrapAll(poses);
ex.poses = poses; ex.keyframes = keyframes;
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'] });
let thighGap = 1e9; { const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 400; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 400) * ex.timeline.duration), ex.contacts); thighGap = Math.min(thighGap, L.V.len(L.V.sub(W.knee_r.p, W.knee_l.p))); } }
const Wt = L.fk(poses.rTop, ex.contacts), Wb = L.fk(B, ex.contacts);
K.kinFill(ex, {
  'Knee flexion': [`≈${Math.round(F.kneeOf(Wb, 'r'))}° held`, `Standing knee ≈${Math.round(F.kneeOf(Wt, 'l'))}° while the other leg lifts`],
  'Hip flexion and adduction': [`Hip ≈${Math.round(B.ch.hip_r.flex)}°`, `Lifted hip ≈${Math.round(poses.rTop.ch.hip_r.flex)}° flexion, ${-Math.round(poses.rTop.ch.hip_r.abd - B.ch.hip_r.abd)}° across; knee ${r1(Wt.knee_r.p[1] - Wb.knee_r.p[1])} cm up, ${r1(Wb.knee_r.p[2] - Wt.knee_r.p[2])} cm toward the midline`],
  Trunk: [`Back on the wall (face at x ${r.wallX} cm)`, 'Unchanged'], Tempo: ['0.8 s hold', '1.6 s per knee, 0.6 s between'],
});
K.measureFit(ex, 'kneeFlexion', 5);
const fails = []; if (rep.slide > 0.05) fails.push(`planted foot slides ${rep.slide}`); if (rep.floor < -0.5) fails.push(`below the floor ${JSON.stringify(rep.floorAt)}`); if (thighGap < 14) fails.push(`knees collide ${r1(thighGap)}`);
console.log(`Knee Cross Over Wall Sit: wrote ${L.write(ex)}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, kneeGap: r1(thighGap), top: poses.rTop.ch.hip_r, measure: ex.checks.measure })}`);
K.report(meta.exercise.id, fails);
