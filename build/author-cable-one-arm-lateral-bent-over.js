// Cable One Arm Lateral Bent over: bent well over,
// trunk about 20 degrees above horizontal with a flat back, knees soft (planted leg contacts), beside a cable tower whose
// low pulley is on the left. The right hand holds a D-handle (neutral grip) on that cable, which crosses under the body
// in front of the shins; the left hand rests on the left hip. From the arm hanging under the shoulder, the arm sweeps out
// to the side with a soft fixed elbow until about level with the back, pause, and return under control. Differs from the
// 45-degree single-arm reverse fly by the deeper, near-horizontal hinge (a more vertical line of pull for the rear
// deltoid). Built with build/families/b8-07.js bentRaise (rf45 of b7-05 with the hinge angle as a parameter).
const M = require('./families/b7-05');
const P = require('./families/b8-07');

const ID = 'cable-one-arm-lateral-bent-over';
const meta = M.meta({
  id: ID, name: 'Cable One Arm Lateral Bent over', url: '',
  aliases: ["Bent-over one-arm cable lateral raise", "One-arm low-pulley bent-over rear delt raise", "Single-arm cable bent-over lateral"], bodyPart: 'Shoulders (posterior deltoid)', secondary: ['Upper back (rhomboids, middle trapezius)', 'Rotator cuff', 'Lower back (isometric)'], equipment: ['Cable machine (low pulley)', 'D-handle'],
  difficulty: 'Intermediate', mechanics: 'Isolation (shoulder horizontal abduction)', plane: 'Transverse', side: 'right', cam: 'threeQuarter',
  muscles: { target: ['post_deltoid_r'], synergist: ['rhomboids_midtrap_r', 'infraspinatus_r', 'lat_deltoid_r'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'core', 'hamstrings_r', 'hamstrings_l', 'glute_max_r', 'glute_max_l', 'forearm_flexors_r'], lengthened: ['pec_r'] },
  notes: {"post_deltoid_r": "Prime mover of horizontal abduction in the bent-over position (Schoenfeld 2013; Campos 2020).", "rhomboids_midtrap_r": "Draw the shoulder blades together at the top (Schoenfeld 2013).", "infraspinatus_r": "Steadies the humeral head (clinical opinion).", "lat_deltoid_r": "Assists as the arm rises to the side (Campos 2020).", "forearm_flexors_r": "Grip the handle (clinical opinion).", "pec_r": "Lengthens at the top (clinical opinion).", "spinal_extensors_r": "Hold the flat-back hinge (Fenwick 2009).", "spinal_extensors_l": "Hold the flat-back hinge (Fenwick 2009).", "core": "Braces the trunk (clinical opinion).", "hamstrings_r": "Hold the hip hinge (clinical opinion).", "hamstrings_l": "Hold the hip hinge (clinical opinion).", "glute_max_r": "Hold the hip hinge (clinical opinion).", "glute_max_l": "Hold the hip hinge (clinical opinion)."},
  breathing: { pattern: 'Exhale as the arm opens, inhale as it lowers.', cadence: 'About 1.4 s up, 0.5 s hold, 1.9 s down' },
  rx: { reps: '12-15 per side', tempo: '1-0.5-2-0', progression: 'Add a plate on the stack once 15 strict reps are easy' },
  phases: M.phases5(['setup', 'open', 'hold', 'close', 'reset'], ['Hinge, arm hanging', 'Sweep out', 'Squeeze', 'Lower with control', 'Reset'], ["Hinge until the trunk is nearly parallel to the floor with a flat back, knees soft; right hand on the cable from the left low pulley, left hand on the hip, arm hanging, thumbs forward.", "Breathe out and sweep the arm out to the side, elbow soft.", "Arm about level with the back; squeeze without shrugging or turning the trunk.", "Breathe in and lower the arm back under the shoulder slowly.", "Keep the back flat; repeat, then switch arms."]),
  mistakes: [['Rounding the back', 'Hinge from the hips and keep the chest proud.'], ['Standing up as the arm rises', 'Hold the deep hinge; lighten the stack.'], ['Bending the elbow to row', 'Keep the same soft bend; the arm sweeps, it does not pull.'], ['Shrugging', 'Keep the shoulders away from the ears.']],
  kin: [['Shoulder horizontal abduction', 'From the arm hanging to about level with the back (clinical opinion); the posterior deltoid is the prime mover (Schoenfeld 2013)', ['schoenfeld2013', 'campos2020']], ['Elbow flexion', 'Soft and fixed, about 10-20 degrees (clinical opinion)', []], ['Trunk', 'Deep hip hinge, trunk about 15-25 degrees above horizontal, flat back (clinical opinion; Fenwick 2009)', ['fenwick2009']], ['Cable', 'Low pulley on the opposite side, crossing under the body (standard setup)', []], ['Tempo', 'Controlled, slower down (clinical opinion)', []]],
  safety: { cautions: ['Use a light load; keep the back flat throughout.'], modify: ['Low-back discomfort: chest-supported version on an incline bench.', 'Shoulder discomfort: smaller arc.'], regressions: ['Band bent-over reverse fly.'], progressions: ['Heavier stack.', 'Pause at the top.'] },
  act: {"post_deltoid_r": [0.1, 0.75], "rhomboids_midtrap_r": [0.1, 0.58], "infraspinatus_r": [0.08, 0.38], "lat_deltoid_r": [0.1, 0.36], "forearm_flexors_r": [0.15, 0.25], "spinal_extensors_r": [0.35, 0.48], "spinal_extensors_l": [0.35, 0.48], "core": [0.15, 0.25], "hamstrings_r": [0.2, 0.28], "hamstrings_l": [0.2, 0.28], "glute_max_r": [0.15, 0.22], "glute_max_l": [0.15, 0.22]},
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.0, label: 'Hand sweeps out to the side' }],
  checks: { stillJoints: ['pelvis'], plantedContacts: ['leg_r', 'leg_l'] },
});
P.bentRaise({ meta, id: ID, trunk: +(process.env.TR ?? 20), knee: 26 });
