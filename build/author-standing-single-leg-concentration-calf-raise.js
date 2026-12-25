// Standing Single Leg Concentration Calf Raise:
// a slow single-leg calf raise with a hard squeeze at the top. Stand on the right foot with the left foot hooked
// lightly behind the right ankle, left fingertips on a wall for balance (planted hand contact), right hand on the hip.
// Rise slowly onto the ball of the foot (1.2 s), squeeze for 2 s, lower over 2.4 s. The right foot pivots about a fixed
// point under the ball of the foot (b4-calvesglutes ballPivot), as author-one-leg-floor-calf-raise.js; the free leg is FK
// (b4-calvesglutes legTo) with its ankle kept behind the standing ankle. Authored on the right side.
const L = require('./lib');
const { R, V, r1, clone, rig } = L;
const H = require('./families/hips');
const F = require('./families/b4-calvesglutes');
const EQ = require('./families/equip');
const meta = require('./meta/standing-single-leg-concentration-calf-raise.json');

const TOE = 5, HALF = 9.5, PITCH_TOP = 34, ROOT_Z = 5.5;
const st = L.POSES.standing({ stance: HALF, toeOut: TOE }).pose;
const contacts = [H.legC('r', { rot: H.footQ(0, -TOE) }), H.wallHand('l')];
const legOnly = contacts.slice(0, 1);
const ball = F.ballPivot([0, L.ANKLE_H, HALF], -TOE);
let HAND = null;
function poseAt(pitch) {
  const p = clone(st), f = pitch / PITCH_TOP;
  p.ik = { leg_r: { target: ball.ankleFor(pitch), weight: 1, handRot: ball.rotFor(pitch) } };
  p.root.pos = [r1((p.ik.leg_r.target[0] + 2.5 * f) * 10) / 10, 90, ROOT_Z]; p.root.rot = { pitch: r1(-1.5 * f), roll: 0 };
  Object.assign(p.ch, { spine_l5: { rot: 0, flex: 0, latFlex: 0 }, spine_t12: { rot: 0, flex: 0, latFlex: 0 }, spine_t6: { rot: 0, flex: 0, latFlex: 0 } });
  p.ch.neck_c7 = { rot: 0, flex: r1(0.6 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(0.7 * f) };
  p.ch.hip_l = { flex: 8, abd: -4, rot: 0 }; p.ch.knee_l = { flex: 40 }; p.ch.ankle_l = { dorsi: -20 };
  let a = 70, b = 110;
  for (let i = 0; i < 50; i++) { const y = (a + b) / 2; p.root.pos[1] = y; if (H.kneeOf(L.fk(p, legOnly), 'r') > 4) a = y; else b = y; }
  p.root.pos[1] = +((a + b) / 2).toFixed(2);
  let q = H.fitLeg(p, 'r', contacts[0], p.ik.leg_r.target, { handRot: p.ik.leg_r.handRot, rot: -TOE }); delete q.__cost;
  // free leg: the left ankle tucked behind the right ankle, a little above it (the foot hooked lightly behind the heel)
  const W = L.fk(q, legOnly), Ar = W.ankle_r.p;
  q = F.legTo(q, 'l', { ankle: [Ar[0] - 11, Ar[1] + 13, Ar[2] - 9] }); delete q.__cost;
  q.ch.ankle_l = { dorsi: -15 };
  q = H.handsOnHips(q);
  q.ch.sc_l = { protract: 6, elevate: 2 };
  if (HAND) { q = H.fitArm(q, 'l', contacts[1], HAND, H.WALL_ARM_GUESS('l')); delete q.__cost; q.ik.arm_l = { target: HAND.slice(), weight: 1 }; }
  for (const j of ['hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l']) for (const c in q.ch[j]) q.ch[j][c] = r1(L.wrap(q.ch[j][c]));
  return q;
}
{ const W = L.fk(poseAt(0), legOnly), Sl = W.shoulder_l.p; HAND = H.wallHandTargets([Sl[0], Sl[1], -Sl[2]], { flex: 40, drop: 14, inset: 3 }).l; }
const N = 10, poses = {};
for (let i = 0; i <= N; i++) poses[`p${i}`] = poseAt(r1(PITCH_TOP * i / N));
poses.top2 = poseAt(PITCH_TOP + 0.6);
const WALL_X = H.wallFaceX(poses.p0, contacts.concat([H.wallHand('r')]));
const keyframes = F.raiseKeys(N, { start: 0.8, rise: [0.8, 2.0], hold: 3.0, lower: [4.0, 6.4], end: 7.0 });
F.wrapAll(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const wall = ex.props.find((p) => p.kind === 'wall');
{ const Wl = L.fk(poses.p0, contacts), g = R.shapeWorld(Wl, rig.shapes.find((x) => x.id === 'hand_l')); wall.center = [r1(g.c[0] + Math.hypot(g.axes[0][0], g.axes[1][0], g.axes[2][0]) + wall.size[0] / 2), 0, 0]; }
let ballDrift = 0, heelMax = 0, legGap = 1e9;
const heel0 = ball.heelY(L.fk(poses.p0, contacts), 'r');
const gapIds = { a: ['foot_l', 'shank_l', 'calf_l'], b: ['shank_r', 'calf_r', 'foot_r'] };
const rep = H.loopReport(ex, { planted: ['arm_l'], probe: (W) => { ballDrift = Math.max(ballDrift, ball.drift(W, 'r')); heelMax = Math.max(heelMax, ball.heelY(W, 'r') - heel0); } });
for (const n of Object.keys(poses)) { const W = L.fk(poses[n], contacts); for (const a of gapIds.a) { const g = R.shapeWorld(W, rig.shapes.find((x) => x.id === a)); const c = g.kind === 'capsule' ? V.scale(V.add(g.a, g.b), 0.5) : g.c; for (const b of gapIds.b) legGap = Math.min(legGap, EQ.pointShape(W, c, b)); } }
const W0 = L.fk(poses.p0, contacts), Wt = L.fk(poses[`p${N}`], contacts);
const set = H.setKin(ex);
set('Ankle plantarflexion', 'setup', `≈${Math.round(-H.dorsiOf(W0, 'r'))}° (foot flat)`); set('Ankle plantarflexion', 'peak', `≈${Math.round(-H.dorsiOf(Wt, 'r'))}° (foot ${PITCH_TOP}° heel-up)`);
set('Heel height', 'setup', '0 cm (heel down)'); set('Heel height', 'peak', `≈${r1(heelMax)} cm`);
set('Knee', 'setup', `Standing knee ≈${Math.round(H.kneeOf(W0, 'r'))}°, free knee ≈${Math.round(H.kneeOf(W0, 'l'))}° (foot behind the standing ankle)`); set('Knee', 'peak', `Standing knee ≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Support', 'setup', 'Left fingertips on the wall, right hand on the hip'); set('Support', 'peak', 'Unchanged; the wall hand stays planted');
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '1.2 s up, 2 s squeeze, 2.4 s down, 0.6 s reset');
const travel = V.len(V.sub(Wt.pelvis.p, W0.pelvis.p));
ex.checks.measure = { name: 'rootTravel', min: Math.floor(travel - 2), max: Math.ceil(travel + 2) };
console.log(`Standing Single Leg Concentration Calf Raise: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} ballDrift ${ballDrift.toFixed(3)} heelRise ${r1(heelMax)} travel ${r1(travel)} legGap(centre) ${r1(legGap)} wall ${wall.center[0]}`);
if (rep.slide > 0.05) { console.error('FAIL: planted hand slides'); process.exitCode = 1; }
if (ballDrift > 0.05) { console.error('FAIL: ball of the foot slides'); process.exitCode = 1; }
