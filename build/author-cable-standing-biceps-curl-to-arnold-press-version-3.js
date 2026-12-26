// Cable Standing Biceps Curl to Arnold Press (VERSION 3):
// standing tall facing a low pulley about a metre in front and a little to the right, feet hip width (planted leg contacts),
// knees soft, left hand on the hip. The right hand holds a D-handle, arm hanging, palm forward. One continuous rep: the
// elbow stays by the side while the hand curls up to the front of the shoulder (palm facing you), then the forearm turns
// (palm in, then forward) as the hand presses overhead until the arm is long - the Arnold press finish. The way down
// reverses the path: lower to the shoulder turning the palm back toward you, then uncurl to the side. authoredSide
// 'right'. Family build/families/b8-33.js.
const P = require('./families/b8-33');
const { K, L, V, r1 } = P;

const ID = 'cable-standing-biceps-curl-to-arnold-press-version-3';
const meta = P.meta({
  id: ID, name: 'Cable Standing Biceps Curl to Arnold Press (VERSION 3)', url: '',
  aliases: ['Single-arm cable curl to Arnold press', 'One-arm cable curl and rotating press', 'Cable curl into Arnold press'],
  bodyPart: 'Shoulders (front and side deltoid)', secondary: ['Upper arms (biceps, triceps)', 'Core'], equipment: ['Cable machine (low pulley)', 'D-handle'],
  mechanics: 'Compound (curl + press)', plane: 'Sagittal', uni: true,
  muscles: { target: ['ant_deltoid_r', 'biceps_r'], synergist: ['lat_deltoid_r', 'triceps_r', 'upper_traps_r', 'serratus_r', 'forearm_flexors_r'], stabilizer: ['obliques*', 'core', 'glute_med*'] },
  notes: { ant_deltoid_r: 'Drives the press overhead; the Arnold turn starts it from the front of the shoulder.', biceps_r: 'Curls the handle to the shoulder.', lat_deltoid_r: 'Helps as the elbow opens out during the turn.', triceps_r: 'Straightens the elbow overhead.', upper_traps_r: 'Upward rotation of the shoulder blade.', serratus_r: 'Upward rotation and holds the blade to the ribs.', forearm_flexors_r: 'Grip the handle and help the curl.', obliques: 'One-arm load: resist bending toward the cable.', core: 'Keeps the ribs down overhead.', glute_med: 'Keeps the pelvis level.' },
  breathing: ['Breathe out through the curl and press, breathe in on the way down.', 'About 2 s up, short pause, 2.5 s down'],
  rx: ['3', '8-12', '2-0.4-2.5-0.5 (up-hold-down-pause, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Arm by the side', 0.5, 'Stand tall facing a low pulley set in front and a little to your right, feet hip width, left hand on the hip. Hold the handle in the right hand, arm hanging, palm forward.'],
    ['lift', 'Curl, turn and press', 2.0, 'Breathe out; curl the handle to the shoulder, then turn the palm forward as you press it overhead.'],
    ['top', 'Arm long overhead', 0.4, 'Arm long overhead, palm forward; ribs down.'],
    ['lower', 'Lower and uncurl', 2.5, 'Breathe in; lower to the shoulder turning the palm back toward you, then uncurl to the side.'],
    ['reset', 'Pause', 0.5, 'Short pause with the arm long, then repeat; switch arms after the set.'],
  ],
  mistakes: [['Swinging the curl with the hips', 'Keep the elbow by the side and the trunk still for the curl.'], ['Leaning away from the cable', 'Brace the trunk; lighten the stack.'], ['Skipping the turn', 'Turn the palm from facing you to forward as you press.'], ['Arching the back overhead', 'Ribs down, glutes tight.']],
  kin: [['Elbow flexion', 'From straight to about 130 degrees (curl), then straight again overhead (clinical opinion); curl variations change biceps and brachioradialis activity (Coratella 2023)', ['coratella2023']], ['Shoulder elevation', 'From the arm by the side to about 160-170 degrees overhead (clinical opinion)'], ['Forearm rotation', 'Palm forward, then facing you at the shoulder, then forward overhead (clinical opinion)'], ['Trunk', 'Upright; standing one-arm presses load the trunk (Saeterbakken 2012)', ['saeterbakken2012']], ['Cable', 'Low pulley in front and a little to the side, so the cable stays clear of the arm and face (clinical opinion)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['coratella2023', 'saeterbakken2012', 'campos2020'],
  safety: { cautions: ['Shoulder pain in the turn: press without turning (neutral grip).'], modify: ['Split stance for balance.'], regressions: ['Lighter stack.', 'Separate cable curls and single-arm cable presses.'], progressions: ['Pause at the shoulder between curl and press.', 'Slower lowering (3 s).'] },
  measure: ['kneeFlexion', 0, 40], cameraOver: { threeQuarter: { yaw: 15, pitch: 12, label: '3/4' } },
});

const st = P.standHip(), base = L.clone(st.pose), contacts = st.contacts;
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p;
const ANCHOR = [r1(S[0] + 95), 10, r1(S[2] + 12)];
const E = V.add(S, [2, -L.UA, 3]);
const grip = [[0, V.add(S, [9, -52, 6])], [0.25, V.add(S, [24, -5, 4])], [0.45, V.add(S, [16, 3, 2])], [0.7, V.add(S, [8, 26, 4])], [1, V.add(S, [4, 58, 3])]];
const palm = [[0, [1, 0, 0]], [0.45, [-0.6, 0, -0.8]], [0.7, [0.2, 0, -1]], [1, [1, 0, -0.2]]];
const elbow = [[0, E], [0.45, V.add(S, [7, -23.3, 4])], [0.7, V.add(S, [6, -10, 21.5])]];
const { keys, err } = P.keys({
  base, contacts, N: 12, guess: { plane: 80, elev: 6, axial: 20, pron: 0, flex: 8 },
  gripAt: (f, k) => K.through(grip, f), palmAt: (f) => V.norm(K.through(palm, f)), wPalm: 1,
  elbowAt: (f) => (f <= 0.7 ? K.through(elbow, f) : null), wElbowAt: () => 0.6,
});
const ex = K.assemble(meta, contacts, keys, [K.tower(ANCHOR, [6, 12]), K.handle(ANCHOR)], { linear: true });
P.autoMeasure(ex);
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')], maxJump: 8 });
const Wb = L.fk(keys[0], contacts), Wm = L.fk(keys[5], contacts), Wt = L.fk(keys[keys.length - 1], contacts);
P.finish(ID, meta.exercise.name, ex, rep, {
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), `${K.deg(K.elbowAng(Wm))} at the shoulder, ${K.deg(K.elbowAng(Wt))} overhead`], 'Shoulder elevation': [K.deg(K.humElev(Wb)), K.deg(K.humElev(Wt))],
  'Forearm rotation': ['Palm forward', 'Palm facing you at the shoulder, forward overhead'], Trunk: [K.leanText(Wb), K.leanText(Wt)],
  Cable: [`Low pulley ${r1(ANCHOR[0] - S[0])} cm in front, ${r1(ANCHOR[2] - S[2])} cm out to the right`, `Clear of the body by at least ${rep.lines.handle_r.d} cm`], Tempo: K.tempoText(meta),
}, Object.fromEntries(Object.entries(err).map(([k, e]) => [k, [e.grip, e.elbow]])));
