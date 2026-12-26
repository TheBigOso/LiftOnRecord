// Cable Kneeling Pull Through: tall kneeling on a mat facing
// away from a low pulley, knees a little wider than hip width with the toes tucked (planted leg contacts, b5-cablearms
// tallKneel). A rope (cable 'rope') runs from the pulley back between the knees to the hands, held at its ends with
// straight arms. From the hips pushed back (thighs tilted about 22 degrees back, trunk hinged well forward with a flat
// back, hands between the thighs) the hips drive forward to a tall kneel, the trunk rising and the hands finishing in
// front of the hips, glutes squeezed; then the hips sit back again under control. Bilateral (arms long with fixed shoulder
// channels relative to the trunk, left mirrored). Family build/families/b8-08.js on b7-06.js.
const L = require('./lib');
const { V, r1, clone } = L;
const CA = require('./families/b5-cablearms');
const B = require('./families/b5-cablepull');
const K = require('./families/b7-06');
const P = require('./families/b8-08');

const ID = 'cable-kneeling-pull-through';
const meta = P.meta({
  id: ID, aliases: ['Kneeling cable pull-through', 'Tall-kneeling rope pull-through', 'Kneeling cable hip thrust (pull-through)'],
  bodyPart: 'Hips', secondary: ['Hamstrings', 'Lower back', 'Core'], equipment: ['Cable machine (low pulley)', 'Rope attachment', 'Mat'],
  mechanics: 'Compound (hip hinge)', plane: 'Sagittal',
  muscles: { target: ['glute_max*'], synergist: ['hamstrings*', 'spinal_extensors*'], stabilizer: ['core', 'lats*', 'forearm_flexors*', 'glute_med*'] },
  notes: { glute_max: 'Main mover: extends the hips to drive them forward against the cable; hip-extension exercises load the gluteus maximus strongly (Contreras 2015).', hamstrings: 'Assist hip extension; kneeling leaves them short at the knee, so the glutes do more (clinical opinion).', spinal_extensors: 'Hold the back flat in the hinge and lift the trunk.', core: 'Braces the trunk; no arching at the top.', lats: 'Keep the straight arms close to the body.', forearm_flexors: 'Grip the rope.', glute_med: 'Keeps the knees and pelvis steady.' },
  breathing: ['Breathe out as the hips drive forward, breathe in as they sit back.', 'About 1.2 s up, short squeeze, about 2 s back'],
  rx: ['2-4', '12-15', '1.2-0.5-2-0.5 (drive-squeeze-hinge-pause, seconds)', '1-2 times a week', 'Add reps, then load in small steps'],
  phases: [
    ['setup', 'Hips back', 0.6, 'Kneel facing away from a low pulley, knees a little wider than the hips, toes tucked. Hold the rope ends with straight arms between the thighs, hips pushed back and back flat.'],
    ['drive', 'Drive the hips forward', 1.2, 'Breathe out and drive the hips forward to a tall kneel, the trunk rising and the hands travelling to the front of the hips.'],
    ['squeeze', 'Squeeze', 0.5, 'Tall kneel, glutes squeezed, ribs down; do not lean back.'],
    ['hinge', 'Sit back', 2.0, 'Push the hips back and hinge forward with a flat back, letting the rope draw the hands back between the thighs.'],
    ['reset', 'Pause', 0.5, 'Short pause in the hinge with the cable taut, then drive again.'],
  ],
  mistakes: [['Pulling the rope with the arms', 'Arms stay straight; the hips move the rope.'], ['Rounding the back in the hinge', 'Hinge from the hips and keep the back flat.'], ['Leaning back at the top', 'Finish tall with the ribs down and the glutes squeezed.']],
  kin: [['Hip flexion', 'From about 60-75 degrees in the hinge to about 0 at the top (clinical opinion); hip-extension work loads the gluteus maximus strongly (Contreras 2015)', ['contreras2015']], ['Trunk', 'From well forward with a flat back to upright (clinical opinion)'], ['Thighs', 'Tilt back as the hips sit toward the heels (clinical opinion)'], ['Rope', 'Low pulley behind, rope between the knees'], ['Tempo', 'About 1.2 s up and 2 s back (clinical opinion)']],
  sources: ['contreras2015', 'mcgill1998'],
  safety: { cautions: ['Knee discomfort: kneel on a thick mat or pad.', 'Low-back discomfort: shorten the hinge and keep the back flat.'], modify: ['Standing cable pull-through if kneeling is uncomfortable.'], regressions: ['Lighter stack.', 'Body-weight kneeling hip hinge.'], progressions: ['Pause 2 s at the top.', 'Slower 3 s hinge.'] },
  measure: ['hipFlexion', 55, 85], cameraOver: { threeQuarter: { yaw: 25, pitch: 12, label: '3/4' } },
});

const W_ = 15, K0 = CA.tallKneel({ toePitch: 78, width: W_, thigh: 0 }), contacts = K0.contacts;
const kneeX0 = L.fk(K0.pose, contacts).knee_r.p[0];
// body at f (0 = hips back, 1 = tall): thighs tilt back THIGH0 -> 0, trunk pitch about the hips PITCH0 -> 0
const THIGH0 = -22, PITCH0 = -42;
const bodyAt = (f, k) => {
  const th = THIGH0 * (1 - k), kn = CA.tallKneel({ toePitch: 78, width: W_, thigh: th });
  let p = clone(kn.pose);
  const dx = kneeX0 - L.fk(p, contacts).knee_r.p[0];
  p.root.pos = [r1(p.root.pos[0] + dx), p.root.pos[1], p.root.pos[2]];
  for (const s of ['r', 'l']) { const t = p.ik[`leg_${s}`].target; p.ik[`leg_${s}`] = { target: [r1(t[0] + dx), t[1], t[2]], weight: 1 }; }
  p = CA.pitchAboutHips(p, contacts, r1(PITCH0 * (1 - k)));
  p.ch.neck_c7 = { rot: 0, flex: r1(-18 * (1 - k)) }; p.ch.head_c1 = { rot: 0, flex: 0 };
  p.ch.sc_r = { protract: 4, elevate: r1(-4 + 2 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  return p;
};
// arms hang long and still relative to the trunk (shoulder channels fixed, slightly forward and in), so the hands ride
// with the hinge: between the thighs at the bottom, in front of the hips at the top; symmetric, so the grip width is constant
const ARM = { plane: 125, elev: 18, axial: 0, flex: 8, pron: 90, sc: [4, -3] };
const keys = K.seq((f) => K.mirrorArm(K.setArm(bodyAt(f, f), 'r', ARM)), 12);
const Wb = L.fk(keys[0], contacts), Wt = L.fk(keys[keys.length - 1], contacts);
const ANCHOR = [r1(Wb.knee_r.p[0] - 110), 12, 0];
const ropeItem = (W) => { const r = B.ropeClear(W, ANCHOR); return { d: r.d, id: r.id }; };
// GYM-242: a mat (62 cm wide) under the knees and shins, from just behind the toes to 40 cm in front of the knees (no
// longer, so it does not widen the framing), drawn as a plain floor box so it is part of the exported model (a 'mat' prop
// is drawn only by the player page, not in the GLB); colour of the player's mat
const toeX = Math.min(Wb.toe_r.p[0], Wt.toe_r.p[0]) - 12, matX = kneeX0 + 40;
const MAT = { id: 'mat', kind: 'box', center: [r1((toeX + matX) / 2), 0, 0], size: [r1(matX - toeX), 0.6, 62], color: '#2f4d55' };
const ex = K.assemble(meta, contacts, keys, [MAT, K.tower(ANCHOR, [-12, 0]), K.rope(ANCHOR)], {});
const rep = K.check(ID, ex, { minLine: 0.5, width: true, items: [ropeItem] });
const tilt = (W) => V.angle(V.sub(W.hip_r.p, W.knee_r.p), [0, 1, 0]);
K.fill(ex, {
  'Hip flexion': [P.deg(keys[0].ch.hip_r.flex), P.deg(keys[keys.length - 1].ch.hip_r.flex)], Trunk: [K.leanText(Wb), K.leanText(Wt)], Thighs: [`${P.deg(tilt(Wb))} back of vertical`, `${P.deg(tilt(Wt))} (tall kneel)`],
  Rope: [`Low pulley ${Math.round(Wb.knee_r.p[0] - ANCHOR[0])} cm behind the knees, ${ANCHOR[1]} cm high`, `Cable clear of the body by at least ${rep.lines.rope.d} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Kneeling Pull Through', ex, rep));
