// Wide Squat Wall Supported: a
// bodyweight wide-stance (sumo) squat facing a wall with both palms resting on it at chest height for balance: feet wide,
// toes turned out, sit straight down between the heels until the thighs are about parallel, knees tracking over the toes,
// then stand. Feet and hands planted. Built on build/families/b8-65-squat.js through b8-65.js squatAuthor (wall hands as in
// author-narrow-lunge-with-wall-supported.js).
require('./families/b8-65').squatAuthor({
  id: 'wide-squat-wall-supported', name: 'Wide Squat Wall Supported', url: '',
  aliases: ['Wall-supported sumo squat', 'Wide stance squat holding a wall', 'Assisted wide squat'], bodyPart: 'Hips', secondary: ['Thighs'],
  equipment: ['Body weight', 'Wall'], mechanics: 'Compound (wide-stance squat with hand support)', camera: 'back',
  muscles: { target: ['glute_max*', 'adductors*', 'quads*'], synergist: ['hamstrings*', 'calves*'], stabilizer: ['glute_med*', 'core', 'spinal_extensors*'] },
  stanceNorm: 'Feet about 1.5-2 times shoulder width, toes out 30-40 degrees (clinical opinion)',
  stanceText: 'Ankle centres 56 cm apart (about 1.5 times shoulder width), toes out 30°; palms on the wall at chest height',
  setupCue: 'Face the wall, feet wide and toes out, palms resting on the wall at chest height.',
  lowerCue: 'Sit straight down between the heels, knees pushed out over the toes; the hands only steady you.',
  rx: ['2-3', '10-15', '2-0.4-1.2-0', '2-3 times a week', 'Lighter touch on the wall, then a free wide squat'],
  mistakes: [['Pulling on the wall', 'Keep the hands light; the legs do the work.'], ['Knees caving in', 'Push the knees out over the toes.'], ['Leaning into the wall', 'Sit straight down, chest up.'], ['Heels lifting', 'Keep the whole foot down.']],
  safety: { cautions: ['Hip or groin pain: narrow the stance and shorten the depth.'], regressions: ['Shallower squat.'], progressions: ['One hand on the wall.', 'Free wide squat, then goblet sumo squat.'] },
}, { stance: 28, toe: 30, kneeTop: 4, kneeBottom: 100, pitchBottom: -20, backBottom: -10, kneeOut: 1.5, spine: { l5: -2, t12: -1, t6: 1 }, arms: 'sides' }, { flex: 75, drop: 6 });
