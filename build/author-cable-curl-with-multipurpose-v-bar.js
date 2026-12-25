// Cable Curl with Multipurpose V bar: standing
// tall facing a low pulley holding a V-handle (drawn with the cable 'bar' attachment, 20 cm, grip points 16 cm apart as
// in build/families/b6-08.js VBAR) with the palms turned up and in (about 50 degrees from fully supinated, the angle of
// the V's grips), feet hip width, knees soft. Upper arms held still at the sides; the elbows bend from the handle in
// front of the thighs to about 130 degrees and return. Bilateral. Family build/families/b8-03.js standCurl; meta from
// the cable arm-blaster curl (b7-01 metaFrom).
const B7 = require('./families/b7-01');
const meta = B7.metaFrom({
  id: 'cable-curl-with-multipurpose-v-bar', name: 'Cable Curl with Multipurpose V bar', base: 'cable-biceps-curl-with-arm-blaster',
  url: '',
  aliases: ['V-bar cable curl', 'Cable V-handle curl', 'Standing cable curl with a V-bar'],
  cues: ['Stand tall facing a low pulley, feet hip width, knees soft. Hold the V-bar with the palms angled up and in; arms long, elbows at the sides.',
    'Breathe out and curl the handle up toward the upper chest by bending only the elbows.',
    'Squeeze at the top without letting the elbows drift forward.',
    'Breathe in and lower slowly until the arms are long again.',
    'Brief pause with the handle in front of the thighs, cable taut.'],
  mistakes: [['Elbows drifting forward at the top', 'Keep the elbows pinned at the sides.'], ['Swinging the trunk', 'Brace and lighten the stack.'], ['Wrists curling in at the top', 'Keep the wrists in line with the forearms.'], ['Dropping the handle on the way down', 'Lower in about 2 s.']],
  set: {
    'exercise.bodyPart': 'Upper arms (biceps, brachialis)', 'exercise.secondaryBodyParts': ['Forearms (brachioradialis)'],
    'exercise.equipment': ['Cable machine (low pulley)', 'Multipurpose V-bar attachment'],
    'exercise.muscles': { target: ['biceps_r', 'biceps_l', 'forearm_extensors_r', 'forearm_extensors_l'], synergist: ['forearm_flexors_r', 'forearm_flexors_l'], stabilizer: ['core'], lengthened: [] },
    'exercise.muscleNotes': {
      biceps_r: 'Prime mover with the brachialis: bends the elbow; the half-turned grip shares the work with the brachioradialis.', biceps_l: 'Prime mover with the brachialis: bends the elbow; the half-turned grip shares the work with the brachioradialis.',
      forearm_extensors_r: 'The brachioradialis (drawn with the forearm group) is strongly active with the forearm half turned.', forearm_extensors_l: 'The brachioradialis (drawn with the forearm group) is strongly active with the forearm half turned.',
      forearm_flexors_r: 'Grip the handle.', forearm_flexors_l: 'Grip the handle.', core: 'Keeps the trunk still.',
    },
    'checks.stillJoints': ['elbow_r', 'elbow_l'],
  },
  kin: [
    ['Elbow flexion', 'Full range: curl ranges about 117-123 degrees (Marcolin 2018)', ['marcolin2018']],
    ['Upper arm', 'Upper arms stay at the sides (clinical opinion)'],
    ['Grip', 'Palms angled up and in on the V-bar, between a supinated and a neutral (hammer) grip; grip changes shift work between the biceps and the brachioradialis (Coratella 2023)', ['coratella2023']],
    ['Cable', 'Low pulley in front of the athlete (clinical opinion)'],
    ['Tempo', 'Controlled, about 1 s up and 2-3 s down (clinical opinion)'],
  ],
});
require('./families/b8-03').standCurl(meta, { id: 'cable-curl-with-multipurpose-v-bar', uaFwd: 6, gz: 8, grip: 50, barHalf: 10, top: 130, minBottom: 30, attachment: 'vbar', label: 'Palms up and in on the V-bar' });
