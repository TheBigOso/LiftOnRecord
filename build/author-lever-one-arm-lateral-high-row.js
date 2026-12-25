// Machine One Arm Lateral High Row: seated in a
// plate-loaded iso-lateral high row (prop kind 'lever_machine', type pulldown re-fitted: lever arm on a pivot high behind
// the athlete, handle out in front and above the head), thighs under the roller pad, feet flat. Only the right lever is
// worked: palm facing in on the handle, from the arm reaching forward and up the handle is rowed down and back along the
// lever arc to beside the lower chest, elbow driving back past the trunk, then returned; the left hand rests on the left
// thigh. Authored on the right side (the player mirrors it). Family build/families/b8-02.js onePull (gear-g3m arcPress).
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b8-02');
F.onePull({
  id: 'lever-one-arm-lateral-high-row', name: 'Machine One Arm Lateral High Row',
  url: '',
  aliases: ['Iso-lateral high row, one arm', 'Plate-loaded one-arm high row', 'Single-arm machine high row'],
  equipment: ['Plate-loaded high row machine (iso-lateral lever arms, thigh roller)', 'Weight plates'],

  cues: ['Sit with the thighs under the roller and the feet flat; reach forward and up to the right handle, palm facing in, arm long; left hand on the left thigh.', 'Breathe out and row the handle down and back along its arc, elbow driving back past the trunk.', 'Squeeze the right shoulder blade down and back with the hand beside the lower chest; chest up, trunk square.', 'Breathe in and let the handle travel forward and up until the arm is long.', 'Let the shoulder blade reach forward at the top without twisting; switch sides after the set.'],
  mistakes: [['Leaning back to pull', 'Stay tall; the lever sets the angle.'], ['Twisting toward the working side', 'Keep both shoulders square; lighten the plates.'], ['Shrugging', 'Shoulder down, away from the ear.'], ['Short range', 'Let the arm reach long each rep.']],
  kin: [
    ['Elbow flexion', 'From nearly straight to well bent beside the lower chest (clinical opinion)'],
    ['Shoulder', 'From the arm reaching forward and up to the elbow behind the trunk: shoulder extension (clinical opinion)'],
    ['Grip', 'Neutral: palm facing in on the handle (clinical opinion)'],
    ['Lever', 'High row: the handle travels down and back on an arc from in front of and above the head (machine design)'],
    ['Anti-rotation', 'One-sided pulling asks the trunk to resist rotation and side bend (clinical opinion)'],
    ['Pulldown EMG', 'Pulling to the front of the body loads the latissimus dorsi well (Signorile 2002)', ['signorile2002']],
    ['Tempo', 'About 1.3 s down and 2 s up (clinical opinion)'],
  ],
  arc: (W0, S) => { const z = r1(S[2] + 6); return { G0: [r1(S[0] + 6), r1(S[1] - 16), z], G1: [r1(S[0] + 42), r1(S[1] + 28), z], radius: 110, side: 1 }; },
  palm: () => [0, 0, -1], wPalm: 0.6, g0: { plane: 60, elev: 40, axial: 0, pron: 90, flex: 120 }, g1: { plane: 80, elev: 125, axial: 0, pron: 90, flex: 10 },
  elbow0: (W0, S) => V.add(S, V.scale(V.norm([-0.45, -0.85, 0.25]), L.UA)),
  NK: 22, gripText: 'Right palm facing in on the handle; left hand on the left thigh', bottomText: 'with the hand beside the lower chest',
  kinOpt: {},
});
