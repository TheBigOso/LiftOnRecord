// Machine Bent Over Single Arm Lats Focused Row: bent well
// over with the chest supported on a low-angled pad (25 degrees from horizontal; body set-up of
// author-lever-lying-t-bar-row.js, balls of the feet planted behind), the right hand on the vertical (neutral) handle of
// a plate-loaded iso-lateral lever. Lats focus: from the arm hanging long the handle is pulled back in an arc toward the
// hip, the elbow staying tight to the side (shoulder extension rather than a high elbow), then lowered to a full stretch.
// The left arm hangs relaxed and its lever stays on its stop. Authored on the right side (the player mirrors it).
// Family build/families/b7-01.js proneRow.
const B7 = require('./families/b7-01');
const meta = B7.metaFrom({
  id: 'lever-bent-over-single-arm-lats-focused-row', name: 'Machine Bent Over Single Arm Lats Focused Row', base: 'lever-lying-t-bar-row',
  url: '',
  aliases: ['One-arm chest-supported lat row', 'Single-arm lever row to the hip', 'Iso-lateral lat-focused row'],
  uni: true, addStab: ['obliques_r', 'obliques_l', 'core'], keepLeft: ['obliques_l'],
  set: {
    'exercise.equipment': ['Chest-supported bent-over row machine (low chest pad, iso-lateral lever arms, vertical handles)', 'Weight plates'],
    'exercise.muscles.target': ['lats_r'], 'exercise.muscles.synergist': ['rhomboids_midtrap_r', 'post_deltoid_r', 'biceps_r', 'infraspinatus_r'], 'exercise.muscles.lengthened': ['lats_r'],
    'exercise.muscleNotes.lats_r': 'Prime mover: pulling the elbow back toward the hip with the arm close to the side is shoulder extension, the latissimus dorsi\'s main action.',
    'exercise.muscleNotes.obliques_r': 'Keep the trunk square against the one-sided pull.', 'exercise.muscleNotes.obliques_l': 'Keep the trunk square against the one-sided pull.', 'exercise.muscleNotes.core': 'Holds the trunk on the pad.',
    'checks.measure': { name: 'hipFlexion', min: 15, max: 80 },
  },
  cues: ['Bend well over with the chest on the low pad and the balls of the feet planted; take the right handle with the palm facing in, arm hanging long; the left arm hangs relaxed.', 'Breathe out and pull the handle back in an arc toward the right hip, elbow staying close to the side.', 'Squeeze the lat with the hand beside the hip; chest still on the pad, trunk square.', 'Breathe in and lower the handle along the arc until the arm is long and the lat stretched.', 'Let the shoulder blade reach down at the bottom without losing the pad; switch sides after the set.'],
  mistakes: [['Elbow flaring out and up', 'Keep the elbow close to the side and drive it toward the hip.'], ['Twisting the trunk to pull', 'Keep both shoulders square on the pad; lighten the plates.'], ['Short range', 'Let the arm go long each rep.'], ['Shrugging', 'Shoulder down, away from the ear.']],
  kin: [
    ['Elbow flexion', 'Moderately bent at the hip; the arm works mostly at the shoulder (clinical opinion)'],
    ['Shoulder extension', 'Upper arm sweeps from below the shoulder back to beside the trunk, elbow close to the side (clinical opinion)'],
    ['Grip', 'Neutral: palm facing in on a vertical handle (clinical opinion)'],
    ['Lever', 'The handle rides an arc about a pivot ahead of the pad (machine design)'],
    ['Trunk', 'Chest supported: little spinal load compared with unsupported bent-over rowing (Fenwick 2009)', ['fenwick2009']],
    ['Tempo', 'About 1.2 s up and 2 s down (clinical opinion)'],
  ],
});
const RR = B7.proneRow(meta, { ANG: 25, handles: 'neutral', GZ: 4, G0: [-30, 8, 4], elbow0: [-0.85, -0.45, 0.15], NK: 14, FOOT: [-40, 26], uni: true });
B7.rowKin(RR, { grip: 'Right palm facing in on the vertical handle; left arm hanging', trunk: `Chest on the ${RR.ANG}° pad, feet planted` });
console.log(require('./families/gear-g3m').summary('Machine Bent Over Single Arm Lats Focused Row', RR));
