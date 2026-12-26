// Machine Sitting JM Press: seated on a selectorized
// press machine (prop kind 'lever_machine', type chest_press, iso-lateral arms hanging from a pivot above), back on the 10
// degree pad, feet flat. Palms down on handles set narrow (hands inside the shoulders), elbows tucked and pointing forward
// and down: from the arms extended in front at chest height the elbows bend and drift down so the handles come back along
// the lever arc to just in front of the upper chest and chin (the JM press path, between a close-grip press and a
// triceps extension), then the elbows straighten again. Bilateral, right arm solved on the arc and mirrored.
// Family build/families/gear-g3m.js (arcPress); meta from build/families/b8-06.js.
const L = require('./lib');
const { V, r1 } = L;
const CH = require('./families/b3-chest');
const C = require('./families/eq-cable');
const G3 = require('./families/gear-g3m');
const F = require('./families/b8-06');
const meta = F.meta({
  id: 'lever-sitting-jm-press', name: 'Machine Sitting JM Press', base: 'dumbbell-jm-press', url: F.gv('videos', 21613, 'lever-sitting-jm-press-male'),
  aliases: ['Machine JM press', 'Seated JM press machine', 'Lever seated JM press'],
  equipment: ['Selectorized press machine (weight stack, lever arms, horizontal handles)'], camera: 'side', measure: { name: 'hipFlexion', min: 65, max: 95 },
  cues: ['Sit with the back on the pad and the feet flat; palms down on the handles, hands a little inside shoulder width, arms extended in front at chest height, elbows tucked.',
    'Breathe in and let the elbows bend and drift down so the handles come back toward the upper chest and chin, elbows pointing forward and down.',
    'Handles just in front of the upper chest, forearms angled back, elbows still tucked; no contact with the face.',
    'Breathe out and press the handles back out, straightening the elbows.', 'Arms extended, shoulders down; reset and repeat.'],
  kin: [['Elbow flexion', 'From nearly straight to deeply bent (about 110-120 degrees) at the chest (clinical opinion)'], ['Upper arm angle', 'Upper arms tucked, travelling from in front of the shoulders down toward the ribs as the elbows bend (clinical opinion)'], ['Grip', 'Pronated and narrow: hands a little inside the shoulders (clinical opinion)'], ['Lever', 'The handles ride an arc back toward the upper chest about a pivot above the athlete (machine design)'], ['Trunk', 'Back on the pad, feet planted (clinical opinion)'], ['Tempo', 'Controlled, about 2 s back and 1-1.5 s press (clinical opinion)']],
  set: {
    'exercise.prescription.load': 'Stack load is user-chosen: set the pin to a weight you can control for the target reps with the elbows tucked and 2-3 reps in reserve.',
    'exercise.safety.cautions': ['Elbow pain: the JM press loads the elbow heavily; reduce the depth or switch to a close-grip machine press (clinical opinion).', 'Bring the handles to the upper chest, never to the face.', 'Keep the wrists straight over the forearms.', 'Stop if sharp pain, numbness or tingling occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.safety.modify': ['Shorter range: stop a hand-width in front of the chest.', 'Lighter stack load while learning the elbow path.'],
    'exercise.safety.regressions': ['Close-grip machine chest press.', 'Cable triceps pushdown.'], 'exercise.safety.progressions': ['Heavier stack load.', 'Pause 1 s at the chest.', 'Dumbbell or barbell JM press.'],
    'exercise.mechanics': 'Compound (elbow extension with some shoulder flexion)',
  },
});
const along = (S, Fr, u, v, w) => V.add(V.add(V.add(S, V.scale(Fr.u, u)), V.scale(Fr.v, v)), V.scale(Fr.w, w)).map(r1);
const R = G3.arcPress(meta, {
  type: 'chest_press', seq: true, NK: +(process.env.NK ?? 12), ease: (f) => f, params: { load: 'stack' },
  arc: (W0, S) => { const z = r1(S[2] - 6); return { G0: [r1(S[0] + +(process.env.GX ?? 30)), r1(S[1] + +(process.env.GY ?? 4)), z], G1: [r1(S[0] + 56), r1(S[1] - 8), z], radius: +(process.env.RAD ?? 90), side: 1 }; },
  palm: (Fr) => V.norm(V.add(V.scale(Fr.u, -1), V.scale(Fr.v, 0.2))), wPalm: +(process.env.WP ?? 0.5), wElbow: 1.5,
  g0: { plane: 88, elev: 45, axial: -80, pron: 90, flex: 110 }, g1: { plane: 88, elev: 82, axial: -80, pron: 90, flex: 15 },
  elbow0: (W0, S) => V.add(S, V.scale(V.norm([0.7, -0.7, 0.08]), L.UA)),
  elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(V.add(G1, [0, -5, 0]), S)), L.UA)),
});
const { set, Wt, Wb } = R, d = G3.deg;
G3.kinPress(R, { grip: `Palms down, hands ${r1(2 * R.arc.G0[2])} cm apart (inside the shoulders)`, bottom: 'with the handles in front of the upper chest',
  rows: { 'Upper arm angle': [`${d(V.angle(V.sub(Wt.elbow_r.p, Wt.shoulder_r.p), [0, -1, 0]))} from vertical with the arms extended`, `${d(V.angle(V.sub(Wb.elbow_r.p, Wb.shoulder_r.p), [0, -1, 0]))} from vertical, elbows pointing forward and down`] } });
console.log(G3.summary('Machine Sitting JM Press', R));
