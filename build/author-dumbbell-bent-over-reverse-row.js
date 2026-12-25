// Dumbbell Bent Over Reverse Row:
// feet hip width, soft knees, hip hinge with a flat back (trunk about 32 degrees above the floor), a dumbbell in each hand
// with an underhand grip (palms facing forward). Row both dumbbells to the lower ribs with the elbows close to the body,
// shoulder blades squeezing; pause; lower slowly. The hinge holds still; both feet planted. Bilateral. Engine as
// author-dumbbell-bent-over-row.js (b3-back hinge + rowArm), with the hand turned palm forward.
const L = require('./lib');
const X = require('./families/b8-19');
const m = X.meta(Object.assign(X.ROW_SPEC({
  muscles: { target: ['lats*', 'rhomboids_midtrap*', 'biceps*'], synergist: ['post_deltoid*', 'forearm_extensors*'], stabilizer: ['spinal_extensors*', 'hamstrings*', 'glute_max*', 'forearm_flexors*', 'core'] },
  notes: { biceps: 'Works harder with the palms up (supinated) than in a neutral-grip row (clinical opinion).' },
  phases: [['setup', 'Hinge, arms hanging, palms forward', 0, 0.8, 'inhale', 0.3, 'Feet hip width, knees soft, hinge at the hips with a flat back. Dumbbells hang under the shoulders with an underhand grip, palms facing forward.'],
    ['pull', 'Row to the ribs', 0.8, 1.9, 'exhale', 0.9, 'Breathe out and row both dumbbells to the lower ribs, elbows close to your sides, palms still facing forward.'],
    ['top', 'Squeeze', 1.9, 2.3, 'hold', 0.95, 'Squeeze the shoulder blades together; the back stays flat.'],
    ['lower', 'Lower slowly', 2.3, 4.3, 'inhale', 0.5, 'Lower slowly to straight arms.'],
    ['reset', 'Reset', 4.3, 5.5, 'natural', 0.3, 'Hold the hinge, arms long, then row again.']],
  mistakes: [['Rounding the lower back', 'Hinge only as far as the back stays flat; brace before each rep.'], ['Standing up as you pull', 'Hold the hinge still; only the arms and shoulder blades move.'], ['Elbows flaring out', 'With the palms forward the elbows stay close to the sides.'], ['Curling the weight instead of rowing', 'Lead with the elbows toward the hips.']],
  kin: [['Trunk angle above horizontal', 'About 30-45 degrees above the floor with a neutral spine (clinical opinion); the standing bent-over row produced the most lumbar flexion of the rows in Fenwick 2009', ['fenwick2009']], ['Knee flexion', 'Soft knees, about 15-25 degrees (clinical opinion)', []], ['Elbow flexion', 'From nearly straight to about 90-100 degrees (clinical opinion)', []], ['Grip', 'Underhand (supinated); elbows travel close to the body (clinical opinion)', []], ['Tempo', 'Controlled, about 1 s up and 2 s down (clinical opinion)', []]],
  safety: { cautions: ['Low back pain: use a chest-supported row instead.', 'Elbow or wrist discomfort with the palms up: switch to a neutral grip.'], modify: ['Brace one hand on a bench and row one arm at a time.'], regressions: ['Chest-supported dumbbell row.', 'Lighter dumbbells.'], progressions: ['Pause 2 s at the top.', 'Heavier load.'] },
}), { id: 'dumbbell-bent-over-reverse-row', name: 'Dumbbell Bent Over Reverse Row', url: '',
  aliases: ['Underhand dumbbell bent-over row', 'Reverse-grip dumbbell row', 'Supinated dumbbell row'] }));
const ROW = { top: { du: +(process.env.DU ?? -2), dz: +(process.env.DZ ?? 12), wx: 6, wz: 2, flex: +(process.env.FL ?? 100), tilt: 0 }, sc: [{ protract: 6, elevate: -2 }, { protract: -14, elevate: -2 }], hang: [6, +(process.env.HZ ?? 10)], palm: [1, 0, 0], thumb: () => [0, 0, 1] };
const { F, B, poses, base, FS, N, state } = X.bentRowPoses({ pitch: -58, knee: 20, ROW });
const ex = X.H.assemble(m, { contacts: F.contacts, poses, keyframes: X.rowFrames(FS), props: [B.heldProp('r', 'handle', [32, 12, 12]), B.heldProp('l', 'handle', [32, 12, 12])] });
const W0 = F.fk(poses.r0), W1 = F.fk(poses[`r${N}`]);
X.rowFinish(m, ex, F, B, { kinRows: {
  'Trunk angle': [`≈${Math.round(90 - B.trunkLean(W0))}° above horizontal, spine neutral`, 'Unchanged (held)'], 'Knee flexion': [`≈${Math.round(B.kneeOf(W0, 'r'))}°`, 'Unchanged'],
  'Elbow flexion': [`≈${Math.round(B.elbowOf(W0, 'r'))}°`, `≈${Math.round(B.elbowOf(W1, 'r'))}°, shoulder blades retracted`], Grip: ['Underhand, palms forward', 'Underhand (held)'],
  Tempo: ['Hold 0.8 s', '1.1 s up, 0.4 s squeeze, 2.0 s down, 1.2 s reset'] }, extraFails: state.cost > 4 ? [`arm cost ${state.cost}`] : [] });
