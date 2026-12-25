// Machine Bent Over Single Arm Neutral Grip Row (with chest support):
// bent well over with the chest on a low-angled support pad (25 degrees from horizontal; body set-up of
// author-lever-lying-t-bar-row.js, balls of the feet planted behind), the right hand on the vertical (neutral) handle of a
// plate-loaded iso-lateral lever. From the arm hanging long the handle is rowed up along the lever arc to beside the
// lower ribs, elbow travelling back close to the body, then lowered to a full stretch. The left arm hangs relaxed and its
// lever stays on its stop. Authored on the right side (the player mirrors it). Family build/families/b7-01.js proneRow.
const B7 = require('./families/b7-01');
const meta = B7.metaFrom({
  id: 'lever-bent-over-single-arm-neutral-grip-row-with-chest-support', name: 'Machine Bent Over Single Arm Neutral Grip Row (with chest support)', base: 'lever-lying-t-bar-row',
  url: '',
  aliases: ['One-arm chest-supported machine row, neutral grip', 'Single-arm iso-lateral row, hammer grip', 'Chest-supported one-arm lever row'],
  uni: true, addStab: ['obliques_r', 'obliques_l', 'core'], keepLeft: ['obliques_l'],
  set: {
    'exercise.equipment': ['Chest-supported bent-over row machine (low chest pad, iso-lateral lever arms, vertical handles)', 'Weight plates'],
    'exercise.muscleNotes.obliques_r': 'Keep the trunk square against the one-sided pull.', 'exercise.muscleNotes.obliques_l': 'Keep the trunk square against the one-sided pull.', 'exercise.muscleNotes.core': 'Holds the trunk on the pad.',
    'checks.measure': { name: 'hipFlexion', min: 15, max: 80 },
  },
  cues: ['Bend well over with the chest on the low pad and the balls of the feet planted; take the right handle with the palm facing in, arm hanging long; the left arm hangs relaxed.', 'Breathe out and row the handle up along its arc to beside the lower ribs, elbow travelling back close to the body.', 'Squeeze the right shoulder blade back with the chest still on the pad; trunk square.', 'Breathe in and lower the handle along the arc until the arm is long.', 'Let the shoulder blade reach down at the bottom without losing the pad; switch sides after the set.'],
  mistakes: [['Twisting the trunk to pull', 'Keep both shoulders square on the pad; lighten the plates.'], ['Shrugging the handle up', 'Drive the elbow back, shoulder down.'], ['Short range', 'Let the arm go long each rep.'], ['Chest lifting off the pad', 'Keep the chest on the pad through the whole rep.']],
  kin: [
    ['Elbow flexion', 'From nearly straight to well bent at the lower ribs (clinical opinion)'],
    ['Shoulder extension', 'Elbow travels from below the shoulder to beside the trunk (clinical opinion)'],
    ['Grip', 'Neutral: palm facing in on a vertical handle (clinical opinion)'],
    ['Lever', 'The handle rides an arc about a pivot ahead of the pad (machine design)'],
    ['Trunk', 'Chest supported: little spinal load compared with unsupported bent-over rowing (Fenwick 2009)', ['fenwick2009']],
    ['Tempo', 'About 1.2 s up and 2 s down (clinical opinion)'],
  ],
});
const RR = B7.proneRow(meta, { ANG: 25, handles: 'neutral', GZ: 4, NK: 12, FOOT: [-40, 26], uni: true });
B7.rowKin(RR, { grip: 'Right palm facing in on the vertical handle; left arm hanging', trunk: `Chest on the ${RR.ANG}° pad, feet planted` });
console.log(require('./families/gear-g3m').summary('Machine Bent Over Single Arm Neutral Grip Row (with chest support)', RR));
