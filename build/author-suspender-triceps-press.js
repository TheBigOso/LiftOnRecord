// Suspender Triceps Press: the
// athlete faces away from a suspension anchor on a pull-up bar, a handle in each hand (overhand), arms long and raised in
// front at about forehead height, leaning forward on the balls of the feet with the body straight. Keeping the upper arms
// still, bend the elbows so the head moves toward the hands until the hands are just above the forehead, then straighten
// the elbows to push the body back up. The body turns about the planted feet; each hand rides its strap sphere about the
// anchor behind (gear-g3-bars.js leanRow, press mode). Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const X = require('./families/gear-g3-bars');
const K = require('./families/b7-18');
const ID = process.env.B718_ID || 'suspender-triceps-press';
const meta = require('./families/b7-18-meta').write(ID);
const RING = ID === 'ring-triceps-extension';
const ENV = (k, d) => +(process.env[k] ?? d);
const UAD = (u, n) => X.unit(V.add(V.scale(u, ENV('UU', 0)), V.scale(n, ENV('UN', 1)))); // upper-arm direction (toward the head and forward)
const res = X.leanRow(meta, {
  style: RING ? 'ring' : 'handle', press: true, alphaT: ENV('AT', 38), barY: 215, anchorDX: ENV('ADX', 120), anchorZ: (Ht) => Ht[2] + ENV('AZ', 12),
  body: { prone: true, heelX: -60, ankle: 12, knee: 0, half: 12 },
  // hands at the bottom: just above and in front of the forehead, the upper arms pointing forward and up
  topHand: (W, u, n) => { const e = V.add(W.shoulder_r.p, V.scale(UAD(u, n), L.UA)), a = X.unit(V.sub(V.scale(UAD(u, n), Math.cos(2.0)), V.scale(X.unit(V.cross(V.cross(UAD(u, n), n), UAD(u, n))), 0))); return V.add(V.add(e, V.scale(X.unit(V.add(V.scale(UAD(u, n), -0.35), V.scale(u, 0.94))), L.FA + 6)), [0, 0, ENV('HZ', -4)]); },
  sc: (f) => ({ protract: r1(8 - 4 * f), elevate: r1(8 + 4 * f) }),
  hbHint: [1, 0.4, 0], swivel: true, FS: [0, 0.08, 0.16, 0.25, 0.34, 0.43, 0.52, 0.61, 0.7, 0.79, 0.88, 0.95, 1],
  phaseIds: ['lower', 'bottom', 'press'],
  arm: (f, W, ub, nb, S) => ({ thumb: RING ? V.scale(ub, 1) : [0, 0, -1], palm: RING ? [0, 0, -1] : V.scale(nb, 1), wDir: 0.5, elbow: V.add(S, V.scale(UAD(ub, nb), L.UA)), wElbow: 0.5, ring: 0 }),
  guess: [[90, 140, 0, 10, 0], [70, 120, 20, 40, 0], [100, 150, -20, 90, 20]],
});
const { ex, lp, Ls, alphaB, alphaT, contacts, poses, N, timing } = res;
const rl = K.relean(res), sc = rl.sc;
const fails = res.fails.filter((f) => !/strap|handle off/.test(f));
if (sc.d < -1) fails.push(`strap through the body ${JSON.stringify(sc)}`);
if (rl.strap[1] - rl.strap[0] > 1.5) fails.push(`straps change length ${rl.strap}`);

const Wl = L.fk(poses.r0, contacts), Wc = L.fk(poses[`r${N}`], contacts);
const uaAng = (W) => Math.round(V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.neck_c7.p, W.pelvis.p)));
const dev = Math.abs(uaAng(Wl) - uaAng(Wc));
if (dev > 25) fails.push(`upper arm moves ${dev} deg`);
const set = H.setKin(ex);
set('Body angle', 'setup', `≈${Math.round(alphaB)}° above the floor with the arms long, on the balls of the feet`); set('Body angle', 'peak', `≈${Math.round(alphaT)}° at the bottom (the body turns about the feet)`);
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wl)}° (arms long)`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wc)}° with the ${RING ? 'rings' : 'hands'} just above the forehead`);
set('Upper arm', 'setup', `${uaAng(Wl)}° from the trunk line toward the head`); set('Upper arm', 'peak', `${uaAng(Wc)}° at the bottom (held nearly still)`);
set('Straps', 'setup', `One strap per ${RING ? 'ring' : 'handle'}, ${r1(Ls)} cm from anchors behind and above, ${Math.round(2 * res.anchor[2])} cm apart`); set('Straps', 'peak', `${Math.round(rl.fromVert[0])}-${Math.round(rl.fromVert[1])}° from vertical; at least ${sc.d} cm off the trunk and head`);
set('Tempo', 'setup', `Arms long ${timing.t0} s`); set('Tempo', 'peak', `${r1(timing.t1 - timing.t0)} s down, ${r1(timing.t2 - timing.t1)} s pause, ${r1(timing.t3 - timing.t2)} s up`);
K.measureFit(ex, 'trunkFlexion', 6);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ alpha: [alphaB, alphaT], anchor: res.anchor, strap: r1(Ls), gripErr: res.worst, tilt: rl.tilt, strapLen: rl.strap, elbow: [X.elbowDeg(Wl), X.elbowDeg(Wc)], ua: [uaAng(Wl), uaAng(Wc)], sc })}\n  loop ${JSON.stringify({ ...lp, strap: lp.strap.map(r1), fromVert: lp.fromVert.map(r1), floor: r1(lp.floor), slide: +lp.slide.toFixed(3) })}`);
K.report(ID, fails);
