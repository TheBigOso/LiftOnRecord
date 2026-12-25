// Stability Ball Rollout on Knees:
// kneeling on a mat (knees planted under the hips, toes tucked), forearms resting
// on top of a 65 cm stability ball in front, hands loosely together, hips bent. Brace and roll the ball forward on the
// forearms: the hips open, the body straightens into one line from the knees to the shoulders and the arms reach
// overhead as the body lowers toward the ball; pause, then pull the ball back under the chest with the abs and lats.
// The knees stay where they are; the ball rolls with its bottom on the floor. Bilateral.
// Gear: the rolling ball of src/gear/g3attach-balls.js, mounted between the right elbow and the left wrist (the forearms
// stay level on its top). Kneeling base: build/families/b7-16.js kneelBase (b5-misc tallKneel).
const B7 = require('./families/b7-16');
const { L, H, G } = B7;
const { V, r1, clone } = L;
const GA = require('./families/gear-attach');
const EQ = require('./families/equip');
const ID = 'stability-ball-rollout-on-knees';
const meta = G.meta({
  id: ID, name: 'Stability Ball Rollout on Knees', url: '', refTitle: 'Stability Ball Rollout on Knees',
  aliases: ['Swiss ball rollout', 'Kneeling exercise ball rollout', 'Ball roll-out'], bodyPart: 'Hips', secondary: ['Waist', 'Back'], equipment: ['Stability ball', 'Mat'],
  mechanics: 'Compound (anti-extension core)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Intermediate',
  muscles: { target: ['core', ...G.both('obliques')], synergist: [...G.both('lats'), ...G.both('glute_max'), ...G.both('ant_deltoid')], stabilizer: [...G.both('serratus'), ...G.both('hip_flexors'), ...G.both('triceps')], lengthened: [] },
  notes: { core: 'Rectus abdominis resists trunk extension as the lever lengthens; Swiss ball rollouts give high abdominal activation (Escamilla 2006; Escamilla 2016).', obliques_r: 'Brace the trunk on the unstable ball (Escamilla 2006).', obliques_l: 'Brace the trunk on the unstable ball (Escamilla 2006).', lats_r: 'Pull the ball back in from overhead (Escamilla 2006).', lats_l: 'Pull the ball back in from overhead (Escamilla 2006).', glute_max_r: 'Opens the hips and holds the line (clinical opinion).', glute_max_l: 'Opens the hips and holds the line (clinical opinion).', ant_deltoid_r: 'Reach the arms overhead (clinical opinion).', ant_deltoid_l: 'Reach the arms overhead (clinical opinion).', serratus_r: 'Holds the shoulder blades on the ribs (clinical opinion).', serratus_l: 'Holds the shoulder blades on the ribs (clinical opinion).', hip_flexors_r: 'Control the hips on the way back (clinical opinion).', hip_flexors_l: 'Control the hips on the way back (clinical opinion).', triceps_r: 'Press the forearms into the ball (clinical opinion).', triceps_l: 'Press the forearms into the ball (clinical opinion).' },
  breathing: { pattern: 'Inhale as you roll out, exhale as you pull the ball back.', cadence: 'About 1.5 s out, 0.5 s hold, 1.5 s back' },
  rx: { reps: '8-12', tempo: '1.5-0.5-1.5-0', progression: 'Roll further out, or move the knees further from the ball' },
  phases: [
    { id: 'setup', label: 'Forearms on the ball', end: 0.8, cue: 'Kneel tall-ish, forearms on top of the ball, hips bent, abs braced.', w: 0.3 },
    { id: 'out', label: 'Roll out', end: 2.3, breath: 'inhale', cue: 'Roll the ball forward on the forearms, opening the hips until the body is one line.', w: 1 },
    { id: 'hold', label: 'Hold', end: 2.8, cue: 'Hold; no sag in the low back.', w: 1 },
    { id: 'back', label: 'Pull back', end: 4.3, breath: 'exhale', cue: 'Breathe out and pull the ball back under the chest with the abs.', w: 0.4 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Stay braced; repeat.', w: 0.3 },
  ],
  mistakes: [['Low back sagging at the far point', 'Shorten the roll; ribs down, glutes on.'], ['Piking the hips back first', 'Move the hips forward with the ball.'], ['Shrugging', 'Press the forearms into the ball.'], ['Rolling too fast', 'Smooth, controlled roll.']],
  kin: [['Hip extension', 'Hips open to about straight at the far point (standard coaching)', []], ['Body line', 'Knees, hips and shoulders in one line at the far point (clinical opinion)', []], ['Shoulder flexion', 'Arms reach overhead as the ball rolls out (standard coaching)', []], ['Ball', 'Swiss ball rollouts produce high abdominal activation (Escamilla 2006)', ['escamilla2006']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Use a ball rated for exercise, inflated firm, on a non-slip mat.', 'Low-back pain: shorten the roll or stop.'], modify: ['Pad the knees.'], regressions: ['Shorter roll.', 'Forearm plank on the ball.'], progressions: ['Longer roll.', 'Ab wheel rollout.'] },
  act: { core: [0.25, 0.85], obliques_r: [0.15, 0.55], obliques_l: [0.15, 0.55], lats_r: [0.1, 0.45], lats_l: [0.1, 0.45], glute_max_r: [0.1, 0.35], glute_max_l: [0.1, 0.35], ant_deltoid_r: [0.1, 0.35], ant_deltoid_l: [0.1, 0.35], serratus_r: [0.15, 0.35], serratus_l: [0.15, 0.35], hip_flexors_r: [0.1, 0.25], hip_flexors_l: [0.1, 0.25], triceps_r: [0.1, 0.25], triceps_l: [0.1, 0.25] },
  props: [{ id: 'mat', kind: 'mat', center: [20, 0, 0], size: [200, 0.6, 80] }],
  guides: [{ id: 'shoulderPath', kind: 'path', joint: 'shoulder_r', from: 0.8, to: 2.3, label: 'Roll out' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});
const BALL_D = 65, SQ = 0.03, RY = (BALL_D / 2) * (1 - SQ), RX = (BALL_D / 2) * (1 + SQ / 2), ZW = 8.5, FR = 3.3;
const YF = r1(RY + Math.sqrt(RY * RY - ZW * ZW) * 0 + RY * Math.sqrt(1 - (ZW / RX) ** 2) + FR); // forearm axis height over the ball
const KB = B7.kneelBase();
const A0 = 2, A1 = 40, HF0 = 30, HF1 = 2;
// f: 0 = start (hips bent), 1 = rolled out (body in one line, arms overhead)
let guess = { plane: 85, elev: 80, axial: -85, elbow: 100 };
function poseAt(f) {
  const a = A0 + (A1 - A0) * f, hf = HF0 + (HF1 - HF0) * f;
  const p = KB.body(a, hf, 4 - 4 * f); p.ch.sc_r = { protract: r1(8 + 4 * f), elevate: r1(4 + 10 * f) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: r1(-12 + 6 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(-14 + 6 * f) };
  const q = B7.armByJoints(p, (W) => [(W.elbow_r.p[1] - YF) * 3, (W.wrist_r.p[1] - YF) * 3, (EQ.gripPoint(W, 'r').p[2] - ZW) * 3, (W.elbow_r.p[2] - ZW) * 3], guess);
  guess = { plane: q.ch.shoulder_r.plane, elev: q.ch.shoulder_r.elev, axial: q.ch.shoulder_r.axial, elbow: q.ch.elbow_r.flex };
  return q;
}
const smp = []; const N = 10; for (let i = 0; i <= N; i++) smp.push(i / N);
const P = smp.map((f) => poseAt(f));
let err = 0; for (const p of P) { err = Math.max(err, p.__err); delete p.__err; }
const poses = { rest: P[0], top: P[N] }, keyframes = [{ t: 0, pose: 'rest' }, { t: 0.8, pose: 'rest' }];
for (let i = 1; i < N; i++) { poses[`u${i}`] = P[i]; }
const ease = G.ease, tUp = (i) => 0.8 + 1.5 * i / N, tDn = (i) => 2.8 + 1.5 * (N - i) / N;
// eased timing: key i at the time where ease(t) = i / N
const inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
for (let i = 1; i < N; i++) keyframes.push({ t: +(0.8 + 1.5 * inv(i / N)).toFixed(3), pose: `u${i}` });
keyframes.push({ t: 2.3, pose: 'top' }, { t: 2.8, pose: 'top' });
for (let i = N - 1; i >= 1; i--) keyframes.push({ t: +(2.8 + 1.5 * inv(1 - i / N)).toFixed(3), pose: `u${i}` });
keyframes.push({ t: 4.3, pose: 'rest' }, { t: 5.0, pose: 'rest' });
B7.wrapAll(poses);
const ex = H.module_(meta, KB.contacts, poses, keyframes);
const Wr = L.fk(poses.rest, KB.contacts);
const mid = V.scale(V.add(Wr.elbow_r.p, Wr.wrist_l.p), 0.5);
const ballProp = G.rollingBall(Wr, 'elbow_r', 'wrist_l', [mid[0], RY, 0], { d: BALL_D, squash: SQ });
ex.props = ex.props.concat([ballProp]);
const ballAt = (W) => { const b = G.rollingBallAt(W, ballProp); return { c: b.c, r: b.r, rx: RX, ry: RY }; };
let fa = [1e9, -1e9], ballY = [1e9, -1e9], ballX = [1e9, -1e9], other = 1e9, line = 0;
const rep = H.loopReport(ex, { planted: KB.planted, probe: (W) => { const b = ballAt(W), g = Math.min(GA.shapeBallGap(W, b, 'forearm_r'), GA.shapeBallGap(W, b, 'forearm_l')); fa = [Math.min(fa[0], g), Math.max(fa[1], g)];
  const bot = b.c[1] - b.ry; ballY = [Math.min(ballY[0], bot), Math.max(ballY[1], bot)]; ballX = [Math.min(ballX[0], b.c[0]), Math.max(ballX[1], b.c[0])]; other = Math.min(other, GA.ballClear(W, b, { skip: /^(forearm|hand|thumb)_/ }).d); } });
const Wt = L.fk(poses.top, KB.contacts), set = H.setKin(ex);
const lineOf = (W) => 180 - V.angle(V.sub(W.knee_r.p, W.hip_r.p), V.sub(W.shoulder_r.p, W.hip_r.p));
const flexOf = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.hip_r.p, W.shoulder_r.p));
set('Hip extension', 'setup', `Hips bent ≈${Math.round(lineOf(Wr))}° short of straight`); set('Hip extension', 'peak', `≈${Math.round(lineOf(Wt))}° short of straight`);
set('Body line', 'setup', `Thighs ${A0}° forward`); set('Body line', 'peak', `Thighs ${A1}° forward, knee-hip-shoulder ≈ straight`);
set('Shoulder flexion', 'setup', `≈${Math.round(flexOf(Wr))}°`); set('Shoulder flexion', 'peak', `≈${Math.round(flexOf(Wt))}°`);
set('Ball', 'setup', `${BALL_D} cm ball under the forearms (gap ${fa[0].toFixed(1)} to ${fa[1].toFixed(1)} cm)`); set('Ball', 'peak', `Rolls ${(ballX[1] - ballX[0]).toFixed(0)} cm`);
set('Tempo', 'setup', 'Set 0.8 s'); set('Tempo', 'peak', '1.5 s out, 0.5 s hold, 1.5 s back');
const travel = V.len(V.sub(Wt.pelvis.p, Wr.pelvis.p));
ex.checks.measure = B7.meas('rootTravel', travel, 2);
console.log(`${ID}: wrote ${L.write(ex)} err ${err.toFixed(2)} YF ${YF}\n  ${JSON.stringify(rep)} forearmGap ${fa.map((v) => v.toFixed(2))} ballBottom ${ballY.map((v) => v.toFixed(2))} roll ${ballX.map(r1)} other ${other.toFixed(1)} travel ${travel.toFixed(1)}`);
if (rep.slide > 0.05 || rep.floor < -0.5) { console.error('FAIL: knees slide / floor'); process.exitCode = 1; }
if (Math.abs(ballY[0]) > 0.6 || Math.abs(ballY[1]) > 0.6) { console.error('FAIL: ball leaves the floor'); process.exitCode = 1; }
if (fa[0] < -2 || fa[1] > 2.5 || other < -1 || err > 1) { console.error('FAIL: forearms off the ball, body through it, or arm solve'); process.exitCode = 1; }
