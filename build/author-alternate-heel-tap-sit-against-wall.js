// Alternate Heel Tap Sit against Wall:
// a wall sit (back flat on the wall, thighs about level, shins vertical, feet hip width, hands resting on the thighs).
// One heel at a time lifts high onto the ball of the foot and taps back down: right, left, right, left per loop, while
// the pelvis and back stay fixed on the wall and the other foot stays flat. Each foot pivots about a fixed point under
// the ball of the foot (b4-calvesglutes ballPivot); the legs are IK driven with fitted channels, sampled every 0.1 s.
// Both sides are in the loop (authored bilateral).
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const B = require('./families/b7-24');
const meta = require('./meta/alternate-heel-tap-sit-against-wall.json');

const TOP = 26, D = meta.timeline.duration;
const WS = B.wallSit({ TOE: 5, HALF: 11, HIP: 88, KNEE: 88 }), contacts = WS.contacts;
const tap = (t0) => B.raiseCurve(TOP, { t0, t1: t0 + 0.35, t2: t0 + 0.5, t3: t0 + 0.9 });
const R1 = tap(0.6), L1 = tap(1.8), R2 = tap(3.0), L2 = tap(3.9);
const poseAt = (t) => WS.at(r1((R1(t) + R2(t)) * 10) / 10, r1((L1(t) + L2(t)) * 10) / 10);
const extra = [0.6, 1.8, 3.0, 3.9].flatMap((a) => [a, a + 0.35, a + 0.5, a + 0.9]);
const { poses, keyframes } = B.sampled(D, 0.1, poseAt, extra);
const ex = H.module_(meta, contacts, poses, keyframes);
const W0 = L.fk(poseAt(0), contacts), Wt = L.fk(poseAt(1.05), contacts);
const back = B.backOf(W0), wall = ex.props.find((p) => p.kind === 'wall'); wall.center = [r1(back.x - 0.3 - wall.size[0] / 2), 0, 0];
let drift = 0, heelMax = 0, backMin = 1e9; const heel0 = WS.ball.r.heelY(W0, 'r');
const rep = H.loopReport(ex, { probe: (W) => { drift = Math.max(drift, WS.ball.r.drift(W, 'r'), WS.ball.l.drift(W, 'l')); heelMax = Math.max(heelMax, WS.ball.r.heelY(W, 'r') - heel0); backMin = Math.min(backMin, B.backOf(W).x); } });
const set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}° (feet flat)`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}° on the lifting side`);
set('Ankle plantarflexion', 'setup', `≈${Math.round(-H.dorsiOf(W0, 'r'))}°`); set('Ankle plantarflexion', 'peak', `≈${Math.round(-H.dorsiOf(Wt, 'r'))}° on the lifting side (foot ${TOP}° heel-up)`);
set('Heel height', 'setup', '0 cm'); set('Heel height', 'peak', `≈${r1(heelMax)} cm, one heel at a time`);
set('Back on the wall', 'setup', `Pelvis fixed, ${back.id} on the wall`); set('Back on the wall', 'peak', 'Unchanged; only the working heel moves');
set('Tempo', 'setup', 'Sit 0.6 s'); set('Tempo', 'peak', 'About 0.35 s up, 0.15 s pause, 0.4 s down per tap; right, left, right, left');
const pk = (() => { let m = 0; for (const k of keyframes) { const W = L.fk(poses[k.pose], contacts); m = Math.max(m, H.kneeOf(W, 'r'), H.kneeOf(W, 'l')); } return m; })();
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(pk - 3), max: Math.ceil(pk + 3) };
console.log(`Alternate Heel Tap Sit against Wall: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} drift ${drift.toFixed(3)} heel ${r1(heelMax)} wall ${wall.center[0]} backMin ${r1(backMin)} knee ${r1(pk)} keys ${keyframes.length}`);
B.guard('alternate-heel-tap-sit-against-wall', Object.assign({ ex }, rep), [drift > 0.3 && `ball drift ${drift}`, heelMax < 3 && 'heels do not rise', backMin < back.x - 0.2 && 'back passes into the wall']);
