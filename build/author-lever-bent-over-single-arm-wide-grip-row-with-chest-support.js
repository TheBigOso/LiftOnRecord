// Machine Bent Over Single Arm Wide Grip Row (with chest support):
// bent well over with the chest on a low-angled support pad (25 degrees from horizontal; body set-up of
// author-lever-lying-t-bar-row.js, balls of the feet planted behind), the right hand palm down on the wide horizontal handle of a
// plate-loaded iso-lateral lever, set well outside the shoulder. From the arm hanging long the handle is rowed up along
// the lever arc to about chest height, elbow flaring out to the side (upper back and rear shoulder), then lowered. The left arm hangs relaxed and its
// lever stays on its stop. Authored on the right side (the player mirrors it). Family build/families/b7-01.js proneRow.
const B7 = require('./families/b7-01');
const meta = B7.metaFrom({
  id: 'lever-bent-over-single-arm-wide-grip-row-with-chest-support', name: 'Machine Bent Over Single Arm Wide Grip Row (with chest support)', base: 'lever-lying-t-bar-row',
  url: '',
  aliases: ['One-arm chest-supported machine row, wide grip', 'Single-arm iso-lateral wide row', 'Chest-supported one-arm lever row, palm down'],
  uni: true, addStab: ['obliques_r', 'obliques_l', 'core'], keepLeft: ['obliques_l'],
  set: {
    'exercise.equipment': ['Chest-supported bent-over row machine (low chest pad, iso-lateral lever arms, wide horizontal handles)', 'Weight plates'],
    'exercise.muscles.target': ['rhomboids_midtrap_r', 'post_deltoid_r'], 'exercise.muscles.synergist': ['lats_r', 'biceps_r', 'infraspinatus_r'],
    'exercise.muscleNotes.obliques_r': 'Keep the trunk square against the one-sided pull.', 'exercise.muscleNotes.obliques_l': 'Keep the trunk square against the one-sided pull.', 'exercise.muscleNotes.core': 'Holds the trunk on the pad.',
    'checks.measure': { name: 'hipFlexion', min: 15, max: 80 },
  },
  cues: ['Bend well over with the chest on the low pad and the balls of the feet planted; take the wide right handle palm down, arm hanging long; the left arm hangs relaxed.', 'Breathe out and row the handle up along its arc to chest height, elbow flaring out wide.', 'Squeeze the right shoulder blade back with the chest still on the pad; trunk square.', 'Breathe in and lower the handle along the arc until the arm is long.', 'Let the shoulder blade reach down at the bottom without losing the pad; switch sides after the set.'],
  mistakes: [['Twisting the trunk to pull', 'Keep both shoulders square on the pad; lighten the plates.'], ['Shrugging the handle up', 'Drive the elbow out and back, shoulder down.'], ['Short range', 'Let the arm go long each rep.'], ['Chest lifting off the pad', 'Keep the chest on the pad through the whole rep.']],
  kin: [
    ['Elbow flexion', 'From nearly straight to about a right angle at the top (clinical opinion)'],
    ['Shoulder extension', 'Upper arm rises out to the side toward shoulder height: horizontal abduction more than extension (clinical opinion)'],
    ['Grip', 'Wide pronated: palm down, hand well outside the shoulder (clinical opinion)'],
    ['Lever', 'The handle rides an arc about a pivot ahead of the pad (machine design)'],
    ['Trunk', 'Chest supported: little spinal load compared with unsupported bent-over rowing (Fenwick 2009)', ['fenwick2009']],
    ['Tempo', 'About 1.2 s up and 2 s down (clinical opinion)'],
  ],
});
const RR = B7.proneRow(meta, { ANG: 25, handles: 'pronated', GZ: 16, G0: [-6, 2, 22], elbow0: [-0.35, -0.3, 0.88], NK: 20, FOOT: [-40, 26], uni: true });
B7.rowKin(RR, { grip: 'Right palm down on the wide handle; left arm hanging', trunk: `Chest on the ${RR.ANG}° pad, feet planted` });
console.log(require('./families/gear-g3m').summary('Machine Bent Over Single Arm Wide Grip Row (with chest support)', RR));
