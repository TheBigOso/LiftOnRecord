// Deep Knee Bend: the classic calisthenic deep knee bend. Stand tall with the
// feet close together and the arms straight out in front; rise onto the balls of the feet, then, staying up on the toes
// with the trunk upright, bend the knees fully until the hips are close to the heels; rise back up and lower the heels.
// The feet roll about the balls of the feet in place. Bilateral.
const M = require('./families/b7-32');
const { L } = M;
const { r1 } = L;
const { makeSingle, com } = require('./families/single');

const meta = M.meta({
  id: 'deep-knee-bend', name: 'Deep Knee Bend', url: '',
  aliases: ['Deep knee bend on the toes', 'Heels-up deep squat'], bodyPart: 'Thighs (quadriceps)', secondary: ['Calves', 'Hips (glutes)'], equipment: ['Body weight'], difficulty: 'Intermediate',
  side: 'bilateral',
  muscles: { target: ['quads_r', 'quads_l'], synergist: ['glute_max_r', 'glute_max_l', 'calves_r', 'calves_l'], stabilizer: ['core', 'adductors_r', 'adductors_l', 'spinal_extensors_r', 'spinal_extensors_l', 'ant_deltoid_r', 'ant_deltoid_l'] },
  notes: { quads: 'Knee extensors work through the full range with the trunk upright.', glute_max: 'Hip extensors help out of the bottom.', calves: 'Hold the heels up the whole time (plantar flexors under constant load).', core: 'Keeps the trunk upright over the small base.', adductors: 'Keep the knees tracking together over the toes.', spinal_extensors: 'Hold the trunk tall.', ant_deltoid: 'Hold the arms out in front for balance.' },
  breathing: { pattern: 'Inhale as you bend, exhale as you rise.', cadence: 'About 1 s up on the toes, 2 s down, 1.5 s up, 1 s heels down' },
  rx: { reps: '8-15', progression: 'Slower lowering and a pause at the bottom' },
  phases: [
    { id: 'setup', label: 'Stand tall', end: 0.8, cue: 'Stand tall, feet close together, arms straight out in front.', w: 0.1 },
    { id: 'toes', label: 'Rise onto the toes', end: 1.6, breath: 'inhale', cue: 'Rise onto the balls of the feet.', w: 0.35 },
    { id: 'lower', label: 'Bend the knees', end: 3.4, breath: 'inhale', cue: 'Stay on the toes, trunk upright, and bend the knees until the hips are near the heels.', w: 0.8 },
    { id: 'rise', label: 'Rise', end: 5.0, breath: 'exhale', cue: 'Drive up through the balls of the feet to straight legs.', w: 1 },
    { id: 'heels', label: 'Heels down', end: 5.8, cue: 'Lower the heels and reset.', w: 0.25 },
    { id: 'reset', label: 'Reset', end: 6.4, cue: 'Stand tall; repeat.', w: 0.1 },
  ],
  mistakes: [['Heels dropping at the bottom', 'Stay on the balls of the feet the whole way.'], ['Leaning forward', 'Keep the chest up and the arms level.'], ['Bouncing at the bottom', 'Lower under control and pause briefly.'], ['Knees drifting apart unevenly', 'Keep the knees over the toes.']],
  kin: [['Knee flexion', 'Full knee bend, about 130-145 degrees (clinical opinion)', []], ['Heels', 'Raised on the balls of the feet throughout (clinical opinion)', []], ['Trunk inclination', 'Upright (clinical opinion)', []], ['Tempo', 'Controlled, about 2 s down (clinical opinion)', []]],
  sources: ['straub2024'],
  safety: { cautions: ['Deep knee bends put high load on the knees; skip them with knee pain or recent knee injury.'], modify: ['Bend only to about 90 degrees.', 'Hold a support with one hand.'], regressions: ['Bodyweight squat with the heels down.', 'Half squat on the toes.'], progressions: ['Pause at the bottom.', 'Slow 3 s lowering.'] },
  act: { quads: [0.1, 0.85], glute_max: [0.06, 0.55], calves: [0.15, 0.55], core: [0.12, 0.35], adductors: [0.06, 0.3], spinal_extensors: [0.1, 0.3], ant_deltoid: [0.15, 0.25] },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [130, 145], label: 'Full knee bend' }],
  checks: { stillJoints: [], plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 125, max: 145 } },
});

const F = makeSingle({ toe: 6, half: 6 });
const arms = (p) => M.armsFK(p, { plane: 84, elev: 84, elbow: 6, sc: { protract: 8, elevate: 4 } });
const KB = +(process.env.KB || 138), HB = +(process.env.HB || 40);
const key = (knee, heel, pitch, comX, spine) => M.squatKey(F, { knee, heel, pitch, comX, spine, arms, half: 6 });
const poses = {
  stand: key(4, 0, 0, 3), toe14: key(4, 14, 0, 8), toe28: key(4, 28, 0, 11),
  b40: key(40, 30, -4, 11, { l5: -1, t12: 0, t6: 1 }), b80: key(80, 33, -8, 11, { l5: -2, t12: 0, t6: 2 }), b115: key(115, 37, -12, 10, { l5: -3, t12: 0, t6: 2 }),
  bottom: key(KB, HB, -14, 10, { l5: -3, t12: 0, t6: 2 }), settle: key(KB - 2, HB, -14, 10, { l5: -3, t12: 0, t6: 2 }),
};
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.2, pose: 'toe14' }, { t: 1.6, pose: 'toe28' }, { t: 2.1, pose: 'b40' }, { t: 2.6, pose: 'b80' }, { t: 3.0, pose: 'b115' },
  { t: 3.4, pose: 'bottom' }, { t: 3.55, pose: 'settle' }, { t: 3.7, pose: 'bottom' }, { t: 4.15, pose: 'b115' }, { t: 4.55, pose: 'b80' }, { t: 4.8, pose: 'b40' }, { t: 5.0, pose: 'toe28' },
  { t: 5.4, pose: 'toe14' }, { t: 5.8, pose: 'stand' }, { t: 6.4, pose: 'stand' }];
const ex = M.module_(meta, F.contacts, poses, keyframes);
const rep = F.report(ex), Wb = F.fk(poses.bottom), Ws = F.fk(poses.stand);
const set = M.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°, hips ${r1(Wb.pelvis.p[1])} cm up`);
set('Heels', 'setup', 'Flat, then up 28° on the balls of the feet'); set('Heels', 'peak', `Foot ${HB}° heel-up at the bottom`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Ws))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}°`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '0.8 s onto the toes, 1.8 s down, 0.3 s pause, 1.3 s up, 0.8 s heels down');
console.log(`Deep Knee Bend: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} comB ${com(Wb).map(r1)} rootB ${poses.bottom.root.pos}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
