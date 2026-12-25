// Lying Side Reverse Crunch: a
// side-lying knee tuck. Lying on the left side on a mat, hips and legs stacked and long, the right (top) hand behind the
// head, the left hand palm down on the mat in front of the chest for balance (planted). Draw both knees up toward the
// chest, curling the pelvis a little, squeeze, then push the legs back out long. The bottom leg glides on the mat, the
// top leg stays on it. Authored on the right (authoredSide right: lying on the left side; the player mirrors).
// Side-lying base as author-side-crunch.js (root yaw -90 / roll +90, pitch 180 lays the pelvis on its left side).
const L = require('./lib');
const { V, r1, clone } = L;
const CA = require('./families/core-a');
const CB = require('./families/core-b');
const M = require('./families/b4-core2');
const K = require('./families/b7-37');
const F = require('./families/b6-20');
const meta = require('./meta/lying-side-reverse-crunch.json');

let p = M.lie({ kneeFlex: 0, headRest: 'free' });
p.root.rot = { yaw: -90, pitch: 180, roll: 90 };
for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { rot: 0, flex: 0, latFlex: 0 };
p.ch.hip_r = { flex: 12, abd: -9, rot: 0 }; p.ch.hip_l = { flex: 12, abd: 0, rot: 0 };
p.ch.knee_r = { flex: 15 }; p.ch.knee_l = { flex: 15 }; p.ch.ankle_r = { dorsi: -25 }; p.ch.ankle_l = { dorsi: -25 };
const hipLow = (W) => Math.min(M.bottomOf(W, 'pelvis'), M.bottomOf(W, 'buttock_l'), M.bottomOf(W, 'thigh_l'), M.bottomOf(W, 'quad_l'));
const shLow = (W) => Math.min(M.bottomOf(W, 'deltoid_l'), M.bottomOf(W, 'ribcage'), M.bottomOf(W, 'chest'));
CB.neck(p, 4);
p.ch.sc_l = { protract: 28, elevate: 4 };
const ABD = ['ch.hip_r.abd', 'ch.hip_l.abd'];
const HC = [Object.assign(L.handContact('l'), { pole: [0.3, 1, 0] })];
let HAND_L = null;
const fitBody = (q, fitHand = true) => {
  for (let it = 0; it < 4; it++) {
    q = L.solvePose(q, ['root.pos.1', 'root.rot.roll'], [(W) => [(hipLow(W)) * 4, (shLow(W)) * 4]], { iters: 300 }).pose;
    q = L.solvePose(q, ABD, [(W) => [(M.minOf(W, ['shank_l', 'calf_l', 'foot_l']) - 0.2) * 3, (W.knee_r.p[1] - W.knee_l.p[1] - 11) * 2], CA.limitPen(ABD, 4), L.obj.reg('ch.hip_r.abd', -8, 0.05), L.obj.reg('ch.hip_l.abd', 0, 0.05)], { iters: 200 }).pose;
    if (fitHand) { const SL = L.fk(q).shoulder_l.p, dH = Math.sqrt(L.reach(60) ** 2 - (SL[1] - 2.6) ** 2 - 64); HAND_L = [r1(SL[0] + 8), 2.6, r1(SL[2] - dH)]; q = CA.fitArm(q, 'l', HAND_L, HC); }
  }
  return q;
};
p = fitBody(p);
for (const k of ['yaw', 'pitch', 'roll']) p.root.rot[k] = r1(p.root.rot[k]);
p.root.pos[1] = r1(p.root.pos[1]);
const ROOT = clone(p.root);
// top hand behind the head
let best = null;
for (const pron of [-30, 30, 90]) for (const axial of [-130, -70]) { const g = { shoulder: { plane: -5, elev: 126, axial }, elbow: { flex: 136 }, wrist: { pron, flex: 16, dev: -20 }, sc: { protract: -2, elevate: 2 } }; const q = CB.cradle(clone(p), { side: 'r', guess: g }); if (!best || q.__cost < best.__cost) best = q; }
delete best.__cost;
const rest = best; rest.ik = { arm_l: { target: HAND_L.slice(), weight: 1 } };
const STAG = +(process.env.STAG || 12);
// legs: hip and knee flexion (both legs), small pelvis curl (lumbar flexion); top leg abduction keeps it on the bottom one
function legs(hip, knee, l5 = 0) {
  const q = clone(rest);
  for (const s of ['r', 'l']) { q.ch[`hip_${s}`] = Object.assign({}, rest.ch[`hip_${s}`], { flex: r1(hip + (s === 'r' ? STAG * (1 - hip / 130) : 0)) }); q.ch[`knee_${s}`] = { flex: r1(knee) }; q.ch[`ankle_${s}`] = { dorsi: r1(-25 + (knee - 15) * 0.1) }; }
  q.ch.spine_l5 = Object.assign({}, rest.ch.spine_l5, { flex: r1(l5) });
  const s = L.solvePose(q, ABD, [(W) => [(M.minOf(W, ['shank_l', 'calf_l', 'foot_l', 'thigh_l']) - 0.3) * 3, Math.min(0, F.legGap(W).d - 0.5) * 10, Math.max(0, F.legGap(W).d - 2) * 1], CA.limitPen(ABD, 4)], { iters: 300 }).pose;
  for (const a of ABD) L.setPathV(s, a, r1(L.getPath(s, a)));
  return CA.fitArm(s, 'l', HAND_L, HC);
}
const poses = { rest: legs(12, 15), in1: legs(55, 60, 4), tuck: legs(100, 112, 12), hold: legs(103, 115, 13), out1: legs(50, 55, 3) };
const T = Object.fromEntries(meta.timeline.phases.map((q) => [q.id, q]));
const mid = (ph) => (ph.start + ph.end) / 2;
const keyframes = K.keysFrom([['rest', 0], ['rest', T.tuck.start], ['in1', mid(T.tuck)], ['tuck', T.tuck.end], ['hold', T.squeeze.end], ['out1', mid(T.extend)], ['rest', T.extend.end], ['rest', T.rest.end]]);
for (const n in poses) console.log('  ', n, JSON.stringify(F.legGap(L.fk(poses[n]))), JSON.stringify([poses[n].ch.hip_r, poses[n].ch.hip_l]));
const ex = CA.buildModule(meta, poses, keyframes, HC);
const ARM = ['hand_l', 'forearm_l', 'upperarm_l', 'thumb_l'], LEGS = ['thigh_r', 'thigh_l', 'shank_r', 'shank_l', 'quad_r', 'quad_l', 'calf_r', 'calf_l', 'foot_r', 'foot_l'];
K.finish('lying-side-reverse-crunch', ex, { fns: { armLeg: (W) => F.shapeGap(W, ARM, LEGS).d, legGap: (W) => F.legGap(W).d, hip: hipLow }, extra: (rep) => [rep.armLeg[0] < -0.5 && 'knees run into the bottom arm', rep.legGap[0] < -0.5 && 'legs interpenetrate'] });
