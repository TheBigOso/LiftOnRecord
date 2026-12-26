// Cable Single Arm High Row with Chest Support:
// seated tall on a box facing a cable tower with the pulley above
// head height, feet flat on the floor (planted), the chest resting against an upright chest pad. One D-handle in the right
// hand (neutral grip, palm facing in), the cable in line with the right shoulder. From the arm long, reaching up toward the
// pulley with the shoulder blade forward and lifted, the handle is rowed down and back to beside the chest with the elbow
// travelling down and back close to the body and the shoulder blade drawn down and back; the chest stays on the pad, so the
// trunk cannot lean back or twist. Left hand resting on the left thigh. Built like author-cable-seated-high-row-v-bar.js
// (b5-cablepull seated box, b6-08 pullKeys2 right-arm solve) with the grip moved out in line with the shoulder, the left
// arm parked on the thigh (gear-g3m restHandOnThigh) and a chest pad on a post placed against the front of the chest.
// Authored right (the player mirrors it). Family build/families/b8-29.js.
const L = require('./lib');
const { V, R, rig, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const X = require('./families/b6-08');
const G3 = require('./families/gear-g3m');
const F = require('./families/b8-29');
const meta = F.meta('cable-seated-high-row-v-bar', {
  id: 'cable-single-arm-high-row-with-chest-support', name: 'Cable Single Arm High Row with Chest Support', url: '',
  aliases: ['Chest-supported one-arm cable high row', 'Single-arm cable high row, chest pad', 'Seated one-arm high cable row with chest support'],
  oneSide: true, exercise: { laterality: 'Unilateral', authoredSide: 'right', equipment: ['Cable machine (high pulley)', 'D-handle', 'Box or bench (seat)', 'Chest pad'] },
  cues: [
    'Sit tall on a box facing the tower, the pulley above head height in line with your right shoulder; chest against the pad, feet flat. Hold the D-handle in the right hand, palm facing in, arm long and reaching up; left hand on the thigh.',
    'Breathe out; draw the shoulder blade down, then pull the elbow down and back until the hand is beside the chest.',
    'Squeeze the shoulder blade down and back with the chest still on the pad.',
    'Breathe in and let the arm rise back toward the pulley under control.',
    'Let the shoulder blade reach up and forward for a full stretch, then pull again; switch arms after the set.',
  ],
  mistakes: [['Leaning back off the pad', 'Keep the chest on the pad; the pad is there to stop the lean.'], ['Twisting toward the working arm', 'Keep both shoulders square to the tower.'], ['Shrugging the handle down', 'Start each rep by drawing the shoulder blade down.'], ['Short range', 'Let the arm go long at the top every rep.']],
});
meta.exercise.muscles.stabilizer = [...new Set([...meta.exercise.muscles.stabilizer, 'obliques_r', 'obliques_l'])];
for (const s of ['r', 'l']) if (!meta.activation[`obliques_${s}`]) meta.activation[`obliques_${s}`] = meta.activation.core;
meta.exercise.muscleNotes = Object.assign({}, meta.exercise.muscleNotes, { obliques_r: 'Keep the trunk square against the one-arm pull.', obliques_l: 'Keep the trunk square against the one-arm pull.' });
const tl = meta.exercise.kinematics.find((k) => k.measure === 'Trunk lean'); if (tl) { tl.norm = 'Chest on the pad: the trunk stays upright and cannot help the pull (clinical opinion)'; tl.sources = []; }
require('fs').writeFileSync(require('path').join(__dirname, 'meta/cable-single-arm-high-row-with-chest-support.json'), JSON.stringify(require('./clean-meta')(meta), null, 1));

const ENV = (k, v) => +(process.env[k] ?? v);
const LEAN = 2, REACH = L.reach(15) + 7;
const base = B.seatedBox({ feet: 'floor', stance: 16, seatH: 46 });
const rest = G3.restHandOnThigh(base.pose || base, base.contacts);
const trunkAt = (f, k) => {
  const p = B.leanTo(base, LEAN - 2 * k);
  p.ch.sc_r = { protract: r1(12 - 26 * k), elevate: r1(10 - 12 * k) }; p.ch.sc_l = { protract: 0, elevate: 0 };
  p.ch.neck_c7 = { rot: 0, flex: -3 }; p.ch.head_c1 = { rot: 0, flex: -4 };
  return p;
};
const W0 = L.fk(trunkAt(0, 0), base.contacts), W1 = L.fk(trunkAt(1, 1), base.contacts), S0 = W0.shoulder_r.p, S1 = W1.shoulder_r.p;
const GZ = r1(S0[2] + ENV('GZ', 2));
const ANCHOR = [r1(S0[0] + 110), 185, GZ];
const toA = V.norm([ANCHOR[0] - S0[0], ANCHOR[1] - S0[1], 0]);
const G0 = V.add([S0[0], S0[1], GZ], V.scale(toA, Math.sqrt(REACH * REACH - (GZ - S0[2]) ** 2)));
const G1 = [r1(B.extreme(W1, 'chest', [1, 0, 0])[0] + ENV('GX', 2)), r1(S1[1] - ENV('GY', 12)), GZ];
const D0 = V.norm(V.sub(G0, S0)), D1 = B.armDir(ENV('PL', -15), ENV('EL', 35));
const gripAt = (f, k) => { const g = B.lerpV(G0, G1, k); g[2] = GZ; return g; };
const elbowAt = (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA));
const palmAt = () => [0, 0, -1];
const axisAt = (f, k, W) => { const u = V.sub(gripAt(f, k), elbowAt(f, k, W)), n = Math.hypot(u[0], u[1]) || 1; return [-u[1] / n, u[0] / n, 0]; };
const { poses, err, names } = X.pullKeys2({
  contacts: base.contacts, trunkAt, guess: { plane: -30, elev: 40, axial: 40, pron: 80, flex: 120 }, wAxial: 0.02,
  gripAt, elbowAt, wElbowAt: (k) => 0.1 + 0.3 * k, palmAt, axisAt, wPalm: 3,
});
for (const p of Object.values(poses)) for (const j of ['shoulder_l', 'elbow_l', 'wrist_l']) p.ch[j] = clone(rest.ch[j]);
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });
const ex = H.module_(meta, base.contacts, poses, keyframes);
// chest pad: an upright pad on a post, its back face on the most forward point of the chest over the loop (chest height)
const tline = R.buildTimeline(ex); let front = -1e9, chestY = 0;
for (let i = 0; i <= 100; i++) { const W = R.evalPose(rig, tline.pose((i / 100) * ex.timeline.duration), ex.contacts), c = B.extreme(W, 'chest', [1, 0, 0]); if (c[0] > front) { front = c[0]; chestY = c[1]; } }
const PAD = { t: 6, h: 30, w: 22 }, padX = r1(front + 0.3 + PAD.t / 2), padY = r1(chestY - PAD.h * 0.75);
const pad = { id: 'chest_pad', kind: 'box', center: [padX, padY, 0], size: [PAD.t, PAD.h, PAD.w] };
const post = { id: 'pad_post', kind: 'box', center: [r1(padX + PAD.t / 2 + 2.5), 0, 0], size: [5, padY, 5] };
ex.props = [base.seat, pad, post, EQ.cableTower(ANCHOR, { height: 200 }), { id: 'handle', kind: 'cable', attachment: 'handle', anchor: ANCHOR.slice(), attach: { joint: 'wrist_r' } }];
// pad clearance from the body (chest may touch) and from the working arm
const XB = require('./families/gear-g3-bars');
let padClr = { d: 1e9 };
for (let i = 0; i <= 120; i++) { const W = R.evalPose(rig, tline.pose((i / 120) * ex.timeline.duration), ex.contacts); for (const b of [pad, post]) { const c = XB.boxClear(W, b, /^(chest|pecs_r|pecs_l|ribcage)$/); if (c.d < padClr.d) padClr = { ...c, d: r1(c.d), box: b.id, t: r1((i / 120) * ex.timeline.duration) }; } }
const Ws = L.fk(poses.start, base.contacts), We = L.fk(poses.end, base.contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Shoulder extension', 'setup', `Upper arm ${d(B.armTrunk(Ws))} from the trunk, reaching up toward the pulley`); set('Shoulder extension', 'peak', `${d(B.armTrunk(We))} from the trunk, elbow ${Math.round(We.shoulder_r.p[0] - We.elbow_r.p[0])} cm behind the shoulder`);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Ws))} (arm long)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(We))}`);
set('Shoulder blades', 'setup', 'Right blade protracted, slightly raised (reaching)'); set('Shoulder blades', 'peak', 'Retracted and drawn down');
set('Grip', 'setup', 'Neutral on a D-handle in line with the right shoulder; left hand on the thigh'); set('Grip', 'peak', 'Unchanged');
set('Trunk lean', 'setup', `${d(Math.abs(B.trunkDeg(Ws)))} from upright, chest on the pad`); set('Trunk lean', 'peak', 'Unchanged (chest on the pad)');
set('Tempo', 'setup', 'Stretch 0.5 s with the arm long'); set('Tempo', 'peak', '1.2 s pull, 0.4 s squeeze, 2 s return');
console.log(`  keys ${JSON.stringify(err)} pad ${JSON.stringify(padClr)} padX ${padX}`);
F.finishVariant(ex, 'Cable Single Arm High Row with Chest Support', { extra: [padClr.d < -0.3 ? `body into the chest pad ${JSON.stringify(padClr)}` : null] });
