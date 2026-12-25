// Reverse Plank Leg Lift.
// Reverse plank on a mat: hands flat on the mat a little outside and slightly toward the feet from the shoulders, fingers
// pointing toward the feet (planted), arms straight, heels on the mat (planted), hips lifted so the body is one straight
// line from the shoulders to the heels, face up. Keeping the hips up, lift the straight right leg, pause, lower it to its
// mat point; then the left leg. The trunk stays still (root fixed); the lifting leg's contact goes to weight 0 and its
// channels at the planted keys are the IK-fitted ones. Base solved here: root height, pitch and hip flexion so the arms
// are straight down to the hands, the heels rest on the mat and the body is straight.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const P = require('./families/prone');
const B = require('./families/b6-18');
const C = require('./families/core-a');
const K = require('./families/b7-37');
const meta = require('./meta/reverse-plank-leg-lift.json');

const DX = +(process.env.DX || 18), DZ = +(process.env.DZ || 14), ELB = 4;
let p = clone(C.lie({ kneeFlex: 0 }).pose); delete p.ik;
for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: 0, abd: 0, rot: 0 }; p.ch[`knee_${s}`] = { flex: 2 }; p.ch[`ankle_${s}`] = { dorsi: -30 }; p.ch[`sc_${s}`] = { protract: -6, elevate: -4 }; }
for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { rot: 0, flex: 0, latFlex: 0 };
P.head(p, 12);
const ARM = L.reach(ELB);
const heel = (W) => C.minOf(W, ['foot_r', 'calf_r']);
const sol = L.solvePose(p, ['root.pos.1', 'root.rot.pitch', 'ch.hip_r.flex', 'ch.hip_l.flex'], [
  (W) => [(W.shoulder_r.p[1] - P.PALM - Math.sqrt(ARM * ARM - DX * DX - DZ * DZ)) * 2, (heel(W) - 0.2) * 3, (B.bodyLine(W) - 2) * 0.2],
  (W, q) => [q.ch.hip_l.flex - q.ch.hip_r.flex]], { iters: 500 });
p = sol.pose; p.root.pos[1] = r1(p.root.pos[1]); p.root.rot.pitch = r1(p.root.rot.pitch); for (const s of ['r', 'l']) p.ch[`hip_${s}`].flex = r1(p.ch[`hip_${s}`].flex);
const W0 = L.fk(p);
const HT = { r: [r1(W0.shoulder_r.p[0] + DX), P.PALM, r1(W0.shoulder_r.p[2] + DZ)], l: [r1(W0.shoulder_l.p[0] + DX), P.PALM, r1(W0.shoulder_l.p[2] - DZ)] };
const AT = { r: W0.ankle_r.p.map(B.r3), l: W0.ankle_l.p.map(B.r3) };
const contacts = [Object.assign(L.handContact('r'), { pole: [0.4, 0.2, 1], handRot: P.qArr(L.handRotR) }), Object.assign(L.handContact('l'), { pole: [0.4, 0.2, -1], handRot: P.qArr(Q.mirrorZ(L.handRotR)) }),
  Object.assign(L.legContact('r'), { pole: [0.3, 1, 0.05], handRot: P.qArr(W0.ankle_r.q) }), Object.assign(L.legContact('l'), { pole: [0.3, 1, -0.05], handRot: P.qArr(W0.ankle_l.q) })];
p.ik = { arm_r: { target: HT.r, weight: 1 }, arm_l: { target: HT.l, weight: 1 }, leg_r: { target: AT.r, weight: 1 }, leg_l: { target: AT.l, weight: 1 } };
for (const s of ['r', 'l']) { p.ch[`shoulder_${s}`] = { plane: -40, elev: 70, axial: 60 }; p.ch[`elbow_${s}`] = { flex: ELB }; p.ch[`wrist_${s}`] = { pron: 0, flex: -60, dev: 0 }; }
let base = P.fitAll(p, contacts);
base = K.fitArmLim(K.fitArmLim(base, 'r', contacts), 'l', contacts); const fitCost = base.__fitCost; delete base.__fitCost;
const lineHip = base.ch.hip_r.flex;
function lift(s, f) {
  const q = clone(base), h0 = base.ch[`hip_${s}`], k0 = base.ch[`knee_${s}`].flex, a0 = base.ch[`ankle_${s}`].dorsi;
  q.ch[`hip_${s}`] = { flex: r1(h0.flex + (LIFT) * f), abd: r1(h0.abd * (1 - f)), rot: r1(h0.rot * (1 - f)) };
  q.ch[`knee_${s}`] = { flex: r1(k0 + (2 - k0) * f + 5 * Math.sin(Math.PI * Math.min(1, f))) }; q.ch[`ankle_${s}`] = { dorsi: r1(a0 + (-35 - a0) * f) };
  q.ik[`leg_${s}`].weight = f > 0 ? 0 : 1; return q;
}
const LIFT = +(process.env.LIFT || 34);
const poses = { hold: base, rPeel: lift('r', 0.08), rMid: lift('r', 0.55), rTop: lift('r', 1), rHold: lift('r', 1.04), lPeel: lift('l', 0.08), lMid: lift('l', 0.55), lTop: lift('l', 1), lHold: lift('l', 1.04) };
const T = Object.fromEntries(meta.timeline.phases.map((q) => [q.id, q]));
const side = (s, ph) => { const a = ph.start; return [[`${s}Peel`, a + 0.15], [`${s}Mid`, a + 0.6], [`${s}Top`, a + 1.05], [`${s}Hold`, a + 1.55], [`${s}Mid`, a + 2.05], [`${s}Peel`, a + 2.5], ['hold', ph.end]]; };
const keyframes = K.keysFrom([['hold', 0], ['hold', T.right.start], ...side('r', T.right), ...side('l', T.left), ['hold', T.reset.end]]);
const ex = C.buildModule(meta, poses, keyframes, contacts);
let footMin = 1e9;
K.finish('reverse-plank-leg-lift', ex, { fns: { line: (W) => B.bodyLine(W, 'l'), elbow: (W) => P.elbowAngle(W, 'r'), butt: (W) => C.minOf(W, ['buttock_r', 'buttock_l', 'pelvis']), probe: (W, pz) => { for (const s of ['r', 'l']) if (pz.ik[`leg_${s}`].weight < 0.999) footMin = Math.min(footMin, C.minOf(W, [`foot_${s}`, `calf_${s}`])); return 0; } },
  extra: () => [footMin < -0.3 && 'lifting foot dips into the mat', fitCost > 0.05 && `arm fit off (${fitCost.toFixed(3)})`] });
console.log('  base', JSON.stringify(base.root), 'hip', lineHip, 'arm', JSON.stringify(base.ch.shoulder_r), base.ch.elbow_r.flex, JSON.stringify(base.ch.wrist_r), 'fitCost', fitCost.toFixed(4), 'line', r1(B.bodyLine(L.fk(base, contacts))));
