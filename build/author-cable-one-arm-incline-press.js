// Cable One Arm Incline Press: back on an adjustable bench set
// to about 40 degrees between cable towers, feet flat on the floor (planted leg contacts), left hand on the hip. The
// right hand holds a D-handle (palm forward, overhand) on the cable from a low pulley out to the right and behind the
// bench. From the handle beside the upper chest, elbow out and below the bench line, the hand presses up and slightly in
// until the arm is long over the shoulder, square to the trunk, then lowers under control. authoredSide 'right'.
// Family build/families/b8-33.js.
const P = require('./families/b8-33');
const { K, L, V, r1 } = P;

const ID = 'cable-one-arm-incline-press';
const meta = P.meta({
  id: ID, name: 'Cable One Arm Incline Press', url: '',
  aliases: ['Single-arm incline cable press', 'One-arm cable incline chest press', 'Unilateral incline bench cable press'],
  bodyPart: 'Chest (upper pectoralis)', secondary: ['Shoulders (front)', 'Upper arms (triceps)'], equipment: ['Cable machine (low pulley)', 'D-handle', 'Adjustable bench (about 40 degrees)'],
  mechanics: 'Compound (push)', plane: 'Sagittal', uni: true,
  muscles: { target: ['pec_r'], synergist: ['ant_deltoid_r', 'triceps_r', 'serratus_r'], stabilizer: ['core', 'obliques*', 'forearm_flexors_r', 'post_deltoid_r'], lengthened: ['pec_r'] },
  notes: { pec_r: 'Prime mover: the incline shifts work toward the clavicular (upper) fibres (Rodriguez-Ridao 2020).', ant_deltoid_r: 'Helps lift the arm forward.', triceps_r: 'Straightens the elbow.', serratus_r: 'Reaches the shoulder blade forward at the top.', core: 'Keeps the back on the pad.', obliques: 'Stop the trunk turning toward the cable.', forearm_flexors_r: 'Grip the handle.', post_deltoid_r: 'Steadies the shoulder at the bottom.' },
  phases: [
    ['setup', 'Handle at the chest', 0.5, 'Lie back on a bench set to about 40 degrees, feet flat, left hand on the hip. Hold the handle at the right side of the upper chest, palm forward, elbow out and a little below the bench line.'],
    ['press', 'Press up', 1.3, 'Breathe out and press the handle up and slightly in until the arm is long over the shoulder.'],
    ['top', 'Arm long', 0.4, 'Brief squeeze at the top without lifting the shoulder off the pad.'],
    ['lower', 'Lower', 2.0, 'Breathe in and lower the handle back beside the chest under control.'],
    ['reset', 'Stretch', 0.5, 'Short pause with the chest open, then press again; switch arms after the set.'],
  ],
  mistakes: [['Twisting off the bench toward the cable', 'Keep both shoulder blades on the pad.'], ['Elbow flared straight out at 90 degrees', 'Keep the elbow about 45-60 degrees from the trunk.'], ['Locking out hard and shrugging', 'Stop with the arm long, shoulder down.'], ['Dropping the handle', 'Lower in about 2 s.']],
  kin: [['Bench angle', 'About 30-45 degrees; upper chest activity is highest at moderate inclines (Rodriguez-Ridao 2020)', ['rodriguez2020']], ['Elbow flexion', 'From about 90-100 degrees to nearly straight (clinical opinion)'], ['Shoulder flexion', 'From the elbow below the bench line to the arm square to the trunk (clinical opinion)'], ['Cable', 'Low pulley out to the side and behind the bench (clinical opinion)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['rodriguez2020', 'lauver2016', 'saeterbakken2012'],
  safety: { cautions: ['Shoulder pain at the bottom: stop the hand level with the chest.'], modify: ['Lower incline (30 degrees).'], regressions: ['Lighter stack.', 'One-arm dumbbell incline press.'], progressions: ['Pause at the chest.', 'Slower lowering (3 s).'] },
  measure: ['trunkFlexion', 0, 80], cameraOver: { threeQuarter: { yaw: 70, pitch: 22, label: '3/4' } },
});

const b = P.incline(40), contacts = b.contacts;
const base = P.S2.leftOnHip(L.clone(b.pose));
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p, fr = P.trunkFrame(W0);
const ANCHOR = [r1(S[0] - 25), 30, r1(S[2] + 62)];
const G0 = P.at(S, fr, -3, 9, 12), G1 = P.at(S, fr, 4, 58, -5);
const E0 = V.add(S, V.scale(V.norm(V.add(V.scale(fr.up, -0.55), V.add(V.scale(fr.fw, -0.45), [0, 0, 0.7]))), L.UA));
const { keys, err } = P.keys({
  base, contacts, guess: { plane: 40, elev: 70, axial: -60, pron: 90, flex: 100 },
  gripAt: (f, k) => K.lerp(G0, G1, k), elbowAt: (f, k) => (k < 0.3 ? E0 : null), wElbowAt: () => 0.3,
  palmAt: () => V.scale(fr.up, -1), wPalm: 0.8,
});
const ex = K.assemble(meta, contacts, keys, [b.bench.prop, K.tower(ANCHOR, [-6, 12]), K.handle(ANCHOR)], { linear: true });
P.autoMeasure(ex);
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')] });
const Wb = L.fk(keys[0], contacts), Wt = L.fk(keys[keys.length - 1], contacts);
const flexOf = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
P.finish(ID, meta.exercise.name, ex, rep, {
  'Bench angle': ['Back pad at 40°, back on the pad', 'Unchanged'], 'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))],
  'Shoulder flexion': [`${K.deg(flexOf(Wb))} from the trunk line`, K.deg(flexOf(Wt))],
  Cable: [`Low pulley ${ANCHOR[1]} cm high, ${r1(S[0] - ANCHOR[0])} cm behind and ${r1(ANCHOR[2] - S[2])} cm out from the shoulder`, `Clear of the body by at least ${rep.lines.handle_r.d} cm`], Tempo: K.tempoText(meta),
}, Object.fromEntries(Object.entries(err).map(([k, e]) => [k, [e.grip, e.elbow]])));
