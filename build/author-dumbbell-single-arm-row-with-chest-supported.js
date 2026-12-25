// Dumbbell Single Arm Row with Chest Supported.
// Adjustable bench at 40 degrees; straddle the seat, chest on the pad with the chin just over the top,
// balls of the feet planted behind. The right arm hangs straight outside the pad holding one dumbbell (neutral grip) and
// rows it to the lower ribs, elbow up and back close to the body, shoulder blade squeezing; pause; lower slowly. The free
// left arm hangs still beside the pad. The chest stays on the pad. Authored right. Copied from the chest-supported
// dumbbell row author with one dumbbell.
const B8 = require('./families/b8-44');
const meta = B8.meta({
  id: 'dumbbell-single-arm-row-with-chest-supported', name: 'Dumbbell Single Arm Row with Chest Supported', url: '',
  aliases: ['Single-arm chest-supported dumbbell row', 'One-arm incline bench row', 'One-arm prone incline dumbbell row'],
  bodyPart: 'Back (lats, middle trapezius, rhomboids)', secondary: ['Rear deltoid', 'Biceps'], equipment: ['Dumbbell', 'Adjustable bench (40 degrees)'], difficulty: 'Beginner',
  mechanics: 'Compound (shoulder extension and scapular retraction)', plane: 'Sagittal',
  muscles: { target: ['lats_r', 'rhomboids_midtrap_r'], synergist: ['post_deltoid_r', 'biceps_r', 'upper_traps_r', 'infraspinatus_r'], stabilizer: ['forearm_flexors_r', 'core', 'spinal_extensors_r', 'spinal_extensors_l'] },
  notes: { lats_r: 'Prime mover: pulls the upper arm back and down toward the hip.', rhomboids_midtrap_r: 'Squeeze the shoulder blade back toward the spine at the top.', post_deltoid_r: 'Draws the upper arm back.', biceps_r: 'Bends the elbow as the dumbbell rises.', upper_traps_r: 'Steadies the shoulder blade.', infraspinatus_r: 'Rotator cuff: centres the shoulder.', forearm_flexors_r: 'Grip the dumbbell.', core: 'Keeps the body still on the pad.', spinal_extensors_r: 'Keep the back long on the pad (the pad takes most of the load off the low back).' },
  breathing: ['Breathe out as you row, breathe in as the dumbbell lowers.', 'About 1.1 s up, short squeeze, about 2 s down'],
  rx: ['3 each arm', '8-12', '2-0.4-1.1-1.2 (down-squeeze-up-reset, seconds)', '1-3 times a week', 'Add reps, then weight'],
  phases: [['setup', 'Chest on the pad, arm hanging', 0, 0.8, 'natural', 0.2, 'Set the bench to about 40 degrees. Straddle the seat and lie chest-down on the pad, chin just over the top, balls of the feet on the floor. Let the right arm hang straight down holding the dumbbell, palm facing in; the other arm hangs relaxed.'],
    ['pull', 'Row', 0.8, 1.9, 'exhale', 1, 'Breathe out and row the dumbbell to the lower ribs, elbow up and back close to the body.'],
    ['squeeze', 'Squeeze', 1.9, 2.3, 'hold', 0.9, 'Squeeze the shoulder blade toward the spine; chest stays on the pad.'],
    ['lower', 'Lower slowly', 2.3, 4.3, 'inhale', 0.5, 'Breathe in and lower slowly until the arm hangs straight and the shoulder blade spreads.'],
    ['reset', 'Arm hanging', 4.3, 5.5, 'natural', 0.2, 'Reset; finish the set, then switch arms.']],
  mistakes: [['Lifting the chest off the pad or twisting toward the dumbbell', 'Keep both shoulders square and the chest on the pad.'], ['Shrugging the dumbbell up', 'Lead with the elbow; pull the shoulder blade back and down.'], ['Cutting the lowering short', 'Let the arm hang straight and the shoulder blade spread each rep.']],
  kin: [['Bench angle', 'About 30-45 degrees, chest supported (clinical opinion; a supported row reduces low-back load compared with a bent-over row, Fenwick 2009)', ['fenwick2009']], ['Elbow flexion', 'From nearly straight to about 90-100 degrees at the top (clinical opinion)'], ['Chest on the pad', 'Chest stays on the pad (clinical opinion)'], ['Tempo', 'About 1.1 s up, 2 s down (clinical opinion)']],
  sources: ['fenwick2009', 'lehman2004'],
  safety: { cautions: ['The dumbbell load is user-chosen: pick a weight you can control for every rep with good form.'], modify: ['Shoulder pain: lighter dumbbell, shorter range at the top.'], regressions: ['Lighter dumbbell.', 'Band row.'], progressions: ['Pause 2 s at the top.', 'Heavier dumbbell.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: ['pelvis', 'ankle_r', 'ankle_l'],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 1.9, label: 'Dumbbell to the lower ribs' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [80, 105], label: 'Elbow about 90 at the top' }],
});
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const B = require('./families/b3-back');
const P = require('./families/prone');
const DBH = require('./families/dumbbell');
const { makeFamily, BALL_PITCH } = require('./families/lunge');

const SIZE = [32, 12, 12], DSZ = { length: SIZE[0], diameter: SIZE[1] };
const ANG = 40, PAD = 80, BW = 28, SEAT = 40, BENCH_H = 45;
const S_ALONG = +(process.env.SA ?? 23);                                   // pelvis this far up the pad (cm): the chin clears the top
const CHEST_OFF = +(process.env.CO ?? 0);              // extra gap (cm) between the rig chest shapes and the pad
const FOOT = [+(process.env.FX ?? -50), null, +(process.env.FZ ?? 26)];                          // balls of the feet behind and beside the seat
const bench = DBH.bench({ x: -SEAT / 2, z: 0, seat: SEAT, height: BENCH_H, width: BW, angle: ANG, back: PAD, side: 1 });
const boxes = B.benchBoxes(bench);
const dir = bench.padDir, nrm = [-dir[1], dir[0], 0];
const FAM = makeFamily({ toe: 15, half: 10 });
const fq = (pitch, yaw) => P.qArr(Q.mul(L.footRot(yaw), Q.axis([0, 0, 1], -pitch)));
const HEEL = +(process.env.HEEL ?? BALL_PITCH);                // heel-up angle of the feet (on the balls of the feet)
const contacts = [Object.assign(L.legContact('r'), { label: 'Right foot (ball)', pole: [1, 0, 0.7], handRot: fq(HEEL, -15) }),
  Object.assign(L.legContact('l'), { label: 'Left foot (ball)', pole: [1, 0, -0.7], handRot: fq(HEEL, 15) })];
// ankle height that puts the ball of the foot (rig foot shape) on the floor at this heel angle
const footSh = L.rig.shapes.find((s) => s.id === 'foot_r');
const ANK = (() => { let a = 2, b = 30; for (let i = 0; i < 40; i++) { const y = (a + b) / 2, st = L.POSES.standing().pose; st.ik = { leg_r: { target: [0, y, 10], weight: 1 } }; const g = R.shapeWorld(L.fk(st, [contacts[0]]), footSh); const lo = g.c[1] - Math.hypot(g.axes[0][1], g.axes[1][1], g.axes[2][1]); if (lo > 0.15) b = y; else a = y; } return r1((a + b) / 2 + 0.05); })();
const FT = { r: [FOOT[0], ANK, FOOT[2]], l: [FOOT[0], ANK, -FOOT[2]] };
const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
const PITCH = -(90 - ANG) - 8;   // the rig trunk line (pelvis to C7) sits about 8 degrees behind the pelvis axis
function base(pos) {
  return { root: { pos, rot: { pitch: PITCH } }, ch: { spine_l5: z0(), spine_t12: z0(), spine_t6: z0(), neck_c7: { rot: 0, flex: +(process.env.NK ?? -14) }, head_c1: { rot: 0, flex: +(process.env.HD ?? -16) },
    sc_r: { protract: 6, elevate: 0 }, sc_l: { protract: 6, elevate: 0 }, hip_r: { flex: 45, abd: 30, rot: -30 }, hip_l: { flex: 45, abd: 30, rot: -30 }, knee_r: { flex: 55 }, knee_l: { flex: 55 }, ankle_r: { dorsi: -8 }, ankle_l: { dorsi: -8 },
    shoulder_r: { plane: 90, elev: 60, axial: 0 }, shoulder_l: { plane: 90, elev: 60, axial: 0 }, elbow_r: { flex: 8 }, elbow_l: { flex: 8 }, wrist_r: { pron: 90, flex: 0, dev: 0 }, wrist_l: { pron: 90, flex: 0, dev: 0 } },
    ik: { leg_r: { target: FT.r, weight: 1 }, leg_l: { target: FT.l, weight: 1 } } };
}
const TRUNK = L.rig.shapes.filter((s) => /^(chest|pecs_r|pecs_l|ribcage|abdomen)$/.test(s.id));
const frontGap = (W) => { let m = 1e9; for (const s of TRUNK) { const g = R.shapeWorld(W, s); const ext = Math.sqrt(g.axes.reduce((a, ax) => a + V.dot(ax, nrm) ** 2, 0)); m = Math.min(m, V.dot(V.sub(g.c, bench.hinge), nrm) - ext); } return m; };
let pos = V.add(V.add(bench.hinge, V.scale(dir, S_ALONG)), V.scale(nrm, 20));
for (let it = 0; it < 40; it++) { const g = frontGap(L.fk(base(pos))) - CHEST_OFF; pos = V.sub(pos, V.scale(nrm, g)); if (Math.abs(g) < 0.005) break; }
let body = base(pos.map((v) => +v.toFixed(2)));
body = P.fitLeg(body, 'r', contacts, 'leg_r'); body = P.fitLeg(body, 'l', contacts, 'leg_l'); B.wrapPose(body);
// rowing arms: hang straight outside the pad, row to the lower ribs
const ROW = { top: { du: +(process.env.TDU ?? -12), dz: +(process.env.TDZ ?? 10), wz: 2, flex: +(process.env.TFL ?? 100), tilt: 10 }, sc: [{ protract: 8, elevate: 0 }, { protract: -16, elevate: -1 }], hang: [3, 6] };
const state = {};
let HANG = null;
function at(f) { const q = B.rowArm(body, f, ROW, state); if (!HANG) { HANG = clone(q); B.mirrorArm(HANG); } for (const j of ['shoulder_l', 'elbow_l', 'wrist_l', 'sc_l']) q.ch[j] = clone(HANG.ch[j]); return B.wrapPose(q); }
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const poses = {};
FS.forEach((f, i) => { poses[`r${i}`] = at(f); });
const T0 = 0.8, T1 = 1.9, T2 = 2.3, T3 = 4.3, D = 5.5, N = FS.length - 1;
const ease = (u) => u * u * (3 - 2 * u);
const inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
const keyframes = [{ t: 0, pose: 'r0' }];
FS.forEach((f, i) => keyframes.push({ t: +(T0 + (T1 - T0) * inv(f)).toFixed(3), pose: `r${i}` }));
keyframes.push({ t: T2, pose: `r${N}` });
for (let i = N - 1; i >= 0; i--) keyframes.push({ t: +(T2 + (T3 - T2) * inv(1 - FS[i])).toFixed(3), pose: `r${i}` });
keyframes.push({ t: D, pose: 'r0' });
const props = [bench.prop, B.heldProp('r', 'handle', SIZE)];
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props, contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };

const held = ['r'].map((side) => ({ side, grip: 'handle', size: DSZ }));
const rep = B.sweep(ex, { held, fixed: ['pelvis', 'ankle_r', 'ankle_l'], boxes, bodySkip: ['chest', 'pecs_r', 'pecs_l', 'ribcage', 'abdomen'] });
const W0 = L.fk(poses.r0, contacts), W1 = L.fk(poses[`r${N}`], contacts);
const along = (j) => r1(V.dot(V.sub(W0[j].p, bench.hinge), dir));
const kin = ex.exercise.kinematics, set = (p, f, v) => { const k = kin.find((x) => x.measure.startsWith(p)); if (k) k[f] = v; };
set('Bench angle', 'setup', `${ANG}° back pad (${PAD} cm), seat ${BENCH_H} cm high`); set('Bench angle', 'peak', `Trunk ≈${Math.round(90 - B.trunkLean(W0))}° above horizontal, along the pad`);
set('Elbow flexion', 'setup', `≈${Math.round(B.elbowOf(W0, 'r'))}°`); set('Elbow flexion', 'peak', `≈${Math.round(B.elbowOf(W1, 'r'))}°, shoulder blades retracted (clavicle ${ROW.sc[0].protract}° to ${ROW.sc[1].protract}°)`);
set('Chest on the pad', 'setup', `Chest on the pad; head ${r1(along('head_c1') - PAD)} cm past the top`); set('Chest on the pad', 'peak', 'Unchanged (the trunk does not move)');
set('Tempo', 'setup', 'Hang 0.8 s'); set('Tempo', 'peak', '1.1 s up, 0.4 s squeeze, 2.0 s down, 1.2 s reset');
B8.M.setMeasure(ex, 'trunkFlexion', 3);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  pelvis ${body.root.pos}, along pad: pelvis ${along('pelvis')} neck ${along('neck_c7')} head ${along('head_c1')}; legs ${JSON.stringify(body.ch.hip_r)} knee ${body.ch.knee_r.flex}; elbow ${Math.round(B.elbowOf(W0, 'r'))}->${Math.round(B.elbowOf(W1, 'r'))}, cost ${state.cost.toFixed(2)}\n  ${JSON.stringify(rep)}`);
if (rep.slide > 0.05 || rep.drift > 0.05) { console.error('FAIL: planted contacts slide'); process.exitCode = 1; }
if (rep.dbFloor < 0 || rep.dbBody < -0.5 || rep.dbBox < 0) { console.error('FAIL: dumbbell through the floor, the bench or the body'); process.exitCode = 1; }
