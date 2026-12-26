// Landmine Shoulder To Shoulder Press:
// standing tall, feet about shoulder width and planted, facing a
// landmine pivot on the floor; both hands hold the end of the bar's sleeve (right hand at the end, left hand just behind
// it, one plate on the sleeve). From arms extended up and forward over the midline, the bar end is lowered in an arc to
// the front of the right shoulder, pressed back up and over to the top, lowered to the front of the left shoulder and
// pressed back up (a "rainbow" press). The chest turns a little toward each shoulder; the hips stay square. The hands ride
// the bar's sphere about the pivot, the sleeve points at the pivot. Built from author-landmine-180.js (gear-g3-bars two-hand
// sleeve grip), b7-12.
const L = require('./lib');
const { V, R, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b4-shoulders3');
const G = require('./families/gear-bars');
const X = require('./families/gear-g3-bars');
const EQ = require('./families/equip');
const meta = require('./meta/landmine-shoulder-to-shoulder-press.json');

const ID = 'landmine-shoulder-to-shoulder-press', ENV = (k, d) => +(process.env[k] ?? d);
const GAP = ENV('GAP', 8);                                         // left grip point this far down the sleeve from the right one
const base = X.stance({ front: 'l', step: 0, width: ENV('W', 40), drop: 3, toeOut: 10 });
const P0 = base.pose;
const W0 = L.fk(P0, base.contacts);
// the pivot is placed so the bar end reaches the front of the shoulders at shoulder height; the top is the point of the
// bar's sphere over the midline CY cm above the shoulders (arms nearly straight, up and forward)
const S0 = W0.shoulder_r.p;
const anchor = G.landmineAnchorFor([r1(S0[0] + ENV('SX', 20)), r1(S0[1] + ENV('SY', -4)), 0], { y: G.LM.pivotY, z: 0 });
const onSphere = (y, z) => [anchor[0] - Math.sqrt(G.LM.R ** 2 - (y - anchor[1]) ** 2 - (z - anchor[2]) ** 2), y, z];
const C = onSphere(r1(S0[1] + ENV('CY', 28)), 0).map(r1);
const sideAt = (s) => onSphere(S0[1] + ENV('SY', -4), s * ENV('SZ', 15));
const SIDE = { r: sideAt(1), l: sideAt(-1) };
const ROT = ENV('ROT', 14), YAW = ENV('YAW', 2), BEND = ENV('BEND', -3);
function trunk(k, s) { // k 0..1 toward side s (+1 right, -1 left)
  const p = clone(P0), r = s * ROT * k;
  p.root.rot = { yaw: r1(-s * YAW * k), pitch: r1(BEND * 0.4 * k) };
  p.ch.spine_l5 = { rot: r1(r * 0.15), flex: r1(BEND * 0.3 * k), latFlex: r1(s * 4 * k) }; p.ch.spine_t12 = { rot: r1(r * 0.4), flex: r1(BEND * 0.3 * k), latFlex: r1(s * 3 * k) }; p.ch.spine_t6 = { rot: r1(r * 0.45), flex: 0, latFlex: 0 };
  p.ch.neck_c7 = { rot: r1(-r * 0.3), flex: r1(4 * k) }; p.ch.head_c1 = { rot: r1(-r * 0.2), flex: r1(4 * k) };
  p.ch.sc_r = { protract: 8, elevate: 2 }; p.ch.sc_l = { protract: 8, elevate: 2 };
  return p;
}
const GD = [[30, 80, 0, 10, 0], [60, 70, -30, 10, 90], [20, 60, 30, 5, -60], [0, 45, 0, 10, 0], [10, 40, 20, 10, 60], [40, 55, 10, 20, -30], [100, 60, 40, 20, 0], [120, 60, 60, 10, 30]];
let gR = GD.slice(), gL = GD.slice();
const poses = {}, err = [];
function solveAt(name, k, s) {
  const p = trunk(k, s), tip = k === 0 ? C : G.sphereArc(anchor, G.LM.R, C, SIDE[s > 0 ? 'r' : 'l'], k);
  const sh = X.unit(V.sub(anchor, tip)), gl = V.add(tip, V.scale(sh, GAP));
  const optR = { grip: 'handle', thumb: sh, wDir: 1.2, contacts: base.contacts, extra: [] };
  let q = G.armTo(p, tip, { ...optR, guesses: gR }); if (q.__err > 0.4) q = G.armTo(p, tip, { ...optR, guesses: [...gR, ...GD] });
  err.push(q.__err); if (process.env.DBG) console.log(name, "R", q.__err); delete q.__err; delete q.__cost; gR = [G.guessOf(q)];
  const q1 = q, optL = { grip: 'handle', thumb: sh, wDir: 1.2, contacts: base.contacts };
  q = X.armToL(q1, gl, { ...optL, guesses: gL }); if (q.__err > 0.4) q = X.armToL(q1, gl, { ...optL, guesses: [...gL, ...GD] });
  err.push(q.__err); if (process.env.DBG) console.log(name, "L", q.__err, JSON.stringify(q.ch.shoulder_l), q.ch.elbow_l.flex); delete q.__err; delete q.__cost; gL = [X.guessOfL(q)];
  poses[name] = X.unwrapArms(q, poses[prevName(name)]);
}
function prevName(n) { if (n === 'c') return null; const i = +n.slice(1); return i === 1 ? 'c' : `${n[0]}${i - 1}`; }
const KS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => i / 10), NK = KS.length;
solveAt('c', 0, 1);
KS.forEach((k, i) => solveAt(`r${i + 1}`, k, 1));
gR = [G.guessOf(poses.c)]; gL = [X.guessOfL(poses.c)];
KS.forEach((k, i) => solveAt(`l${i + 1}`, k, -1));
const ph = (id) => meta.timeline.phases.find((p) => p.id === id), D = meta.timeline.duration;
const side = (id, s) => { const a = ph(id).start, b = ph(id).end, m = (a + b) / 2; const out = K.easeTimes(KS, a, m - 0.1).map((t, i) => ({ t, pose: `${s}${i + 1}` })); out.push({ t: +(m + 0.1).toFixed(3), pose: `${s}${NK}` }); K.easeTimes(KS.slice(0, -1), m + 0.1, b).forEach((t, i) => out.push({ t, pose: `${s}${NK - 1 - i}` })); out.push({ t: b, pose: 'c' }); return out; };
const keyframes = [{ t: 0, pose: 'c' }, { t: ph('setup').end, pose: 'c' }, ...side('right', 'r'), ...side('left', 'l'), { t: D, pose: 'c' }];
const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = G.landmineProps({ anchor });
ex.props[1].attach.with = 'wrist_l'; ex.props[1].params.plateAt = -26;
// loop: both hands on the sleeve (constant gap), on the bar's sphere, sleeve toward the pivot, bar clear of the body
const tl = R.buildTimeline(ex); let lm = { gap: [1e9, -1e9], dist: 0, kink: 0, clear: { d: 1e9 } };
const rep = K.scanHeld(ex, [], { probe: (W, pz, t) => {
  const r = EQ.gripPoint(W, 'r', 'handle').p, l = EQ.gripPoint(W, 'l', 'handle').p, gap = V.len(V.sub(r, l));
  lm.gap = [Math.min(lm.gap[0], gap), Math.max(lm.gap[1], gap)];
  lm.dist = Math.max(lm.dist, Math.abs(V.len(V.sub(anchor, r)) - G.LM.R));
  lm.kink = Math.max(lm.kink, V.angle(V.sub(r, l), V.sub(r, anchor)) ? 180 - V.angle(V.sub(l, r), V.sub(r, anchor)) : 0);
  const caps = [[anchor, l, 1.4, 'shaft']], discs = [{ c: V.add(r, V.scale(X.unit(V.sub(anchor, r)), 26 + 4.5)), ax: X.unit(V.sub(anchor, r)), r: G.LM.plateD / 2, w: 5 }];
  const c = G.geomClear(W, { caps, discs }, /^(hand|thumb|forearm)_/); if (c.d < lm.clear.d) lm.clear = { ...c, d: r1(c.d), t: +t.toFixed(2) };
} });
const fails = [];
if (Math.max(...err) > 0.8) fails.push(`hands off their grip points (${Math.max(...err)} cm)`);
if (lm.gap[1] - lm.gap[0] > 1.5) fails.push(`hands drift on the sleeve ${lm.gap.map(r1)}`);
if (lm.dist > 1.5) fails.push(`bar end off its arc ${r1(lm.dist)}`);
if (lm.clear.d < 0) fails.push(`bar into the body ${JSON.stringify(lm.clear)}`);
if (rep.slide > 0.05) fails.push('feet slide');
if (rep.floor < -0.5) fails.push('below the floor');
const Wc = L.fk(poses.c, base.contacts), Wr = L.fk(poses[`r${NK}`], base.contacts);
const yawOf = (W) => Math.round(Math.atan2(W.shoulder_r.p[0] - W.shoulder_l.p[0], W.shoulder_r.p[2] - W.shoulder_l.p[2]) / R.DEG);
const set = H.setKin(ex);
set('Trunk rotation', 'setup', 'Square to the bar, bar pressed up over the midline'); set('Trunk rotation', 'peak', `Shoulder line turned ≈${Math.abs(yawOf(Wr))}° toward each shoulder; hips square, feet planted ${ENV('W', 40)} cm apart`);
set('Bar arc', 'setup', `Top: bar end ${Math.round(C[1] - Wc.shoulder_r.p[1])} cm above shoulder height, ${Math.round(C[0] - Wc.shoulder_r.p[0])} cm in front`); set('Bar arc', 'peak', `Down to the front of each shoulder (${Math.round(SIDE.r[1] - Wc.shoulder_r.p[1])} cm from shoulder height, ${Math.round(Math.abs(SIDE.r[2]))} cm out from the midline)`);
set('Arms', 'setup', `Elbows ≈${Math.round(K.elbowAng(Wc))}° at the top`); set('Arms', 'peak', `≈${Math.round(K.elbowAng(Wr))}° at the shoulder`);
set('Tempo', 'setup', `${ph('setup').end} s set`); set('Tempo', 'peak', `${r1((ph('right').end - ph('right').start) / 2)} s down to each shoulder, the same back up`);
console.log(`Landmine Shoulder To Shoulder Press: wrote ${L.write(ex)}\n  anchor ${anchor.map(r1)} C ${C} side ${SIDE.r.map(r1)} err ${Math.max(...err)} yaw ${yawOf(Wr)}\n  loop ${JSON.stringify({ gap: lm.gap.map(r1), dist: r1(lm.dist), kink: r1(lm.kink), clear: lm.clear, floor: rep.floor, slide: rep.slide, jump: rep.jump })}`);
X.report(ID, fails);
