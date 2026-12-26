// Barbell Behind The Back Shrug:
// standing tall, feet hip width and planted (gear-g3-bars stance). A barbell held behind the body with an overhand grip
// (palms facing back, 52 cm between the bar grips), arms straight and a little behind the trunk, the bar just behind the
// buttocks and the top of the hamstrings. Lift the shoulders straight up toward the ears (the shoulder blades also draw
// back a little, as the bar behind pulls them), hold, lower to a full stretch. The bar height comes from the arm reach: at
// each key the bar sits where the straight arm meets the line 2 cm behind the buttocks; both arms are solved onto the bar
// (barbell.js armsOnBar, mirrored). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const K = require('./families/b4-shoulders3');
const X = require('./families/gear-g3-bars');
const meta = require('./meta/barbell-behind-the-back-shrug.json');
const ENV = (k, d) => +(process.env[k] ?? d);
const st = X.stance({ front: 'l', step: 0, width: 26, drop: 1, toeOut: 8 }), contacts = st.contacts, body = st.pose;
body.ch.neck_c7 = { rot: 0, flex: 0 }; body.ch.head_c1 = { rot: 0, flex: 0 };
const GW = ENV('GW', 52), W0 = L.fk(body, contacts);
const BACK = /^(?!(buttock_r|buttock_l|pelvis|thigh_r|thigh_l)$)/;
const clearAt = (W, x, y) => EQ.segmentClear(W, [x, y, -GW / 2 + 4], [x, y, GW / 2 - 4], EQ.BAR.shaftR, { skip: BACK }).d;
const xBack = (W, y) => { let x = W.pelvis.p[0]; for (let i = 0; i < 120 && clearAt(W, x, y) < 2; i++) x -= 0.5; return x; };
const REACH = (() => { const q = clone(body); q.ch.shoulder_r = { plane: -20, elev: 15, axial: 0 }; q.ch.elbow_r = { flex: 4 }; q.ch.wrist_r = { pron: 90, flex: 0, dev: 0 }; const W = L.fk(q, contacts); return V.len(V.sub(EQ.gripPoint(W, 'r', BB.GRIP).p, W.shoulder_r.p)) - ENV('RM', 2); })();
function barFor(W) { // highest bar point behind the body at the arm's reach
  const S = W.shoulder_r.p; let ya = S[1] - 75, yb = S[1] - 30;
  for (let i = 0; i < 30; i++) { const y = (ya + yb) / 2, g = [xBack(W, y), y, GW / 2]; if (V.len(V.sub(g, S)) > REACH) ya = y; else yb = y; }
  return [xBack(W, ya), ya, GW / 2];
}
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], poses = {};
let guess = [[-40, 15, 90, 5, 180], [-30, 20, 60, 5, 150], [-50, 10, 100, 5, 200]], worst = 0;
FS.forEach((f, i) => {
  const p = clone(body); p.ch.sc_r = { protract: r1(-4 - 6 * f), elevate: r1(ENV('EL', 26) * f) }; p.ch.sc_l = clone(p.ch.sc_r);
  const W = L.fk(p, contacts), g = barFor(W);
  const q = BB.armsOnBar(p, g, { palm: [-1, 0, 0], thumb: [0, 0, -1], dirW: 1, guesses: guess });
  const e = BB.gripErr(L.fk(q, contacts), { r: g, l: [g[0], g[1], -g[2]] }); worst = Math.max(worst, e); delete q.__cost;
  guess = [[q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial, q.ch.elbow_r.flex, q.ch.wrist_r.pron, q.ch.wrist_r.flex, q.ch.wrist_r.dev]];
  q.ik = clone(body.ik); poses[`p${i}`] = X.unwrapArms(q, i ? poses[`p${i - 1}`] : null);
});
const N = FS.length - 1, ph = (id) => meta.timeline.phases.find((pp) => pp.id === id), D = meta.timeline.duration;
const t0 = ph('raise').start, t1 = ph('raise').end, t2 = ph('hold').end, t3 = ph('lower').end;
const keyframes = [{ t: 0, pose: 'p0' }, ...K.easeTimes(FS, t0, t1).map((t, i) => ({ t, pose: `p${i}` })), { t: t2, pose: `p${N}` }, ...K.easeTimes(FS.slice(0, -1).map((x) => 1 - x).reverse(), t2, t3).map((t, i) => ({ t, pose: `p${N - 1 - i}` })), { t: D, pose: 'p0' }];
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [BB.barbellProp({ plateD: 45 })];
const sw = BB.sweep(ex, { planted: ['leg_r', 'leg_l'], skip: /^(hand|thumb|forearm)_/ });
const Wb = L.fk(poses.p0, contacts), Wt = L.fk(poses[`p${N}`], contacts), set = H.setKin(ex);
const rise = r1(Wt.shoulder_r.p[1] - Wb.shoulder_r.p[1]), ext = (W) => Math.round(V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p)));
set('Shoulder girdle elevation', 'setup', 'Shoulders relaxed, full stretch'); set('Shoulder girdle elevation', 'peak', `Shoulders ${rise} cm higher (shoulder blades up and a little back)`);
set('Arm position', 'setup', `Arms straight, ${ext(Wb)}° behind the trunk line, bar ${r1(Wb.pelvis.p[0] - EQ.barAt(Wb, BB.GRIP).c[0])} cm behind the pelvis, overhand, ${GW} cm grip`); set('Arm position', 'peak', `Arms stay straight (elbow ${Math.round(BB.elbowOf(Wt, 'r'))}°); grip width ${sw.width[0]}-${sw.width[1]} cm`);
set('Tempo', 'setup', `${t0} s set`); set('Tempo', 'peak', `${r1(t1 - t0)} s up, ${r1(t2 - t1)} s hold, ${r1(t3 - t2)} s down`);
const tf = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]); ex.checks.measure = { name: 'trunkFlexion', min: 0, max: Math.ceil(tf + 5) };
console.log(`Barbell Behind The Back Shrug: wrote ${L.write(ex)}\n  worst ${r1(worst)} reach ${r1(REACH)} bar ${EQ.barAt(Wb, BB.GRIP).c.map(r1)} -> ${EQ.barAt(Wt, BB.GRIP).c.map(r1)}\n  sweep ${JSON.stringify(sw)}`);
const fails = [];
if (worst > 0.6) fails.push(`hands off the bar ${r1(worst)}`);
if (sw.widthRange > 1.2) fails.push('grip width varies');
if (sw.barBody < -0.3) fails.push(`bar into the body ${JSON.stringify(sw.barBodyAt)}`);
if (sw.slide > 0.05 || sw.floor < -0.5) fails.push('feet slide or below the floor');
X.report(meta.exercise.id, fails);
