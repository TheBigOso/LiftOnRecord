// Cable Rear Delt Row (stirrups):
// standing tall facing a cable tower with the pulley at about shoulder height, feet hip width (planted leg contacts),
// knees soft. Two stirrup (D-) handles are clipped to the one cable, one in each hand, palms down. From the arms reaching
// forward toward the pulley (shoulder blades forward), the handles are rowed back with the elbows high and wide (upper
// arms about level with the shoulders, out to the sides) until the hands are beside the front of the shoulders and the
// elbows are just behind the body line; the shoulder blades draw together. Bilateral (right arm solved, left mirrored).
// Family build/families/b7-06.js (writeMeta, solveKeys, assemble, check).
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/b3-shoulders');
const B = require('./families/b5-cablepull');
const K = require('./families/b7-06');
const ID = 'cable-rear-delt-row-stirrups';
const meta = K.writeMeta({
  id: ID, name: 'Cable Rear Delt Row (stirrups)', url: '',
  aliases: ['Cable rear delt row with two handles', 'Standing cable high row to the shoulders', 'Wide-elbow cable row (stirrups)'],
  bodyPart: 'Shoulders (posterior deltoid)', secondary: ['Upper back (rhomboids, middle trapezius)'], equipment: ['Cable machine (pulley at shoulder height)', 'Two stirrup (D-) handles'],
  difficulty: 'Beginner', mechanics: 'Compound (pull)', plane: 'Transverse',
  muscles: { target: ['post_deltoid*', 'rhomboids_midtrap*'], synergist: ['infraspinatus*', 'lat_deltoid*', 'biceps*', 'upper_traps*'], stabilizer: ['core', 'forearm_flexors*'] },
  notes: { post_deltoid: 'Prime mover: pulls the upper arm back in the horizontal plane with the elbow high.', rhomboids_midtrap: 'Draw the shoulder blades together at the end of the row (Oyama 2010).', infraspinatus: 'Rotator cuff: holds the arm turned and the shoulder centred.', lat_deltoid: 'Holds the arm up at shoulder height.', biceps: 'Bends the elbow as the hands come in.', upper_traps: 'Steadies the shoulder blade; do not shrug.', core: 'Keeps the trunk still against the cable.', forearm_flexors: 'Grip the handles.' },
  breathing: ['Breathe out as you row the handles back, breathe in as the arms reach forward.', 'About 1.2 s back, short squeeze, about 2 s forward'],
  rx: ['3', '12-15', '1-0.5-2-0.5 (row-squeeze-return-pause, seconds)', '2 times a week', 'Add reps, then a small step of stack weight'],
  phases: [
    ['setup', 'Arms reaching forward', 0.5, 'Stand facing a pulley set at about shoulder height with a stirrup handle in each hand, palms down, feet hip width, knees soft; arms long toward the pulley.'],
    ['row', 'Row, elbows high and wide', 1.2, 'Breathe out and row the handles back, elbows high and out to the sides at about shoulder height.'],
    ['squeeze', 'Squeeze', 0.5, 'Hands beside the front of the shoulders, elbows just behind the body line; squeeze the shoulder blades together without shrugging.'],
    ['return', 'Reach forward', 2.0, 'Breathe in and let the arms reach forward under control, shoulder blades sliding forward.'],
    ['reset', 'Pause', 0.5, 'Brief pause with the arms long and the cable taut.'],
  ],
  mistakes: [['Elbows dropping to the sides (a mid-back row)', 'Keep the upper arms about level with the shoulders.'], ['Shrugging the shoulders up', 'Keep the shoulders down and pull the shoulder blades back.'], ['Leaning back to move the stack', 'Stay tall and lighten the load.'], ['Pulling the elbows far behind the body', 'Stop when the elbows are just behind the body line.']],
  kin: [['Shoulder abduction', 'Upper arms about level with the shoulders: horizontal abduction targets the posterior deltoid (Franke 2015)', ['franke2015']], ['Elbow flexion', 'From nearly straight to about 90 degrees (clinical opinion)'], ['Shoulder blades', 'Protracted at the start, retracted at the end; retraction work drives the rhomboids and middle trapezius (Oyama 2010)', ['oyama2010']], ['Grip', 'Palms down on two D-handles from one cable (clinical opinion)'], ['Cable', 'Pulley at about shoulder height in front (clinical opinion)'], ['Tempo', 'Controlled, slower forward (clinical opinion)']],
  sources: ['franke2015', 'oyama2010'],
  safety: { cautions: ['Shoulder pain at the back of the row: shorten the range.'], modify: ['Lower the elbows a little if the shoulders pinch.'], regressions: ['Lighter stack.', 'Band rear delt row.'], progressions: ['Slower return (3 s).', 'Pause 1 s in the squeeze.'] },
  measure: ['kneeFlexion', 3, 15], cameraOver: { threeQuarter: { yaw: 130, pitch: 16, label: '3/4' } }, camera: 'threeQuarter',
});
const st = F.standing({ stance: 13, knee: 8, lean: 2 });
const trunkAt = (f, k) => { const p = clone(st.pose); p.ch.sc_r = { protract: r1(12 - 24 * k), elevate: r1(-1 - 2 * k) }; p.ch.sc_l = clone(p.ch.sc_r); return p; };
const W0 = L.fk(trunkAt(0, 0), st.contacts), W1 = L.fk(trunkAt(1, 1), st.contacts), S0 = W0.shoulder_r.p, S1 = W1.shoulder_r.p;
const ANCHOR = [r1(S0[0] + 150), r1(S0[1] - 4), 0];
const REACH = L.reach(10) + 7;
const toA = V.norm(V.sub(ANCHOR, [S0[0], S0[1], 0]));
const G0 = V.add([S0[0], S0[1] - 3, 9], V.scale(toA, Math.sqrt(REACH * REACH - (S0[2] - 9) ** 2))).map(r1);
const E1 = V.add(S1, V.scale(B.armDir(-12, 82), L.UA));
const G1 = [r1(E1[0] + 22), r1(E1[1] + 2), r1(E1[2] - 4)];
const D0 = V.norm(V.sub(G0, S0)), D1 = V.norm(V.sub(E1, S1));
const { keys, err } = K.solveKeys({
  base: st.pose, contacts: st.contacts, trunkAt, N: 10, guess: { plane: 85, elev: 85, axial: -10, pron: 170, flex: 10 },
  gripAt: (f, k) => B.lerpV(G0, G1, k), elbowAt: (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA)), wElbowAt: (k) => 0.3 + 1.0 * k,
  palmAt: () => [0, -1, 0], axis: [0, 0, 1], wPalm: 2,
});
const props = [K.tower(ANCHOR, [12, 0]), K.handle(ANCHOR, 'r'), K.handle(ANCHOR, 'l')];
const ex = K.assemble(meta, st.contacts, keys, props, { linear: true });
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r'), K.handleClear('l')] });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[keys.length - 1], st.contacts);
K.fill(ex, {
  'Shoulder abduction': [`${K.deg(K.humElev(Wb))} (arms toward the pulley)`, `${K.deg(K.humElev(Wt))}, elbows ${Math.round(Wt.elbow_r.p[0] - Wt.shoulder_r.p[0])} cm in front of the shoulders`],
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], 'Shoulder blades': ['Protracted (reaching forward)', 'Retracted (drawn together)'],
  Grip: ['Palms down, one handle in each hand', `Hands ${Math.round(2 * Wt.wrist_r.p[2])} cm apart at the end`],
  Cable: [`Pulley ${ANCHOR[1]} cm high, ${Math.round(ANCHOR[0] - S0[0])} cm in front of the shoulders`, `Clear of the body by at least ${Math.min(rep.lines.handle_r.d, rep.lines.handle_l.d)} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary(meta.exercise.name, ex, rep), '\n  err', JSON.stringify(err));
