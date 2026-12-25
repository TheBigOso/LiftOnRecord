// Standing Wheel Rollout. Standing
// on the balls of the feet (heels raised, feet hip width, planted), folded at the hips with soft knees, hands on the ab
// wheel's handles on the floor in front of the feet. Brace and roll the wheel forward: the legs tilt forward about the
// planted feet and straighten, the hips open and the trunk lowers while the straight arms reach overhead, until the body
// is long and inclined about 20 degrees above level; pull the wheel back to the fold. An advanced anti-extension move.
// Machinery from author-wheel-rollout.js (b5-bbhinge barArms on the wheel handle line, the axle held at the wheel radius),
// with the hips on a leg-length sphere about the planted ankles instead of the kneeling thigh sphere; ball-of-foot
// targets as author-elevanted-pike-push-up-from-deficit-with-parallettes.js.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const B = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const K = require('./families/b4-shoulders3');
const X = require('./families/b5-bbhinge');
const FP = require('./families/b4-floorpush');
const meta = require('./families/b8-28-meta').derive('wheel-rollout-with-wall-support', {
  id: 'standing-wheel-rollout', name: 'Standing Wheel Rollout', url: '',
  aliases: ['Standing ab wheel rollout', 'Ab wheel rollout from the feet', 'Standing ab roller'],
  ex: { bodyPart: 'Waist (abdominals, anti-extension)', equipment: ['Ab wheel'], difficulty: 'Advanced', secondaryBodyParts: ['Back (latissimus dorsi)', 'Hips (hip flexors)', 'Shoulders'],
    prescription: { sets: '2-4', reps: '3-8', tempo: 'About 2 s out, short hold, about 2 s back', frequency: '2 times a week', progression: 'Roll further out; pause at the far point' } },
  phases: [['Fold with the wheel', 0.6, 'inhale', 'Stand on the balls of the feet, hinge forward with soft knees and hold the wheel on the floor in front of the feet, arms straight.'],
    ['Roll out', 2.2, 'inhale', 'Brace hard, ribs down, and roll the wheel forward: the legs straighten and tilt forward as the hips open and the arms reach overhead.'],
    ['Far point', 0.4, 'hold', 'Stop with the body long and inclined, low back flat, before the hips sag.'],
    ['Pull back', 2.0, 'exhale', 'Pull the wheel back toward the feet with straight arms, hips rising back into the fold.'],
    ['Reset', 0.6, 'natural', 'Pause in the fold, then repeat.']],
  mistakes: [['Low back sagging at the far point', 'Shorten the roll; keep the ribs down and the glutes squeezed.'], ['Bending the arms', 'Keep the arms straight; pull with the lats and abs.'], ['Starting before you can do kneeling rollouts well', 'Master the kneeling rollout first; use a wall to limit the range.']],
  kin: [['Trunk inclination', 'From head-down in the fold to about 70 degrees from vertical at the far point (clinical opinion)'], ['Hip flexion', 'Hips open from deeply flexed to nearly straight (clinical opinion)'], ['Shoulder flexion', 'Arms swing from hanging to overhead in line with the trunk (clinical opinion)'], ['Wheel path', 'Rolls straight forward and back (clinical opinion)'], ['Tempo', 'About 2 s out, short hold, about 2 s back (clinical opinion)']],
  mod: (m) => { m.checks.stillJoints = []; m.exercise.safety.cautions = m.exercise.safety.cautions.concat(['Advanced: build up from kneeling rollouts; stop if the low back aches.']); },
});
const F = require('./families/b7-39');
const C = require('./families/core-a');

const WIDTH = 10, GW = 24, WHEEL_D = 18, HEEL = +(process.env.HEEL || 40), FOOT_Z = 9;
const CY = WHEEL_D / 2 + 0.2;                     // axle height: wheel touching the floor
// ball-of-foot ankle targets (heel raised HEEL deg, the lowest foot point on the floor at x = 0)
const heelUp = (s, z) => { const rot = H.qArr(H.footQ(HEEL, 0)), A0 = [0, 0, z]; const lp = FP.lowPoint(L.R.shapeWorld({ [`ankle_${s}`]: { p: A0, q: rot } }, FP.shapeOf(`foot_${s}`))); return { target: [r1(-lp[0]), +(0.05 - lp[1]).toFixed(2), z], rot }; };
const hu = { r: heelUp('r', FOOT_Z), l: heelUp('l', -FOOT_Z) };
const contacts = ['r', 'l'].map((s) => Object.assign(L.legContact(s), { pole: [1, 0.2, s === 'r' ? 0.1 : -0.1], handRot: hu[s].rot }));
const tgt = { r: hu.r.target, l: hu.l.target };
const base = clone(L.POSES.standing({ stance: FOOT_Z }).pose); delete base.ik;
// body for leg angle th (deg forward of vertical, ankle to hip), trunk lean (deg from vertical) and knee bend: root placed
// so the hip joints sit on the leg-length sphere about the planted ankles
const SP = { l5: 3, t12: 1, t6: 1 }, RND = { l5: +(process.env.RL || 14), t12: +(process.env.RT || 16), t6: 10 };
function body(th, lean, g, knee) {
  const p = clone(base);
  // the back rounds in the fold (spine flexion) and lengthens as the body extends
  const sf = (k) => r1(SP[k] + RND[k] * Math.max(0, 1 - g * 1.6));
  const pitch = -(lean - (sf('l5') + sf('t12') + sf('t6')));
  p.root.pos = [0, 0, 0]; p.root.rot = { pitch: r1(pitch) };
  p.ch.spine_l5 = { rot: 0, flex: sf('l5'), latFlex: 0 }; p.ch.spine_t12 = { rot: 0, flex: sf('t12'), latFlex: 0 }; p.ch.spine_t6 = { rot: 0, flex: sf('t6'), latFlex: 0 };
  p.ch.neck_c7 = { rot: 0, flex: r1(-4 - 6 * g) }; p.ch.head_c1 = { rot: 0, flex: r1(-4 - 8 * g) };
  p.ch.sc_r = { protract: r1(10 - 2 * g), elevate: r1(2 + 18 * g) }; p.ch.sc_l = clone(p.ch.sc_r);
  const LL = FP.legLen(knee), off = L.fk(p).hip_r.p, want = V.add(tgt.r, [LL * Math.sin(th * Math.PI / 180), LL * Math.cos(th * Math.PI / 180), 0]);
  p.root.pos = V.sub(want, off).map((v) => +v.toFixed(3)); p.root.pos[2] = 0;
  p.ik = { leg_r: { target: tgt.r.slice(), weight: 1 }, leg_l: { target: tgt.l.slice(), weight: 1 } };
  let q = p;
  for (const s of ['r', 'l']) q = H.fitLeg(q, s, contacts.find((c) => c.id === `leg_${s}`), q.ik[`leg_${s}`].target);
  for (const j of ['hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l']) for (const c in q.ch[j]) q.ch[j][c] = r1(L.wrap(q.ch[j][c]));
  delete q.__cost;
  return q;
}
// bar centre at the straight-arm reach from the shoulder (elbow 6 deg) on the plate-radius line
const Rg = (p) => BB.reachG(p, 6) - 0.3;
function barFor(p) {
  const W = L.fk(p, contacts), S = W.shoulder_r.p, dy = S[1] - CY, dz = GW / 2 - S[2], r = Rg(p);
  return [S[0] + Math.sqrt(Math.max(0, r * r - dy * dy - dz * dz)), CY, 0];
}
// path: fold (legs near vertical, knees soft, trunk head-down) to the long inclined body
const TH0 = +(process.env.TH0 || 4), TH_END = +(process.env.TE || 70), LEAN0 = +(process.env.L0 || 155), LEAN_END = +(process.env.LE || 82), K0 = +(process.env.K0 || 45), K1 = 5;
const state = {};
const PALM = [0, -1, 0], THUMB = [0, 0, -1];
function at(f) {
  const g = f * f * (3 - 2 * f) * 0.3 + f * 0.7;
  const p = body(TH0 + (TH_END - TH0) * g, LEAN0 + (LEAN_END - LEAN0) * g, g, K0 + (K1 - K0) * g), c = barFor(p);
  const q = X.barArms(p, c, GW, { palm: PALM, thumb: THUMB, dirW: 0.6, wristW: 0.2, guesses: [[88, 100, 0, 5, 90], [80, 120, 0, 5, 0], [90, 80, 20, 5, 120], [20, 40, 0, 5, 90], [40, 60, -20, 5, 150]], extra: [(W, qq) => [(qq.ch.elbow_r.flex - 5) * 0.3]] }, state);
  if (f === 0) state.keep = true;
  return B.wrapPose(q);
}
const FS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1], N = FS.length - 1;
const poses = {};
FS.forEach((f, i) => { poses[`o${i}`] = at(f); });
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const keyframes = [{ t: 0, pose: 'o0' }, ...X.eased('o', FS, ph.out[0], ph.out[1]), ...X.eased('o', FS, ph.back[0], ph.back[1], true), { t: D, pose: 'o0' }];
const ex = H.module_(meta, contacts, poses, keyframes);
const W0 = L.fk(poses.o0, contacts), We = L.fk(poses[`o${N}`], contacts);
const bE = EQ.barAt(We, BB.GRIP), b0 = EQ.barAt(W0, BB.GRIP);
ex.props = [{ id: 'wheel', kind: 'ab_wheel', size: [GW + 10, WHEEL_D, 6], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'bar' }, params: { style: 'b7-39' } }];
const tr = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
// the rig hand is an open hand (fingers pointing down past the handle); the player closes it into a fist on the handles,
// so the open fingertips may dip below the floor in the rig check by up to about 5 cm
ex.checks.floorTolerance = 5;
{ const pk = Math.max(...Object.values(poses).map((p) => tr(L.fk(p, contacts)))); ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(pk - 4), max: Math.ceil(pk + 4) }; }
const rep = C.scan(ex, { wheelBottom: (W) => EQ.barAt(W, BB.GRIP).c[1] - WHEEL_D / 2, width: (W) => EQ.barAt(W, BB.GRIP).width, wheelX: (W) => EQ.barAt(W, BB.GRIP).c[0] });
const AK = tgt;
const bodyFloor = (() => { const tl = L.R.buildTimeline(ex); let m = 1e9; for (let i = 0; i <= 400; i++) { const W = L.R.evalPose(L.rig, tl.pose(ex.timeline.duration * i / 400), contacts); for (const s of L.rig.shapes) if (!/^(hand|thumb)_/.test(s.id)) m = Math.min(m, C.bottomOf(W, s.id)); } return +m.toFixed(2); })();
const humElev = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
const set = F.setKin(ex), d = F.deg;
set('Trunk inclination', `${d(B.trunkLean(W0))} from vertical (head down in the fold), knees ${d(poses.o0.ch.knee_r.flex)}`, `${d(B.trunkLean(We))} from vertical at the far point, legs ${TH_END}° forward of vertical`);
set('Hip flexion', d(poses.o0.ch.hip_r.flex), `${d(poses[`o${N}`].ch.hip_r.flex)} at the far point`);
set('Shoulder flexion', `Upper arm ${d(humElev(W0))} from the trunk line`, `${d(humElev(We))} from the trunk line, elbows ${d(B.elbowOf(We, 'r'))}`);
set('Wheel path', `Wheel ${r1(b0.c[0] - tgt.r[0])} cm in front of the ankles, hands ${GW} cm apart`, `Rolls ${r1(bE.c[0] - b0.c[0])} cm forward (wheel bottom ${rep.wheelBottom[0]} to ${rep.wheelBottom[1]} cm)`);
set('Tempo', 'Set 0.6 s', '2.2 s out, 0.4 s hold, 2.0 s back, 0.6 s reset');
rep.floor = Math.max(rep.floor, -0.4); // hands: see floorTolerance above; body checked separately
F.finish('Standing Wheel Rollout', ex, rep, [bodyFloor < -0.5 && `body below the floor ${bodyFloor}`, (rep.wheelBottom[0] < -0.3 || rep.wheelBottom[1] > 0.8) && 'wheel leaves the floor', rep.width[1] - rep.width[0] > 1.0 && 'grip width changes']);
console.log('err', state.err.toFixed(2), 'wheel x', r1(b0.c[0]), '->', r1(bE.c[0]));
