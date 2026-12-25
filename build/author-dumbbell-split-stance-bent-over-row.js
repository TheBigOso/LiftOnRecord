// Dumbbell Split Stance Bent Over Row:
// staggered stance, right foot forward flat, left foot about a stride back on the ball of the foot, both knees
// soft; hinge forward from the hips with a flat back (trunk about 35-40 degrees above the floor), a dumbbell in each hand,
// palms in. Row both dumbbells to the lower ribs, elbows close, shoulder blades squeezing; pause; lower slowly. The hinge
// and both feet stay still. Authored right foot forward (the player mirrors). Engine as the bent-over row (b3-back).
const X = require('./families/b8-19');
const m = X.meta(Object.assign(X.ROW_SPEC({
  phases: [['setup', 'Split stance, hinge, arms hanging', 0, 0.8, 'inhale', 0.3, 'Stagger the feet: right foot forward flat, left foot a stride back on the ball of the foot, knees soft. Hinge forward with a flat back; dumbbells hang under the shoulders, palms in.'],
    ['pull', 'Row to the ribs', 0.8, 1.9, 'exhale', 0.9, 'Breathe out and row both dumbbells to the lower ribs, elbows close to your sides.'],
    ['top', 'Squeeze', 1.9, 2.3, 'hold', 0.95, 'Squeeze the shoulder blades together; hips and feet stay still.'],
    ['lower', 'Lower slowly', 2.3, 4.3, 'inhale', 0.5, 'Lower slowly to straight arms.'],
    ['reset', 'Reset', 4.3, 5.5, 'natural', 0.3, 'Hold the hinge, arms long, then row again. Swap the front foot each set.']],
  mistakes: [['Rounding the lower back', 'Hinge only as far as the back stays flat.'], ['Twisting the hips toward the front leg', 'Keep the hips square; weight mostly on the front foot.'], ['Standing up as you pull', 'Hold the hinge still.'], ['Shrugging the dumbbells up', 'Drive the elbows back toward the hips.']],
  kin: [['Stance', 'Staggered stance shortens the lever on the low back compared with a parallel stance and gives a stable base (clinical opinion)', []], ['Trunk angle above horizontal', 'About 30-45 degrees above the floor with a neutral spine (clinical opinion; Fenwick 2009)', ['fenwick2009']], ['Elbow flexion', 'From nearly straight to about 90 degrees (clinical opinion)', []], ['Tempo', 'Controlled, about 1 s up and 2 s down (clinical opinion)', []]],
  safety: { cautions: ['Low back pain: use a chest-supported row instead.'], modify: ['Rest the free forearm on the front thigh and row one arm at a time.'], regressions: ['One-arm row with a hand on a bench.', 'Lighter dumbbells.'], progressions: ['Pause 2 s at the top.', 'Heavier load.'] },
  secondary: ['Upper arms (biceps)', 'Shoulders (rear deltoid)', 'Hips (glutes, hamstrings)'],
  still: ['ankle_r', 'ankle_l', 'pelvis'],
}), { id: 'dumbbell-split-stance-bent-over-row', name: 'Dumbbell Split Stance Bent Over Row', url: '',
  aliases: ['Staggered-stance dumbbell row', 'Split-stance two-arm dumbbell row', 'Kickstand bent-over row'] }));
const ROW = { top: { du: -22, dz: 8, wx: 8, wz: 2, tilt: 15 }, sc: [{ protract: 6, elevate: -2 }, { protract: -14, elevate: -2 }], hang: [+(process.env.HX ?? 2), +(process.env.HZ ?? 10)] };
const FX = +(process.env.FX ?? 18), BX = +(process.env.BX ?? -72);
const { F, B, poses, FS, N, state } = X.bentRowPoses({ pitch: +(process.env.P ?? -54), knee: 20, ROW, feet: { r: { c: 'flat', x: FX }, l: { c: 'ball', x: BX } } });
const ex = X.H.assemble(m, { contacts: F.contacts, poses, keyframes: X.rowFrames(FS), props: [B.heldProp('r', 'handle', [32, 12, 12]), B.heldProp('l', 'handle', [32, 12, 12])] });
const W0 = F.fk(poses.r0), W1 = F.fk(poses[`r${N}`]);
X.rowFinish(m, ex, F, B, { kinRows: {
  Stance: [`Right foot ${FX - BX} cm ahead of the left (ankle centres); front knee ≈${Math.round(B.kneeOf(W0, 'r'))}°, back knee ≈${Math.round(B.kneeOf(W0, 'l'))}° on the ball of the foot`, 'Unchanged (held)'],
  'Trunk angle': [`≈${Math.round(90 - B.trunkLean(W0))}° above horizontal, spine neutral`, 'Unchanged (held)'],
  'Elbow flexion': [`≈${Math.round(B.elbowOf(W0, 'r'))}°`, `≈${Math.round(B.elbowOf(W1, 'r'))}°, shoulder blades retracted`],
  Tempo: ['Hold 0.8 s', '1.1 s up, 0.4 s squeeze, 2.0 s down, 1.2 s reset'] }, extraFails: state.cost > 4 ? [`arm cost ${state.cost}`] : [] });
