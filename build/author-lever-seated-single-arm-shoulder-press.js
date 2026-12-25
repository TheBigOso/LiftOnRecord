// Machine Seated Single Arm Shoulder Press: seated on an
// iso-lateral shoulder press machine (prop kind 'lever_machine', type shoulder_press, weight stack), back on the pad, feet
// flat. Only the right lever is worked: palm forward on the horizontal handle, from beside the head at about chin height
// the handle rides the lever arc up to the arm long overhead; the left hand rests on the left thigh and the left lever
// stays on its stop. Authored on the right side (the player mirrors it). Family build/families/gear-g3m.js (arcPress).
const L = require('./lib');
const { V, r1, clone } = L;
const G3 = require('./families/gear-g3m');
const B7 = require('./families/b7-01');
const meta = B7.metaFrom({
  id: 'lever-seated-single-arm-shoulder-press', name: 'Machine Seated Single Arm Shoulder Press', base: 'lever-military-press-plate-loaded',
  url: '',
  aliases: ['One-arm machine shoulder press', 'Iso-lateral shoulder press, one arm', 'Single-arm seated machine press'],
  uni: true, addStab: ['obliques_r', 'obliques_l'], keepLeft: ['obliques_l'],
  set: {
    'exercise.equipment': ['Shoulder press machine (iso-lateral lever arms, weight stack)'],
    'exercise.muscleNotes.obliques_r': 'Keep the trunk square against the one-sided press.', 'exercise.muscleNotes.obliques_l': 'Keep the trunk from leaning away from the working arm.',
  },
  cues: ['Sit tall with the back on the pad and the feet flat; right palm forward on the right handle beside the shoulder, left hand on the left thigh; press to the start overhead.', 'Breathe in and lower the handle along the arc until the hand is about level with the chin, elbow under the hand.', 'Pause at the shoulder with the ribs down and the back on the pad; trunk square.', 'Breathe out and press up along the arc until the arm is long overhead, without leaning away.', 'Hold the arm long with the shoulder down from the ear; switch sides after the set.'],
  mistakes: [['Leaning away from the working arm', 'Keep both shoulder blades on the pad; lighten the load.'], ['Arching the low back', 'Ribs down, back on the pad.'], ['Shrugging at the top', 'Reach up with the shoulder down from the ear.'], ['Short range', 'Bring the hand down to chin height each rep.']],
  extraKin: [['Anti-rotation', 'Unilateral pressing asks more of the trunk muscles than bilateral pressing (Saeterbakken and Fimland 2013)', ['saeterbakken2013']]],
});
let rest = null;
const R = G3.arcPress(meta, {
  type: 'shoulder_press', seq: true, NK: 10, ease: (f) => f, params: {},
  prep: (b) => { rest = G3.restHandOnThigh(b); },
  arc: (W0, S) => ({ G0: [r1(S[0] + 6), r1(S[1] + 19), r1(S[2] + 16)], G1: [r1(S[0] + 2), r1(S[1] + 49), r1(S[2] + 16)], radius: 85, side: 1 }),
  palm: () => [1, 0.15, 0], wPalm: 2, g0: { plane: 8, elev: 66, axial: -80, pron: 100, flex: 120 }, g1: { plane: 20, elev: 165, axial: 30, pron: 90, flex: 15 },
  elbow0: (W0, S) => V.add(S, V.scale(V.norm([0.2, -0.3, 1]), L.UA)),
  elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(G1, S)), L.UA)),
  uni: (p) => { const q = clone(p); for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(rest.ch[`${j}_l`]); return q; },
});
G3.kinPress(R, { grip: 'Right palm forward on the handle; left hand on the left thigh', top: 'overhead', bottom: 'at the shoulder', rows: { 'Shoulder elevation': [`${G3.deg(R.poses.top.ch.shoulder_r.elev)} overhead`, `${G3.deg(R.poses.bottom.ch.shoulder_r.elev)} at the shoulder`], 'Anti-rotation': ['Back on the pad, trunk square', 'No lean away from the working arm'] }, tempo: ['Pause 0.5 s overhead', '2 s down, 0.3 s pause, 1.3 s press'] });
console.log(G3.summary('Machine Seated Single Arm Shoulder Press', R));
