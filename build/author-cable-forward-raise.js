// Cable Forward Raise: standing tall facing away from a low
// pulley set behind and out to the right, feet hip width (planted leg contacts), knees soft, left hand on the hip. The
// right hand holds a D-handle in front of the right thigh, palm back; with the elbow soft and fixed the arm rises
// straight forward to shoulder height (palm down) and lowers along the same arc. Authored right (the player mirrors it).
// Family build/families/b8-08.js on b7-06.js (same set-up as author-cable-full-front-raise.js, shorter range).
const L = require('./lib');
const S2 = require('./families/b4-shoulders2');
const F = require('./families/b3-shoulders');
const K = require('./families/b7-06');
const P = require('./families/b8-08');

const ID = 'cable-forward-raise';
const meta = P.meta({
  id: ID, aliases: ['One-arm cable front raise', 'Single-arm low-pulley forward raise', 'Cable shoulder flexion raise'],
  bodyPart: 'Shoulders', secondary: ['Upper chest', 'Serratus anterior'], equipment: ['Cable machine (low pulley)', 'D-handle'],
  mechanics: 'Isolation (shoulder)', plane: 'Sagittal', uni: true,
  muscles: { target: ['ant_deltoid_r'], synergist: ['pec_r', 'lat_deltoid_r', 'serratus_r'], stabilizer: ['core', 'spinal_extensors*', 'forearm_flexors_r', 'obliques*'] },
  notes: { ant_deltoid: 'Prime mover: flexes the shoulder to raise the arm forward; the front raise drives the anterior deltoid hardest of the raises (Campos 2020).', pec: 'The clavicular head helps lift the arm.', lat_deltoid: 'Assists near shoulder height.', serratus: 'Starts rotating the shoulder blade upward.', core: 'Keeps the ribs down; no leaning back.', spinal_extensors: 'Keep the trunk tall.', forearm_flexors: 'Grip the handle.', obliques: 'Resist the one-sided pull of the cable.' },
  breathing: ['Breathe out as you raise, breathe in as you lower.', 'About 1.5 s up, short pause, 2 s down'],
  rx: ['2-3 per arm', '10-15', '1.5-0.4-2-0.5 (up-pause-down-pause, seconds)', '1-2 times a week', 'Add reps, then load; light loads'],
  phases: [
    ['setup', 'Handle in front of the thigh', 0.5, 'Stand facing away from a low pulley set behind you and out to the right, the handle in the right hand in front of the thigh, palm back; left hand on the hip.'],
    ['raise', 'Raise forward', 1.5, 'Breathe out and raise the straight arm forward to shoulder height.'],
    ['top', 'Shoulder height', 0.4, 'Brief pause with the arm level and the shoulder down.'],
    ['lower', 'Lower', 2.0, 'Lower slowly along the same arc to in front of the thigh.'],
    ['reset', 'Pause, cable taut', 0.5, 'Short pause, then repeat; switch arms after the set.'],
  ],
  mistakes: [['Leaning back to swing the handle up', 'Brace the trunk; lighten the stack.'], ['Raising above shoulder height and shrugging', 'Stop at shoulder height with the shoulder down.'], ['Bending the elbow more as the arm rises', 'Keep the same soft elbow.']],
  kin: [['Shoulder flexion', 'From beside the thigh to about 90 degrees (clinical opinion); the anterior deltoid leads the front raise (Campos 2020)', ['campos2020']], ['Elbow flexion', 'Soft, about 8-15 degrees, fixed (clinical opinion)'], ['Trunk', 'Upright, no lean back (clinical opinion)'], ['Cable', 'Low pulley behind keeps tension at the bottom of the raise (clinical opinion)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['campos2020', 'coratella2020'],
  safety: { cautions: ['Shoulder pinching: shorten the range and lighten the load.'], modify: ['Thumb-up grip if the shoulder is irritable.'], regressions: ['Lighter stack.', 'Dumbbell front raise.'], progressions: ['Slower 3 s lowering.', 'Pause 2 s at shoulder height.'] },
  measure: ['kneeFlexion', 2, 14], cameraOver: { threeQuarter: { yaw: 50, pitch: 10, label: '3/4' } },
});

const st = F.standing({ stance: 12, knee: 6 });
const base = S2.leftOnHip(st.pose);
const ANCHOR = [-40, 10, 100];
const A = { plane: 82, elev: 14, axial: 0, flex: 10, pron: 90, sc: [4, 0] }, B = { plane: 84, elev: 92, axial: 0, flex: 10, pron: 90, sc: [2, 3] };
const keys = K.seq((f) => K.setArm(L.clone(base), 'r', K.lerp(A, B, f)), 8);
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [-8, 12]), K.handle(ANCHOR)]);
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')] });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[8], st.contacts);
K.fill(ex, {
  'Shoulder flexion': [`${K.deg(K.humElev(Wb))} (hand in front of the thigh)`, `${K.deg(K.humElev(Wt))} (arm at shoulder height)`], 'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))],
  Trunk: [K.leanText(Wb), K.leanText(Wt)], Cable: [`Low pulley ${-ANCHOR[0]} cm behind, ${ANCHOR[2]} cm to the right, ${ANCHOR[1]} cm high`, `Clear of the body by at least ${rep.lines.handle_r.d} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Forward Raise', ex, rep));
