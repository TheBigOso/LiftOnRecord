// Dumbbell Pullover to Press Bridge:
// supine on a mat, knees bent, feet flat (planted leg contacts), a dumbbell in each hand pressed up over the
// chest, palms toward the feet. Keeping the arms long, lower both dumbbells back overhead in a pullover until the arms
// are about 20 degrees above the floor, pull them back over the chest, lower them to the chest (upper arms on the floor),
// then drive the hips up into a glute bridge and press the dumbbells up at the top; lower the hips with the arms held up.
// Bilateral. Bridge roll and floor-press path exactly as author-dumbbell-glute-bridge-chest-press.js; pullover arm keys
// from b7-14 armKey/chain (straight-arm directions, neutral grip).
const L = require('./lib');
const { R, V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/b3-chest');
const B = require('./families/b4-floorpush');
const G = require('./families/b6-03');
const BK = require('./families/b7-14');
const X = require('./families/b8-19');
const UB = (W) => Math.min(H.bottomOf(W, 'chest'), H.bottomOf(W, 'traps_r'), H.bottomOf(W, 'traps_l'));
const m = X.meta({
  id: 'dumbbell-pullover-to-press-bridge', name: 'Dumbbell Pullover to Press Bridge', url: '',
  aliases: ['Floor pullover to bridge press', 'Dumbbell pullover and glute bridge press', 'Pullover-press bridge combo'],
  bodyPart: 'Hips (glutes)', secondary: ['Back (lats)', 'Chest', 'Upper arms (triceps)', 'Hamstrings'], equipment: ['Dumbbell (two)', 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Compound (pullover, hip bridge and press)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['glute_max*', 'lats*', 'pec*'], synergist: ['hamstrings*', 'triceps*', 'ant_deltoid*', 'adductors*'], stabilizer: ['core', 'spinal_extensors*', 'serratus*', 'forearm_flexors*'], lengthened: ['lats*'] },
  notes: { glute_max: 'Drive the hips up into the bridge (Lehecka 2017 compared bridge variations).', lats: 'Pull the arms back from overhead in the pullover (Campos 2014).', pec: 'Press the dumbbells up and help the pullover (Saeterbakken 2011 on dumbbell pressing).', hamstrings: 'Assist the hip extension.', triceps: 'Straighten the elbows in the press.', ant_deltoid: 'Assists the press.', adductors: 'Keep the knees in line.', core: 'Holds the ribs down in the pullover and the bridge.', spinal_extensors: 'Hold the bridge line.', serratus: 'Steadies the shoulder blades.', forearm_flexors: 'Grip.' },
  breathing: ['Breathe in as the dumbbells go overhead, out as you pull them back; out again as you bridge and press.', 'Pullover 1.4 s each way; bridge 1.3 s, press 1.1 s'],
  rx: ['3', '8-10', 'Controlled', '2 times a week', 'Heavier dumbbells, or a 2 s hold at the top of the bridge.'],
  phases: [['setup', 'Lying, arms up', 0, 0.6, 'natural', 0.2, 'Lie on your back, knees bent, feet flat, a dumbbell in each hand pressed up over the chest, palms toward your feet.'],
    ['pullover', 'Pullover back', 0.6, 2.0, 'inhale', 0.6, 'Keeping the arms long, lower both dumbbells back overhead until the arms are about 20 degrees above the floor.'],
    ['pull', 'Pull back over the chest', 2.0, 3.4, 'exhale', 0.8, 'Pull the dumbbells back up over the chest; ribs stay down.'],
    ['lower', 'Lower to the chest', 3.4, 4.4, 'inhale', 0.4, 'Bend the elbows and lower the dumbbells until the upper arms rest on the floor.'],
    ['bridge', 'Bridge up', 4.4, 5.7, 'exhale', 0.9, 'Drive through the heels and lift the hips until knees, hips and shoulders form one line.'],
    ['press', 'Press at the top', 5.7, 7.0, 'exhale', 0.95, 'Hold the bridge and press both dumbbells straight up over the shoulders.'],
    ['down', 'Hips down, arms up', 7.0, 8.4, 'inhale', 0.5, 'Keep the arms up and lower the hips slowly to the mat.'],
    ['reset', 'Reset', 8.4, 8.9, 'natural', 0.2, 'Arms over the chest, reset and repeat.']],
  mistakes: [['Low back arching in the pullover', 'Keep the ribs down; stop the arms higher.'], ['Over-arching at the top of the bridge', 'Stop when knees, hips and shoulders are in one line; squeeze the glutes.'], ['Bending the elbows in the pullover', 'Keep them softly bent and fixed.'], ['Dropping the hips during the press', 'Hold the bridge while you press.']],
  kin: [['Shoulder flexion', 'Pullover from arms vertical to about 20 degrees above the floor overhead (clinical opinion; Campos 2014)', ['campos2014']], ['Hip extension', 'Bridge to a straight knee-hip-shoulder line (Lehecka 2017)', ['lehecka2017']], ['Knee flexion', 'About 90 degrees in the bridge (clinical opinion)', []], ['Elbow flexion', 'Soft in the pullover; from about 90 degrees to nearly straight in the press (clinical opinion)', []], ['Tempo', 'Controlled; each part about 1-1.5 s (clinical opinion)', []]],
  sources: ['campos2014', 'lehecka2017', 'saeterbakken2011'],
  safety: { cautions: ['Shoulder pain overhead: shorten the pullover.', 'Low back pain in the bridge: lower the hips a little.'], modify: ['One dumbbell held in both hands.'], regressions: ['Glute bridge, then a floor press.', 'Floor pullover alone.'], progressions: ['Single-leg bridge for the press.', 'Heavier dumbbells.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 18, label: '3/4' }, side: { yaw: 0, pitch: 8, label: 'Side' } },
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 4.4, to: 5.7, label: 'Hips up into the bridge' }],
  planted: ['leg_r', 'leg_l'], still: [], measure: 'rootTravel',
});
const meta = m;
const lie = H.lieBase();
const W0 = L.fk(lie), SX = W0.shoulder_r.p[0], P0 = lie.root.rot.pitch, L5 = lie.ch.spine_l5.flex;
// trunk for a pelvis roll dP (as in the glute bridge): upper back stays on the mat, head resting
function trunk(dP, l5) {
  const p = clone(lie); p.root.rot.pitch = r1(P0 + dP); p.ch.spine_l5.flex = r1(l5);
  return L.solvePose(p, ['root.pos.0', 'root.pos.1', 'ch.neck_c7.flex', 'ch.head_c1.flex'], [
    (W) => [(UB(W) - 0.2) * 2, Math.min(0, H.bottomOf(W, 'neck') - 0.5) * 6, Math.min(0, UB(W)) * 6, Math.min(0, H.bottomOf(W, 'buttock_r') - 0.1) * 4, Math.min(0, H.bottomOf(W, 'hair') - 0.3) * 6, Math.min(0, H.bottomOf(W, 'thigh_r') - 0.05) * 8, (W.shoulder_r.p[0] - SX) * 2],
    (W, q) => [(q.ch.head_c1.flex - q.ch.neck_c7.flex * 0.5) * 0.3, (q.ch.neck_c7.flex - (-22 + dP * 0.6)) * 0.1, Math.max(0, q.ch.neck_c7.flex - 39) * 3, Math.max(0, q.ch.head_c1.flex - 29) * 3, Math.max(0, -27 - q.ch.neck_c7.flex) * 3, Math.max(0, -27 - q.ch.head_c1.flex) * 3]], { iters: 400 }).pose;
}
const l5At = (f) => L5 + (0 - L5) * f;
const sagBelow = (W) => { const a = W.shoulder_r.p, k = W.knee_r.p, h = W.hip_r.p, d = V.norm([k[0] - a[0], k[1] - a[1], 0]); return -((h[0] - a[0]) * -d[1] + (h[1] - a[1]) * d[0]); };
const Z_FOOT = 10;
const contacts = [H.legC('r', { pole: [0.15, 1, 0.04] }), H.legC('l', { pole: [0.15, 1, -0.04] })];
const withFeet = (p, ax) => { const q = clone(p); q.ik = { leg_r: { target: [ax, L.ANKLE_H, Z_FOOT], weight: 1 }, leg_l: { target: [ax, L.ANKLE_H, -Z_FOOT], weight: 1 } }; return q; };
function topFor(ax) { let lo = 5, hi = 70; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, W = L.fk(withFeet(trunk(m, l5At(1)), ax), contacts); if (sagBelow(W) > 0) lo = m; else hi = m; } return r1((lo + hi) / 2); }
let a = 30, b = 60, AX = 45, DP_TOP = 0;
for (let i = 0; i < 25; i++) { AX = (a + b) / 2; DP_TOP = topFor(AX); const W = L.fk(withFeet(trunk(DP_TOP, l5At(1)), AX), contacts); if (H.kneeOf(W, 'r') > 90) a = AX; else b = AX; }
AX = r1(AX); DP_TOP = topFor(AX);
function body(f) {
  let p = withFeet(trunk(DP_TOP * f, l5At(f)), AX);
  p.ch.sc_r = clone(C.SC); p.ch.sc_l = clone(C.SC);
  for (const s of ['r', 'l']) p = H.fitLeg(p, s, contacts.find((c) => c.id === `leg_${s}`), p.ik[`leg_${s}`].target);
  return p;
}
// arms: floor press path in the trunk frame; the bottom (f = 0) depth puts the upper-arm shapes on the floor
const FLARE = 45, TOP = [0.03, 1, 0.12];
const axOf = (p) => V.scale(C.trunkFrame(L.fk(p, contacts)).w, -1);
const dipFor = (p) => r1(B.bisect((dip) => B.armMinY(L.fk(C.pressPath(p, { flare: FLARE, dip, topDir: TOP, ax: axOf(p), n: 1 })[0].pose, contacts)) - 0.05, 0, 65));
const fin = (q) => { const o = C.strip(q); C.mirrorArm(o); return G.posElev(o); };
const bottomArms = (p) => { const dip = dipFor(p); return { pose: fin(C.pressPath(p, { flare: FLARE, dip, topDir: TOP, ax: axOf(p), n: 1 })[0].pose), dip }; };
const poses = {}, dips = {};
for (const [n, f] of [['u25', 0.25], ['u50', 0.5], ['u75', 0.75]]) { const r = bottomArms(body(f)); poses[n] = r.pose; dips[n] = r.dip; }
const lieB = body(0), lieBottom = bottomArms(lieB);
const top = body(1), DIP = dipFor(top);
const path = C.pressPath(top, { flare: FLARE, dip: DIP, topDir: TOP, ax: axOf(top), n: 6 }).map((k) => fin(k.pose));
path.forEach((q, i) => { poses[`p${i}`] = q; });
poses.pHold = clone(poses.p6); poses.pHold.ch.elbow_r.flex = poses.pHold.ch.elbow_l.flex = r1(poses.p6.ch.elbow_r.flex + 2);
// floor press path with the hips down (lowering to the chest), and the arms held up while the hips come down
const fpath = C.pressPath(lieB, { flare: FLARE, dip: lieBottom.dip, topDir: TOP, ax: axOf(lieB), n: 4 }).map((k) => fin(k.pose));
fpath.forEach((q, i) => { poses[`f${i}`] = q; });
const armsUp = (f) => fin(C.pressPath(body(f), { flare: FLARE, dip: DIP, topDir: TOP, ax: axOf(body(f)), n: 1 })[1].pose);
poses.t75 = armsUp(0.75); poses.t50 = armsUp(0.5); poses.t25 = armsUp(0.25);
const A = poses.f4;
// pullover keys on the hips-down body: straight arms from over the chest to about 20 degrees above the floor overhead
const Wl = L.fk(lieB, contacts), u = V.norm([Wl.neck_c7.p[0] - Wl.pelvis.p[0], 0, 0]);
const W_A = L.fk(A, contacts), D0 = V.norm(V.sub(W_A.wrist_r.p, W_A.shoulder_r.p));
const END = +(process.env.END ?? 18) * BK.D2R, D1 = V.norm(V.add(V.scale(u, Math.cos(END)), [0, Math.sin(END), 0.08]));
const NP = 5;
// the hands keep the press grip (palms toward the feet) and turn with the arms about the side-to-side axis
const PALM0 = L.Q.rot(W_A.wrist_r.q, [1, 0, 0]), TH = Math.atan2(V.dot(V.cross(D0, D1), [0, 0, 1]), V.dot(D0, D1));
const rotZ = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]];
const keys = BK.fsOf(NP).slice(1).map((f, i) => ({ name: `o${i + 1}`, dir: BK.slerp(D0, D1, f), flex: 10, palm: rotZ(PALM0, TH * f), wHand: 4, wElbow: 0, sc: { protract: r1(C.SC.protract), elevate: r1(C.SC.elevate + 20 * f) } }));
const po = BK.chain(A, contacts, keys, { guess: { plane: A.ch.shoulder_r.plane, elev: A.ch.shoulder_r.elev, axial: A.ch.shoulder_r.axial, flex: A.ch.elbow_r.flex, pron: A.ch.wrist_r.pron } });
for (const [k, q] of Object.entries(po.poses)) poses[k] = G.posElev(q);
const tE = (t0, t1, n, i) => X.easeT(t0, t1, i / n);
const keyframes = [{ t: 0, pose: 'f4' }, { t: 0.6, pose: 'f4' }];
for (let i = 1; i <= NP; i++) keyframes.push({ t: tE(0.6, 2.0, NP, i), pose: `o${i}` });
for (let i = NP - 1; i >= 1; i--) keyframes.push({ t: tE(2.0, 3.3, NP, NP - i), pose: `o${i}` });
keyframes.push({ t: 3.4, pose: 'f4' }, { t: 3.6, pose: 'f3' }, { t: 3.85, pose: 'f2' }, { t: 4.05, pose: 'f1' }, { t: 4.3, pose: 'f0' });
poses.lie = lieBottom.pose;
keyframes.push({ t: 4.45, pose: 'lie' }, { t: 4.75, pose: 'u25' }, { t: 5.05, pose: 'u50' }, { t: 5.35, pose: 'u75' }, { t: 5.7, pose: 'p0' });
for (let i = 1; i <= 6; i++) keyframes.push({ t: +(5.7 + 1.1 * i / 6).toFixed(3), pose: `p${i}` });
keyframes.push({ t: 7.0, pose: 'pHold' }, { t: 7.35, pose: 't75' }, { t: 7.7, pose: 't50' }, { t: 8.05, pose: 't25' }, { t: 8.4, pose: 'f4' }, { t: 8.9, pose: 'f4' });
const ex = X.H.assemble(m, { contacts, poses, keyframes, props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [180, 0.6, 62] }, { id: 'dbR', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_r', grip: 'handle' } }, { id: 'dbL', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_l', grip: 'handle' } }] });
const sw = B.floorSweep(ex, { grips: [{ side: 'r', grip: 'handle' }, { side: 'l', grip: 'handle' }] });
const jump = require('./families/b4-power').jumps(ex), lim = G.limits(ex);
const Wt = L.fk(poses.p0, contacts), Wp = L.fk(poses.p6, contacts), Wo = L.fk(poses[`o${NP}`], contacts), Wlie = L.fk(poses.lie, contacts);
const lineAt = (W) => { const xy = (v) => [v[0], v[1], 0]; return V.angle(xy(V.sub(W.knee_r.p, W.hip_r.p)), xy(V.sub(W.shoulder_r.p, W.hip_r.p))); };
const d = (v) => `≈${Math.round(v)}°`;
const armFloorAng = (W) => Math.asin(Math.max(-1, Math.min(1, V.norm(V.sub(W.wrist_r.p, W.shoulder_r.p))[1]))) / R.DEG;
X.H.kin(ex, {
  'Shoulder flexion': ['Arms vertical over the chest', `Arms ${d(armFloorAng(Wo))} above the floor overhead at the end of the pullover`],
  'Hip extension': [`Hip ${d(poses.lie.ch.hip_r.flex)} flexed lying`, `Hip ${d(poses.p0.ch.hip_r.flex)} in the bridge (knee-hip-shoulder line ${d(lineAt(Wt))}), hip joint +${r1(Wt.hip_r.p[1] - Wlie.hip_r.p[1])} cm`],
  'Knee flexion': [`${d(H.kneeOf(Wlie, 'r'))}`, `${d(H.kneeOf(Wt, 'r'))} in the bridge`],
  'Elbow flexion': [`${d(C.elbowFlexOf(Wo))} in the pullover`, `${d(C.elbowFlexOf(Wt))} at the chest to ${d(C.elbowFlexOf(Wp))} at the top of the press`],
  Tempo: ['Arms up 0.6 s', 'Pullover 1.4 s back, 1.4 s up; lower 1 s; bridge 1.3 s; press 1.1 s, hold 0.2 s; hips down 1.4 s'],
});
const fails = [];
if (sw.slide > 0.05) fails.push('planted foot slides');
if (sw.floor < -0.5 || sw.dbFloor < 0 || sw.dbBody > 0.5) fails.push(`floor or dumbbell collision ${JSON.stringify(sw)}`);
if (Object.keys(lim).length) fails.push(`limits ${JSON.stringify(lim)}`);
if (jump && jump.v > 500) fails.push(`jump ${JSON.stringify(jump)}`);
X.H.finish(ex, m, { pad: 3, extra: { sw, jump, err: po.err[`o${NP}`] }, fails });
