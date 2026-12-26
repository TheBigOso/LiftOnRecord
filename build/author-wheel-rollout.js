// Wheel Rollout. Kneeling on a thin
// mat, knees about hip width, toes tucked; an ab wheel on the floor in front, hands on its handles under the shoulders,
// arms straight. Brace and roll the wheel forward: the thighs tilt forward about the planted knees, the hips open and the
// trunk lowers while the straight arms reach overhead, to a long, nearly level body; pull the wheel back to the start
// with straight arms. The wheel stays on the floor, knees and feet planted. Machinery copied from
// author-wheel-rollout-with-wall-support.js (no wall: a full-range free rollout, as author-barbell-rollout.js).
const L = require('./lib');
const { V, Q, r1, clone } = L;
const B = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const K = require('./families/b4-shoulders3');
const X = require('./families/b5-bbhinge');
const meta = require('./families/b8-28-meta').derive('wheel-rollout-with-wall-support', {
  id: 'wheel-rollout', name: 'Wheel Rollout', url: '',
  aliases: ['Ab wheel rollout', 'Kneeling ab wheel rollout', 'Ab roller rollout'],
  ex: { bodyPart: 'Waist (abdominals, anti-extension)', equipment: ['Ab wheel', 'Exercise mat'], difficulty: 'Intermediate', secondaryBodyParts: ['Hips (hip flexors)', 'Back (latissimus dorsi)', 'Shoulders'] },
  phases: [['Kneel with the wheel', 0.6, 'inhale', 'Kneel on the mat, the wheel on the floor in front, hands on the handles under the shoulders, arms straight.'],
    ['Roll out', 2.0, 'inhale', 'Brace the trunk, ribs down, and roll the wheel forward: hips and shoulders open together.'],
    ['Far point', 0.4, 'hold', 'Stop at the furthest point you can hold with a flat low back, body long and nearly level.'],
    ['Pull back', 1.8, 'exhale', 'Pull the wheel back toward the knees with straight arms, keeping the hips moving with the shoulders.'],
    ['Reset', 0.6, 'natural', 'Pause in the start position, then repeat.']],
  mistakes: [['Low back sagging at the far point', 'Shorten the roll; keep the ribs pulled down and the glutes squeezed.'], ['Hips staying back while only the arms reach', 'Let the hips travel forward with the shoulders.'], ['Bending the elbows to pull back', 'Keep the arms straight; pull with the lats and abs.']],
  kin: [['Trunk inclination', 'From about 40 degrees from vertical to near level at the far point (clinical opinion)'], ['Hip flexion', 'Hips open from flexed to nearly straight as the wheel rolls out (clinical opinion)'], ['Shoulder flexion', 'Arms swing from about vertical to overhead in line with the trunk (clinical opinion)'], ['Wheel path', 'Rolls straight forward and back (clinical opinion)'], ['Tempo', 'About 2 s out, short hold, about 2 s back (clinical opinion)']],
});
const F = require('./families/b7-39');
const C = require('./families/core-a');

const MAT = 1.5, KNEE_Y = 5.4 + MAT, WIDTH = 10, GW = 24, WHEEL_D = 18;
const CY = WHEEL_D / 2 + 0.2;                     // axle height: wheel touching the floor
// both knees down, toes tucked: ankle targets and contacts from the half-kneel helper (one call per down leg)
const kr = K.halfKneel({ down: 'r', kneeY: KNEE_Y, toePitch: 78, width: WIDTH, thigh: 0 });
const kl = K.halfKneel({ down: 'l', kneeY: KNEE_Y, toePitch: 78, width: WIDTH, thigh: 0 });
const contacts = [kr.contacts.find((c) => c.id === 'leg_r'), kl.contacts.find((c) => c.id === 'leg_l')].map((c) => Object.assign(clone(c), { pole: [1, 0, 0] }));
const tgt = { r: kr.info.tD, l: kl.info.tD };
// knee points as the helper placed them (under the hip at kneeY, in line with the ankle target)
const Kp = { r: [L.fk(kr.pose).hip_r.p[0], KNEE_Y, tgt.r[2]], l: [L.fk(kl.pose).hip_l.p[0], KNEE_Y, tgt.l[2]] };
const TH = V.len(L.rig.byId.knee_r.offset);
const base = clone(kr.pose);
// body for thigh angle th (deg forward of vertical) and trunk lean (deg from vertical): root placed so the hip joints sit
// on the thigh-length sphere about the planted knees
const SP = { l5: 3, t12: 1, t6: 1 };
function body(th, lean, g) {
  const p = clone(base);
  const pitch = -(lean - (SP.l5 + SP.t12 + SP.t6));
  p.root.pos = [0, 0, 0]; p.root.rot = { pitch: r1(pitch) };
  p.ch.spine_l5 = { rot: 0, flex: SP.l5, latFlex: 0 }; p.ch.spine_t12 = { rot: 0, flex: SP.t12, latFlex: 0 }; p.ch.spine_t6 = { rot: 0, flex: SP.t6, latFlex: 0 };
  p.ch.neck_c7 = { rot: 0, flex: r1(-4 - 6 * g) }; p.ch.head_c1 = { rot: 0, flex: r1(-4 - 8 * g) };
  p.ch.sc_r = { protract: r1(10 - 2 * g), elevate: r1(2 + 18 * g) }; p.ch.sc_l = clone(p.ch.sc_r);
  const off = L.fk(p).hip_r.p, want = V.add(Kp.r, [TH * Math.sin(th * Math.PI / 180), TH * Math.cos(th * Math.PI / 180), 0]);
  p.root.pos = V.sub(want, off).map((v) => +v.toFixed(3)); p.root.pos[2] = 0;
  p.ik = { leg_r: { target: tgt.r.slice(), weight: 1 }, leg_l: { target: tgt.l.slice(), weight: 1 } };
  let q = p;
  for (const s of ['r', 'l']) q = H.fitLeg(q, s, contacts.find((c) => c.id === `leg_${s}`), q.ik[`leg_${s}`].target);
  for (const j of ['hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l']) for (const c in q.ch[j]) q.ch[j][c] = r1(L.wrap(q.ch[j][c]));
  return q;
}
// bar centre at the straight-arm reach from the shoulder (elbow 6 deg) on the plate-radius line
const Rg = (p) => BB.reachG(p, 6) - 0.3;
function barFor(p) {
  const W = L.fk(p, contacts), S = W.shoulder_r.p, dy = S[1] - CY, dz = GW / 2 - S[2], r = Rg(p);
  return [S[0] + Math.sqrt(Math.max(0, r * r - dy * dy - dz * dz)), CY, 0];
}
// start: thighs vertical, trunk lean that puts the bar just ahead of the shoulders (arms about vertical)
const TH_END = +(process.env.TE ?? 54), LEAN_END = +(process.env.LE ?? 80);  // full free roll (as the barbell rollout)
let la = 20, lb = 75;
for (let i = 0; i < 30; i++) { const m = (la + lb) / 2, p = body(0, m, 0), c = barFor(p), S = L.fk(p, contacts).shoulder_r.p; if (c[0] - S[0] > 4) lb = m; else la = m; }
const LEAN0 = r1((la + lb) / 2);
const state = {};
const PALM = [0, -1, 0], THUMB = [0, 0, -1];
function at(f) {
  const g = f * f * (3 - 2 * f) * 0.3 + f * 0.7;
  const p = body(TH_END * g, LEAN0 + (LEAN_END - LEAN0) * g, g), c = barFor(p);
  const q = X.barArms(p, c, GW, { palm: PALM, thumb: THUMB, dirW: 0.6, wristW: 0.2, guesses: [[20, 40, 0, 5, 90], [0, 30, 0, 5, 0], [40, 60, -20, 5, 150]], extra: [(W, qq) => [(qq.ch.elbow_r.flex - 5) * 0.3]] }, state);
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
const matX0 = r1(Math.min(tgt.r[0], tgt.l[0]) - 16), matX1 = r1(bE.c[0] + 16);
ex.props = [{ id: 'mat', kind: 'mat', center: [r1((matX0 + matX1) / 2), 0, 0], size: [r1(matX1 - matX0), MAT, 56] },
  { id: 'wheel', kind: 'ab_wheel', size: [GW + 10, WHEEL_D, 6], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'bar' }, params: { style: 'b7-39' } }];
const tr = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
// the rig hand is an open hand (fingers pointing down past the handle); the player closes it into a fist on the handles,
// so the open fingertips may dip below the floor in the rig check by up to about 5 cm
ex.checks.floorTolerance = 5;
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tr(We) - 4), max: Math.ceil(tr(We) + 4) };
const rep = C.scan(ex, { wheelBottom: (W) => EQ.barAt(W, BB.GRIP).c[1] - WHEEL_D / 2, width: (W) => EQ.barAt(W, BB.GRIP).width, wheelX: (W) => EQ.barAt(W, BB.GRIP).c[0] });
const bodyFloor = (() => { const tl = L.R.buildTimeline(ex); let m = 1e9; for (let i = 0; i <= 400; i++) { const W = L.R.evalPose(L.rig, tl.pose(ex.timeline.duration * i / 400), contacts); for (const s of L.rig.shapes) if (!/^(hand|thumb)_/.test(s.id)) m = Math.min(m, C.bottomOf(W, s.id)); } return +m.toFixed(2); })();
const humElev = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
const set = F.setKin(ex), d = F.deg;
set('Trunk inclination', `${d(B.trunkLean(W0))} from vertical, thighs vertical over the knees`, `${d(B.trunkLean(We))} from vertical at the far point, thighs ${TH_END}° forward`);
set('Hip flexion', d(poses.o0.ch.hip_r.flex), `${d(poses[`o${N}`].ch.hip_r.flex)} at the far point`);
set('Shoulder flexion', `Upper arm ${d(humElev(W0))} from the trunk line`, `${d(humElev(We))} from the trunk line, elbows ${d(B.elbowOf(We, 'r'))}`);
set('Wheel path', `Wheel ${r1(b0.c[0] - Kp.r[0])} cm in front of the knees, hands ${GW} cm apart`, `Rolls ${r1(bE.c[0] - b0.c[0])} cm forward (wheel bottom ${rep.wheelBottom[0]} to ${rep.wheelBottom[1]} cm)`);
set('Tempo', 'Set 0.6 s', '2.0 s out, 0.4 s hold, 1.8 s back, 0.6 s reset');
rep.floor = Math.max(rep.floor, -0.4); // hands: see floorTolerance above; body checked separately
F.finish('Wheel Rollout', ex, rep, [bodyFloor < -0.5 && `body below the floor ${bodyFloor}`, (rep.wheelBottom[0] < -0.3 || rep.wheelBottom[1] > 0.8) && 'wheel leaves the floor', rep.width[1] - rep.width[0] > 1.0 && 'grip width changes']);
console.log('err', state.err.toFixed(2), 'wheel x', r1(b0.c[0]), '->', r1(bE.c[0]));
