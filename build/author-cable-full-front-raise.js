// Cable Full Front Raise: standing tall facing away from
// a low pulley set behind and well out to the right, feet hip width (planted leg contacts), knees soft, left hand on the hip.
// The right hand holds a D-handle in front of the right thigh, palm facing back. With the elbow soft and fixed the arm
// rises straight forward, past shoulder height, all the way overhead (a full-range front raise; the palm faces down at
// shoulder height and forward overhead), then lowers along the same arc under control. Authored right (the player
// mirrors it). Family build/families/b7-06.js.
const L = require('./lib');
const S2 = require('./families/b4-shoulders2');
const F = require('./families/b3-shoulders');
const K = require('./families/b7-06');

const ID = 'cable-full-front-raise';
const meta = K.writeMeta({
  id: ID, name: 'Cable Full Front Raise', url: '',
  aliases: ['Cable front raise to overhead', 'Full-range single-arm cable front raise', 'Cable front raise, full range of motion'],
  bodyPart: 'Shoulders (anterior deltoid)', secondary: ['Upper chest', 'Serratus anterior', 'Trapezius'], equipment: ['Cable machine', 'D-handle'],
  difficulty: 'Intermediate', mechanics: 'Isolation (shoulder)', plane: 'Sagittal', uni: true,
  muscles: { target: ['ant_deltoid*'], synergist: ['pec*', 'lat_deltoid*', 'serratus*', 'upper_traps*'], stabilizer: ['core', 'spinal_extensors*', 'forearm_flexors*'] },
  notes: { ant_deltoid: 'Prime mover: flexes the shoulder from the thigh to overhead; the front raise drives the anterior deltoid hardest of the raises (Campos 2020).', pec: 'The clavicular head helps in the first part of the raise.', lat_deltoid: 'Helps above shoulder height.', serratus: 'Upward rotation of the shoulder blade past shoulder height.', upper_traps: 'Upward rotation of the shoulder blade overhead.', core: 'Keeps the ribs down; no leaning back.', spinal_extensors: 'Keep the trunk tall.', forearm_flexors: 'Grip the handle.' },
  breathing: ['Breathe out as you raise, breathe in as you lower.', 'About 2 s up, short pause, 2.5 s down'],
  rx: ['2-3 per arm', '10-15', '2-0.4-2.5-0.5 (up-pause-down-pause, seconds)', '2-3 times a week', 'Add reps, then load; light loads'],
  phases: [
    ['setup', 'Handle in front of the thigh', 0.5, 'Stand facing away from a low pulley set behind you and about a metre out to the right, the handle in the right hand in front of the thigh, palm back; left hand on the hip.'],
    ['raise', 'Raise to overhead', 2.0, 'Breathe out and raise the straight arm forward, past shoulder height, until it points overhead.'],
    ['top', 'Arm overhead', 0.4, 'Brief pause overhead with the ribs down.'],
    ['lower', 'Lower in front', 2.5, 'Lower slowly along the same arc to in front of the thigh.'],
    ['reset', 'Pause, cable taut', 0.5, 'Short pause, then repeat; switch arms after the set.'],
  ],
  mistakes: [['Leaning back to swing the handle up', 'Brace the trunk; lighten the stack.'], ['Arching the lower back overhead', 'Ribs down; stop where the shoulder allows without arching.'], ['Bending the elbow more as the arm rises', 'Keep the same soft elbow.'], ['Shrugging at the top', 'Reach up long with the shoulder blade sliding around, not up to the ear.']],
  kin: [['Shoulder flexion', 'From beside the thigh to about 160-170 degrees overhead (clinical opinion); the anterior deltoid leads the front raise (Campos 2020)', ['campos2020']], ['Elbow flexion', 'Soft, about 8-15 degrees, fixed (clinical opinion)'], ['Trunk', 'Upright, no lean back (clinical opinion)'], ['Cable', 'Low pulley behind the athlete keeps tension at the bottom of the raise (clinical opinion)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['campos2020', 'coratella2020'],
  safety: { cautions: ['Pinching at the top of the shoulder overhead: stop at about shoulder height.'], modify: ['Stop the raise at shoulder height (a standard front raise).'], regressions: ['Lighter stack.', 'Dumbbell front raise.'], progressions: ['Slower lowering (3 s).', 'Pause at shoulder height on the way up.'] },
  measure: ['kneeFlexion', 2, 14], cameraOver: { threeQuarter: { yaw: 50, pitch: 10, label: '3/4' } },
});

const st = F.standing({ stance: 12, knee: 6 });
const base = S2.leftOnHip(st.pose);
const ANCHOR = [-40, 10, 100];
const A = { plane: 82, elev: 14, axial: 0, flex: 10, pron: 90, sc: [4, 0] }, B = { plane: 80, elev: 168, axial: 0, flex: 10, pron: 90, sc: [0, 12] };
const keys = K.seq((f) => K.setArm(L.clone(base), 'r', K.lerp(A, B, f)), 8);
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [-8, 12]), K.handle(ANCHOR)]);
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')] });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[8], st.contacts);
K.fill(ex, {
  'Shoulder flexion': [`${K.deg(K.humElev(Wb))} (hand in front of the thigh)`, `${K.deg(K.humElev(Wt))} (arm overhead)`], 'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))],
  Trunk: [K.leanText(Wb), K.leanText(Wt)], Cable: [`Low pulley ${-ANCHOR[0]} cm behind, ${ANCHOR[2]} cm to the right, ${ANCHOR[1]} cm high`, `Clear of the body by at least ${rep.lines.handle_r.d} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Full Front Raise', ex, rep));
