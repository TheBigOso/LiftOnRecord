// Bodyweight Standing Close grip One Arm Row (GymVisual #17612; page not readable here, movement from the name and
// standard coaching): hold a sturdy upright post (or door frame) at chest height with the right hand, feet close to its
// base, and lean back on a straight arm with the body straight from heels to head; row the chest toward the hand (elbow
// close to the body, shoulder blade squeezing) so the body comes more upright, then lower back to the straight-arm lean;
// three reps. Left arm relaxed by the side. Standing base and planted flat feet from author-standing-alternate-glute-kickback.js;
// the body turns as one line about the ankles (root pitch with the legs re-seated); the right hand is planted on the post
// with the grip orientation taken from a fitted start pose (neutral grip, palm facing in).
const B = require('./families/b8-53');
const { r1, clone, dg, L, V } = B;
const meta = B.meta('bodyweight-standing-close-grip-one-arm-row');
const S = B.src('standing-alternate-glute-kickback'), stand = S.poses.mid, LC = S.contacts;
const LMAX = L.UA + L.FA, LEAN0 = 18, LEAN1 = 8;
const W0 = L.fk(stand, LC), FEET = { r: W0.ankle_r.p.slice(), l: W0.ankle_l.p.slice() };
const leftArm = (p) => { p.ch.shoulder_l = { plane: -10, elev: 16, axial: 0 }; p.ch.elbow_l = { flex: 18 }; p.ch.wrist_l = { pron: 70, flex: 0, dev: 0 }; p.ch.sc_l = { protract: 2, elevate: 0 }; return p; };
function lean(th) {
  const p = leftArm(clone(stand)); p.root.rot = { pitch: th, roll: 0 };
  for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: 0, abd: stand.ch[`hip_${s}`].abd, rot: stand.ch[`hip_${s}`].rot }; p.ch[`knee_${s}`] = { flex: 2 }; p.ch[`ankle_${s}`] = { dorsi: r1(-th) }; }
  return L.solvePose(p, ['root.pos.0', 'root.pos.1'], [L.obj.at('ankle_r', FEET.r, 3), L.obj.at('ankle_l', FEET.l, 3)]).pose;   // FK legs, straight line
}
// start: straight arm reaching forward from the leaning chest to the post, hand in front of the sternum (close grip)
const p0 = lean(LEAN0), Wp = L.fk(p0);
const dirA = [Math.cos(LEAN0 * Math.PI / 180), Math.sin(LEAN0 * Math.PI / 180) * 0.25, 0];
const handAt = (kz) => V.add(Wp.shoulder_r.p, V.scale(V.norm(V.add(dirA, [0, 0, kz])), 0.99 * LMAX));
let kz = 0; for (let i = 0; i < 40 && handAt(kz)[2] > 2; i++) kz -= 0.02;   // hand in front of the sternum: the post is straddled by the feet
const HAND = handAt(kz).map(r1);
const fitArm = L.solvePose(Object.assign(clone(p0), { ch: Object.assign(clone(p0.ch), { shoulder_r: { plane: 100, elev: 95, axial: 0 }, elbow_r: { flex: 10 }, wrist_r: { pron: 0, flex: 0, dev: 0 } }) }),
  ['ch.shoulder_r.plane', 'ch.shoulder_r.elev', 'ch.shoulder_r.axial', 'ch.elbow_r.flex', 'ch.wrist_r.pron'],
  [L.obj.at('wrist_r', HAND, 4), (W) => { const palm = B.Q.rot(W.wrist_r.q, [1, 0, 0]); return [(palm[2] + 1) * 4]; }, (W) => { const fing = V.norm(V.sub(W.handtip_r.p, W.wrist_r.p)); return [(fing[1] - 0.15) * 2, Math.min(0, fing[0]) * 4]; }]).pose;
const handRot = L.fk(fitArm).wrist_r.q.map((v) => +v.toFixed(6));
const armC = Object.assign(L.handContact('r'), { label: 'Right hand (post)', pole: [-0.6, -1, 0.5], handRot });
const contacts = [armC, ...LC];
const key = (th) => { const p = lean(th); p.ch.shoulder_r = clone(fitArm.ch.shoulder_r); p.ch.elbow_r = clone(fitArm.ch.elbow_r); p.ch.wrist_r = clone(fitArm.ch.wrist_r); p.ch.sc_r = { protract: r1(4 - 14 * (LEAN0 - th) / (LEAN0 - LEAN1)), elevate: 0 }; p.ik = { arm_r: { target: HAND, weight: 1 }, leg_r: { target: FEET.r, weight: 1 }, leg_l: { target: FEET.l, weight: 1 } }; return p; };
const FS = [0, 0.25, 0.5, 0.75, 1], poses = {};
FS.forEach((f, i) => { poses[`k${i}`] = key(LEAN0 + (LEAN1 - LEAN0) * f); });
poses.sq = key(LEAN1 - 0.6);
const pull = (ph) => [['k1', ph, 0.3], ['k2', ph, 0.55], ['k3', ph, 0.8], ['k4', ph, 0.95], ['sq', ph, 1]];
const back = (ph, end = 1) => [['k4', ph, 0.12], ['k3', ph, 0.35], ['k2', ph, 0.6], ['k1', ph, 0.82], ['k0', ph, 1]].map(([k, p, f]) => [k, p, r1(f * end * 1000) / 1000]);
const list = [['k0', 'setup', 0], ['k0', 'setup', 1], ...pull('pull1'), ...back('back1'), ...pull('pull2'), ...back('back2'), ...pull('pull3'), ...back('back3', 0.75), ['k0', 'end']];
const POST = { id: 'post', kind: 'box', center: [r1(HAND[0] + 5.5), 0, r1(HAND[2] - 2)], size: [6, 215, 6] };
const ex = B.build(meta, { contacts, poses, list, props: [POST] });
const elbow = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p));
const Wa = L.fk(poses.k0, contacts), Wb = L.fk(poses.k4, contacts);
const reach = (W) => V.len(V.sub(W.shoulder_r.p, HAND));
// body must stay clear of the post: sampled points along the feet, shins and trunk with their radii vs the post box
const boxD = (P) => { const dx = Math.max(Math.abs(P[0] - POST.center[0]) - 3, 0), dz = Math.max(Math.abs(P[2] - POST.center[2]) - 3, 0); return Math.hypot(dx, dz); };
const segs = [['ankle_r', 'toe_r', 4.6], ['ankle_l', 'toe_l', 4.6], ['knee_r', 'ankle_r', 4.5], ['knee_l', 'ankle_l', 4.5], ['hip_r', 'knee_r', 7], ['hip_l', 'knee_l', 7], ['pelvis', 'neck_c7', 13]];
const postGap = (W) => Math.min(...segs.flatMap(([a, b, r]) => [0, 0.25, 0.5, 0.75, 1, 1.25].map((t) => boxD(V.add(W[a].p, V.scale(V.sub(W[b].p, W[a].p), t))) - r)));
B.finish(ex, { kinRows: {
  Elbow: [`${dg(elbow(Wa))} (arm nearly straight, ${r1(reach(Wa))} cm shoulder to wrist)`, `${dg(elbow(Wb))} at the end of the row`],
  'Body lean': [`${dg(LEAN0)} back from vertical, heels to head in one line`, `${dg(LEAN1)} at the end of the row`],
  Tempo: ['Lean 0.8 s', '1 s row, 1.4 s back, three reps'],
}, extra: [[elbow(Wb) > 70, `row too short (${r1(elbow(Wb))})`], [reach(Wa) < LMAX, 'arm overreaches'], [Math.min(postGap(Wa), postGap(Wb)) > 0.5, `body into the post (${r1(Math.min(postGap(Wa), postGap(Wb)))})`]] });
console.log('  elbow', r1(elbow(Wa)), r1(elbow(Wb)), 'hand', HAND, 'post gap', r1(postGap(Wb)), 'reach', r1(reach(Wa)));
