// Korean Dip: a dip on a single
// straight bar held behind the back. Supported above a waist-high bar with straight arms, hands behind the hips on top of
// the bar (palms down, fingers forward), the bar resting lightly against the buttocks, legs hanging with the knees bent.
// Bend the elbows and lower the body down and forward in front of the bar so the bar rides up the back (deep shoulder
// extension), to about 90 degrees at the elbows, then press back up. Bilateral. Hands planted on the bar (arm contacts);
// each key solves the root (position and pitch) for a shoulder height, a forward lean and the back just touching the bar,
// as g3-benches handsBehindDip; arms fitted to the planted hands. movement reference (Korean dips) is the same movement.
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const X = require('./families/b6-14');
const T3b = require('./families/b3-triceps');
const M = require('./families/b8-26');
const meta = M.metaFrom('triceps-dip-on-high-parallel-bars', {
  id: 'korean-dip', name: 'Korean Dip', url: '',
  aliases: ['Korean dips', 'Straight bar dip behind the back', 'Reverse bar dip'],
  bodyPart: 'Chest and shoulders (front)', secondary: ['Upper arms (triceps)', 'Upper back'], equipment: ['Straight bar (waist-high bar or pull-up bar set low)', 'Body weight'], difficulty: 'Advanced',
  mechanics: 'Compound (elbow extension, shoulder flexion from deep extension)',
  muscles: { target: ['triceps_r', 'triceps_l', 'ant_deltoid_r', 'ant_deltoid_l', 'pec_r', 'pec_l'], synergist: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'lats_r', 'lats_l'], stabilizer: ['core', 'forearm_flexors_r', 'forearm_flexors_l', 'serratus_r', 'serratus_l'], lengthened: ['pec_r', 'pec_l', 'ant_deltoid_r', 'ant_deltoid_l', 'biceps_r', 'biceps_l'] },
  notes: { triceps_r: 'Straightens the elbow to press back up.', triceps_l: 'Straightens the elbow to press back up.', ant_deltoid_r: 'Works hard from deep shoulder extension at the bottom.', ant_deltoid_l: 'Works hard from deep shoulder extension at the bottom.', pec_r: 'Stretched across the front of the shoulder at the bottom; helps press up.', pec_l: 'Stretched across the front of the shoulder at the bottom; helps press up.', rhomboids_midtrap_r: 'Hold the shoulder blades back against the bar.', rhomboids_midtrap_l: 'Hold the shoulder blades back against the bar.', biceps_r: 'Lengthens at the bottom.', biceps_l: 'Lengthens at the bottom.' },
  labels: { setup: 'Support behind the bar', lower: 'Lower in front of the bar', bottom: 'Bottom', press: 'Press up' },
  cues: {
    setup: 'Hands behind you on top of the bar, arms straight, bar against the buttocks, knees bent, shoulders down.',
    lower: 'Breathe in, bend the elbows and lower down and forward; the bar slides up the back.',
    bottom: 'Elbows about 90 degrees, chest up; only as deep as the shoulders allow.',
    press: 'Breathe out and press back up to straight arms, bar back down to the hips.',
    reset: 'Pause at the top with the shoulders down, then repeat.',
  },
  mistakes: [['Going too deep too soon', 'Build the range gradually; very high shoulder-extension load.'], ['Shrugging', 'Keep the shoulders down away from the ears.'], ['Body drifting away from the bar', 'Keep the bar in contact with the back.'], ['Swinging the legs', 'Keep the legs still and the core braced.']],
  kin: { 'Trunk lean': ['Trunk lean', 'Leans forward as the body lowers in front of the bar (clinical opinion)'], 'Elbow flexion': ['Elbow flexion', 'Straight to about 90 degrees at the bottom (clinical opinion)'], 'Upper arm': ['Upper arm angle', 'Points down and back at the top, back toward horizontal at the bottom (clinical opinion)'], 'Body travel': ['Body travel', 'The body lowers in front of the bar as it slides up the back (geometry)'] },
  safety: { cautions: ['Very high load on the front of the shoulder in deep extension: progress slowly and stop if the shoulder hurts (clinical opinion).', 'Use a stable bar that cannot roll or tip.'], modify: ['Feet on the floor to take some weight.', 'Shallower range.'], regressions: ['Bench dip.', 'Feet-supported Korean dip.'], progressions: ['Deeper range.', 'Slower lowering.'] },
  checks: { plantedContacts: ['arm_r', 'arm_l'], floorTolerance: 0.5, stillJoints: [] },
});

const BH = +(process.env.BH || 108), BX = 0, BAR_R = 1.6, PALM = 2.6, HZ = 21;
const HAND = { r: [BX - 1, BH + BAR_R + PALM, HZ], l: [BX - 1, BH + BAR_R + PALM, -HZ] };
const handQ = (sd) => (sd === 'r' ? L.handRotR : L.handRotL);
const POLE = [-1, 0, 0.35];
const contacts = [Object.assign(H.handC('r', POLE), { handRot: H.qArr(handQ('r')) }), Object.assign(H.handC('l', [POLE[0], POLE[1], -POLE[2]]), { handRot: H.qArr(handQ('l')) })];
const SC = { protract: -16, elevate: -4 };
const base = (() => { const p = L.POSES.standing().pose; delete p.ik;
  Object.assign(p.ch, { spine_l5: { rot: 0, flex: 2, latFlex: 0 }, spine_t12: { rot: 0, flex: 0, latFlex: 0 }, spine_t6: { rot: 0, flex: -2, latFlex: 0 }, neck_c7: { rot: 0, flex: 4 }, head_c1: { rot: 0, flex: 2 },
    sc_r: clone(SC), sc_l: clone(SC), hip_r: { flex: 25, abd: 4, rot: 0 }, hip_l: { flex: 25, abd: 4, rot: 0 }, knee_r: { flex: 70 }, knee_l: { flex: 70 }, ankle_r: { dorsi: -25 }, ankle_l: { dorsi: -25 } });
  p.root.rot = { yaw: 0, pitch: 0, roll: 0 }; return p; })();
const TRUNK = ['buttock_r', 'buttock_l', 'pelvis', 'abdomen', 'ribcage', 'chest', 'traps_r', 'traps_l'].filter((id) => L.rig.shapes.some((s) => s.id === id));
const barClear = (W) => { let d = 1e9; for (let z = -16; z <= 16; z += 4) for (const id of TRUNK) d = Math.min(d, EQ.pointShape(W, [BX, BH, z], id) - BAR_R); return d; };
const trunkLean = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]) * Math.sign(W.neck_c7.p[0] - W.pelvis.p[0]);
const LEAN0 = 6, LEAN1 = +(process.env.LEAN || 30);
const rootFor = (shY, u) => L.solvePose(clone(base), ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [(W) => [(barClear(W) - 0.6) * 3], (W) => [(trunkLean(W) - (LEAN0 + (LEAN1 - LEAN0) * u)) * 0.5], (W) => [(W.shoulder_r.p[1] - shY) * 3]], { iters: 300 }).pose;
const GUESS = (sd) => [{ [`shoulder_${sd}`]: { plane: -50, elev: 25, axial: 0 }, [`elbow_${sd}`]: { flex: 10 }, [`wrist_${sd}`]: { pron: 0, flex: -70, dev: 0 } }, { [`shoulder_${sd}`]: { plane: -55, elev: 70, axial: 40 }, [`elbow_${sd}`]: { flex: 90 }, [`wrist_${sd}`]: { pron: 0, flex: -80, dev: 0 } }];
function poseFor(shY, u) {
  let p = rootFor(shY, u);
  p.ik = { arm_r: { target: HAND.r.slice(), weight: 1 }, arm_l: { target: HAND.l.slice(), weight: 1 } };
  for (const sd of ['r', 'l']) { p = H.fitArm(p, sd, contacts.find((c) => c.id === `arm_${sd}`), HAND[sd], GUESS(sd)); p[`__cost_${sd}`] = p.__cost; delete p.__cost; }
  return p;
}
const armDist = (shY) => { const W = L.fk(rootFor(shY, 0)); return V.len(V.sub(W.shoulder_r.p, HAND.r)); };
let lo = BH + 20, hi = BH + 70, shTop = BH + 50;
for (let i = 0; i < 40; i++) { shTop = (lo + hi) / 2; if (armDist(shTop) > L.reach(8)) hi = shTop; else lo = shTop; }
const ELB_BOT = +(process.env.ELB || 88);
const elbowAt = (shY) => T3b.elbowOf(L.fk(Object.assign(rootFor(shY, 1), { ik: { arm_r: { target: HAND.r, weight: 1 } } }), contacts), 'r');
lo = shTop - 50; hi = shTop - 5; let shBot = shTop - 25;
for (let i = 0; i < 30; i++) { shBot = (lo + hi) / 2; if (elbowAt(shBot) > ELB_BOT) lo = shBot; else hi = shBot; }
shTop = r1(shTop); shBot = r1(shBot);
const ease = (x) => x * x * (3 - 2 * x), at = (u) => poseFor(shTop + (shBot - shTop) * u, u);
const poses = { top: at(0), d1: at(ease(0.25)), d2: at(ease(0.5)), d3: at(ease(0.75)), bottom: at(1), bottomHold: at(0.985) };
console.log('  costs', JSON.stringify(Object.fromEntries(Object.entries(poses).map(([k, p]) => [k, +Math.max(p.__cost_r, p.__cost_l).toFixed(3)]))));
const cost = Math.max(...Object.values(poses).map((p) => Math.max(p.__cost_r, p.__cost_l))); Object.values(poses).forEach((p) => { delete p.__cost_r; delete p.__cost_l; });
const G3 = require('./families/g3-benches');
const kf = G3.kfDownUp(meta, ['top', 'd1', 'd2', 'd3', 'bottom'], [0, 0.25, 0.5, 0.75, 1]).map(([pose, t]) => ({ t, pose }));
X.wrapPoses(poses);
const ex = H.module_(meta, contacts, poses, kf);
const bar = EQ.pullupBar({ x: BX, height: BH, width: 120, id: 'bar' });
bar.prop.center = [BX - 30, 0, 0]; bar.prop.size = [60, BH, 120];
ex.props = [bar.prop];
const pr = { bar: 1e9, low: 1e9 };
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'], probe: (W) => { pr.bar = Math.min(pr.bar, barClear(W)); pr.low = Math.min(pr.low, L.shapeMinY(W).y); } });
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), set = H.setKin(ex), dg = (v) => `≈${Math.round(v)}°`;
const shExt = (W) => { const t = V.norm(V.sub(W.neck_c7.p, W.pelvis.p)), ua = V.norm(V.sub(W.elbow_r.p, W.shoulder_r.p)); return V.angle(ua, V.scale(t, -1)); };
for (const k of ex.exercise.kinematics) { k.setup = k.setup || ''; k.peak = k.peak || ''; }
const tryset = (p, a, b) => { try { set(p, 'setup', a); set(p, 'peak', b); } catch (e) { /* row not present */ } };
tryset('Trunk lean', `${dg(trunkLean(Wt))} forward`, `${dg(trunkLean(Wb))} forward at the bottom`);
tryset('Elbow flexion', `${dg(T3b.elbowOf(Wt, 'r'))} (straight, not locked)`, `${dg(T3b.elbowOf(Wb, 'r'))} at the bottom`);
const uaTilt = (W) => Math.asin(V.norm(V.sub(W.elbow_r.p, W.shoulder_r.p))[1]) / R.DEG;
tryset('Upper arm angle', `${dg(-uaTilt(Wt))} below horizontal (arm down and back; ${dg(shExt(Wt))} behind the trunk line)`, `${dg(-uaTilt(Wb))} at the bottom (${dg(shExt(Wb))} behind the trunk line)`);
tryset('Body travel', `Shoulders ${Math.round(shTop - BH)} cm above the bar`, `${Math.round(shTop - shBot)} cm lower at the bottom; the bar rides up the back`);
tryset('Tempo', '0.6 s support', 'Controlled down, short pause, press up');
for (const k of ex.exercise.kinematics) { if (!k.setup) k.setup = '-'; if (!k.peak) k.peak = '-'; }

X.fitMeasure(ex, 'trunkFlexion', 3);
console.log(`Korean Dip: wrote ${L.write(ex)}\n  shTop ${shTop} shBot ${shBot} cost ${cost.toFixed(3)} bar ${r1(pr.bar)} low ${r1(pr.low)} slide ${rep.slide} lean ${r1(trunkLean(Wb))} sh ${JSON.stringify(poses.bottom.ch.shoulder_r)} el ${poses.bottom.ch.elbow_r.flex}`);
X.finishChecks(ex, 'korean-dip', { slide: rep.slide, floor: rep.floor });
if (pr.bar < -1) { console.error('FAIL korean-dip: body into the bar'); process.exitCode = 1; }
if (pr.low < 0.5) { console.error('FAIL korean-dip: feet on the floor'); process.exitCode = 1; }
