// Elevated Single Leg Bridge:
// supine on a mat with the right foot flat on a 40 cm box (planted leg contact), the left leg straight and raised, arms on
// the floor by the sides (planted hand contacts). Press through the right foot and roll the pelvis up about the upper back
// until the shoulder, hip and knee line up, squeeze, lower slowly. The box distance is chosen so the right knee is about
// 90 degrees at the top. The left leg stays straight, in line with the right thigh (its hip angle follows the right one,
// capped at 75 degrees when lying so it never turns into a hamstring stretch). Trunk solve as author-glute-bridge.js.
// authoredSide 'right'.
const L = require('./lib');
const { R, V, rig, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b7-28');
const meta = require('./families/b7-28-meta').write('elevated-single-leg-bridge');
const ENV = (k, d) => +(process.env[k] ?? d);
const UB = (W) => Math.min(H.bottomOf(W, 'chest'), H.bottomOf(W, 'traps_r'), H.bottomOf(W, 'traps_l'));
const BOX_H = ENV('BOXH', 40), Z_FOOT = 10;
const lie = H.lieBase();
const W0 = L.fk(lie), SX = W0.shoulder_r.p[0], P0 = lie.root.rot.pitch, L5 = lie.ch.spine_l5.flex;
function trunk(dP, l5) {
  const p = clone(lie); p.root.rot.pitch = r1(P0 + dP); p.ch.spine_l5.flex = r1(l5);
  return L.solvePose(p, ['root.pos.0', 'root.pos.1', 'ch.neck_c7.flex', 'ch.head_c1.flex'], [
    (W) => [(UB(W) - 0.2) * 2, Math.min(0, H.bottomOf(W, 'neck') - 0.5) * 6, Math.min(0, UB(W)) * 6, Math.min(0, H.bottomOf(W, 'buttock_r') - 0.1) * 4, Math.min(0, H.bottomOf(W, 'hair') - 0.3) * 6, (W.shoulder_r.p[0] - SX) * 2],
    (W, q) => [(q.ch.head_c1.flex - q.ch.neck_c7.flex * 0.5) * 0.3, (q.ch.neck_c7.flex - (-22 + dP * 0.6)) * 0.1, Math.max(0, q.ch.neck_c7.flex - 39) * 3, Math.max(0, q.ch.head_c1.flex - 29) * 3, Math.max(0, -27 - q.ch.neck_c7.flex) * 3, Math.max(0, -27 - q.ch.head_c1.flex) * 3]], { iters: 400 }).pose;
}
const l5At = (f) => L5 + (0 - L5) * f;
const sagBelow = (W) => { const a = W.shoulder_r.p, k = W.knee_r.p, h = W.hip_r.p, d = V.norm([k[0] - a[0], k[1] - a[1], 0]); return -((h[0] - a[0]) * -d[1] + (h[1] - a[1]) * d[0]); };
const FOOT_ROT = H.footQ(-ENV('PITCH', 40), 0); // heel on the box, toes up
const contacts = [H.legC('r', { pole: [0.15, 1, 0.04], rot: FOOT_ROT }), H.handC('r', [0, 0.5, 1]), H.handC('l', [0, 0.5, -1])];
const legOnly = contacts.slice(0, 1);
// ankle height that rests the heel (lowest point of the world-locked foot) on the box top
const HEEL_DY = (() => { const q = clone(lie); q.ik = { leg_r: { target: [45, 40, Z_FOOT], weight: 1 } }; const W = L.fk(q, contacts.slice(0, 1)); return W.ankle_r.p[1] - H.bottomOf(W, 'foot_r'); })();
const footT = (ax) => [ax, r1(BOX_H + HEEL_DY + 0.1), Z_FOOT];
const withFoot = (p, ax) => { const q = clone(p); q.ik = { leg_r: { target: footT(ax), weight: 1 } }; return q; };
function topFor(ax) { let lo = 5, hi = 80; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, W = L.fk(withFoot(trunk(m, l5At(1)), ax), legOnly); if (sagBelow(W) > 0) lo = m; else hi = m; } return r1((lo + hi) / 2); }
let a = 30, b = 75, AX = 50, DP_TOP = 0;
for (let i = 0; i < 25; i++) { AX = (a + b) / 2; DP_TOP = topFor(AX); const W = L.fk(withFoot(trunk(DP_TOP, l5At(1)), AX), legOnly); if (H.kneeOf(W, 'r') > ENV('KNEE', 90)) a = AX; else b = AX; }
AX = r1(AX); DP_TOP = topFor(AX);
const HAND = { r: [r1(W0.hip_r.p[0] + 4), 2.7, 24], l: [r1(W0.hip_r.p[0] + 4), 2.7, -24] };
const ARM_GUESS = (s) => [{ [`shoulder_${s}`]: { plane: 30, elev: 15, axial: 0 }, [`elbow_${s}`]: { flex: 10 }, [`wrist_${s}`]: { pron: 80, flex: 0, dev: 0 } }, { [`shoulder_${s}`]: { plane: -20, elev: 20, axial: 60 }, [`elbow_${s}`]: { flex: 10 }, [`wrist_${s}`]: { pron: 0, flex: 0, dev: 0 } }];
function poseAt(f) {
  let p = withFoot(trunk(DP_TOP * f, l5At(f)), AX);
  p.ch.sc_r = { protract: 0, elevate: 0 }; p.ch.sc_l = { protract: 0, elevate: 0 };
  p = H.fitLeg(p, 'r', contacts[0], p.ik.leg_r.target);
  for (const s of ['r', 'l']) { p = H.fitArm(p, s, contacts.find((c) => c.id === `arm_${s}`), HAND[s], ARM_GUESS(s)); delete p.__cost; }
  p.ik.arm_r = { target: HAND.r.slice(), weight: 1 }; p.ik.arm_l = { target: HAND.l.slice(), weight: 1 };
  const hr = p.ch.hip_r;
  p.ch.hip_l = { flex: r1(Math.min(hr.flex, 75)), abd: 2, rot: 0 }; p.ch.knee_l = { flex: 3 }; p.ch.ankle_l = { dorsi: -15 };
  return p;
}
const poses = { lie: poseAt(ENV('F0', 0.02)), u25: poseAt(0.25), u50: poseAt(0.5), u75: poseAt(0.75), top: poseAt(1), squeeze: poseAt(1.02), d75: poseAt(0.75), d50: poseAt(0.5), d25: poseAt(0.25), touch: poseAt(0.05) };
K.wrapAll(poses);
const keyframes = K.kfAt(meta, [['setup', 0, 'lie'], ['setup', 1, 'lie'], ['up', 0.27, 'u25'], ['up', 0.53, 'u50'], ['up', 0.77, 'u75'], ['up', 1, 'top'], ['squeeze', 0.5, 'squeeze'], ['squeeze', 1, 'top'], ['down', 0.28, 'd75'], ['down', 0.55, 'd50'], ['down', 0.8, 'd25'], ['down', 0.95, 'touch'], ['down', 1, 'lie']]);
const ex = H.module_(meta, contacts, poses, keyframes);
const W1 = L.fk(poses.lie, contacts), Wt = L.fk(poses.top, contacts);
// box under the right foot: top at BOX_H, centred under the foot
const fx = r1((W1.ankle_r.p[0] + W1.toe_r.p[0]) / 2 - 2);
ex.props = [{ id: 'mat', kind: 'mat', center: [-20, 0, 0], size: [180, 0.6, 62] }, { id: 'box', kind: 'box', center: [fx, 0, 4], size: [40, BOX_H, 50] }];
let freeMin = 1e9, footBox = 1e9;
const rep = H.loopReport(ex, { planted: ['leg_r', 'arm_r', 'arm_l'], probe: (W) => { freeMin = Math.min(freeMin, H.bottomOf(W, 'foot_l'), H.bottomOf(W, 'shank_l')); footBox = Math.min(footBox, H.bottomOf(W, 'foot_r') - BOX_H); } });
const set = (k, s, pk) => K.kinFill(ex, { [k]: [s, pk] });
set('Hip flexion', `≈${Math.round(poses.lie.ch.hip_r.flex)}° lying`, `≈${Math.round(poses.top.ch.hip_r.flex)}° at the top`);
set('Knee flexion', `≈${Math.round(H.kneeOf(W1, 'r'))}°`, `≈${Math.round(H.kneeOf(Wt, 'r'))}° (foot on a ${BOX_H} cm box, ankle ${r1(AX - W0.hip_r.p[0])} cm past the lying hip)`);
set('Hip height', `Hip joint ${r1(W1.hip_r.p[1])} cm above the floor`, `${r1(Wt.hip_r.p[1])} cm (shoulder-hip-knee line straight)`);
set('Free leg', `Straight, hip ≈${Math.round(poses.lie.ch.hip_l.flex)}°`, `In line with the right thigh (hip ≈${Math.round(poses.top.ch.hip_l.flex)}°)`);
set('Tempo', 'Lying 0.8 s', '1.5 s up, 0.5 s squeeze, 1.8 s down');
const travel = V.len(V.sub(Wt.pelvis.p, W1.pelvis.p));
ex.checks.measure = { name: 'rootTravel', min: Math.floor(travel - 2), max: Math.ceil(travel + 2) };
const fails = []; if (rep.slide > 0.05) fails.push(`planted contact slides ${rep.slide}`); if (rep.floor < -0.5) fails.push(`below the floor ${JSON.stringify(rep.floorAt)}`); if (Math.abs(footBox) > 0.6) fails.push(`foot not on the box ${r1(footBox)}`); if (freeMin < 1) fails.push(`free leg touches ${r1(freeMin)}`);
console.log(`Elevated Single Leg Bridge: AX ${AX} roll ${DP_TOP} wrote ${L.write(ex)}\n  ${JSON.stringify({ floor: rep.floor, at: rep.floorAt, slide: rep.slide, footBox: r1(footBox), freeMin: r1(freeMin), hipR: [poses.lie.ch.hip_r, poses.top.ch.hip_r], travel: r1(travel) })}`);
K.report(meta.exercise.id, fails);
