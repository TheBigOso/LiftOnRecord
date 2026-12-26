// Exercise Ball Prone Leg Raise:
// lying face down over an exercise ball with the hips and belly on top of it,
// both hands planted on the floor in front, both legs long behind with the toes resting just off the floor. Keeping the
// knee straight, raise one leg (the right; the player mirrors) until it is level with the body, pause, lower, then the
// other. The single-leg prone version of the ball reverse hyper (the bilateral one is
// reverse-hyper-extension-on-stability-ball). Built on the b8-51 proneBall base (static stability ball prop, hand
// contacts). Unilateral, alternating.
const F = require('./families/b8-51');
const { H33, L } = F;
const m = F.meta({
  id: 'exercise-ball-prone-leg-raise', name: 'Exercise Ball Prone Leg Raise', url: '',
  aliases: ['Stability ball prone single-leg raise', 'Swiss ball prone hip extension', 'Ball prone leg lift'],
  bodyPart: 'Back', secondary: ['Hips (glutes)', 'Thighs (hamstrings)'], equipment: ['Stability ball'], difficulty: 'Beginner',
  mechanics: 'Isolation (hip extension)', plane: 'Sagittal', laterality: 'Unilateral, alternating', side: 'right',
  muscles: { target: ['glute_max*', 'spinal_extensors*'], synergist: ['hamstrings*'], stabilizer: ['core', 'glute_med*', 'triceps*', 'serratus*'] },
  notes: { glute_max: 'Extends the hip to raise the straight leg (Macadam 2019).', spinal_extensors: 'Hold the low back and pelvis level as the leg rises (Callaghan 1998).', hamstrings: 'Assist the hip extension with the knee straight.', glute_med: 'Keeps the pelvis from rolling on the ball.' },
  breathing: ['Exhale as the leg rises, inhale as it lowers.', 'About 1.1 s up, 0.5 s pause, 1.4 s down'],
  rx: ['2-3', '10-15 per leg', '1-1-2-0', '2-3 times a week', 'Ankle weight, or progress to both legs (reverse hyper on the ball).'],
  phases: [['setup', 'Over the ball', 0, 0.6, 'natural', 0.15, 'Lie over the ball with the hips on top, hands on the floor, legs long with the toes just down.'],
    ['raise', 'Raise the right leg', 0.6, 1.7, 'exhale', 0.95, 'Keep the knee straight and raise the right leg until it is level with the body.'],
    ['hold', 'Pause', 1.7, 2.2, 'natural', 1, 'Pause; keep the hips square on the ball.'],
    ['lower', 'Lower', 2.2, 3.6, 'inhale', 0.4, 'Lower the leg with control; then switch legs.'],
    ['reset', 'Reset', 3.6, 4.2, 'natural', 0.15, 'Reset; alternate legs.']],
  mistakes: [['Rolling the hip open', 'Keep both hip bones pressing into the ball.'], ['Lifting too high', 'Stop when the leg is level with the body.'], ['Bending the knee', 'Lead with the heel, knee straight.'], ['Shrugging', 'Push the floor away and keep the shoulders down.']],
  kin: [['Hip extension', 'Leg raised to about level with the body (Macadam 2019)', ['macadam2019']], ['Knee', 'Straight', []], ['Trunk', 'Still over the ball, hands planted', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['macadam2019', 'callaghan1998', 'escamilla2016'],
  safety: { cautions: ['Low-back pain: smaller range.', 'Use a burst-resistant ball on a non-slip floor.'], modify: ['Bend the knee to shorten the lever.'], regressions: ['Prone single-leg raise on the floor.'], progressions: ['Ankle weight.', 'Both legs together.'] },
  camera: 'side', planted: ['arm_r', 'arm_l'], still: ['pelvis', 'neck_c7', 'ankle_l'], measure: 'hipFlexion',
});
F.proneBallRaise(m, { sides: 'r', top: 2, T: { rest: 0.6, top: 1.7, hold: 2.2, back: 3.6, end: 4.2 }, kin: (ex, poses, P, HB) => {
  H33.kin(ex, { 'Hip extension': [`Hip flexed ${H33.deg(HB)} (toes just down)`, `Hip ${H33.deg(poses.top.ch.hip_r.flex)} (left stays at ${H33.deg(poses.top.ch.hip_l.flex)})`],
    Knee: [H33.deg(poses.rest.ch.knee_r.flex), H33.deg(poses.top.ch.knee_r.flex)], Trunk: [`${H33.deg(P.trunkTilt(L.fk(poses.rest, P.contacts)))} head-down over the ball`, 'Unchanged'], Tempo: ['0.6 s set', '1.1 s up, 0.5 s pause, 1.4 s down'] });
} });
