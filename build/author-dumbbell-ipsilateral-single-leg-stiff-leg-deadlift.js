// Dumbbell Ipsilateral Single Leg Stiff Leg Deadlift.
// Stand on the right leg with the knee nearly straight (stiff leg, about 5-10 degrees), a dumbbell in
// the RIGHT hand (ipsilateral: same side as the standing leg), the left foot just off the floor. Hinge at the right hip with
// a flat back while the left leg reaches back in line with the trunk, pelvis square, until the trunk is close to level;
// the dumbbell hangs straight down in front of the standing shin. Drive the hip forward to stand tall. The whole body (with
// the dumbbell) is balanced over the right mid-foot at every key. Right foot planted (constant IK target). Built on the
// single-leg RDL author (author-single-leg-dumbbell-romanian-deadlift.js) with a straighter knee and the load in the
// same-side hand. Authored with the right leg standing (the player mirrors).
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const H = require('./families/b4-hinges');
const DBH = require('./families/dumbbell');
const M = require('./families/b7-13');
const meta = M.meta({
  id: 'dumbbell-ipsilateral-single-leg-stiff-leg-deadlift', name: 'Dumbbell Ipsilateral Single Leg Stiff Leg Deadlift', url: '',
  aliases: ['Same-side single-leg stiff-leg deadlift', 'Ipsilateral single-leg dumbbell deadlift'],
  bodyPart: 'Hips (hamstrings, glutes)', secondary: ['Lower back (erector spinae)', 'Core'], equipment: ['Dumbbell'],
  difficulty: 'Advanced', mechanics: 'Compound (hip hinge, single leg)', plane: 'Sagittal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['hamstrings_r', 'glute_max_r'], synergist: ['spinal_extensors*', 'adductors_r', 'glute_med_r'], stabilizer: ['obliques*', 'core', 'calves_r', 'glute_max_l', 'forearm_flexors_r', 'lats_r'], lengthened: ['hamstrings_r'] },
  notes: {
    hamstrings_r: 'Main mover with the knee nearly straight: lengthen as the trunk lowers and pull the hip back to standing. Stiff-leg hinges load the hamstrings at long length (McAllister 2014).',
    glute_max_r: 'Extends the standing hip. Holding the load on the same side gave lower gluteus maximus activity than the opposite hand in a single-leg deadlift (Mo 2023).',
    spinal_extensors_r: 'Hold the back flat.', spinal_extensors_l: 'Hold the back flat.', adductors_r: 'Help extend the hip from the bottom.',
    glute_med_r: 'Keeps the pelvis level on one leg; the same-side load sits over the standing leg, so the pelvis drops less to the free side (clinical opinion).',
    obliques_r: 'Keep the pelvis and trunk square.', obliques_l: 'Keep the pelvis and trunk square.', core: 'Holds the trunk rigid.', calves_r: 'Balance on one foot.',
    glute_max_l: 'Holds the free leg in line behind.', forearm_flexors_r: 'Grip the dumbbell.', lats_r: 'Keep the dumbbell close to the leg.',
  },
  breathing: ['Breathe in and brace before you hinge, breathe out as you stand.', 'About 2 s down, short pause, 1.5 s up'],
  rx: ['2-3 per leg', '6-10', '2-0.4-1.5 (down-pause-up, seconds)', '1-2 times a week', 'Add reps, then weight; contralateral load for more glute work'],
  phases: [['setup', 'Balance on the right leg', 0, 0.8, 'inhale', 0.3, 'Stand on the right leg, knee nearly straight, dumbbell in the right hand; left foot just off the floor.'],
    ['lower', 'Hinge, leg reaches back', 0.8, 3.0, 'hold', 0.85, 'Hinge at the right hip with a flat back while the left leg reaches back in line with the trunk; the dumbbell hangs in front of the right shin.'],
    ['bottom', 'Trunk about level', 3.0, 3.4, 'hold', 0.95, 'Trunk about level, hips square, a stretch behind the right thigh.'],
    ['rise', 'Hip forward, stand', 3.4, 5.0, 'exhale', 1, 'Breathe out, drive the hip forward and stand tall, the left leg swinging back under you.'],
    ['reset', 'Tall on one leg', 5.0, 6.5, 'natural', 0.3, 'Stand tall on one leg and repeat; switch legs after the set.']],
  mistakes: [['Bending the standing knee into a squat', 'Keep the knee nearly straight; push the hips back.'],
    ['Opening the hip of the free leg (pelvis rotating up)', 'Point the free toes at the floor; hips square.'],
    ['Rounding the back to reach lower', 'Stop where the back stays flat.']],
  kin: [['Hip flexion', 'Hinge until the trunk is about level, free leg in line with it (clinical opinion)'],
    ['Knee flexion', 'Standing knee nearly straight, about 5-10 degrees (stiff leg; clinical opinion)'],
    ['Free leg', 'Extends back in line with the trunk, toes pointing down, pelvis square (clinical opinion)'],
    ['Load position', 'Same-side (ipsilateral) load; the opposite-hand load gave higher gluteus maximus and erector spinae activity', ['mo2023']],
    ['Tempo', 'Controlled, about 2 s down and 1.5 s up (clinical opinion)']],
  sources: ['mo2023', 'mcallister2014'],
  safety: { cautions: ['Balance first: hold a rack upright with the free hand until the pattern is steady.', 'Hamstring strain risk at long length: no bouncing at the bottom.'],
    modify: ['Kickstand version: free toes lightly on the floor behind.'], regressions: ['Two-leg dumbbell stiff-leg deadlift.', 'Single-leg RDL with hand support.'],
    progressions: ['Contralateral load (opposite hand).', 'Slower lowering (3 s).'] },
  camera: 'side', planted: ['leg_r'], still: ['ankle_r', 'toe_r'],
  guides: [{ id: 'hipPath', kind: 'path', joint: 'neck_c7', from: 0.8, to: 3.0, label: 'Hinge, leg reaches back' }],
});

const F = makeFamily({ toe: 6, half: 9 });
const SIZE = [30, 12, 12], DSZ = { length: SIZE[0], diameter: SIZE[1] }, KG = 10;
const PITCH = +(process.env.P ?? -84), KNEE_TOP = 5, KNEE = +(process.env.K ?? 8);
const MID = [5, 9];   // right mid-foot (x, z)
// free (left) leg channels: hovering beside the standing ankle at the top, in line with the trunk at the bottom
const FREE = { top: { hip: +(process.env.TH ?? 12), knee: +(process.env.TK ?? 65), dorsi: -25 }, bottom: { hip: +(process.env.FH ?? 8), knee: 6, dorsi: -8 } };
function build(f, rx, rz) {
  const g = f * f * (3 - 2 * f) * 0.35 + f * 0.65;
  const kn = KNEE_TOP + (KNEE - KNEE_TOP) * Math.min(1, f / 0.4);
  let spec = { root: [rx, 85, rz], pitch: r1(PITCH * g), spine: { l5: r1(-3 * g), t12: 0, t6: r1(1 * g) }, feet: { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: -10, z: -9, lift: 12, w: 0 } } };
  spec = F.rootY(spec, kn);
  let p = F.pose(spec);
  const lean = -spec.pitch + spec.spine.l5 + spec.spine.t6, nk = -Math.min(lean, 80) * 0.16;
  p.ch.neck_c7 = { rot: 0, flex: r1(nk * 0.45) }; p.ch.head_c1 = { rot: 0, flex: r1(nk * 0.55) };
  const u = Math.pow(f, 0.9), lerp = (a, b) => r1(a + (b - a) * u);
  p.ch.hip_l = { flex: lerp(FREE.top.hip, FREE.bottom.hip), abd: 0, rot: 0 }; p.ch.knee_l = { flex: lerp(FREE.top.knee, FREE.bottom.knee) }; p.ch.ankle_l = { dorsi: lerp(FREE.top.dorsi, FREE.bottom.dorsi) };
  p.ch.sc_r = { protract: r1(2 - 2 * g), elevate: -2 }; p.ch.sc_l = clone(p.ch.sc_r);
  const q = B.hangToLegs(p, F, { mode: 'front', size: DSZ, clear: 3.8 }); delete q.__handle; B.mirrorArm(q); p = B.wrapPose(q);
  const W = F.fk(p);
  return { pose: p, W, dbs: [{ c: DBH.dumbbellAt(W, 'r', 'handle', DSZ).c, kg: KG }] };
}
// balance: root x and z so the centre of mass (body + dumbbell) sits over the right mid-foot
function at(f) {
  let rx = 0, rz = 6, r;
  for (let i = 0; i < 8; i++) { r = build(f, rx, rz); const c = B.comX(r.W, r.dbs); const ex = c[0] - MID[0], ez = c[2] - MID[1]; if (Math.hypot(ex, ez) < 0.08) break; rx -= ex * 1.1; rz -= ez * 1.1; }
  r.com = B.comX(r.W, r.dbs);
  return r;
}
const T = H.phaseT(meta), [T0, T1] = T.lower, [T2, T3] = T.rise, D = meta.timeline.duration;
const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], N = FS.length - 1;
const poses = {}, coms = [];
FS.forEach((f, i) => { const r = at(f); poses[`h${i}`] = r.pose; coms.push(r.com.map(r1)); });
poses.settle = at(0.985).pose;
const keyframes = [{ t: 0, pose: 'h0' }, ...H.easedKeys('h', FS, T0, T1), { t: T1 + 0.15, pose: 'settle' }, { t: T2, pose: `h${N}` }, ...H.easedKeys('h', FS, T2, T3, true), { t: D, pose: 'h0' }];
const props = [B.heldProp('r', 'handle', SIZE)];
const ex = H.makeEx(meta, { poses, keyframes, props, contacts: F.contacts });
const rep = B.sweep(ex, { held: [{ side: 'r', grip: 'handle', size: DSZ }], fixed: ['ankle_r', 'toe_r'] });
const Wt = F.fk(poses.h0), Wb = F.fk(poses[`h${N}`]), dbB = DBH.dumbbellAt(Wb, 'r', 'handle', DSZ);
const legLine = r1(V.angle(V.sub(Wb.ankle_l.p, Wb.hip_l.p), V.sub(Wb.neck_c7.p, Wb.pelvis.p)));   // 180 = free leg in line with the trunk
const footUp = r1(Math.min(...[Wt, F.fk(poses.h1)].map((W) => Math.min(W.toe_l.p[1], W.ankle_l.p[1]))));
H.setKin(ex, 'Hip flexion', 'setup', `≈${Math.round(poses.h0.ch.hip_r.flex)}° (standing hip)`); H.setKin(ex, 'Hip flexion', 'peak', `≈${Math.round(poses[`h${N}`].ch.hip_r.flex)}° (joint channel), trunk ≈${Math.round(90 - B.trunkLean(Wb))}° above horizontal`);
H.setKin(ex, 'Knee flexion', 'setup', `≈${Math.round(B.kneeOf(Wt, 'r'))}° (standing knee)`); H.setKin(ex, 'Knee flexion', 'peak', `≈${Math.round(B.kneeOf(Wb, 'r'))}°`);
H.setKin(ex, 'Free leg', 'setup', `Hovering beside the standing ankle (toe ${footUp} cm up)`); H.setKin(ex, 'Free leg', 'peak', `Hip-to-ankle line ${legLine}° to the trunk line (180 = straight line), pelvis level`);
H.setKin(ex, 'Load position', 'setup', 'Dumbbell in the right hand (same side as the standing leg)'); H.setKin(ex, 'Load position', 'peak', `Hangs by the standing shin, handle ${r1(dbB.c[1])} cm up; centre of mass kept over the right mid-foot (max offset ${r1(Math.max(...coms.map((c) => Math.hypot(c[0] - MID[0], c[2] - MID[1]))))} cm)`);
H.setKin(ex, 'Tempo', 'setup', `Balance ${T0} s`); H.setKin(ex, 'Tempo', 'peak', `${r1(T1 - T0)} s down, ${r1(T2 - T1)} s pause, ${r1(T3 - T2)} s up, ${r1(D - T3)} s reset`);
M.setMeasure(ex, 'hipFlexion', 4);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  hip ${poses.h0.ch.hip_r.flex}->${poses[`h${N}`].ch.hip_r.flex}, knee ${Math.round(B.kneeOf(Wb, 'r'))}, trunk ${r1(90 - B.trunkLean(Wb))} above horiz, free leg line ${legLine}, foot up ${footUp}, handle y ${r1(dbB.c[1])}, coms ${JSON.stringify(coms)}\n  ${JSON.stringify(rep)}`);
if (rep.slide > 0.05 || rep.drift > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
if (rep.dbFloor < 0 || rep.dbBody < -0.5) { console.error('FAIL: dumbbell through the floor or the body'); process.exitCode = 1; }
