// Cable Standing Twist Row (V bar): standing tall facing a
// cable pulley set at about waist height, feet a little wider than hip width (planted leg contacts), knees soft. Both
// hands hold a close-grip V-handle (drawn with the cable 'bar' attachment, grip points 16 cm apart, neutral grip). From
// the arms long toward the pulley with the trunk square, the hands row the handle back to the right side of the lower
// ribs while the trunk turns about 30 degrees to the right (hips stay square over the feet), the right elbow finishing
// behind the body; then the arms reach back to the centre as the trunk turns back. A rotational row for the obliques and
// back. Authored turning right (authoredSide 'right'; the player mirrors it). Both arms are solved (left via the mirrored
// pose). Family build/families/b8-33.js; trunk turn from b7-07.js turnTrunk.
const P = require('./families/b8-33');
const { K, L, V, r1, clone } = P;
const C = require('./families/eq-cable');
const T = require('./families/b7-07');
const SQ = require('./families/b4-squats2');

const ID = 'cable-standing-twist-row-v-bar';
const meta = P.meta({
  id: ID, name: 'Cable Standing Twist Row (V bar)', url: '',
  aliases: ['Standing rotational cable row (V-handle)', 'Cable row with trunk twist', 'Standing V-bar twisting row'],
  bodyPart: 'Waist (obliques)', secondary: ['Back (lats, mid back)', 'Upper arms (biceps)'], equipment: ['Cable machine (pulley at waist height)', 'V-handle'],
  mechanics: 'Compound (pull with trunk rotation)', plane: 'Transverse', uni: true,
  muscles: { target: ['obliques*', 'lats_r'], synergist: ['rhomboids_midtrap*', 'post_deltoid_r', 'biceps*', 'core'], stabilizer: ['glute_med*', 'glute_max*', 'forearm_flexors*', 'spinal_extensors*'] },
  notes: { obliques: 'Turn the trunk to the right (left external and right internal oblique) and control the turn back.', lats_r: 'Draws the right elbow back past the body.', rhomboids_midtrap: 'Draw the shoulder blades back at the finish.', post_deltoid_r: 'Helps take the right arm back.', biceps: 'Bend the elbows.', core: 'Braces the trunk through the turn.', glute_med: 'Keep the pelvis level.', glute_max: 'Keep the hips square and steady.', forearm_flexors: 'Grip the handle.', spinal_extensors: 'Keep the back tall.' },
  phases: [
    ['setup', 'Arms long, trunk square', 0.5, 'Stand tall facing a pulley at waist height, feet a little wider than hip width. Hold the V-handle with both hands, palms facing, arms long, trunk square.'],
    ['pull', 'Row and twist', 1.4, 'Breathe out; row the handle to the right side of the ribs as the trunk turns to the right; hips stay square.'],
    ['hold', 'Turned, handle at the ribs', 0.4, 'Hold with the handle at the right ribs and the right elbow behind the body.'],
    ['return', 'Reach and turn back', 2.0, 'Breathe in; reach the arms back toward the pulley as the trunk turns back to square.'],
    ['reset', 'Square', 0.5, 'Short pause square to the pulley, then repeat; switch sides after the set.'],
  ],
  mistakes: [['Turning the hips with the shoulders', 'Keep the hips and knees facing the pulley; turn from the trunk.'], ['Jerking into the turn', 'Turn smoothly at the speed of the row.'], ['Leaning back', 'Stay tall over the feet.'], ['Shrugging', 'Keep the shoulders down.']],
  kin: [['Trunk rotation', 'From square to about 30 degrees to the right (clinical opinion); axial torque under load should stay controlled (Marshall 2010)', ['marshall2010']], ['Elbow flexion', 'From nearly straight to about 90-110 degrees (clinical opinion)'], ['Shoulder extension', 'Right elbow finishes behind the trunk (clinical opinion; one-arm and rotational rows load the trunk, Fenwick 2009)', ['fenwick2009']], ['Grip', 'V-handle, neutral grip, hands 16 cm apart'], ['Cable', 'Pulley at about waist height straight ahead (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['marshall2010', 'fenwick2009'],
  safety: { cautions: ['Low back pain with rotation: shorten the turn or keep the trunk square.'], modify: ['Smaller turn (15 degrees).'], regressions: ['Lighter stack.', 'Standing cable row without the turn.'], progressions: ['Pause in the turn.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 0, 40], cameraOver: { threeQuarter: { yaw: 35, pitch: 14, label: '3/4' } },
});

const st = P.stand({ stance: 15, knee: 8 }), contacts = st.contacts, base0 = st.pose;
const ROT = 30, HV = K.VBAR.half, N = 16;
const trunkAt = (k) => { const p = T.turnTrunk(base0, ROT * k); for (const s of ['r', 'l']) p.ch[`sc_${s}`] = { protract: r1(8 - (s === 'r' ? 18 : 4) * k), elevate: 0 }; return p; };
const W0 = L.fk(trunkAt(0), contacts), S0 = W0.shoulder_r.p, W1 = L.fk(trunkAt(1), contacts);
const C0 = [r1(S0[0] + 45), r1(S0[1] - 30), 0];
const C1 = V.add(W1.spine_t12.p, L.Q.rot(W1.spine_t12.q, [29, 8, 4]));
const ax1 = L.Q.rot(W1.spine_t6.q, [0, 0, 1]);
const ANCHOR = [r1(S0[0] + 140), r1(C0[1] - 6), 0];
const keys = [], err = [];
let gR = { plane: 85, elev: 60, axial: 0, pron: 90, flex: 10 }, gL = clone(gR);
for (let i = 0; i <= N; i++) {
  const f = i / N, k = K.ease(f), p = trunkAt(k);
  const c = K.lerp(C0, C1, k), a = V.norm(K.lerp([0, 0, 1], ax1, k));
  c[1] += 5 * Math.sin(Math.PI * k);
  const gr = V.add(c, V.scale(a, HV)), gl = V.sub(c, V.scale(a, HV));
  const q = C.armR(p, contacts, { grip: gr, wGrip: 8, palm: V.scale(a, -1), wPalm: 1.5, guess: gR, wAxial: 0.03, axialRef: gR.axial });
  err.push(q.__err.grip); gR = C.guessOf(q); delete q.__err;
  // left arm: solve the mirrored pose's right arm onto the mirrored left grip, then mirror back
  const m = SQ.mirrorPose(q), mz = (v) => [v[0], v[1], -v[2]];
  const Sm = L.fk(m, contacts).shoulder_r.p, el = V.add(Sm, V.scale(V.norm([0.5, -0.85, 0.02]), L.UA));
  const ql = C.armR(m, contacts, { grip: mz(gl), wGrip: 8, palm: mz(a), wPalm: 1.5, guess: gL, wAxial: 0.03, axialRef: gL.axial, ...(k > 0.15 ? { elbow: el, wElbow: 0.4 * (k - 0.15) / 0.85 } : {}) });
  err.push(ql.__err.grip); gL = C.guessOf(ql); delete ql.__err;
  const back = SQ.mirrorPose(ql);
  for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(back.ch[`${j}_l`]);
  keys.push(q);
}
const ex = K.assemble(meta, contacts, keys, [K.tower(ANCHOR, [12, 0]), K.vbar(ANCHOR)], { linear: true });
P.autoMeasure(ex);
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(K.VBAR.len)], jumpJoints: ['spine_t12', 'spine_t6'] });
const Wb = L.fk(keys[0], contacts), Wt = L.fk(keys[N], contacts);
const rotOf = (W) => { const a = L.Q.rot(W.spine_t6.q, [0, 0, 1]); return Math.atan2(-a[0], a[2]) / L.R.DEG; };
P.finish(ID, meta.exercise.name, ex, rep, {
  'Trunk rotation': [`${K.deg(rotOf(Wb))} (square)`, `${K.deg(rotOf(Wt))} to the right (upper trunk)`], 'Elbow flexion': [`${K.deg(K.elbowAng(Wb))}`, `${K.deg(K.elbowAng(Wt))} (right arm)`],
  'Shoulder extension': ['Arms reaching toward the pulley', `Right elbow ${r1(Wt.pelvis.p[0] - Wt.elbow_r.p[0])} cm behind the pelvis`], Grip: ['V-handle, palms facing', `Width unchanged (${rep.width.join('-')} cm)`],
  Cable: [`Pulley ${ANCHOR[1]} cm high, ${r1(ANCHOR[0] - S0[0])} cm in front`, `Clear of the body by at least ${rep.lines.vbar.d} cm`], Tempo: K.tempoText(meta),
}, err.map((e) => +e.toFixed(2)));
