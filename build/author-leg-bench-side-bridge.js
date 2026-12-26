// Leg Bench Side Bridge: forearm
// side bridge on the right forearm (elbow under the shoulder) with both feet stacked up on a flat bench, body in one
// straight line, top arm resting along the side. The hips lower a few centimetres toward the mat (side bend) and lift back
// up to the straight line, short hold at the top; two dips per loop. The right forearm and both feet (on the bench) stay
// planted. Body solver from author-elbow-to-knee-decline-side-plank.js (place(): the planted elbow stays on its mat point).
const F = require('./families/b7-29');
const meta = F.meta({
  id: 'leg-bench-side-bridge', name: 'Leg Bench Side Bridge', url: '',
  aliases: ['Feet-elevated side plank', 'Decline side bridge', 'Side plank with feet on a bench'],
  bodyPart: 'Waist (obliques)', secondary: ['Hips (gluteus medius)', 'Core', 'Shoulders'], equipment: ['Flat bench', 'Exercise mat', 'Body weight'],
  difficulty: 'Intermediate', mechanics: 'Isolation (lateral trunk flexion against gravity, isometric hold)', plane: 'Frontal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['obliques_r', 'core'], synergist: ['glute_med_r', 'spinal_extensors_r'], stabilizer: ['adductors_l', 'glute_med_l', 'ant_deltoid_r', 'serratus_r', 'rotator_cuff_r', 'obliques_l'] },
  notes: { obliques_r: 'Lift the hips against gravity; the side bridge loads the lower-side obliques and quadratus lumborum (McGill 1998).', core: 'Holds the trunk in one line from the shoulders to the feet (McGill 1998).', glute_med_r: 'Lifts the pelvis from the bench-side foot (clinical opinion).', spinal_extensors_r: 'Help hold the hips up (McGill 1998).', adductors_l: 'The top leg presses down on the bottom leg on the bench (clinical opinion).', glute_med_l: 'Keeps the top leg stacked.', ant_deltoid_r: 'Supports the body over the elbow.', serratus_r: 'Keeps the shoulder blade on the rib cage.', rotator_cuff_r: 'Steadies the shoulder.', obliques_l: 'Control the dip.' },
  breathing: ['Breathe steadily; breathe out as the hips lift.', 'About 1 s down, 1 s up, short hold'],
  rx: ['2-3', '8-12 dips per side or a 20-40 s hold', '1-0-1-1', '2-3 times a week', 'Longer holds, then lift the top leg'],
  phases: [['hold', 'Straight side bridge', 0, 0.6, 'natural', 0.7, 'Forearm under the shoulder, feet stacked on the bench, body straight from the head to the feet.'],
    ['dip', 'Lower the hips', 0.6, 1.5, 'inhale', 0.6, 'Let the hips sink a few centimetres toward the mat, under control.'],
    ['lift', 'Lift', 1.5, 2.4, 'exhale', 1, 'Drive the hips back up into one straight line; short hold.'],
    ['dip2', 'Lower again', 2.4, 3.4, 'inhale', 0.6, 'Sink the hips a few centimetres again.'],
    ['lift2', 'Lift and hold', 3.4, 4.6, 'exhale', 1, 'Lift back to the line and hold; switch sides after the set.']],
  mistakes: [['Hips sagging at the top', 'Finish each lift with the body in one straight line.'], ['Rolling the chest toward the floor', 'Keep the shoulders and hips stacked.'], ['Shoulder collapsing', 'Push the forearm into the mat; elbow under the shoulder.']],
  kin: [['Body line', 'Straight from the shoulders to the feet at the top (McGill 1998)', ['mcgill1998']], ['Hip dip', 'A few centimetres of side bend, under control (clinical opinion)'], ['Support', 'Elbow under the shoulder (clinical opinion)'], ['Tempo', 'About 1 s down and 1 s up (clinical opinion)']],
  sources: ['mcgill1998'],
  safety: { cautions: ['Shoulder pain: use the standard side plank with the feet on the floor.', 'Use a stable bench that cannot slide.'], modify: ['Lower step under the feet.'], regressions: ['Side plank on the floor.', 'Side bridge with bent knees.'], progressions: ['Top leg lifted.', 'Longer holds.'] },
  camera: 'threeQuarter', planted: ['arm_r', 'leg_r'], props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }],
});
const L = require('./lib');
const { R, V, Q, rig, clone } = L;
const P = require('./families/prone');
const CB = require('./families/core-b');
const F6 = require('./families/b6-17');
const BENCH_H = 42;

const r3 = (v) => Math.round(v * 1000) / 1000;
const ease = (u) => u * u * (3 - 2 * u);
const DROP = 0;          // upper arm vertical in the hold (cm below a vertical upper arm)
const WRIST_Y = P.PALM;  // wrist joint height: flat palm on the mat
const TILT = 0;          // hand roll, thumb side up (deg)
const FEET_ABD = -3.5;    // legs drawn together so the feet stack (hip adduction, deg)

function solve(pose, paths, objs, contacts) {
  const set = (x) => { const q = clone(pose); paths.forEach((p, i) => L.setPathV(q, p, x[i])); return q; };
  const res = (x) => { const q = set(x), W = L.fk(q, contacts); return objs.flatMap((f) => f(W, q)); };
  const sol = R.solveLM(paths.map((p) => L.getPath(pose, p) ?? 0), res, { iters: 400 });
  return { pose: set(sol.x.map(r3)), cost: sol.cost };
}
const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
/* ---------- Hold frame: side-lying rotation (yaw -90, roll = 90 - body incline), body straight ---------- */
const base = { root: { pos: [0, 34, 0], rot: { yaw: -90, pitch: 0, roll: 92 } }, ch: {
  spine_l5: z0(), spine_t12: z0(), spine_t6: z0(), neck_c7: { rot: 0, flex: 0 }, head_c1: { rot: 0, flex: 0 },
  hip_r: { flex: 0, abd: FEET_ABD, rot: 0 }, hip_l: { flex: 0, abd: FEET_ABD, rot: 0 }, knee_r: { flex: 9 }, knee_l: { flex: 9 }, ankle_r: { dorsi: 0 }, ankle_l: { dorsi: 0 },
  sc_r: { protract: 4, elevate: -4 }, sc_l: { protract: 0, elevate: 0 },
  // top arm rests along the side, hand on the thigh
  shoulder_l: { plane: 30, elev: 14, axial: 10 }, elbow_l: { flex: 12 }, wrist_l: { pron: 30, flex: 0, dev: 0 } } };
const hold0 = solve(base, ['root.pos.1', 'root.rot.roll'], [L.obj.atY('shoulder_r', P.ELBOW_Y + P.UA - DROP, 3), (W) => [(P.bottomOf(W, 'foot_r') - BENCH_H) * 3]]).pose;
const W0 = L.fk(hold0);
const BACK = Math.sqrt(P.UA ** 2 - (P.UA - DROP) ** 2);
const S0 = W0.shoulder_r.p;
const E = [r3(S0[0] + BACK), P.ELBOW_Y, r3(S0[2])];
const WT = [E[0], WRIST_Y, r3(E[2] + Math.sqrt(P.FA ** 2 - (WRIST_Y - P.ELBOW_Y) ** 2))];
const AT = { r: W0.ankle_r.p.map(r3), l: W0.ankle_l.p.map(r3) };
// Right hand flat, fingers forward (+Z), palm down; rolled TILT deg thumb side up (rotation about the forearm, +Z).
const HAND0 = Q.fromBasis([0, -1, 0], [0, 0, -1], [1, 0, 0]);
const hand = Q.mul(Q.axis([0, 0, 1], TILT), HAND0);
const contacts = [
  Object.assign(L.handContact('r'), { label: 'Right forearm', pole: [0.15, -1, 0], handRot: P.qArr(hand) }),
  Object.assign(L.legContact('r'), { label: 'Right foot (outer edge)', pole: [0, 0, 1], handRot: P.qArr(W0.ankle_r.q) }),   // knees point forward (+Z)
  Object.assign(L.legContact('l'), { label: 'Left foot (stacked)', pole: [0, 0, 1], handRot: P.qArr(W0.ankle_l.q) }),
];
hold0.ik = { arm_r: { target: WT, weight: 1 }, leg_r: { target: AT.r, weight: 1 }, leg_l: { target: AT.l, weight: 1 } };
// The planted elbow must stay on its mat point: residual on the IK elbow itself (one upper arm from the shoulder, on the pole side).
const sphere = (W) => V.sub(W.elbow_r.p, E).map((v) => v * 25);
const shoulderX = (dx) => (W) => [(E[0] - W.shoulder_r.p[0] - dx) * 2];
const finish = (p) => P.fitAll(p, contacts);
const setSag = (p, s) => { for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { rot: 0, flex: 0, latFlex: r3(s * (j === 'spine_t6' ? 0.6 : 1)) }; return p; };

// Knee bend through the hip-to-ankle distance (smooth even when a leg would over-reach, where the IK angle saturates).
const TH = V.len(rig.byId.knee_r.offset), SH = V.len(rig.byId.ankle_r.offset);
const legLen = (k) => Math.sqrt(TH * TH + SH * SH + 2 * TH * SH * Math.cos(k * R.DEG));
const knee = (k) => (W) => ['r', 'l'].map((sd) => (V.len(V.sub(W[`hip_${sd}`].p, AT[sd])) - legLen(k)) * 0.6);
const KNEE0 = P.kneeAngle(L.fk(hold0, contacts), 'r');
// Right-leg abduction measured in the pelvis frame (deg, + away from the midline).
const abdR = (W) => Math.asin(Math.max(-1, Math.min(1, V.dot(V.norm(V.sub(W.knee_r.p, W.hip_r.p)), Q.rot(W.pelvis.q, [0, 0, 1]))))) / R.DEG;
// Leg flexion in the pelvis frame (deg, + forward): the legs stay in line with the pelvis front-to-back.
const flexOf = (W, sd) => Math.asin(Math.max(-1, Math.min(1, -V.dot(V.norm(V.sub(W[`knee_${sd}`].p, W[`hip_${sd}`].p)), Q.rot(W.pelvis.q, [1, 0, 0]))))) / R.DEG;
const lowHip = (W) => Math.min(P.bottomOf(W, 'pelvis'), P.bottomOf(W, 'buttock_r'), P.bottomOf(W, 'thigh_r'));
// Place the body (root position and rotation, plus optional spine side bend) so the planted elbow stays on its point.
// extra(W) adds residuals; small pulls keep the root near the starting values (the chest stays square to the front).
// Free: root x, y, z and roll, the supporting shoulder blade (protract / elevate) and optionally the side bend.
function place(pose, extra, { sag = false, sagRef = 0, sagW = 0.1, sagMin = -99 } = {}) {
  const r0 = pose.root, sc0 = base.ch.sc_r;
  const set = (x) => { const q = clone(pose); q.root = { pos: [x[0], x[1], x[2]], rot: { yaw: -90, pitch: 0, roll: x[3] } }; q.ch.sc_r = { protract: x[4], elevate: x[5] }; if (sag) setSag(q, x[6]); return q; };
  const res = (x) => { const W = L.fk(set(x), contacts); return [...sphere(W), ...extra(W), x[2] * 0.3, (x[4] - sc0.protract) * 0.05, (x[5] - sc0.elevate) * 0.05, Math.min(0, x[5] + 9.5) * 3, Math.min(0, x[4] + 22) * 3, Math.max(0, x[4] - 28) * 3].concat(sag ? [(x[6] - sagRef) * sagW, Math.min(0, x[6] - sagMin) * 5] : []); };
  const x0 = [r0.pos[0], r0.pos[1], r0.pos[2] || 0, r0.rot.roll, pose.ch.sc_r.protract, pose.ch.sc_r.elevate].concat(sag ? [pose.ch.spine_l5.latFlex] : []);
  return set(R.solveLM(x0, res, { iters: 800 }).x.map(r3));
}

const KNEE_HOLD = (W) => [(V.len(V.sub(W.hip_r.p, AT.r)) - legLen(KNEE0)) * 12];
const W0c = L.fk(hold0, contacts);
const HOLD = { hip: lowHip(W0c), abd: abdR(W0c), elbow: P.elbowAngle(W0c, 'r') };
const DIP = +(process.env.DIP || 9);
// dip amount u (0 = straight bridge, 1 = hips DIP cm lower): spine side bend free, the elbow stays on its mat point
function dip(u) {
  let p = clone(hold0); p.ik = clone(hold0.ik);
  p = place(p, (W) => [(lowHip(W) - (HOLD.hip - DIP * u)) * 3, ...KNEE_HOLD(W), (P.elbowAngle(W, 'r') - HOLD.elbow) * 0.5], { sag: true, sagRef: 0, sagW: 0.05, sagMin: -15 });
  return P.fitAll(p, contacts);
}
const poses = { d0: dip(0), d33: dip(0.33), d66: dip(0.66), d100: dip(1) };
const keyframes = [['d0', 0], ['d0', 0.6], ['d33', 0.9], ['d66', 1.2], ['d100', 1.5], ['d66', 1.8], ['d33', 2.05], ['d0', 2.4],
  ['d33', 2.75], ['d66', 3.05], ['d100', 3.4], ['d66', 3.7], ['d33', 3.95], ['d0', 4.2], ['d0', 4.6]].map(([pose, t]) => ({ t, pose }));
const BENCH = { id: 'bench', kind: 'box', center: [r3(AT.r[0] + 17), 0, r3(AT.r[2])], size: [44, BENCH_H, 32] };
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: [clone(meta.props[0]), BENCH], contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: clone(meta.checks) };
const H = F.H, set = H.setKin(ex);
const Wh = L.fk(poses.d0, contacts), Wd = L.fk(poses.d100, contacts);
set('Body line', 'setup', `Straight side bridge, feet on the ${BENCH_H} cm bench, pelvis ${Math.round(lowHip(Wh))} cm off the mat`); set('Body line', 'peak', 'Back to the straight line after each dip');
set('Hip dip', 'setup', 'Hips in line'); set('Hip dip', 'peak', `Pelvis ${r3(lowHip(Wh) - lowHip(Wd))} cm lower (spine side bend ${poses.d100.ch.spine_l5.latFlex}°)`);
set('Support', 'setup', `Elbow under the shoulder, elbow ${Math.round(HOLD.elbow)}°`); set('Support', 'peak', 'Unchanged (forearm and bottom foot planted)');
set('Tempo', 'setup', 'Hold 0.6 s'); set('Tempo', 'peak', '0.9 s down, 0.9 s up, two dips per loop');
const sw = P.sweep(ex, [{ joint: 'elbow_r', p: E }]);
const lim = F6.limitViolations(poses);
let benchMin = 1e9; { const tl = R.buildTimeline(ex); for (let t = 0; t <= tl.duration; t += 0.02) { const W = R.evalPose(rig, tl.pose(t), contacts); for (const sh of rig.shapes) { if (/^(foot|toe)_r/.test(sh.id)) continue; const g = R.shapeWorld(W, sh); const c = g.c || g.a; const inX = c[0] > BENCH.center[0] - 22 && c[0] < BENCH.center[0] + 22, inZ = Math.abs(c[2] - BENCH.center[2]) < 16; if (inX && inZ) benchMin = Math.min(benchMin, P.bottomOf(W, sh.id) - BENCH_H); } } }
const rep = F.CA.scan(ex, {});
F.finish(ex, rep, { measure: 'trunkFlexion' });
for (const n of Object.keys(poses)) { const W = L.fk(poses[n], contacts); console.log(`  ${n.padEnd(5)} elbErr=${V.len(V.sub(W.elbow_r.p, E)).toFixed(2)} lowHip=${lowHip(W).toFixed(1)} sag=${poses[n].ch.spine_l5.latFlex}`); }
console.log('  sweep', JSON.stringify(sw), 'lim', JSON.stringify(lim), 'benchMin', benchMin.toFixed(2));
if (benchMin < -0.5 || sw.slide > 0.05 || sw.drift > 0.5 || lim.length) { console.error('FAIL leg-bench-side-bridge'); process.exitCode = 1; }
