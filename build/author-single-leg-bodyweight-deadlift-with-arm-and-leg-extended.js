// Single Leg Bodyweight Deadlift with Arm and Leg Extended:
// balanced on the right leg, hinge at the hip; the left leg extends straight back while the
// arms reach forward, ending in one long line from the hands to the back heel; hold, stand back up. Single-leg hinge
// solve copied from author-single-leg-dumbbell-romanian-deadlift.js (no dumbbell); the arms rise from hanging to reaching
// forward in line with the trunk in proportion to the hinge.
const B = require('./families/b8-53');
const { r1, clone, dg, L } = B;
const meta = B.meta('single-leg-bodyweight-deadlift-with-arm-and-leg-extended');
const S = B.src('single-leg-dumbbell-romanian-deadlift'), C = S.contacts;
const PB = S.poses.h7.root.rot.pitch, REACH = 168;
const poses = {};
for (const [k, p0] of Object.entries(S.poses)) { const p = clone(p0), f = Math.max(0, Math.min(1, p.root.rot.pitch / PB)), e = f * f * (3 - 2 * f);
  for (const s of ['r', 'l']) { p.ch[`shoulder_${s}`] = { plane: r1(p0.ch.shoulder_r.plane + (88 - p0.ch.shoulder_r.plane) * e), elev: r1(24.4 + (REACH - 24.4) * e), axial: r1(p0.ch.shoulder_r.axial * (1 - e)) };
    p.ch[`elbow_${s}`] = { flex: r1(2 + 3 * e) }; p.ch[`wrist_${s}`] = { pron: 90, flex: 0, dev: 0 }; p.ch[`sc_${s}`] = { protract: r1(2 + 6 * e), elevate: r1(-2 + 10 * e) }; }
  poses[k] = p; }
const list = S.keyframes.map((k) => { const ph = S.timeline.phases.find((q) => k.t >= q.start - 1e-6 && k.t <= q.end + 1e-6); return [k.pose, ph.id, (k.t - ph.start) / (ph.end - ph.start)]; });
list[list.length - 1] = [list[list.length - 1][0], 'end'];
const ex = B.build(meta, { contacts: C, poses, list, props: [] });
const Wb = L.fk(poses.h7, C);
const armLine = B.V.angle(B.V.sub(Wb.wrist_r.p, Wb.shoulder_r.p), B.V.sub(Wb.neck_c7.p, Wb.pelvis.p));
const legLine = B.V.angle(B.V.sub(Wb.ankle_l.p, Wb.hip_l.p), B.V.sub(Wb.pelvis.p, Wb.neck_c7.p));
const handY = Math.min(B.H.bottomOf(Wb, 'hand_r'), B.H.bottomOf(Wb, 'hand_l'));
B.finish(ex, { kinRows: {
  'Hip flexion': [`≈${Math.round(S.poses.h0.ch.hip_r.flex)}° standing`, `≈${Math.round(poses.h7.ch.hip_r.flex)}° on the stance leg, trunk ${dg(-PB)} from vertical`],
  'Free leg': [`Left knee ${dg(S.poses.h0.ch.knee_l.flex)}, toes just off the floor`, `Straight back (knee ${dg(poses.h7.ch.knee_l.flex)}), ${dg(legLine)} off the trunk line`],
  Arms: ['Hanging by the sides', `Reach forward, ${dg(armLine)} off the trunk line; hands ${r1(handY)} cm above the floor`],
  Tempo: ['Balance 0.8 s', '2.2 s down, 0.4 s hold, 1.6 s up'],
}, extra: [[handY > 5, `hands near the floor (${r1(handY)})`]] });
