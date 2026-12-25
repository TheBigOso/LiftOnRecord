// Straight Hip Single Leg Curl on Stability Ball:
// lying on the back, arms on the floor by the sides (planted),
// the right heel on top of a 55 cm stability ball and the left leg held straight up toward the ceiling, hips lifted so
// the shoulders, hips and right knee form a line. Curl the ball in with the right heel (knee to about 90 degrees) while
// keeping the hips extended: the pelvis rises so the hip stays as open as at the start (no piking), then roll the ball
// back out. The pelvis never touches down. Authored with the right leg on the ball.
// Gear: the rolling ball of src/gear/g3attach-balls.js, mounted between the right ankle and toe so it rolls under the heel
// with its bottom on the floor. Bridge trunk: build/families/gear-g3attach.js supineRoll (as in
// author-exercise-ball-one-legged-diagonal-kick-hamstring-curl.js, sides swapped).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');
require('./families/b7-16');
const ID = 'straight-hip-single-leg-curl-on-stability-ball';
const meta = G.meta({
  id: ID, name: 'Straight Hip Single Leg Curl on Stability Ball', url: '', refTitle: 'Straight Hip Single Leg Curl on Stability Ball',
  aliases: ['Single-leg Swiss ball hamstring curl', 'One-leg stability ball leg curl', 'Single leg ball curl, hips extended'], bodyPart: 'Thighs', secondary: ['Hips'], equipment: ['Stability ball', 'Mat'],
  mechanics: 'Isolation (knee flexion with hip extension hold)', plane: 'Sagittal', side: 'right', cam: 'side', difficulty: 'Advanced',
  muscles: { target: ['hamstrings_r'], synergist: ['glute_max_r', 'calves_r'], stabilizer: ['core', 'glute_med_r', 'spinal_extensors_r', 'spinal_extensors_l', 'hip_flexors_l'], lengthened: ['hamstrings_l'] },
  notes: { hamstrings_r: 'Curl the knee while also holding hip extension: both hamstring actions at once (clinical opinion).', glute_max_r: 'Hold the hips up and extended; bridging on a ball (Lehman 2005).', calves_r: 'Gastrocnemius assists knee flexion (clinical opinion).', core: 'Stops the pelvis twisting on one leg (Lehman 2005).', glute_med_r: 'Keeps the pelvis level on one leg (clinical opinion).', spinal_extensors_r: 'Help hold the bridge (Lehman 2005).', spinal_extensors_l: 'Help hold the bridge (Lehman 2005).', hip_flexors_l: 'Hold the free leg up (clinical opinion).', hamstrings_l: 'Lengthened with the free leg up (clinical opinion).' },
  breathing: { pattern: 'Exhale as you curl the ball in, inhale as you roll it out.', cadence: 'About 1.2 s in, 0.5 s hold, 1.8 s out' },
  rx: { reps: '6-10 each leg', tempo: '1-1-2-0', progression: 'Slower lowering, or a pause at full curl' },
  phases: [
    { id: 'setup', label: 'Hips up, one heel on the ball', end: 0.8, cue: 'Lie on your back, arms on the floor, right heel on the ball, left leg straight up, hips lifted in line.', w: 0.35 },
    { id: 'curl', label: 'Curl', end: 2.0, breath: 'exhale', cue: 'Breathe out and curl the ball in with the right heel, driving the hips up so they stay straight.', w: 1 },
    { id: 'hold', label: 'Hold', end: 2.5, cue: 'Hips high and level, ball still.', w: 1 },
    { id: 'extend', label: 'Roll out', end: 4.3, breath: 'inhale', cue: 'Breathe in and roll the ball back out slowly, hips staying up.', w: 0.4 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Keep the hips off the floor; repeat, then switch legs.', w: 0.35 },
  ],
  mistakes: [['Hips dropping as the ball comes in', 'Drive the hips up as you curl; keep shoulders, hips and knee in line.'], ['Pelvis twisting', 'Brace and keep both hips level.'], ['Pushing through the arms', 'Arms only steady you.'], ['Rushing the roll-out', 'Lower slowly; the hamstrings work on the way out too.']],
  kin: [['Knee flexion (ball leg)', 'From nearly straight to about 90 degrees (standard technique)', []], ['Hips', 'Lifted throughout; the pelvis never touches down (standard technique)', []], ['Hip angle', 'Hip kept extended as the knee bends ("straight hip"; standard coaching)', []], ['Ball', 'Swiss ball bridging raises trunk and hip demand (Lehman 2005)', ['lehman2006']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Use a ball rated for exercise, inflated firm, on a non-slip mat.', 'Hamstring cramp: stop and stretch; regress to two legs.'], modify: ['Both heels on the ball.'], regressions: ['Two-leg stability ball leg curl.', 'Single-leg glute bridge.'], progressions: ['Slower eccentric.', 'Pause at full curl.'] },
  act: { hamstrings_r: [0.3, 0.85], glute_max_r: [0.35, 0.6], calves_r: [0.15, 0.35], core: [0.25, 0.4], glute_med_r: [0.2, 0.35], spinal_extensors_r: [0.2, 0.3], spinal_extensors_l: [0.2, 0.3], hip_flexors_l: [0.2, 0.25] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [200, 0.6, 70] }],
  guides: [{ id: 'heelPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Heel curls the ball in' }],
  checks: { stillJoints: ['wrist_r', 'wrist_l'], plantedContacts: ['arm_r', 'arm_l'] },
});
const B = G.supineRoll();
const BALL_D = 55, SQ = 0.04, RY = (BALL_D / 2) * (1 - SQ), RX = (BALL_D / 2) * (1 + SQ / 2);
const K0 = 12, K1 = 92, DORSI = -8;
// right (ball) leg: knee k, hip flex solved so the right foot's ankle-toe midpoint stays at MID_Y (the ball rolls, bottom on the floor)
const midY = (W) => (W.ankle_r.p[1] + W.toe_r.p[1]) / 2;
let DOR = DORSI;
const legBall = (p, hf, k) => { p.ch.hip_r = { flex: r1(hf), abd: 0, rot: 0 }; p.ch.knee_r = { flex: r1(k) }; p.ch.ankle_r = { dorsi: r1(DOR) }; return p; };
const footAng = (W) => Math.atan2(W.toe_r.p[1] - W.ankle_r.p[1], W.toe_r.p[0] - W.ankle_r.p[0]) / L.R.DEG;
const bisect = (p0, k, f) => { let a = -20, b = 110; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (f(L.fk(legBall(clone(p0), m, k))) < 0) a = m; else b = m; } return legBall(clone(p0), (a + b) / 2, k); };
const ballBelow = (W) => { const h = H.lowPoint(W, 'foot_r'); return { c: [h[0], RY, h[2]], r: BALL_D / 2, rx: RX, ry: RY }; };
// start: hips up in a straight line shoulders-hips-heel (pelvis roll found by bisection), heel touching the ball top
const sagBelow = (W) => { const sh = W.shoulder_r.p, an = W.ankle_r.p, h = W.hip_r.p, d = V.norm([an[0] - sh[0], an[1] - sh[1], 0]); return -((h[0] - sh[0]) * -d[1] + (h[1] - sh[1]) * d[0]); };
const startLeg = (dP) => bisect(B.trunk(dP), K0, (W) => GA.shapeBallGap(W, ballBelow(W), 'foot_r'));
let lo = 5, hi = 60, DP = 25; for (let i = 0; i < 30; i++) { DP = (lo + hi) / 2; if (sagBelow(L.fk(startLeg(DP))) > 0) lo = DP; else hi = DP; }
DP = r1(DP);
const W0 = L.fk(startLeg(DP)), MID_Y = midY(W0);
const HF0 = startLeg(DP).ch.hip_r.flex, FA0 = footAng(L.fk(startLeg(DP)));
// "straight hip": at every knee angle the pelvis rolls up further until the hip is as open as at the start (shoulders,
// hips and knee in line), so the hips rise as the heel curls the ball in
const legAt = (dp, k) => bisect(B.trunk(dp), k, (W) => midY(W) - MID_Y);
function poseAt(f) {
  const k = K0 + (K1 - K0) * f; let a = DP, b = DP + 70;
  for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (legAt(m, k).ch.hip_r.flex > HF0) a = m; else b = m; }
  let p = legAt((a + b) / 2, k);
  // keep the foot's pitch in the world as at the start (the heel stays on the ball top): adjust the ankle and re-solve
  for (let it = 0; it < 4; it++) { DOR = Math.max(-70, Math.min(30, DOR + (FA0 - footAng(L.fk(p))))); a = DP; b = DP + 70; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (legAt(m, k).ch.hip_r.flex > HF0) a = m; else b = m; } p = legAt((a + b) / 2, k); }
  DOR = DORSI;
  // left leg held straight up toward the ceiling
  // (QA: the hip flexion is solved so the leg stays vertical in the world as the pelvis rolls up, instead of tipping over the face)
  p.ch.knee_l = { flex: 4 }; p.ch.ankle_l = { dorsi: -15 };
  { let a = 0, b = 100; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; p.ch.hip_l = { flex: m, abd: 2, rot: 0 }; const W = L.fk(p); if (W.ankle_l.p[0] < W.hip_l.p[0]) b = m; else a = m; } p.ch.hip_l = { flex: r1((a + b) / 2), abd: 2, rot: 0 }; }
  return B.arms(p);
}
const { poses, keyframes } = G.rep(poseAt);
const ex = H.module_(meta, B.contacts, poses, keyframes);
const Wr = L.fk(poses.rest);
const ballProp = G.rollingBall(Wr, 'ankle_r', 'toe_r', ballBelow(Wr).c, { d: BALL_D, squash: SQ });
ex.props = ex.props.concat([ballProp]);
const ballAt = (W) => { const b = G.rollingBallAt(W, ballProp); return { c: b.c, r: b.r, rx: RX, ry: RY }; };
let heelGap = [1e9, -1e9], ballY = [1e9, -1e9], ballX = [1e9, -1e9], bodyBall = 1e9, butt = 1e9, kickClr = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_l', 'arm_r'], probe: (W) => { const ball = ballAt(W), g = GA.shapeBallGap(W, ball, 'foot_r'); heelGap = [Math.min(heelGap[0], g), Math.max(heelGap[1], g)];
  const bot = ball.c[1] - ball.ry; ballY = [Math.min(ballY[0], bot), Math.max(ballY[1], bot)]; ballX = [Math.min(ballX[0], ball.c[0]), Math.max(ballX[1], ball.c[0])];
  bodyBall = Math.min(bodyBall, GA.ballClear(W, ball, { skip: /^(foot|calf|shank)_r$/ }).d); butt = Math.min(butt, H.bottomOf(W, 'buttock_l'), H.bottomOf(W, 'buttock_r'), H.bottomOf(W, 'pelvis'));
  kickClr = Math.min(kickClr, L.V.len(L.V.sub(W.ankle_l.p, W.knee_r.p)) - 12); } });
const Wt = L.fk(poses.top);
const set = H.setKin(ex);
set('Knee flexion (ball leg)', 'setup', `≈${Math.round(H.kneeOf(Wr, 'r'))}°`); set('Knee flexion (ball leg)', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Hips', 'setup', `Lifted in line (hip joint ${r1(Wr.hip_r.p[1])} cm)`); set('Hips', 'peak', `${r1(Wt.hip_r.p[1])} cm; lowest point of the seat ${butt.toFixed(1)} cm off the mat`);
set('Hip angle', 'setup', `Ball-leg hip ≈${Math.round(poses.rest.ch.hip_r.flex)}° (in line)`); set('Hip angle', 'peak', `≈${Math.round(poses.top.ch.hip_r.flex)}° at full curl; left leg kept vertical (its hip ≈${Math.round(poses.top.ch.hip_l.flex)}°)`);
set('Ball', 'setup', `${BALL_D} cm ball under the right heel`); set('Ball', 'peak', `Rolls ${(ballX[1] - ballX[0]).toFixed(0)} cm toward the glutes`);
set('Tempo', 'setup', 'Set 0.8 s'); set('Tempo', 'peak', '1.2 s in, 0.5 s hold, 1.8 s out');
ex.checks.measure = { name: 'kneeFlexion', min: K1 - 5, max: K1 + 5 };
console.log(`${ID}: roll ${DP} wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} heelGap ${heelGap.map((v) => v.toFixed(2))} ballBottom ${ballY.map((v) => v.toFixed(2))} roll ${ballX.map(r1)} bodyBall ${bodyBall.toFixed(1)} butt ${butt.toFixed(1)} kickClr ${kickClr.toFixed(1)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted hands slide'); process.exitCode = 1; }
if (Math.abs(ballY[0]) > 0.6 || Math.abs(ballY[1]) > 0.6) { console.error('FAIL: ball leaves the floor'); process.exitCode = 1; }
if (heelGap[0] < -1.5 || heelGap[1] > 1.5) { console.error('FAIL: heel not on the ball'); process.exitCode = 1; }
if (butt < 2) { console.error('FAIL: hips touch down'); process.exitCode = 1; }
