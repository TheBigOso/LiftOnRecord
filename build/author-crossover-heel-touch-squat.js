// Crossover Heel Touch Squat: bodyweight squat with a
// cross-body reach. Feet a little wider than the hips (planted leg contacts), toes out a little. From standing tall the
// athlete sits down into a squat while turning the trunk to the left and reaching the right hand down across the body to
// touch the inside of the left heel, left hand on the left hip; then stands back up, turning back to the front. Authored
// with the right hand reaching (the player mirrors it for the other side; sides alternate rep to rep). Body from b6-07
// turnStand, the reaching arm from b6-07 bestArm; family build/families/b7-06.js.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const G = require('./families/b6-07');
const B = require('./families/b5-cablepull');
const EQ = require('./families/equip');
const K = require('./families/b7-06');

const ID = 'crossover-heel-touch-squat';
const meta = K.writeMeta({
  id: ID, name: 'Crossover Heel Touch Squat', url: '',
  aliases: ['Squat with cross-body heel touch', 'Cross-reach squat', 'Rotational heel-touch squat'],
  bodyPart: 'Thighs (quadriceps, glutes)', secondary: ['Waist (obliques)', 'Hamstrings', 'Lower back'], equipment: ['Body weight'],
  difficulty: 'Beginner', mechanics: 'Compound (lower body with rotation)', plane: 'Multiplanar', laterality: 'Alternating', uni: true,
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'hamstrings*', 'obliques*'], stabilizer: ['spinal_extensors*', 'glute_med*', 'calves*', 'core'] },
  notes: { quads: 'Prime mover: bend and straighten the knees in the squat.', glute_max: 'Extends the hips on the way up.', adductors: 'Help extend the hips and steady the knees.', hamstrings: 'Control the hip bend as the trunk reaches down.', obliques: 'Turn the trunk for the cross-body reach and back.', spinal_extensors: 'Control the trunk as it bends forward and turns.', glute_med: 'Keeps the knees over the feet.', calves: 'Steady the ankles.', core: 'Braces through the turn.' },
  breathing: ['Breathe in as you squat and reach, breathe out as you stand.', 'About 1.5 s down, short touch, 1.5 s up'],
  rx: ['2-3', '8-12 per side (alternating)', '1.5-0.3-1.5-0.5 (down-touch-up-pause, seconds)', '2-3 times a week', 'Add reps, then hold a light weight in the free hand'],
  phases: [
    ['setup', 'Stand tall', 0.6, 'Stand with the feet a little wider than the hips, toes slightly out, arms relaxed.'],
    ['down', 'Squat and reach across', 1.5, 'Sit down into a squat while turning to the left and reaching the right hand across to the inside of the left heel; left hand on the hip.'],
    ['touch', 'Touch the heel', 0.3, 'Touch the inside of the left heel with the knees out over the feet.'],
    ['up', 'Stand and turn back', 1.5, 'Breathe out, push through the whole foot and stand, turning back to the front.'],
    ['reset', 'Stand, switch sides', 0.6, 'Stand tall, then repeat reaching with the other hand.'],
  ],
  breaths: ['natural', 'inhale', 'hold', 'exhale', 'natural'], efforts: [0.1, 0.8, 0.9, 1, 0.1],
  mistakes: [['Knees caving in during the reach', 'Push the knees out over the middle toes.'], ['Rounding hard and keeping the legs straight', 'Sit the hips down into the squat; reach only as far as the squat allows.'], ['Heels lifting', 'Keep the whole foot down; squat less deep if needed.'], ['Twisting fast', 'Turn smoothly and stand up under control.']],
  kin: [['Knee flexion', 'About 85-100 degrees at the touch, hips pushed back (clinical opinion); stance width and foot angle as in Lorenzetti 2018', ['lorenzetti2018']], ['Trunk rotation', 'Turned about 20-30 degrees toward the reaching side at the bottom (clinical opinion)'], ['Trunk inclination', 'Forward lean at the touch (clinical opinion)'], ['Reach', 'Right hand to the inside of the left heel (clinical opinion)'], ['Tempo', 'Controlled down and up (clinical opinion)']],
  sources: ['lorenzetti2018', 'straub2024'],
  noCable: true,
  safety: { cautions: ['Low back discomfort when reaching: touch the shin or ankle instead of the heel.', 'Knee pain: squat less deep.'], modify: ['Touch the knee or shin instead of the heel.'], regressions: ['Bodyweight squat without the reach.', 'Box squat with the reach.'], progressions: ['Hold a light dumbbell in the free hand.', 'Pause in the touch.'] },
  measure: ['kneeFlexion', 85, 120], cameraOver: { threeQuarter: { yaw: 40, pitch: 16, label: '3/4' } },
});

const ease = (f) => f * f * (3 - 2 * f), lerp = (a, b, f) => a + (b - a) * f;
const F3 = require('./families/b3-shoulders');
const KNEE = 88, PITCH = -62, BACKX = 24;
function bodyAt(u) {
  const b = G.turnStand({ stance: 22, toe: 14, knee: lerp(5, KNEE, u), kneeSide: 'min', yaw: lerp(0, -12, u), pitch: lerp(0, PITCH, u), rot: lerp(0, -30, u), lat: lerp(0, 4, u), flex: lerp(0, 30, u), shiftZ: lerp(0, -2, u), sc: { protract: r1(lerp(2, 16, u)), elevate: r1(lerp(0, 6, u)) } });
  const p = L.clone(b.pose); p.root.pos[0] = r1(p.root.pos[0] - BACKX * u);
  const kn = (q) => Math.min(H.kneeOf(L.fk(q, b.contacts), 'r'), H.kneeOf(L.fk(q, b.contacts), 'l'));
  let lo = p.root.pos[1] - 40, hi = p.root.pos[1] + 15;
  for (let i = 0; i < 50; i++) { const y = (lo + hi) / 2, q = L.clone(p); q.root.pos[1] = y; if (kn(q) > lerp(5, KNEE, u)) lo = y; else hi = y; }
  p.root.pos[1] = r1((lo + hi) / 2);
  return { pose: F3.plantLegs(p, b.contacts), contacts: b.contacts };
}
const b0 = bodyAt(0), W0 = L.fk(b0.pose, b0.contacts);
const g0 = EQ.gripPoint(K.setArm(L.clone(b0.pose), 'r', { plane: 20, elev: 8, axial: 0, flex: 10, pron: 0 }) && L.fk(K.setArm(L.clone(b0.pose), 'r', { plane: 20, elev: 8, axial: 0, flex: 10, pron: 0 }), b0.contacts), 'r').p;
const N = 8, keys = [], err = [];
let g = { plane: 20, elev: 8, axial: 0, pron: 0, flex: 10 };
const SEEDS = [{ plane: 90, elev: 40, axial: 0, pron: 90, flex: 10 }, { plane: 120, elev: 60, axial: 0, pron: 90, flex: 10 }, { plane: 120, elev: 90, axial: -30, pron: 60, flex: 10 }];
for (let i = 0; i <= N; i++) {
  const u = i / N, k = ease(u), b = bodyAt(k), W = L.fk(b.pose, b.contacts);
  const heel = [W.ankle_l.p[0] - 6, 8, W.ankle_l.p[2] + 4];
  const grip = V.add(V.scale(g0, 1 - k), V.scale(heel, k));
  let p = B.leftHandOnHip(b.pose);
  p = G.bestArm(p, b.contacts, 'r', { grip, palm: V.norm(K.lerp([0, 0, -1], [0.3, 0, -1], k)), wPalm: 0.5, wGrip: 4 }, g, SEEDS);
  err.push(p.__err.grip); g = { plane: p.ch.shoulder_r.plane, elev: p.ch.shoulder_r.elev, axial: p.ch.shoulder_r.axial, pron: p.ch.wrist_r.pron, flex: p.ch.elbow_r.flex };
  keys.push(K.strip(p));
}
const ex = K.assemble(meta, b0.contacts, keys, [], { linear: true });
const rep = K.check(ID, ex, { jumpJoints: ['spine_t12', 'spine_t6'], maxJump: 8 });
const Wb = L.fk(keys[N], b0.contacts);
const shTurn = (W) => { const d = V.sub(W.shoulder_r.p, W.shoulder_l.p); return Math.atan2(-d[0], d[2]) / G.D2R; };
K.fill(ex, {
  'Knee flexion': [`${G.deg(H.kneeOf(W0, 'r'))} standing`, `${G.deg(H.kneeOf(Wb, 'r'))} R / ${G.deg(H.kneeOf(Wb, 'l'))} L`], 'Trunk rotation': ['Facing forward', `Shoulders turned ${G.deg(-shTurn(Wb))} to the left`],
  'Trunk inclination': [K.leanText(W0), K.leanText(Wb)], Reach: ['Arms relaxed', `Right hand ${r1(err[N])} cm from the inside of the left heel`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Crossover Heel Touch Squat', ex, rep), '\n  grip err', JSON.stringify(err));
