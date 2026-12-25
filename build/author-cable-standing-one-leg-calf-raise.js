// Cable Standing One Leg Calf Raise: standing
// on the right foot facing a wall-mounted low pulley, a D-handle in the right hand (neutral grip, arm hanging) on the
// cable from the pulley in front of the right foot, so the cable pulls down and forward; left fingertips resting on the
// wall for balance (planted hand contact), left knee bent with the foot lifted behind. The right foot rolls up onto the
// ball of the foot, pauses at the top and lowers slowly. The right foot pivots about a fixed point under the ball of the
// foot: per key the ankle IK target follows the arc about that point and the foot orientation carries the heel-up pitch.
// Authored right (the player mirrors). Built from author-single-leg-dumbbell-calf-raise.js (b4-calvesglutes ballPivot)
// with the dumbbell swapped for the cable handle.
const L = require('./lib');
const { R, V, r1, clone } = L;
const H = require('./families/hips');
const B = require('./families/b3-legs');
const F = require('./families/b4-calvesglutes');
const K = require('./families/b7-06');
const EQ = require('./families/equip');

const ID = 'cable-standing-one-leg-calf-raise';
const meta = K.writeMeta({
  id: ID, name: 'Cable Standing One Leg Calf Raise', url: '', uni: true,
  aliases: ['Single-leg cable calf raise', 'One-leg standing calf raise with cable handle', 'Low-pulley single-leg calf raise'],
  bodyPart: 'Calves', secondary: ['Feet and ankles'], equipment: ['Cable machine (low pulley)', 'D-handle', 'Wall for balance'],
  difficulty: 'Beginner', mechanics: 'Isolation (ankle)', plane: 'Sagittal', camera: 'side',
  muscles: { target: ['calves_r'], synergist: [], stabilizer: ['glute_med_r', 'quads_r', 'core', 'forearm_flexors_r', 'upper_traps_r'], lengthened: ['calves_r'] },
  notes: { calves_r: 'Prime mover: gastrocnemius and soleus lift the heel with the knee straight; standing calf raises grew the gastrocnemius more than seated ones (Kinoshita et al. 2023).', glute_med_r: 'Keeps the pelvis level on one leg.', quads_r: 'Hold the standing knee straight.', core: 'Keeps the trunk tall.', forearm_flexors_r: 'Grip the handle.', upper_traps_r: 'Hold the shoulder up against the cable.' },
  breathing: ['Breathe out as you rise, breathe in as you lower.', 'About 1 s up, short pause, 1.8 s down'],
  rx: ['3', '12-20 per leg', '1-0.8-1.8-0.6 (up-hold-down-pause, seconds)', '2-3 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Stand on one foot', 0.8, 'Stand on the right foot facing the low pulley, handle in the right hand, left fingertips on the wall, left foot lifted behind.'],
    ['rise', 'Rise onto the ball', 1.0, 'Breathe out and rise onto the ball of the right foot as high as you can.'],
    ['hold', 'Pause at the top', 0.8, 'Pause at the top with the knee straight.'],
    ['lower', 'Lower slowly', 1.8, 'Lower the heel slowly to the floor.'],
    ['reset', 'Heel down', 0.6, 'Heel down, then repeat; switch legs after the set.'],
  ],
  mistakes: [['Bouncing out of the bottom', 'Pause with the heel down before each rep.'], ['Bending the standing knee', 'Keep the knee straight to load the gastrocnemius.'], ['Pulling on the wall', 'Fingertips only, for balance.'], ['Rolling onto the outer toes', 'Keep the weight over the big toe and second toe.']],
  kin: [['Ankle plantarflexion', 'From foot flat to about 30-40 degrees heel-up (clinical opinion)', ['kinoshita2023']], ['Heel height', 'Several centimetres of heel rise (clinical opinion)'], ['Knee', 'Standing knee straight (clinical opinion)', ['heberlosier2012']], ['Support', 'Fingertips on a wall, cable handle in the working-side hand'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['kinoshita2023', 'heberlosier2012'],
  safety: { cautions: ['Achilles or calf pain: reduce the range and load.'], modify: ['Both feet down for balance.'], regressions: ['Two-leg cable calf raise.', 'Bodyweight single-leg calf raise.'], progressions: ['Stand on a step for more range.', 'Pause 2 s at the top.'] },
  measure: ['rootTravel', 0, 99], planted: ['arm_l'],
});
meta.props = [{ id: 'wall', kind: 'wall', center: [80, 0, 0], size: [10, 240, 300] }];
const TOE = 5, HALF = 9.5, PITCH_TOP = 33, ROOT_Z = 5.5;
const st = L.POSES.standing({ stance: HALF, toeOut: TOE }).pose;
const contacts = [H.legC('r', { rot: H.footQ(0, -TOE) }), H.wallHand('l')];
const legOnly = contacts.slice(0, 1);
const ball = F.ballPivot([0, L.ANKLE_H, HALF], -TOE);
let HAND = null;
function poseAt(pitch) {
  const p = clone(st), f = pitch / PITCH_TOP;
  p.ik = { leg_r: { target: ball.ankleFor(pitch), weight: 1, handRot: ball.rotFor(pitch) } };
  const dx = p.ik.leg_r.target[0] + 2.5 * f;
  p.root.pos = [r1(dx * 10) / 10, 90, ROOT_Z]; p.root.rot = { pitch: r1(-1.5 * f), roll: 0 };
  // trunk leans a touch toward the wall hand to balance the dumbbell side (clinical look)
  Object.assign(p.ch, { spine_l5: { rot: 0, flex: 0, latFlex: -1.5 }, spine_t12: { rot: 0, flex: 0, latFlex: -1 }, spine_t6: { rot: 0, flex: 0, latFlex: 0 } });
  p.ch.neck_c7 = { rot: 0, flex: r1(0.6 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(0.7 * f) };
  // free (left) leg: knee bent, foot lifted behind the standing calf
  p.ch.hip_l = { flex: 6, abd: -2, rot: 0 }; p.ch.knee_l = { flex: 75 }; p.ch.ankle_l = { dorsi: -25 };
  let a = 70, b = 110;
  for (let i = 0; i < 50; i++) { const y = (a + b) / 2; p.root.pos[1] = y; if (H.kneeOf(L.fk(p, legOnly), 'r') > 4) a = y; else b = y; }
  p.root.pos[1] = +((a + b) / 2).toFixed(2);
  let q = H.fitLeg(p, 'r', contacts[0], p.ik.leg_r.target, { handRot: p.ik.leg_r.handRot, rot: -TOE });
  // right arm hangs with the dumbbell (neutral grip); the left goes to the wall
  const hl = clone(q.ch.hip_l), kl = clone(q.ch.knee_l), al = clone(q.ch.ankle_l);
  q = B.armsHang(q, { out: 9 }); delete q.__armCost;
  q.ch.hip_l = hl; q.ch.knee_l = kl; q.ch.ankle_l = al;
  q.ch.sc_l = { protract: 6, elevate: 2 };
  if (HAND) { q = H.fitArm(q, 'l', contacts[1], HAND.l, H.WALL_ARM_GUESS('l')); delete q.__cost; q.ik.arm_l = { target: HAND.l.slice(), weight: 1 }; }
  return q;
}
// left fingertips on the wall for balance: elbow soft (about 40 degrees) on the rig arm, the wall at the rig hand's palm face
{ const W = L.fk(poseAt(0), legOnly), S = W.shoulder_l.p; HAND = { l: H.wallHandTargets([S[0], S[1], -S[2]], { flex: 40, drop: 14, inset: 3 }).l }; }
const N = 10, poses = {};
for (let i = 0; i <= N; i++) poses[`p${i}`] = poseAt(r1(PITCH_TOP * i / N));
const WALL_X = H.wallFaceX(poses.p0, contacts); // palm face of the rig hand shape
poses.top2 = poseAt(PITCH_TOP + 0.6);
const keyframes = F.raiseKeys(N, { hold: 2.2 });
F.wrapAll(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const wall = { id: 'wall', kind: 'wall', center: [r1(WALL_X + 5), 0, 0], size: [10, 240, 300] };
const gp0 = EQ.gripPoint(L.fk(poses.p0, contacts), 'r').p;
const PULLEY = [r1(WALL_X - 4), 12, r1(gp0[2] + 2)];
ex.props = [wall, K.tower(PULLEY, [10, 0], 'tower', 200), K.handle(PULLEY, 'r')];
const crep = K.check(ID, ex, { minLine: 1, planted: ['arm_l'], items: [K.handleClear('r')] });
let ballDrift = 0, heelMax = 0;
const heel0 = ball.heelY(L.fk(poses.p0, contacts), 'r');
const rep = H.loopReport(ex, { planted: ['arm_l'], probe: (W) => { ballDrift = Math.max(ballDrift, ball.drift(W, 'r')); heelMax = Math.max(heelMax, ball.heelY(W, 'r') - heel0); } });
const W0 = L.fk(poses.p0, contacts), Wt = L.fk(poses[`p${N}`], contacts);
const set = H.setKin(ex);
set('Ankle plantarflexion', 'setup', `≈${Math.round(-H.dorsiOf(W0, 'r'))}° (foot flat)`); set('Ankle plantarflexion', 'peak', `≈${Math.round(-H.dorsiOf(Wt, 'r'))}° (foot ${PITCH_TOP}° heel-up)`);
set('Heel height', 'setup', '0 cm (heel down)'); set('Heel height', 'peak', `≈${r1(heelMax)} cm`);
set('Knee', 'setup', `Standing knee ≈${Math.round(H.kneeOf(W0, 'r'))}°, free knee ≈${Math.round(H.kneeOf(W0, 'l'))}°`); set('Knee', 'peak', `Standing knee ≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Support', 'setup', `Left fingertips on the wall, handle in the right hand on a pulley ${PULLEY[1]} cm high`); set('Support', 'peak', `Cable clear of the body by ${crep.lines.handle_r.d} cm or more; the wall hand stays planted`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '1.0 s up, 0.8 s pause, 1.8 s down, 0.6 s reset');
const travel = V.len(V.sub(Wt.pelvis.p, W0.pelvis.p));
ex.checks.measure = { name: 'rootTravel', min: Math.floor(travel - 2), max: Math.ceil(travel + 2) };
console.log(`Cable Standing One Leg Calf Raise: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} ${JSON.stringify(crep.lines)} ${JSON.stringify(crep.item)} ballDrift ${ballDrift.toFixed(3)} heelRise ${r1(heelMax)} travel ${r1(travel)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted hand slides'); process.exitCode = 1; }
if (ballDrift > 0.05) { console.error('FAIL: ball of the foot slides'); process.exitCode = 1; }
