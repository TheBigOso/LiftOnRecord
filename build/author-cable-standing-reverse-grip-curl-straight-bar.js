// Cable Standing Reverse Grip Curl (Straight bar):
// standing tall facing a low pulley with a straight bar (cable attachment 'bar'), overhand (pronated) grip about
// shoulder width, feet hip width, knees soft. Upper arms held still at the sides; the elbows bend from the bar just in
// front of the thighs to about 125 degrees with the knuckles up, and return. Bilateral. Family build/families/b8-03.js
// standCurl; meta from the cable arm-blaster curl (b7-01 metaFrom).
const B7 = require('./families/b7-01');
const meta = B7.metaFrom({
  id: 'cable-standing-reverse-grip-curl-straight-bar', name: 'Cable Standing Reverse Grip Curl (Straight bar)', base: 'cable-biceps-curl-with-arm-blaster',
  url: '',
  aliases: ['Cable reverse curl', 'Overhand cable bar curl', 'Pronated-grip cable curl'],
  cues: ['Stand tall facing a low pulley, feet hip width, knees soft. Take the straight bar overhand (knuckles forward) at about shoulder width; arms long, elbows at the sides.',
    'Breathe out and curl the bar up by bending only the elbows, knuckles leading and wrists straight.',
    'Pause near the top with the elbows still at the sides.',
    'Breathe in and lower the bar slowly until the arms are long again.',
    'Brief pause with the bar just in front of the thighs, cable taut.'],
  mistakes: [['Wrists dropping (bending down) under the bar', 'Keep the knuckles in line with the forearms; lighten the stack.'], ['Elbows drifting forward', 'Keep the elbows pinned at the sides.'], ['Swinging the trunk', 'Brace and use a load you can curl strictly.'], ['Dropping the bar on the way down', 'Lower in about 2 s.']],
  set: {
    'exercise.bodyPart': 'Forearms (brachioradialis, wrist extensors)', 'exercise.secondaryBodyParts': ['Upper arms (biceps, brachialis)'],
    'exercise.equipment': ['Cable machine (low pulley)', 'Straight bar attachment'],
    'exercise.muscles': { target: ['forearm_extensors_r', 'forearm_extensors_l', 'biceps_r', 'biceps_l'], synergist: ['forearm_flexors_r', 'forearm_flexors_l'], stabilizer: ['core', 'ant_deltoid_r', 'ant_deltoid_l'], lengthened: [] },
    'exercise.muscleNotes': {
      forearm_extensors_r: 'The brachioradialis (drawn with the forearm group) bends the elbow strongly with the forearm turned down; the wrist extensors hold the wrist straight against the bar.', forearm_extensors_l: 'The brachioradialis (drawn with the forearm group) bends the elbow strongly with the forearm turned down; the wrist extensors hold the wrist straight against the bar.',
      biceps_r: 'Still bends the elbow but is at a mechanical disadvantage with the forearm pronated; the brachialis works hard.', biceps_l: 'Still bends the elbow but is at a mechanical disadvantage with the forearm pronated; the brachialis works hard.',
      forearm_flexors_r: 'Grip the bar.', forearm_flexors_l: 'Grip the bar.', core: 'Keeps the trunk still.', ant_deltoid_r: 'Holds the upper arm at the side.', ant_deltoid_l: 'Holds the upper arm at the side.',
    },
    'checks.stillJoints': ['elbow_r', 'elbow_l'],
  },
  kin: [
    ['Elbow flexion', 'Slightly less range than an underhand curl: the pronated forearm limits the top (clinical opinion); curl ranges about 117-123 degrees (Marcolin 2018)', ['marcolin2018']],
    ['Upper arm', 'Upper arms stay at the sides; the elbows do not travel forward (clinical opinion)'],
    ['Grip', 'Overhand (pronated) about shoulder width; the pronated grip gave lower biceps but higher brachioradialis activity than the supinated grip (Coratella 2023)', ['coratella2023']],
    ['Cable', 'Low pulley in front of the athlete (clinical opinion)'],
    ['Tempo', 'Controlled, about 1 s up and 2-3 s down (clinical opinion)'],
  ],
});
require('./families/b8-03').standCurl(meta, { id: 'cable-standing-reverse-grip-curl-straight-bar', uaFwd: 5, gz: 19, grip: 'over', barHalf: 25, top: 124, minBottom: 14, label: 'Overhand, about shoulder width' });
