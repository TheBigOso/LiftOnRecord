// Alternate Ankle Tap Under Sit against Wall:
// hold a wall sit (back flat on the wall, feet hip
// width a thigh length out, knees about 90 degrees, arms by the sides). Lift the right foot a few centimetres and tuck it
// in under the body to tap the right ankle against the inside of the left ankle, then put it back on its spot; then the
// left. The lifted leg is fitted to ankle targets (hips.js fitLeg) and its contact weight goes to 0 while it is up. The left
// half is the right half mirrored. Bilateral, alternating.
const L = require('./lib');
const { r1, clone } = L;
const K = require('./families/b7-28');
const F = require('./families/squat');
const H = require('./families/hips');
const meta = require('./families/b7-28-meta').write('alternate-ankle-tap-under-sit-against-wall');
const ENV = (k, d) => +(process.env[k] ?? d);
const r = K.wallSquat(meta, { kneeBottom: 90, kneeOut: 0.5, depths: { stand: 0, bottom: 1 }, keyframes: [{ t: 0, pose: 'bottom' }] });
const { ex } = r, B = r.poses.bottom, cR = ex.contacts.find((c) => c.id === 'leg_r');
const T0 = B.ik.leg_r.target, TL = B.ik.leg_l.target;
const GAP = ENV('GAP', 9.5); // ankle centre to ankle centre at the tap (the malleoli touch)
function foot(target) { const q = H.fitLeg(clone(B), 'r', cR, target); q.ik.leg_r = { target: T0.slice(), weight: 0 }; return q; }
const lift = foot([T0[0] - 1, L.ANKLE_H + ENV('LIFT', 7), T0[2] - 2]);
const mid = foot([r1((T0[0] + TL[0]) / 2) - 2, L.ANKLE_H + 6, r1((T0[2] + TL[2] + GAP) / 2)]);
const tap = foot([TL[0] - 1, L.ANKLE_H + 2.5, r1(TL[2] + GAP)]);
const poses = { sit: B, rLift: lift, rMid: mid, rTap: tap };
for (const n of ['rLift', 'rMid', 'rTap']) poses[n.replace('r', 'l')] = K.mirrorPose(poses[n]);
const half = [['right', 0.12, 'rLift'], ['right', 0.3, 'rMid'], ['right', 0.45, 'rTap'], ['right', 0.55, 'rTap'], ['right', 0.7, 'rMid'], ['right', 0.88, 'rLift'], ['right', 1, 'sit']];
const keyframes = K.kfAt(meta, [['hold', 0, 'sit'], ['hold', 1, 'sit'], ...half, ['mid', 1, 'sit'], ...half.map(([p, f, n]) => ['left', f, n.replace('r', 'l')]), ['reset', 1, 'sit']]);
K.wrapAll(poses);
ex.poses = poses; ex.keyframes = keyframes;
let gap = 1e9;
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz) => { if (pz.ik.leg_r.weight < 0.999) gap = Math.min(gap, H.bottomOf(W, 'foot_r')); } });
const Wt = L.fk(tap, ex.contacts), Wb = L.fk(B, ex.contacts);
K.kinFill(ex, {
  'Knee flexion': [`≈${Math.round(F.kneeOf(Wb, 'r'))}° held`, `Standing knee ≈${Math.round(F.kneeOf(Wt, 'l'))}°`],
  'Lifted foot': ['Flat on its spot', `Up ${r1(Wt.ankle_r.p[1] - Wb.ankle_r.p[1])} cm and ${r1(Wb.ankle_r.p[2] - Wt.ankle_r.p[2])} cm in, ankle ${r1(Wt.ankle_r.p[2] - Wt.ankle_l.p[2])} cm from the other ankle's centre`],
  Trunk: [`Back on the wall (face at x ${r.wallX} cm)`, 'Unchanged'], Tempo: ['0.8 s hold', '1.6 s per tap, 0.6 s between'],
});
K.measureFit(ex, 'kneeFlexion', 5);
const fails = []; if (rep.slide > 0.05) fails.push(`planted foot slides ${rep.slide}`); if (rep.floor < -0.5) fails.push(`below the floor ${JSON.stringify(rep.floorAt)}`);
console.log(`Ankle Tap Wall Sit: wrote ${L.write(ex)}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, liftedFootMin: r1(gap), tap: tap.ch.hip_r, knee: tap.ch.knee_r, measure: ex.checks.measure })}`);
K.report(meta.exercise.id, fails);
