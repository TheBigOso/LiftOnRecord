// Straight Leg Opposite Sit-up:
// lying on the back on a mat, legs straight and a little apart, resting on the mat, arms by the sides. Curl up into a sit-up
// while turning the trunk to the left, reaching the right hand toward the left foot (the left hand stays low beside the
// left hip), touch, untwist and roll back down; then the left hand reaches to the right foot (exact mirror). Body shapes
// from the b7-39 supine body (trunk angle from the floor, spine curl and rotation, legs resting on the mat, grounded) as
// author-wide-leg-sit-up.js; hands solved onto their targets (b7-39 armsTo).
const L = require('./lib');
const { V, r1 } = L;
const C = require('./families/core-a');
const X = require('./families/b6-14');
const F = require('./families/b7-39');
const K = require('./families/b8-27');
const ID = 'straight-leg-opposite-sit-up';
const meta = require('./families/b8-27-meta').write(ID);

const LEG = { heel: 0.2, abd: 8, knee: 3, dorsi: -20 };
const legs = { r: LEG, l: LEG };
const side = (p) => F.armsDown(p, { out: 0.2 });
const fwd = (a) => (p) => F.armsAt(p, a, { out: 0.18, guess: [90, 60, 0] });
// right hand toward the left leg (wrist at fraction f from the hip to the ankle, `up` cm above the leg line); left hand
// low beside the left hip
const tgtOf = (W, f, up) => V.add(F.ptOn(W, 'hip_l', 'ankle_l', f), [0, up, 2]);
const reach = (f, up) => (p) => { const W = L.fk(p); return F.armsTo(p, tgtOf(W, f, up), V.add(W.hip_l.p, [4, 6, -16]), { flex: null, guess: [90, 60, 0], left: { guess: [60, 30, 0] } }); };
const Kp = {
  lie: { pitch: 0, legs, arms: side },
  land: { pitch: 0, curl: { t12: 3, t6: 4 }, neck: 10, legs, arms: (p) => F.armsDown(p, { out: 0.2, clr: 5 }) },
  curl: { trunk: 14, curl: { l5: 2, t12: 12, t6: 12 }, neck: 28, legs, arms: fwd(10) },
  riseR: { trunk: 38, rot: -12, curl: { l5: 10, t12: 16, t6: 12 }, neck: 24, legs, arms: reach(0.35, 12) },
  topR: { trunk: +(process.env.TR || 88), rot: -24, curl: { l5: +(process.env.C5 || 10), t12: +(process.env.C12 || 14), t6: 10 }, neck: 18, legs, arms: reach(+(process.env.FR || 0.6), 8) },
  holdR: { trunk: +(process.env.TR || 88) + 1, rot: -25, curl: { l5: +(process.env.C5 || 10) + 0.5, t12: +(process.env.C12 || 14) + 0.5, t6: 10.5 }, neck: 18, legs, arms: reach(+(process.env.FR || 0.6) + 0.02, 8) },
  lowR: { trunk: 36, rot: -10, curl: { l5: 14, t12: 16, t6: 12 }, neck: 20, legs, arms: reach(0.33, 14) },
  lowBack: { trunk: 12, curl: { l5: 6, t12: 14, t6: 14 }, neck: 26, legs, arms: fwd(12) },
};
const poses = {};
for (const [n, k] of Object.entries(Kp)) poses[n] = F.body(Object.assign({}, k));
for (const n of ['riseR', 'topR', 'holdR', 'lowR']) poses[n.replace(/R$/, 'L')] = F.mirrorPose(poses[n]);
const keyframes = K.kf(meta, [['lie', 'setup', 0], ['lie', 'setup', 1], ['curl', 'upR', 0.3], ['riseR', 'upR', 0.62], ['topR', 'upR', 1], ['holdR', 'reachR', 0.6], ['topR', 'reachR', 1], ['lowR', 'downR', 0.4], ['lowBack', 'downR', 0.75], ['land', 'downR', 0.92], ['lie', 'downR', 1],
  ['curl', 'upL', 0.3], ['riseL', 'upL', 0.62], ['topL', 'upL', 1], ['holdL', 'reachL', 0.6], ['topL', 'reachL', 1], ['lowL', 'downL', 0.4], ['lowBack', 'downL', 0.75], ['land', 'downL', 0.92], ['lie', 'downL', 1], ['lie', 'end']]);
const ex = C.buildModule(meta, poses, keyframes, []);
ex.props = [{ id: 'mat', kind: 'mat', center: [10, 0, 0], size: [190, 0.6, 66] }];
K.unwrapKeys(ex);
const F20 = require('./families/b6-20');
let gap = 99; { const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 600; i++) { const W = L.R.evalPose(L.rig, tl.pose(ex.timeline.duration * i / 600), []); for (const s of ['r', 'l']) gap = Math.min(gap, F20.shapeGap(W, [`forearm_${s}`, `hand_${s}`], ['thigh_r', 'thigh_l', 'quad_r', 'quad_l', 'head', 'jaw', 'abdomen', 'chest']).d); } }
const rep = C.scan(ex, { trunk: (W) => C.trunkFromFloor(W), heel: (W) => C.minOf(W, ['foot_r', 'calf_r', 'foot_l', 'calf_l']) });
const pk = X.fitMeasure(ex, 'hipFlexion');
const Wt = L.fk(poses.topR), set = F.setKin(ex), d = F.deg;
const tipErr = r1(V.len(V.sub(Wt.wrist_r.p, tgtOf(Wt, +(process.env.FR || 0.6), 8))));
set('Trunk', 'Lying flat', `${d(C.trunkFromFloor(Wt))} off the floor at the reach`);
set('Rotation', 'Square', `Upper trunk turned about ${Math.abs(Kp.topR.rot)}° (spine rotation) toward the opposite leg; right hand reaches the left shin (wrist target missed by ${tipErr} cm)`);
set('Legs', `Straight, each ${LEG.abd}° out, resting on the mat`, `Unchanged (heels at most ${r1(rep.heel[1])} cm up)`);
set('Tempo', 'Lying 0.5 s', '1.2 s up, 0.5 s reach, 1.3 s down; right then left');
K.done(ex, ID, { slide: rep.slide, floor: rep.floor }, [[rep.limits.length === 0, `limits ${rep.limits.slice(0, 3)}`], [gap > -1, `arm into the body ${r1(gap)}`], [rep.heel[1] < 2, `legs lift ${rep.heel[1]}`], [tipErr < 3, `reach missed ${tipErr}`]]);
console.log(`Straight Leg Opposite Sit-up: wrote ${L.write(ex)} peak ${pk.toFixed(1)} gap ${r1(gap)} tip ${tipErr}\n  ${JSON.stringify(rep)}`);
if (process.env.DBG) { const W = L.fk(poses.topR); const T = tgtOf(W, +(process.env.FR || 0.6), 8); console.log('S', W.shoulder_r.p.map(r1), 'T', T.map(r1), 'dist', r1(V.len(V.sub(T, W.shoulder_r.p))), 'reach', r1(L.reach(0)), 'wrist', W.wrist_r.p.map(r1), JSON.stringify(poses.topR.ch.shoulder_r), poses.topR.ch.elbow_r.flex, 'hipL', W.hip_l.p.map(r1), 'ankL', W.ankle_l.p.map(r1)); }
