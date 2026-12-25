// Dumbbell Deadlift Bent-over Row:
// feet hip width, a dumbbell in each hand at the sides (palms in). One dumbbell deadlift (hips back
// and down, knees bent about 95 degrees, flat back, dumbbells beside the shins near the floor) and stand up; then hinge
// over with soft knees until the trunk is about 30 degrees above the floor, row both dumbbells to the lower ribs, lower
// them, and stand. Both feet planted. Bilateral. Hinge frames from b3-back hinge with hangToLegs 'side' (as the RDL to
// squat author); row as the bent-over row (rowArm), via b8-19 hingeRow.
const L = require('./lib');
const { r1 } = L;
const X = require('./families/b8-19');
const m = X.meta(Object.assign(X.ROW_SPEC({
  bodyPart: 'Back (lats, mid back), hips and thighs', secondary: ['Hips (glutes, hamstrings)', 'Thighs (quadriceps)', 'Upper arms (biceps)', 'Lower back', 'Forearms (grip)'], mechanics: 'Compound (deadlift plus pull)',
  muscles: { target: ['glute_max*', 'quads*', 'hamstrings*', 'lats*', 'rhomboids_midtrap*'], synergist: ['spinal_extensors*', 'biceps*', 'post_deltoid*', 'adductors*'], stabilizer: ['core', 'forearm_flexors*', 'upper_traps*', 'forearm_extensors*', 'calves*'] },
  notes: { glute_max: 'Extends the hip to stand from the deadlift (Lee 2018).', quads: 'Extend the knees out of the bottom of the deadlift (Lee 2018).', hamstrings: 'Extend the hip in the deadlift and hold the hinge in the row (Lee 2018).', adductors: 'Assist hip extension (clinical opinion).', upper_traps: 'Carry the dumbbells at the sides.', calves: 'Steady the ankles.' },
  breathing: ['Breathe in and brace before the deadlift, out as you stand; brace in the hinge, out as you row.', 'About 1.6 s down and 1.4 s up, then 1 s row and 1.5 s lower'],
  rx: ['3', '6-10', '2-0-1-0 (each part)', '2 times a week', 'Heavier dumbbells, or a pause at the top of the row.'],
  phases: [['setup', 'Stand tall, dumbbells at the sides', 0, 0.6, 'natural', 0.15, 'Feet hip width, a dumbbell in each hand at your sides, palms in.'],
    ['down', 'Deadlift down', 0.6, 2.2, 'inhale', 0.6, 'Push the hips back and bend the knees, back flat, until the dumbbells are beside the lower shins.'],
    ['up', 'Stand up', 2.2, 3.6, 'exhale', 0.9, 'Drive the floor away and stand tall, dumbbells close to the legs.'],
    ['hinge', 'Hinge over', 3.6, 4.8, 'inhale', 0.5, 'Soften the knees and hinge forward until the trunk is about 30 degrees above the floor.'],
    ['pull', 'Row', 4.8, 5.8, 'exhale', 0.9, 'Row both dumbbells to the lower ribs, elbows close.'],
    ['top', 'Squeeze', 5.8, 6.1, 'hold', 0.95, 'Squeeze the shoulder blades together.'],
    ['lower', 'Lower the dumbbells', 6.1, 7.4, 'inhale', 0.6, 'Lower the dumbbells slowly to straight arms.'],
    ['stand', 'Stand up', 7.4, 8.6, 'exhale', 0.7, 'Drive the hips forward and stand tall.'],
    ['reset', 'Reset', 8.6, 9.2, 'natural', 0.15, 'Reset the brace and repeat.']],
  mistakes: [['Rounding the back in the deadlift or the hinge', 'Keep the chest long and the back flat; shorten the range if needed.'], ['Squatting the hinge for the row', 'For the row the knees stay softly bent and the hips go back.'], ['Standing up while rowing', 'Hold the hinge still during the row.'], ['Dumbbells drifting away from the legs', 'Keep them close in the deadlift.']],
  kin: [['Knee flexion', 'About 80-100 degrees at the bottom of a dumbbell deadlift; soft knees, about 15-25 degrees, in the row hinge (clinical opinion; Lee 2018 compared conventional and Romanian deadlifts)', ['lee2018']], ['Hip flexion', 'Deep hinge in the deadlift (Lee 2018)', ['lee2018']], ['Trunk angle above horizontal', 'About 30-45 degrees above the floor during the row (clinical opinion; Fenwick 2009)', ['fenwick2009']], ['Elbow flexion', 'From nearly straight to about 90 degrees (clinical opinion)', []], ['Tempo', 'Controlled; each part about 1-2 s (clinical opinion)', []]],
  sources: ['lee2018'],
  safety: { cautions: ['Low back pain: lighten the load or do the parts separately.'], modify: ['Elevate the dumbbells on low blocks to shorten the deadlift.'], regressions: ['Bodyweight hip hinge and squat, then a chest-supported row.'], progressions: ['Two rows per deadlift.', 'Heavier dumbbells.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' }, threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } },
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.6, to: 2.2, label: 'Hips back and down in the deadlift' }],
  still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'kneeFlexion',
}), { id: 'dumbbell-deadlift-bent-over-row', name: 'Dumbbell Deadlift Bent-over Row', url: '',
  aliases: ['Dumbbell deadlift to bent-over row', 'Dumbbell deadlift and row complex', 'Deadlift row combo'] }));
const PB = +(process.env.P ?? -60), KB = 20, PD = +(process.env.PD ?? -58), KD = +(process.env.KD ?? 95);
const hk = (f) => { const g = f * f * (3 - 2 * f) * 0.35 + f * 0.65; return [r1(PB * g), r1(6 + (KB - 6) * Math.min(1, f / 0.35)), { l5: r1(-3 * g), t12: 0, t6: r1(1 * g) }]; };
const dk = (f) => { const g = 1 - (1 - f) ** 1.4; return [r1(PD * g), r1(6 + (KD - 6) * f), { l5: r1(-4 * g), t12: r1(-1 * g), t6: r1(1 * g) }]; };
const ROW = { top: { du: -22, dz: 8, wx: 8, wz: 2, tilt: 15 }, sc: [{ protract: 6, elevate: -2 }, { protract: -14, elevate: -2 }], hang: [+(process.env.HX ?? 4), +(process.env.HZ ?? 10)] };
const { F, B, poses, state } = X.hingeRow({ hingeKeys: [['stand', ...hk(0)], ['h1', ...hk(0.25)], ['h2', ...hk(0.5)], ['h3', ...hk(0.75)], ['h4', ...hk(1)], ['d1', ...dk(0.25)], ['d2', ...dk(0.5)], ['d3', ...dk(0.75)], ['d4', ...dk(1)]], rowOn: 'h4', ROW });
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.6, pose: 'stand' }, { t: 1.0, pose: 'd1' }, { t: 1.4, pose: 'd2' }, { t: 1.8, pose: 'd3' }, { t: 2.2, pose: 'd4' }, { t: 2.55, pose: 'd3' }, { t: 2.9, pose: 'd2' }, { t: 3.25, pose: 'd1' }, { t: 3.6, pose: 'stand' },
  { t: 3.9, pose: 'h1' }, { t: 4.2, pose: 'h2' }, { t: 4.5, pose: 'h3' }, { t: 4.8, pose: 'h4' }, { t: 5.0, pose: 'r0' },
  ...[1, 2, 3, 4, 5].map((i) => ({ t: X.easeT(5.0, 5.8, i / 5), pose: `r${i}` })), { t: 6.1, pose: 'r5' },
  ...[4, 3, 2, 1].map((i) => ({ t: X.easeT(6.1, 7.2, 1 - i / 5), pose: `r${i}` })), { t: 7.2, pose: 'r0' }, { t: 7.4, pose: 'h4' },
  { t: 7.7, pose: 'h3' }, { t: 8.0, pose: 'h2' }, { t: 8.3, pose: 'h1' }, { t: 8.6, pose: 'stand' }, { t: 9.2, pose: 'stand' }]
  .filter((k, i, a) => i === 0 || k.t > a[i - 1].t + 1e-3);
const ex = X.H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [B.heldProp('r'), B.heldProp('l')] });
const Wt = F.fk(poses.stand), Wh = F.fk(poses.h4), Wr = F.fk(poses.r5), Wd = F.fk(poses.d4);
const DBH = require('./families/dumbbell');
X.rowFinish(m, ex, F, B, { fixed: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], kinRows: {
  'Knee flexion': [`≈${Math.round(B.kneeOf(Wt, 'r'))}°`, `≈${Math.round(B.kneeOf(Wd, 'r'))}° at the bottom of the deadlift (handles ${r1(DBH.dumbbellAt(Wd, 'r', 'handle').c[1])} cm off the floor), ≈${Math.round(B.kneeOf(Wh, 'r'))}° in the row hinge`],
  'Hip flexion': [`≈${Math.round(poses.stand.ch.hip_r.flex)}°`, `≈${Math.round(poses.d4.ch.hip_r.flex)}° in the deadlift, ≈${Math.round(poses.h4.ch.hip_r.flex)}° in the row hinge (joint channel)`],
  'Trunk angle': ['Upright', `≈${Math.round(90 - B.trunkLean(Wd))}° above horizontal at the bottom of the deadlift, ≈${Math.round(90 - B.trunkLean(Wh))}° during the row`],
  'Elbow flexion': [`≈${Math.round(B.elbowOf(Wh, 'r'))}° (arms long)`, `≈${Math.round(B.elbowOf(Wr, 'r'))}° at the top of the row`],
  Tempo: ['Stand 0.6 s', 'Deadlift 1.6 s down, 1.4 s up; hinge 1.2 s, row 1 s, squeeze 0.3 s, lower 1.3 s, stand 1.2 s'] }, extraFails: state.cost > 4 ? [`arm cost ${state.cost}`] : [] });
