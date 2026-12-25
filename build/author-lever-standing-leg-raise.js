// Machine Standing Leg Raise: standing hip flexion on
// a lever machine (prop kind 'lever_machine', one lever arm swinging beside the right leg about a pivot near knee height, a
// roller pad resting on the front of the right shin above the ankle). Standing tall on the left leg (planted), hands on the
// hips; the long right leg lifts forward and up against the roller to about 50 degrees of hip flexion, knee almost
// straight, pauses, and lowers slowly to just behind the body. The body motion is the authored cable standing hip flexion;
// the pivot is fitted to the shin point's path so the roller stays on the shin. Authored on the right leg.
// Family build/families/b8-06.js leverFromObj (gear-g3lower.js leverFromBase copy).
const L = require('./lib');
const F = require('./families/b8-06');
const ID = 'lever-standing-leg-raise';
F.meta({
  id: ID, name: 'Machine Standing Leg Raise', base: 'cable-standing-hip-flexion', url: F.gv('videos', 22786, 'lever-standing-leg-raise'),
  aliases: ['Standing hip flexion machine', 'Machine standing leg raise', 'Lever standing hip flexion'],
  equipment: ['Standing hip flexion lever machine (shin roller)'],
  cues: ['Stand tall on the left leg beside the machine, hands on the hips; the roller rests on the front of the right shin just above the ankle.', 'Breathe out and lift the long right leg forward and up against the roller, toes pointing ahead.', 'Pause with the trunk tall; do not lean back.', 'Breathe in and lower the leg slowly, letting the lever come down with it.', 'Stop with the foot just behind the body; repeat, then switch legs.'],
  kin: [['Hip flexion', 'About 45-60 degrees with the knee near straight (clinical opinion)'], ['Trunk', 'Tall, no backward lean (Escamilla 2006, trunk stability under limb load)', ['escamilla2006']], ['Lever', 'Roller on the front of the shin; the lever swings about a low pivot beside the leg (machine design)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  set: { 'exercise.safety.cautions': ['Stop if sharp pain, numbness or cramping occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.', 'Set the roller on the shin above the ankle, not on the foot, before loading.'], 'exercise.safety.progressions': ['Heavier stack.', 'Longer pause at the top.'] },
});
F.leverFromObj(ID, require('../src/exercises/cable-standing-hip-flexion.json'), {
  type: 'calf_raise', follow: { joints: ['knee_r', 'ankle_r'], t: 0.72, off: +(process.env.OFF ?? 9.5), shift: null }, fit: { x: [-30, 30], y: [+(process.env.Y0 ?? 20), 100] }, correct: false,
  params: { armZ: 16, endKind: 'roller', endSize: [10, 4], range: [-120, 120], load: 'stack', stack: { x: -40, z: 30, h: 110 }, pads: [] },
  noHands: true, skipClear: /^(hand|thumb|forearm)_/, planted: ['leg_l'],
  edit: (ex, { rep, piv, M }) => {
    const k = ex.exercise.kinematics.find((x) => x.measure === 'Lever'); const T0 = M.P.end;
    k.setup = `Roller on the front of the right shin; pivot ${L.r1(piv[1] - T0[1])} cm above it`; k.peak = `Lever swings ${L.r1(rep.arms.arm.range[1] - rep.arms.arm.range[0])}°; roller within ${rep.arms.arm.offArc} cm of the shin`;
    require('./families/gear-g3m').fillDash(ex);
  },
});
