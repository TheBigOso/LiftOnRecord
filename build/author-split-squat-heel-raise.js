// Split Squat Heel Raise: split stance, right foot forward, left foot back on
// its ball, hands on the hips. Lower into the split squat, and at the bottom raise the front heel (the front foot rolls up
// onto its ball while the pelvis holds its height), lower the heel, then stand back up. Both feet stay in place (the front
// foot rolls about the ball of the foot). Authored right leg in front (the player mirrors).
const M = require('./families/b7-32');
const { L } = M;
const { r1, clone } = L;
const { makeSingle } = require('./families/single');

const meta = M.meta({
  id: 'split-squat-heel-raise', name: 'Split Squat Heel Raise', url: '',
  aliases: ['Split squat with calf raise', 'Lunge hold heel raise'], bodyPart: 'Thighs (quadriceps)', secondary: ['Calves', 'Hips (glutes)'], equipment: ['Body weight'],
  muscles: { target: ['quads_r', 'calves_r'], synergist: ['glute_max_r', 'adductors_r', 'hamstrings_r'], stabilizer: ['glute_med_r', 'core', 'calves_l'], lengthened: ['hip_flexors_l'] },
  notes: { quads_r: 'Hold the bent front knee through the whole set (clinical opinion).', calves_r: 'Raise the front heel with the knee bent, which shifts more of the work to soleus (Hébert-Losier 2012).', glute_max_r: 'Front-leg hip extensor in the squat.', adductors_r: 'Assist hip extension.', hamstrings_r: 'Steady the front knee.', glute_med_r: 'Keeps the pelvis level and the knee over the toes.', core: 'Keeps the trunk tall.', calves_l: 'The back calf holds the heel up.', hip_flexors_l: 'Rear-leg hip flexors lengthen at the bottom.' },
  breathing: { pattern: 'Inhale as you lower, exhale as you raise the heel; inhale as it lowers, exhale as you stand.', cadence: 'About 1.5 s down, 1.6 s heel up and down, 1.2 s up' },
  rx: { reps: '8-12 per leg', progression: 'Hold dumbbells, or pause 2 s with the heel up' },
  phases: [
    { id: 'setup', label: 'Split stance', end: 0.8, cue: 'Stand in a long split stance, right foot forward, left heel up, hands on the hips.', w: 0.15 },
    { id: 'lower', label: 'Lower', end: 2.2, breath: 'inhale', cue: 'Lower until the front knee is about 90 degrees and the back knee is just above the floor.', w: 0.65 },
    { id: 'raise', label: 'Front heel up', end: 3.0, breath: 'exhale', cue: 'Hold the depth and raise the front heel, pressing through the ball of the foot.', w: 1 },
    { id: 'heel', label: 'Heel down', end: 3.8, breath: 'inhale', cue: 'Lower the heel slowly back to the floor.', w: 0.8 },
    { id: 'rise', label: 'Stand up', end: 5.0, breath: 'exhale', cue: 'Drive through the front foot back to the top.', w: 0.5 },
    { id: 'reset', label: 'Reset', end: 5.8, cue: 'Stay in the split stance; repeat, then switch legs.', w: 0.15 },
  ],
  mistakes: [['Rising out of the squat as the heel lifts', 'Keep the hips at the same height; only the heel moves.'], ['Rolling to the outside of the foot', 'Push through the big toe.'], ['Front knee caving in', 'Keep the knee over the 2nd-3rd toe.'], ['Leaning forward', 'Stay tall over the hips.']],
  kin: [['Stance length', 'About one leg length between the feet (Song 2023)', ['song2023']], ['Front knee flexion', 'About 90 degrees at the bottom (clinical opinion)', []], ['Front heel', 'Heel raised a few cm at the bottom; bent-knee heel raises bias soleus (Hébert-Losier 2012)', ['heberlosier2012']], ['Back knee', 'Just above the floor (clinical opinion)', []], ['Tempo', 'Controlled, short pause with the heel up (clinical opinion)', []]],
  safety: { modify: ['Balance concerns: hold a wall or chair with one hand.', 'Knee pain: shorten the depth.'], regressions: ['Split squat without the heel raise.', 'Standing calf raise.'], progressions: ['Hold dumbbells.', 'Longer pause with the heel up.'] },
  act: { quads_r: [0.15, 0.85], calves_r: [0.12, 0.85], glute_max_r: [0.1, 0.6], adductors_r: [0.06, 0.4], hamstrings_r: [0.06, 0.35], glute_med_r: [0.1, 0.45], core: [0.15, 0.35], calves_l: [0.15, 0.3] },
  guides: [{ id: 'heelPath', kind: 'path', joint: 'ankle_r', from: 2.2, to: 3.0, label: 'Front heel rises' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 100], label: 'Front knee about 90' }],
  checks: { stillJoints: ['toe_l'], plantedContacts: ['leg_r', 'ball_l'], measure: { name: 'kneeFlexion', min: 85, max: 110 } },
});

const F = makeSingle({ toe: 6, half: 9 });
const FRONT = 40, BACK = -40;
const S = F.split('r', FRONT, BACK, { kneeTop: 20 });
const P = (s) => F.pose(Object.assign(clone(s), { arms: F.handsOnHips }));
const roll = (pitch) => Object.assign(clone(S.bottom), { feet: { r: { c: 'roll', pitch, ballX: FRONT + F.BALL_X, z: 9 }, l: S.bottom.feet.l } });
const poses = { top: P(S.top), d33: P(S.at(0.33)), d66: P(S.at(0.66)), bottom: P(S.bottom), h10: P(roll(10)), h20: P(roll(20)), h30: P(roll(30)), r50: P(S.at(0.5)) };
const keyframes = [{ t: 0, pose: 'top' }, { t: 0.8, pose: 'top' }, { t: 1.3, pose: 'd33' }, { t: 1.75, pose: 'd66' }, { t: 2.2, pose: 'bottom' },
  { t: 2.45, pose: 'h10' }, { t: 2.7, pose: 'h20' }, { t: 2.95, pose: 'h30' }, { t: 3.15, pose: 'h30' }, { t: 3.35, pose: 'h20' }, { t: 3.6, pose: 'h10' }, { t: 3.8, pose: 'bottom' },
  { t: 4.4, pose: 'r50' }, { t: 5.0, pose: 'top' }, { t: 5.8, pose: 'top' }];
const ex = M.module_(meta, F.contacts, poses, keyframes);
const rep = F.report(ex), Wt = F.fk(poses.top), Wb = F.fk(poses.bottom), Wh = F.fk(poses.h30);
const set = M.setKin(ex);
set('Stance length', 'setup', `${FRONT - BACK} cm between ankle centres`); set('Stance length', 'peak', 'Unchanged');
set('Front knee', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Front knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}° (≈${Math.round(F.kneeOf(Wh, 'r'))}° with the heel up)`);
set('Front heel', 'setup', 'Flat'); set('Front heel', 'peak', `Foot rolled 30° onto the ball, ankle ${r1(Wh.ankle_r.p[1] - Wb.ankle_r.p[1])} cm higher`);
set('Back knee', 'setup', `≈${Math.round(F.kneeOf(Wt, 'l'))}°`); set('Back knee', 'peak', `${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`);
set('Tempo', 'setup', 'Hold 0.8 s'); set('Tempo', 'peak', '1.4 s down, 0.75 s heel up, 0.2 s hold, 0.65 s down, 1.2 s up');
console.log(`Split Squat Heel Raise: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
