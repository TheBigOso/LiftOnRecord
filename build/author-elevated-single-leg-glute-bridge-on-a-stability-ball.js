// Elevated Single Leg Glute Bridge on a Stability Ball:
// lying on the back on a mat, arms on the floor by the
// sides (planted), the right heel on top of a 55 cm stability ball with the knee bent about 60 degrees, the left leg held
// straight up toward the ceiling. Drive through the right heel and lift the hips until the shoulders, hips and right knee
// form one line, squeeze, then lower until the seat is just off the mat. The ball rolls a few cm under the heel; the
// left leg stays vertical. Authored with the right foot on the ball; the player mirrors it.
// Gear: the rolling ball of src/gear/g3attach-balls.js, mounted between the right ankle and toe (bottom on the floor).
// Trunk and arms: build/families/gear-g3attach.js supineRoll (as in author-straight-hip-single-leg-curl-on-stability-ball.js).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');
require('./families/b7-16');
const ID = 'elevated-single-leg-glute-bridge-on-a-stability-ball';
const meta = G.meta({
  id: ID, name: 'Elevated Single Leg Glute Bridge on a Stability Ball', url: '', refTitle: 'Elevated Single Leg Glute Bridge on a Stability Ball',
  aliases: ['Single-leg Swiss ball bridge', 'One-leg stability ball hip lift', 'Foot-on-ball single-leg glute bridge'], bodyPart: 'Hips (gluteus maximus)', secondary: ['Hamstrings', 'Core'], equipment: ['Stability ball', 'Mat'],
  mechanics: 'Compound (hip extension on one leg)', plane: 'Sagittal', side: 'right', cam: 'side', difficulty: 'Advanced',
  muscles: { target: ['glute_max_r'], synergist: ['hamstrings_r', 'glute_med_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'spinal_extensors_r', 'spinal_extensors_l', 'hip_flexors_l'], lengthened: ['hamstrings_l', 'hip_flexors_r'] },
  notes: { glute_max_r: 'Extends the hip to lift the pelvis on one leg (Lehecka 2017).', hamstrings_r: 'Help extend the hip and press the heel into the ball (Escamilla 2016).', glute_med_r: 'Keeps the pelvis level on one leg (Lehecka 2017).', core: 'Steadies the trunk on the unstable ball (Escamilla 2016).', obliques_r: 'Stop the pelvis twisting (clinical opinion).', obliques_l: 'Stop the pelvis twisting (clinical opinion).', spinal_extensors_r: 'Hold the line at the top (clinical opinion).', spinal_extensors_l: 'Hold the line at the top (clinical opinion).', hip_flexors_l: 'Hold the free leg up (clinical opinion).', hamstrings_l: 'Lengthened with the free leg up (clinical opinion).', hip_flexors_r: 'Lengthen at the top (clinical opinion).' },
  breathing: { pattern: 'Exhale as the hips rise, inhale as they lower.', cadence: 'About 1.5 s up, 1 s squeeze, 2 s down' },
  rx: { reps: '8-12 each leg', tempo: '1.5-1-2-0', progression: 'Pause longer at the top, then arms across the chest' },
  phases: [
    { id: 'setup', label: 'One heel on the ball', end: 0.8, cue: 'Lie on your back, arms by your sides, right heel on top of the ball with the knee bent, left leg straight up.', w: 0.1 },
    { id: 'up', label: 'Lift the hips', end: 2.3, breath: 'exhale', cue: 'Breathe out, drive the right heel into the ball and lift the hips until the shoulders, hips and knee are in line.', w: 1 },
    { id: 'hold', label: 'Squeeze', end: 3.3, cue: 'Squeeze the right glute; keep the hips level and the ball still.', w: 1 },
    { id: 'down', label: 'Lower with control', end: 5.3, breath: 'inhale', cue: 'Breathe in and lower the hips slowly to just above the mat.', w: 0.2 },
    { id: 'reset', label: 'Reset', end: 6.0, cue: 'Repeat, then switch legs.', w: 0.1 },
  ],
  mistakes: [['Hips dropping on the free-leg side', 'Brace and keep both hip bones level.'], ['Arching the low back at the top', 'Stop at a straight line; ribs down.'], ['Letting the ball roll away', 'Press the heel straight down into the top of the ball.'], ['Pushing through the arms', 'Arms only steady you.']],
  kin: [['Hip extension', 'To neutral (shoulders, hips and knee in line); single-leg bridging excites the gluteus maximus and medius strongly (Lehecka 2017)', ['lehecka2017']], ['Knee (ball leg)', 'Bent about 60 degrees, heel on the ball (standard setup)', []], ['Free leg', 'Held vertical (standard setup)', []], ['Ball', 'Supine work on a Swiss ball raises core and hamstring demand (Escamilla 2016)', ['escamilla2016']], ['Tempo', 'Controlled, squeeze at the top (clinical opinion)', []]],
  safety: { cautions: ['Use a ball rated for exercise, inflated firm, on a non-slip mat.', 'Hamstring cramp: stop and stretch; regress to two feet.'], modify: ['Both feet on the ball.'], regressions: ['Lying hip lift on a stability ball.', 'Single-leg glute bridge on the floor.'], progressions: ['Longer pause at the top.', 'Arms across the chest.'] },
  act: { glute_max_r: [0.1, 0.8], hamstrings_r: [0.08, 0.55], glute_med_r: [0.08, 0.5], core: [0.1, 0.4], obliques_r: [0.08, 0.3], obliques_l: [0.08, 0.3], spinal_extensors_r: [0.08, 0.3], spinal_extensors_l: [0.08, 0.3], hip_flexors_l: [0.15, 0.25] },
  props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }],
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.8, to: 2.3, label: 'Hips lift' }],
  checks: { stillJoints: ['wrist_r', 'wrist_l'], plantedContacts: ['arm_r', 'arm_l'] },
});
const B = G.supineRoll();
const ENV = (k, d) => +(process.env[k] ?? d);
const BALL_D = 55, SQ = 0.04, RY = (BALL_D / 2) * (1 - SQ), RX = (BALL_D / 2) * (1 + SQ / 2);
const KN = ENV('KN', 60), DORSI = -5, DP0 = ENV('DP0', 1.5);
const midY = (W) => (W.ankle_r.p[1] + W.toe_r.p[1]) / 2;
let DOR = DORSI;
const legBall = (p, hf) => { p.ch.hip_r = { flex: r1(hf), abd: 2, rot: 0 }; p.ch.knee_r = { flex: KN }; p.ch.ankle_r = { dorsi: r1(DOR) }; return p; };
const footAng = (W) => Math.atan2(W.toe_r.p[1] - W.ankle_r.p[1], W.toe_r.p[0] - W.ankle_r.p[0]) / L.R.DEG;
const bisect = (p0, f) => { let a = -20, b = 120; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (f(L.fk(legBall(clone(p0), m))) < 0) a = m; else b = m; } return legBall(clone(p0), (a + b) / 2); };
const ballBelow = (W) => { const h = H.lowPoint(W, 'foot_r'); return { c: [h[0], RY, h[2]], r: BALL_D / 2, rx: RX, ry: RY }; };
const P0 = bisect(B.trunk(DP0), (W) => GA.shapeBallGap(W, ballBelow(W), 'foot_r'));
const W0 = L.fk(P0), MID_Y = midY(W0), FA0 = footAng(W0);
function legAt(dp) {
  let p = bisect(B.trunk(dp), (W) => midY(W) - MID_Y);
  for (let it = 0; it < 4; it++) { DOR = Math.max(-70, Math.min(30, DOR + (FA0 - footAng(L.fk(p))))); p = bisect(B.trunk(dp), (W) => midY(W) - MID_Y); }
  DOR = DORSI; return p;
}
// top: shoulders, hips and the right knee in line
const sag = (W) => { const sh = W.shoulder_r.p, kn = W.knee_r.p, h = W.hip_r.p, d = V.norm([kn[0] - sh[0], kn[1] - sh[1], 0]); return -((h[0] - sh[0]) * -d[1] + (h[1] - sh[1]) * d[0]); };
let lo = 3, hi = 80, DP = 30; for (let i = 0; i < 30; i++) { DP = (lo + hi) / 2; if (sag(L.fk(legAt(DP))) > 0) lo = DP; else hi = DP; }
DP = r1(DP);
function poseAt(f) {
  const p = legAt(DP0 + (DP - DP0) * f);
  p.ch.knee_l = { flex: 4 }; p.ch.ankle_l = { dorsi: -15 };
  { let a = 0, b = 110; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; p.ch.hip_l = { flex: m, abd: 2, rot: 0 }; const W = L.fk(p); if (W.ankle_l.p[0] < W.hip_l.p[0]) b = m; else a = m; } p.ch.hip_l = { flex: r1((a + b) / 2), abd: 2, rot: 0 }; }
  return B.arms(p);
}
const { poses, keyframes } = G.rep(poseAt, { top: 2.3, hold: 3.3, back: 5.3, end: 6.0 });
const ex = H.module_(meta, B.contacts, poses, keyframes);
const Wr = L.fk(poses.rest);
const ballProp = G.rollingBall(Wr, 'ankle_r', 'toe_r', ballBelow(Wr).c, { d: BALL_D, squash: SQ });
ex.props = ex.props.concat([ballProp]);
const ballAt = (W) => { const b = G.rollingBallAt(W, ballProp); return { c: b.c, r: b.r, rx: RX, ry: RY }; };
let heelGap = [1e9, -1e9], ballY = [1e9, -1e9], ballX = [1e9, -1e9], bodyBall = 1e9, butt = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_l', 'arm_r'], probe: (W) => { const ball = ballAt(W), g = GA.shapeBallGap(W, ball, 'foot_r'); heelGap = [Math.min(heelGap[0], g), Math.max(heelGap[1], g)];
  const bot = ball.c[1] - ball.ry; ballY = [Math.min(ballY[0], bot), Math.max(ballY[1], bot)]; ballX = [Math.min(ballX[0], ball.c[0]), Math.max(ballX[1], ball.c[0])];
  bodyBall = Math.min(bodyBall, GA.ballClear(W, ball, { skip: /^(foot|calf|shank)_r$/ }).d); butt = Math.min(butt, H.bottomOf(W, 'buttock_l'), H.bottomOf(W, 'buttock_r'), H.bottomOf(W, 'pelvis')); } });
const Wt = L.fk(poses.top);
const set = H.setKin(ex);
set('Hip extension', 'setup', `Ball-leg hip ≈${Math.round(poses.rest.ch.hip_r.flex)}° (seat ${butt.toFixed(1)} cm off the mat)`); set('Hip extension', 'peak', `≈${Math.round(poses.top.ch.hip_r.flex)}° with shoulders, hips and knee in line (hips ${r1(Wt.hip_r.p[1])} cm up)`);
set('Knee (ball leg)', 'setup', `≈${Math.round(H.kneeOf(Wr, 'r'))}°`); set('Knee (ball leg)', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Free leg', 'setup', `Vertical (hip ≈${Math.round(poses.rest.ch.hip_l.flex)}°)`); set('Free leg', 'peak', `Vertical (hip ≈${Math.round(poses.top.ch.hip_l.flex)}°)`);
set('Ball', 'setup', `${BALL_D} cm ball under the right heel`); set('Ball', 'peak', `Rolls ${(ballX[1] - ballX[0]).toFixed(0)} cm`);
set('Tempo', 'setup', 'Set 0.8 s'); set('Tempo', 'peak', '1.5 s up, 1 s squeeze, 2 s down');
const travel = V.len(V.sub(Wt.pelvis.p, Wr.pelvis.p));
ex.checks.measure = { name: 'rootTravel', min: Math.floor(travel - 2), max: Math.ceil(travel + 2) };
console.log(`${ID}: roll ${DP} wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} heelGap ${heelGap.map((v) => v.toFixed(2))} ballBottom ${ballY.map((v) => v.toFixed(2))} roll ${ballX.map(r1)} bodyBall ${bodyBall.toFixed(1)} butt ${butt.toFixed(1)} travel ${r1(travel)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted hands slide'); process.exitCode = 1; }
if (rep.floor < -0.5) { console.error('FAIL: floor'); process.exitCode = 1; }
if (Math.abs(ballY[0]) > 0.6 || Math.abs(ballY[1]) > 0.6) { console.error('FAIL: ball leaves the floor'); process.exitCode = 1; }
if (heelGap[0] < -1.5 || heelGap[1] > 1.5) { console.error('FAIL: heel not on the ball'); process.exitCode = 1; }
if (bodyBall < -0.5) { console.error('FAIL: ball through the body'); process.exitCode = 1; }
