// Crab Knee to Elbow.
// Crab position: knees bent about 90 degrees, feet flat (planted), hands on the floor behind
// the shoulders with the fingers forward (planted), hips lifted. Lift the right foot and the left hand and bring the right
// knee across toward the left elbow, return both to the floor, then the left knee toward the right elbow. The pelvis holds
// its height. The free hand and foot are released (weight 0) with channels fitted to their planted solve first, so the
// switches are seamless (as author-plank-jack.js). Trunk from the b7-39 body (trunk angle from the floor), feet and hands
// planted with core-a fitLeg / plantHands.
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/core-a');
const F = require('./families/b7-39');
const meta = require('./meta/crab-knee-to-elbow.json');

const TRUNK = 30, FLEX = 18, WIDE = 24, FOOT_Z = 13;
const HC = C.handContacts().map((c) => Object.assign(c, { pole: [1, 0.2, c.id.endsWith('_r') ? 0.4 : -0.4] }));
const FC = C.footContacts();
const contacts = [...HC, ...FC];
let p = F.body({ trunk: TRUNK, curl: { l5: 2, t12: 3, t6: 2 }, neck: 14, legs: { r: { thigh: 20, knee: 90 }, l: { thigh: 20, knee: 90 } }, ground: false });
// pelvis height so the shoulders sit at 88 % of the arm reach above the palms
const rr = L.reach(FLEX);
for (let i = 0; i < 30; i++) { const W = L.fk(p), dy = W.shoulder_r.p[1] - 2.6 - 0.88 * rr; if (Math.abs(dy) < 0.05) break; p.root.pos[1] = r1(p.root.pos[1] - dy); }
let W = L.fk(p);
const S = W.shoulder_r.p, dy = S[1] - 2.6, hx = Math.sqrt(Math.max(0, rr * rr - dy * dy - WIDE * WIDE));
const HT = { r: [r1(S[0] - hx), 2.6, r1(S[2] + WIDE)] }; HT.l = [HT.r[0], 2.6, -HT.r[2]];
const legD = Math.hypot(40.6, 42.9) - 1, hy = W.hip_r.p[1] - L.ANKLE_H;
const FT = { r: [r1(W.hip_r.p[0] + Math.sqrt(legD * legD - hy * hy)), L.ANKLE_H, FOOT_Z] }; FT.l = [FT.r[0], L.ANKLE_H, -FOOT_Z];
p.ch.sc_r = { protract: -4, elevate: 4 }; p.ch.sc_l = clone(p.ch.sc_r);
for (const s of ['r', 'l']) p = C.fitLeg(p, s, FT[s], FC);
p = C.plantHands(p, HT, HC);
p.ik = { arm_r: { target: HT.r, weight: 1 }, arm_l: { target: HT.l, weight: 1 }, leg_r: { target: FT.r, weight: 1 }, leg_l: { target: FT.l, weight: 1 } };
for (const s of ['r', 'l']) p = F.matchArm(p, s, contacts);
const crab = p;
// right knee up and across, left hand reaching to it (both released)
function touch(f, seed) {
  let q = clone(crab);
  q.ik.leg_r.weight = 0; q.ik.arm_l.weight = 0;
  q.ch.hip_r = { flex: r1(crab.ch.hip_r.flex + 62 * f), abd: r1(-14 * f), rot: r1(-6 * f) };
  q.ch.knee_r = { flex: r1(crab.ch.knee_r.flex + 25 * f) }; q.ch.ankle_r = { dorsi: r1(crab.ch.ankle_r.dorsi - 20 * f) };
  for (const j of ['spine_t12', 'spine_t6']) q.ch[j] = Object.assign({}, q.ch[j], { rot: r1(8 * f), flex: r1(q.ch[j].flex + 5 * f) });
  const Wq = L.fk(q, contacts), K = Wq.knee_r.p, A = HT.l;
  const tgt = V.add(V.add(A, V.scale(V.sub(V.add(K, [-6, 4, -8]), A), f)), [0, 40 * f * (1 - f), -30 * f * (1 - f)]);
  if (seed) { q.ch.shoulder_l = clone(seed.ch.shoulder_l); q.ch.elbow_l = clone(seed.ch.elbow_l); }
  q = F.armTo(q, 'l', tgt, { seeds: f < 0.9 ? [[60, 60, -140, 40], [20, 70, -150, 40], [90, 50, -130, 40], [0, 45, -150, 30]] : [], axialW: 0.2, elbow: f < 0.9 ? 40 : null }); delete q.__cost;
  return q;
}
const rel = (() => { let q = clone(crab); q.ik.leg_r.weight = 0; q.ik.arm_l.weight = 0; q = F.armTo(q, 'l', V.add(HT.l, [0, 1.2, 0]), { axialW: 0.2 }); delete q.__cost; return q; })();
const mid = touch(0.45), up = touch(1, mid);
const poses = { crab, rel, mid, up, upH: touch(1.04, up) };
for (const n of ['rel', 'mid', 'up', 'upH']) poses[n + 'L'] = F.mirrorPose(poses[n]);
const ph = F.phaseT(meta), tt = (id, f) => +(ph[id][0] + (ph[id][1] - ph[id][0]) * f).toFixed(3);
const keyframes = F.seq([['crab', 0], ['crab', ph.crab[1]], ['rel', ph.crab[1] + 0.03], ['mid', tt('driveR', 0.45)], ['up', ph.driveR[1]], ['upH', ph.holdR[1]], ['mid', tt('backR', 0.55)], ['rel', ph.backR[1] - 0.03], ['crab', ph.backR[1]],
  ['relL', ph.backR[1] + 0.03], ['midL', tt('driveL', 0.45)], ['upL', ph.driveL[1]], ['upHL', ph.holdL[1]], ['midL', tt('backL', 0.55)], ['relL', ph.backL[1] - 0.03], ['crab', ph.backL[1]], ['crab', ph.rest[1]]]);
const ex = C.buildModule(meta, poses, keyframes, contacts);
ex.checks.plantedContacts = ['arm_r', 'arm_l', 'leg_r', 'leg_l'];
ex.checks.stillJoints = ['pelvis'];
F.hipMeasure(ex, 5, 5);
const rep = C.scan(ex, { hips: (W2) => C.minOf(W2, ['pelvis', 'buttock_r', 'buttock_l']), hand: (W2) => C.minOf(W2, ['hand_l', 'thumb_l']) });
const Wc = L.fk(crab, contacts), Wu = L.fk(poses.upH, contacts), set = F.setKin(ex), d = F.deg;
set('Hips', `Buttocks ${Math.round(rep.hips[0])} cm off the floor; trunk ${d(C.trunkFromFloor(Wc))} from the floor`, 'Held');
set('Knee drive', `Knees ${d(C.kneeOf(Wc, 'r'))}, feet flat`, `Hip ${d(poses.upH.ch.hip_r.flex)}; knee ${Math.round(V.len(V.sub(Wu.knee_r.p, Wu.elbow_l.p)))} cm from the opposite elbow`);
set('Support', 'Two hands, two feet', 'One hand and one foot during each touch');
set('Tempo', 'Crab 0.6 s', 'About 1.4 s per side');
F.finish('Crab Knee to Elbow', ex, rep, [rep.hand[0] < -0.5 && 'hand through the floor']);
console.log('  crab root', JSON.stringify(crab.root), 'hands', JSON.stringify(HT), 'feet', JSON.stringify(FT), 'wrist err', V.len(V.sub(L.fk(crab).wrist_r.p, HT.r)).toFixed(2), 'knee-elbow', V.len(V.sub(Wu.knee_r.p, Wu.wrist_l.p)).toFixed(1));
