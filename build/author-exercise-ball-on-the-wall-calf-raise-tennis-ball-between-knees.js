// Exercise Ball on the Wall Calf Raise (tennis ball between knees):
// standing facing a wall, feet close and
// toes forward, both hands pressing a 55 cm stability ball against the wall at chest height (planted hand contacts on
// the ball), a tennis ball squeezed between the knees to keep the knees and ankles tracking straight. Both feet roll up
// onto the balls of the feet, pause, and lower slowly. Foot pivot and keys as author-standing-calf-raise.js. Bilateral.
// Gear: stability ball prop against a wall prop (src/gear/attach.js); tennis ball body-mounted between the knees
// (stability_ball held item on knee_r with knee_l, src/gear/g3attach-balls.js).
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./families/hips');
const F8 = require('./families/b8-50');
const { G, GA } = F8;
const meta = F8.meta({
  id: 'exercise-ball-on-the-wall-calf-raise-tennis-ball-between-knees', name: 'Exercise Ball on the Wall Calf Raise (tennis ball between knees)', url: '',
  aliases: ['Wall ball calf raise with knee squeeze', 'Stability ball wall calf raise', 'Calf raise with tennis ball between the knees'], bodyPart: 'Calves (gastrocnemius)', secondary: ['Adductors', 'Shoulders'], equipment: ['Stability ball', 'Tennis ball', 'Wall'],
  mechanics: 'Isolation (ankle plantarflexion)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter', difficulty: 'Beginner',
  muscles: { target: G.both('calves'), synergist: [], stabilizer: [...G.both('adductors'), 'core', ...G.both('ant_deltoid'), ...G.both('triceps')], lengthened: [] },
  notes: { calves_r: 'Lift the heels; the knee squeeze keeps the rise straight (clinical opinion).', calves_l: 'Lift the heels; the knee squeeze keeps the rise straight (clinical opinion).', adductors_r: 'Hold the tennis ball between the knees (clinical opinion).', adductors_l: 'Hold the tennis ball between the knees (clinical opinion).', ant_deltoid_r: 'Press the ball into the wall (clinical opinion).', ant_deltoid_l: 'Press the ball into the wall (clinical opinion).' },
  breathing: { pattern: 'Exhale as you rise, inhale as you lower.', cadence: 'About 1 s up, 0.8 s pause, 1.8 s down' },
  rx: { reps: '15-25', tempo: '1-0.8-1.8-0.6' },
  phases: [
    { id: 'setup', label: 'Ball on the wall', end: 0.8, cue: 'Face the wall, press the ball to the wall at chest height, tennis ball between the knees.', w: 0.12 },
    { id: 'up', label: 'Rise', end: 1.8, breath: 'exhale', cue: 'Breathe out and rise onto the balls of the feet, squeezing the tennis ball.', w: 1 },
    { id: 'hold', label: 'Pause', end: 2.6, cue: 'Pause at the top; ankles straight, not rolling out.', w: 1 },
    { id: 'down', label: 'Lower', end: 4.4, breath: 'inhale', cue: 'Breathe in and lower the heels slowly.', w: 0.12 },
    { id: 'reset', label: 'Heels down', end: 5.0, cue: 'Heels touch down; repeat.', w: 0.12 },
  ],
  mistakes: [['Ankles rolling out', 'Keep the tennis ball squeezed; pressure on the big toes.'], ['Bouncing', 'Pause at the top, lower slowly.'], ['Leaning on the ball', 'Light pressure only; stand tall.'], ['Bending the knees', 'Knees soft but still.']],
  kin: [['Ankle plantarflexion', 'Heels up onto the balls of the feet (standard coaching)', []], ['Heel height', 'Full rise (standard coaching)', []], ['Knee', 'Soft, still (standard coaching)', []], ['Stance width', 'Feet close, knees held together by the tennis ball (standard setup)', []], ['Tempo', 'Pause at the top, slow lowering (clinical opinion)', []]],
  safety: { cautions: ['Use a ball that grips the wall; keep it pressed.'], modify: ['Hands directly on the wall.'], regressions: ['Standing calf raise.'], progressions: ['Single-leg calf raise.'] },
  act: { calves_r: [0.1, 0.72], calves_l: [0.1, 0.72], adductors_r: [0.15, 0.3], adductors_l: [0.15, 0.3], core: [0.08, 0.15], ant_deltoid_r: [0.08, 0.12], ant_deltoid_l: [0.08, 0.12], triceps_r: [0.05, 0.1], triceps_l: [0.05, 0.1] },
  props: [{ id: 'wall', kind: 'wall', center: [60, 0, 0], size: [10, 200, 110] }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});

const TOE = 2, HALF = 8, PITCH_TOP = 34;
const st = L.POSES.standing({ stance: HALF, toeOut: TOE }).pose;
const yawOf = (s) => (s === 'r' ? -TOE : TOE);
const contacts = ['r', 'l'].map((s) => H.legC(s, { rot: H.footQ(0, yawOf(s)) })).concat([H.wallHand('r'), H.wallHand('l')]);
const legOnly = contacts.slice(0, 2);
// Ball pivot: the sole point 14 cm in front of the ankle (foot-local), found on the rig foot ellipsoid
const footShape = rig.shapes.find((x) => x.id === 'foot_r');
const BALL_LX = 14, solY = (lx) => footShape.c[1] - footShape.r[1] * Math.sqrt(1 - ((lx - footShape.c[0]) / footShape.r[0]) ** 2);
const B_LOCAL = [BALL_LX, solY(BALL_LX), 0]; // ankle-local (foot frame)
const ANK = { r: [0, L.ANKLE_H, HALF], l: [0, L.ANKLE_H, -HALF] };
const ballWorld = (s, pitch) => V.add(ANK[s], Q.rot(H.footQ(pitch, yawOf(s)), B_LOCAL)); // pitch 0: flat
const B = { r: ballWorld('r', 0), l: ballWorld('l', 0) };
// ankle target for a heel-up pitch: rotate the foot about the fixed ball point
const ankleFor = (s, pitch) => { const q = H.footQ(pitch, yawOf(s)); return V.sub(B[s], Q.rot(q, B_LOCAL)).map((v) => +v.toFixed(3)); };
const easeIO = (f) => f * f * (3 - 2 * f);
function poseAt(pitch) {
  const p = clone(st), f = pitch / PITCH_TOP;
  p.ik = {};
  for (const s of ['r', 'l']) p.ik[`leg_${s}`] = { target: ankleFor(s, pitch), weight: 1, handRot: H.qArr(H.footQ(pitch, yawOf(s))) };
  // body rides forward over the balls of the feet with the ankles (plus a little lean); knees soft (4 degrees)
  const dx = p.ik.leg_r.target[0] + 2.5 * f;
  p.root.pos = [r1(dx * 10) / 10, 90, 0]; p.root.rot = { pitch: r1(-1.5 * f) };
  p.ch.neck_c7 = { rot: 0, flex: r1(0.6 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(0.7 * f) };
  let a = 70, b = 110;
  for (let i = 0; i < 50; i++) { const y = (a + b) / 2; p.root.pos[1] = y; if (H.kneeOf(L.fk(p, legOnly), 'r') > 4) a = y; else b = y; }
  p.root.pos[1] = +((a + b) / 2).toFixed(2);
  let q = p;
  for (const s of ['r', 'l']) q = H.fitLeg(q, s, contacts.find((c) => c.id === `leg_${s}`), p.ik[`leg_${s}`].target, { handRot: p.ik[`leg_${s}`].handRot, rot: -TOE });
  q.ch.sc_r = { protract: 5, elevate: 0 }; q.ch.sc_l = { protract: 5, elevate: 0 };
  if (HAND) for (const s of ['r', 'l']) { q = H.fitArm(q, s, contacts.find((c) => c.id === `arm_${s}`), HAND[s], H.WALL_ARM_GUESS(s)); delete q.__cost; q.ik[`arm_${s}`] = { target: HAND[s].slice(), weight: 1 }; }
  return q;
}
// Fingertips resting lightly on a wall in front at about chest height for balance (planted hand contacts): elbows soft
// (about 40 degrees) on the rig arm, the wall at the palm face of the rig hand shape
let HAND = null;
{ const W = L.fk(poseAt(0), legOnly), S = W.shoulder_r.p; HAND = H.wallHandTargets(S, { flex: 50, drop: 18, inset: 3 }); }
// keys every ~3.4 degrees of foot pitch so the ankle's arc about the ball is followed closely between keys
const N = 10, poses = {}, keyframes = [{ t: 0, pose: 'p0' }, { t: 0.8, pose: 'p0' }];
for (let i = 0; i <= N; i++) poses[`p${i}`] = poseAt(r1(PITCH_TOP * i / N));
const WALL_X = H.wallFaceX(poses.p0, contacts); // palm face of the rig hand shape
poses.top2 = poseAt(PITCH_TOP + 0.6);
const RISE = [0.8, 1.8], LOWER = [2.6, 4.4];
const tAt = (span, f) => +(span[0] + (span[1] - span[0]) * f).toFixed(3);
const inv = (y) => { let a = 0, b = 1; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (easeIO(m) < y) a = m; else b = m; } return (a + b) / 2; }; // time fraction for a pitch fraction
for (let i = 1; i <= N; i++) keyframes.push({ t: tAt(RISE, inv(i / N)), pose: `p${i}` });
keyframes.push({ t: 2.2, pose: 'top2' });
keyframes.push({ t: LOWER[0], pose: `p${N}` });
for (let i = N - 1; i >= 0; i--) keyframes.push({ t: tAt(LOWER, inv(1 - i / N)), pose: `p${i}` });
keyframes.push({ t: 5.0, pose: 'p0' });

const ex = H.module_(meta, contacts, poses, keyframes);
// stability ball pressed to the wall by the palms (its back surface at the palm face, at hand height), wall behind it
const BD = 55, BR = BD / 2, HZ = Math.abs(HAND.r[2]), BX = r1(WALL_X + Math.sqrt(BR * BR - HZ * HZ)), BY = r1(HAND.r[1]);
const wall = ex.props.find((p) => p.kind === 'wall'); wall.center = [r1(BX + BR + wall.size[0] / 2), 0, 0];
const bigBall = { id: 'ball', kind: 'stability_ball', center: [BX, BY - BR, 0], size: [BD, BD, BD], params: { squash: 0 } };
// tennis ball squeezed between the knees (centre midway between the knee joints, a little forward)
const W0k = L.fk(poses.p0, contacts), mk = V.scale(V.add(W0k.knee_r.p, W0k.knee_l.p), 0.5);
const tennis = Object.assign(G.rollingBall(W0k, 'knee_r', 'knee_l', V.add(mk, [2, 0, 0]), { d: 6.7, id: 'tennis', squash: 0 }), { color: '#cddc39' });
ex.props = ex.props.concat([bigBall, tennis]);
const bigS = { c: [BX, BY, 0], r: BR, rx: BR, ry: BR };
let palm = [1e9, -1e9], bodyBig = 1e9, tgap = [1e9, -1e9];
// Loop scan: the ball point (sole point under the ball of the foot) must not move; heel height; ankle angle
let ballDrift = 0, heelMax = 0;
const heelY = (W, s) => { const g = R.shapeWorld(W, rig.shapes.find((x) => x.id === `foot_${s}`)); return V.add(g.c, V.scale(g.axes[0], -1))[1]; }; // rear tip of the foot shape
const heel0 = heelY(L.fk(poses.p0, contacts), 'r');
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'], probe: (W, pz) => { const g = GA.shapeBallGap(W, bigS, 'hand_r'); palm = [Math.min(palm[0], g), Math.max(palm[1], g)]; bodyBig = Math.min(bodyBig, GA.ballClear(W, bigS, { skip: /^(hand|thumb)_/ }).d); const tb = G.rollingBallAt(W, tennis); const tg = Math.min(...['thigh_r', 'shank_r', 'quad_r'].map((id) => GA.shapeBallGap(W, tb, id))); tgap = [Math.min(tgap[0], tg), Math.max(tgap[1], tg)]; for (const s of ['r', 'l']) { const bp = V.add(W[`ankle_${s}`].p, Q.rot(W[`ankle_${s}`].q, B_LOCAL)); ballDrift = Math.max(ballDrift, V.len(V.sub(bp, B[s]))); } heelMax = Math.max(heelMax, heelY(W, 'r') - heel0); } });
const W0 = L.fk(poses.p0, contacts), Wt = L.fk(poses[`p${N}`], contacts);
const set = H.setKin(ex);
set('Ankle plantarflexion', 'setup', `≈${Math.round(-H.dorsiOf(W0, 'r'))}° (foot flat)`); set('Ankle plantarflexion', 'peak', `≈${Math.round(-H.dorsiOf(Wt, 'r'))}° (foot ${PITCH_TOP}° heel-up)`);
set('Heel height', 'setup', '0 cm (heels down)'); set('Heel height', 'peak', `≈${r1(heelMax)} cm`);
set('Knee', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}°`); set('Knee', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Stance width', 'setup', `${2 * HALF} cm between ankle centres, toes out ${TOE}°, tennis ball at the knees`); set('Stance width', 'peak', 'Unchanged; balls of the feet stay planted');
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '1.0 s up, 0.8 s pause, 1.8 s down, 0.6 s reset');
const travel = V.len(V.sub(Wt.pelvis.p, W0.pelvis.p));
ex.checks.measure = { name: 'rootTravel', min: Math.floor(travel - 2), max: Math.ceil(travel + 2) };
console.log(`Wall ball calf raise: palm ${palm.map(r1)} bodyBig ${r1(bodyBig)} tennis ${tgap.map(r1)} ball ${B.r.map(r1)} wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} ballDrift ${ballDrift.toFixed(3)} heelRise ${r1(heelMax)} travel ${r1(travel)} rootY ${poses.p0.root.pos[1]}..${poses[`p${N}`].root.pos[1]}`);
if (rep.slide > 0.05) { console.error('FAIL: planted hand slides'); process.exitCode = 1; }
if (ballDrift > 0.05) { console.error('FAIL: ball of the foot slides'); process.exitCode = 1; }
if (heelMax < 5) { console.error('FAIL: heels do not leave the floor'); process.exitCode = 1; }
if (bodyBig < -1 || tgap[0] < -1.5 || tgap[1] > 1.5 || palm[1] > 2.5) { console.error('FAIL: ball contacts'); process.exitCode = 1; }
