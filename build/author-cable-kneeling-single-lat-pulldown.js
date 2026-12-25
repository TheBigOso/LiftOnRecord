// Cable Kneeling Single Lat Pulldown: tall kneeling on a
// mat facing a cable tower (both knees down, toes tucked: planted leg contacts), a D-handle on the high pulley above and
// in front. The right arm reaches up toward the pulley; the elbow then drives down and back to the side of the ribs,
// palm turning from forward to facing in, shoulder blade pulled down, and returns up under control. The left hand rests
// on the hip. Authored on the right arm (the player mirrors). Family build/families/b8-34.js.
const X = require('./families/b8-34');
const { L, V, r1, clone, K } = X;
const B = require('./families/b5-cablepull');

const ID = 'cable-kneeling-single-lat-pulldown';
const meta = K.writeMeta({
  id: ID, name: 'Cable Kneeling Single Lat Pulldown', url: '',
  aliases: ['Kneeling one-arm cable pulldown', 'Tall-kneeling single-arm lat pulldown', 'Kneeling unilateral high-pulley pulldown'],
  bodyPart: 'Back (lats)', secondary: ['Upper arms (biceps)', 'Back (lower trapezius)'], equipment: ['Cable machine (high pulley)', 'D-handle', 'Exercise mat'],
  difficulty: 'Beginner', mechanics: 'Compound (shoulder adduction and extension, elbow flexion)', plane: 'Frontal', uni: true,
  muscles: { target: ['lats*'], synergist: ['biceps*', 'rhomboids_midtrap*', 'post_deltoid*', 'forearm_flexors*'], stabilizer: ['core', 'obliques*', 'glute_max*'] },
  notes: { lats: 'Prime mover: shoulder adduction and extension against the high pulley (Lusk 2010 on pulldown grips).', biceps: 'Bend the elbow.', rhomboids_midtrap: 'Pull the shoulder blade down and back.', post_deltoid: 'Helps extend the shoulder.', forearm_flexors: 'Grip the handle.', core: 'Keeps the kneeling trunk tall.', obliques: 'Stop the trunk side-bending toward the working arm.', glute_max: 'Keep the hips extended in tall kneeling.' },
  breathing: ['Breathe out as the elbow drives down, breathe in as the arm goes up.', 'About 1.2 s down, short hold, 2 s up'],
  rx: ['2-3 per arm', '10-12', '1.2-0.4-2-0.5 (pull-hold-return-pause, seconds)', '2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Arm long overhead', 0.5, 'Kneel tall facing the tower, the handle in the right hand, arm long toward the high pulley, left hand on the hip.'],
    ['pull', 'Elbow to the ribs', 1.2, 'Breathe out and drive the right elbow down to the side of the ribs, palm turning to face in.'],
    ['hold', 'Squeeze', 0.4, 'Pull the shoulder blade down and squeeze.'],
    ['return', 'Reach up', 2.0, 'Let the arm reach up slowly; feel the stretch along the side.'],
    ['reset', 'Reach', 0.5, 'Short pause at full reach, then repeat; switch arms after the set.'],
  ],
  mistakes: [['Side-bending toward the arm', 'Keep the trunk tall and square.'], ['Pulling with the hand', 'Lead with the elbow.'], ['Shrugging', 'Keep the shoulder away from the ear at the bottom.'], ['Sitting back on the heels', 'Keep the hips forward over the knees.']],
  kin: [['Shoulder adduction', 'From the arm overhead to the elbow at the ribs (clinical opinion; Lusk 2010)', ['lusk2010']], ['Elbow flexion', 'From nearly straight to about 110 degrees (clinical opinion)'], ['Grip', 'Palm forward turning to neutral (clinical opinion)'], ['Trunk', 'Tall kneeling (clinical opinion)'], ['Tempo', 'Controlled, slower return (clinical opinion)']],
  sources: ['lusk2010'],
  safety: { cautions: ['Kneel on a mat or pad.'], modify: ['Knee discomfort: do it standing or seated.'], regressions: ['Band kneeling one-arm pulldown.', 'Lighter stack.'], progressions: ['Pause at the bottom.', 'Slower return (3 s).'] },
  measure: ['trunkFlexion', 0, 0], cameraOver: { threeQuarter: { yaw: 35, pitch: 14, label: '3/4' } },
});

const kn = X.kneeling(), contacts = kn.contacts;
const baseAt = (k) => { const p = X.kneelLean(kn, 3); p.ch.sc_r = { protract: r1(4 - 8 * k), elevate: r1(16 - 22 * k) }; p.ch.sc_l = { protract: 2, elevate: 2 }; p.ch.head_c1 = { rot: 0, flex: -8 }; return p; };
const W0 = L.fk(baseAt(0), contacts), W1 = L.fk(baseAt(1), contacts), S0 = W0.shoulder_r.p, S1 = W1.shoulder_r.p;
const REACH = L.reach(8) + 6, LH = B.leftHandOnHip(baseAt(1));
const ANCHOR = [r1(S0[0] + 45), 210, r1(S0[2] - 2)];
const G0 = V.add(S0, V.scale(V.norm(V.sub(ANCHOR, S0)), REACH));
const G1 = [r1(S1[0] + 10), r1(S1[1] - 22), r1(S1[2] + 4)];
const { keys, worst } = X.keys({
  N: 8, base: (f, k) => baseAt(k), contacts, gR: { plane: 60, elev: 155, axial: -30, pron: 90, flex: 10 },
  r: (f, k, W) => ({ grip: V.add(X.lerpV(G0, G1, k), [6 * Math.sin(Math.PI * k), 0, 0]), elbow: V.add(W.shoulder_r.p, V.scale(X.armDir(35 - 5 * k, 150 - 125 * k), L.UA)), wElbow: 0.4, palm: V.norm(X.lerpV([1, 0, 0], [0, 0, -1], k)), wPalm: 1.2 }),
  post: (p) => { for (const j of ['shoulder_l', 'elbow_l', 'wrist_l', 'sc_l']) p.ch[j] = clone(LH.ch[j]); return p; },
});
const props = [X.mat(0, 0, [80, 0.6, 60]), K.tower(ANCHOR, [14, 0]), K.handle(ANCHOR, 'r')];
const { ex, rep } = X.run(meta, contacts, keys, props, { minLine: 1, items: [K.handleClear('r')] });
const Wa = L.fk(keys[0], contacts), Wb = L.fk(keys[keys.length - 1], contacts);
const elv = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
K.fill(ex, {
  'Shoulder adduction': [`Upper arm ${X.deg(elv(Wa))} from the trunk line`, `${X.deg(elv(Wb))}, elbow at the ribs`], 'Elbow flexion': [X.deg(X.elbowAng(Wa)), X.deg(X.elbowAng(Wb))],
  Grip: ['Palm facing forward', 'Palm facing in'], Trunk: [`Tall kneeling, ${X.deg(Math.abs(X.trunkFwd(Wa)))} from vertical`, 'Unchanged'], Tempo: K.tempoText(meta),
});
console.log(K.summary(ID, ex, rep), '\n  worst', worst);
