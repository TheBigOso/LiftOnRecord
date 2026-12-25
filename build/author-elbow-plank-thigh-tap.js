// Elbow Plank Thigh Tap.
// Forearm plank on a mat, elbows under the shoulders, feet hip width. The right forearm peels
// off the mat and the right hand reaches back along the side to tap the outside of the right thigh, then returns under the
// shoulder; then the left. Pelvis and trunk stay still and square (root fixed), so the support forearm and both feet stay
// planted. Plank and contacts from b6-18 forearmPlank; the reaching arm's contact weight goes to 0 (FK arm channels fitted
// at the planted keys), as author-front-plank-with-arm-and-leg-lift.js.
const L = require('./lib');
const { V, clone } = L;
const P = require('./families/prone');
const H = require('./families/hips');
const B = require('./families/b6-18');
const C = require('./families/core-a');
const F = require('./families/b7-40');
const meta = require('./meta/elbow-plank-thigh-tap.json');

const FP = B.forearmPlank();
const { plank0, contacts, E } = FP;
for (const s of ['r', 'l']) if (plank0.ch[`wrist_${s}`].pron <= -179.5) plank0.ch[`wrist_${s}`].pron = 180;
const W0 = L.fk(plank0, contacts);
const thighPt = V.add(F.ptOn(W0, 'hip_r', 'knee_r', 0.14), [0, -3, 14]); // wrist target: beside the hip, so the fingers reach the outside of the upper thigh
const S0 = W0.shoulder_r.p, w0 = W0.wrist_r.p;
// right wrist path: waypoints (lift off the mat, out beside the chest, along the side to the hip/upper thigh)
const WP = { 0.15: V.add(w0, [-2, 8, 2]), 0.5: [S0[0] - 8, S0[1] - 14, S0[2] + 20], 0.8: V.add(V.scale(V.add([S0[0] - 8, S0[1] - 14, S0[2] + 20], thighPt), 0.5), [0, 3, 4]), 1: thighPt, 1.02: V.add(thighPt, [0, -0.6, -0.4]) };
const ELB = { 0.15: 95, 0.5: 50, 0.8: 25, 1: 12, 1.02: 12 };
function armR(f, guess) {
  const tgt = WP[f];
  const p0 = clone(plank0); p0.ch.wrist_r = { pron: 0, flex: 0, dev: 0 };
  if (guess) { p0.ch.shoulder_r = { plane: guess[0], elev: guess[1], axial: guess[2] }; p0.ch.elbow_r = { flex: guess[3] }; }
  const q = F.armTo(p0, 'r', tgt, { clr: 0.8, elbow: ELB[f], seeds: guess ? [] : [[60, 70, 0, 60], [0, 60, 0, 30]] });
  delete q.__cost; return q;
}
const ARM = {}; { let g = null; for (const f of [0.15, 0.5, 0.8, 1, 1.02]) { const q = armR(f, g); ARM[f] = q; g = [q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial, q.ch.elbow_r.flex]; } }
function reach(arm, f) {
  const q = clone(plank0); const a = ARM[f];
  if (arm === 'r') { for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_r`] = clone(a.ch[`${j}_r`]); q.ik.arm_r.weight = 0; return q; }
  const m = F.mirrorPose(reach('r', f)); m.ik = clone(plank0.ik); m.ik.arm_l.weight = 0; return m;
}
const poses = { plank: plank0 };
for (const f of [0.15, 0.5, 0.8, 1, 1.02]) { poses['r' + f] = reach('r', f); poses['l' + f] = reach('l', f); }
const ph = F.phaseT(meta), at = (id, x) => ph[id][0] + (ph[id][1] - ph[id][0]) * x;
const keyframes = F.seq([['plank', 0], ['plank', ph.plank[1]], ['r0.15', at('reachR', 0.2)], ['r0.5', at('reachR', 0.5)], ['r0.8', at('reachR', 0.8)], ['r1', ph.reachR[1]], ['r1.02', at('tapR', 0.5)], ['r1', ph.tapR[1]],
  ['r0.5', at('backR', 0.55)], ['r0.15', at('backR', 0.85)], ['plank', ph.backR[1]], ['plank', ph.plank2[1]],
  ['l0.15', at('reachL', 0.2)], ['l0.5', at('reachL', 0.5)], ['l0.8', at('reachL', 0.8)], ['l1', ph.reachL[1]], ['l1.02', at('tapL', 0.5)], ['l1', ph.tapL[1]],
  ['l0.5', at('backL', 0.55)], ['l0.15', at('backL', 0.85)], ['plank', ph.backL[1]], ['plank', ph.plank3[1]]]);
const ex = H.module_(meta, contacts, poses, keyframes);
const trunkV = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(trunkV - 1), max: Math.ceil(trunkV + 1) };
const Wt = L.fk(poses.r1, contacts);
const tapGap = V.len(V.sub(Wt.handtip_r ? Wt.handtip_r.p : Wt.wrist_r.p, thighPt));
const sw = P.sweep(ex, [{ joint: 'elbow_r', p: E.r, when: (pz) => pz.ik.arm_r.weight >= 0.999 }, { joint: 'elbow_l', p: E.l, when: (pz) => pz.ik.arm_l.weight >= 0.999 }]);
const rep = C.scan(ex, { handMin: (W) => C.minOf(W, ['hand_r', 'forearm_r']) });
const set = F.setKin(ex), d = F.deg;
set('Body line', `${d(B.bodyLine(W0))} off straight`, 'Unchanged (pelvis fixed)');
set('Reaching arm', 'Forearm on the mat, elbow under the shoulder', `Hand back at the outside of the thigh (wrist ${Math.round(V.len(V.sub(Wt.wrist_r.p, thighPt)))} cm from the tap point)`);
set('Pelvis', 'Level, square to the mat', 'Unchanged');
set('Tempo', '0.8 s plank', '0.6 s reach, 0.3 s tap, 0.6 s back per side');
F.finish('Elbow Plank Thigh Tap', ex, rep, [sw.slide > 0.05 && 'support forearm slides', V.len(V.sub(Wt.wrist_r.p, thighPt)) > 4 && 'hand short of the thigh']);
console.log('  sweep', JSON.stringify(sw), 'arm', JSON.stringify(poses.r1.ch.shoulder_r), poses.r1.ch.elbow_r.flex, 'tap', tapGap.toFixed(1));
if (process.env.DBG) { for (const n in poses) { const W = L.fk(poses[n], contacts); console.log(n, JSON.stringify(L.shapeMinY(W)), V.len(V.sub(W.wrist_r.p, thighPt)).toFixed(1), JSON.stringify(poses[n].ch.shoulder_r), poses[n].ch.elbow_r.flex); } const tl = L.R.buildTimeline(ex); for (let t = 2.9; t < 3.15; t += 0.03) { const W = L.R.evalPose(L.rig, tl.pose(t), contacts); console.log(t.toFixed(2), JSON.stringify(L.shapeMinY(W))); } }
if (process.env.DBG) { console.log('dist', V.len(V.sub(thighPt, S0)).toFixed(1), 'reach', L.reach(10).toFixed(1), 'S0', S0.map(L.r1), 'thigh', thighPt.map(L.r1)); for (const f of [0.5, 1]) { const W = L.fk(ARM[f]); console.log(f, 'err', V.len(V.sub(W.wrist_r.p, WP[f])).toFixed(1)); } }
