// Suspender Oblique Rollout: suspension straps hang from a pull-up
// bar behind the athlete, a handle in each hand. Facing away from the anchor, handles in front at about chest height, arms
// straight, the athlete leans forward on the balls of the feet with the body straight. Keeping the arms straight, the
// handles sweep forward and up diagonally, to the right of the head, as the body falls forward in one line; hold; press the
// handles back down along the same diagonal to return. The body turns about the planted feet (gear-g3-bars.js leanRow,
// press mode, as author-ring-abdominal-fallout.js); each hand is then placed on its own strap sphere at arm's length from its
// shoulder in a direction turned toward the right by up to LAT, and each arm is solved on its own (asymmetric). Authored
// reaching to the right (the player mirrors).
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const X = require('./families/gear-g3-bars');
const K = require('./families/b7-18');
const ID = 'suspender-oblique-rollout';
const meta = require('./families/b8-23-meta').write(ID);
const ENV = (k, d) => +(process.env[k] ?? d);
const LAT = ENV('LAT', 0.55);
const OH = (u, n) => X.unit(V.add(V.scale(u, ENV('OU', 0.9)), V.scale(n, ENV('ON', 0.44)))); // arm direction at the bottom (nearly overhead)
const res = X.leanRow(meta, {
  style: 'handle', press: true, alphaT: ENV('AT', 28), barY: 215, anchorDX: ENV('ADX', 110), anchorZ: (Ht) => Ht[2] + ENV('AZ', 8),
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
let worst = 0, guess = { r: null, l: null };
const mz = (v) => [v[0], v[1], -v[2]];
for (let i = 0; i <= N; i++) {
  const p = poses[`r${i}`], W = L.fk(p, contacts), u = X.unit(V.sub(W.neck_c7.p, W.pelvis.p)), n = X.unit(V.cross(u, [0, 0, 1])), f = i / N;
  const dir = X.unit(V.add(OH(u, n), [0, 0, LAT * f]));
  for (const sd of ['r', 'l']) {
    const anc = sd === 'r' ? res.anchor : [res.anchor[0], res.anchor[1], -res.anchor[2]];
    const g = G.onSphere(anc, Ls, W[`shoulder_${sd}`].p, L.reach(ENV('EL', 8)) + 7.2, dir);
    // the left arm is solved as a right arm on the mirrored target (the body is symmetric), then copied across
    const tgt = sd === 'r' ? g : mz(g);
    const q = G.armTo(p, tgt, { grip: 'handle', thumb: u, palm: [0, 0, -1], wDir: 0.4, guesses: guess[sd] || [[90, 90, 0, 8, 0], [90, 150, 0, 8, 0], [70, 120, 20, 20, 0]], mirror: false, contacts });
    worst = Math.max(worst, q.__err); delete q.__err; delete q.__cost; guess[sd] = [G.guessOf(q)];
    for (const j of ['shoulder', 'elbow', 'wrist']) p.ch[`${j}_${sd}`] = q.ch[`${j}_r`];
  }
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
const lim = require('./families/b7-31').G.limits(ex.poses); if (lim.length) fails.push(...lim);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ alpha: [alphaB, alphaT], anchor: res.anchor, strap: r1(Ls), gripErr: r1(worst), strapLen: rl.strap, fl: [fl(Wl), fl(Wc)], elMax, sc })}`);
K.report(ID, fails);
