// Machine Stack Seated Single Arm Shoulders Press:
// seated on a selectorized iso-lateral shoulder press (prop kind 'lever_machine', type shoulder_press with a weight stack
// behind the seat), back on the 8 degree pad, feet flat. Only the right lever is worked: palm forward on its horizontal
// handle, from beside the head at about chin height the handle rides the lever arc up to the arm long overhead and back;
// the left hand rests on the left thigh and the left lever stays on its stop. Authored on the right side (the player
// mirrors it). Family build/families/gear-g3m.js (arcPress with uni, restHandOnThigh), arc and guesses from
// author-lever-military-press-plate-loaded.js; meta from it (b7-01 metaFrom, one-sided).
const L = require('./lib');
const { V, r1, clone } = L;
const G3 = require('./families/gear-g3m');
const B7 = require('./families/b7-01');
const meta = B7.metaFrom({
  id: 'lever-stack-seated-single-arm-shoulders-press', name: 'Machine Stack Seated Single Arm Shoulders Press', base: 'lever-military-press-plate-loaded',
  url: '',
  aliases: ['Selectorized shoulder press, one arm', 'Machine single-arm shoulder press (stack)', 'Iso-lateral seated shoulder press, one arm'],
  uni: true, addStab: ['obliques_r', 'obliques_l'], keepLeft: ['obliques_l'],
  cues: ['Sit tall with the back on the pad and the feet flat; right palm forward on its handle beside the head, left hand resting on the left thigh; press to the start overhead.',
    'Breathe in and lower the handle along the arc until the hand is about level with the chin, elbow under the hand.',
    'Pause at the shoulder with the ribs down and the trunk square.',
    'Breathe out and press up along the arc until the arm is long overhead.',
    'Hold the arm long with the shoulder down from the ear; switch sides after the set.'],
  mistakes: [['Leaning away from the working arm', 'Keep both shoulder blades on the pad and the trunk square.'], ['Arching the low back off the pad', 'Ribs down; lighten the stack.'], ['Shrugging hard at the top', 'Press up while keeping the shoulder down.'], ['Bouncing out of the bottom', 'Pause briefly at the shoulder.']],
  set: {
    'exercise.equipment': ['Selectorized shoulder press machine (iso-lateral lever arms, weight stack)'],
    'exercise.muscleNotes.obliques_r': 'Keep the trunk square against the one-sided press.', 'exercise.muscleNotes.obliques_l': 'Keep the trunk square against the one-sided press.',
    'exercise.safety.cautions': ['Stop if sharp pain, numbness or tingling occurs.', 'Set the seat so the handle starts about chin height.', 'Stack load is user-chosen: start light; let the lever come back onto its stop before letting go.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.safety.regressions': ['Lighter stack.', 'Seated dumbbell shoulder press, one arm, with back support.'],
    'exercise.safety.progressions': ['Heavier stack.', 'Slower lowering (3 s).'],
  },
  kin: [
    ['Elbow flexion', 'From well bent at the shoulder to nearly straight overhead (clinical opinion)'],
    ['Shoulder elevation', 'From the upper arm about level with the shoulder to the arm overhead (clinical opinion)'],
    ['Grip', 'Pronated: palm forward on a horizontal handle (clinical opinion)'],
    ['Lever', 'The handle rides an arc up and slightly back over the head (machine design)'],
    ['Trunk', 'Seated with back support; seated pressing loads the deltoids with less trunk demand than standing (Saeterbakken and Fimland 2013)', ['saeterbakken2013']],
    ['Tempo', 'Controlled, about 2 s down and 1-1.5 s press (clinical opinion)'],
  ],
});
let rest = null;
const R = G3.arcPress(meta, {
  type: 'shoulder_press', seq: true, NK: 10, ease: (f) => f, params: { load: 'stack', stack: { x: -70, z: 0, h: 120 } },
  prep: (b) => { rest = G3.restHandOnThigh(b); },
  arc: (W0, S) => ({ G0: [r1(S[0] + 6), r1(S[1] + 19), r1(S[2] + 16)], G1: [r1(S[0] + 2), r1(S[1] + 49), r1(S[2] + 16)], radius: 85, side: 1 }),
  palm: () => [1, 0.15, 0], wPalm: 2, g0: { plane: 8, elev: 66, axial: -80, pron: 100, flex: 120 }, g1: { plane: 20, elev: 165, axial: 30, pron: 90, flex: 15 },
  elbow0: (W0, S) => V.add(S, V.scale(V.norm([0.2, -0.3, 1]), L.UA)),
  elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(G1, S)), L.UA)),
  uni: (p) => { const q = clone(p); for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(rest.ch[`${j}_l`]); return q; },
});
G3.kinPress(R, { grip: 'Right palm forward on the handle; left hand on the left thigh', top: 'overhead', bottom: 'at the shoulder', rows: { 'Shoulder elevation': [`${G3.deg(R.poses.top.ch.shoulder_r.elev)} overhead`, `${G3.deg(R.poses.bottom.ch.shoulder_r.elev)} at the shoulder`] }, tempo: ['Pause 0.5 s overhead', '2 s down, 0.3 s pause, 1.3 s press'] });
console.log(G3.summary('Machine Stack Seated Single Arm Shoulders Press', R));
