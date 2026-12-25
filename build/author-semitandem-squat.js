// Semitandem Squat: a bodyweight squat
// in the semi-tandem stance used in balance training: the feet close together with the right foot half a foot length
// ahead, so the heel of the front foot sits beside the big toe of the back foot; arms reach forward for balance; sit
// down to about 90-100 degrees of knee bend and stand up. Both feet planted. Authored right foot forward (the player
// mirrors). Built on build/families/b8-65-squat.js (squat.js with staggered feet) through b8-65.js squatAuthor.
require('./families/b8-65').squatAuthor({
  id: 'semitandem-squat', name: 'Semitandem Squat', url: '',
  aliases: ['Semi-tandem squat', 'Staggered-stance balance squat', 'Half-tandem squat'], laterality: 'Bilateral (authored right foot forward; switch the front foot)', side: 'right',
  mechanics: 'Compound (squat on a narrow staggered base)', secondary: ['Hips', 'Calves'],
  stanceNorm: 'Feet nearly together, front heel beside the back big toe (semi-tandem stance used in balance tests, clinical opinion)',
  stanceText: 'Ankle centres 14 cm apart side to side, right foot 12 cm ahead of the left, toes out 8°',
  setupCue: 'Stand with the feet close together, right heel beside the left big toe, arms forward.',
  rx: ['2-3', '8-12 per front foot', '2-0.4-1.2-0', '2-3 times a week', 'Deeper squat, then full tandem stance or eyes closed'],
  mistakes: [['Feet drifting apart', 'Keep the narrow semi-tandem stance; go less deep if you wobble.'], ['Knees caving in', 'Keep the knees over the toes.'], ['Heels lifting', 'Sit back with the whole foot down.'], ['Rushing', 'Lower slowly and pause at the bottom.']],
  safety: { cautions: ['Balance drill: stand near a wall or chair you can touch if needed.'], regressions: ['Feet side by side (bodyweight squat).', 'One hand on a support.'], progressions: ['Full tandem stance.', 'Slower lowering with a longer pause.'] },
}, { stance: 7, toe: 8, footDX: { r: 6, l: -6 }, kneeTop: 3, kneeBottom: 92, pitchBottom: -36, backBottom: -20, kneeOut: 1, spine: { l5: -3, t12: -2, t6: 1 }, arms: 'forward' });
