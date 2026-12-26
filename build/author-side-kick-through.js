// Side Kick Through: the animal
// flow kick-through. From the beast (hands under the shoulders, knees under the hips hovering a few cm off the mat, on the
// balls of the feet), the left hand lifts, the hips turn to the left and the right leg threads under the body and kicks
// straight out to the left side (heel just off the mat), the body now supported on the right hand and the left foot with
// the chest open toward the left and the free hand reaching up; then back to the beast, and the mirror image on the other
// side. Contacts: both hands and feet are planted in the beast; during the kick the supporting hand stays planted (IK,
// weight 1) while the other contacts are released (weight 0) with fitted channels; the supporting foot is refitted every
// key so it stays on its spot (within about 1.5 cm at the ankle) while it pivots on the ball of the foot. Each kick key solves the root (position and
// orientation) toward a slerped pelvis orientation with the support arm at reach and the pelvis height interpolated.
const F = require('./families/b7-38');
const { L, V, Q, R, rig, r1, r3, clone, P, H, CA, CB } = F;
const meta = require('./meta/side-kick-through.json');

/* ---------------- beast: all fours with the knees hovering, on the balls of the feet ---------------- */
const A = P.allFours();
const HT = A.HT;
let beast0 = clone(A.pitchFit); delete beast0.ik;
for (const s of ['r', 'l']) { beast0.ch[`ankle_${s}`] = { dorsi: 20 }; beast0.ch[`knee_${s}`] = { flex: 95 }; }
const KNEE_Y = 9.5, ARM_B = L.reach(20);
beast0 = L.solvePose(beast0, ['root.pos.1', 'root.rot.pitch', 'ch.hip_r.flex', 'ch.knee_r.flex', 'ch.ankle_r.dorsi', 'ch.hip_l.flex', 'ch.knee_l.flex', 'ch.ankle_l.dorsi'], [
  (W) => ['r', 'l'].flatMap((s) => [(W[`knee_${s}`].p[1] - KNEE_Y) * 3, (W[`knee_${s}`].p[0] - W[`hip_${s}`].p[0]) * 1, (H.bottomOf(W, `foot_${s}`) - 0.2) * 3, (W[`toe_${s}`].p[1] - 1.5) * 1]),
  (W) => [(V.len(V.sub(W.shoulder_r.p, HT.r)) - ARM_B) * 3], CA.limitPen(['ch.ankle_r.dorsi', 'ch.ankle_l.dorsi', 'ch.knee_r.flex', 'ch.knee_l.flex'], 3), (W, q) => [Math.max(0, q.ch.ankle_r.dorsi - 28) * 5, Math.max(0, q.ch.ankle_l.dorsi - 28) * 5]], { iters: 600 }).pose;
const Wb = L.fk(beast0);
const AT = { r: Wb.ankle_r.p.map(r3), l: Wb.ankle_l.p.map(r3) };
const contacts = [A.contacts[0], A.contacts[1], Object.assign(L.legContact('r'), { label: 'Right foot (ball)', pole: [0.4, -1, 0.05], handRot: P.qArr(Wb.ankle_r.q) }), Object.assign(L.legContact('l'), { label: 'Left foot (ball)', pole: [0.4, -1, -0.05], handRot: P.qArr(Wb.ankle_l.q) })];
beast0.ik = { arm_r: { target: HT.r, weight: 1 }, arm_l: { target: HT.l, weight: 1 }, leg_r: { target: AT.r, weight: 1 }, leg_l: { target: AT.l, weight: 1 } };
const beast = P.fitAll(beast0, contacts);
beast.root.rot = { yaw: 0, pitch: beast.root.rot.pitch, roll: 0 };   // every key states yaw and roll (they interpolate)
const TOE_Y = Wb.toe_l.p[1];

/* ---------------- kick-through keys (right leg through, left hand up) ---------------- */
// The body turns as one piece about the line from the right shoulder (over the planted hand) to the left ankle (as
// author-push-up-to-side-plank.js turns about the shoulder-foot line), so the support shoulder and foot stay put; then the
// limbs are solved on top.
const TURN = +(process.env.TURN || 80);
const S0 = Wb.shoulder_r.p.slice(), AXK = V.norm(V.sub(AT.l, S0));
function euler(q) {
  const ex = Q.rot(q, [1, 0, 0]), b = Math.asin(Math.max(-1, Math.min(1, ex[1]))), a = Math.atan2(-ex[2], ex[0]);
  const qi = Q.conj(Q.mul(Q.axis([0, 1, 0], a / R.DEG), Q.axis([0, 0, 1], b / R.DEG))), ey = Q.rot(Q.mul(qi, q), [0, 1, 0]);
  return { yaw: r1(a / R.DEG), pitch: r1(b / R.DEG), roll: r1(Math.atan2(ey[2], ey[1]) / R.DEG) };
}
const SIGN = (() => { const t = (sg) => Q.rot(Q.mul(Q.axis(AXK, sg * 60), Wb.pelvis.q), [1, 0, 0])[2]; return t(1) < t(-1) ? 1 : -1; })();   // chest turns toward -Z (the left)
const TH = V.len(rig.byId.knee_r.offset), SH = V.len(rig.byId.ankle_r.offset);
const legLen = (k) => Math.sqrt(TH * TH + SH * SH + 2 * TH * SH * Math.cos(k * R.DEG));
const LEGP = (s) => [`ch.hip_${s}.flex`, `ch.hip_${s}.abd`, `ch.hip_${s}.rot`, `ch.knee_${s}.flex`, `ch.ankle_${s}.dorsi`];
const cont = (v, ref) => (ref == null ? v : v + 360 * Math.round((ref - v) / 360));
let prevArm = { r: null, l: null };
function kick(f) {
  const e = f, qr = Q.axis(AXK, SIGN * TURN * e);
  let p = clone(beast);
  p.root.pos = V.add(S0, Q.rot(qr, V.sub(beast.root.pos, S0))).map(r1);
  p.root.rot = euler(Q.mul(qr, Wb.pelvis.q));
  P.head(p, -8 + 4 * e, 10 * e);   // the head turns with the chest (neck only, so the support shoulder stays on the turn axis)
  p.ik = { arm_r: { target: HT.r, weight: 1 }, arm_l: { target: HT.l, weight: 0 }, leg_r: { target: AT.r, weight: 0 }, leg_l: { target: AT.l, weight: 0 } };
  // support arm (right): planted (IK contact), channels fitted to the IK
  const pr = prevArm.r || beast;
  p = H.fitArm(p, 'r', contacts[0], HT.r, [{ shoulder_r: clone(pr.ch.shoulder_r), elbow_r: clone(pr.ch.elbow_r), wrist_r: clone(pr.ch.wrist_r) }]); delete p.__cost;
  p.ch.shoulder_r.axial = r1(cont(p.ch.shoulder_r.axial, pr.ch.shoulder_r.axial)); p.ch.wrist_r.pron = r1(cont(p.ch.wrist_r.pron, pr.ch.wrist_r.pron));
  prevArm.r = p;
  // support foot (left): ankle on its spot, ball of the foot on the mat (the foot pivots)
  p = L.solvePose(p, LEGP('l'), [L.obj.at('ankle_l', AT.l, 4), (W) => [(H.bottomOf(W, 'foot_l') - 0.2) * 3], CA.limitPen(LEGP('l'), 3), L.obj.reg('ch.hip_l.rot', 0, 0.01)], { iters: 400 }).pose;
  // kicking leg (right): ankle along a curve under the body and out to the left side, knee straightening
  const W = L.fk(p), ax = (v) => Q.rot(W.pelvis.q, v), hipR = W.hip_r.p;
  const end = V.add(hipR, V.scale(V.norm(V.add(V.scale(ax([1, 0, 0]), 0.8), V.add(V.scale(ax([0, 1, 0]), -0.5), [0, -0.3, 0]))), legLen(4)));
  const midP = V.add(V.scale(V.add(AT.r, end), 0.5), [26, 20, 0]);
  const q2 = (a, b, c, u) => V.add(V.add(V.scale(a, (1 - u) ** 2), V.scale(b, 2 * u * (1 - u))), V.scale(c, u * u));
  const tgt = q2(AT.r, V.sub(V.scale(midP, 2), V.scale(V.add(AT.r, end), 0.5)), end, e); tgt[1] = Math.max(tgt[1], 11);
  p = L.solvePose(p, LEGP('r'), [L.obj.at('ankle_r', tgt, 3), L.obj.reg('ch.knee_r.flex', 95 * (1 - e) + 4 * e, 0.05), L.obj.reg('ch.ankle_r.dorsi', 20 * (1 - e) - 25 * e, 0.05), CA.limitPen(LEGP('r'), 3), (Wx) => [Math.min(0, Math.min(H.bottomOf(Wx, 'foot_r'), H.bottomOf(Wx, 'calf_r')) - 1.5) * 8]], { iters: 400 }).pose;
  // free arm (left): lifts off the floor, then reaches up and back past the ear
  const W2 = L.fk(p), S = W2.shoulder_l.p, ax2 = (v) => Q.rot(W2.spine_t6.q, v);
  const up = V.norm(V.add(V.scale(ax2([0, 1, 0]), 0.7), V.scale(ax2([1, 0, 0]), 0.7)));
  const dir = V.norm(V.add(V.scale(V.norm(V.sub(HT.l, S)), 1 - e), V.scale(up, e)));
  const tl2 = V.add(S, V.scale(dir, L.reach(10))); tl2[1] = Math.max(tl2[1], 2.7 + 14 * Math.min(1, e * 3));
  const pl = prevArm.l || beast;
  const wb = beast.ch.wrist_l;
  p = F.armTo(p, 'l', tl2, { elbow: 12, wrist: { pron: wb.pron, flex: r1(wb.flex * (1 - e) - 10 * e), dev: r1(wb.dev * (1 - e)) }, ref: F.armOf(pl, 'l'), refW: 0.01, guess: [F.armOf(pl, 'l'), { plane: 30, elev: 120, axial: 0, elbow: 12 }] }); delete p.__cost;
  p.ch.shoulder_l.axial = r1(cont(p.ch.shoulder_l.axial, pl.ch.shoulder_l.axial));
  prevArm.l = p;
  return p;
}
const FR = [0.07, 0.15, 0.3, 0.45, 0.6, 0.8, 1], KF = FR.map(kick), NK = KF.length;
const ph = F.phaseEnds(meta);
const list = [[0, 'beast', beast], [ph.setup, 'beast']];
const side = (t0, t1, t2, t3, sfx, Pf) => {
  KF.forEach((k, i) => list.push([t0 + (t1 - t0) * FR[i], `k${i + 1}${sfx}`, Pf(k)]));
  list.push([t2, `k${NK}${sfx}`]);
  for (let i = NK - 2; i >= 0; i--) list.push([t2 + (t3 - t2) * (1 - FR[i]), `k${i + 1}${sfx}`]);
  list.push([t3, 'beast']);
};
side(ph.setup, ph.kickR, ph.holdR, ph.backR, 'R', (p) => p);
side(ph.backR, ph.kickL, ph.holdL, ph.backL, 'L', CB.mirror);
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, contacts, poses, keyframes);
const G = require('./families/b6-20');
const W5 = L.fk(poses[`k${NK}R`], contacts), W0 = L.fk(beast, contacts);
const legGap = Math.min(...Array.from({ length: NK }, (_, i) => `k${i + 1}R`).map((n) => G.legGap(L.fk(poses[n], contacts)).d));
const drift = Math.max(...Array.from({ length: NK }, (_, i) => `k${i + 1}R`).map((n) => V.len(V.sub(L.fk(poses[n], contacts).ankle_l.p, AT.l))));
const turn = V.angle(Q.rot(W0.pelvis.q, [1, 0, 0]), Q.rot(W5.pelvis.q, [1, 0, 0]));
const set = F.H.setKin(ex);
set('Beast', 'setup', `Knees ${r1(Math.min(H.bottomOf(W0, 'shank_r'), H.bottomOf(W0, 'shank_l')))} cm off the mat, hands under the shoulders`); set('Beast', 'peak', 'Returns between kicks');
set('Trunk rotation', 'setup', 'Facing the floor'); set('Trunk rotation', 'peak', `Pelvis turns ${F.deg(turn)}; chest open to the side, pelvis ${r1(W5.pelvis.p[1])} cm above the mat`);
set('Kicking leg', 'setup', 'Under the hip'); set('Kicking leg', 'peak', `Knee ${F.deg(H.kneeOf(W5, 'r'))}, heel ${r1(Math.min(H.bottomOf(W5, 'foot_r'), H.bottomOf(W5, 'calf_r')))} cm off the mat`);
set('Tempo', 'setup', `${ph.setup} s beast`); set('Tempo', 'peak', '1.2 s through, 0.4 s hold, 1.1 s back; then the other side');
F.finish(ex, 'side-kick-through', { measure: 'rootTravel', bad: [legGap < -1.5 && `legs cross through each other ${legGap}`, drift > 2 && `support foot drifts ${drift.toFixed(2)}`].filter(Boolean) });
console.log('  gaps', Array.from({ length: NK }, (_, i) => `k${i + 1}R`).map((n) => JSON.stringify(G.legGap(L.fk(poses[n], contacts)))).join(' '), 'legGap', legGap, 'drift', drift.toFixed(2), 'turn', turn.toFixed(0), 'end root', JSON.stringify(poses[`k${NK}R`].root), 'beast root', JSON.stringify(beast.root));
