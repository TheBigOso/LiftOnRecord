// Half Kneeling Torso Twist.
// Half-kneeling on a pad (authored with the right knee down, toes tucked; the player mirrors), left foot flat in front,
// trunk tall, arms straight out in front at chest height with the hands together. Turn the rib cage and arms to the
// left (toward the front knee) as far as the trunk turns with the pelvis square, return through the centre and turn to
// the right; the pelvis and legs do not move. Arms keep their place relative to the chest, so the hands stay together.
// Base: b4-shoulders3 halfKneel; arms solved once onto a small virtual ball between the palms (gear-g3attach armsOnBall).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b4-shoulders3');
const G = require('./families/gear-g3attach');
const B = require('./families/b7-36');

const NOTE = (t) => `${t} (clinical opinion).`;
const meta = G.meta({
  id: 'half-kneeling-torso-twist', name: 'Half Kneeling Torso Twist', url: '',
  aliases: ['Half-kneeling trunk rotation', 'Half-kneeling rotation with arms extended', 'Kneeling torso twist'], bodyPart: 'Waist (obliques)', secondary: ['Upper back (thoracic rotation)', 'Hips (stability)'], equipment: ['Body weight', 'Knee pad or mat'],
  mechanics: 'Isolation (thoracic rotation)', plane: 'Transverse', side: 'right', cam: 'threeQuarter', difficulty: 'Beginner',
  muscles: { target: ['obliques_r', 'obliques_l'], synergist: ['core', 'spinal_extensors_r', 'spinal_extensors_l'], stabilizer: ['glute_max_r', 'glute_med_l', 'ant_deltoid_r', 'ant_deltoid_l'], lengthened: ['hip_flexors_r'] },
  notes: { obliques_r: 'External oblique on one side and internal oblique on the other turn the rib cage; trunk rotation recruits the obliques (Konrad 2001).', obliques_l: 'External oblique on one side and internal oblique on the other turn the rib cage; trunk rotation recruits the obliques (Konrad 2001).', core: NOTE('Keeps the ribs stacked over the pelvis'), spinal_extensors_r: NOTE('Hold the trunk tall while it turns'), spinal_extensors_l: NOTE('Hold the trunk tall while it turns'), glute_max_r: NOTE('Squeezed on the kneeling side to keep the pelvis square'), glute_med_l: NOTE('Steadies the front hip'), ant_deltoid_r: NOTE('Hold the straight arms up at chest height'), ant_deltoid_l: NOTE('Hold the straight arms up at chest height'), hip_flexors_r: NOTE('Gently lengthened on the kneeling side') },
  breathing: { pattern: 'Exhale as you turn, inhale back through the centre.', cadence: 'About 1.2 s each way, short pause at the end of each turn' },
  rx: { reps: '8-12 each way', tempo: 'Slow and controlled, pause at the end of each turn', progression: 'Larger turn with the pelvis still square, then a light plate or medicine ball held in the hands' },
  phases: [
    { id: 'setup', label: 'Half kneel, arms forward', end: 0.6, cue: 'Half-kneel: right knee down, left foot flat in front, trunk tall; arms straight out at chest height, hands together.', w: 0.15 },
    { id: 'turnL', label: 'Turn to the left', end: 1.8, breath: 'exhale', cue: 'Breathe out and turn the chest and arms to the left as far as you can with the hips square.', w: 1 },
    { id: 'centre', label: 'Back through the centre', end: 3.2, breath: 'inhale', cue: 'Pause, then breathe in and come back through the centre.', w: 0.3 },
    { id: 'turnR', label: 'Turn to the right', end: 4.4, breath: 'exhale', cue: 'Breathe out and turn to the right; the hips stay facing forward.', w: 1 },
    { id: 'reset', label: 'Centre', end: 5.8, breath: 'inhale', cue: 'Pause, then return to the centre; switch the kneeling leg after the set.', w: 0.15 },
  ],
  mistakes: [['Hips turning with the chest', 'Squeeze the glute of the kneeling leg and keep the belt buckle facing forward.'], ['Leaning or side-bending', 'Stay tall: turn around a vertical spine.'], ['Only moving the arms', 'Keep the hands in front of the breastbone; the chest turns the arms.'], ['Rushing through the end range', 'Pause briefly at the end of each turn.']],
  kin: [['Trunk rotation', 'Thoracic rotation with the pelvis held square; half kneeling limits lumbar and pelvic rotation (clinical opinion); trunk rotation recruits the obliques (Konrad 2001)', ['konrad2001']], ['Pelvis', 'Square to the front, still (clinical opinion)', []], ['Arms', 'Straight, hands together in front of the breastbone (clinical opinion)', []], ['Tempo', 'Slow and controlled with a pause at each end (clinical opinion)', []]],
  safety: { cautions: ['Knee discomfort on the floor: use a thick pad or a folded mat under the knee.', 'Low-back pain with rotation: keep the turn small and pain-free.'], modify: ['Hands on the chest (arms crossed) to shorten the lever.', 'Smaller turn.'], regressions: ['Seated torso twist.', 'Quadruped thoracic rotation.'], progressions: ['Light plate or medicine ball in the hands.', 'Cable or band half-kneeling rotation.'] },
  act: { obliques_r: [0.08, 0.4], obliques_l: [0.08, 0.4], core: [0.12, 0.25], spinal_extensors_r: [0.12, 0.22], spinal_extensors_l: [0.12, 0.22], glute_max_r: [0.15, 0.25], glute_med_l: [0.15, 0.22], ant_deltoid_r: [0.15, 0.25], ant_deltoid_l: [0.15, 0.25] },
  props: [],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.8, label: 'Hands turn with the chest' }, { id: 't12Angle', kind: 'jointAngle', joint: 'spine_t12', label: 'Thoracic rotation' }],
  checks: { stillJoints: ['pelvis', 'knee_r', 'knee_l', 'ankle_l', 'toe_r', 'toe_l'], plantedContacts: [] },
});

const PAD = 3.5;
const base = K.halfKneel({ down: 'r', kneeY: 5.0, toePitch: 88, frontKnee: 90, width: 10, thigh: 4 });
const P0 = base.pose; P0.ch.sc_r = { protract: 6, elevate: 2 }; P0.ch.sc_l = { protract: 6, elevate: 2 };
const W0 = L.fk(P0, base.contacts), S0 = W0.shoulder_r.p;
const C = [r1(S0[0] + 46), r1(S0[1] - 6), 0];           // hands together in front of the breastbone, arms nearly straight
const neutral = G.armsOnBall(P0, C, 6, { guess: { plane: 85, elev: 85, axial: 0, elbow: 15, pron: 0, flex: 0, dev: 0 } });
const armErr = neutral.__err; delete neutral.__err;
// rot > 0 turns the chest to the LEFT (toward the front knee): spine channel rot is + for a left turn (right shoulder forward)
function turn(rot) {
  const p = clone(neutral);
  p.ch.spine_l5 = { flex: 0, latFlex: 0, rot: r1(rot * 0.1) }; p.ch.spine_t12 = { flex: 0, latFlex: 0, rot: r1(rot * 0.45) }; p.ch.spine_t6 = { flex: 0, latFlex: 0, rot: r1(rot * 0.45) };
  p.ch.neck_c7 = { flex: 0, rot: r1(rot * 0.2) }; p.ch.head_c1 = { flex: 0, rot: r1(rot * 0.15) };
  return p;
}
const ROT = 46;
const poses = { centre: turn(0), l50: turn(ROT * 0.5), left: turn(ROT), leftHold: turn(ROT * 1.03), r50: turn(-ROT * 0.5), right: turn(-ROT), rightHold: turn(-ROT * 1.03) };
const keyframes = [{ t: 0, pose: 'centre' }, { t: 0.6, pose: 'centre' }, { t: 1.2, pose: 'l50' }, { t: 1.8, pose: 'left' }, { t: 2.2, pose: 'leftHold' }, { t: 2.7, pose: 'l50' }, { t: 3.2, pose: 'centre' },
  { t: 3.8, pose: 'r50' }, { t: 4.4, pose: 'right' }, { t: 4.8, pose: 'rightHold' }, { t: 5.3, pose: 'r50' }, { t: 5.8, pose: 'centre' }];
const ex = H.module_(meta, base.contacts, poses, keyframes);
const Wk = L.fk(P0, base.contacts);
ex.props = [{ id: 'pad', kind: 'mat', center: [r1(Wk.knee_r.p[0] - 4), 0, r1(Wk.knee_r.p[2])], size: [34, PAD, 26] }];
let width = [1e9, -1e9];
const VB = { size: [3, 3] };
const rep = H.loopReport(ex, { probe: (W) => { const b = G.medBallAt(W, VB); width = [Math.min(width[0], b.width), Math.max(width[1], b.width)]; } });
const sc = require('./families/core-a').scan(ex);
const Wl = L.fk(poses.left, base.contacts);
const yawOf = (W) => Math.atan2(-(W.shoulder_r.p[0] - W.shoulder_l.p[0]), W.shoulder_r.p[2] - W.shoulder_l.p[2]) * 180 / Math.PI;
const rotSum = (p) => p.ch.spine_l5.rot + p.ch.spine_t12.rot + p.ch.spine_t6.rot;
B.kinRow(ex, 'Trunk rotation', 'Square to the front', `≈${Math.round(rotSum(poses.left))}° each way through the spine (shoulder line turned ≈${Math.round(Math.abs(yawOf(Wl)))}°)`);
B.kinRow(ex, 'Pelvis', 'Square to the front', 'Unchanged (still joints)');
B.kinRow(ex, 'Arms', `Straight forward, hands together at ${Math.round(C[1])} cm`, 'Unchanged relative to the chest; the hands turn with it');
B.kinRow(ex, 'Tempo', 'Centre 0.6 s', '1.2 s each turn, 0.4 s pause, 1.0 s back to the centre');
ex.checks.measure = { name: 'kneeFlexion', min: 84, max: 112 };
console.log(`Half kneeling torso twist: wrote ${L.write(ex)} armErr ${armErr.toFixed(2)}\n  ${JSON.stringify(rep)} width ${width.map((v) => v.toFixed(1))} scan ${JSON.stringify(sc)} yaw ${yawOf(Wl).toFixed(1)}`);
if (sc.still > 0.05 || sc.floor < -0.5 || sc.limits.length || armErr > 1) { console.error('FAIL half-kneeling-torso-twist'); process.exitCode = 1; }
