// Cable Kneeling Military Press (VERSION 3): tall kneeling
// on both knees between two low pulleys (toes tucked, thighs vertical, planted leg contacts), each pulley about 70 cm out
// to the side and a little behind. A D-handle in each hand at the front of the shoulders, palms forward and turned a
// little in, elbows under the hands. Both hands press straight up until the arms are long overhead, then lower to the
// shoulders under control; the trunk stays tall (no arching). Bilateral, right arm solved on its path and mirrored.
// Family build/families/b7-06.js (meta writer, key solver, loop checks), after author-cable-single-arm-military-press.js;
// tall kneeling base b5-cablearms.js tallKneel.
const L = require('./lib');
const { V } = L;
const B = require('./families/b5-cablepull');
const CA = require('./families/b5-cablearms');
const K = require('./families/b7-06');

const ID = 'cable-kneeling-military-press-version-3';
const meta = K.writeMeta({
  id: ID, name: 'Cable Kneeling Military Press (VERSION 3)', url: '',
  aliases: ['Tall-kneeling two-arm cable overhead press', 'Kneeling cable shoulder press', 'Kneeling dual-cable military press'],
  bodyPart: 'Shoulders (anterior and lateral deltoid)', secondary: ['Triceps', 'Core'], equipment: ['Cable machine (two low pulleys)', 'Two D-handles', 'Mat'],
  difficulty: 'Intermediate', mechanics: 'Compound (push)', plane: 'Sagittal', uni: false,
  muscles: { target: ['ant_deltoid*', 'lat_deltoid*'], synergist: ['triceps*', 'upper_traps*', 'serratus*', 'pec*'], stabilizer: ['core', 'glute_max*', 'spinal_extensors*', 'forearm_flexors*'] },
  notes: { ant_deltoid: 'Prime mover: drives the arms up overhead.', lat_deltoid: 'Helps as the arms pass shoulder height.', triceps: 'Straighten the elbows at the top.', upper_traps: 'Upward rotation of the shoulder blades overhead.', serratus: 'Upward rotation and holds the shoulder blades to the ribs.', pec: 'Clavicular head helps at the start.', core: 'Kneeling takes the legs out, so the trunk must brace against arching (clinical opinion).', glute_max: 'Squeezed to keep the hips forward and the trunk tall on the knees.', spinal_extensors: 'Keep the trunk tall.', forearm_flexors: 'Grip the handles.' },
  breathing: ['Breathe out as you press, breathe in as you lower.', 'About 1.5 s up, short pause, 2 s down'],
  rx: ['3-4', '8-12', '1.5-0.3-2-0.5 (press-pause-lower-pause, seconds)', '1-2 times a week', 'Add reps, then load; a pause at the shoulders'],
  phases: [
    ['setup', 'Handles at the shoulders', 0.5, 'Kneel tall between two low pulleys, knees hip width on a mat, toes tucked. Hold a handle in each hand at the front of the shoulders, palms forward and turned a little in, elbows under the hands.'],
    ['press', 'Press overhead', 1.5, 'Breathe out and press both handles straight up until the arms are long overhead.'],
    ['top', 'Arms long', 0.3, 'Brief pause at the top; squeeze the glutes and keep the ribs down.'],
    ['lower', 'Lower to the shoulders', 2.0, 'Lower under control back to the front of the shoulders.'],
    ['reset', 'Pause, cables taut', 0.5, 'Short pause, then press again.'],
  ],
  mistakes: [['Arching the lower back as the arms go up', 'Squeeze the glutes and keep the ribs down; lighten the stack.'], ['Sitting back toward the heels', 'Keep the hips forward, thighs vertical.'], ['Pressing out in front instead of overhead', 'Finish with the hands over the shoulders.'], ['Letting the cables yank the arms down', 'Lower in about 2 s.']],
  kin: [['Shoulder elevation', 'From about shoulder height (elbows below the hands) to about 160-170 degrees overhead (clinical opinion)'], ['Elbow flexion', 'From about 100-120 degrees to nearly straight (clinical opinion)'], ['Trunk', 'Tall kneeling, upright: kneeling removes leg drive and asks the trunk to brace (clinical opinion); standing and unstable presses raise trunk muscle activity (Saeterbakken 2013)', ['saeterbakken2013']], ['Cable', 'Low pulleys out to the sides, a little behind, so the cables pull down and out (clinical opinion)'], ['Tempo', 'About 1.5 s up, 2 s down (clinical opinion)']],
  sources: ['saeterbakken2013'],
  safety: { cautions: ['Use a mat under the knees.', 'Shoulder pain overhead: shorten the range or press at a slight angle forward.'], modify: ['Half-kneeling version.'], regressions: ['Lighter stack.', 'Seated dumbbell shoulder press.'], progressions: ['Pause at the shoulders.', 'Slower lowering (3 s).'] },
  measure: ['kneeFlexion', 98, 118], cameraOver: { threeQuarter: { yaw: 50, pitch: 12, label: '3/4' } },
});

const TK = CA.tallKneel({ toePitch: 76 });
const base = JSON.parse(JSON.stringify(TK.pose)); base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: 0 };
const Wk = L.fk(base, TK.contacts), S = Wk.shoulder_r.p;
const ANCHOR = [-12, 10, 70], ANCHOR_L = [-12, 10, -70];
const G0 = V.add(S, [18, 12, 6]), G1 = V.add(S, [4, 58, 2]);
const E0 = V.add(S, V.scale(B.armDir(65, 45), L.UA));
const { keys, err } = K.solveKeys({
  base, contacts: TK.contacts, N: 8, mirror: true, guess: { plane: 40, elev: 30, axial: -80, pron: 90, flex: 130 },
  gripAt: (f, k) => { const g = K.lerp(G0, G1, k); g[0] += 4 * Math.sin(Math.PI * k); return g; }, palmAt: () => V.norm([1, 0, -0.35]), wPalm: 1.5,
  elbowAt: (f, k) => (k < 0.25 ? E0 : null), wElbowAt: () => 0.3,
});
const mat = { id: 'mat', kind: 'mat', center: [Wk.knee_r.p[0] - 6, 0, 0], size: [44, 1.5, 60] };
const ex = K.assemble(meta, TK.contacts, keys, [mat, K.tower(ANCHOR, [-8, 12], 'tower_r'), K.tower(ANCHOR_L, [-8, -12], 'tower_l'), K.handle(ANCHOR, 'r'), K.handle(ANCHOR_L, 'l')], { linear: true });
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r'), K.handleClear('l')] });
const Wb = L.fk(keys[0], TK.contacts), Wt = L.fk(keys[keys.length - 1], TK.contacts);
K.fill(ex, {
  'Shoulder elevation': [K.deg(K.humElev(Wb)), K.deg(K.humElev(Wt))], 'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))],
  Trunk: [`Tall kneeling, ${K.leanText(Wb).toLowerCase()}`, K.leanText(Wt)], Cable: [`Low pulleys ${-ANCHOR[0]} cm behind, ${ANCHOR[2]} cm to each side, ${ANCHOR[1]} cm high`, `Clear of the body by at least ${Math.min(rep.lines.handle_r.d, rep.lines.handle_l.d)} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Kneeling Military Press (VERSION 3)', ex, rep), '\n  err', JSON.stringify(err));
