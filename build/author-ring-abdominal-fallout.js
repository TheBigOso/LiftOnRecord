// Ring Abdominal Fallout:
// gymnastic rings hang from a pull-up bar behind the athlete (one strap per ring). Facing away from the anchor, rings in
// front at about chest height, arms straight, the athlete leans forward on the balls of the feet with the body straight.
// Keeping the arms straight, let them rise overhead as the body falls forward in one line (anti-extension), hold with the
// arms beside the ears, then press the rings down to bring the body back up. The body turns about the planted feet; each
// ring rides its strap sphere about the anchor behind (gear-g3-bars.js leanRow, press mode; swivelling rings). Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const X = require('./families/gear-g3-bars');
const K = require('./families/b7-18');
const ID = 'ring-abdominal-fallout';
const meta = require('./families/b7-18-meta').write(ID);
const ENV = (k, d) => +(process.env[k] ?? d);
const OH = (u, n) => X.unit(V.add(V.scale(u, ENV('OU', 0.9)), V.scale(n, ENV('ON', 0.44)))); // arm direction at the bottom (nearly overhead)
const res = X.leanRow(meta, {
  style: 'ring', press: true, alphaT: ENV('AT', 28), barY: 215, anchorDX: ENV('ADX', 110), anchorZ: (Ht) => Ht[2] + ENV('AZ', 8),
  body: { prone: true, heelX: -60, ankle: 12, knee: 0, half: 12 },
  topHand: (W, u, n) => V.add(V.add(W.shoulder_r.p, V.scale(OH(u, n), L.reach(ENV('EL', 8)) + 7.2)), [0, 0, 2]),
  reachFlex: ENV('EL', 8),
  sc: (f) => ({ protract: r1(10 - 2 * f), elevate: r1(4 + 12 * f) }),
  hbHint: [1, -0.4, 0], swivel: true, FS: [0, 0.08, 0.16, 0.25, 0.34, 0.43, 0.52, 0.61, 0.7, 0.79, 0.88, 0.95, 1],
  phaseIds: ['lower', 'bottom', 'press'],
  arm: (f, W, ub, nb, S) => ({ thumb: V.scale(ub, 1), palm: [0, 0, -1], wDir: 0.4, ring: 0 }),
  guess: [[90, 90, 0, 8, 0], [90, 150, 0, 8, 0], [70, 120, 20, 20, 0]],
});
const { ex, lp, Ls, alphaB, alphaT, contacts, poses, N, timing } = res;
// straight arms all the way: each key's hands go to the point of the strap sphere at arm's length from the shoulder
// (the circle of the two spheres), the one nearest the overhead direction (leanRow's sphere arc would bend the elbows)
const G = require('./families/gear-bars');
let worst = 0, guess = null;
for (let i = 0; i <= N; i++) {
  const p = poses[`r${i}`], W = L.fk(p, contacts), u = X.unit(V.sub(W.neck_c7.p, W.pelvis.p)), n = X.unit(V.cross(u, [0, 0, 1]));
  const g = G.onSphere(res.anchor, Ls, W.shoulder_r.p, L.reach(ENV('EL', 8)) + 7.2, OH(u, n));
  const q = G.armTo(p, g, { grip: 'handle', thumb: u, palm: [0, 0, -1], wDir: 0.4, guesses: guess || [[90, 90, 0, 8, 0], [90, 150, 0, 8, 0], [70, 120, 20, 20, 0]], mirror: true, contacts });
  worst = Math.max(worst, q.__err); delete q.__err; delete q.__cost; guess = [G.guessOf(q)];
  for (const sd of ['r', 'l']) for (const j of ['shoulder', 'elbow', 'wrist']) p.ch[`${j}_${sd}`] = q.ch[`${j}_${sd}`];
}
const rl = K.relean(res), sc = rl.sc;
if (worst > 0.8) res.fails.push(`hands off the strap circle ${r1(worst)}`);
const fails = res.fails.filter((f) => !/strap|handle off/.test(f));
if (sc.d < -1) fails.push(`strap through the body ${JSON.stringify(sc)}`);
if (rl.strap[1] - rl.strap[0] > 1.5) fails.push(`straps change length ${rl.strap}`);
const elMax = Math.max(...rl.Ws.map((W) => X.elbowDeg(W)));
if (elMax > 25) fails.push(`elbows bend ${elMax} deg`);
const Wl = L.fk(poses.r0, contacts), Wc = L.fk(poses[`r${N}`], contacts);
const fl = (W) => Math.round(V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p)));
const set = H.setKin(ex);
set('Body angle', 'setup', `≈${Math.round(alphaB)}° above the floor, on the balls of the feet`); set('Body angle', 'peak', `≈${Math.round(alphaT)}° at the bottom of the fallout`);
set('Shoulder flexion', 'setup', `Arms ${fl(Wl)}° from the trunk, straight`); set('Shoulder flexion', 'peak', `${fl(Wc)}° (arms beside the head); elbows bend at most ${elMax}°`);
set('Straps', 'setup', `One strap per ring, ${r1(Ls)} cm from anchors behind and above, ${Math.round(2 * res.anchor[2])} cm apart`); set('Straps', 'peak', `${Math.round(rl.fromVert[0])}-${Math.round(rl.fromVert[1])}° from vertical; at least ${sc.d} cm off the trunk and head`);
set('Tempo', 'setup', `Arms forward ${timing.t0} s`); set('Tempo', 'peak', `${r1(timing.t1 - timing.t0)} s out, ${r1(timing.t2 - timing.t1)} s hold, ${r1(timing.t3 - timing.t2)} s back`);
K.measureFit(ex, 'trunkFlexion', 6);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ alpha: [alphaB, alphaT], anchor: res.anchor, strap: r1(Ls), gripErr: r1(worst), strapLen: rl.strap, fl: [fl(Wl), fl(Wc)], elMax, sc })}`);
K.report(ID, fails);
