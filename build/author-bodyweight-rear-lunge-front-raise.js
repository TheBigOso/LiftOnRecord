// Bodyweight Rear Lunge Front Raise: stand tall, arms at the sides; step the
// left foot back into a reverse lunge and, as you lower, raise both straight arms in front to shoulder height; lower the
// arms as you drive up through the front heel and step back in. The right foot stays planted. Authored right leg working.
const M = require('./families/b7-32');
const { L } = M;
const { r1 } = L;

const LUNGE_MUSCLES = { target: ['quads_r', 'glute_max_r'], synergist: ['adductors_r', 'hamstrings_r', 'calves_r', 'ant_deltoid_r', 'ant_deltoid_l'], stabilizer: ['glute_med_r', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'upper_traps_r', 'upper_traps_l'], lengthened: ['hip_flexors_l'] };
const meta = M.meta({
  id: 'bodyweight-rear-lunge-front-raise', name: 'Bodyweight Rear Lunge Front Raise', url: '',
  aliases: ['Reverse lunge with front raise', 'Rear lunge with arm raise'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Shoulders'], equipment: ['Body weight'],
  side: 'alternating', muscles: LUNGE_MUSCLES,
  notes: { quads_r: 'Front-leg knee extensors control the lowering and drive the return; the reverse lunge loads the knee less than the forward lunge (PMC4641539).', glute_max_r: 'Front-leg hip extensor, working hardest out of the bottom.', adductors_r: 'Adductor magnus assists hip extension.', hamstrings_r: 'Assist hip extension and steady the knee.', calves_r: 'Steady the front shin.', ant_deltoid: 'Raise the straight arms to shoulder height (body weight of the arms only).', glute_med_r: 'Keeps the pelvis level on the narrow base.', core: 'Resists the arms pulling the trunk forward as they rise.', spinal_extensors: 'Keep the chest up while the arms are in front.', upper_traps: 'Steady the shoulder blades as the arms rise.', hip_flexors_l: 'Rear-leg hip flexors lengthen at the bottom.' },
  breathing: { pattern: 'Inhale as you step back, lower and raise the arms; exhale as you drive up and lower them.', cadence: 'About 1.8 s back and down, 1.6 s up and in' },
  rx: { reps: '8-12 per leg', progression: 'Hold light dumbbells or a plate for the raise' },
  phases: [
    { id: 'setup', label: 'Stand tall', end: 0.8, cue: 'Stand tall, feet hip width, arms long at your sides.', w: 0.1 },
    { id: 'step', label: 'Step back', end: 1.6, breath: 'inhale', cue: 'Step the left foot straight back onto the ball of the foot as the arms start to rise.', w: 0.4 },
    { id: 'lower', label: 'Lower and raise', end: 2.6, breath: 'inhale', cue: 'Drop the back knee toward the floor while the straight arms reach shoulder height.', w: 0.8 },
    { id: 'rise', label: 'Drive up, arms down', end: 4.5, breath: 'exhale', cue: 'Drive through the front heel, lower the arms and step back in.', w: 1 },
    { id: 'reset', label: 'Stand, reset', end: 6.0, cue: 'Stand tall; alternate legs.', w: 0.1 },
  ],
  mistakes: [['Leaning back as the arms rise', 'Brace and keep the ribs down; raise only to shoulder height.'], ['Front knee caving in', 'Keep the knee over the 2nd-3rd toe.'], ['Shrugging', 'Keep the shoulders down and the arms long.'], ['Back knee slamming the floor', 'Lower under control and stop just above it.']],
  kin: [['Step length', 'About one leg length back (Song 2023)', ['song2023']], ['Front knee flexion', 'About 90 degrees at the bottom (clinical opinion)', []], ['Back knee', 'Just above the floor (clinical opinion)', []], ['Arm raise', 'Straight arms to shoulder height, about 90 degrees of shoulder flexion (clinical opinion)', []], ['Trunk inclination', 'Upright to slightly forward (Farrokhi 2008)', ['farrokhi2008']], ['Tempo', 'Controlled, about 2 s down and 1.5 s up (clinical opinion)', []]],
  sources: ['lunge2015', 'park2016'],
  safety: { modify: ['Balance concerns: do the raise with one arm and hold a support with the other.', 'Shoulder pain: raise only to chest height.'], regressions: ['Rear lunge with hands on the hips.', 'Split squat with a front raise.'], progressions: ['Light dumbbells or a plate in the raise.', 'Deficit rear lunge.'] },
  act: { quads_r: [0.1, 0.9], glute_max_r: [0.08, 0.85], adductors_r: [0.06, 0.5], hamstrings_r: [0.06, 0.4], calves_r: [0.12, 0.35], ant_deltoid: [0.04, 0.45], glute_med_r: [0.1, 0.45], core: [0.15, 0.45], spinal_extensors: [0.1, 0.35], upper_traps: [0.06, 0.3] },
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_l', from: 0.8, to: 1.6, label: 'Step straight back' }, { id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.6, label: 'Arms rise to shoulder height' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 100], label: 'Front knee about 90' }],
  checks: { stillJoints: ['ankle_r', 'toe_r'], plantedContacts: ['leg_r', 'ball_l', 'leg_l'], measure: { name: 'kneeFlexion', min: 85, max: 105 } },
});
// arms: hanging slightly forward (elev 8) to shoulder height (elev 90) with depth
const upper = (p, g) => M.armsFK(p, { plane: 82, elev: 8 + 82 * Math.min(1, g / 0.9), elbow: 5, wrist: { pron: 0, flex: 0, dev: 0 }, sc: { protract: r1(2 + 6 * g), elevate: r1(2 + 4 * g) } });
const { F, BACK, poses, keyframes } = M.rearLunge({ upper });
const ex = M.module_(meta, F.contacts, poses, keyframes);
const rep = F.report(ex), Wb = F.fk(poses.bottom), Ws = F.fk(poses.stand);
const set = M.setKin(ex);
set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `${-BACK} cm back between ankle centres`);
set('Front knee', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}° standing`); set('Front knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°`);
set('Back knee', 'setup', '–'); set('Back knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`);
set('Arm raise', 'setup', 'Arms hanging'); set('Arm raise', 'peak', `Shoulder flexion ≈${Math.round(poses.bottom.ch.shoulder_r.elev)}° (hands at shoulder height)`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Ws))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}°`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', 'Step back 0.8 s, 1.0 s down, 0.3 s pause, 0.75 s up, step in 0.85 s');
console.log(`Bodyweight Rear Lunge Front Raise: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
