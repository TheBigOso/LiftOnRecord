// Kettlebell Arm Bar: lying on the
// back with a kettlebell pressed up over the right shoulder (grip 'rack', bell on the back of the forearm, elbow locked),
// right knee bent and foot flat, left leg long, left arm overhead on the floor. Keeping the right arm vertical, the right leg
// crosses over and the body rolls onto the left side (a pure roll about the body's long axis: root yaw 90, pitch 90 - a,
// roll -90), hold, then roll back. No planted contacts; each key is set on the floor (lowest point at 0). The working arm
// is solved so the wrist stays straight above the shoulder (L.armToTarget). Authored on the right.
const L = require('./lib');
const { V, Q, R, r1, clone } = L;
const C = require('./families/core-b');
const T = require('./families/b7-10');
const meta = require('./meta/kettlebell-arm-bar.json');

const A = +(process.env.A ?? 72);
const base = L.POSES.supine({ kneeFlex: 0 }).pose;
let g = [90, 90, 0];
function key(f) {
  const a = A * f, p = clone(base);
  p.root.rot = { yaw: 90, pitch: r1(90 - a), roll: -90 };
  Object.assign(p.ch, {
    hip_r: { flex: r1(45 + 30 * f), abd: r1(-22 * f), rot: r1(-8 * f) }, knee_r: { flex: r1(95 - 5 * f) }, ankle_r: { dorsi: -10 },
    hip_l: { flex: r1(4 * f), abd: 0, rot: 0 }, knee_l: { flex: 4 }, ankle_l: { dorsi: -20 },
    shoulder_l: { plane: 90, elev: 160, axial: 0 }, elbow_l: { flex: 10 }, wrist_l: { pron: 0, flex: 0, dev: 0 },
    sc_r: { protract: 6, elevate: -2 }, sc_l: { protract: 0, elevate: 6 },
  });
  C.neck(p, 0, r1(-0.55 * a)); // eyes on the bell: the head turns toward the ceiling as the body rolls
  const S = L.fk(p).shoulder_r.p;
  const q = L.armToTarget(p, V.add(S, [0, L.reach(3), 0]), { flex: 3, wrist: { pron: 0, flex: 0, dev: 0 }, axial: 0, axialW: 0.005, guess: g });
  g = [q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial];
  return L.groundPose(q);
}
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], poses = {};
FS.forEach((f, i) => { poses[`k${i}`] = key(f); });
poses.hold = key(1.03);
const N = FS.length - 1, ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
const keyframes = [{ t: 0, pose: 'k0' }, ...FS.map((f, i) => ({ t: +(ph.roll.start + (ph.roll.end - ph.roll.start) * f).toFixed(3), pose: `k${i}` })), { t: 4.0, pose: 'hold' }, { t: ph.hold.end, pose: `k${N}` },
  ...FS.slice(0, N).reverse().map((f, k) => ({ t: +(ph.back.start + (ph.back.end - ph.back.start) * (k + 1) / N).toFixed(3), pose: `k${N - 1 - k}` })), { t: D, pose: 'k0' }];
keyframes.splice(1, 1, { t: ph.roll.start, pose: 'k0' });
const ex = T.finishRef(T.modOf(meta, [], poses, keyframes, [T.kbRack('r')]));
const sc = T.holdScan(ex, [{ type: 'rack', side: 'r' }]);
// arm verticality and the wrist above the shoulder over the loop
const tl = R.buildTimeline(ex); let tilt = 0;
for (let i = 0; i <= 300; i++) { const W = R.evalPose(L.rig, tl.pose(D * i / 300), []); tilt = Math.max(tilt, V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), [0, 1, 0])); }
const Wt = L.fk(poses.hold), W0 = L.fk(poses.k0), set = T.setKin(ex);
const chestDown = (W) => V.angle(Q.rot(W.spine_t6.q, [1, 0, 0]), [0, 1, 0]);
set('Working arm', 'setup', 'Vertical over the right shoulder, elbow nearly straight'); set('Working arm', 'peak', `Within ${r1(tilt)}° of vertical through the roll`);
set('Roll', 'setup', 'On the back'); set('Roll', 'peak', `Rolled ≈${Math.round(A * 1.03)}° onto the left side (chest ${Math.round(chestDown(Wt))}° from facing up)`);
set('Legs', 'setup', 'Right knee bent, foot flat; left leg long'); set('Legs', 'peak', `Right leg crossed over (hip ${poses.hold.ch.hip_r.flex}°), left leg long`);
set('Tempo', 'setup', 'Settle 1 s'); set('Tempo', 'peak', '2 s roll, 2 s hold, 2 s back');
const tf = Math.max(...[W0, Wt].map((W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]))); ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 15), max: Math.ceil(tf + 8) };
console.log(`Kettlebell Arm Bar: wrote ${L.write(ex)} tilt ${r1(tilt)}\n  ${JSON.stringify(sc)}`);
T.gate('kettlebell-arm-bar', sc, { extra: [tilt > 8 && `arm off vertical ${r1(tilt)}`] });
