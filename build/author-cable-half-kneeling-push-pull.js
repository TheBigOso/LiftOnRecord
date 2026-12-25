// Cable Half Kneeling Push Pull: half kneeling between two
// cable towers, right knee down with the toes tucked and the left foot flat in front (planted leg contacts), trunk tall.
// The right hand holds a D-handle from a pulley at shoulder height behind the athlete, the left hand one from a pulley at
// shoulder height in front. In one movement the right arm presses forward from beside the chest while the left arm rows
// back to the side of the ribs, the ribs turning a little with the press, then both return under control. Authored with
// the right arm pressing and the right knee down (the player mirrors). Family build/families/b8-34.js.
const X = require('./families/b8-34');
const { L, V, r1, clone, K } = X;

const ID = 'cable-half-kneeling-push-pull';
const meta = K.writeMeta({
  id: ID, name: 'Cable Half Kneeling Push Pull', url: '',
  aliases: ['Half-kneeling cable press and row', 'Cable push-pull, half kneeling', 'Half-kneeling alternating press-row (two towers)'],
  bodyPart: 'Back (lats, mid-back)', secondary: ['Chest', 'Shoulders (anterior deltoid)', 'Core (anti-rotation)'], equipment: ['Cable machine (two towers, pulleys at shoulder height)', 'D-handles', 'Exercise mat'],
  difficulty: 'Intermediate', mechanics: 'Compound (one-arm press with one-arm row)', plane: 'Transverse', uni: true,
  muscles: { target: ['lats*', 'rhomboids_midtrap*', 'pec*'], synergist: ['ant_deltoid*', 'triceps*', 'biceps*', 'post_deltoid*', 'serratus*'], stabilizer: ['obliques*', 'core', 'glute_max*', 'glute_med*'] },
  notes: { lats: 'Row side: shoulder extension pulls the elbow back to the ribs.', rhomboids_midtrap: 'Row side: retract the shoulder blade.', pec: 'Press side: drives the hand forward (Saeterbakken 2011 on standing and unstable presses).', ant_deltoid: 'Press side: shoulder flexion.', triceps: 'Press side: straighten the elbow.', biceps: 'Row side: bend the elbow.', post_deltoid: 'Row side: helps extend the shoulder.', serratus: 'Press side: reach the shoulder blade forward at the end.', obliques: 'Control the rotation the two cables create.', core: 'Keeps the trunk tall.', glute_max: 'Down-side glute keeps the hip extended.', glute_med: 'Keeps the pelvis level in half kneeling.' },
  breathing: ['Breathe out as you press and row, breathe in as you return.', 'About 1.2 s out, short hold, 2 s back'],
  rx: ['2-3 per side', '8-12', '1.2-0.4-2-0.5 (push/pull-hold-return-pause, seconds)', '2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Half kneeling, handles set', 0.5, 'Half kneel between two towers, right knee down, left foot forward. Right hand holds the handle from behind beside the chest; left hand holds the handle from in front, arm long.'],
    ['pushpull', 'Press and row', 1.2, 'Breathe out: press the right hand forward while rowing the left elbow back to the ribs.'],
    ['hold', 'Hold', 0.4, 'Hold briefly with the trunk tall.'],
    ['return', 'Return', 2.0, 'Return both arms slowly to the start.'],
    ['reset', 'Pause', 0.5, 'Short pause, then repeat; switch sides after the set.'],
  ],
  mistakes: [['Twisting a lot to move the handles', 'Allow only a small turn of the ribs; the arms do the work.'], ['Leaning forward or back', 'Stay tall over the down knee.'], ['Shrugging on the row side', 'Keep the shoulder down.'], ['Rushing the return', 'Take about 2 s back.']],
  kin: [['Press arm', 'From the hand beside the chest to the arm long in front (clinical opinion; Saeterbakken 2011)', ['saeterbakken2011']], ['Row arm', 'From the arm long in front to the elbow at the ribs (clinical opinion)'], ['Trunk rotation', 'Small turn with the press, under 15 degrees (clinical opinion)'], ['Stance', 'Half kneeling, right knee down (clinical opinion)'], ['Tempo', 'Controlled, slower return (clinical opinion)']],
  sources: ['saeterbakken2011'],
  safety: { cautions: ['Kneel on a mat or pad.'], modify: ['Tall kneeling or standing split stance.'], regressions: ['One arm at a time.', 'Lighter stacks.'], progressions: ['Slower return (3 s).', 'Pause at the end.'] },
  measure: ['trunkFlexion', 0, 0], cameraOver: { threeQuarter: { yaw: 50, pitch: 16, label: '3/4' } },
});

const hk = X.halfKneel({ down: 'r', width: 11, toePitch: 80 }), contacts = hk.contacts;
const ROT0 = 8, ROT1 = -10;
const baseAt = (k) => {
  const p = clone(hk.pose), th = ROT0 + (ROT1 - ROT0) * k;
  p.ch.spine_t12 = { ...p.ch.spine_t12, rot: r1(th * 0.5) }; p.ch.spine_t6 = { ...p.ch.spine_t6, rot: r1(th * 0.5) };
  p.ch.neck_c7 = { rot: r1(-th * 0.5), flex: 0 }; p.ch.head_c1 = { rot: r1(-th * 0.5), flex: 0 };
  p.ch.sc_r = { protract: r1(-6 + 20 * k), elevate: 0 }; p.ch.sc_l = { protract: r1(14 - 26 * k), elevate: 0 };
  return p;
};
const W0 = L.fk(baseAt(0), contacts), W1 = L.fk(baseAt(1), contacts);
const REACH = L.reach(10) + 6, E = (k, d) => +(process.env[k] ?? d);
// press (right): beside the chest -> long in front; row (left): long in front -> beside the ribs
const PR0 = [r1(W0.shoulder_r.p[0] + 10), r1(W0.shoulder_r.p[1] - 16), r1(W0.shoulder_r.p[2] + 4)];
const PR1 = V.add(W1.shoulder_r.p, [REACH * 0.97, -6, E("PZ", -2)]);
const RL0 = V.add(W0.shoulder_l.p, [REACH * 0.97, -6, 6]);
const RL1 = [r1(W1.shoulder_l.p[0] + 4), r1(W1.shoulder_l.p[1] - 22), r1(W1.shoulder_l.p[2] - 6)];
const { keys, worst, errs } = X.keys({
  N: 8, base: (f, k) => baseAt(k), contacts, gR: { plane: -30, elev: 40, axial: -40, pron: 80, flex: 110 }, gL: { plane: 85, elev: 75, axial: -20, pron: 80, flex: 10 },
  r: (f, k, W) => ({ grip: X.lerpV(PR0, PR1, k), elbow: V.add(W.shoulder_r.p, V.scale(V.norm(X.lerpV([-0.3, -0.8, 0.5], [0.95, -0.1, 0], k)), L.UA)), wElbow: 0.3, palm: [0, 0, -1], wPalm: 1.5 }),
  l: (f, k, W) => ({ grip: X.lerpV(RL0, RL1, k), elbow: V.add(W.shoulder_l.p, V.scale(V.norm(X.lerpV([0.95, -0.1, 0.05], [-0.6, -0.75, -0.25], k)), L.UA)), wElbow: 0.3, palm: [0, 0, 1], wPalm: 1.5 }),
});
const Wk0 = L.fk(keys[0], contacts), Wk1 = L.fk(keys[keys.length - 1], contacts);
const AR = [r1(W0.shoulder_r.p[0] + E("ARX", -35)), r1(W0.shoulder_r.p[1] + E("ARY", 0)), r1(W0.shoulder_r.p[2] + E("ARZ", 64))], AL = [120, r1(W0.shoulder_l.p[1] - 8), r1(W0.shoulder_l.p[2] - 4)];
const props = [X.mat(0, 0, [110, 0.6, 60]), K.tower(AR, [-10, 0], 'tower_back'), K.tower(AL, [10, 0], 'tower_front'), K.handle(AR, 'r'), K.handle(AL, 'l')];
const { ex, rep } = X.run(meta, contacts, keys, props, { minLine: 1, items: [K.handleClear('r'), K.handleClear('l')] });
const rot = (p) => (p.ch.spine_t12.rot || 0) + (p.ch.spine_t6.rot || 0);
K.fill(ex, {
  'Press arm': [`Elbow ${X.deg(X.elbowAng(Wk0, 'r'))}, hand beside the chest`, `Elbow ${X.deg(X.elbowAng(Wk1, 'r'))}, arm long in front`], 'Row arm': [`Elbow ${X.deg(X.elbowAng(Wk0, 'l'))}, arm long in front`, `Elbow ${X.deg(X.elbowAng(Wk1, 'l'))}, elbow at the ribs`],
  'Trunk rotation': [`${X.deg(rot(keys[0]))} (right shoulder back)`, `${X.deg(-rot(keys[keys.length - 1]))} the other way`], Stance: ['Right knee down, left foot forward', 'Unchanged'], Tempo: K.tempoText(meta),
});
console.log(K.summary(ID, ex, rep), '\n  worst', worst, JSON.stringify(errs));
