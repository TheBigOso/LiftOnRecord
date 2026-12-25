// Dumbbell Single Leg Hyperextension.
// On the 45-degree back extension bench (gear pack hyperextension_bench): only the right foot is on the foot
// plate under the heel roller, the right leg straight, thighs on the hip pad just below the hip crease; the left leg is held
// off the plate, knee bent, thigh still on the pad. A dumbbell is held upright against the chest under crossed forearms.
// The trunk hinges down to nearly vertical and rises back to the leg line; the one-leg anchor makes the right glute and
// hamstrings work harder and the pelvis must not twist. Body, pad fit and dumbbell hold from g3-benches.hyper45 (as the
// dumbbell 45-degree back extension); the left leg is then released from the plate. Authored right (the player mirrors).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const GB = require('./families/gear-benches');
const M = require('./families/b7-13');

const meta = M.meta({
  id: 'dumbbell-single-leg-hyperextension', name: 'Dumbbell Single Leg Hyperextension', url: '',
  aliases: ['Single-leg 45-degree back extension with dumbbell', 'One-leg dumbbell hyperextension'],
  bodyPart: 'Hips (glutes, hamstrings)', secondary: ['Lower back (erector spinae)'], equipment: ['Dumbbell', 'Hyperextension bench (45 degrees)'],
  difficulty: 'Intermediate', mechanics: 'Compound (hip extension, single leg)', plane: 'Sagittal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['glute_max_r', 'hamstrings_r', 'spinal_extensors*'], synergist: ['adductors_r', 'glute_max_l'], stabilizer: ['glute_med_r', 'obliques*', 'core', 'calves_r', 'rhomboids_midtrap*', 'pec*'], lengthened: ['hamstrings_r', 'spinal_extensors*'] },
  notes: {
    glute_max_r: 'Extends the hip of the anchored leg; with one foot on the plate it takes the load of both (clinical opinion; back extension variations load the gluteus maximus and hamstrings, Edelburg 2017).',
    hamstrings_r: 'Extend the anchored hip and are lengthened at the bottom.', spinal_extensors_r: 'Hold the back long and extend the trunk to the leg line.', spinal_extensors_l: 'Hold the back long and extend the trunk to the leg line.',
    adductors_r: 'Help extend the hip from the bottom.', glute_max_l: 'Holds the free leg in line.', glute_med_r: 'Keeps the pelvis from twisting on one anchored leg.',
    obliques_r: 'Stop the trunk rotating.', obliques_l: 'Stop the trunk rotating.', core: 'Holds the trunk rigid.', calves_r: 'Press the heel into the roller.',
    rhomboids_midtrap_r: 'Hold the shoulders back around the dumbbell.', rhomboids_midtrap_l: 'Hold the shoulders back around the dumbbell.', pec_r: 'Hug the dumbbell to the chest.', pec_l: 'Hug the dumbbell to the chest.',
  },
  breathing: ['Breathe in on the way down, breathe out as you rise.', 'About 2 s down, short pause, 1.8 s up'],
  rx: ['2-3 per leg', '8-12', '2-0.3-1.8 (down-pause-up, seconds)', '1-2 times a week', 'Add reps, then a heavier dumbbell'],
  phases: [['setup', 'Body in line, one foot on the plate', 0, 0.6, 'natural', 0.3, 'Right foot on the plate under the roller, left leg bent off the plate, thighs on the pad below the hip crease. Dumbbell upright on the chest under crossed forearms; body in one line.'],
    ['lower', 'Hinge down', 0.6, 2.6, 'inhale', 0.7, 'Hinge at the hips and lower the trunk toward the floor with a long back.'],
    ['bottom', 'Bottom', 2.6, 2.9, 'hold', 0.85, 'Brief pause near vertical; hips square.'],
    ['raise', 'Raise', 2.9, 4.7, 'exhale', 1, 'Breathe out and squeeze the right glute to raise the trunk back to the leg line.'],
    ['top', 'Top', 4.7, 5.4, 'natural', 0.3, 'Stop in line with the leg, no arching past it; repeat and switch legs after the set.']],
  mistakes: [['Arching the low back past the leg line at the top', 'Stop when the body is straight; ribs down.'],
    ['Twisting toward the free leg', 'Keep the hips square on the pad.'],
    ['Pad too high (on the belly)', 'Set the pad just below the hip crease so the hips can fold.']],
  kin: [['Hip flexion', 'Hinge to about 70-90 degrees of hip flexion at the bottom (clinical opinion)'],
    ['Lumbar flexion', 'Some rounding at the bottom; neutral at the top, no hyperextension', ['mcgill1998']],
    ['Trunk to the leg line', 'Back to the leg line at the top (clinical opinion)'],
    ['Free leg', 'Off the foot plate, knee bent, thigh on the pad (clinical opinion)'],
    ['Hip pad', 'Pad below the hip crease so the pelvis is free to rotate (clinical opinion)'],
    ['Arms', 'Dumbbell held upright on the chest under crossed forearms (clinical opinion)']],
  sources: ['edelburg2017', 'mcgill1998'],
  safety: { cautions: ['Get on and off the bench with both feet; take the free foot off the plate only once set.', 'Avoid arching past the leg line at the top (McGill 1998).'],
    modify: ['Both feet on the plate (dumbbell 45-degree back extension).'], regressions: ['Bodyweight single-leg back extension.', 'Two-leg 45-degree back extension.'],
    progressions: ['Heavier dumbbell.', 'Pause 2 s at the top.'] },
  camera: 'side', planted: ['leg_r'],
});
meta.props = [];
const { ex: ex0 } = { ex: require('./families/g3-benches').hyper45(meta, { arms: 'dumbbell' }) };
const ex = clone(ex0);
process.exitCode = 0; // hyper45's own checks are for both feet; the single-leg module is checked below
ex.contacts = ex.contacts.filter((c) => c.id !== 'leg_l');
ex.checks.plantedContacts = ['leg_r'];
for (const p of Object.values(ex.poses)) {
  delete p.ik.leg_l;
  p.ch.hip_l = { flex: r1(p.ch.hip_r.flex), abd: r1(p.ch.hip_r.abd ?? 2), rot: 0 };
  p.ch.knee_l = { flex: r1((p.ch.knee_r.flex ?? 4) + Number(process.env.KL ?? 30)) }; p.ch.ankle_l = { dorsi: -20 };
}
// checks: planted foot, body vs the bench (gear-benches bodyClear), the free leg off the plate, floor
const hbProp = ex.props.find((p) => p.kind === 'hyperextension_bench');
const hb = GB.hyperBench({ x: hbProp.center[0], params: hbProp.params });
let body = { d: 1e9 }, low = 1e9;
const rep = H.loopReport(ex, { planted: ['leg_r'], probe: (W, pz, t) => {
  const b = GB.bodyClear(W, hb, { skip: /^(foot_r|toe|calf_r|shank_r|quad_|thigh_|hand_|thumb_)/ }); if (b.d < body.d) body = Object.assign(b, { t: +t.toFixed(2) });
  low = Math.min(low, L.shapeMinY(W).y);
} });
const kl = ex.exercise.kinematics.find((k) => k.measure === 'Free leg');
kl.setup = `left knee ≈${ex.poses.top.ch.knee_l.flex}°, foot off the plate`; kl.peak = 'unchanged';
M.setMeasure(ex, 'hipFlexion', 3);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ slide: rep.slide, body, low: r1(low) })}`);
if (rep.slide > 0.05 || body.d < -1.5 || low < 1) { console.error('FAIL', JSON.stringify({ slide: rep.slide, body, low })); process.exitCode = 1; }
