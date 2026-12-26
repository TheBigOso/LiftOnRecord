// Stability Ball Kneeling Rollout to Wall:
// kneeling on a mat facing a wall (knees planted, toes tucked), a 55 cm
// stability ball pinned against the wall at chest height by both forearms (forearms vertical, little-finger side on the
// ball). Brace and roll the ball up the wall: the arms rise overhead and the body leans in toward the wall in one line
// from the knees to the shoulders (an anti-extension rollout against the wall); pause, then roll it back down. The ball
// keeps touching the wall (its centre stays the same distance from it). Bilateral.
// Gear: the rolling ball of src/gear/g3attach-balls.js, mounted between the right elbow and the left wrist. Kneeling base:
// build/families/b7-16.js kneelBase (b5-misc tallKneel).
const B7 = require('./families/b7-16');
const { L, H, G } = B7;
const { V, R, r1, clone } = L;
const GA = require('./families/gear-attach');
const ID = 'stability-ball-kneeling-rollout-to-wall';
const meta = G.meta({
  id: ID, name: 'Stability Ball Kneeling Rollout to Wall', url: '', refTitle: 'Stability Ball Kneeling Rollout to Wall',
  aliases: ['Kneeling wall ball rollout', 'Swiss ball wall roll-up on knees', 'Stability ball wall rollout'], bodyPart: 'Waist', secondary: ['Shoulders', 'Back'], equipment: ['Stability ball', 'Wall', 'Mat'],
  mechanics: 'Compound (anti-extension core)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Beginner',
  muscles: { target: ['core', ...G.both('obliques')], synergist: [...G.both('serratus'), ...G.both('lats'), ...G.both('ant_deltoid')], stabilizer: [...G.both('glute_max'), ...G.both('upper_traps'), ...G.both('triceps')], lengthened: [] },
  notes: { core: 'Rectus abdominis keeps the ribs down as the arms rise and the body leans in (rollout pattern; Escamilla 2006).', obliques_r: 'Brace the trunk (Escamilla 2006).', obliques_l: 'Brace the trunk (Escamilla 2006).', serratus_r: 'Protracts and upwardly rotates the shoulder blade as the ball rolls up (Ekstrom 2003).', serratus_l: 'Protracts and upwardly rotates the shoulder blade as the ball rolls up (Ekstrom 2003).', lats_r: 'Control the arms overhead and pull the ball back down (clinical opinion).', lats_l: 'Control the arms overhead and pull the ball back down (clinical opinion).', ant_deltoid_r: 'Raise the arms (clinical opinion).', ant_deltoid_l: 'Raise the arms (clinical opinion).', glute_max_r: 'Keeps the hips in line (clinical opinion).', glute_max_l: 'Keeps the hips in line (clinical opinion).', upper_traps_r: 'Assist upward rotation (clinical opinion).', upper_traps_l: 'Assist upward rotation (clinical opinion).', triceps_r: 'Press the forearms into the ball (clinical opinion).', triceps_l: 'Press the forearms into the ball (clinical opinion).' },
  breathing: { pattern: 'Exhale as the ball rolls up, inhale as it rolls down.', cadence: 'About 1.5 s up, 0.5 s hold, 1.5 s down' },
  rx: { reps: '10-12', tempo: '1.5-0.5-1.5-0', progression: 'Kneel further from the wall' },
  phases: [
    { id: 'setup', label: 'Forearms on the ball', end: 0.8, cue: 'Kneel facing the wall, ball pinned at chest height by the forearms, abs braced.', w: 0.25 },
    { id: 'up', label: 'Roll up', end: 2.3, breath: 'exhale', cue: 'Breathe out and roll the ball up the wall, leaning in with the body in one line.', w: 1 },
    { id: 'hold', label: 'Hold', end: 2.8, cue: 'Ribs down, glutes on; no arch.', w: 1 },
    { id: 'down', label: 'Roll down', end: 4.3, breath: 'inhale', cue: 'Breathe in and roll the ball back down, keeping the pressure on.', w: 0.3 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Keep the ball pinned; repeat.', w: 0.25 },
  ],
  mistakes: [['Arching the low back', 'Keep the ribs down and the hips in line.'], ['Bending at the hips', 'Lean in from the knees as one unit.'], ['Shrugging', 'Reach up without lifting the shoulders to the ears.'], ['Losing pressure on the ball', 'Keep pushing into the ball.']],
  kin: [['Shoulder flexion', 'Arms rise from about chest height to overhead (standard coaching)', []], ['Body line', 'Knees, hips and shoulders in one line leaning toward the wall (clinical opinion)', []], ['Serratus', 'Arm elevation with protraction targets the serratus anterior (Ekstrom 2003)', ['ekstrom2003']], ['Ball', 'Rolls up the wall, centre a constant distance from it (standard technique)', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Use a ball rated for exercise, inflated firm.', 'Shoulder pinching overhead: stop lower.'], modify: ['Pad the knees.'], regressions: ['Standing serratus wall slide on a ball.'], progressions: ['Kneel further back.', 'Floor ball rollout on the knees.'] },
  act: { core: [0.2, 0.65], obliques_r: [0.15, 0.45], obliques_l: [0.15, 0.45], serratus_r: [0.15, 0.6], serratus_l: [0.15, 0.6], lats_r: [0.1, 0.35], lats_l: [0.1, 0.35], ant_deltoid_r: [0.1, 0.4], ant_deltoid_l: [0.1, 0.4], glute_max_r: [0.1, 0.3], glute_max_l: [0.1, 0.3], upper_traps_r: [0.1, 0.3], upper_traps_l: [0.1, 0.3], triceps_r: [0.1, 0.2], triceps_l: [0.1, 0.2] },
  props: [{ id: 'mat', kind: 'mat', center: [10, 0, 0], size: [150, 0.6, 80] }],
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.8, to: 2.3, label: 'Roll up the wall' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});
const BALL_D = 55, SQ = 0.0, RB = BALL_D / 2, ZW = 8.5, FR = 3.3, UA = L.UA;
const KB = B7.kneelBase();
const T0 = 80, T1 = 142, HF0 = 12, HF1 = 2, A0 = 14;
const elbowFor = (p, th) => { const S = L.fk(p).shoulder_r.p, u = Math.sqrt(UA * UA - (S[2] - ZW) ** 2); return [S[0] + u * Math.sin(th * R.DEG), S[1] - u * Math.cos(th * R.DEG), ZW]; };
// wall line: elbows XF at the start (thighs about vertical)
const XF = r1(elbowFor(KB.body(A0, HF0), T0)[0]);
const bodyFor = (th, hf) => { let a = -5, b = 60; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (elbowFor(KB.body(m, hf), th)[0] < XF) a = m; else b = m; } return { p: KB.body((a + b) / 2, hf), a: (a + b) / 2 }; };
let guess = { plane: 88, elev: 70, axial: -88, elbow: 110 }, Ahist = [];
function poseAt(f) {
  const th = T0 + (T1 - T0) * f, hf = HF0 + (HF1 - HF0) * f;
  const sc = { protract: r1(6 + 8 * f), elevate: r1(2 + 12 * f) };
  const bf = (() => { let a = -5, b = 60; const mk = (m) => { const q = KB.body(m, hf); q.ch.sc_r = clone(sc); q.ch.sc_l = clone(sc); return q; }; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (elbowFor(mk(m), th)[0] < XF) a = m; else b = m; } return { p: mk((a + b) / 2), a: (a + b) / 2 }; })();
  const p = bf.p; Ahist.push(bf.a);
  p.ch.neck_c7 = { rot: 0, flex: r1(-4 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(-4 * f) };
  const E = elbowFor(p, th);
  const q = B7.armByJoints(p, (W) => [(W.elbow_r.p[0] - E[0]) * 3, (W.elbow_r.p[1] - E[1]) * 3, (W.elbow_r.p[2] - ZW) * 3, (W.wrist_r.p[0] - XF - 1.5) * 3, (W.wrist_r.p[2] - ZW) * 3], guess);
  guess = { plane: q.ch.shoulder_r.plane, elev: q.ch.shoulder_r.elev, axial: q.ch.shoulder_r.axial, elbow: q.ch.elbow_r.flex };
  return q;
}
const smp = []; const N = 10; for (let i = 0; i <= N; i++) smp.push(i / N);
const P = smp.map((f) => poseAt(f));
if (process.env.DBG) P.forEach((p, i) => console.log(i, p.__err.toFixed(2), JSON.stringify(p.ch.shoulder_r), p.ch.elbow_r.flex, Ahist[i] && Ahist[i].toFixed(1)));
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
const BX = r1(mid[0] + Math.sqrt(RB * RB - ZW * ZW) + FR), WALL = r1(BX + RB);
const ballProp = G.rollingBall(Wr, 'elbow_r', 'wrist_l', [BX, mid[1], 0], { d: BALL_D, squash: SQ });
ex.props = ex.props.concat([ballProp, { id: 'wall', kind: 'wall', center: [r1(WALL + 5), 0, 0], size: [10, 240, 300] }]);
const ballAt = (W) => { const b = G.rollingBallAt(W, ballProp); return { c: b.c, r: b.r, rx: RB, ry: RB }; };
let fa = [1e9, -1e9], ballY = [1e9, -1e9], ballX = [1e9, -1e9], other = 1e9, line = 0;
const rep = H.loopReport(ex, { planted: KB.planted, probe: (W) => { const b = ballAt(W), g = Math.min(GA.shapeBallGap(W, b, 'forearm_r'), GA.shapeBallGap(W, b, 'forearm_l')); fa = [Math.min(fa[0], g), Math.max(fa[1], g)];
  const wx = WALL - (b.c[0] + RB); ballY = [Math.min(ballY[0], wx), Math.max(ballY[1], wx)]; ballX = [Math.min(ballX[0], b.c[1]), Math.max(ballX[1], b.c[1])]; other = Math.min(other, GA.ballClear(W, b, { skip: /^(forearm|hand|thumb)_/ }).d); } });
const Wt = L.fk(poses.top, KB.contacts), set = H.setKin(ex);
const lineOf = (W) => 180 - V.angle(V.sub(W.knee_r.p, W.hip_r.p), V.sub(W.shoulder_r.p, W.hip_r.p));
const flexOf = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.hip_r.p, W.shoulder_r.p));
set('Shoulder flexion', 'setup', `≈${Math.round(flexOf(Wr))}°`); set('Shoulder flexion', 'peak', `≈${Math.round(flexOf(Wt))}°`);
set('Body line', 'setup', `Thighs ${Math.round(Ahist[0])}° forward, hips ${HF0}° bent`); set('Body line', 'peak', `Thighs ${Math.round(Math.max(...Ahist))}° toward the wall, ${Math.round(lineOf(Wt))}° off straight`);
set('Serratus', 'setup', `Shoulder blades protracted ${poses.rest.ch.sc_r.protract}°`); set('Serratus', 'peak', `${poses.top.ch.sc_r.protract}°, elevated ${poses.top.ch.sc_r.elevate}°`);
set('Ball', 'setup', `${BALL_D} cm ball between the forearms and the wall (gap ${fa[0].toFixed(1)} to ${fa[1].toFixed(1)} cm)`); set('Ball', 'peak', `Rolls ${(ballX[1] - ballX[0]).toFixed(0)} cm up the wall`);
set('Tempo', 'setup', 'Set 0.8 s'); set('Tempo', 'peak', '1.5 s out, 0.5 s hold, 1.5 s back');
const travel = V.len(V.sub(Wt.pelvis.p, Wr.pelvis.p));
ex.checks.measure = B7.meas('rootTravel', travel, 2);
console.log(`${ID}: wrote ${L.write(ex)} err ${err.toFixed(2)} XF ${XF} wall ${WALL}\n  ${JSON.stringify(rep)} forearmGap ${fa.map((v) => v.toFixed(2))} wallGap ${ballY.map((v) => v.toFixed(2))} roll ${ballX.map(r1)} other ${other.toFixed(1)} travel ${travel.toFixed(1)}`);
if (rep.slide > 0.05 || rep.floor < -0.5) { console.error('FAIL: knees slide / floor'); process.exitCode = 1; }
if (Math.abs(ballY[0]) > 0.6 || Math.abs(ballY[1]) > 0.6) { console.error('FAIL: ball leaves the wall'); process.exitCode = 1; }
if (fa[0] < -2 || fa[1] > 2.5 || other < -1 || err > 1) { console.error('FAIL: forearms off the ball, body through it, or arm solve'); process.exitCode = 1; }
