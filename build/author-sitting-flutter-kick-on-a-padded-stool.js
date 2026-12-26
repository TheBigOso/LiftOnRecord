// Sitting Flutter Kick on a padded stool:
// seated on the front half of a padded stool, leaning back about 30
// degrees on the hands gripping the stool edges behind the hips, both legs long and hovering. Flutter the straight legs
// in small, quick, alternating up-and-down kicks (about a foot's height apart) while the trunk stays still in the lean.
// Two kicks per leg in one loop. Built on the b8-51 stool base (hands planted on the stool top every key). Bilateral,
// alternating.
const F = require('./families/b8-51');
const { H33, L, r1 } = F;
const ID = 'sitting-flutter-kick-on-a-padded-stool';
const m = F.meta({
  id: ID, name: 'Sitting Flutter Kick on a padded stool', url: '',
  aliases: ['Seated flutter kicks on a stool', 'Stool flutter kicks', 'Seated leaning flutter kick'],
  bodyPart: 'Waist (abdominals, hip flexors)', secondary: ['Hips (hip flexors)', 'Thighs (quadriceps)'], equipment: ['Padded stool'], difficulty: 'Beginner',
  mechanics: 'Isolation (alternating hip flexion; isometric trunk)', plane: 'Sagittal', laterality: 'Bilateral, alternating', side: 'bilateral',
  muscles: { target: ['iliopsoas*', 'rectus_abdominis'], synergist: ['rectus_femoris*', 'quads*'], stabilizer: ['core', 'obliques*', 'triceps*'] },
  notes: { iliopsoas: 'Lifts each straight leg in turn (Andersson 1997).', rectus_abdominis: 'Holds the pelvis and trunk still against the moving legs (clinical opinion).', quads: 'Keep the knees straight.' },
  breathing: ['Breathe steadily; do not hold the breath.', 'About 0.5 s per kick'],
  rx: ['2-4', '20-40 kicks (or 20-40 s)', 'Quick, controlled kicks', '2-3 times a week', 'Longer sets or bigger kicks.'],
  phases: [['setup', 'Lean back, legs long', 0, 0.5, 'natural', 0.5, 'Sit near the front of the stool, lean back on the hands, both legs long and hovering.'],
    ['kick1', 'Kick, kick', 0.5, 1.5, 'exhale', 0.9, 'Flutter the straight legs in small, quick, alternating kicks.'],
    ['kick2', 'Keep kicking', 1.5, 2.5, 'inhale', 0.9, 'Keep the trunk still and the knees straight.'],
    ['reset', 'Hover', 2.5, 3.0, 'natural', 0.5, 'Legs back level; keep going.']],
  mistakes: [['Bending the knees', 'Keep the legs long.'], ['Rocking the trunk', 'Hold the lean still on the hands.'], ['Kicks too big', 'Keep them small and quick.'], ['Holding the breath', 'Breathe steadily.']],
  kin: [['Hip flexion', 'Small alternating kicks about a foot apart (common coaching)', ['andersson1997']], ['Trunk lean', 'Still, leaning back on the hands', []], ['Knees', 'Straight', []], ['Tempo', 'Quick (clinical opinion)', []]],
  sources: ['andersson1997', 'mcgill1998'],
  safety: { cautions: ['Low-back pain: higher legs, bigger lean, smaller kicks.'], modify: ['Bend the knees a little.'], regressions: ['Alternate single-leg raises.'], progressions: ['Ankle weights.', 'Longer sets.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' } }, planted: ['arm_r', 'arm_l'], still: ['pelvis', 'neck_c7'], measure: 'hipFlexion',
});
const leg = (th) => ({ th, knee: 4, abd: 7, rot: -4, ankle: -28 });
const B = { lean: 30, spine: 4 };
const K = { level: { ...B, r: leg(10), l: leg(10) }, rUp: { ...B, r: leg(22), l: leg(0) }, lUp: { ...B, r: leg(0), l: leg(22) } };
const list = [[0, 'level'], [0.5, 'level'], [0.75, 'rUp'], [1.25, 'lUp'], [1.75, 'rUp'], [2.25, 'lUp'], [2.5, 'level'], [3.0, 'level']];
F.stoolEx(m, K, list, { kin: (ex, P, S) => {
  H33.kin(ex, { 'Hip flexion': [H33.deg(P.level.ch.hip_r.flex), `${H33.deg(P.rUp.ch.hip_r.flex)} up / ${H33.deg(P.rUp.ch.hip_l.flex)} down (22 degrees between the legs)`],
    'Trunk lean': [`${H33.deg(F.G.trunkLean(L.fk(P.level, S.contacts)))} back`, 'Unchanged'], Knees: [H33.deg(P.level.ch.knee_r.flex), 'Unchanged'], Tempo: ['0.5 s set', '0.5 s per kick, 4 kicks'] });
} });
