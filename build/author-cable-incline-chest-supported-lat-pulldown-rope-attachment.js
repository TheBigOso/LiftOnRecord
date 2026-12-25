// Cable Incline Chest Supported Lat Pulldown (rope attachment):
// straddling an adjustable bench with the back pad at about 45 degrees, chest down on the pad, balls of the
// feet planted behind (planted leg contacts), facing a high pulley set ahead of and above the head. Both hands hold the
// ends of a rope (neutral grip, palms facing). From the arms long, reaching forward and up along the cable with the
// shoulder blades lifted, the elbows drive down toward the ribs and the rope comes to the front of the head and the upper
// chest; then the arms reach back out under control. The pad holds the trunk still, so the lats work without any body
// swing. Bilateral (right arm solved, left mirrored). Family build/families/b8-33.js (pad from b4-curls2.js chestOnPad).
const P = require('./families/b8-33');
const { K, L, V, r1 } = P;
const C2 = require('./families/b4-curls2');

const ID = 'cable-incline-chest-supported-lat-pulldown-rope-attachment';
const meta = P.meta({
  id: ID, name: 'Cable Incline Chest Supported Lat Pulldown (rope attachment)', url: '',
  aliases: ['Chest-supported rope pulldown', 'Prone incline cable pulldown (rope)', 'Incline bench rope lat pulldown'],
  bodyPart: 'Back (lats)', secondary: ['Upper arms (biceps)', 'Shoulders (rear)'], equipment: ['Cable machine (high pulley)', 'Rope attachment', 'Adjustable bench (back pad about 45 degrees)'],
  mechanics: 'Compound (pull)', plane: 'Sagittal',
  muscles: { target: ['lats*'], synergist: ['biceps*', 'rhomboids_midtrap*', 'post_deltoid*', 'forearm_flexors*'], stabilizer: ['spinal_extensors*', 'core', 'upper_traps*'], lengthened: ['lats*'] },
  notes: { lats: 'Prime movers: pull the upper arms down toward the trunk.', biceps: 'Bend the elbows.', rhomboids_midtrap: 'Draw the shoulder blades down and back.', post_deltoid: 'Help pull the arms back.', forearm_flexors: 'Grip the rope ends.', spinal_extensors: 'Keep the chest on the pad without rounding.', core: 'Little demand: the pad holds the trunk.', upper_traps: 'Should stay quiet: no shrug.' },
  phases: [
    ['setup', 'Arms long toward the pulley', 0.5, 'Straddle the bench, chest on the 45-degree pad, balls of the feet behind. Hold the rope ends, palms facing, arms long toward the high pulley ahead.'],
    ['pull', 'Pull down', 1.3, 'Breathe out; draw the shoulder blades down, then drive the elbows down toward the ribs.'],
    ['hold', 'Rope at the head', 0.4, 'Rope in front of the head and upper chest, elbows by the ribs; chest stays on the pad.'],
    ['return', 'Reach back out', 2.0, 'Breathe in and let the arms reach back toward the pulley under control.'],
    ['reset', 'Stretch', 0.5, 'Let the shoulder blades rise for a full stretch, then pull again.'],
  ],
  mistakes: [['Lifting the chest off the pad', 'Keep the chest on the pad the whole set.'], ['Shrugging', 'Draw the shoulder blades down before the elbows bend.'], ['Short range', 'Reach fully toward the pulley each rep.'], ['Letting the arms snap back', 'Return in about 2 s.']],
  kin: [['Shoulder flexion', 'From the arms long overhead (along the trunk) to the elbows beside the ribs (clinical opinion; lat pulldown variations, Lehman 2004)', ['lehman2004']], ['Elbow flexion', 'From nearly straight to about 110-130 degrees (clinical opinion)'], ['Bench angle', 'Back pad about 45 degrees, chest supported (clinical opinion)'], ['Grip', 'Rope, neutral (palms facing) (clinical opinion; Lusk 2010)', ['lusk2010']], ['Cable', 'High pulley ahead of and above the head (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['lehman2004', 'lusk2010'],
  safety: { cautions: ['Neck strain: keep the chin tucked, eyes down.'], modify: ['Steeper pad if the reach is uncomfortable.'], regressions: ['Lighter stack.', 'Seated rope pulldown.'], progressions: ['Pause at the bottom.', 'Slower return (3 s).'] },
  measure: ['trunkFlexion', 0, 80], camera: 'side', cameraOver: { threeQuarter: { yaw: 25, pitch: 16, label: '3/4' } },
});

const pad = C2.chestOnPad({ ang: 45, along: 22, foot: [-50, 26] });
const contacts = pad.contacts, base0 = L.clone(pad.body);
const trunkAt = (f, k) => { const p = L.clone(base0); for (const s of ['r', 'l']) p.ch[`sc_${s}`] = { protract: r1(6 - 10 * k), elevate: r1(18 - 24 * k) }; return p; };
const W0 = L.fk(trunkAt(0, 0), contacts), S0 = W0.shoulder_r.p, W1 = L.fk(trunkAt(1, 1), contacts), S1 = W1.shoulder_r.p, fr = P.trunkFrame(W1);
const HALF = 13;
const ANCHOR = [r1(S0[0] + 100), 172, 0];
const d0 = V.norm(V.sub(ANCHOR, [S0[0], S0[1], 0]));
const G0 = V.add(S0, V.scale(d0, L.reach(10) + 7)); G0[2] = HALF;
const G1 = P.at(S1, fr, 12, 18, 0); G1[2] = HALF;
const E1 = V.add(S1, V.scale(V.norm(V.add(V.scale(fr.up, -0.55), V.add(V.scale(fr.fw, 0.3), [0, 0, 0.78]))), L.UA));
const { keys, err } = P.keys({
  base: W0, contacts, trunkAt, mirror: true, guess: { plane: 90, elev: 150, axial: 0, pron: 90, flex: 10 },
  gripAt: (f, k) => { const g = K.lerp(G0, G1, k); g[2] = HALF; return g; }, N: 12,
  elbowAt: (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(K.lerp(d0, V.norm(V.sub(E1, S1)), k)), L.UA)), wElbowAt: () => 0.5,
  palmAt: () => [0, 0, -1], wPalm: 0.5,
});
const ex = K.assemble(meta, contacts, keys, [pad.bench.prop, K.tower(ANCHOR, [14, 0]), K.rope(ANCHOR)], { linear: true });
P.autoMeasure(ex);
const rep = K.check(ID, ex, { minLine: 1, width: true });
const Wb = L.fk(keys[0], contacts), Wt = L.fk(keys[keys.length - 1], contacts);
const flexOf = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
P.finish(ID, meta.exercise.name, ex, rep, {
  'Shoulder flexion': [`${K.deg(flexOf(Wb))} from the trunk line`, K.deg(flexOf(Wt))], 'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))],
  'Bench angle': ['Back pad at 45°, chest on the pad', 'Unchanged'], Grip: ['Rope, palms facing', 'Unchanged'],
  Cable: [`High pulley ${ANCHOR[1]} cm high, ${r1(ANCHOR[0] - S0[0])} cm ahead of the shoulders`, `Clear of the body by at least ${rep.lines.rope ? rep.lines.rope.d : '?'} cm`], Tempo: K.tempoText(meta),
}, Object.fromEntries(Object.entries(err).map(([k, e]) => [k, [e.grip, e.elbow]])));
