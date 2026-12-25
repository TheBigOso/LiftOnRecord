// Suspender Hip Hinge: facing a
// pull-up bar with suspension straps, feet hip width (planted), arms long in front holding the handles with the straps
// taut. Push the hips back with soft knees and a flat back so the chest tips forward while the straps take a little of
// the weight, pause, then drive the hips forward to stand tall. Each key sets the hinge angle and the knee bend and finds
// how far back the pelvis sits so the shoulders stay one strap-plus-arm length from the anchor; the arms point along the
// straps (b7-18.js stand for the planted feet, gear-bars.js armTo for the arms). Bilateral.
const L = require('./lib');
const { V, R, r1, clone } = L;
const HP = require('./families/hips');
const G = require('./families/gear-bars');
const K = require('./families/b7-18');
const EQ = require('./families/equip');
const ID = 'suspender-hip-hinge';
const meta = require('./families/b8-49-meta').write(ID);
const ENV = (k, d) => +(process.env[k] ?? d);
const ST = K.stand({ width: 26, toeOut: 8 });
const HINGE = ENV('HINGE', 55), DROP = ENV('DROP', 6), BAR = ENV('BY', 240);
const REACH = L.reach(5) + 7.6 - 1.5;
const keyAt = (h, x, f) => ST.key({ pitch: -h, root: [r1(x), r1(ST.pose.root.pos[1] - 0.7 - DROP * f), 0], sc: { protract: r1(6 - 4 * f), elevate: r1(6) }, neck: r1(-h * 0.25) });
const p0 = keyAt(0, ST.pose.root.pos[0], 0), S0 = L.fk(p0, ST.contacts).shoulder_r.p;
const dir0 = V.norm([1, ENV('UP', 0.9), 0]);
const anchor = [r1(S0[0] + dir0[0] * ((BAR - 1.6 - S0[1]) / dir0[1])), BAR - 1.6, r1(S0[2] + ENV('AZ', 2))];
const D0 = V.len(V.sub(anchor, S0)), Ls = D0 - REACH;
const anchors = { r: anchor, l: [anchor[0], anchor[1], -anchor[2]] };
const FS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1], poses = {};
let guess = [[90, 80, 0, 5, 90], [70, 60, 20, 10, 90]], worst = 0;
FS.forEach((f, i) => {
  const h = HINGE * f;
  let a = ST.pose.root.pos[0] - 60, b = ST.pose.root.pos[0] + 20;
  for (let k = 0; k < 40; k++) { const m = (a + b) / 2, S = L.fk(keyAt(h, m, f), ST.contacts).shoulder_r.p; if (V.len(V.sub(anchor, S)) > D0) a = m; else b = m; }
  const p = keyAt(h, (a + b) / 2, f), W = L.fk(p, ST.contacts), S = W.shoulder_r.p, g = V.add(S, V.scale(V.norm(V.sub(anchor, S)), REACH));
  const u = V.norm(V.sub(W.neck_c7.p, W.pelvis.p));
  const q = G.armTo(p, g, { grip: 'handle', thumb: u, wDir: 0.4, guesses: guess, mirror: true, contacts: ST.contacts, extra: [G.ringObjective(anchor, { w: 3 }), (Wx, qq) => [qq.ch.elbow_r.flex * 0.3]] });
  worst = Math.max(worst, q.__err); delete q.__err; delete q.__cost; guess = [G.guessOf(q)];
  poses[`p${i}`] = q;
});
K.wrapAll(poses);
K.unwrapSeq(poses, FS.map((f, i) => `p${i}`));
const kf = K.downUp(meta, FS, ['hinge', 'bottom', 'stand']);
const ex = HP.module_(meta, ST.contacts, poses, kf.keyframes);
const tl = R.buildTimeline(ex), Ws = [];
for (let i = 0; i <= 160; i++) Ws.push(R.evalPose(L.rig, tl.pose((i / 160) * kf.D), ST.contacts));
const tilt = { r: G.ringTiltFit(Ws, 'r', anchors.r), l: G.ringTiltFit(Ws, 'l', anchors.l) };
const bar = EQ.pullupBar({ x: anchor[0], height: BAR, width: 120 });
ex.props = [bar.prop, ...G.ringProps({ anchors, style: 'handle', tilt: { r: tilt.r.tilt, l: tilt.l.tilt } })];
let len = [1e9, -1e9]; for (const W of Ws) for (const s of ['r', 'l']) { const l = G.strap(W, s, anchors[s]).len; len = [Math.min(len[0], l), Math.max(len[1], l)]; }
const sc = K.strapsClear(Ws, anchors), rep = HP.loopReport(ex, { planted: ['leg_r', 'leg_l'] });
const N = FS.length - 1, W0 = L.fk(poses.p0, ST.contacts), Wt = L.fk(poses[`p${N}`], ST.contacts);
const lean = (W) => Math.round(V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]));
const set = HP.setKin(ex);
set('Trunk inclination', 'setup', `≈${lean(W0)}° from vertical`); set('Trunk inclination', 'peak', `≈${lean(Wt)}° with the pelvis ${r1(W0.pelvis.p[0] - Wt.pelvis.p[0])} cm back`);
set('Knee flexion', 'setup', `≈${Math.round(HP.kneeOf(W0, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(HP.kneeOf(Wt, 'r'))}°`);
set('Straps', 'setup', `${r1(Ls)} cm from a bar ${BAR} cm up, arms along the straps`); set('Straps', 'peak', `At least ${sc.d} cm off the body`);
set('Tempo', 'setup', `Stand ${kf.t0} s`); set('Tempo', 'peak', `${r1(kf.t1 - kf.t0)} s back, ${r1(kf.t2 - kf.t1)} s pause, ${r1(kf.t3 - kf.t2)} s up`);
K.measureFit(ex, 'trunkFlexion', 4);
const fails = [];
if (worst > 0.8) fails.push(`hands off the straps ${worst}`);
if (len[1] - len[0] > 1.5) fails.push(`straps change length ${len.map(r1)}`);
if (sc.d < 0) fails.push(`strap through the body ${JSON.stringify(sc)}`);
if (rep.slide > 0.05) fails.push(`feet slide ${rep.slide}`);
if (rep.floor < -0.5) fails.push(`floor ${JSON.stringify(rep.floorAt)}`);
if (tilt.r.residual > 30) fails.push(`handle off its strap ${tilt.r.residual}`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ worst, anchor, Ls: r1(Ls), len: len.map(r1), sc, tilt: tilt.r, rep: { floor: rep.floor, at: rep.floorAt, slide: rep.slide }, lean: [lean(W0), lean(Wt)], hip: poses[`p${N}`].ch.hip_r, knee: poses[`p${N}`].ch.knee_r })}`);
K.report(ID, fails);
