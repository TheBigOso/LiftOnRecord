// Glute Bridge Abduction against Wall:
// lying on the back on a mat facing a wall, hips and knees bent about 90 degrees, soles of the feet flat on the
// wall at about knee height, arms on the floor by the sides (planted). Press the feet into the wall and roll the hips up into
// a bridge, then, holding the hips high, open both knees out to the sides and bring them back together twice (the feet stay
// on their wall spots and roll onto their outer edges); lower the hips. Bilateral. Trunk roll from b6-13.bridge (shoulders
// stay on the floor); feet are leg contacts on the wall (sole facing +X) while bridging; during the openings the legs are FK
// with the ankles held on their spots and the soles on the wall (as author-bridge-hip-abduction.js).
const L = require('./lib');
const { R, V, rig, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b6-13');
const B = require('./families/b7-30');
const ID = 'glute-bridge-abduction-against-wall';

const meta = B.meta({
  id: ID, name: 'Glute Bridge Abduction against Wall', aliases: ['Wall glute bridge with knee openings', 'Feet-on-wall bridge abduction', 'Wall bridge clamshell'],
  bodyPart: 'Hips (glutes)', secondary: ['Hamstrings', 'Hips (glute medius)'], equipment: ['Body weight', 'Wall', 'Mat'],
  difficulty: 'Intermediate', mechanics: 'Compound (hip extension hold with hip abduction)', plane: 'Multiplanar', laterality: 'Bilateral, symmetric',
  muscles: { target: ['glute_max*', 'glute_med*'], synergist: ['hamstrings*', 'spinal_extensors*'], stabilizer: ['core', 'quads*', 'triceps*'], lengthened: ['adductors*', 'hip_flexors*'] },
  notes: { 'glute_max*': 'Gluteus maximus holds the hips up in the bridge (clinical opinion; bridging loads the glutes, Ekstrom 2007).', 'glute_med*': 'Gluteus medius opens the knees while the hips stay high (clinical opinion; bridge and abduction work in Distefano 2009 and Selkowitz 2013).', 'hamstrings*': 'With the feet up on the wall the hamstrings work hard to hold the bridge (clinical opinion).' },
  breathing: ['Breathe out as the hips rise and as the knees open; breathe in as the knees close and the hips lower.', 'About 1.5 s up, two 1.6 s openings, 2 s down'],
  rx: ['2-3', '8-12 (each with 2 openings)', '1.5 s up, 2 openings, 2 s down', '2-3 times a week', 'More openings per rep, then a band loop above the knees'],
  phases: [
    ['setup', 'Feet on the wall', 0, 0.8, 'natural', 0.15, 'Lie on the back facing the wall, hips and knees bent about 90 degrees, feet flat on the wall, arms by the sides.'],
    ['raise', 'Bridge up', 0.8, 2.3, 'exhale', 0.9, 'Press the feet into the wall and roll the hips up until the shoulders, hips and knees line up.'],
    ['open', 'Open and close twice', 2.3, 6.0, 'natural', 1, 'Hold the hips high and open both knees out to the sides, then bring them back together; twice.'],
    ['lower', 'Lower', 6.0, 8.0, 'inhale', 0.5, 'Roll the hips back down to the mat.'],
    ['reset', 'Reset', 8.0, 8.8, 'natural', 0.15, 'Relax and repeat.'],
  ],
  mistakes: [['Hips sagging while the knees open', 'Keep squeezing the glutes; open less if the hips drop.'], ['Arching the low back at the top', 'Ribs down; stop when the body is in line.'], ['Feet sliding on the wall', 'Press the feet firmly into the wall.'], ['Rushing the openings', 'Slow and controlled.']],
  kin: [['Hip extension', 'Bridge to a straight shoulder-hip-knee line (clinical opinion); bridging loads the glutes (Ekstrom 2007)', ['ekstrom2007']], ['Knee opening', 'Knees open out to the sides with the hips held (clinical opinion)', []], ['Feet', 'Soles stay on the wall (clinical opinion)', []], ['Hip height', 'Hips stay high through the openings (clinical opinion)', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['ekstrom2007'],
  safety: { cautions: ['Hamstring cramp with the feet up: lower the feet on the wall or move closer.', 'Low back pain: lift the hips less.'], modify: ['Feet lower on the wall.'], regressions: ['Wall bridge without the openings.', 'Floor glute bridge with knee openings.'], progressions: ['Band loop above the knees.', 'Hold each opening 2 s.'] },
  camera: 'side', cameraOver: { threeQuarter: { yaw: -45, pitch: 22, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' } }, planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], measure: 'rootTravel',
  props: [{ id: 'mat', kind: 'mat', center: [-20, 0, 0], size: [190, 0.6, 62] }],
});

const BR = F.bridge();
const lie = BR.lie, W0 = L.fk(lie);
const ZF = 10, FOOT_Y = +(process.env.FY || 65), FOOT_X = +(process.env.FXW || 34);
const SOLE = H.footQ(-90, 0); // toes up, sole facing +X
const contacts = [H.legC('r', { pole: [0.3, 1, 0.08], rot: SOLE }), H.legC('l', { pole: [0.3, 1, -0.08], rot: SOLE }), H.handC('r', [0, 0.5, 1]), H.handC('l', [0, 0.5, -1])];
const TR = [r1(W0.hip_r.p[0] + FOOT_X), FOOT_Y, ZF], TL = [TR[0], FOOT_Y, -ZF];
const ARM_GUESS = (s) => [{ [`shoulder_${s}`]: { plane: 30, elev: 15, axial: 0 }, [`elbow_${s}`]: { flex: 10 }, [`wrist_${s}`]: { pron: 80, flex: 0, dev: 0 } }, { [`shoulder_${s}`]: { plane: -20, elev: 20, axial: 60 }, [`elbow_${s}`]: { flex: 10 }, [`wrist_${s}`]: { pron: 0, flex: 0, dev: 0 } }];
function poseAt(dP, l5) {
  let p = BR.trunk(dP, l5);
  p.ik = { leg_r: { target: TR.slice(), weight: 1 }, leg_l: { target: TL.slice(), weight: 1 } };
  p.ch.sc_r = { protract: 0, elevate: 0 }; p.ch.sc_l = { protract: 0, elevate: 0 };
  p = H.fitLeg(p, 'r', contacts[0], TR, { abd: 2 }); p = H.fitLeg(p, 'l', contacts[1], TL, { abd: 2 });
  for (const s of ['r', 'l']) { p = H.fitArm(p, s, contacts.find((c) => c.id === `arm_${s}`), BR.HAND[s], ARM_GUESS(s)); delete p.__cost; }
  p.ik.arm_r = { target: BR.HAND.r.slice(), weight: 1 }; p.ik.arm_l = { target: BR.HAND.l.slice(), weight: 1 };
  for (const s of ['r', 'l']) { for (const c of ['flex', 'abd', 'rot']) p.ch[`hip_${s}`][c] = r1(L.wrap(p.ch[`hip_${s}`][c])); p.ch[`ankle_${s}`].dorsi = r1(L.wrap(p.ch[`ankle_${s}`].dorsi)); }
  return p;
}
// top: roll until the hip is on the shoulder-knee line
const sag = (W) => BR.sagBelow(W);
let lo = 5, hi = 70; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2, W = L.fk(poseAt(m, BR.l5At(1)), contacts); if (sag(W) > 0) lo = m; else hi = m; }
const DP = r1((lo + hi) / 2);
const at = (f) => poseAt(DP * f, BR.l5At(f));
const top = at(1);
const WALL = r1(Math.max(H.frontOf(L.fk(top, contacts), 'foot_r'), H.frontOf(L.fk(at(0), contacts), 'foot_r')));
const Wt = L.fk(top, contacts), A0 = Wt.ankle_r.p, K0 = Wt.knee_r.p;
function kneesOut(dz, prev) {
  const q = clone(prev || top); q.ik.leg_r.weight = 0; q.ik.leg_l.weight = 0;
  const s = L.solvePose(q, H.LEG_PATHS('r'), [
    (W) => [...V.sub(W.ankle_r.p, A0).map((v) => v * 4), (H.frontOf(W, 'foot_r') - WALL + 0.1) * 4, (W.knee_r.p[2] - (K0[2] + dz)) * 2],
    (W, pp) => [(pp.ch.knee_r.flex - top.ch.knee_r.flex) * 0.02, Math.max(0, pp.ch.hip_r.abd - 44) * 4, Math.max(0, -39 - pp.ch.hip_r.rot) * 4, Math.max(0, -74 - pp.ch.ankle_r.dorsi) * 4, Math.max(0, pp.ch.ankle_r.dorsi - 34) * 4],
  ], { iters: 400, contacts });
  const p = s.pose; for (const c of ['flex', 'abd', 'rot']) p.ch.hip_r[c] = r1(p.ch.hip_r[c]); p.ch.knee_r.flex = r1(p.ch.knee_r.flex); p.ch.ankle_r.dorsi = r1(L.wrap(p.ch.ankle_r.dorsi));
  for (const j of ['hip', 'knee', 'ankle']) p.ch[`${j}_l`] = clone(p.ch[`${j}_r`]);
  p.__err = s.cost; return p;
}
const OPEN = 12;
const fk0 = clone(top); fk0.ik.leg_r.weight = 0; fk0.ik.leg_l.weight = 0;
const o33 = kneesOut(OPEN * 0.33), o66 = kneesOut(OPEN * 0.66, o33), open = kneesOut(OPEN, o66), openHold = kneesOut(OPEN * 1.03, open);
const errs = [o33, o66, open, openHold].map((p) => +p.__err.toFixed(3)); for (const p of [o33, o66, open, openHold]) delete p.__err;
const poses = { lie: at(0), u25: at(0.25), u50: at(0.5), u75: at(0.75), top, fk0, o33, o66, open, openHold, touch: at(0.03) };
const keyframes = F.kf([[0, 'lie'], [0.8, 'lie'], [1.2, 'u25'], [1.6, 'u50'], [1.95, 'u75'], [2.3, 'top'], [2.5, 'fk0'],
  [2.75, 'o33'], [2.95, 'o66'], [3.2, 'open'], [3.45, 'openHold'], [3.7, 'o66'], [3.9, 'o33'], [4.15, 'fk0'],
  [4.4, 'o33'], [4.6, 'o66'], [4.85, 'open'], [5.1, 'openHold'], [5.35, 'o66'], [5.55, 'o33'], [5.8, 'fk0'], [6.0, 'top'],
  [6.5, 'u75'], [7.0, 'u50'], [7.5, 'u25'], [8.0, 'touch'], [8.3, 'lie'], [8.8, 'lie']]);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = meta.props.concat([{ id: 'wall', kind: 'wall', center: [r1(WALL + 5), 0, 0], size: [10, 200, 160] }]);
let drift = 0, wallPen = -1e9, wallGap = -1e9;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], probe: (W, pz, t) => {
  wallPen = Math.max(wallPen, Math.max(...rig.shapes.map((s) => H.frontOf(W, s.id))) - WALL);
  if (t > 2.3 && t < 6.0) { drift = Math.max(drift, V.len(V.sub(W.ankle_r.p, A0))); wallGap = Math.max(wallGap, WALL - H.frontOf(W, 'foot_r')); }
} });
const Wl = L.fk(poses.lie, contacts), Wo = L.fk(open, contacts);
const set = H.setKin(ex);
set('Hip extension', 'setup', `≈${Math.round(poses.lie.ch.hip_r.flex)}° hip flexion lying`); set('Hip extension', 'peak', `≈${Math.round(top.ch.hip_r.flex)}° at the top (shoulder-hip-knee in line)`);
set('Knee opening', 'setup', `Knees ${r1(2 * K0[2])} cm apart`); set('Knee opening', 'peak', `${r1(2 * Wo.knee_r.p[2])} cm apart (abduction ${B.deg(open.ch.hip_r.abd)}, rotation ${B.deg(open.ch.hip_r.rot)})`);
set('Feet', 'setup', `Soles on the wall, ankles ${FOOT_Y} cm above the floor`); set('Feet', 'peak', `Stay on their spots (${r1(drift)} cm)`);
set('Hip height', 'setup', `Hip joint ${r1(Wl.hip_r.p[1])} cm above the floor`); set('Hip height', 'peak', `${r1(Wt.hip_r.p[1])} cm at the top`);
set('Tempo', 'setup', 'Lying 0.8 s'); set('Tempo', 'peak', '1.5 s up, two 1.65 s openings, 2 s down');
B.setMeasure(ex, 'rootTravel', 2);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ DP, WALL, errs, slide: rep.slide, floor: rep.floor, floorAt: rep.floorAt, drift: r1(drift), wallPen: r1(wallPen), wallGap: r1(wallGap), knee: rep.kneeR, lie: [poses.lie.ch.hip_r, poses.lie.ch.knee_r, poses.lie.ch.ankle_r], lim: B.limits(poses) })}`);
B.fail(ID, [rep.slide > 0.05 && 'slide', rep.floor < -0.5 && 'floor', drift > 0.8 && 'feet drift', wallPen > 0.6 && 'body into the wall', wallGap > 1 && 'feet off the wall', B.limits(poses).length && 'limits']);
