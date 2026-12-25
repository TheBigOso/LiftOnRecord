// Machine Stack Seated Incline Single Arm Chest Press: the
// selectorized incline press of author-lever-stack-seated-incline-chest-press.js (back pad reclined 35 degrees, horizontal
// handles, weight stack) worked one arm at a time: the right hand presses its handle along the lever arc from beside the
// upper chest up and forward to the arm extended; the left hand rests on the left thigh and the left lever stays on its
// stop. Authored on the right side (the player mirrors it). Family build/families/gear-g3m.js (arcPress, restHandOnThigh).
const L = require('./lib');
const { V, r1, clone } = L;
const CH = require('./families/b3-chest');
const C = require('./families/eq-cable');
const G3 = require('./families/gear-g3m');
const B7 = require('./families/b7-01');
const meta = B7.metaFrom({
  id: 'lever-stack-seated-incline-single-arm-chest-press', name: 'Machine Stack Seated Incline Single Arm Chest Press', base: 'lever-incline-hammer-chest-press',
  url: '',
  aliases: ['Single-arm selectorized incline chest press', 'One-arm incline press machine', 'Unilateral incline chest press (weight stack)'],
  uni: true, addStab: ['obliques_r', 'obliques_l'], keepLeft: ['obliques_l'],
  set: {
    'exercise.equipment': ['Selectorized incline chest press (weight stack, iso-lateral lever arms, horizontal handles)'],
    'exercise.prescription.load': 'Stack load is user-chosen: set the pin to a weight you can press with one arm for the target reps, back on the pad, 1-3 reps in reserve.',
    'exercise.prescription.progression': 'Add reps, then load; slower return',
    'exercise.safety.cautions': ['Stop if sharp pain, numbness or tingling occurs.', 'Load is user-chosen: start light and press without the trunk twisting off the pad.', 'At the end of the set let the stack come down under control before letting go.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.muscleNotes.obliques_r': 'Keep the trunk square against the one-sided push.', 'exercise.muscleNotes.obliques_l': 'Keep the trunk square against the one-sided push.',
  },
  cues: ['Sit back on the reclined pad with the feet flat; right hand palm down on the right handle, left hand resting on the left thigh; arm extended up and forward.', 'Breathe in and let the handle come back along the arc to beside the upper chest, elbow about 45-60 degrees from the trunk.', 'Pause with the hand beside the upper chest; both shoulder blades stay on the pad, hips square.', 'Breathe out and press the handle up and forward until the arm is long; do not let the trunk twist toward the handle.', 'Squeeze with the arm long; switch sides after the set.'],
  kin: [
    ['Elbow flexion', 'From well bent with the hand beside the chest to nearly straight (clinical opinion)'],
    ['Elbow flare', 'About 45-60 degrees from the trunk at the chest (clinical opinion)'],
    ['Grip', 'Pronated: palm down on the horizontal handle (clinical opinion)'],
    ['Lever', 'The handle rides an incline arc: up and forward from the upper chest (clinical opinion)'],
    ['Trunk', 'Back on the pad, little trunk work compared with free-weight or standing presses (Saeterbakken and Fimland 2012)', ['saeterbakken2012']],
    ['Anti-rotation', 'Pressing with one arm asks the trunk to resist twisting toward the working side (clinical opinion)'],
    ['Incline', 'Incline pressing raised the upper (clavicular) pectoralis compared with flat pressing (Rodriguez-Ridao 2020)', ['rodriguez2020']],
    ['Tempo', 'Controlled, about 2 s back and 1-1.5 s press (clinical opinion)'],
  ],
});
let rest = null;
const along = (S, Fr, u, v, w) => V.add(V.add(V.add(S, V.scale(Fr.u, u)), V.scale(Fr.v, v)), V.scale(Fr.w, w)).map(r1);
const R = G3.arcPress(meta, {
  type: 'chest_press', params: { load: 'stack', back: { angle: 35, h: 72 } },
  seat: { knee: 85, footAhead: 10 },
  prep: (b) => { rest = G3.restHandOnThigh(b); },
  arc: (W0, S, Fr) => ({ G0: along(S, Fr, -10, 20, 6), G1: along(S, Fr, 8, 50, 6), radius: 95, side: 1 }),
  range: (A1) => G3.rangeOf(0, A1, 3).map((v, i) => (i === 0 ? 0 : v)),
  palm: (Fr) => V.norm(V.add(V.scale(Fr.u, -1), V.scale(Fr.v, 0.2))),
  elbow0: (W0, S, Fr) => V.add(S, V.scale(CH.upperArmDir(Fr, 55, 25), L.UA)),
  elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(V.add(G1, V.scale(Fr.u, -6)), S)), L.UA)),
  uni: (p) => { const q = clone(p); for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(rest.ch[`${j}_l`]); return q; },
});
G3.kinPress(R, { grip: 'Right palm down on the handle; left hand on the left thigh', bottom: 'with the hand beside the upper chest', rows: { Incline: [`Back pad reclined ${R.M.P.back.angle}°`, 'Hand finishes above the shoulder'], 'Anti-rotation': ['Both shoulder blades on the pad', 'Trunk square, hips level'] } });
console.log(G3.summary('Machine Stack Seated Incline Single Arm Chest Press', R));
