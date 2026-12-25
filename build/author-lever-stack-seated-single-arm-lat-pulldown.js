// Machine Stack Seated Single Arm Lat Pulldown: seated in a
// selectorized iso-lateral pulldown (prop kind 'lever_machine', type pulldown: arms hanging from a pivot high behind the
// athlete, weight stack), thighs under the roller pad, feet flat. Only the right lever is worked: palm forward on the
// horizontal handle a little outside the shoulder, from the arm long overhead the handle rides the lever arc down and
// slightly back to beside the upper chest, then rises again; the left hand rests on the left thigh. Authored on the right
// side (the player mirrors it). Family build/families/b8-02.js onePull (gear-g3m arcPress).
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b8-02');
F.onePull({
  id: 'lever-stack-seated-single-arm-lat-pulldown', name: 'Machine Stack Seated Single Arm Lat Pulldown', stack: true,
  url: '',
  aliases: ['Selectorized one-arm lat pulldown', 'Iso-lateral stack pulldown, one arm', 'Single-arm machine lat pulldown'],
  equipment: ['Selectorized pulldown machine (iso-lateral lever arms, thigh roller, weight stack)'],
  cues: ['Sit with the thighs under the roller and the feet flat; reach up and take the right handle palm forward, arm long; left hand on the left thigh.', 'Breathe out and pull the handle down and slightly back toward the upper chest, elbow driving down to the side.', 'Squeeze the right shoulder blade down with the hand beside the upper chest; trunk square.', 'Breathe in and let the handle rise along its arc until the arm is long.', 'Let the lat stretch at the top without shrugging; switch sides after the set.'],
  mistakes: [['Leaning toward the working side', 'Sit tall and square; lighten the stack.'], ['Pulling with the biceps only', 'Think of driving the elbow down to the hip.'], ['Shrugging at the top', 'Keep the shoulder down from the ear.'], ['Short range', 'Let the arm go long each rep.']],
  kin: [
    ['Elbow flexion', 'From nearly straight overhead to well bent beside the chest (clinical opinion)'],
    ['Shoulder', 'From the arm overhead to the upper arm beside the trunk (clinical opinion)'],
    ['Grip', 'Pronated: palm forward on a horizontal handle (clinical opinion)'],
    ['Lever', 'The handle rides an arc down and slightly back from a pivot behind the head (machine design)'],
    ['Anti-rotation', 'One-sided pulling asks the trunk to resist rotation and side bend (clinical opinion)'],
    ['Pulldown EMG', 'Front pulldowns load the latissimus dorsi more than behind-the-neck pulldowns (Signorile 2002)', ['signorile2002']],
    ['Tempo', 'About 1.3 s down and 2 s up (clinical opinion)'],
  ],
  arc: (W0, S) => { const z = r1(S[2] + 14); return { G0: [r1(S[0] + 4), r1(S[1] + 4), z], G1: [r1(S[0] + 14), r1(S[1] + 45), z], radius: 100, side: 1 }; },
  palm: () => [1, 0, 0], g0: { plane: 30, elev: 70, axial: -70, pron: 80, flex: 120 }, g1: { plane: 30, elev: 160, axial: 0, pron: 80, flex: 15 },
  elbow0: (W0, S) => V.add(S, V.scale(V.norm([0.15, -0.9, 0.45]), L.UA)),
  gripText: 'Right palm forward on the handle; left hand on the left thigh',
});
