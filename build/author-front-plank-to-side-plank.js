// Front Plank to Side Plank.
// Forearm plank, elbows under the shoulders, feet hip width. The body turns as one piece
// onto the right forearm and the outer edge of the right foot into a side plank, the left arm reaching to the ceiling; hold,
// turn back. Authored onto the right side (the player mirrors it). Turn method of author-push-up-to-side-plank.js: the whole
// body rotates rigidly about the line through the support shoulder and the support foot's lowest point, so the shoulder
// stays over the elbow point; the support forearm pivots on the elbow (its wrist target swings 90 degrees about the elbow
// point while the contact weight is 0.99, planted at weight 1 in the plank and the side plank); legs and free arm are FK
// during the turn; the support foot rolls onto its edge (small hip/ankle corrections), the top leg comes onto the bottom one.
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const B = require('./families/b4-floorpush');
const H = require('./families/hips');
const BP = require('./families/b6-18');
const C = require('./families/core-a');
const F7 = require('./families/b7-40');
const meta = require('./meta/front-plank-to-side-plank.json');

const FP = BP.forearmPlank();
const contacts = FP.contacts.map((c) => (c.id === 'arm_r' ? Object.assign(clone(c), { pole: [0, -1, 0] }) : c)), E = FP.E, WT = FP.WT;
const P = require('./families/prone');
const top = P.fitAll(clone(FP.plank0), contacts); top.root.rot = Object.assign({ yaw: 0, roll: 0 }, top.root.rot);
for (const s of ['r', 'l']) if (top.ch[`wrist_${s}`].pron <= -179.5) top.ch[`wrist_${s}`].pron = 180;
const Wtop = L.fk(top, contacts);
const ballR = B.lowPoint(R.shapeWorld(Wtop, B.shapeOf('foot_r')));
const S0 = Wtop.shoulder_r.p.slice(), AX = V.norm(V.sub(ballR, S0));
const rotAbout = (p, q) => V.add(S0, Q.rot(q, V.sub(p, S0)));
// YZX Euler (engine rootQuat = Ry(yaw) Rz(pitch) Rx(roll)) from a quaternion
function euler(q) {
  const ex = Q.rot(q, [1, 0, 0]), b = Math.asin(Math.max(-1, Math.min(1, ex[1]))), a = Math.atan2(-ex[2], ex[0]);
  const qi = Q.conj(Q.mul(Q.axis([0, 1, 0], a / R.DEG), Q.axis([0, 0, 1], b / R.DEG))), ey = Q.rot(Q.mul(qi, q), [0, 1, 0]);
  return { yaw: r1(a / R.DEG), pitch: r1(b / R.DEG), roll: r1(Math.atan2(ey[2], ey[1]) / R.DEG) };
}
// Left arm raised: wrist straight above the left shoulder, palm facing the way the chest faces, elbow nearly straight
const ARM_L = ['ch.shoulder_l.plane', 'ch.shoulder_l.elev', 'ch.shoulder_l.axial', 'ch.elbow_l.flex', 'ch.wrist_l.pron', 'ch.wrist_l.flex', 'ch.wrist_l.dev'];
const lim = (q) => ARM_L.map((pth) => { const [, j, c] = pth.split('.'), l = rig.byId[j].limits && rig.byId[j].limits[c], v = L.getPath(q, pth) ?? 0; return l ? (Math.max(0, l[0] + 1 - v) + Math.max(0, v - l[1] + 1)) * 20 : 0; });
function raiseLeft(p, f, prevArm) {
  const W = L.fk(p), up = [0, 1, 0], S = W.shoulder_l.p;
  const W0 = L.fk(Object.assign(clone(p), { ik: {} }));
  const start = W0.wrist_l.p; // where the released arm (hand-over channels) puts the wrist at this body pose
  const g = Math.min(1, f * 1.15), lift = V.scale(up, 4 * Math.min(1, f / 0.2)); // the hand first lifts off the floor, then swings up
  const want = V.add(S, V.scale(V.norm(V.add(V.scale(V.norm(V.sub(V.add(start, lift), S)), 1 - g), V.scale(up, g))), V.len(V.sub(start, S)) * (1 - g) + L.reach(6) * g));
  const ref = prevArm || { shoulder_l: p.ch.shoulder_l, elbow_l: p.ch.elbow_l, wrist_l: p.ch.wrist_l };
  const objs = [(Wx) => V.sub(Wx.wrist_l.p, want).map((v) => v * 3), (Wx) => V.sub(Q.rot(Wx.wrist_l.q, [1, 0, 0]), Q.rot(Wx.spine_t6.q, [1, 0, 0])).map((v) => v * 2 * g * g),
    (Wx, q) => [(q.ch.elbow_l.flex - 6) * 0.08 * g, q.ch.wrist_l.flex * 0.05 * g, q.ch.wrist_l.dev * 0.05 * g],
    (Wx, q) => ARM_L.map((pth) => { const [, j, c] = pth.split('.'); return ((q.ch[j][c] ?? 0) - (ref[j][c] ?? 0)) * 0.02; }), lim];
  const q0 = clone(p); Object.assign(q0.ch, clone(ref));
  return L.solvePose(q0, ARM_L, objs, { iters: 400 }).pose;
}
// Support foot: after the rigid turn, small right hip / ankle corrections keep the foot's lowest point on the floor at the pivot
function footOnFloor(p) {
  const objs = [(W) => { const lp = B.lowPoint(R.shapeWorld(W, B.shapeOf('foot_r'))); return [(lp[1] - 0.45) * 4, (lp[0] - ballR[0]) * 0.5, (lp[2] - ballR[2]) * 0.5]; },
    L.obj.reg('ch.hip_r.abd', p.ch.hip_r.abd, 0.05), L.obj.reg('ch.hip_r.flex', p.ch.hip_r.flex, 0.05), L.obj.reg('ch.ankle_r.dorsi', p.ch.ankle_r.dorsi, 0.02)];
  return L.solvePose(p, ['ch.hip_r.abd', 'ch.hip_r.flex', 'ch.ankle_r.dorsi'], objs, { iters: 200 }).pose;
}
const PHI = (() => { const ant = Q.rot(Wtop.spine_t6.q, [1, 0, 0]), g = (phi) => Q.rot(Q.axis(AX, -phi), ant)[1]; let lo = 50, hi = 130; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (g(m) < 0) lo = m; else hi = m; } return r1((lo + hi) / 2); })();
const fkTop = clone(top); fkTop.ik.leg_r.weight = 0; fkTop.ik.leg_l.weight = 0; fkTop.ik.arm_l.weight = 0;
const armL = { base: fkTop, prev: null };
const PIV = +(process.env.PIV || 80);
function turn(f) {
  const phi = PHI * f, qr = Q.axis(AX, -phi);
  const p = clone(armL.base);
  p.root.pos = rotAbout(top.root.pos, qr).map(r1);
  Object.assign(p.root.rot, euler(Q.mul(qr, Wtop.pelvis.q)));
  p.ch.hip_l = Object.assign({}, p.ch.hip_l, { abd: r1((top.ch.hip_l.abd || 0) - 9.5 * f) });
  p.ch.hip_r = Object.assign({}, p.ch.hip_r, { abd: r1((top.ch.hip_r.abd || 0) - 2 * f) });
  p.ch.neck_c7 = { rot: r1(-30 * f), flex: r1(top.ch.neck_c7.flex * (1 - f)) }; p.ch.head_c1 = { rot: r1(-15 * f), flex: r1(top.ch.head_c1.flex * (1 - f)) };
  // support forearm pivots on the elbow point toward the way the chest turns
  const a = PIV * f * R.DEG, v = V.sub(WT.r, E.r), tgt = [E.r[0] + v[0] * Math.cos(a), WT.r[1], E.r[2] - v[0] * Math.sin(a)].map(r1);
  p.ik = { arm_r: { target: tgt, weight: f >= 1 ? 1 : 0.99 }, arm_l: Object.assign(clone(top.ik.arm_l), { weight: 0 }), leg_r: Object.assign(clone(top.ik.leg_r), { weight: 0 }), leg_l: Object.assign(clone(top.ik.leg_l), { weight: 0 }) };
  const q = raiseLeft(footOnFloor(p), f, armL.prev);
  armL.prev = { shoulder_l: q.ch.shoulder_l, elbow_l: q.ch.elbow_l, wrist_l: q.ch.wrist_l };
  return q;
}
const fs = [0.06, 0.2, 0.38, 0.56, 0.74, 0.9, 1];
const poses = { top };
fs.forEach((f, i) => { poses[`turn${i + 1}`] = turn(f); });
poses.hold = clone(poses.turn7); poses.hold.ch.sc_l = { protract: 2, elevate: 4 };
// weight hand-overs: same target at weight 0.99 just before the support forearm starts or stops pivoting
const w99 = (p) => { const q = clone(p); q.ik.arm_r.weight = 0.99; return q; };
poses.top99 = w99(top); poses.side99 = w99(poses.turn7);
const ph = F7.phaseT(meta), ease = (x) => x * x * (3 - 2 * x);
const kf = [['top', 0], ['top', ph.plank[1]], ['top99', ph.plank[1] + 0.04]];
fs.forEach((f, i) => kf.push([`turn${i + 1}`, ph.turn[0] + 0.05 + (ph.turn[1] - ph.turn[0] - 0.05) * ease((i + 1) / fs.length)]));
kf.pop(); kf.push(['side99', ph.turn[1] - 0.03], ['turn7', ph.turn[1]], ['hold', (ph.hold[0] + ph.hold[1]) / 2], ['turn7', ph.hold[1]], ['side99', ph.hold[1] + 0.03]);
for (let i = fs.length - 2; i >= 0; i--) kf.push([`turn${i + 1}`, ph.hold[1] + (ph.back[1] - ph.hold[1] - 0.05) * ease((fs.length - 1 - i) / fs.length)]);
kf.push(['top99', ph.back[1] - 0.03], ['top', ph.back[1]], ['top', ph.rest[1]]);
const ex = H.module_(meta, contacts, poses, F7.seq(kf));
const tfs = Object.values(poses).map((p) => { const W = L.fk(p, contacts); return V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]); });
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(Math.min(...tfs) - 2), max: Math.ceil(Math.max(...tfs) + 2) };
const tl = R.buildTimeline(ex); let elbowDrift = 0, footDrift = 0;
for (let i = 0; i <= 1000; i++) { const t = (i / 1000) * tl.duration, pz = tl.pose(t), W = R.evalPose(rig, pz, contacts); elbowDrift = Math.max(elbowDrift, V.len(V.sub(W.elbow_r.p, E.r))); if (t > ph.plank[1] && t < ph.back[1]) { const lp = B.lowPoint(R.shapeWorld(W, B.shapeOf('foot_r'))); footDrift = Math.max(footDrift, Math.hypot(lp[0] - ballR[0], lp[2] - ballR[2])); } }
const rep = C.scan(ex);
const Ws = L.fk(poses.turn7, contacts);
const shoulderLine = (W) => Math.asin(V.norm(V.sub(W.shoulder_l.p, W.shoulder_r.p))[1]) / R.DEG;
const set = F7.setKin(ex), d = F7.deg;
set('Body turn', 'Facing the floor', `Shoulder line ${d(shoulderLine(Ws))} from horizontal in the side plank (shoulders and hips turn together)`);
set('Body line', `${d(BP.bodyLine(Wtop))} off straight`, 'Held through the turn (rigid turn about the shoulder-foot line)');
set('Support', 'Elbow under the shoulder, forearm forward', `Elbow stays on its point (drift ${elbowDrift.toFixed(1)} cm); forearm pivots ${PIV}° to point the way the chest faces`);
set('Tempo', 'Plank 0.8 s', '1 s turn, 0.8 s side plank, 1 s back');
F7.finish('Front Plank to Side Plank', ex, rep, [elbowDrift > 2 && `support elbow drifts ${elbowDrift.toFixed(1)}`, footDrift > 2.5 && `support foot drifts ${footDrift.toFixed(1)}`]);
console.log('  PHI', PHI, 'elbowDrift', elbowDrift.toFixed(2), 'footDrift', footDrift.toFixed(2), 'shoulderLine', shoulderLine(Ws).toFixed(0));
if (process.env.DBG) { for (let i = 0; i <= 400; i++) { const t = (i / 400) * tl.duration, pz = tl.pose(t), W = R.evalPose(rig, pz, contacts); for (const c of contacts) { const k = pz.ik[c.id]; if (k && k.weight >= 0.999) { const e = V.len(V.sub(W[c.chain[2]].p, k.target)); if (e > 0.03) console.log(t.toFixed(2), c.id, e.toFixed(3)); } } } }
