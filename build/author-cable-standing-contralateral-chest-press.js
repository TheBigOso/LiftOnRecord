// Cable Standing Contralateral Chest Press: standing in a
// split stance facing away from a cable pulley set at chest height behind and a little to the right, the LEFT foot
// forward (opposite the pressing arm: contralateral; planted leg contacts), knees soft, left hand on the hip. The right
// hand holds a D-handle (palm down) beside the chest with the elbow back. The hand presses forward and slightly in until
// the arm is long in front of the chest, then returns under control. The opposite-leg stance braces the trunk against
// the one-arm push. authoredSide 'right' (the player mirrors it). Family build/families/b8-33.js.
const P = require('./families/b8-33');
const { K, L, V, r1 } = P;

const ID = 'cable-standing-contralateral-chest-press';
const meta = P.meta({
  id: ID, name: 'Cable Standing Contralateral Chest Press', url: '',
  aliases: ['Split-stance single-arm cable chest press', 'Opposite-leg-forward cable press', 'Standing one-arm cable press, contralateral stance'],
  bodyPart: 'Chest (pectoralis)', secondary: ['Shoulders (front)', 'Upper arms (triceps)', 'Core (anti-rotation)'], equipment: ['Cable machine (pulley at chest height)', 'D-handle'],
  mechanics: 'Compound (push)', plane: 'Transverse', uni: true,
  muscles: { target: ['pec_r'], synergist: ['ant_deltoid_r', 'triceps_r', 'serratus_r'], stabilizer: ['obliques*', 'core', 'glute_med*', 'glute_max*', 'forearm_flexors_r'] },
  notes: { pec_r: 'Prime mover: drives the arm forward and in.', ant_deltoid_r: 'Helps lift the arm forward.', triceps_r: 'Straightens the elbow.', serratus_r: 'Reaches the shoulder blade forward at the finish.', obliques: 'Stop the trunk turning away from the pressing arm (one-arm presses raise trunk activity, Saeterbakken 2012).', core: 'Braces the trunk.', glute_med: 'Keep the pelvis level in the split stance.', glute_max: 'Holds the hips steady.', forearm_flexors_r: 'Grip the handle.' },
  phases: [
    ['setup', 'Handle at the chest', 0.5, 'Stand facing away from a pulley at chest height, left foot forward, right foot back, left hand on the hip. Hold the handle beside the right side of the chest, palm down, elbow back.'],
    ['press', 'Press forward', 1.3, 'Breathe out and press the handle forward and slightly in until the arm is long.'],
    ['top', 'Arm long', 0.4, 'Squeeze the chest with the arm long; hips and shoulders stay square.'],
    ['return', 'Return', 2.0, 'Breathe in and let the handle come back beside the chest under control.'],
    ['reset', 'Stretch', 0.5, 'Short pause with the chest open, then press again; switch arm and stance after the set.'],
  ],
  mistakes: [['Turning the trunk to push', 'Keep the hips and shoulders square; brace.'], ['Same-side leg forward', 'Put the opposite leg forward for a stable base.'], ['Shrugging the shoulder forward', 'Keep the shoulder down; reach only at the very end.'], ['Letting the cable pull the arm back fast', 'Return in about 2 s.']],
  kin: [['Elbow flexion', 'From about 90-100 degrees to nearly straight (clinical opinion)'], ['Shoulder horizontal adduction', 'From the elbow behind the trunk to the arm in front of the chest (clinical opinion)'], ['Stance', 'Split stance, the leg opposite the pressing arm forward; standing one-arm presses load the trunk (Saeterbakken 2012; Santana-style cable presses compared in Saeterbakken 2013)', ['saeterbakken2012', 'saeterbakken2013']], ['Cable', 'Pulley at chest height behind and out to the right, clear of the arm (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['saeterbakken2012', 'saeterbakken2013', 'welsch2005'],
  safety: { cautions: ['Shoulder pain in the stretch: stop the hand level with the chest.'], modify: ['Shorter stance.'], regressions: ['Lighter stack.', 'Two-arm standing cable chest press.'], progressions: ['Pause at the chest.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 0, 40], cameraOver: { threeQuarter: { yaw: 50, pitch: 12, label: '3/4' } },
});

const st = P.stagger({ front: 24, back: 24, knee: 12 }), contacts = st.contacts;
const base = P.S2.leftOnHip(L.clone(st.pose));
const trunkAt = (f, k) => { const p = L.clone(base); p.ch.sc_r = { protract: r1(-6 + 18 * k), elevate: 0 }; return p; };
const W0 = L.fk(trunkAt(0, 0), contacts), S = W0.shoulder_r.p;
const ANCHOR = [r1(S[0] - 80), r1(S[1] - 4), r1(S[2] + 62)];
const G0 = V.add(S, [14, -4, 12]), G1 = V.add(S, [56, -6, -10]);
const E0 = V.add(S, V.scale(V.norm([-0.42, -0.55, 0.72]), L.UA));
const { keys, err } = P.keys({
  base: W0, contacts, trunkAt, guess: { plane: 0, elev: 70, axial: -60, pron: 90, flex: 100 },
  gripAt: (f, k, W) => { const g = K.lerp(G0, G1, k); g[0] += W.shoulder_r.p[0] - S[0]; return g; }, elbowAt: (f, k) => V.add(S, V.scale(V.norm(K.lerp(V.norm(V.sub(E0, S)), V.norm(V.sub(G1, S)), k)), L.UA)), wElbowAt: (k) => 0.3 * (1 - k) + 0.05,
  palmAt: () => [0, -1, 0], wPalm: 0.8,
});
const ex = K.assemble(meta, contacts, keys, [K.tower(ANCHOR, [-12, 0]), K.handle(ANCHOR)], { linear: true });
P.autoMeasure(ex);
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')] });
const Wb = L.fk(keys[0], contacts), Wt = L.fk(keys[keys.length - 1], contacts);
const hab = (W) => { const u = V.sub(W.elbow_r.p, W.shoulder_r.p); return Math.atan2(u[2], u[0]) / L.R.DEG; };
P.finish(ID, meta.exercise.name, ex, rep, {
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], 'Shoulder horizontal adduction': [`Upper arm ${K.deg(hab(Wb))} from straight ahead (elbow back)`, `${K.deg(hab(Wt))} from straight ahead`],
  Stance: ['Split stance, left foot forward (contralateral)', 'Unchanged'], Cable: [`Pulley ${ANCHOR[1]} cm high, ${r1(S[0] - ANCHOR[0])} cm behind the shoulder`, `Clear of the body by at least ${rep.lines.handle_r.d} cm`], Tempo: K.tempoText(meta),
}, Object.fromEntries(Object.entries(err).map(([k, e]) => [k, [e.grip, e.elbow]])));
