// Cable Close Grip Curl: standing tall facing a low
// pulley with a straight bar (cable attachment 'bar'), underhand grip with the hands about 18 cm apart (closer than the
// shoulders), feet hip width, knees soft. Upper arms held still at the sides; the elbows bend from the lowest angle at
// which the bar clears the thighs to about 132 degrees and return. Bilateral. Family build/families/b8-03.js standCurl;
// meta from the cable arm-blaster curl (b7-01 metaFrom).
const B7 = require('./families/b7-01');
const meta = B7.metaFrom({
  id: 'cable-close-grip-curl', name: 'Cable Close Grip Curl', base: 'cable-biceps-curl-with-arm-blaster',
  url: '',
  aliases: ['Close-grip cable curl', 'Narrow-grip cable bar curl', 'Standing cable curl, close grip'],
  cues: ['Stand tall facing a low pulley, feet hip width, knees soft. Take the straight bar underhand with the hands about a fist apart closer than the shoulders; arms long, elbows at the sides.',
    'Breathe out and curl the bar up toward the upper chest by bending only the elbows.',
    'Squeeze the biceps at the top without letting the elbows drift forward.',
    'Breathe in and lower the bar slowly until the arms are long again.',
    'Brief pause with the bar just in front of the thighs, cable taut.'],
  mistakes: [['Elbows drifting forward at the top', 'Keep the elbows pinned at the sides; stop when the forearms are near vertical.'], ['Swinging the trunk to start the bar', 'Brace and lighten the stack; the body stays still.'], ['Wrists bending back with the narrow grip', 'Keep the wrists straight and grip firmly.'], ['Dropping the bar on the way down', 'Lower in about 2 s.']],
  set: {
    'exercise.equipment': ['Cable machine (low pulley)', 'Straight bar attachment'],
    'exercise.muscleNotes.biceps_r': 'Prime mover: bends the elbow with the forearm turned up; a closer grip shifts emphasis toward the outer (long) head (common coaching).',
    'exercise.muscleNotes.biceps_l': 'Prime mover: bends the elbow with the forearm turned up; a closer grip shifts emphasis toward the outer (long) head (common coaching).',
    'checks.stillJoints': ['elbow_r', 'elbow_l'],
  },
  kin: [
    ['Elbow flexion', 'Full range: mean elbow range was about 117-123 degrees across barbell, EZ-bar and alternating dumbbell curls (Marcolin 2018)', ['marcolin2018']],
    ['Upper arm', 'Upper arms stay at the sides; the elbows do not travel forward (clinical opinion)'],
    ['Grip', 'Underhand (supinated), hands closer than shoulder width; the supinated grip gave the highest biceps activity in the lifting phase (Coratella 2023)', ['coratella2023']],
    ['Cable', 'Low pulley in front of the athlete (clinical opinion)'],
    ['Tempo', 'Controlled, about 1 s up and 2-3 s down (clinical opinion); biceps activity was lower while lowering than lifting at the same load (Oliveira 2009)', ['oliveira2009']],
  ],
});
require('./families/b8-03').standCurl(meta, { id: 'cable-close-grip-curl', gz: 9, grip: 'under', barHalf: 25, minBottom: 30, uaFwd: 6, label: 'Underhand, close' });
