// Standing Single Knee Drive Chair Supported:
// standing tall beside a sturdy chair, left hand resting on top of its backrest, right hand on the
// hip. Drive the right knee up to about hip height (thigh level, knee bent about 90 degrees), pause, lower the foot back
// to the floor, and repeat on the same leg. The trunk stays tall. Authored on the right (the player mirrors).
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const F = require('./families/b7-21');

const ID = 'standing-single-knee-drive-chair-supported';
const meta = G.meta({
  id: ID, name: 'Standing Single Knee Drive Chair Supported', url: '',
  aliases: ['Chair-supported knee raise', 'Standing knee drive holding a chair', 'Supported single-leg knee lift'], bodyPart: 'Thighs (hip flexors)', secondary: ['Glutes (stance leg)', 'Core'], equipment: ['Chair (support)'],
  mechanics: 'Isolation (hip flexion)', plane: 'Sagittal', side: 'right', cam: 'side',
  muscles: { target: ['hip_flexors_r'], synergist: ['quads_r', 'core'], stabilizer: ['glute_med_l', 'glute_max_l', 'calves_l', 'quads_l'], lengthened: ['glute_max_r', 'hamstrings_r'] },
  notes: { hip_flexors_r: 'Iliopsoas and rectus femoris drive the knee up (clinical opinion).', quads_r: 'Rectus femoris helps lift the thigh (clinical opinion).', core: 'Keeps the trunk tall as the leg lifts (Escamilla 2006).', glute_med_l: 'Holds the pelvis level on the stance leg (Boren 2011).', glute_max_l: 'Keeps the stance hip tall (clinical opinion).', calves_l: 'Balance (clinical opinion).', quads_l: 'Hold the stance knee soft and steady (clinical opinion).', glute_max_r: 'Lengthens at the top (clinical opinion).', hamstrings_r: 'Lengthen at the top (clinical opinion).' },
  sources: ['boren2011'],
  breathing: { pattern: 'Breathe out as the knee drives up, breathe in as the foot lowers.', cadence: 'About 0.7 s up, 0.4 s pause, 1.0 s down' },
  rx: { reps: '10-15 per leg', tempo: '1-0-1-0', load: 'Bodyweight; an ankle weight makes it harder', progression: 'Lighter touch on the chair, then an ankle weight' },
  phases: [
    { id: 'setup', label: 'Stand tall', end: 0.6, cue: 'Stand tall beside a sturdy chair, left hand on top of the backrest, right hand on the hip.', w: 0.05 },
    { id: 'up', label: 'Drive the knee up', end: 1.3, breath: 'exhale', cue: 'Breathe out and drive the right knee up to hip height.', w: 1 },
    { id: 'hold', label: 'Pause', end: 1.7, breath: 'hold', cue: 'Pause: thigh level, standing leg tall, trunk upright.', w: 1 },
    { id: 'down', label: 'Lower', end: 2.7, breath: 'inhale', cue: 'Breathe in and lower the foot quietly to the floor.', w: 0.05 },
    { id: 'reset', label: 'Reset', end: 3.2, cue: 'Stand tall; repeat on the same leg, then switch.', w: 0.05 },
  ],
  mistakes: [['Leaning back or hunching to lift the knee', 'Stay tall; lift only as high as the trunk allows.'], ['Leaning on the chair', 'Use the chair lightly for balance.'], ['Dropping the foot', 'Lower it with control.'], ['Stance knee locked hard', 'Keep it soft.']],
  kin: [['Hip flexion', 'About 80-100 degrees at the top (thigh about level) (clinical opinion)', []], ['Knee flexion', 'About 80-100 degrees at the top (clinical opinion)', []], ['Trunk', 'Upright (Escamilla 2006)', ['escamilla2006']], ['Tempo', 'About 0.7 s up, 0.4 s pause, 1.0 s down (clinical opinion)', []]],
  safety: { cautions: ['Use a sturdy chair that cannot slide or tip; stand on a non-slip floor.', 'Hip pinching at the top: lift lower.'], modify: ['Lower knee lift.', 'Both hands on the chair.'], regressions: ['Seated march.'], progressions: ['Ankle weight.', 'No hand support.'] },
  act: { hip_flexors_r: [0.05, 0.55], quads_r: [0.05, 0.25], core: [0.1, 0.25], glute_med_l: [0.15, 0.35], glute_max_l: [0.1, 0.2], calves_l: [0.15, 0.25], quads_l: [0.1, 0.18] },
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.6, to: 1.3, label: 'Right knee drives up' }, { id: 'hipAngle', kind: 'jointAngle', joint: 'hip_r', normBand: [80, 100], label: 'Hip flexion about 80-100 degrees' }],
  checks: { stillJoints: ['pelvis', 'ankle_l', 'toe_l', 'wrist_l'], plantedContacts: ['arm_l'] },
});

const S = F.standBeside();
const base = S.pose, L0 = F.legOf(base, 'r'), HIP1 = 92, KNEE1 = 95;
const at = (f) => { const p = clone(base); const k = Math.min(1, f * 1.25); F.leg(p, 'r', L0.hip.flex + (HIP1 - L0.hip.flex) * f, L0.knee + (KNEE1 - L0.knee) * k, { dorsi: L0.ankle.dorsi + (8 - L0.ankle.dorsi) * f }); return p; };
const { poses, keyframes } = F.loop(meta, at, [['up', 'hold', 'down']], { rest: clone(base) });
const ex = H.module_(meta, S.contacts, poses, keyframes);
for (const p of Object.values(ex.poses)) p.ik = { arm_l: { target: S.HAND.slice(), weight: 1 } };
ex.props = S.props;
let footMin = 1e9;
const rep = F.scan(ex, { planted: ['arm_l'], boxes: S.props, skip: /^(hand_l|thumb_l)/, probe: (W, pz, t) => { if (t > 0.85 && t < 2.45) footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); } });
const Wt = L.fk(poses.s0top, S.contacts);
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(L0.hip.flex)}° standing`); set('Hip flexion', 'peak', `≈${HIP1}° (knee ${Math.round(Wt.knee_r.p[1])} cm high, hip joint ${Math.round(Wt.hip_r.p[1])} cm)`);
set('Knee flexion', 'setup', `≈${Math.round(L0.knee)}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Trunk', 'setup', 'Upright'); set('Trunk', 'peak', 'Upright');
set('Tempo', 'setup', '0.6 s stand'); set('Tempo', 'peak', '0.7 s up, 0.4 s pause, 1.0 s down');
ex.checks.measure = { name: 'hipFlexion', min: HIP1 - 5, max: HIP1 + 5 };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} footMin ${r1(footMin)}`);
F.report(ID, rep, [rep.box.d < -1 && `body into the chair ${JSON.stringify(rep.box)}`, footMin < 0.3 && 'moving foot scuffs the floor']);
