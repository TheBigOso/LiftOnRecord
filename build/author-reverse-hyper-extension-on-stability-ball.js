// Reverse Hyper extension (on stability ball):
// lying face down over a stability ball with the hips and belly on
// top of it, trunk tilted slightly head-down, both hands planted on the floor in front (arms nearly straight). Start with
// both legs hanging behind the ball, knees soft and the toes resting just off the floor. Squeeze the glutes and raise both
// legs together, straightening the knees, until they are about level with the body; pause; lower with control. Built on
// the b8-51 proneBall base (static stability ball prop, hand contacts). Bilateral.
const F = require('./families/b8-51');
const { H33, L, r1 } = F;
const m = F.meta({
  id: 'reverse-hyper-extension-on-stability-ball', name: 'Reverse Hyper extension (on stability ball)', url: '',
  aliases: ['Stability ball reverse hyperextension', 'Swiss ball reverse hyper', 'Ball reverse hyper'],
  bodyPart: 'Hips (glutes)', secondary: ['Thighs (hamstrings)', 'Back (lower back)'], equipment: ['Stability ball'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip extension)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['glute_max*'], synergist: ['hamstrings*', 'spinal_extensors*'], stabilizer: ['core', 'triceps*', 'ant_deltoid*', 'serratus*'] },
  notes: { glute_max: 'Extends the hips to raise both legs (Macadam 2019).', hamstrings: 'Assist the hip extension.', spinal_extensors: 'Hold the low back as the legs reach level (Callaghan 1998).', triceps: 'Hold the arms long on the floor.' },
  breathing: ['Exhale as the legs rise, inhale as they lower.', 'About 1.2 s up, 0.6 s pause, 1.5 s down'],
  rx: ['2-4', '10-15', '1-1-2-0', '2-3 times a week', 'Longer pause at the top, or ankle weights.'],
  phases: [['setup', 'Over the ball', 0, 0.6, 'natural', 0.15, 'Lie over the ball with the hips on top, hands on the floor, legs hanging with the toes just down.'],
    ['raise', 'Raise both legs', 0.6, 1.8, 'exhale', 0.95, 'Squeeze the glutes and raise both legs until they are level with the body.'],
    ['hold', 'Pause', 1.8, 2.4, 'natural', 1, 'Pause; do not crank the low back into an arch.'],
    ['lower', 'Lower', 2.4, 3.9, 'inhale', 0.4, 'Lower the legs with control until the toes almost touch.'],
    ['reset', 'Reset', 3.9, 4.5, 'natural', 0.15, 'Reset over the ball; repeat.']],
  mistakes: [['Swinging the legs up', 'Lift with the glutes and pause at the top.'], ['Over-arching the low back', 'Stop when the legs are level with the body.'], ['Rolling off the ball', 'Keep the hips centred on top and the hands planted.'], ['Bending the knees at the top', 'Straighten the legs as they rise.']],
  kin: [['Hip extension', 'Legs raised to about level with the body (Macadam 2019)', ['macadam2019']], ['Knees', 'Soft at the bottom, straight at the top', []], ['Trunk', 'Still over the ball, hands planted', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['macadam2019', 'callaghan1998', 'escamilla2016'],
  safety: { cautions: ['Low-back pain: smaller range, stop below level.', 'Use a burst-resistant ball on a non-slip floor.'], modify: ['Bend the knees to shorten the lever.'], regressions: ['Single-leg version.', 'Prone hip extension on the floor.'], progressions: ['Ankle weights.', 'Reverse hyper machine or GHD.'] },
  camera: 'side', planted: ['arm_r', 'arm_l'], still: ['pelvis', 'neck_c7'], measure: 'hipFlexion',
});
F.proneBallRaise(m, { sides: 'both', top: 0, kin: (ex, poses, P, HB) => {
  const Wt = L.fk(poses.top, P.contacts);
  H33.kin(ex, { 'Hip extension': [`Hip flexed ${H33.deg(HB)} (toes just down)`, `Hip ${H33.deg(poses.top.ch.hip_r.flex)}; legs ${H33.deg(Math.atan2(Wt.ankle_r.p[1] - Wt.hip_r.p[1], Wt.hip_r.p[0] - Wt.ankle_r.p[0]) / L.R.DEG)} from level`],
    Knees: [H33.deg(poses.rest.ch.knee_r.flex), H33.deg(poses.top.ch.knee_r.flex)], Trunk: [`${H33.deg(P.trunkTilt(L.fk(poses.rest, P.contacts)))} head-down over the ball`, 'Unchanged'], Tempo: ['0.6 s set', '1.2 s up, 0.6 s pause, 1.5 s down'] });
} });
