// Double Heel Lift Sit against Wall:
// a wall sit (back flat on the wall, thighs about level, shins vertical, feet hip width) with the hands resting on the
// thighs. Both heels lift together onto the balls of the feet and lower again, twice per loop, while the pelvis and back
// stay fixed on the wall. Each foot pivots about a fixed point under the ball of the foot (b4-calvesglutes ballPivot);
// the legs are IK driven with fitted channels, sampled every 0.1 s. Bilateral, body weight.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const B = require('./families/b7-24');
const meta = require('./meta/double-heel-lift-sit-against-wall.json');

const TOP = 26, D = meta.timeline.duration;
const WS = B.wallSit({ TOE: 5, HALF: 11, HIP: 88, KNEE: 88 }), contacts = WS.contacts;
const c1 = B.raiseCurve(TOP, { t0: 0.8, t1: 1.6, t2: 2.0, t3: 2.8 }), c2 = B.raiseCurve(TOP, { t0: 3.6, t1: 4.4, t2: 4.8, t3: 5.6 });
const poseAt = (t) => { const p = r1((c1(t) + c2(t)) * 10) / 10; return WS.at(p, p); };
const { poses, keyframes } = B.sampled(D, 0.1, poseAt, [0.8, 1.6, 2.0, 2.8, 3.6, 4.4, 4.8, 5.6]);
const ex = H.module_(meta, contacts, poses, keyframes);
const W0 = L.fk(poseAt(0), contacts), Wt = L.fk(poseAt(1.8), contacts);
const back = B.backOf(W0), wall = ex.props.find((p) => p.kind === 'wall'); wall.center = [r1(back.x - 0.3 - wall.size[0] / 2), 0, 0];
let drift = 0, heelMax = 0, backMin = 1e9; const heel0 = WS.ball.r.heelY(W0, 'r');
const rep = H.loopReport(ex, { probe: (W) => { drift = Math.max(drift, WS.ball.r.drift(W, 'r'), WS.ball.l.drift(W, 'l')); heelMax = Math.max(heelMax, WS.ball.r.heelY(W, 'r') - heel0); backMin = Math.min(backMin, B.backOf(W).x); } });
const set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}° (feet flat)`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}° with the heels up (the knees rise a little)`);
set('Ankle plantarflexion', 'setup', `≈${Math.round(-H.dorsiOf(W0, 'r'))}°`); set('Ankle plantarflexion', 'peak', `≈${Math.round(-H.dorsiOf(Wt, 'r'))}° (feet ${TOP}° heel-up)`);
set('Heel height', 'setup', '0 cm'); set('Heel height', 'peak', `≈${r1(heelMax)} cm`);
set('Back on the wall', 'setup', `Pelvis fixed, ${back.id} on the wall`); set('Back on the wall', 'peak', 'Unchanged; only the heels move');
set('Tempo', 'setup', 'Sit 0.8 s'); set('Tempo', 'peak', '0.8 s up, 0.4 s pause, 0.8 s down; two lifts per loop');
const pk = (() => { let m = 0; for (const k of keyframes) { const W = L.fk(poses[k.pose], contacts); m = Math.max(m, H.kneeOf(W, 'r'), H.kneeOf(W, 'l')); } return m; })();
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(pk - 3), max: Math.ceil(pk + 3) };
console.log(`Double Heel Lift Sit against Wall: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} drift ${drift.toFixed(3)} heel ${r1(heelMax)} wall ${wall.center[0]} (${back.id}) backMin ${r1(backMin)} knee ${r1(pk)} keys ${keyframes.length}`);
B.guard('double-heel-lift-sit-against-wall', Object.assign({ ex }, rep), [drift > 0.3 && `ball drift ${drift}`, heelMax < 3 && 'heels do not rise', backMin < back.x - 0.2 && 'back passes into the wall']);
