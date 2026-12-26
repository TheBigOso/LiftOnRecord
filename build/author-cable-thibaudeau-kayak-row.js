// Cable Thibaudeau Kayak Row: seated tall on a flat bench
// facing a high pulley (lat pulldown style), feet flat (planted leg contacts), a long straight bar held overhand with a
// wide grip. Like a kayak paddle stroke, the bar is pulled down to one side: the right hand drives down to the side of
// the lower ribs while the left hand comes down less and across, the bar tilting, and the ribs turn a little to the
// right; then the bar returns overhead under control. Authored to the right (the player mirrors; alternate sides set by
// set or rep). The two grips are set on the bar (constant width), each arm solved on its own target. Family
// build/families/b8-34.js; seat from build/families/b4-shoulders3.js seatedFlat.
const X = require('./families/b8-34');
const { L, V, r1, clone, K } = X;
const K3 = require('./families/b4-shoulders3');

const ID = 'cable-thibaudeau-kayak-row';
const meta = K.writeMeta({
  id: ID, name: 'Cable Thibaudeau Kayak Row', url: '',
  aliases: ['Kayak row', 'Cable kayak pulldown', 'Seated paddle pulldown'],
  bodyPart: 'Back (lats)', secondary: ['Waist (obliques)', 'Upper arms (triceps long head, biceps)'], equipment: ['Cable machine (high pulley)', 'Long straight bar', 'Flat bench'],
  difficulty: 'Intermediate', mechanics: 'Compound (one-sided shoulder extension with trunk rotation)', plane: 'Frontal', uni: true, laterality: 'Unilateral (alternate sides)',
  muscles: { target: ['lats*'], synergist: ['triceps*', 'post_deltoid*', 'rhomboids_midtrap*', 'obliques*', 'biceps*'], stabilizer: ['core', 'forearm_flexors*', 'spinal_extensors*'] },
  notes: { lats: 'Prime mover: the stroke side drives the arm down and back, one side at a time (shoulder extension and adduction; Lusk 2010 on pulldown grips).', triceps: 'The long head helps extend the shoulder with the arm fairly straight.', post_deltoid: 'Helps extend the shoulder.', rhomboids_midtrap: 'Pull the shoulder blade down and back.', obliques: 'Turn and side-bend the trunk into the stroke.', biceps: 'Bend the elbow on the stroke side.', core: 'Keeps the seated trunk controlled.', forearm_flexors: 'Grip the bar.', spinal_extensors: 'Keep the trunk tall.' },
  breathing: ['Breathe out on each stroke, breathe in as the bar returns.', 'About 1.2 s down, short hold, 2 s up'],
  rx: ['3', '8-10 per side', '1.2-0.4-2-0.5 (stroke-hold-return-pause, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Bar overhead', 0.5, 'Sit tall on a bench facing a high pulley, feet flat. Hold a long bar overhand, hands wide, arms long overhead.'],
    ['stroke', 'Paddle stroke to the right', 1.2, 'Breathe out and pull the bar down to the right side, right elbow driving to the ribs, bar tilting like a paddle; turn the ribs a little to the right.'],
    ['hold', 'Squeeze', 0.4, 'Squeeze the right lat briefly.'],
    ['return', 'Bar overhead', 2.0, 'Let the bar travel back overhead slowly.'],
    ['reset', 'Reach', 0.5, 'Short pause, then stroke to the other side (or repeat the set, then switch).'],
  ],
  mistakes: [['Turning the stroke into a bilateral pulldown', 'Let the stroke-side hand travel much further than the other.'], ['Leaning far back', 'Stay almost upright; turn rather than lean.'], ['Shrugging', 'Pull the shoulders down.'], ['Rushing the return', 'Control the bar back overhead.']],
  kin: [['Stroke arm', 'From overhead to the elbow at the ribs (clinical opinion; Lusk 2010)', ['lusk2010']], ['Bar tilt', 'About 25-35 degrees at the end of the stroke (clinical opinion)'], ['Trunk rotation', 'Small turn into the stroke, under 20 degrees (clinical opinion)'], ['Grip', 'Overhand, wide, constant on the bar (clinical opinion)'], ['Tempo', 'Controlled, slower return (clinical opinion)']],
  sources: ['lusk2010'],
  safety: { cautions: ['Shoulder pain overhead: keep the bar a little in front of the head.'], modify: ['Smaller tilt.'], regressions: ['Lat pulldown.', 'Lighter stack.'], progressions: ['Pause at the end of the stroke.', 'Slower return (3 s).'] },
  measure: ['trunkFlexion', 0, 0], camera: 'front', cameraOver: { front: { yaw: 65, pitch: 14, label: 'Front' }, threeQuarter: { yaw: 40, pitch: 14, label: '3/4' } },
});

const sf = K3.seatedFlat({ stance: 18 }), contacts = sf.contacts;
const ROT1 = 16;
const baseAt = (k) => {
  const p = clone(sf.pose), th = ROT1 * k;
  p.ch.spine_t12 = { ...p.ch.spine_t12, rot: r1(th * 0.5), latFlex: r1(-4 * k) }; p.ch.spine_t6 = { ...p.ch.spine_t6, rot: r1(th * 0.5), latFlex: r1(-3 * k) };
  p.ch.neck_c7 = { rot: r1(-th * 0.5), flex: 0 }; p.ch.head_c1 = { rot: r1(-th * 0.4), flex: -6 };
  p.ch.sc_r = { protract: r1(2 - 10 * k), elevate: r1(14 - 20 * k) }; p.ch.sc_l = { protract: 2, elevate: r1(14 - 6 * k) };
  return p;
};
const W0 = L.fk(baseAt(0), contacts), W1 = L.fk(baseAt(1), contacts), S0 = W0.shoulder_r.p, S1 = W1.shoulder_r.p;
const BW = 64; // hands' grip points this far apart on the bar
const c0 = [r1(S0[0] + 16), r1(S0[1] + 52), 0], d0 = [0, 0, 1];
const R1 = [r1(S1[0] + 18), r1(S1[1] - 28), r1(S1[2] + 8)], d1 = V.norm([-0.3, -0.6, 1]);
const gR = (k) => { const d = X.slerpDir(d0, d1, k), cR0 = V.add(c0, V.scale(d0, BW / 2)); const r = X.lerpV(cR0, R1, k); r[0] += 10 * Math.sin(Math.PI * k); return { r, l: V.sub(r, V.scale(d, BW)), d }; };
const { keys, worst } = X.keys({
  N: 10, base: (f, k) => baseAt(k), contacts, gR: { plane: 50, elev: 160, axial: -40, pron: 90, flex: 15 }, gL: { plane: 50, elev: 160, axial: -40, pron: 90, flex: 15 },
  r: (f, k, W) => { const g = gR(k); return { grip: g.r, axis: g.d, elbow: V.add(W.shoulder_r.p, V.scale(X.armDir(35, 160 - 135 * k), L.UA)), wElbow: 0.3, palm: V.norm(X.lerpV([1, 0, 0], [0.3, -0.2, 0], k)), wPalm: 0.8 }; },
  l: (f, k, W) => { const g = gR(k); return { grip: g.l, axis: g.d, elbow: V.add(W.shoulder_l.p, V.scale(X.mz(X.armDir(45, 160 - 60 * k)), L.UA)), wElbow: 0.3, palm: V.norm(X.lerpV([1, 0, 0], [0.7, 0.3, 0], k)), wPalm: 0.8 }; },
});
const ANCHOR = [r1(c0[0] + 12), 212, 0];
const props = [sf.bench.prop, K.tower(ANCHOR, [8, -48]), K.bar(ANCHOR, 150)];
const { ex, rep } = X.run(meta, contacts, keys, props, { minLine: 1, width: true, items: [K.barClear(150)] });
const Wa = L.fk(keys[0], contacts), Wb = L.fk(keys[keys.length - 1], contacts), bt = X.EQ.barAt(Wb);
const shF = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
K.fill(ex, {
  'Stroke arm': [`Upper arm ${X.deg(shF(Wa))} from the trunk line (overhead)`, `${X.deg(shF(Wb))}, elbow ${X.deg(X.elbowAng(Wb))}`], 'Bar tilt': ['Level overhead', `${X.deg(Math.asin(Math.abs(bt.ax[1])) / L.R.DEG)} from level`],
  'Trunk rotation': ['Square', `${X.deg(ROT1)} toward the stroke side`], Grip: [`Overhand, ${Math.round(rep.width[0])} cm between the hands`, `Unchanged (${rep.width.join('-')} cm)`], Tempo: K.tempoText(meta),
});
console.log(K.summary(ID, ex, rep), '\n  worst', worst);
