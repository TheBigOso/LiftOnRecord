// Dumbbell Romanian Deadlift to Bent Over Row:
// feet hip width, a dumbbell in each hand at the sides (palms in). Romanian deadlift down (soft knees,
// hips back, flat back) until the trunk is about 30 degrees above the floor, row both dumbbells to the lower ribs from
// that hinge, lower them, then drive the hips forward to stand. Both feet planted. Bilateral. Hinge frames as
// author-dumbbell-romanian-deadlift-to-squat.js (b3-back hinge, hangToLegs 'side'); row as the bent-over row (rowArm).
const L = require('./lib');
const { r1 } = L;
const X = require('./families/b8-19');
const m = X.meta(Object.assign(X.ROW_SPEC({
  bodyPart: 'Hips (glutes, hamstrings)', secondary: ['Back (lats, mid back)', 'Upper arms (biceps)', 'Lower back', 'Forearms (grip)'], mechanics: 'Compound (hip hinge plus pull)',
  muscles: { target: ['hamstrings*', 'glute_max*', 'lats*', 'rhomboids_midtrap*'], synergist: ['spinal_extensors*', 'biceps*', 'post_deltoid*', 'adductors*'], stabilizer: ['core', 'forearm_flexors*', 'upper_traps*', 'forearm_extensors*'], lengthened: ['hamstrings*'] },
  notes: { hamstrings: 'Lengthen and work hardest in the Romanian deadlift (Lee 2018).', glute_max: 'Extends the hip to stand up (Lee 2018).', adductors: 'Assist hip extension (clinical opinion).', upper_traps: 'Carry the dumbbells at the sides.' },
  breathing: ['Breathe in and brace as you hinge, out as you row, in as you lower, out as you stand.', 'About 1.8 s down, 1 s row, 1.5 s lower, 1.4 s up'],
  rx: ['3', '6-10', '2-0-1-0 (each part)', '2 times a week', 'Heavier dumbbells, or a pause at the top of the row.'],
  phases: [['setup', 'Stand tall, dumbbells at the sides', 0, 0.6, 'natural', 0.15, 'Feet hip width, a dumbbell in each hand at your sides, palms in.'],
    ['hinge', 'Romanian deadlift down', 0.6, 2.4, 'inhale', 0.6, 'Soften the knees and push the hips back, back flat, until the trunk is about 30 degrees above the floor.'],
    ['pull', 'Row', 2.4, 3.4, 'exhale', 0.9, 'Hold the hinge and row both dumbbells to the lower ribs, elbows close.'],
    ['top', 'Squeeze', 3.4, 3.7, 'hold', 0.95, 'Squeeze the shoulder blades together.'],
    ['lower', 'Lower the dumbbells', 3.7, 5.2, 'inhale', 0.6, 'Lower the dumbbells slowly to straight arms, still hinged.'],
    ['stand', 'Stand up', 5.2, 6.6, 'exhale', 0.85, 'Drive the hips forward and stand tall.'],
    ['reset', 'Reset', 6.6, 7.2, 'natural', 0.15, 'Stand tall, reset the brace, repeat.']],
  mistakes: [['Rounding the back in the hinge', 'Stop the hinge where the back stays flat.'], ['Squatting instead of hinging', 'Knees stay softly bent; the hips go back.'], ['Standing up while rowing', 'Hold the hinge still during the row.'], ['Dumbbells drifting away from the legs', 'Keep them close as you hinge and stand.']],
  kin: [['Hip flexion', 'Romanian deadlift to about 80-100 degrees of hip flexion with soft knees (Lee 2018 compared conventional and Romanian deadlifts)', ['lee2018']], ['Knee flexion', 'About 15-25 degrees in the hinge (clinical opinion)', []], ['Trunk angle above horizontal', 'About 30-45 degrees above the floor during the row (clinical opinion; Fenwick 2009)', ['fenwick2009']], ['Elbow flexion', 'From nearly straight to about 90 degrees (clinical opinion)', []], ['Tempo', 'Controlled; each part about 1-2 s (clinical opinion)', []]],
  sources: ['lee2018'],
  safety: { cautions: ['Low back pain: shorten the hinge or do the parts separately with a chest-supported row.'], modify: ['Tight hamstrings: hinge only to knee height.'], regressions: ['Bodyweight hip hinge, then a chest-supported row.'], progressions: ['Two rows per hinge.', 'Heavier dumbbells.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' }, threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } },
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.6, to: 2.4, label: 'Hips back in the hinge' }],
  still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'hipFlexion',
}), { id: 'dumbbell-romanian-deadlift-to-bent-over-row', name: 'Dumbbell Romanian Deadlift to Bent Over Row', url: '',
  aliases: ['Dumbbell RDL to row', 'Romanian deadlift and bent-over row complex', 'Dumbbell hinge and row'] }));
const PB = +(process.env.P ?? -60), KB = 20;
const hk = (f) => { const g = f * f * (3 - 2 * f) * 0.35 + f * 0.65; return [r1(PB * g), r1(6 + (KB - 6) * Math.min(1, f / 0.35)), { l5: r1(-3 * g), t12: 0, t6: r1(1 * g) }]; };
const ROW = { top: { du: -22, dz: 8, wx: 8, wz: 2, tilt: 15 }, sc: [{ protract: 6, elevate: -2 }, { protract: -14, elevate: -2 }], hang: [+(process.env.HX ?? 4), +(process.env.HZ ?? 10)] };
const { F, B, poses, state } = X.hingeRow({ hingeKeys: [['stand', ...hk(0)], ['h1', ...hk(0.25)], ['h2', ...hk(0.5)], ['h3', ...hk(0.75)], ['h4', ...hk(1)]], rowOn: 'h4', ROW });
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.6, pose: 'stand' }, { t: 1.05, pose: 'h1' }, { t: 1.5, pose: 'h2' }, { t: 1.95, pose: 'h3' }, { t: 2.4, pose: 'h4' }, { t: 2.6, pose: 'r0' },
  ...[1, 2, 3, 4, 5].map((i) => ({ t: X.easeT(2.6, 3.4, i / 5), pose: `r${i}` })), { t: 3.7, pose: 'r5' },
  ...[4, 3, 2, 1].map((i) => ({ t: X.easeT(3.7, 5.0, 1 - i / 5), pose: `r${i}` })), { t: 5.0, pose: 'r0' }, { t: 5.2, pose: 'h4' },
  { t: 5.55, pose: 'h3' }, { t: 5.9, pose: 'h2' }, { t: 6.25, pose: 'h1' }, { t: 6.6, pose: 'stand' }, { t: 7.2, pose: 'stand' }]
  .filter((k, i, a) => i === 0 || k.t > a[i - 1].t + 1e-3);
const ex = X.H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [B.heldProp('r'), B.heldProp('l')] });
const Wt = F.fk(poses.stand), Wh = F.fk(poses.h4), Wr = F.fk(poses.r5);
X.rowFinish(m, ex, F, B, { fixed: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], kinRows: {
  'Hip flexion': [`≈${Math.round(poses.stand.ch.hip_r.flex)}°`, `≈${Math.round(poses.h4.ch.hip_r.flex)}° at the bottom of the hinge (joint channel)`],
  'Knee flexion': [`≈${Math.round(B.kneeOf(Wt, 'r'))}°`, `≈${Math.round(B.kneeOf(Wh, 'r'))}° in the hinge`],
  'Trunk angle': ['Upright', `≈${Math.round(90 - B.trunkLean(Wh))}° above horizontal during the row`],
  'Elbow flexion': [`≈${Math.round(B.elbowOf(Wh, 'r'))}° (arms long)`, `≈${Math.round(B.elbowOf(Wr, 'r'))}° at the top of the row`],
  Tempo: ['Stand 0.6 s', 'Hinge 1.8 s, row 1 s, squeeze 0.3 s, lower 1.5 s, stand 1.4 s'] }, extraFails: state.cost > 4 ? [`arm cost ${state.cost}`] : [] });
