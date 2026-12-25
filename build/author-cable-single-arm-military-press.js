// Cable Single Arm Military Press: standing tall with a
// low pulley about a metre out to the right and a little behind, feet hip width (planted leg contacts), knees soft, left hand on the
// hip. The right hand holds a D-handle at the front of the shoulder, palm turned half in (semi-neutral), elbow under the hand. The hand presses
// straight up until the arm is long overhead, then lowers to the shoulder under control. Trunk stays upright (no lean
// away). Authored right (the player mirrors it). Family build/families/b7-06.js.
const L = require('./lib');
const { V } = L;
const S2 = require('./families/b4-shoulders2');
const F = require('./families/b3-shoulders');
const B = require('./families/b5-cablepull');
const K = require('./families/b7-06');

const ID = 'cable-single-arm-military-press';
const meta = K.writeMeta({
  id: ID, name: 'Cable Single Arm Military Press', url: '',
  aliases: ['Standing one-arm cable overhead press', 'Single-arm cable shoulder press', 'Cable unilateral military press'],
  bodyPart: 'Shoulders (anterior and lateral deltoid)', secondary: ['Triceps', 'Core (anti-side-bend)'], equipment: ['Cable machine', 'D-handle'],
  difficulty: 'Intermediate', mechanics: 'Compound (push)', plane: 'Sagittal', uni: true,
  muscles: { target: ['ant_deltoid*', 'lat_deltoid*'], synergist: ['triceps*', 'upper_traps*', 'serratus*', 'pec*'], stabilizer: ['obliques*', 'core', 'glute_med*', 'forearm_flexors*'] },
  notes: { ant_deltoid: 'Prime mover: drives the arm up overhead.', lat_deltoid: 'Helps as the arm passes shoulder height.', triceps: 'Straightens the elbow at the top.', upper_traps: 'Upward rotation of the shoulder blade overhead.', serratus: 'Upward rotation and holds the shoulder blade to the ribs.', pec: 'Clavicular head helps at the start.', obliques: 'One-arm loading: the trunk resists bending toward the working side (Saeterbakken 2012 found more core activity with unilateral and standing presses).', core: 'Keeps the ribs down and the trunk upright.', glute_med: 'Keeps the pelvis level.', forearm_flexors: 'Grip the handle.' },
  breathing: ['Breathe out as you press, breathe in as you lower.', 'About 1.5 s up, short pause, 2 s down'],
  rx: ['3-4 per arm', '8-12', '1.5-0.3-2-0.5 (press-pause-lower-pause, seconds)', '1-2 times a week', 'Add reps, then load; a pause at the shoulder'],
  phases: [
    ['setup', 'Handle at the shoulder', 0.5, 'Stand with a low pulley about a metre out to your right and a little behind, feet hip width. Hold the handle at the front of the right shoulder, palm turned half in (semi-neutral), elbow under the hand; left hand on the hip.'],
    ['press', 'Press overhead', 1.5, 'Breathe out and press straight up until the arm is long overhead, biceps beside the ear.'],
    ['top', 'Arm long', 0.3, 'Brief pause at the top without leaning away or shrugging hard.'],
    ['lower', 'Lower to the shoulder', 2.0, 'Lower under control back to the front of the shoulder.'],
    ['reset', 'Pause, cable taut', 0.5, 'Short pause, then press again; switch arms after the set.'],
  ],
  mistakes: [['Leaning the trunk away from the working arm', 'Brace the trunk and squeeze the glutes; lighten the stack.'], ['Arching the lower back', 'Ribs down; press up, not back.'], ['Pressing out in front instead of overhead', 'Finish with the hand over the shoulder.'], ['Dropping the handle on the way down', 'Lower in about 2 s.']],
  kin: [['Shoulder elevation', 'From about shoulder height (elbow below the hand) to about 160-170 degrees overhead (clinical opinion)'], ['Elbow flexion', 'From about 100-120 degrees to nearly straight (clinical opinion)'], ['Trunk', 'Upright: a standing one-arm press asks more of the trunk muscles (Saeterbakken 2012)', ['saeterbakken2012']], ['Cable', 'Low pulley out to the side of the working arm and a little behind, so the cable stays clear of the arm (clinical opinion)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['saeterbakken2012', 'saeterbakken2013'],
  safety: { cautions: ['Shoulder pain overhead: shorten the range or press at a slight angle forward.'], modify: ['Half-kneeling version to reduce back arching.'], regressions: ['Lighter stack.', 'Single-arm dumbbell press, seated.'], progressions: ['Pause at the shoulder.', 'Slower lowering (3 s).'] },
  measure: ['kneeFlexion', 2, 14], cameraOver: { threeQuarter: { yaw: 50, pitch: 12, label: '3/4' } },
});

const st = F.standing({ stance: 12, knee: 6 });
const base = S2.leftOnHip(st.pose);
const S = L.fk(base, st.contacts).shoulder_r.p;
const ANCHOR = [-15, 10, 110];
const G0 = V.add(S, [18, 12, 6]), G1 = V.add(S, [4, 58, 2]);
const E0 = V.add(S, V.scale(B.armDir(65, 45), L.UA));
const { keys, err } = K.solveKeys({
  base, contacts: st.contacts, N: 8, mirror: false, guess: { plane: 40, elev: 30, axial: -80, pron: 90, flex: 130 },
  gripAt: (f, k) => { const g = K.lerp(G0, G1, k); g[0] += 4 * Math.sin(Math.PI * k); return g; }, palmAt: () => V.norm([0.6, 0, -1]), wPalm: 1.5,
  elbowAt: (f, k) => (k < 0.25 ? E0 : null), wElbowAt: () => 0.3,
});
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [-8, 12]), K.handle(ANCHOR)], { linear: true });
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')] });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[keys.length - 1], st.contacts);
K.fill(ex, {
  'Shoulder elevation': [K.deg(K.humElev(Wb)), K.deg(K.humElev(Wt))], 'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))],
  Trunk: [K.leanText(Wb), K.leanText(Wt)], Cable: [`Low pulley ${-ANCHOR[0]} cm behind, ${ANCHOR[2]} cm to the right, ${ANCHOR[1]} cm high`, `Clear of the body by at least ${rep.lines.handle_r.d} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Single Arm Military Press', ex, rep), '\n  err', JSON.stringify(err));
if (process.env.DBG) for (const k of keys) console.log(JSON.stringify(k.ch.shoulder_r), JSON.stringify(k.ch.elbow_r), JSON.stringify(k.ch.wrist_r));
