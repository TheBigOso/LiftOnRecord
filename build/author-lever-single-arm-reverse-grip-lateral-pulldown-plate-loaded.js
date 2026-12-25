// Machine Single Arm Reverse grip Lateral Pulldown (plate loaded):
// seated in a plate-loaded iso-lateral pulldown (prop kind 'lever_machine', type pulldown, pivot high behind the
// athlete), thighs under the roller pad, feet flat. Only the right lever is worked with an underhand grip: palm facing
// back on the handle about in line with the shoulder, from the arm long overhead the handle rides the lever arc down
// to in front of the upper chest, elbow staying in front of the trunk and close to the side, then rises again; the left hand
// rests on the left thigh. Authored on the right side (the player mirrors it). Family build/families/b8-02.js onePull.
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b8-02');
F.onePull({
  id: 'lever-single-arm-reverse-grip-lateral-pulldown-plate-loaded', name: 'Machine Single Arm Reverse grip Lateral Pulldown (plate loaded)',
  url: '',
  aliases: ['One-arm underhand machine pulldown', 'Iso-lateral reverse-grip pulldown, one arm', 'Plate-loaded supinated single-arm pulldown'],
  equipment: ['Plate-loaded pulldown machine (iso-lateral lever arms, thigh roller)', 'Weight plates'],
  set: { 'exercise.muscleNotes.biceps_r': 'Works harder with the palm facing back (supinated) than with an overhand grip.' },
  cues: ['Sit with the thighs under the roller and the feet flat; reach up and take the right handle underhand, palm facing you, arm long; left hand on the left thigh.', 'Breathe out and pull the handle down toward the upper chest, elbow driving down close to the side.', 'Squeeze the lat with the hand in front of the upper chest; trunk square, chest up.', 'Breathe in and let the handle rise along its arc until the arm is long.', 'Let the lat stretch at the top without shrugging; switch sides after the set.'],
  mistakes: [['Leaning far back', 'Stay nearly upright; the lever does the arcing.'], ['Elbow flaring out', 'Keep the elbow close to the side, in front of the trunk.'], ['Shrugging at the top', 'Keep the shoulder down from the ear.'], ['Leaning toward the working side', 'Sit square; lighten the plates.']],
  kin: [
    ['Elbow flexion', 'From nearly straight overhead to well bent in front of the upper chest (clinical opinion)'],
    ['Shoulder', 'Underhand grip: the upper arm comes down in front of the trunk, mostly shoulder extension (clinical opinion)'],
    ['Grip', 'Supinated: palm facing back on the handle (clinical opinion)'],
    ['Lever', 'The handle rides an arc down and slightly back from a pivot behind the head (machine design)'],
    ['Anti-rotation', 'One-sided pulling asks the trunk to resist rotation and side bend (clinical opinion)'],
    ['Pulldown EMG', 'Front pulldowns load the latissimus dorsi more than behind-the-neck pulldowns (Signorile 2002)', ['signorile2002']],
    ['Tempo', 'About 1.3 s down and 2 s up (clinical opinion)'],
  ],
  arc: (W0, S) => { const z = r1(S[2] + 2); return { G0: [r1(S[0] + 20), r1(S[1] - 4), z], G1: [r1(S[0] + 14), r1(S[1] + 45), z], radius: 100, side: 1 }; },
  palm: () => [-1, 0, 0], wPalm: 1, g0: { plane: 70, elev: 30, axial: -20, pron: -10, flex: 130 }, g1: { plane: 50, elev: 160, axial: 0, pron: -10, flex: 15 },
  elbow0: (W0, S) => V.add(S, V.scale(V.norm([0.2, -0.97, 0.15]), L.UA)),
  gripText: 'Right palm facing back on the handle; left hand on the left thigh', bottomText: 'with the hand in front of the upper chest',
});
