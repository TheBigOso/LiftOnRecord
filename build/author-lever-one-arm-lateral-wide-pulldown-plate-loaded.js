// Machine One Arm Lateral Wide Pulldown (plate loaded):
// seated in a plate-loaded iso-lateral wide pulldown (prop kind 'lever_machine', type pulldown, pivot high behind the
// athlete, plates on the horns), thighs under the roller pad, feet flat. Only the right lever is worked: palm forward on a
// handle set well outside the shoulder, from the arm long overhead and wide the handle rides the lever arc down to about
// shoulder height out to the side, elbow driving down and wide, then rises again; the left hand rests on the left thigh.
// Authored on the right side (the player mirrors it). Family build/families/b8-02.js onePull (gear-g3m arcPress).
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b8-02');
F.onePull({
  id: 'lever-one-arm-lateral-wide-pulldown-plate-loaded', name: 'Machine One Arm Lateral Wide Pulldown (plate loaded)',
  url: '',
  aliases: ['Iso-lateral wide pulldown, one arm', 'Plate-loaded one-arm wide lat pulldown', 'Single-arm wide machine pulldown'],
  equipment: ['Plate-loaded wide pulldown machine (iso-lateral lever arms, thigh roller)', 'Weight plates'],
  cues: ['Sit with the thighs under the roller and the feet flat; reach up and out to the wide right handle, palm forward, arm long; left hand on the left thigh.', 'Breathe out and pull the handle down along its arc, elbow driving down and out to the side.', 'Squeeze the right shoulder blade down and back with the hand about shoulder height, out wide; trunk square.', 'Breathe in and let the handle rise along its arc until the arm is long.', 'Let the lat stretch at the top without shrugging; switch sides after the set.'],
  mistakes: [['Leaning toward the working side', 'Sit tall and square; lighten the plates.'], ['Elbow drifting forward', 'Keep the elbow out to the side and drive it down.'], ['Shrugging at the top', 'Keep the shoulder down from the ear.'], ['Short range', 'Let the arm go long each rep.']],
  kin: [
    ['Elbow flexion', 'From nearly straight overhead to about a right angle at the bottom (clinical opinion)'],
    ['Shoulder', 'Wide grip: the upper arm comes down out to the side, mostly shoulder adduction (clinical opinion)'],
    ['Grip', 'Wide pronated: palm forward, hand well outside the shoulder (clinical opinion)'],
    ['Lever', 'The handle rides an arc down and slightly back from a pivot behind the head (machine design)'],
    ['Anti-rotation', 'One-sided pulling asks the trunk to resist rotation and side bend (clinical opinion)'],
    ['Pulldown EMG', 'Front pulldowns load the latissimus dorsi more than behind-the-neck pulldowns (Signorile 2002)', ['signorile2002']],
    ['Tempo', 'About 1.3 s down and 2 s up (clinical opinion)'],
  ],
  arc: (W0, S) => { const z = r1(S[2] + 30); return { G0: [r1(S[0] + 3), r1(S[1] + 8), z], G1: [r1(S[0] + 12), r1(S[1] + 40), z], radius: 100, side: 1 }; },
  palm: () => [1, 0, 0], g0: { plane: 10, elev: 95, axial: -80, pron: 80, flex: 95 }, g1: { plane: 15, elev: 150, axial: 0, pron: 80, flex: 10 },
  elbow0: (W0, S) => V.add(S, V.scale(V.norm([0.05, -0.45, 0.89]), L.UA)),
  gripText: 'Right palm forward on the wide handle; left hand on the left thigh', bottomText: 'with the hand out wide at shoulder height',
});
