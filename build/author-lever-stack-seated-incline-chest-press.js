// Machine Stack Seated Incline Chest Press: seated on a
// selectorized incline chest press (prop kind 'lever_machine', type chest_press, weight stack, back pad reclined 35
// degrees, horizontal handles), feet flat. Palms down (pronated): from beside the upper chest the handles ride the lever
// arc up and forward to the arms extended. Bilateral, right arm solved on the arc and mirrored. Family
// build/families/gear-g3m.js (arcPress), set-up as author-lever-incline-hammer-chest-press.js with the stack and the
// horizontal handles.
const L = require('./lib');
const { V, r1 } = L;
const CH = require('./families/b3-chest');
const G3 = require('./families/gear-g3m');
const B7 = require('./families/b7-01');
const meta = B7.metaFrom({
  id: 'lever-stack-seated-incline-chest-press', name: 'Machine Stack Seated Incline Chest Press', base: 'lever-incline-hammer-chest-press',
  url: '',
  aliases: ['Selectorized incline chest press', 'Seated incline press machine', 'Incline chest press machine (weight stack)'],
  set: {
    'exercise.equipment': ['Selectorized incline chest press (weight stack, lever arms, horizontal handles)'],
    'exercise.prescription.load': 'Stack load is user-chosen: set the pin to a weight you can press for the target reps with the back on the pad and 1-3 reps in reserve.',
    'exercise.prescription.progression': 'Add reps, then move the pin down one plate; slower return',
    'exercise.safety.cautions': ['Stop if sharp pain, numbness or tingling occurs.', 'Load is user-chosen: start light and press without the back leaving the pad.', 'At the end of the set let the stack come down under control before letting go.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
  },
  cues: ['Set the seat so the handles start level with the upper chest; sit back on the reclined pad with the feet flat. Palms down on the horizontal handles, arms extended up and forward.', 'Breathe in and let the handles come back along the arc to the upper chest, elbows about 45-60 degrees from the trunk.', null, null, 'Squeeze the upper chest with the arms long; keep the head on the pad and do not let the stack touch down.'],
  kin: [
    ['Elbow flexion', 'From well bent with the hands beside the chest to nearly straight (clinical opinion)'],
    ['Elbow flare', 'About 45-60 degrees from the trunk at the chest (clinical opinion)'],
    ['Grip', 'Pronated: palms down on horizontal handles a little outside the shoulders (clinical opinion)'],
    ['Lever', 'The handles ride an incline arc: up and forward from the upper chest (clinical opinion)'],
    ['Trunk', 'Back on the pad, little trunk work compared with free-weight or standing presses (Saeterbakken and Fimland 2012)', ['saeterbakken2012']],
    ['Incline', 'Incline pressing raised the upper (clavicular) pectoralis compared with flat pressing; very steep inclines shift work to the front deltoid (Rodriguez-Ridao 2020; Lauver 2016)', ['rodriguez2020', 'lauver2016']],
    ['Tempo', 'Controlled, about 2 s back and 1-1.5 s press (clinical opinion)'],
  ],
});
const along = (S, Fr, u, v, w) => V.add(V.add(V.add(S, V.scale(Fr.u, u)), V.scale(Fr.v, v)), V.scale(Fr.w, w)).map(r1);
const R = G3.arcPress(meta, {
  type: 'chest_press', params: { load: 'stack', back: { angle: 35, h: 72 } },
  seat: { knee: 85, footAhead: 10 },
  arc: (W0, S, Fr) => ({ G0: along(S, Fr, -10, 20, 6), G1: along(S, Fr, 8, 50, 6), radius: 95, side: 1 }),
  palm: (Fr) => V.norm(V.add(V.scale(Fr.u, -1), V.scale(Fr.v, 0.2))),
  elbow0: (W0, S, Fr) => V.add(S, V.scale(CH.upperArmDir(Fr, 55, 25), L.UA)),
  elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(V.add(G1, V.scale(Fr.u, -6)), S)), L.UA)),
});
G3.kinPress(R, { grip: 'Palms down on horizontal handles', bottom: 'with the hands beside the upper chest', rows: { Incline: [`Back pad reclined ${R.M.P.back.angle}°`, 'Hands finish above the shoulders'] } });
console.log(G3.summary('Machine Stack Seated Incline Chest Press', R));
