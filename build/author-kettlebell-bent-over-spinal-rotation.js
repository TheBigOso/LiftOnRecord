// Kettlebell Bent Over Spinal Rotation:
// a flat-back hip hinge with soft knees (feet planted, pelvis still), the left hand resting on the left thigh
// just above the knee, a kettlebell hanging from the straight right arm under the shoulder. The chest turns to the right
// (spine rotation, mostly thoracic) and the straight arm, perpendicular to the shoulder line, sweeps the bell out and up
// toward the ceiling; pause, turn back down. Authored on the right. Hinge body from build/families/b4-power.js body(); the
// right arm by L.armToTarget along the upper-trunk forward axis; the left hand to the thigh by b6-12 leftTo.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const P = require('./families/b4-power');
const T = require('./families/b7-10');
const meta = require('./meta/kettlebell-bent-over-spinal-rotation.json');

const F = P.makeFamily({ toe: 8, half: 13 });
const flat = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const PITCH = +(process.env.PITCH ?? -58), ROT = +(process.env.ROT ?? 40);
const base = P.body(F, { feet: flat, knee: 24, pitch: PITCH, shX: 8, spine: { l5: -3, t12: 0, t6: 1 }, sc: { protract: 4, elevate: 0 } }); delete base.__spec;
const W0 = L.fk(base, F.contacts), KNEE_L = V.add(W0.knee_l.p, [-4, 9, 1]); // left hand target: front of the thigh above the knee
let gR = [80, 80, 0], gL = [70, 60, 0];
function key(f) {
  const p = clone(base), rot = ROT * f;
  p.ch.spine_l5.rot = r1(rot * 0.1); p.ch.spine_t12.rot = r1(rot * 0.45); p.ch.spine_t6.rot = r1(rot * 0.45);
  p.ch.neck_c7 = { rot: r1(rot * 0.4), flex: base.ch.neck_c7 ? base.ch.neck_c7.flex : 0 }; p.ch.head_c1 = { rot: r1(rot * 0.3), flex: base.ch.head_c1 ? base.ch.head_c1.flex : 0 };
  p.ch.sc_r = { protract: r1(4 - 16 * f), elevate: 0 };
  const W = L.fk(p, F.contacts), T6 = W.spine_t6, S = W.shoulder_r.p;
  const down = Q.rot(T6.q, [1, 0, 0.12]); // the trunk's forward axis points at the floor in the hinge; it turns up and out with the chest
  let q = L.armToTarget(p, V.add(S, V.scale(V.norm(down), L.reach(5))), { flex: 5, wrist: { pron: 0, flex: 0, dev: 0 }, axial: 0, axialW: 0.005, guess: gR });
  gR = [q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial];
  q = T.X.leftTo(q, KNEE_L, gL, { wrist: { pron: 0, flex: 20, dev: 0 } });
  gL = [q.ch.shoulder_l.plane, q.ch.shoulder_l.elev, q.ch.shoulder_l.axial];
  return q;
}
const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1], poses = {};
FS.forEach((f, i) => { poses[`k${i}`] = key(f); });
poses.hold = key(1.04);
const N = FS.length - 1, ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
const keyframes = [{ t: 0, pose: 'k0' }, ...FS.map((f, i) => ({ t: +(ph.open.start + (ph.open.end - ph.open.start) * f).toFixed(3), pose: `k${i}` })),
  { t: +((ph.top.start + ph.top.end) / 2).toFixed(3), pose: 'hold' }, ...FS.slice().reverse().map((f, i) => ({ t: +(ph.close.start + (ph.close.end - ph.close.start) * (1 - f)).toFixed(3), pose: `k${N - i}` })), { t: D, pose: 'k0' }];
const ex = T.finishRef(T.modOf(meta, F.contacts, poses, keyframes, [T.kbHand('r')]));
const sc = T.holdScan(ex, [{ type: 'handle', side: 'r' }]), rep = F.report(ex);
const Wt = L.fk(poses.hold, F.contacts), Wb = L.fk(poses.k0, F.contacts), set = T.setKin(ex), rc = poses.hold.ch;
const lhErr = V.len(V.sub(Wt.wrist_l.p, KNEE_L));
set('Hinge', 'setup', `Trunk ≈${Math.round(90 - P.trunkLean(Wb))}° above level, knees ≈${Math.round(P.kneeOf(Wb, 'r'))}°`); set('Hinge', 'peak', 'Unchanged (hips square)');
set('Trunk rotation', 'setup', 'Square to the floor'); set('Trunk rotation', 'peak', `≈${Math.round(rc.spine_l5.rot + rc.spine_t12.rot + rc.spine_t6.rot)}° to the right (lumbar ${rc.spine_l5.rot}°)`);
set('Working arm', 'setup', `Hanging under the shoulder, bell ${r1(T.bellOf(Wb, { type: 'handle' }).c[1] - T.bellOf(Wb, { type: 'handle' }).r)} cm off the floor`); set('Working arm', 'peak', `Out and up, hand ${r1(Wt.wrist_r.p[1] - Wt.shoulder_r.p[1])} cm above the shoulder`);
set('Tempo', 'setup', 'Hinge 0.8 s'); set('Tempo', 'peak', '1.6 s open, 0.5 s pause, 1.5 s back');
const tf = Math.max(P.trunkLean(Wb), P.trunkLean(Wt)); ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 8), max: Math.ceil(tf + 5) };
console.log(`Kettlebell Bent Over Spinal Rotation: wrote ${L.write(ex)} leftHandErr ${lhErr.toFixed(1)}\n  ${JSON.stringify(rep)}\n  ${JSON.stringify(sc)}`);
T.gate('kettlebell-bent-over-spinal-rotation', sc, { slide: rep.slide, extra: [lhErr > 3 && 'left hand off the thigh'] });
