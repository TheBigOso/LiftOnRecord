// Landmine Single Arm Shoulder Press Squat:
// standing tall, feet about shoulder width (toes out 12 degrees, planted), facing a landmine pivot on the floor;
// the right hand holds the end of the bar's sleeve in front of the right shoulder (neutral grip, one plate), left hand on
// the hip. Squat down with the bar end held at the shoulder (hips back, chest up, about 105 degrees of knee bend), drive up
// and press the bar end up and forward along its arc as the legs straighten (a single-arm landmine thruster), pause with
// the arm long, lower the bar back to the shoulder. The body comes from gear-g3-bars stance() with the pelvis dropped,
// moved back and pitched forward (legs fitted to the planted feet); the hand is solved onto the bar's sphere (216 cm about
// the pivot) at every key, the sleeve pointing at the pivot (gear-bars landmineObjective). Built on
// author-landmine-press.js. In the squat the bar end rides up to about chin height (elbow forward) as the hand follows the
// bar's arc down and back; a few in-between frames there keep the sleeve within 16 degrees of the shaft and the hand within
// 2.5 cm of the arc (looser than the presses). Authored right (the player mirrors).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b4-shoulders3');
const G = require('./families/gear-bars');
const X = require('./families/gear-g3-bars');
const meta = require('./meta/landmine-single-arm-shoulder-press-squat.json');

const ID = 'landmine-single-arm-shoulder-press-squat', ENV = (k, d) => +(process.env[k] ?? d);
const WIDTH = 36, DROP = ENV('DROP', 40), FWD = ENV('FWD', -22), PITCH = ENV('PITCH', -28);
function body(s) {
  const b = X.stance({ front: 'l', step: 0, width: WIDTH, drop: 3 + DROP * s, fwd: FWD * s, pitch: PITCH * s, toeOut: 12 });
  const p = b.pose;
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { rot: 0, latFlex: 0, flex: r1(2 - 5 * s) };
  p.ch.neck_c7 = { rot: 0, flex: r1(-2 + 4 * s) }; p.ch.head_c1 = { rot: 0, flex: r1(-2 + 6 * s) };
  const hh = H.handsOnHips(p); for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) p.ch[`${j}_l`] = clone(hh.ch[`${j}_l`]);
  return { pose: p, contacts: b.contacts };
}
const B0 = body(0), contacts = B0.contacts, W0 = L.fk(B0.pose, contacts), S0 = W0.shoulder_r.p;
const OFF = [ENV('HX', 18), -3, -5];
const H0 = V.add(S0, OFF);
const anchor = G.landmineAnchorFor(H0, { y: G.LM.pivotY, z: r1(H0[2] * 0.4) });
const toSphere = (P) => V.add(anchor, V.scale(V.norm(V.sub(P, anchor)), G.LM.R));
let guess = [[3.4, 23.3, 21.3, 139.4, -81.9, 24, -15], [60, 30, -40, 130, -80], [20, 40, -40, 120, 70]];
let worst = { grip: 0, kink: 0, dist: 0 };
const poses = {};
let last = null, RACK = null;
function solve(name, s, f) {
  const B = body(s), p = B.pose; p.ch.sc_r = { protract: r1(4 + 6 * f), elevate: r1(8 * f * f) };
  const Wp = L.fk(p, contacts), S = Wp.shoulder_r.p, u = V.norm(V.sub(Wp.neck_c7.p, Wp.pelvis.p)), fw = V.norm([u[1], -u[0], 0]);
  const rk = () => { const r = clone(p); for (const j of ['shoulder_r', 'elbow_r', 'wrist_r', 'sc_r']) r.ch[j] = clone(RACK.ch[j]); return G.handFrame(L.fk(r, contacts), 'r').p; };
  void rk; const a = toSphere(V.add(S, V.add(V.scale(fw, OFF[0] + ENV('SX', 4) * s), V.add(V.scale(u, OFF[1] + ENV('SY', 20) * s), [0, 0, OFF[2]])))), b = G.onSphere(anchor, G.LM.R, S, L.reach(10), [0.6, 1, -0.1]);
  const g = f > 0 ? G.sphereArc(anchor, G.LM.R, a, b, f) : a;
  const El = V.add(S, V.add(V.scale(u, -21), V.add(V.scale(fw, 7), [0, 0, 2])));
  const prev = last ? [last.ch.shoulder_r.plane, last.ch.shoulder_r.elev, last.ch.shoulder_r.axial, last.ch.elbow_r.flex, last.ch.wrist_r.pron] : null;
  const cont = (W, qq) => (prev ? [qq.ch.shoulder_r.plane, qq.ch.shoulder_r.elev, qq.ch.shoulder_r.axial, qq.ch.elbow_r.flex, qq.ch.wrist_r.pron].map((v, i) => L.wrap(v - prev[i]) * ENV('CW', 0.03)) : []);
  const q = G.armTo(p, g, { grip: 'handle', palm: [0.25, 0, -1], wDir: ENV('WD', 0.4), elbow: ENV('EW', 0) > 0 && f < 0.5 ? El : null, wElbow: ENV('EW', 0) * (1 - 2 * f), guesses: guess, extra: [G.landmineObjective(anchor, { w: ENV('LW', 5) }), cont], contacts });
  last = q;
  const e = q.__err; delete q.__err; delete q.__cost;
  const st = G.landmineState(L.fk(q, contacts), anchor);
  worst = { grip: Math.max(worst.grip, e), kink: Math.max(worst.kink, st.kink), dist: Math.max(worst.dist, Math.abs(st.err)) };
  guess = [G.guessOf(q)]; poses[name] = q; if (process.env.DBG) console.log(name, r1(e), r1(st.kink), r1(st.err), JSON.stringify(q.ch.shoulder_r), q.ch.elbow_r.flex, JSON.stringify(q.ch.wrist_r));
}
// [name, squat depth, press fraction]
const SEQ = [['st', 0, 0], ['d0', 0.12, 0], ['d1', 0.3, 0], ['d15', 0.5, 0], ['d2', 0.72, 0], ['bot', 1, 0], ['u1', 0.65, 0.12], ['u2', 0.3, 0.4], ['u3', 0.06, 0.75], ['top', 0, 1], ['l1', 0, 0.66], ['l2', 0, 0.33]];
// standing first; in the squat the racked arm keeps its standing channels (bar end at the shoulder, elbow down) and the
// hand target is that point pulled onto the bar's sphere
solve('st', 0, 0); RACK = clone(poses.st);
for (const [n, s, f] of SEQ.slice(1)) solve(n, s, f);
guess = [G.guessOf(poses.d0)]; last = poses.d0; solve('st', 0, 0);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
const lw = K.easeTimes([0.12, 0.3, 0.5, 0.72, 1], ph.lower.start, ph.lower.end), dr = K.easeTimes([0.25, 0.5, 0.75, 1], ph.drive.start, ph.drive.end), rt = K.easeTimes([1 / 3, 2 / 3, 1], ph.return.start, ph.return.end);
const kf = [{ t: 0, pose: 'st' }, { t: ph.lower.start, pose: 'st' }, { t: lw[0], pose: 'd0' }, { t: lw[1], pose: 'd1' }, { t: lw[2], pose: 'd15' }, { t: lw[3], pose: 'd2' }, { t: lw[4], pose: 'bot' }, { t: ph.bottom.end, pose: 'bot' },
  { t: dr[0], pose: 'u1' }, { t: dr[1], pose: 'u2' }, { t: dr[2], pose: 'u3' }, { t: dr[3], pose: 'top' }, { t: ph.lockout.end, pose: 'top' },
  { t: rt[0], pose: 'l1' }, { t: rt[1], pose: 'l2' }, { t: rt[2], pose: 'st' }, { t: D, pose: 'st' }];
const ex = H.module_(meta, contacts, poses, kf);
ex.props = G.landmineProps({ anchor });
let lm = { kink: 0, dist: 0, clear: { d: 1e9 } };
const rep = K.scanHeld(ex, [], { probe: (W, pz, t) => {
  const s = G.landmineState(W, anchor); lm.kink = Math.max(lm.kink, s.kink); lm.dist = Math.max(lm.dist, Math.abs(s.err));
  const cc = G.landmineClear(W, anchor); if (cc.d < lm.clear.d) lm.clear = { ...cc, d: r1(cc.d), t: +t.toFixed(2) };
} });
const Wb = L.fk(poses.bot, contacts), Wt = L.fk(poses.top, contacts), d = (v) => `≈${Math.round(v)}°`;
const knee = (W) => 180 - V.angle(V.sub(W.hip_r.p, W.knee_r.p), V.sub(W.ankle_r.p, W.knee_r.p)), trunk = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
const set = H.setKin(ex);
set('Stance width', 'setup', `${r1(W0.ankle_r.p[2] - W0.ankle_l.p[2])} cm, toes out 12°; pivot ${r1(anchor[0] - W0.ankle_r.p[0])} cm in front of the feet`); set('Stance width', 'peak', 'Unchanged (feet planted)');
set('Knee flexion', 'setup', d(knee(W0))); set('Knee flexion', 'peak', `${d(knee(Wb))} at the bottom`);
set('Trunk inclination', 'setup', d(trunk(W0))); set('Trunk inclination', 'peak', `${d(trunk(Wb))} forward at the bottom, bar end held at the shoulder`);
set('Shoulder elevation at lockout', 'setup', `${d(K.humElev(W0))} at the shoulder`); set('Shoulder elevation at lockout', 'peak', `${d(K.humElev(Wt))}, elbow ${d(K.elbowAng(Wt))}, arm long up and forward along the bar's arc`);
set('Free arm', 'setup', 'Left hand on the hip'); set('Free arm', 'peak', 'Unchanged');
set('Press timing', 'setup', 'Bar end rides from the shoulder up to about chin height in the squat'); set('Press timing', 'peak', 'Press starts as the legs drive and finishes as they straighten');
set('Tempo', 'setup', `${r1(ph.lower.end - ph.lower.start)} s down, ${r1(ph.bottom.end - ph.bottom.start)} s at the bottom`); set('Tempo', 'peak', `${r1(ph.drive.end - ph.drive.start)} s up and press, ${r1(ph.lockout.end - ph.lockout.start)} s lockout, ${r1(ph.return.end - ph.return.start)} s back to the shoulder`);
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(knee(Wb) - 6), max: Math.ceil(knee(Wb) + 8) };
console.log(`Landmine Single Arm Shoulder Press Squat: wrote ${L.write(ex)}\n  anchor ${anchor.map(r1)} worst ${JSON.stringify({ grip: r1(worst.grip), kink: r1(worst.kink), dist: r1(worst.dist) })} knee ${r1(knee(Wb))} trunk ${r1(trunk(Wb))}\n  loop ${JSON.stringify({ kink: r1(lm.kink), dist: r1(lm.dist), clear: lm.clear, floor: rep.floor, slide: rep.slide, jump: rep.jump, limits: rep.limits })}`);
const fails = [];
if (worst.grip > 0.8) fails.push(`hand off its target (${worst.grip} cm)`);
if (lm.dist > 2.5) fails.push(`hand off the bar's arc (${lm.dist.toFixed(1)} cm)`);
if (lm.kink > 16) fails.push(`sleeve not aligned with the shaft (${lm.kink.toFixed(1)} deg)`);
if (lm.clear.d < 0) fails.push(`bar into the body (${lm.clear.id} ${lm.clear.what} at ${lm.clear.t}s)`);
if (rep.slide > 0.05) fails.push('feet slide');
if (rep.floor < -0.5) fails.push('below the floor');
if (rep.jump.v > 4) fails.push(`channel jump ${rep.jump.v}`);
X.report(ID, fails);
