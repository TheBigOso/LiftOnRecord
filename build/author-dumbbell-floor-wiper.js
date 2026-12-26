// Dumbbell Floor Wiper: supine
// on a mat, head resting, one dumbbell held by its ends on straight arms over the chest (b7-14 wheelKey, palms on the
// plates), straight legs together pointing up. Lower the legs to the right by rolling the pelvis while the upper back,
// shoulders and the dumbbell stay still, bring them back through the middle and lower them to the left. Pelvis roll with
// the upper back locked (b7-37 makeTwist, as author-lying-raised-shoulders-windshield-wiper.js); the arm channels are the
// same at every key, so the dumbbell stays fixed over the chest. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/core-a');
const K = require('./families/b7-37');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-floor-wiper.json');

const LEN = 28, GAP = 23;
let base = K.supine90(0);
base = K.legHK(K.legHK(base, 'r', 86, 3, -25, -3), 'l', 86, 3, -25, -3);
base.ch.sc_r = base.ch.sc_l = { protract: 8, elevate: 0 };
{ const W = L.fk(base), mid = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5); const q = B.wheelKey(base, V.add(mid, [0, +(process.env.REACH || 55), 0]), [0, 0, 1], [0, 1, 0], null, { gap: GAP, flex: 6 });
  for (const j of ['shoulder_r', 'shoulder_l', 'elbow_r', 'elbow_l', 'wrist_r', 'wrist_l']) base.ch[j] = clone(q.ch[j]); var armErr = q.__err; }
const twist = K.makeTwist(base);
const TW = +(process.env.TW || 50);
const poses = { mid: twist(0), r1: twist(TW * 0.45), r2: twist(TW), r2h: twist(TW + 2), r3: twist(TW * 0.5), l1: twist(-TW * 0.45), l2: twist(-TW), l2h: twist(-TW - 2), l3: twist(-TW * 0.5) };
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const side = (p, ph) => { const a = ph.start, d = ph.end - ph.start; return [[`${p}1`, a + d * 0.22], [`${p}2`, a + d * 0.44], [`${p}2h`, a + d * 0.58], [`${p}3`, a + d * 0.8], ['mid', ph.end]]; };
const keyframes = K.keysFrom([['mid', 0], ['mid', T.right.start], ...side('r', T.right), ...side('l', T.left), ['mid', T.reset.end]]);
const ex = C.buildModule(meta, poses, keyframes, []);
ex.props = [...ex.props, { id: 'db', kind: 'dumbbell', size: [LEN, 11, 11], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' } }];
const W0 = L.fk(poses.mid), T6 = W0.spine_t6.p;
const tl = L.R.buildTimeline(ex);
let clr = { d: 1e9 }; for (let t = 0; t <= tl.duration; t += 0.04) { const c = B.wheelClear(L.R.evalPose(L.rig, tl.pose(t), []), LEN); if (c.d < clr.d) clr = { d: +c.d.toFixed(2), what: c.what, t: +t.toFixed(2) }; }
const kin = ex.exercise.kinematics, Wr = L.fk(poses.r2);
kin[0].setup = 'Legs pointing up, pelvis square'; kin[0].peak = `Pelvis rolled ${Math.round(K.hipTilt(Wr))}° to each side (legs lowered with it)`;
kin[1].setup = `Upper back flat; arms straight (elbow ${Math.round(B.elbowAng(W0))}°), dumbbell over the chest`; kin[1].peak = 'Unchanged (the twist is solved with the upper back locked)';
kin[2].setup = `${Math.round(poses.mid.ch.hip_r.flex)}°`; kin[2].peak = 'Held';
kin[3].setup = 'Middle 0.6 s'; kin[3].peak = '3.6 s per side (down, short pause, back up)';
K.finish('dumbbell-floor-wiper', ex, { lo: 4, hi: 4, fns: { upperBack: (W) => V.len(V.sub(W.spine_t6.p, T6)), tilt: K.hipTilt, feet: (W) => C.minOf(W, ['foot_r', 'foot_l']) },
  extra: (rep) => [rep.upperBack[1] > 0.8 && 'upper back moves', clr.d < -0.3 && `dumbbell clearance ${JSON.stringify(clr)}`, armErr > 1 && 'hands miss the dumbbell'] });
console.log('  arms', JSON.stringify(armErr), 'clr', JSON.stringify(clr));
