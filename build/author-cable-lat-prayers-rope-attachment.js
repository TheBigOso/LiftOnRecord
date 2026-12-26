// Cable Lat Prayers (rope attachment): tall kneeling on both
// knees facing a high pulley, toes tucked (planted leg contacts), the trunk inclined forward about 25 degrees from the
// hips and held there. Both hands hold the rope ends close together, palms facing (the "prayer" grip), arms long and
// reaching up toward the pulley. With the elbows soft and fixed, the arms sweep down in a wide arc until the hands reach
// the front of the thighs, then rise back under control: a straight-arm pulldown that isolates the lats. Bilateral
// (right arm solved, left mirrored). Family build/families/b8-33.js.
const P = require('./families/b8-33');
const { K, L, V, R, r1 } = P;

const ID = 'cable-lat-prayers-rope-attachment';
const meta = P.meta({
  id: ID, name: 'Cable Lat Prayers (rope attachment)', url: '',
  aliases: ['Kneeling rope lat prayer', 'Kneeling straight-arm rope pulldown', 'Rope lat prayer pulldown'],
  bodyPart: 'Back (lats)', secondary: ['Shoulders (rear)', 'Core'], equipment: ['Cable machine (high pulley)', 'Rope attachment', 'Mat (knees)'],
  mechanics: 'Isolation (shoulder extension)', plane: 'Sagittal',
  muscles: { target: ['lats*'], synergist: ['post_deltoid*', 'triceps*', 'rhomboids_midtrap*'], stabilizer: ['core', 'obliques*', 'forearm_flexors*', 'glute_max*'], lengthened: ['lats*'] },
  notes: { lats: 'Prime movers: sweep the straight arms down from overhead to the thighs.', post_deltoid: 'Helps take the arms down and back.', triceps: 'Long head helps extend the shoulder and keeps the elbows from bending.', rhomboids_midtrap: 'Hold the shoulder blades down and back.', core: 'Holds the forward lean without the ribs flaring.', obliques: 'Keep the trunk still.', forearm_flexors: 'Grip the rope.', glute_max: 'Hold the hips steady over the knees.' },
  phases: [
    ['setup', 'Arms up toward the pulley', 0.5, 'Kneel facing a high pulley, toes tucked, trunk inclined forward about 25 degrees. Hold the rope ends together, palms facing, arms long toward the pulley.'],
    ['pull', 'Sweep down', 1.5, 'Breathe out and sweep the straight arms down in a wide arc to the front of the thighs.'],
    ['hold', 'Hands at the thighs', 0.4, 'Squeeze the lats with the hands at the thighs; ribs down.'],
    ['return', 'Rise back up', 2.0, 'Breathe in and let the arms rise back toward the pulley under control.'],
    ['reset', 'Stretch', 0.5, 'Feel the stretch under the arms, then repeat.'],
  ],
  mistakes: [['Bending the elbows into a pushdown', 'Keep the elbows soft and fixed.'], ['Rocking the trunk with each rep', 'Set the lean once and hold it.'], ['Shrugging at the top', 'Keep the shoulders down away from the ears.'], ['Arching the back at the bottom', 'Ribs down, glutes tight.']],
  kin: [['Shoulder flexion', 'From about 150-160 degrees (arms toward the pulley) to the hands at the thighs (clinical opinion; lat activity in pulldown variations, Lehman 2004)', ['lehman2004']], ['Elbow flexion', 'Soft, about 10-15 degrees, fixed (clinical opinion)'], ['Trunk lean', 'About 20-30 degrees forward from the hips, held (clinical opinion)'], ['Grip', 'Rope ends together, palms facing (clinical opinion)'], ['Cable', 'High pulley in front (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['lehman2004', 'andersen2010'],
  safety: { cautions: ['Shoulder pain overhead: start the arc lower.'], modify: ['Pad under the knees.'], regressions: ['Lighter stack.', 'Standing straight-arm pulldown.'], progressions: ['Pause at the thighs.', 'Slower return (3 s).'] },
  measure: ['trunkFlexion', 0, 60], cameraOver: { threeQuarter: { yaw: 35, pitch: 10, label: '3/4' } },
});

const kn = P.kneel({ toePitch: 78 });
const base = P.X8.kneelLean(kn, 25), contacts = kn.contacts;
base.ch.neck_c7 = { rot: 0, flex: -8 }; base.ch.head_c1 = { rot: 0, flex: -6 };
const trunkAt = (f, k) => { const p = L.clone(base); for (const s of ['r', 'l']) p.ch[`sc_${s}`] = { protract: r1(4 - 6 * k), elevate: r1(14 - 18 * k) }; return p; };
const W0 = L.fk(trunkAt(0, 0), contacts), S0 = W0.shoulder_r.p;
const HALF = 7, RE = L.reach(12) + 7;
const ANCHOR = [r1(S0[0] + 85), 215, 0];
const a0 = Math.atan2(ANCHOR[1] - S0[1], ANCHOR[0] - S0[0]), a1 = -72 * R.DEG;
const dirAt = (k) => { const a = a0 + (a1 - a0) * k; return [Math.cos(a), Math.sin(a)]; };
const { keys, err } = P.keys({
  base: W0, contacts, trunkAt, mirror: true, flexAt: () => 12, guess: { plane: 85, elev: 150, axial: 0, pron: 90, flex: 12 },
  gripAt: (f, k, W) => { const S = W.shoulder_r.p, d = dirAt(k), h = Math.sqrt(RE * RE - (S[2] - HALF) ** 2); return [S[0] + h * d[0], S[1] + h * d[1], HALF]; },
  palmAt: () => [0, 0, -1], wPalm: 0.6,
});
const ex = K.assemble(meta, contacts, keys, [K.tower(ANCHOR, [14, 0], 'tower', 228), K.rope(ANCHOR)], { linear: true });
P.autoMeasure(ex);
const rep = K.check(ID, ex, { minLine: 1 });
const Wb = L.fk(keys[0], contacts), Wt = L.fk(keys[keys.length - 1], contacts);
const flexOf = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
P.finish(ID, meta.exercise.name, ex, rep, {
  'Shoulder flexion': [`${K.deg(flexOf(Wb))} from the trunk line`, K.deg(flexOf(Wt))], 'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))],
  'Trunk lean': [K.leanText(Wb), 'Unchanged'], Grip: ['Rope ends together, palms facing', 'Unchanged'],
  Cable: [`High pulley ${ANCHOR[1]} cm high, ${r1(ANCHOR[0] - S0[0])} cm in front of the shoulders`, `Clear of the body by at least ${rep.lines.rope.d} cm`], Tempo: K.tempoText(meta),
}, Object.fromEntries(Object.entries(err).map(([k, e]) => [k, e.grip])));
