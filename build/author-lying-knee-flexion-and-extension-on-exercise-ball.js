// Lying Knee Flexion and Extension on Exercise Ball:
// lying on the back on a mat, arms on the floor by the
// sides (planted), both heels on top of a 55 cm exercise ball with the legs nearly straight. Bend both knees and draw the
// ball in toward the buttocks with the heels (knees to about 95 degrees), then roll it back out until the legs are long;
// the pelvis stays on the mat (a rehab-style knee flexion / extension, not a hip-lift curl). Bilateral.
// Gear: the rolling ball of src/gear/g3attach-balls.js, mounted between the two ankles so it rolls under the heels with
// its bottom on the floor (the feet keep their pitch in the world, so the ball keeps a fixed offset from the ankles).
// Trunk and arms: build/families/gear-g3attach.js supineRoll (as in author-straight-hip-single-leg-curl-on-stability-ball.js).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');
require('./families/b7-16');
const ID = 'lying-knee-flexion-and-extension-on-exercise-ball';
const meta = G.meta({
  id: ID, name: 'Lying Knee Flexion and Extension on Exercise Ball', url: '', refTitle: 'Lying Knee Flexion and Extension on Exercise Ball',
  aliases: ['Supine ball heel roll-in', 'Exercise ball knee bends lying', 'Swiss ball heel slide'], bodyPart: 'Thighs (hamstrings)', secondary: ['Calves', 'Core'], equipment: ['Exercise ball', 'Mat'],
  mechanics: 'Isolation (knee flexion and extension)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Beginner',
  muscles: { target: G.both('hamstrings'), synergist: G.both('calves'), stabilizer: ['core', ...G.both('hip_flexors'), ...G.both('adductors')] },
  notes: { hamstrings_r: 'Bend the knee to draw the ball in with the heel (clinical opinion).', hamstrings_l: 'Bend the knee to draw the ball in with the heel (clinical opinion).', calves_r: 'Gastrocnemius helps bend the knee (clinical opinion).', calves_l: 'Gastrocnemius helps bend the knee (clinical opinion).', core: 'Keeps the pelvis still on the mat (clinical opinion).', hip_flexors_r: 'Bend the hip as the knee comes in (clinical opinion).', hip_flexors_l: 'Bend the hip as the knee comes in (clinical opinion).', adductors_r: 'Keep the knees together over the ball (clinical opinion).', adductors_l: 'Keep the knees together over the ball (clinical opinion).' },
  breathing: { pattern: 'Exhale as you draw the ball in, inhale as you roll it out.', cadence: 'About 1.5 s in, 0.5 s hold, 2 s out' },
  rx: { reps: '12-20', tempo: '1.5-0.5-2-0', progression: 'Slower roll-out, then lift the hips (stability ball leg curl)' },
  phases: [
    { id: 'setup', label: 'Heels on the ball', end: 0.8, cue: 'Lie on your back, arms by your sides, both heels on top of the ball, legs long.', w: 0.15 },
    { id: 'curl', label: 'Draw the ball in', end: 2.3, breath: 'exhale', cue: 'Breathe out, bend the knees and pull the ball toward you with the heels.', w: 1 },
    { id: 'hold', label: 'Hold', end: 2.8, cue: 'Heels close to the buttocks, ball under control.', w: 0.9 },
    { id: 'extend', label: 'Roll out', end: 4.8, breath: 'inhale', cue: 'Breathe in and roll the ball back out slowly until the legs are long.', w: 0.35 },
    { id: 'reset', label: 'Reset', end: 5.4, cue: 'Relax a moment with the heels on the ball; repeat.', w: 0.15 },
  ],
  mistakes: [['Lifting the pelvis', 'Keep the hips on the mat; the knees do the work.'], ['Ball rolling sideways', 'Press both heels into the centre of the ball.'], ['Pushing through the arms', 'Arms only steady you.'], ['Rushing the roll-out', 'Roll out slowly.']],
  kin: [['Knee flexion', 'From nearly straight to about 90-100 degrees (clinical opinion)', []], ['Pelvis', 'Stays on the mat (standard technique)', []], ['Ball', 'Supine work with a Swiss ball raises hamstring demand (Escamilla 2016)', ['escamilla2016']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Use a ball rated for exercise, inflated firm, on a non-slip mat.', 'Hamstring cramp: stop and stretch.'], modify: ['Smaller ball or smaller range.'], regressions: ['Supine heel slides on the floor.'], progressions: ['Stability ball leg curl with the hips lifted.', 'Straight hip single leg curl on stability ball.'] },
  act: { hamstrings_r: [0.1, 0.55], hamstrings_l: [0.1, 0.55], calves_r: [0.08, 0.3], calves_l: [0.08, 0.3], core: [0.1, 0.2], hip_flexors_r: [0.08, 0.25], hip_flexors_l: [0.08, 0.25], adductors_r: [0.08, 0.15], adductors_l: [0.08, 0.15] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [200, 0.6, 70] }],
  guides: [{ id: 'heelPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.3, label: 'Heels draw the ball in' }],
  checks: { stillJoints: ['wrist_r', 'wrist_l'], plantedContacts: ['arm_r', 'arm_l'] },
});
const B = G.supineRoll();
const ENV = (k, d) => +(process.env[k] ?? d);
const BALL_D = 55, SQ = 0.04, RY = (BALL_D / 2) * (1 - SQ), RX = (BALL_D / 2) * (1 + SQ / 2);
const K0 = ENV('K0', 10), K1 = ENV('K1', 95), DORSI = -8, DP = ENV('DP', 1.5);
const midY = (W) => (W.ankle_r.p[1] + W.toe_r.p[1]) / 2;
let DOR = DORSI;
const legs = (p, hf, k) => { for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: r1(hf), abd: 2, rot: 0 }; p.ch[`knee_${s}`] = { flex: r1(k) }; p.ch[`ankle_${s}`] = { dorsi: r1(DOR) }; } return p; };
const footAng = (W) => Math.atan2(W.toe_r.p[1] - W.ankle_r.p[1], W.toe_r.p[0] - W.ankle_r.p[0]) / L.R.DEG;
const bisect = (p0, k, f) => { let a = -20, b = 120; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (f(L.fk(legs(clone(p0), m, k))) < 0) a = m; else b = m; } return legs(clone(p0), (a + b) / 2, k); };
const ballBelow = (W) => { const h = H.lowPoint(W, 'foot_r'); return { c: [h[0], RY, 0], r: BALL_D / 2, rx: RX, ry: RY }; };
const T0 = B.trunk(DP);
const P0 = bisect(T0, K0, (W) => GA.shapeBallGap(W, ballBelow(W), 'foot_r'));
const W0 = L.fk(P0), MID_Y = midY(W0), FA0 = footAng(W0);
function poseAt(f) {
  const k = K0 + (K1 - K0) * f;
  let p = bisect(T0, k, (W) => midY(W) - MID_Y);
  for (let it = 0; it < 4; it++) { DOR = Math.max(-70, Math.min(30, DOR + (FA0 - footAng(L.fk(p))))); p = bisect(T0, k, (W) => midY(W) - MID_Y); }
  DOR = DORSI;
  return B.arms(p);
}
const { poses, keyframes } = G.rep(poseAt, { top: 2.3, hold: 2.8, back: 4.8, end: 5.4 });
const ex = H.module_(meta, B.contacts, poses, keyframes);
const Wr = L.fk(poses.rest);
const ballProp = G.rollingBall(Wr, 'ankle_r', 'ankle_l', ballBelow(Wr).c, { d: BALL_D, squash: SQ });
ex.props = ex.props.concat([ballProp]);
const ballAt = (W) => { const b = G.rollingBallAt(W, ballProp); return { c: b.c, r: b.r, rx: RX, ry: RY }; };
let heelGap = [1e9, -1e9], ballY = [1e9, -1e9], ballX = [1e9, -1e9], bodyBall = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_l', 'arm_r'], probe: (W) => { const ball = ballAt(W); for (const s of ['r', 'l']) { const g = GA.shapeBallGap(W, ball, `foot_${s}`); heelGap = [Math.min(heelGap[0], g), Math.max(heelGap[1], g)]; }
  const bot = ball.c[1] - ball.ry; ballY = [Math.min(ballY[0], bot), Math.max(ballY[1], bot)]; ballX = [Math.min(ballX[0], ball.c[0]), Math.max(ballX[1], ball.c[0])];
  bodyBall = Math.min(bodyBall, GA.ballClear(W, ball, { skip: /^(foot|calf|shank)_/ }).d); } });
const Wt = L.fk(poses.top);
const set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wr, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°, hips ≈${Math.round(poses.top.ch.hip_r.flex)}°`);
set('Pelvis', 'setup', 'On the mat'); set('Pelvis', 'peak', 'On the mat');
set('Ball', 'setup', `${BALL_D} cm ball under both heels`); set('Ball', 'peak', `Rolls ${(ballX[1] - ballX[0]).toFixed(0)} cm toward the buttocks`);
set('Tempo', 'setup', 'Set 0.8 s'); set('Tempo', 'peak', '1.5 s in, 0.5 s hold, 2 s out');
ex.checks.measure = { name: 'kneeFlexion', min: K1 - 6, max: K1 + 6 };
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} heelGap ${heelGap.map((v) => v.toFixed(2))} ballBottom ${ballY.map((v) => v.toFixed(2))} roll ${ballX.map(r1)} bodyBall ${bodyBall.toFixed(1)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted hands slide'); process.exitCode = 1; }
if (rep.floor < -0.5) { console.error('FAIL: floor'); process.exitCode = 1; }
if (Math.abs(ballY[0]) > 0.6 || Math.abs(ballY[1]) > 0.6) { console.error('FAIL: ball leaves the floor'); process.exitCode = 1; }
if (heelGap[0] < -1.5 || heelGap[1] > 1.5) { console.error('FAIL: heels not on the ball'); process.exitCode = 1; }
if (bodyBall < -0.5) { console.error('FAIL: ball through the body'); process.exitCode = 1; }
