// Machine Lying Single Arm Full Chest Press (plate loaded):
// lying on a flat bench (the barbell bench press base: head, upper back and buttocks on the pad, feet planted)
// under a plate-loaded iso-lateral press (prop kind 'lever_machine', type chest_press with no seat or back pad, plates on
// the horns, only the right lever drawn). The right hand presses its handle through the full range, from beside the
// middle of the chest (lever arc pivoting behind the head) to the arm extended over the shoulder; the left hand rests on
// the abdomen. Palm down. One-sided, authored on the right (the player mirrors it). Family build/families/gear-g3m.js
// (arcPress with uni), as author-lever-lying-chest-press-plate-loaded.js and author-lever-single-arm-chest-press-plate-loaded.js.
const L = require('./lib');
const { V, r1, clone } = L;
const CH = require('./families/b3-chest');
const G3 = require('./families/gear-g3m');
const C = require('./families/eq-cable');
const K = require('./families/b7-06');
const B = require('./families/b5-cablepull');

const ID = 'lever-lying-single-arm-full-chest-press-plate-loaded';
const meta = K.writeMeta({
  id: ID, name: 'Machine Lying Single Arm Full Chest Press (plate loaded)', url: '', uni: true, noCable: true,
  aliases: ['Plate-loaded lying one-arm chest press', 'Iso-lateral lying press, single arm', 'Lying lever chest press (one arm, full range)'],
  bodyPart: 'Chest', secondary: ['Shoulders', 'Triceps'], equipment: ['Plate-loaded lying chest press machine'],
  difficulty: 'Beginner', mechanics: 'Compound', plane: 'Multiplanar',
  muscles: { target: ['pec_r'], synergist: ['ant_deltoid_r', 'triceps_r'], stabilizer: ['serratus_r', 'core', 'obliques*', 'forearm_flexors_r'], lengthened: ['pec_r'] },
  notes: { pec: 'Prime mover: presses the handle up from beside the chest (Saeterbakken and Fimland 2013).', ant_deltoid: 'Raises the arm forward with the pectoralis.', triceps: 'Straightens the elbow at the top.', serratus: 'Lets the shoulder blade travel at the top of the press.', core: 'Keeps the trunk flat on the bench against the one-sided load.', obliques: 'Resist rotation from the one-arm press.', forearm_flexors: 'Grip the handle.' },
  breathing: ['Breathe in as the handle lowers, breathe out as you press.', 'About 2 s down, short pause, 1.3 s up'],
  rx: ['3', '8-12 per arm', '2-0.3-1.3-0.5 (down-pause-press-hold, seconds)', '1-2 times a week', 'Add reps, then plates'],
  phases: [
    ['setup', 'Arm extended', 0.5, 'Lie on the bench under the press, right hand on the handle with the arm extended, left hand on the abdomen, feet flat.'],
    ['lower', 'Lower to the chest', 2.0, 'Breathe in and lower the handle until the hand is beside the middle of the chest.'],
    ['pause', 'Pause', 0.3, 'Brief pause at the bottom without bouncing.'],
    ['press', 'Press up', 1.3, 'Breathe out and press the handle up until the arm is extended over the shoulder.'],
    ['reset', 'Arm extended', 0.5, 'Hold briefly, then repeat; switch arms after the set.'],
  ],
  breaths: ['natural', 'inhale', 'hold', 'exhale', 'natural'], efforts: [0.3, 0.6, 0.8, 1, 0.3],
  mistakes: [['Twisting off the bench', 'Keep both shoulder blades and the hips on the pad.'], ['Elbow flaring to 90 degrees', 'Keep the elbow about 45-60 degrees from the trunk.'], ['Bouncing at the bottom', 'Pause briefly before pressing.'], ['Locking out hard', 'Stop just short of lockout.']],
  kin: [['Elbow flexion', 'From nearly straight to about 90-100 degrees at the bottom (clinical opinion)', ['saeterbakken2013']], ['Elbow flare', 'About 45-60 degrees from the trunk at the bottom (clinical opinion)'], ['Grip', 'Palm down on the handle'], ['Lever', 'Plate-loaded lever pivoting behind the head (machine design)'], ['Bench', 'Head, upper back and buttocks on the bench, feet flat'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['saeterbakken2013', 'saeterbakken2011'],
  safety: { cautions: ['Load and unload the plates evenly and set the lever on its stop between sets.', 'Shoulder pain at the bottom: shorten the range.'], modify: ['Shorter range at the bottom.'], regressions: ['Fewer plates.', 'Two-arm lying lever press.'], progressions: ['Pause at the bottom.', 'Slower lowering (3 s).'] },
  measure: ['kneeFlexion', 60, 120], camera: 'threeQuarter',
});

const along = (S, Fr, u, v, w) => V.add(V.add(V.add(S, V.scale(Fr.u, u)), V.scale(Fr.v, v)), V.scale(Fr.w, w)).map(r1);
let rest = null;
const R = G3.arcPress(meta, {
  type: 'chest_press', seq: true, keepHead: true, NK: 10, params: { load: 'plates', stack: null, seat: null, back: null },
  base: () => { const b = CH.benchBase(0); return { pose: b.base, contacts: b.contacts, planted: ['leg_r', 'leg_l'], props: [b.B.prop] }; },
  prep: (b) => {
    const W = L.fk(b, CH.benchBase(0).contacts), top = B.extreme(W, 'abdomen', [0, 1, 0]);
    const q = C.armR(b, CH.benchBase(0).contacts, { grip: [r1(top[0] + 2), r1(top[1] + 3.5), 7], palm: [0, -1, 0], guess: { plane: 30, elev: 30, axial: 0, pron: 90, flex: 80 } });
    rest = clone(b); for (const j of ['shoulder', 'elbow', 'wrist']) rest.ch[`${j}_l`] = clone(q.ch[`${j}_r`]); rest.__err = q.__err;
  },
  arc: (W0, S, Fr) => ({ G0: along(S, Fr, -9, 13, 14), G1: along(S, Fr, -2, 54, 14), radius: 95, side: 1 }),
  range: (A1) => G3.rangeOf(0, A1, 3).map((v, i) => (i === 0 ? 0 : v)),
  palm: (Fr) => V.norm(V.add(V.scale(Fr.v, 1), V.scale(Fr.u, -0.25))), wPalm: 2,
  g0: { plane: 40, elev: 70, axial: 60, pron: 90, flex: 110 }, g1: { plane: 90, elev: 90, axial: 0, pron: 90, flex: 15 },
  elbow0: (W0, S, Fr) => V.add(S, V.scale(CH.upperArmDir(Fr, 55, 30), L.UA)),
  elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(G1, S)), L.UA)),
  uni: (p) => { const q = clone(p); for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(rest.ch[`${j}_l`]); return q; },
  partSkip: {},
});
G3.kinPress(R, { grip: 'Right palm down on the handle; left hand on the abdomen', top: 'with the arm extended', bottom: 'with the hand beside the chest', rows: { Bench: ['Head, upper back and buttocks on the bench, feet flat', 'Unchanged'] }, tempo: ['Pause 0.5 s with the arm long', '2 s down, 0.3 s pause, 1.3 s press'] });
console.log(G3.summary('Machine Lying Single Arm Full Chest Press (plate loaded)', R), '\n  rest hand err', JSON.stringify(rest.__err));
