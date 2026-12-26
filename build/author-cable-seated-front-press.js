// Cable Seated Front Press: seated upright on a bench with
// a near-vertical back pad (back on the pad, feet flat: planted leg contacts) between two low pulleys set out to the sides
// and a little behind. A D-handle in each hand at shoulder height, palms forward, elbows out and under the hands. Both
// hands press up and slightly in until the arms are long overhead, then lower to the shoulders under control: a seated
// cable shoulder (military) press. Bilateral (right arm solved on grip targets, left mirrored; the left pulley is the
// mirror of the right). Family build/families/b8-08.js on b7-06.js.
const L = require('./lib');
const { V } = L;
const F = require('./families/b3-shoulders');
const B = require('./families/b5-cablepull');
const K = require('./families/b7-06');
const P = require('./families/b8-08');

const ID = 'cable-seated-front-press';
const meta = P.meta({
  id: ID, aliases: ['Seated cable shoulder press', 'Seated two-handle cable military press', 'Seated low-pulley overhead press'],
  bodyPart: 'Shoulders', secondary: ['Triceps', 'Upper trapezius', 'Upper chest'], equipment: ['Cable crossover station (two low pulleys)', 'D-handle (two)', 'Bench with a back pad'],
  mechanics: 'Compound (push)', plane: 'Frontal', difficulty: 'Intermediate',
  muscles: { target: ['ant_deltoid*', 'lat_deltoid*'], synergist: ['triceps*', 'upper_traps*', 'serratus*', 'pec*'], stabilizer: ['infraspinatus*', 'forearm_flexors*', 'core'] },
  notes: { ant_deltoid: 'Main mover of the press (Campos 2020 compared deltoid portions across shoulder exercises).', lat_deltoid: 'Abducts the arms as the elbows travel up from out to the sides.', triceps: 'Straightens the elbows to finish the press.', upper_traps: 'Rotate and lift the shoulder blades as the arms go overhead.', serratus: 'Rotates the shoulder blades upward.', pec: 'The clavicular head helps early in the press.', infraspinatus: 'Rotator cuff: centres the head of the upper arm.', forearm_flexors: 'Grip the handles.', core: 'Keeps the back on the pad; seated presses need less trunk work than standing ones (Saeterbakken 2013).' },
  breathing: ['Brace and breathe out as you press, breathe in as you lower.', 'About 1.5 s up, short pause, about 2 s down'],
  rx: ['3-4', '8-12', '1.5-0.3-2-0.5 (press-pause-lower-pause, seconds)', '1-2 times a week', 'Add reps, then load in small steps'],
  phases: [
    ['setup', 'Handles at the shoulders', 0.5, 'Sit tall on a bench with a back pad between two low pulleys, feet flat. Hold a handle in each hand at shoulder height, palms forward, elbows out under the hands.'],
    ['press', 'Press up', 1.5, 'Brace, breathe out and press both handles up and slightly in until the arms are long overhead.'],
    ['top', 'Arms long', 0.3, 'Brief pause overhead with the ribs down and the back on the pad.'],
    ['lower', 'Lower', 2.0, 'Lower the handles under control back to shoulder height.'],
    ['reset', 'Pause', 0.5, 'Short pause with the cables taut, then press again.'],
  ],
  mistakes: [['Arching the back off the pad', 'Ribs down, glutes on the seat; lighten the stacks.'], ['Letting the handles drift forward', 'Press up over the shoulders.'], ['Shrugging at the bottom', 'Start each rep with the shoulders down.']],
  kin: [['Shoulder elevation', 'From about 80-90 degrees at the shoulders to about 160-170 degrees overhead (clinical opinion)'], ['Elbow flexion', 'From about 90-100 degrees to nearly straight (clinical opinion)'], ['Trunk', 'Upright against the pad; seated presses change trunk demand versus standing (Saeterbakken 2013)', ['saeterbakken2013']], ['Cable', 'Low pulleys out to the sides and a little behind (clinical opinion)'], ['Tempo', 'About 1.5 s up and 2 s down (clinical opinion)']],
  sources: ['campos2020', 'saeterbakken2013'],
  safety: { cautions: ['Shoulder pain overhead: press with the palms turned in and stop short of full lockout.'], modify: ['Palms facing each other (neutral) for irritable shoulders.'], regressions: ['Lighter stacks.', 'One arm at a time.'], progressions: ['Slower 3 s lowering.', 'Standing cable press.'] },
  measure: ['trunkFlexion', 0, 12], cameraOver: { threeQuarter: { yaw: 50, pitch: 12, label: '3/4' } },
});

const b = F.seated({ angle: 85 });
const base = L.clone(b.pose);
const S = L.fk(base, b.contacts).shoulder_r.p;
const ANCHOR = [-20, 10, 95], ANCHOR_L = [-20, 10, -95];
const G0 = V.add(S, [10, 18, 19]), G1 = V.add(S, [3, 58, -4]);
const E0 = V.add(S, V.scale(B.armDir(30, 80), L.UA));
const { keys, err } = K.solveKeys({
  base, contacts: b.contacts, N: 10, guess: { plane: 30, elev: 80, axial: -80, pron: 90, flex: 95 },
  gripAt: (f, k) => K.lerp(G0, G1, k), palmAt: () => [1, 0, 0], wPalm: 1.5, axis: [0, 0, 1],
  elbowAt: (f, k) => (k < 0.3 ? E0 : null), wElbowAt: () => 0.3,
});
const ex = K.assemble(meta, b.contacts, keys, [b.bench.prop, K.tower(ANCHOR, [-8, 12], 'tower_r'), K.tower(ANCHOR_L, [-8, -12], 'tower_l'), K.handle(ANCHOR, 'r'), K.handle(ANCHOR_L, 'l')], { linear: true });
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r'), K.handleClear('l')] });
const Wb = L.fk(keys[0], b.contacts), Wt = L.fk(keys[keys.length - 1], b.contacts);
K.fill(ex, {
  'Shoulder elevation': [P.deg(K.humElev(Wb)), P.deg(K.humElev(Wt))], 'Elbow flexion': [P.deg(K.elbowAng(Wb)), P.deg(K.elbowAng(Wt))],
  Trunk: [K.leanText(Wb), 'Unchanged (back on the pad)'], Cable: [`Low pulleys ${-ANCHOR[0]} cm behind, ${ANCHOR[2]} cm out to each side`, `Clear of the body by at least ${Math.min(rep.lines.handle_r.d, rep.lines.handle_l.d)} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Seated Front Press', ex, rep), '\n  err', JSON.stringify(err).slice(0, 500));
