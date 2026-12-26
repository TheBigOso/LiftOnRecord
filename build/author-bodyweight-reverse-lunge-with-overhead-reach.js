// Bodyweight Reverse Lunge with Overhead Reach: stand tall, arms at the sides; step the
// left foot back into a reverse lunge and, as you lower, reach both arms forward and up overhead, stretching the front of the
// rear hip; lower the arms as you drive up through the front heel and step back in. The right foot stays planted. Authored right leg working.
const M = require('./families/b7-32');
const { L } = M;
const { r1 } = L;

const LUNGE_MUSCLES = { target: ['quads_r', 'glute_max_r'], synergist: ['adductors_r', 'hamstrings_r', 'calves_r', 'ant_deltoid_r', 'ant_deltoid_l'], stabilizer: ['glute_med_r', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'upper_traps_r', 'upper_traps_l'], lengthened: ['hip_flexors_l'] };
const meta = M.meta({
  id: 'bodyweight-reverse-lunge-with-overhead-reach', name: 'Bodyweight Reverse Lunge with Overhead Reach', url: '',
  aliases: ['Reverse lunge with overhead reach', 'Rear lunge reach', 'Reverse lunge with arms overhead'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Shoulders', 'Core'], equipment: ['Body weight'],
  side: 'alternating', muscles: LUNGE_MUSCLES,
  notes: { quads_r: 'Front-leg knee extensors control the lowering and drive the return; the reverse lunge loads the knee less than the forward lunge (PMC4641539).', glute_max_r: 'Front-leg hip extensor, working hardest out of the bottom.', adductors_r: 'Adductor magnus assists hip extension.', hamstrings_r: 'Assist hip extension and steady the knee.', calves_r: 'Steady the front shin.', ant_deltoid: 'Lift the arms forward and overhead (body weight of the arms only).', glute_med_r: 'Keeps the pelvis level on the narrow base.', core: 'Keeps the ribs down so the reach comes from the shoulders, not an arched low back.', spinal_extensors: 'Hold the trunk tall under the raised arms.', upper_traps: 'Steady the shoulder blades as the arms rise.', hip_flexors_l: 'Rear-leg hip flexors are stretched at the bottom, more so with the arms overhead.' },
  breathing: { pattern: 'Inhale as you step back, lower and reach overhead; exhale as you drive up and bring the arms down.', cadence: 'About 1.8 s back and down, 1.6 s up and in' },
  rx: { reps: '8-12 per leg', progression: 'Hold a light plate or medicine ball overhead' },
  phases: [
    { id: 'setup', label: 'Stand tall', end: 0.8, cue: 'Stand tall, feet hip width, arms long at your sides.', w: 0.1 },
    { id: 'step', label: 'Step back', end: 1.6, breath: 'inhale', cue: 'Step the left foot straight back onto the ball of the foot as the arms start to lift.', w: 0.4 },
    { id: 'lower', label: 'Lower and reach', end: 2.6, breath: 'inhale', cue: 'Drop the back knee toward the floor and reach both arms overhead, ribs down.', w: 0.8 },
    { id: 'rise', label: 'Drive up, arms down', end: 4.5, breath: 'exhale', cue: 'Drive through the front heel, lower the arms and step back in.', w: 1 },
    { id: 'reset', label: 'Stand, reset', end: 6.0, cue: 'Stand tall; alternate legs.', w: 0.1 },
  ],
  mistakes: [['Arching the low back to reach', 'Brace and keep the ribs down; reach only as high as the shoulders allow.'], ['Front knee caving in', 'Keep the knee over the 2nd-3rd toe.'], ['Leaning forward under the arms', 'Keep the trunk upright, arms by the ears.'], ['Back knee slamming the floor', 'Lower under control and stop just above it.']],
  kin: [['Step length', 'About one leg length back (Song 2023)', ['song2023']], ['Front knee flexion', 'About 90 degrees at the bottom (clinical opinion)', []], ['Back knee', 'Just above the floor (clinical opinion)', []], ['Arm reach', 'Arms overhead, about 160-180 degrees of shoulder flexion (clinical opinion)', []], ['Trunk inclination', 'Upright to slightly forward (Farrokhi 2008)', ['farrokhi2008']], ['Tempo', 'Controlled, about 2 s down and 1.5 s up (clinical opinion)', []]],
  sources: ['lunge2015', 'park2016'],
  safety: { modify: ['Balance concerns: reach with one arm and hold a support with the other.', 'Shoulder pain: reach only to the height that is pain free.'], regressions: ['Rear lunge with hands on the hips.', 'Split squat with an overhead reach.'], progressions: ['Light plate overhead.', 'Deficit rear lunge with the reach.'] },
  act: { quads_r: [0.1, 0.9], glute_max_r: [0.08, 0.85], adductors_r: [0.06, 0.5], hamstrings_r: [0.06, 0.4], calves_r: [0.12, 0.35], ant_deltoid: [0.04, 0.4], glute_med_r: [0.1, 0.45], core: [0.15, 0.45], spinal_extensors: [0.1, 0.35], upper_traps: [0.06, 0.3] },
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_l', from: 0.8, to: 1.6, label: 'Step straight back' }, { id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.6, label: 'Arms reach overhead' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 100], label: 'Front knee about 90' }],
  checks: { stillJoints: ['ankle_r', 'toe_r'], plantedContacts: ['leg_r', 'ball_l', 'leg_l'], measure: { name: 'kneeFlexion', min: 85, max: 105 } },
});
// arms: hanging slightly forward (elev 8) to overhead (elev 168) with depth; the shoulder blades rotate up
const upper = (p, g) => M.armsFK(p, { plane: 84, elev: 8 + 160 * Math.min(1, g / 0.9), elbow: 6, wrist: { pron: 0, flex: 0, dev: 0 }, sc: { protract: r1(2 + 4 * g), elevate: r1(2 + 18 * g) } });
const { F, BACK, poses, keyframes } = M.rearLunge({ upper });
const ex = M.module_(meta, F.contacts, poses, keyframes);
const rep = F.report(ex), Wb = F.fk(poses.bottom), Ws = F.fk(poses.stand);
const set = M.setKin(ex);
set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `${-BACK} cm back between ankle centres`);
set('Front knee', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}° standing`); set('Front knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°`);
set('Back knee', 'setup', '–'); set('Back knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`);
set('Arm reach', 'setup', 'Arms hanging'); set('Arm reach', 'peak', `Shoulder elevation ≈${Math.round(poses.bottom.ch.shoulder_r.elev)}° (arms overhead)`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Ws))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}°`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', 'Step back 0.8 s, 1.0 s down, 0.3 s pause, 0.75 s up, step in 0.85 s');
console.log(`Bodyweight Reverse Lunge with Overhead Reach: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
