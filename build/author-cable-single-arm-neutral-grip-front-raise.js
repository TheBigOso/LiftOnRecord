// Cable Single Arm Neutral Grip Front Raise: standing tall
// facing away from a low pulley set behind and a little out to the right, feet hip width (planted leg contacts), knees
// soft, left hand on the hip. The right hand holds a D-handle in front of the right thigh with a neutral grip (palm facing
// in, thumb forward). With the elbow soft and fixed the arm rises straight forward to shoulder height, the thumb leading
// and the palm still facing in, then lowers along the same arc under control. Authored right (the player mirrors it).
// Copy of author-cable-full-front-raise.js; family build/families/b7-06.js.
const L = require('./lib');
const S2 = require('./families/b4-shoulders2');
const F = require('./families/b3-shoulders');
const K = require('./families/b7-06');

const ID = 'cable-single-arm-neutral-grip-front-raise';
const meta = K.writeMeta({
  id: ID, name: 'Cable Single Arm Neutral Grip Front Raise', url: '',
  aliases: ['One-arm cable front raise, thumb up', 'Single-arm cable hammer front raise', 'Cable neutral-grip front raise, one arm'],
  bodyPart: 'Shoulders (anterior deltoid)', secondary: ['Upper chest', 'Serratus anterior', 'Trapezius'], equipment: ['Cable machine', 'D-handle'],
  difficulty: 'Intermediate', mechanics: 'Isolation (shoulder)', plane: 'Sagittal', uni: true,
  muscles: { target: ['ant_deltoid*'], synergist: ['pec*', 'lat_deltoid*', 'serratus*', 'upper_traps*'], stabilizer: ['core', 'spinal_extensors*', 'forearm_flexors*'] },
  notes: { ant_deltoid: 'Prime mover: flexes the shoulder from the thigh to shoulder height; the front raise drives the anterior deltoid hardest of the raises (Campos 2020).', pec: 'The clavicular head helps in the first part of the raise.', lat_deltoid: 'Helps near shoulder height.', serratus: 'Starts rotating the shoulder blade upward as the arm rises.', upper_traps: 'Steadies the shoulder blade at the top.', core: 'Keeps the ribs down; no leaning back.', spinal_extensors: 'Keep the trunk tall.', forearm_flexors: 'Grip the handle.' },
  breathing: ['Breathe out as you raise, breathe in as you lower.', 'About 1.5 s up, short pause, 2.5 s down'],
  rx: ['2-3 per arm', '10-15', '1.5-0.4-2.5-0.5 (up-pause-down-pause, seconds)', '2-3 times a week', 'Add reps, then load; light loads'],
  phases: [
    ['setup', 'Handle in front of the thigh', 0.5, 'Stand facing away from a low pulley set behind you and a little out to the right, the handle in the right hand in front of the thigh, palm facing in; left hand on the hip.'],
    ['raise', 'Raise to shoulder height', 1.5, 'Breathe out and raise the straight arm forward to shoulder height, thumb leading, palm still facing in.'],
    ['top', 'Arm at shoulder height', 0.4, 'Brief pause with the arm level with the shoulder, ribs down.'],
    ['lower', 'Lower in front', 2.5, 'Lower slowly along the same arc to in front of the thigh.'],
    ['reset', 'Pause, cable taut', 0.5, 'Short pause, then repeat; switch arms after the set.'],
  ],
  mistakes: [['Leaning back to swing the handle up', 'Brace the trunk; lighten the stack.'], ['Raising above shoulder height with a shrug', 'Stop at shoulder height with the shoulder down.'], ['Bending the elbow more as the arm rises', 'Keep the same soft elbow.'], ['Palm turning down', 'Keep the thumb up and the palm facing in all the way.']],
  kin: [['Shoulder flexion', 'From beside the thigh to about 90 degrees, shoulder height (clinical opinion); the anterior deltoid leads the front raise (Campos 2020)', ['campos2020']], ['Grip', 'Neutral: palm facing in, thumb up, through the whole raise (clinical opinion)'], ['Elbow flexion', 'Soft, about 8-15 degrees, fixed (clinical opinion)'], ['Trunk', 'Upright, no lean back (clinical opinion)'], ['Cable', 'Low pulley behind the athlete keeps tension at the bottom of the raise (clinical opinion)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['campos2020', 'coratella2020'],
  safety: { cautions: ['Pinching at the front of the shoulder: stop a little below shoulder height.'], modify: ['Shorter range, to about chest height.'], regressions: ['Lighter stack.', 'Dumbbell neutral-grip front raise.'], progressions: ['Slower lowering (3 s).', 'Pause 2 s at shoulder height.'] },
  measure: ['kneeFlexion', 2, 14], cameraOver: { threeQuarter: { yaw: 50, pitch: 10, label: '3/4' } },
});

const st = F.standing({ stance: 12, knee: 6 });
const base = S2.leftOnHip(st.pose);
const ANCHOR = [-45, 10, 70];
const A = { plane: 85, elev: 12, axial: 0, flex: 10, pron: 0, sc: [4, 0] }, B = { plane: 85, elev: 90, axial: 0, flex: 10, pron: 0, sc: [2, 4] };
const keys = K.seq((f) => K.setArm(L.clone(base), 'r', K.lerp(A, B, f)), 8);
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [-8, 12]), K.handle(ANCHOR)]);
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')] });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[8], st.contacts);
K.fill(ex, {
  'Shoulder flexion': [`${K.deg(K.humElev(Wb))} (hand in front of the thigh)`, `${K.deg(K.humElev(Wt))} (arm at shoulder height)`], 'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], Grip: ['Palm facing in, thumb forward', 'Palm facing in, thumb up'],
  Trunk: [K.leanText(Wb), K.leanText(Wt)], Cable: [`Low pulley ${-ANCHOR[0]} cm behind, ${ANCHOR[2]} cm to the right, ${ANCHOR[1]} cm high`, `Clear of the body by at least ${rep.lines.handle_r.d} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Single Arm Neutral Grip Front Raise', ex, rep));
