// Standing Floor Tibialis Raise Wall Supported:
// stand tall on the floor facing a wall, feet hip width, fingertips resting on the wall at chest height for
// balance (planted hand contacts, elbows soft). The weight shifts a touch back onto the heels and the toes and balls of both
// feet pull up toward the shins (ankle dorsiflexion), hold, and lower slowly. Each foot turns about a point under the
// heel with the lowest point of the foot shape kept on the floor (b7-24 heelPivot). Built like author-standing-calf-raise.js
// with the pivot at the heel. Bilateral, body weight.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const B = require('./families/b7-24');
const meta = require('./meta/standing-floor-tibialis-raise-wall-supported.json');

const TOE = 5, HALF = 9.5, TOP = -26, D = meta.timeline.duration;
const yaw = (s) => (s === 'r' ? -TOE : TOE);
const st = L.POSES.standing({ stance: HALF, toeOut: TOE }).pose;
const contacts = ['r', 'l'].map((s) => H.legC(s, { rot: H.footQ(0, yaw(s)) })).concat([H.wallHand('r'), H.wallHand('l')]);
const legOnly = contacts.slice(0, 2);
const piv = { r: B.heelPivot([0, L.ANKLE_H, HALF], yaw('r')), l: B.heelPivot([0, L.ANKLE_H, -HALF], yaw('l')) };
let HAND = null;
const memo = new Map();
function pitchPose(pitch) {
  const k = pitch.toFixed(1); if (memo.has(k)) return clone(memo.get(k));
  const p = clone(st), f = pitch / TOP;
  p.ik = {}; for (const s of ['r', 'l']) p.ik[`leg_${s}`] = { target: piv[s].ankleFor(pitch), weight: 1, handRot: piv[s].rotFor(pitch) };
  // the hips shift back a little over the heels as the toes come up
  p.root.pos = [r1((-3.0 * f) * 10) / 10, 90, 0]; p.root.rot = { pitch: r1(1.0 * f) };
  Object.assign(p.ch, { spine_l5: { rot: 0, flex: 0, latFlex: 0 }, spine_t12: { rot: 0, flex: r1(-1 * f), latFlex: 0 }, spine_t6: { rot: 0, flex: 0, latFlex: 0 } });
  p.ch.neck_c7 = { rot: 0, flex: r1(-0.5 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(-0.5 * f) };
  B.rootFor(p, legOnly, 4);
  let q = B.legsTo(p, contacts, { toe: TOE });
  q.ch.sc_r = { protract: 5, elevate: 0 }; q.ch.sc_l = { protract: 5, elevate: 0 };
  if (HAND) for (const s of ['r', 'l']) { q = H.fitArm(q, s, contacts.find((c) => c.id === `arm_${s}`), HAND[s], H.WALL_ARM_GUESS(s)); delete q.__cost; q.ik[`arm_${s}`] = { target: HAND[s].slice(), weight: 1 }; }
  memo.set(k, clone(q));
  return q;
}
{ const W = L.fk(pitchPose(0), legOnly), S = W.shoulder_r.p; HAND = H.wallHandTargets(S, { flex: 55, drop: 16, inset: 3 }); memo.clear(); }
const poseAt = (t) => pitchPose(r1(B.raiseCurve(TOP, { t0: 0.6, t1: 1.6, t2: 2.2, t3: 3.8 })(t) * 10) / 10);
const { poses, keyframes } = B.sampled(D, 0.1, poseAt, [0.6, 1.6, 2.2, 3.8]);
const ex = H.module_(meta, contacts, poses, keyframes);
const WALL_X = H.wallFaceX(poseAt(0), contacts);
const wall = ex.props.find((p) => p.kind === 'wall'); wall.center = [r1(WALL_X + wall.size[0] / 2), 0, 0];
const W0 = L.fk(poseAt(0), contacts), Wt = L.fk(poseAt(1.9), contacts);
let toeLift = 0, dorsi = [99, -99]; const toe0 = W0.toe_r.p[1];
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'], probe: (W) => { toeLift = Math.max(toeLift, W.toe_r.p[1] - toe0); const d = H.dorsiOf(W, 'r'); dorsi = [Math.min(dorsi[0], d), Math.max(dorsi[1], d)]; } });
const set = H.setKin(ex);
set('Ankle dorsiflexion', 'setup', `≈${Math.round(H.dorsiOf(W0, 'r'))}° (feet flat)`); set('Ankle dorsiflexion', 'peak', `≈${Math.round(H.dorsiOf(Wt, 'r'))}° (feet ${-TOP}° toes-up, heels down)`);
set('Toe lift', 'setup', '0 cm'); set('Toe lift', 'peak', `Toe joint ≈${r1(toeLift)} cm off the floor`);
set('Body', 'setup', `Tall, fingertips on the wall, knees ≈${Math.round(H.kneeOf(W0, 'r'))}°`); set('Body', 'peak', `Hips about ${r1(W0.pelvis.p[0] - Wt.pelvis.p[0])} cm back over the heels`);
set('Tempo', 'setup', 'Stand 0.6 s'); set('Tempo', 'peak', '1 s up, 0.6 s hold, 1.6 s down, 0.2 s rest');
const travel = V.len(V.sub(Wt.pelvis.p, W0.pelvis.p));
ex.checks.measure = { name: 'rootTravel', min: Math.max(0, Math.floor(travel - 2)), max: Math.ceil(travel + 2) };
console.log(`Standing Floor Tibialis Raise Wall Supported: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} toeLift ${r1(toeLift)} dorsi ${dorsi.map(r1)} wall ${wall.center[0]} travel ${r1(travel)} keys ${keyframes.length}`);
B.guard('standing-floor-tibialis-raise-wall-supported', Object.assign({ ex }, rep), [rep.slide > 0.05 && `hand slides ${rep.slide}`, dorsi[1] > 34 && `ankle past dorsiflexion limit ${dorsi[1]}`, toeLift < 4 && 'toes barely lift']);
