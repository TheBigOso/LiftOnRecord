// Cable One Arm Neutral grip Lat Pulldown: seated tall on a
// box under a high pulley, feet flat on the floor (planted leg contacts), trunk upright with a slight lean back, left hand
// on the hip. The right hand holds a D-handle with a neutral grip (palm in). From the arm long overhead with the shoulder
// blade lifted, the shoulder blade draws down and the elbow drives straight down to the side of the ribs, the handle
// finishing beside the shoulder; then the arm reaches back up under control. Unlike the incline single-arm pulldown
// (trunk reclined about 25 degrees, pulley in front) the trunk stays nearly upright under the pulley. authoredSide
// 'right'. Family build/families/b8-33.js.
const P = require('./families/b8-33');
const { K, L, V, B, r1 } = P;

const ID = 'cable-one-arm-neutral-grip-lat-pulldown';
const meta = P.meta({
  id: ID, name: 'Cable One Arm Neutral grip Lat Pulldown', url: '',
  aliases: ['Single-arm lat pulldown, neutral grip', 'One-arm D-handle pulldown', 'Unilateral seated cable pulldown'],
  bodyPart: 'Back (lats)', secondary: ['Upper arms (biceps)'], equipment: ['Cable machine (high pulley)', 'D-handle', 'Box or bench seat'],
  mechanics: 'Compound (pull)', plane: 'Frontal', uni: true,
  muscles: { target: ['lats_r'], synergist: ['biceps_r', 'rhomboids_midtrap_r', 'post_deltoid_r', 'forearm_flexors_r'], stabilizer: ['core', 'obliques*', 'upper_traps_r'], lengthened: ['lats_r'] },
  notes: { lats_r: 'Prime mover: pulls the upper arm down to the side.', biceps_r: 'Bends the elbow; the neutral grip shares the work with the forearm.', rhomboids_midtrap_r: 'Draw the shoulder blade down and back.', post_deltoid_r: 'Helps pull the arm down and back.', forearm_flexors_r: 'Grip the handle.', core: 'Holds the trunk upright.', obliques: 'Stop the trunk bending toward the working arm.', upper_traps_r: 'Steady the shoulder; should not shrug.' },
  phases: [
    ['setup', 'Arm long overhead', 0.5, 'Sit tall under a high pulley, feet flat, left hand on the hip. Hold the handle in the right hand, palm in, arm long overhead.'],
    ['pull', 'Pull down', 1.3, 'Breathe out; draw the shoulder blade down, then drive the elbow down to the side of the ribs.'],
    ['hold', 'Handle at the shoulder', 0.4, 'Handle beside the shoulder, elbow by the ribs, chest up.'],
    ['return', 'Reach back up', 2.0, 'Breathe in and let the arm reach back up under control.'],
    ['reset', 'Stretch', 0.5, 'Let the shoulder blade rise for a full stretch, then pull again; switch arms after the set.'],
  ],
  mistakes: [['Leaning or bending toward the working side', 'Sit tall and keep the trunk square.'], ['Shrugging at the bottom', 'Keep the shoulder down away from the ear.'], ['Pulling the hand behind the body', 'Stop with the handle beside the shoulder.'], ['Letting the stack yank the arm up', 'Return in about 2 s.']],
  kin: [['Shoulder elevation', 'From overhead to the upper arm beside the trunk (clinical opinion; lat pulldown variations, Lehman 2004)', ['lehman2004']], ['Elbow flexion', 'From nearly straight to about 110-130 degrees (clinical opinion)'], ['Trunk', 'Upright to a slight lean back (clinical opinion)'], ['Grip', 'Neutral D-handle, palm in (clinical opinion; Lusk 2010)', ['lusk2010']], ['Cable', 'High pulley above and a little in front (clinical opinion)'], ['Tempo', 'Controlled, slower up (clinical opinion)']],
  sources: ['lehman2004', 'lusk2010'],
  safety: { cautions: ['Shoulder pain overhead: shorten the stretch at the top.'], modify: ['Kneel under the pulley if no seat is available.'], regressions: ['Lighter stack.', 'Two-hand neutral-grip pulldown.'], progressions: ['Pause at the bottom.', 'Slower return (3 s).'] },
  measure: ['trunkFlexion', 0, 30], cameraOver: { threeQuarter: { yaw: 10, pitch: 10, label: '3/4' } },
});

const b = P.seatBox({ feet: 'floor', stance: 16, seatH: 46 }), contacts = b.contacts;
const trunkAt = (f, k) => { const p = P.S2.leftOnHip(B.leanTo(b, -4 - 4 * k)); p.ch.sc_r = { protract: r1(4 - 10 * k), elevate: r1(20 - 26 * k) }; p.ch.neck_c7 = { rot: 0, flex: 4 }; p.ch.head_c1 = { rot: 0, flex: 2 }; return p; };
const W0 = L.fk(trunkAt(0, 0), contacts), S0 = W0.shoulder_r.p, W1 = L.fk(trunkAt(1, 1), contacts), S1 = W1.shoulder_r.p;
const ANCHOR = [r1(S0[0] + 22), 238, r1(S0[2] + 6)];
const G0 = V.add(S0, V.scale(V.norm(V.sub(ANCHOR, S0)), L.reach(10) + 7));
const fr = P.trunkFrame(W1), G1 = P.at(S1, fr, 1, 13, 2), E1 = V.add(S1, V.scale(V.norm(V.add(V.scale(fr.up, -1), V.add(V.scale(fr.fw, -0.12), [0, 0, 0.3]))), L.UA));
const { keys, err } = P.keys({
  base: W0, contacts, trunkAt, guess: { plane: 50, elev: 160, axial: 0, pron: 90, flex: 10 },
  gripAt: (f, k) => { const g = K.lerp(G0, G1, k); g[2] += 8 * Math.sin(Math.PI * k); return g; },
  elbowAt: (f, k, W) => (k > 0.5 ? V.add(W.shoulder_r.p, V.sub(E1, S1)) : null), wElbowAt: (k) => 0.4 * k,
  palmAt: () => [0, 0, -1], wPalm: 1.2,
});
const ex = K.assemble(meta, contacts, keys, [b.seat, K.tower(ANCHOR, [16, 0], 'tower', 245), K.handle(ANCHOR)], { linear: true });
P.autoMeasure(ex);
let seatLow = 1e9;
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')], probe: (W) => { seatLow = Math.min(seatLow, B.thighOnSeat(W, b.seat)); } });
if (seatLow < -1.5) { console.error(`FAIL ${ID}: thighs into the seat ${seatLow}`); process.exitCode = 1; }
const Wb = L.fk(keys[0], contacts), Wt = L.fk(keys[keys.length - 1], contacts);
P.finish(ID, meta.exercise.name, ex, rep, {
  'Shoulder elevation': [`${K.deg(K.humElev(Wb))} (arm overhead)`, `${K.deg(K.humElev(Wt))} (elbow by the ribs)`], 'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))],
  Trunk: [K.leanText(Wb), K.leanText(Wt)], Grip: ['Neutral D-handle, palm in', 'Unchanged'],
  Cable: [`High pulley ${ANCHOR[1]} cm high, ${r1(ANCHOR[0] - S0[0])} cm in front of the shoulder`, `Clear of the body by at least ${rep.lines.handle_r.d} cm`], Tempo: K.tempoText(meta),
}, Object.fromEntries(Object.entries(err).map(([k, e]) => [k, [e.grip, e.elbow]])));
