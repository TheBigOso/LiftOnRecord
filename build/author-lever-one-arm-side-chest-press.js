// Machine One Arm Side Chest Press:
// seated on a selectorized chest press (prop kind 'lever_machine', type
// chest_press, weight stack, back on the 10 degree pad), feet flat, working one arm with a neutral grip (palm facing in on
// a vertical handle) set in front of the right chest, inside the shoulder line. The right handle rides the lever arc from
// beside the chest forward to the arm extended (in front of the right chest, a little inside the shoulder); the left hand
// rests on the left thigh and the left lever stays on its stop. Authored on the right side (the player mirrors it).
// Family build/families/gear-g3m.js (arcPress, restHandOnThigh). The real machine's handle may also travel slightly
// inward; the gear's lever arms swing in the sagittal plane only, so the handle line is set a little inside the shoulder.
const L = require('./lib');
const { V, r1, clone } = L;
const CH = require('./families/b3-chest');
const G3 = require('./families/gear-g3m');
const B7 = require('./families/b7-01');
const meta = B7.metaFrom({
  id: 'lever-one-arm-side-chest-press', name: 'Machine One Arm Side Chest Press', base: 'lever-single-arm-chest-press-plate-loaded',
  url: '',
  aliases: ['One-arm machine chest press, neutral grip', 'Single-arm side chest press (weight stack)', 'Unilateral neutral-grip chest press machine'],
  set: {
    'exercise.equipment': ['Selectorized chest press (weight stack, iso-lateral lever arms, vertical handles)'],
    'exercise.prescription.load': 'Stack load is user-chosen: set the pin to a weight you can press with one arm for the target reps without the trunk twisting, with 1-3 reps in reserve.',
  },
  cues: ['Sit with the back on the pad and both feet flat; right hand on the vertical handle with the palm facing in, handle in front of the right chest; left hand resting on the left thigh; arm extended.', 'Breathe in and let the handle come back on its arc until the hand is beside the chest, elbow close to the side.', 'Pause with the hand beside the chest; keep both shoulders on the pad and the hips square.', 'Breathe out and press the handle forward until the arm is long; do not let the trunk twist toward the handle.', 'Squeeze the chest with the arm long; switch sides after the set.'],
  kin: [
    ['Elbow flexion', 'From well bent with the hand beside the chest to nearly straight (clinical opinion)'],
    ['Elbow flare', 'About 30-45 degrees from the trunk with the neutral grip (clinical opinion)'],
    ['Grip', 'Neutral: palm facing in on a vertical handle in front of the working side of the chest (clinical opinion)'],
    ['Lever', 'The handle rides a near-horizontal arc forward from the chest (machine design)'],
    ['Trunk', 'Back on the pad, little trunk work compared with free-weight or standing presses (Saeterbakken and Fimland 2012)', ['saeterbakken2012']],
    ['Anti-rotation', 'Pressing with one arm asks the trunk to resist twisting toward the working side (clinical opinion)'],
    ['Tempo', 'Controlled, about 2 s back and 1-1.5 s press (clinical opinion)'],
  ],
});
let rest = null;
const R = G3.arcPress(meta, {
  type: 'chest_press', seq: true, NK: 10, params: { load: 'stack', endRot: [90, 0, 0] },
  prep: (b) => { rest = G3.restHandOnThigh(b); },
  arc: (W0, S) => { const z = r1(S[2] - 4); return { G0: [r1(S[0] + 22), r1(S[1] - 14), z], G1: [r1(S[0] + 52), r1(S[1] - 11), z], radius: 90, side: 1 }; },
  range: (A1) => G3.rangeOf(0, A1, 3).map((v, i) => (i === 0 ? -1.5 : v)),
  palm: () => [0, 0, -1], wPalm: 3, g0: { plane: 10, elev: 45, axial: 10, pron: 15, flex: 120 }, g1: { plane: 70, elev: 80, axial: -20, pron: 15, flex: 15 },
  elbow0: (W0, S, Fr) => V.add(S, V.scale(CH.upperArmDir(Fr, 35, 30), L.UA)),
  elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(V.add(G1, [0, -6, 0]), S)), L.UA)),
  uni: (p) => { const q = clone(p); for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(rest.ch[`${j}_l`]); return q; },
});
G3.kinPress(R, { grip: 'Right palm facing in on the vertical handle; left hand on the left thigh', bottom: 'with the hand beside the chest', rows: { 'Anti-rotation': ['Both shoulder blades on the pad', 'Trunk square, hips level'] } });
console.log(G3.summary('Machine One Arm Side Chest Press', R));
