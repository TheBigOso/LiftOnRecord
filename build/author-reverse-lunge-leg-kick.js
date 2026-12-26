// Reverse Lunge (leg kick): stand tall, hands on the hips; step the left foot
// back into a reverse lunge, drive up through the front heel and swing the left leg straight through into a controlled
// front kick (hip about 65 degrees, knee straight), then lower it and set it down beside the right. The right foot stays
// planted the whole loop. Authored right leg working.
const M = require('./families/b7-32');
const { L } = M;
const { r1 } = L;

const LUNGE_MUSCLES = { target: ['quads_r', 'glute_max_r'], synergist: ['adductors_r', 'hamstrings_r', 'calves_r', 'hip_flexors_l', 'quads_l'], stabilizer: ['glute_med_r', 'core', 'spinal_extensors_r', 'spinal_extensors_l'], lengthened: ['hamstrings_l'] };
const meta = M.meta({
  id: 'reverse-lunge-leg-kick', name: 'Reverse Lunge (leg kick)', url: '',
  aliases: ['Reverse lunge to front kick', 'Rear lunge kick'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Hip flexors', 'Core'], equipment: ['Body weight'],
  side: 'alternating', muscles: LUNGE_MUSCLES,
  notes: { quads_r: 'Front-leg knee extensors control the lowering and drive the return; the reverse lunge loads the knee less than the forward lunge (PMC4641539).', glute_max_r: 'Front-leg hip extensor, working hardest out of the bottom.', adductors_r: 'Adductor magnus assists hip extension.', hamstrings_r: 'Assist hip extension and steady the knee.', calves_r: 'Steady the front shin.', hip_flexors_l: 'Swing the left leg through and up into the kick.', quads_l: 'Rectus femoris flexes the hip and holds the kicking knee straight.', hamstrings_l: 'Lengthen at the top of the kick.', glute_med_r: 'Keeps the pelvis level on the narrow base.', core: 'Keeps the pelvis from tucking under as the leg kicks.', spinal_extensors: 'Keep the trunk tall over the standing leg.', glute_med_r: 'Keeps the pelvis level on the single standing leg during the kick.' },
  breathing: { pattern: 'Inhale as you step back and lower; exhale as you drive up and kick.', cadence: 'About 1.8 s back and down, 1 s up, 1.3 s kick and set down' },
  rx: { reps: '8-12 per leg', progression: 'Kick higher, then add a light ankle weight' },
  phases: [
    { id: 'setup', label: 'Stand tall', end: 0.8, cue: 'Stand tall, feet hip width, hands on the hips.', w: 0.1 },
    { id: 'step', label: 'Step back', end: 1.6, breath: 'inhale', cue: 'Step the left foot straight back onto the ball of the foot.', w: 0.4 },
    { id: 'lower', label: 'Lower', end: 2.6, breath: 'inhale', cue: 'Drop the back knee toward the floor, front knee over the foot.', w: 0.8 },
    { id: 'rise', label: 'Drive up', end: 3.85, breath: 'exhale', cue: 'Drive through the front heel to stand on the right leg.', w: 1 },
    { id: 'kick', label: 'Front kick', end: 5.3, breath: 'exhale', cue: 'Swing the left leg straight through and kick to about hip height, then set it down.', w: 0.7 },
    { id: 'reset', label: 'Stand, reset', end: 6.4, cue: 'Stand tall; alternate legs.', w: 0.1 },
  ],
  mistakes: [['Leaning far back to kick higher', 'Keep the trunk tall; kick only as high as you can with a straight back.'], ['Front knee caving in', 'Keep the knee over the 2nd-3rd toe.'], ['Flinging the leg', 'Kick with control and lower the leg slowly.'], ['Back knee slamming the floor', 'Lower under control and stop just above it.']],
  kin: [['Step length', 'About one leg length back (Song 2023)', ['song2023']], ['Front knee flexion', 'About 90 degrees at the bottom (clinical opinion)', []], ['Back knee', 'Just above the floor (clinical opinion)', []], ['Kick', 'Straight-leg kick to about hip height (clinical opinion)', []], ['Trunk inclination', 'Upright to slightly forward (Farrokhi 2008)', ['farrokhi2008']], ['Tempo', 'Controlled, about 2 s down and 1.5 s up (clinical opinion)', []]],
  sources: ['lunge2015', 'park2016'],
  safety: { modify: ['Balance concerns: hold a support with one hand during the kick.', 'Tight hamstrings: kick lower or with a slightly bent knee.'], regressions: ['Rear lunge with a knee drive instead of a kick.', 'Rear lunge.'], progressions: ['Higher, slower kick.', 'Light ankle weight.'] },
  act: { quads_r: [0.1, 0.9], glute_max_r: [0.08, 0.85], adductors_r: [0.06, 0.5], hamstrings_r: [0.06, 0.4], calves_r: [0.12, 0.4], hip_flexors_l: [0.05, 0.5], quads_l: [0.08, 0.4], glute_med_r: [0.1, 0.55], core: [0.15, 0.45], spinal_extensors: [0.1, 0.35] },
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_l', from: 0.8, to: 1.6, label: 'Step straight back' }, { id: 'kickPath', kind: 'path', joint: 'ankle_l', from: 3.85, to: 4.5, label: 'Left leg swings into the kick' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 100], label: 'Front knee about 90' }],
  checks: { stillJoints: ['ankle_r', 'toe_r'], plantedContacts: ['leg_r', 'ball_l', 'leg_l'], measure: { name: 'kneeFlexion', min: 85, max: 105 } },
});
const { F, BACK, poses, keyframes } = M.rearLunge({ arms: 'hips', kick: true });
const ex = M.module_(meta, F.contacts, poses, keyframes);
const rep = F.report(ex), Wb = F.fk(poses.bottom), Ws = F.fk(poses.stand);
const set = M.setKin(ex);
set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `${-BACK} cm back between ankle centres`);
set('Front knee', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}° standing`); set('Front knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°`);
set('Back knee', 'setup', '–'); set('Back knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`);
const Wk = F.fk(poses.kick);
set('Kick', 'setup', 'Left foot on the floor'); set('Kick', 'peak', `Left hip ≈${Math.round(poses.kick.ch.hip_l.flex)}°, knee ≈${Math.round(F.kneeOf(Wk, 'l'))}°, ankle ${r1(Wk.ankle_l.p[1])} cm up`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Ws))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}°`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', 'Step back 0.8 s, 1.0 s down, 0.3 s pause, 0.75 s up, kick 0.85 s, set down 0.8 s');
console.log(`Reverse Lunge (leg kick): wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
