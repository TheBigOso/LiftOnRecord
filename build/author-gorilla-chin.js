// Gorilla Chin: underhand grip
// about shoulder width on a free-standing pull-up bar. From a dead hang with straight legs, pull up and at the same time
// draw both knees up toward the chest (hips to about 110 degrees, knees tucked), chin over the bar with the knees high at
// the top; lower the body and the legs together back to a straight-leg hang. Bilateral. Hands planted (b6-15 hang via
// families/b7-22 hangSet; chin-up keys with the legs tucking as the body rises).
const F = require('./families/b7-22');
const { B, PULL } = F;

const ID = 'gorilla-chin';
const meta = F.meta({
  id: ID, name: 'Gorilla Chin', url: '',
  aliases: ['Gorilla chin-up', 'Chin-up with knee tuck', 'Knee-tuck chin-up'], bodyPart: 'Abdominals, back (lats) and arms (biceps)', secondary: ['Back (lats)', 'Arms (biceps, forearms)', 'Hip flexors'],
  equipment: ['Pull-up bar'], difficulty: 'Advanced', mechanics: 'Compound (shoulder extension, elbow flexion, hip and trunk flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: [...F.both('lats', 'biceps', 'hip_flexors'), 'core'], synergist: F.both('rhomboids_midtrap', 'post_deltoid', 'pec', 'forearm_flexors', 'obliques'), stabilizer: F.both('triceps', 'infraspinatus', 'serratus'), lengthened: [] },
  notes: Object.assign({}, PULL.notes, F.notes2({ hip_flexors: 'Draw the knees up to the chest as you pull (clinical opinion).', core: 'Curls the pelvis up with the knees and stops the swing (Youdas 2010).', obliques: 'Help curl the pelvis up (clinical opinion).' })),
  breathing: { pattern: 'Breathe out as you pull and tuck, breathe in as you lower.', cadence: 'About 1 s up, 2 s down' },
  rx: { sets: '3-4', reps: '5-10', tempo: '1-1-2-0', rest: '90-120 s', load: 'Bodyweight', progression: 'More reps, then straight legs to the bar' },
  phases: PULL.phases('Pull and drive both knees up toward the chest together.', 'Chin over the bar, knees high.'),
  mistakes: [['Swinging the legs up', 'Lift the knees under control; no kip.'], ['Knees stop low', 'Bring the thighs past horizontal at the top.'], ['Dropping fast', 'Lower the body and legs together under control.'], ['Half reps', 'Straight arms and legs at the bottom.']],
  kin: [...PULL.kin('Underhand, about shoulder width (clinical opinion)').slice(0, 3), ['Hip flexion', 'About 0 degrees in the hang to 100-120 degrees at the top (clinical opinion)', []], ['Tempo', 'About 1 s up, 2 s down (clinical opinion)', []]],
  safety: Object.assign(PULL.safety(['Low-back pain: smaller knee drive (clinical opinion).']), { modify: ['Chin-up with a smaller knee lift.'], regressions: ['Chin-up plus a separate hanging knee raise.'], progressions: ['Hold the tuck for the whole set.'] }),
  act: Object.assign({}, PULL.act, F.act2({ hip_flexors: [0.15, 0.7], core: [0.2, 0.75], obliques: [0.15, 0.45], biceps: [0.1, 0.8] })),
  cite: ['youdas2010'],
  guides: [{ id: 'knee', kind: 'path', joint: 'knee_r', from: 1.1, to: 2.2, label: 'Knees drive up' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const GZ = 17;
const Hh = F.hangSet({ barH: 212, grip: { r: [0, GZ], l: [0, -GZ] }, rot: B.GRIPS.under(2), pole: { r: [1, -0.3, 0.45], l: [1, -0.3, -0.45] }, plane: [45, 75] });
const K = B.pullKeys({ topFlex: 142, topPitch: 4 });
const LEGS = { hang: [2, 8, -25], scap: [10, 18, -25], m1: [42, 55, -28], m2: [78, 95, -30], m3: [98, 112, -30], top: [110, 120, -30] };
for (const [n, k] of Object.entries(K)) { k.legs = B.legs(...LEGS[n]); k.clear = { dir: [-0.5, 0], min: 4 }; }
F.pullRun(ID, meta, Hh, K, PULL.seq, {
  gripText: `Underhand, grip points ${2 * GZ} cm apart`,
  kin: ({ set }) => { set('Hip flexion', 'setup', `${LEGS.hang[0]}° in the hang, legs straight`); set('Hip flexion', 'peak', `${LEGS.top[0]}° with the knees bent ${LEGS.top[1]}° at the top`); set('Tempo', 'setup', 'Hang 0.8 s, set 0.3 s'); set('Tempo', 'peak', '1.1 s up, 0.4 s hold, 2 s down'); },
});
