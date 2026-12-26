// Cable Standing Single Arm Overhead Triceps Extension (VERSION 3):
// standing tall facing away from a low pulley set behind and a little to the right, feet hip width (planted leg
// contacts), knees soft, left hand on the hip. The right hand holds a D-handle (neutral grip, palm in) behind the head;
// the cable runs down behind the back to the pulley. The upper arm points straight up beside the head (about 10 degrees
// forward of vertical) and stays still while only the elbow straightens until the arm is long overhead, then bends back
// under control. Distinct from the high-pulley version (cable from above and behind, trunk leaning): here the cable comes
// from below and the trunk stays upright. authoredSide 'right'. Family build/families/b8-33.js.
const P = require('./families/b8-33');
const { K, L, V, r1 } = P;

const ID = 'cable-standing-single-arm-overhead-triceps-extension-version-3';
const meta = P.meta({
  id: ID, name: 'Cable Standing Single Arm Overhead Triceps Extension (VERSION 3)', url: '',
  aliases: ['Standing one-arm low-pulley overhead triceps extension', 'Single-arm cable overhead extension (low pulley behind)', 'One-arm cable French press, standing'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Core'], equipment: ['Cable machine (low pulley)', 'D-handle'],
  mechanics: 'Isolation (elbow)', plane: 'Sagittal', uni: true,
  muscles: { target: ['triceps_r'], synergist: ['forearm_extensors_r'], stabilizer: ['ant_deltoid_r', 'post_deltoid_r', 'core', 'obliques*', 'forearm_flexors_r'], lengthened: ['triceps_r'] },
  notes: { triceps_r: 'Prime mover: straightens the elbow with the arm overhead, where the long head is stretched (overhead training study 2022).', forearm_extensors_r: 'Hold the wrist firm.', ant_deltoid_r: 'Holds the upper arm up beside the head.', post_deltoid_r: 'Holds the upper arm still against the cable.', core: 'Keeps the ribs down so the back does not arch overhead.', obliques: 'Stop the trunk turning toward the working arm.', forearm_flexors_r: 'Grip the handle.' },
  phases: [
    ['setup', 'Hand behind the head', 0.5, 'Stand tall facing away from a low pulley set behind you and a little to the right, feet hip width. Hold the handle in the right hand behind the head, upper arm pointing up beside the head; left hand on the hip.'],
    ['extend', 'Straighten the elbow', 1.5, 'Breathe out and straighten the elbow until the arm is long overhead.'],
    ['hold', 'Arm long', 0.4, 'Squeeze the triceps; upper arm still beside the head.'],
    ['return', 'Bend back', 2.0, 'Bend the elbow slowly and let the hand travel back behind the head.'],
    ['reset', 'Stretch', 0.5, 'Short pause in the stretch, then repeat; switch arms after the set.'],
  ],
  mistakes: [['Swinging the upper arm to move the handle', 'Keep the elbow pointing forward and still; only the forearm moves.'], ['Elbow drifting out wide', 'Keep the elbow in line with the shoulder.'], ['Arching the lower back overhead', 'Ribs down, glutes tight; lighten the stack.'], ['Twisting toward the working arm', 'Keep the chest square; left hand on the hip.']],
  kin: [['Elbow flexion', 'From about 120 degrees behind the head to nearly straight (clinical opinion); overhead extensions grew the triceps more than pushdowns (overhead training study 2022)', ['overhead2022']], ['Shoulder flexion', 'Upper arm about 150-160 degrees from the trunk line, held still (clinical opinion)'], ['Trunk', 'Upright (clinical opinion)'], ['Grip', 'Neutral D-handle, palm in'], ['Cable', 'Low pulley behind and a little to the right; the cable runs down behind the back (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['overhead2022', 'boehler2011'],
  safety: { cautions: ['Elbow pain in the deep stretch: shorten the range.'], modify: ['Staggered stance for balance.'], regressions: ['Lighter stack.', 'Seated one-arm dumbbell overhead extension.'], progressions: ['Pause in the stretch.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 0, 40], cameraOver: { threeQuarter: { yaw: 55, pitch: 10, label: '3/4' } },
});

const st = P.standHip();
const base = L.clone(st.pose); base.ch.neck_c7 = { rot: 0, flex: 4 }; base.ch.head_c1 = { rot: 0, flex: 2 }; base.ch.sc_r = { protract: 2, elevate: 12 };
const contacts = st.contacts;
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p, DEG = Math.PI / 180;
const UA = 12 * DEG, E = V.add(S, V.scale(V.norm([Math.sin(UA), Math.cos(UA), -0.08]), L.UA));
const flexes = [132, 120, 102, 82, 60, 38, 18, 8];
const { keys, errs } = K.elbowKeys({ base, contacts, E, flexes, half: S[2] - 3, palmAt: () => [0, 0, -1], wPalm: 0.6, mirror: false, guess: { plane: 85, elev: 155, axial: -60, pron: 120, flex: 130 } });
const ANCHOR = [-70, 10, 45];
const ex = K.assemble(meta, contacts, keys, [K.tower(ANCHOR, [-10, 10]), K.handle(ANCHOR)]);
P.autoMeasure(ex);
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')] });
const Wb = L.fk(keys[0], contacts), Wt = L.fk(keys[keys.length - 1], contacts);
const shF = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
P.finish(ID, meta.exercise.name, ex, rep, {
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], 'Shoulder flexion': [`${K.deg(shF(Wb))} from the trunk line`, `Unchanged (elbow moved ${r1(V.len(V.sub(Wt.elbow_r.p, Wb.elbow_r.p)))} cm)`],
  Trunk: [K.leanText(Wb), K.leanText(Wt)], Grip: ['Neutral D-handle, palm in', 'Unchanged'],
  Cable: [`Low pulley ${-ANCHOR[0]} cm behind, ${ANCHOR[2]} cm to the right`, `Clear of the body by at least ${rep.lines.handle_r.d} cm`], Tempo: K.tempoText(meta),
}, errs.map((e) => e.elbow));
