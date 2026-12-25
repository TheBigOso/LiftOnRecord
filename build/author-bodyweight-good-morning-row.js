// Bodyweight Good Morning Row:
// feet hip width, knees soft. Push the hips back and tip the trunk forward with a flat back (good morning) until it is close
// to level, arms hanging straight toward the floor; row both elbows back past the ribs, squeezing the shoulder blades
// together, lower the arms, then drive the hips forward to stand tall. Unloaded; both feet planted. Bilateral. Hinge from
// b3-back.hinge (lunge-family stance, balance over the mid-foot); arms solved per key with L.armToTarget.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const BK = require('./families/b3-back');
const HG = require('./families/b4-hinges');
const H = require('./families/hips');
const B = require('./families/b7-30');
const ID = 'bodyweight-good-morning-row';

const meta = B.meta({
  id: ID, name: 'Bodyweight Good Morning Row', aliases: ['Good morning to row', 'Hip hinge row (no weight)', 'Bent-over bodyweight row'],
  bodyPart: 'Hips (glutes, hamstrings)', secondary: ['Back (upper back, lats)', 'Lower back'], equipment: ['Body weight'],
  difficulty: 'Beginner', mechanics: 'Compound (hip hinge with a scapular row, unloaded)', plane: 'Sagittal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['hamstrings*', 'glute_max*', 'spinal_extensors*'], synergist: ['rhomboids_midtrap*', 'post_deltoid*', 'lats*'], stabilizer: ['core', 'biceps*', 'upper_traps*'], lengthened: ['hamstrings*'] },
  notes: { 'hamstrings*': 'Hamstrings and glutes lower and raise the trunk about the hips (Vigotsky 2015 measured good morning kinematics and muscle activity).', 'spinal_extensors*': 'Back extensors hold the spine flat while the trunk is tipped forward (Vigotsky 2015).', 'rhomboids_midtrap*': 'Mid trapezius and rhomboids squeeze the shoulder blades together in the row (clinical opinion; Ekstrom 2003).' },
  breathing: ['Breathe in as you hinge, breathe out through the row, breathe in as the arms lower and out as you stand.', 'About 1.6 s down, 1 s row and back, 1.4 s up'],
  rx: ['2-3', '10-15', '1.6 s hinge, 0.5 s row, 0.5 s pause, 0.6 s lower, 1.4 s stand', '2-3 times a week', 'Slower hinge, then hold light dumbbells'],
  phases: [
    ['setup', 'Stand tall', 0, 0.6, 'natural', 0.1, 'Feet hip width, knees soft, arms by the sides, chest tall.'],
    ['lower', 'Hinge forward', 0.6, 2.2, 'inhale', 0.7, 'Push the hips back and tip the trunk forward with a flat back until it is close to level; arms hang toward the floor.'],
    ['row', 'Row', 2.2, 3.4, 'exhale', 1, 'Pull both elbows back past the ribs and squeeze the shoulder blades together; lower the arms.'],
    ['rise', 'Stand', 3.4, 4.8, 'exhale', 0.7, 'Drive the hips forward and stand tall.'],
    ['reset', 'Reset', 4.8, 5.4, 'natural', 0.1, 'Reset and repeat.'],
  ],
  mistakes: [['Rounding the back', 'Hinge only as far as the back stays flat.'], ['Bending the knees into a squat', 'Keep the knees softly bent and push the hips back.'], ['Shrugging during the row', 'Draw the shoulder blades back and down.'], ['Looking up', 'Keep the neck long, eyes on the floor ahead.']],
  kin: [['Hip flexion', 'Trunk close to level with knees about 20 degrees (Vigotsky 2015)', ['vigotsky2015']], ['Knee flexion', 'Soft, about 20 degrees (Vigotsky 2015)', ['vigotsky2015']], ['Row', 'Elbows to the ribs with the shoulder blades squeezed (clinical opinion)', []], ['Lumbar motion', 'Neutral spine (clinical opinion)', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['vigotsky2015', 'ekstrom2003'],
  safety: { cautions: ['Low-back pain: reduce the depth of the hinge.', 'Tight hamstrings: bend the knees a little more.'], modify: ['Hands on the hips for the hinge only.'], regressions: ['Good morning without the row.', 'Hinge to a wall (hips touch the wall).'], progressions: ['Light dumbbells in the row.', 'Band row from the hinge.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' }, threeQuarter: { yaw: 40, pitch: 16, label: '3/4' } }, planted: ['leg_r', 'leg_l'], measure: 'hipFlexion',
});

const F = makeFamily({ toe: 6, half: 10 });
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const PITCH = -74, KNEE_TOP = 5, KNEE = 20;
// arm states: 0 = hanging straight down (world), 1 = rowed (wrist beside the lower ribs)
function armsFor(row) {
  return (p) => {
    const W = L.fk(p, F.contacts), S = W.shoulder_r.p, T = W.spine_t12;
    const hang = V.add(S, [3, -L.reach(8), 2.5]);
    const rib = V.add(W.pelvis.p, V.scale(V.sub(W.neck_c7.p, W.pelvis.p), 0.5)); const rowT = [rib[0], rib[1] - 7, 23];
    const tgt = V.add(V.scale(hang, 1 - row), V.scale(rowT, row));
    let best = null;
    for (const g of [[20, 30, 0], [-40, 50, 0], [-55, 70, 40], [0, 60, -40], [30, 50, 60]]) {
      const q0 = clone(p); B.arm(q0, 'r', g, 10 + 110 * row, [80, 0, 0]);
      const r = L.solvePose(q0, ['ch.shoulder_r.plane', 'ch.shoulder_r.elev', 'ch.shoulder_r.axial', 'ch.elbow_r.flex'], [L.obj.at('wrist_r', tgt, 3),
        (Wx, qq) => [Math.max(0, -56 - qq.ch.shoulder_r.plane) * 5, Math.max(0, qq.ch.shoulder_r.plane - 138) * 5, Math.max(0, 2 - qq.ch.shoulder_r.elev) * 5, Math.max(0, qq.ch.elbow_r.flex - 148) * 5, Math.max(0, 2 - qq.ch.elbow_r.flex) * 5, (qq.ch.shoulder_r.axial) * 0.004]], { iters: 300, contacts: F.contacts });
      if (!best || r.cost < best.cost) best = r;
    }
    const q = best.pose; q.ch.shoulder_r.axial = r1(L.wrap(q.ch.shoulder_r.axial)); q.__armCost = best.cost;
    q.ch.sc_r = { protract: r1(4 - 16 * row), elevate: r1(2 * row) };
    for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) q.ch[`${j}_l`] = clone(q.ch[`${j}_r`]);
    return q;
  };
}
function at(f, row = 0) {
  const g = f * f * (3 - 2 * f) * 0.35 + f * 0.65;
  return BK.hinge(F, { pitch: r1(PITCH * g), knee: r1(KNEE_TOP + (KNEE - KNEE_TOP) * Math.min(1, f / 0.5)), feet, spine: { l5: r1(-4 * g), t12: r1(-1 * g), t6: r1(1 * g) }, kg: 0.01, midfoot: 5, arms: armsFor(row) }).pose;
}
const FS = [0, 0.25, 0.5, 0.75, 1];
const poses = {}; FS.forEach((f, i) => { poses[`h${i}`] = at(f); });
poses.row50 = at(1, 0.5); poses.row = at(1, 1);
const T = HG.phaseT(meta);
const keyframes = [{ t: 0, pose: 'h0' }, ...HG.easedKeys('h', FS, T.lower[0], T.lower[1]), { t: 2.45, pose: 'row50' }, { t: 2.7, pose: 'row' }, { t: 3.1, pose: 'row' }, { t: 3.3, pose: 'row50' }, { t: 3.5, pose: 'h4' },
  ...HG.easedKeys('h', FS, 3.5, T.rise[1], true).slice(1), { t: 5.4, pose: 'h0' }];
const ex = HG.makeEx(meta, { poses, keyframes, props: [], contacts: F.contacts });
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'] });
let armHit = 1e9; // wrists/hands kept clear of the thighs
const tl = L.R.buildTimeline(ex);
for (let i = 0; i <= 300; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 300) * tl.duration), ex.contacts); armHit = Math.min(armHit, L.shapeMinY(W).y); }
const Wt = L.fk(poses.h0, F.contacts), Wb = L.fk(poses.h4, F.contacts), Wr = L.fk(poses.row, F.contacts);
const set = H.setKin(ex);
set('Hip flexion', 'setup', B.deg(poses.h0.ch.hip_r.flex)); set('Hip flexion', 'peak', `${B.deg(poses.h4.ch.hip_r.flex)} (trunk ${B.deg(90 - BK.trunkLean(Wb))} above horizontal)`);
set('Knee flexion', 'setup', B.deg(BK.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', B.deg(BK.kneeOf(Wb, 'r')));
set('Row', 'setup', 'Arms hanging toward the floor'); set('Row', 'peak', `Elbow ${B.deg(180 - V.angle(V.sub(Wr.shoulder_r.p, Wr.elbow_r.p), V.sub(Wr.wrist_r.p, Wr.elbow_r.p)))}, wrists beside the lower ribs, shoulder blades retracted`);
set('Lumbar motion', 'setup', 'Neutral'); set('Lumbar motion', 'peak', `Spine channels ${poses.h4.ch.spine_l5.flex}°/${poses.h4.ch.spine_t12.flex}°/${poses.h4.ch.spine_t6.flex}° (L5/T12/T6): neutral`);
set('Tempo', 'setup', '0.6 s'); set('Tempo', 'peak', '1.6 s hinge, 1.2 s row and lower, 1.4 s stand');
B.setMeasure(ex, 'hipFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ slide: rep.slide, floor: rep.floor, hip: [poses.h0.ch.hip_r.flex, poses.h4.ch.hip_r.flex], row: [poses.row.ch.shoulder_r, poses.row.ch.elbow_r], jump: B.jumps(ex), lim: B.limits(poses) })}`);
B.fail(ID, [rep.slide > 0.05 && 'slide', rep.floor < -0.5 && 'floor', B.limits(poses).length && 'limits']);
