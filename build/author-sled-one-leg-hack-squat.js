// Sled One Leg Hack Squat: single-leg squat on a
// plate-loaded hack squat sled (prop kind 'sled', type hack_squat). Back on the carriage pad reclined 30 degrees, shoulders
// under the pads, hands on the carriage handles; only the right foot stands on the platform, near the middle and a little
// high, toes out a little. The left leg is held up off the platform with the knee bent, riding just above the working thigh.
// The body slides down the rails without tipping while the right knee bends to about 90 degrees, then drives back up.
// Authored on the right leg. Family gear-g3lower.js hackAuthor via build/families/b8-06.js oneLegHack.
const F = require('./families/b8-06');
const ID = 'sled-one-leg-hack-squat';
F.meta({
  id: ID, name: 'Sled One Leg Hack Squat', base: 'sled-hack-squat', url: F.gv('videos', 14589, 'sled-one-leg-hack-squat'), uni: true,
  aliases: ['Single-leg hack squat', 'One-leg sled hack squat', 'Unilateral hack squat'], difficulty: 'Intermediate',
  equipment: ['Hack squat machine (plate-loaded sled)'], measure: { name: 'kneeFlexion', min: 82, max: 100 },
  set: { 'checks.plantedContacts': ['leg_r'], 'checks.stillJoints': ['ankle_r', 'toe_r'], 'exercise.safety.regressions': ['Two-leg sled hack squat.', 'Single-leg 45-degree leg press.'], 'exercise.safety.progressions': ['Pause at the bottom.', 'Slower lowering.'], 'exercise.mechanics': 'Compound (hip, knee and ankle), one leg' },
  cues: ['Back and hips flat on the pad, shoulders under the pads, hands on the handles. Right foot near the middle of the platform, toes out a little; lift the left foot off and hold the knee bent. Release the safety catches.',
    'Brace and bend the right knee: the carriage slides down the rails with you while the back stays on the pad, to about 90 degrees at the knee.',
    'Heel flat, knee in line with the toes, hips level; the free leg stays clear of the platform.',
    'Push the platform away through the whole right foot and drive the carriage back up; breathe out past the hardest part.',
    'Knee straight but not locked; do all reps, then switch legs, and turn the safety catches back in.'],
  mistakes: [['Hips twisting toward the free side', 'Keep both hips flat on the pad and use a lighter load.'], ['Heel lifting at the bottom', 'Place the foot a little higher on the platform.'], ['Knee caving in', 'Push the knee out over the toes.'], ['Pushing off with the free foot', 'Keep the free foot off the platform for the whole set.']],
});
F.oneLegHack(ID, { lean: 30, beta: 42, kBot: 90, pf: 10, stance: 6, toe: 8, lift: +(process.env.LIFT ?? 28), kneeL: +(process.env.KL ?? 95) });
