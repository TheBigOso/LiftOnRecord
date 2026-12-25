// Cable One Arm High Pulley Overhead Tricep Extension:
// standing facing away from a high pulley in a short split stance (left foot forward, planted leg contacts), trunk leaning
// forward about 25 degrees from the hips, left hand on the hip. The right hand holds a D-handle (neutral grip, palm in)
// on the cable that runs back and up over the right shoulder to the pulley. The upper arm points forward and up beside
// the head and stays still while the elbow straightens from the hand behind the head to the arm long in front of the
// head, then bends back under control. authoredSide 'right' (the player mirrors it). Family build/families/b8-33.js.
const P = require('./families/b8-33');
const { K, L, V, r1 } = P;

const ID = 'cable-one-arm-high-pulley-overhead-tricep-extension';
const meta = P.meta({
  id: ID, name: 'Cable One Arm High Pulley Overhead Tricep Extension', url: '',
  aliases: ['Single-arm high-pulley overhead triceps extension', 'One-arm cable overhead extension facing away', 'Single-arm cable French press (high pulley)'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Core'], equipment: ['Cable machine (high pulley)', 'D-handle'],
  mechanics: 'Isolation (elbow)', plane: 'Sagittal', uni: true,
  muscles: { target: ['triceps_r'], synergist: ['forearm_extensors_r'], stabilizer: ['ant_deltoid_r', 'post_deltoid_r', 'core', 'obliques*', 'forearm_flexors_r'], lengthened: ['triceps_r'] },
  notes: { triceps_r: 'Prime mover: straightens the elbow with the arm overhead, where the long head is stretched (overhead training study 2022).', forearm_extensors_r: 'Hold the wrist firm.', ant_deltoid_r: 'Holds the upper arm up beside the head.', post_deltoid_r: 'Holds the upper arm still against the cable.', core: 'Holds the forward lean without arching.', obliques: 'Stop the trunk turning toward the working arm.', forearm_flexors_r: 'Grip the handle.' },
  phases: [
    ['setup', 'Hand behind the head', 0.5, 'Face away from a high pulley in a short split stance, left foot forward, and lean forward about 25 degrees. Hold the handle in the right hand behind the head, upper arm up beside the head; left hand on the hip.'],
    ['extend', 'Straighten the elbow', 1.5, 'Breathe out and straighten the elbow, pressing the handle forward and up until the arm is long.'],
    ['hold', 'Arm long', 0.4, 'Squeeze the triceps; upper arm still beside the head.'],
    ['return', 'Bend back', 2.0, 'Bend the elbow slowly and let the hand travel back behind the head.'],
    ['reset', 'Stretch', 0.5, 'Short pause in the stretch, then repeat; switch arms after the set.'],
  ],
  mistakes: [['Swinging the upper arm to move the handle', 'Keep the elbow pointing forward and still; only the forearm moves.'], ['Elbow drifting out wide', 'Keep the elbow in line with the shoulder.'], ['Arching the lower back', 'Brace the trunk and keep the lean from the hips.'], ['Twisting toward the working arm', 'Keep the chest square; left hand on the hip.']],
  kin: [['Elbow flexion', 'From about 120 degrees behind the head to nearly straight (clinical opinion); overhead extensions grew the triceps more than pushdowns (overhead training study 2022)', ['overhead2022']], ['Shoulder flexion', 'Upper arm about 150-160 degrees from the trunk line, held still (clinical opinion)'], ['Trunk lean', 'About 20-30 degrees forward from the hips, held (clinical opinion)'], ['Grip', 'Neutral D-handle, palm in'], ['Cable', 'High pulley behind; the cable runs over the shoulder clear of the head (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['overhead2022', 'boehler2011'],
  safety: { cautions: ['Elbow pain in the deep stretch: shorten the range.'], modify: ['Wider split stance for balance.'], regressions: ['Lighter stack.', 'Two-hand rope overhead extension.'], progressions: ['Pause in the stretch.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 0, 40], cameraOver: { threeQuarter: { yaw: 55, pitch: 10, label: '3/4' } },
});

const st = P.stagger({ front: 22, back: 22, knee: 10 });
const lean = P.onHip(P.leanHips(st, 25));
const base = L.clone(lean.pose); base.ch.neck_c7 = { rot: 0, flex: -6 }; base.ch.head_c1 = { rot: 0, flex: -6 }; base.ch.sc_r = { protract: 4, elevate: 10 };
const contacts = st.contacts;
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p, DEG = Math.PI / 180;
const UA = 50 * DEG, E = V.add(S, V.scale(V.norm([Math.sin(UA), Math.cos(UA), -0.06]), L.UA));
const flexes = [122, 112, 96, 76, 54, 32, 14, 6];
const { keys, errs } = K.elbowKeys({ base, contacts, E, flexes, half: S[2] - 2, palmAt: () => [0, 0, -1], wPalm: 0.6, mirror: false, guess: { plane: 85, elev: 145, axial: -60, pron: 110, flex: 120 } });
const ANCHOR = [r1(W0.pelvis.p[0] - 85), 222, r1(S[2] + 4)];
const ex = K.assemble(meta, contacts, keys, [K.tower(ANCHOR, [-12, 0], 'tower', 235), K.handle(ANCHOR)]);
P.autoMeasure(ex);
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')] });
const Wb = L.fk(keys[0], contacts), Wt = L.fk(keys[keys.length - 1], contacts);
const shF = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
P.finish(ID, meta.exercise.name, ex, rep, {
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], 'Shoulder flexion': [`${K.deg(shF(Wb))} from the trunk line`, `Unchanged (elbow moved ${r1(V.len(V.sub(Wt.elbow_r.p, Wb.elbow_r.p)))} cm)`],
  'Trunk lean': [K.leanText(Wb), 'Unchanged'], Grip: ['Neutral D-handle, palm in', 'Unchanged'],
  Cable: [`High pulley ${ANCHOR[1]} cm high, ${r1(W0.pelvis.p[0] - ANCHOR[0])} cm behind the hips`, `Clear of the body by at least ${rep.lines.handle_r.d} cm`], Tempo: K.tempoText(meta),
}, errs.map((e) => e.elbow));
