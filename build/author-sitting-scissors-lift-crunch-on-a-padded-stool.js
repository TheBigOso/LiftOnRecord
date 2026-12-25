// Sitting Scissors Lift Crunch on a padded stool:
// seated on the front half of a padded stool, leaning back on
// the hands gripping the stool edges behind the hips, both legs long and hovering. Scissor the straight legs vertically:
// lift the right leg high while the left lowers, curling the trunk a little forward as the leg rises, then switch so the
// left lifts and the right lowers. The legs stay straight and apart enough not to brush. Both sides in one loop. Built
// on the b8-51 stool base (hands planted on the stool top every key). Bilateral, alternating.
const F = require('./families/b8-51');
const { H33, L, r1 } = F;
const ID = 'sitting-scissors-lift-crunch-on-a-padded-stool';
const m = F.meta({
  id: ID, name: 'Sitting Scissors Lift Crunch on a padded stool', url: '',
  aliases: ['Seated scissor lift on a stool', 'Seated scissors crunch', 'Stool scissor kicks'],
  bodyPart: 'Waist (abdominals, hip flexors)', secondary: ['Hips (hip flexors)', 'Thighs (quadriceps)'], equipment: ['Padded stool'], difficulty: 'Intermediate',
  mechanics: 'Compound (alternating hip flexion with a trunk curl)', plane: 'Sagittal', laterality: 'Bilateral, alternating', side: 'bilateral',
  muscles: { target: ['rectus_abdominis', 'iliopsoas*'], synergist: ['rectus_femoris*', 'obliques*', 'quads*'], stabilizer: ['core', 'triceps*', 'post_deltoid*'] },
  notes: { rectus_abdominis: 'Curls the trunk toward the rising leg and holds the pelvis (clinical opinion).', iliopsoas: 'Lifts the straight leg.', rectus_femoris: 'Flexes the hip and keeps the knee straight.', quads: 'Keep the knees locked.' },
  breathing: ['Exhale as each leg lifts, inhale as the legs switch.', 'About 0.9 s per lift'],
  rx: ['2-4', '10-20 per leg', 'Controlled', '2-3 times a week', 'Higher lifts or a slower tempo.'],
  phases: [['setup', 'Lean back, legs long', 0, 0.6, 'natural', 0.35, 'Sit near the front of the stool, lean back on the hands, both legs long and hovering.'],
    ['liftR', 'Right leg up', 0.6, 1.5, 'exhale', 1, 'Lift the straight right leg high as the left lowers; curl the trunk forward a little.'],
    ['switchL', 'Switch: left leg up', 1.5, 2.6, 'exhale', 1, 'Switch: the left leg lifts, the right lowers.'],
    ['back', 'Legs together', 2.6, 3.3, 'inhale', 0.5, 'Bring both legs back to the hover.'],
    ['reset', 'Reset', 3.3, 3.8, 'natural', 0.35, 'Stay in the lean; keep alternating.']],
  mistakes: [['Bending the knees', 'Keep both legs straight.'], ['Feet touching down', 'Keep the lower leg hovering.'], ['Collapsing the chest', 'Lean back on the hands with the chest open.'], ['Rushing', 'Lift and lower under control.']],
  kin: [['Hip flexion', 'Rising leg lifted high, the other low (common coaching)', []], ['Trunk lean', 'Leaning back on the hands, curling slightly forward on each lift', []], ['Knees', 'Straight', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['escamilla2006', 'andersson1997'],
  safety: { cautions: ['Low-back pain: smaller range and a bigger lean on the hands.'], modify: ['Bend the knees a little to shorten the lever.'], regressions: ['Single-leg raises with the other foot down.'], progressions: ['Ankle weights.', 'Slower tempo.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' } }, planted: ['arm_r', 'arm_l'], still: [], measure: 'hipFlexion',
});
const leg = (th, abd = 7) => ({ th, knee: 4, abd, rot: -4, ankle: -25 });
const K = {
  hover: { lean: 32, spine: 4, r: leg(8), l: leg(8) },
  rMid: { lean: 28, spine: 9, r: leg(22), l: leg(2) },
  rUp: { lean: 24, spine: 14, neck: 16, r: leg(42, 8), l: leg(-3) },
  lMid: { lean: 28, spine: 9, r: leg(2), l: leg(22) },
  lUp: { lean: 24, spine: 14, neck: 16, r: leg(-3), l: leg(42, 8) },
  mid: { lean: 30, spine: 6, r: leg(14), l: leg(14) },
};
const list = [[0, 'hover'], [0.6, 'hover'], [1.05, 'rMid'], [1.5, 'rUp'], [1.75, 'rUp'], [2.05, 'mid'], [2.35, 'lMid'], [2.6, 'lUp'], [2.85, 'lUp'], [3.3, 'hover'], [3.8, 'hover']];
F.stoolEx(m, K, list, { kin: (ex, P, S) => {
  const Wu = L.fk(P.rUp, S.contacts);
  H33.kin(ex, { 'Hip flexion': [H33.deg(P.hover.ch.hip_r.flex), `${H33.deg(P.rUp.ch.hip_r.flex)} up, ${H33.deg(P.rUp.ch.hip_l.flex)} down`],
    'Trunk lean': [`${H33.deg(F.G.trunkLean(L.fk(P.hover, S.contacts)))} back`, `${H33.deg(F.G.trunkLean(Wu))} at each lift`], Knees: [H33.deg(P.hover.ch.knee_r.flex), 'Unchanged'], Tempo: ['0.6 s set', '0.9 s per lift, 0.7 s back together'] });
} });
