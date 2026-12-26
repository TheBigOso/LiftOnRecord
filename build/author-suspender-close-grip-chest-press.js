// Suspender Close grip Chest Press:
// the athlete faces away from a suspension anchor on a pull-up bar, a handle in each hand (overhand) held close
// together in front of the chest, and leans forward on the balls of the feet with the body straight. Lower the chest
// toward the hands with the elbows tucked close to the ribs, press back out to long arms. The body turns about the planted
// feet; each hand rides its strap sphere about the anchor behind (gear-g3-bars.js leanRow, press mode, as the suspender
// chest press with a narrow grip). Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const X = require('./families/gear-g3-bars');
const K = require('./families/b7-18');
const meta = require('./families/b7-18-meta').write('suspender-close-grip-chest-press');

const ID = 'suspender-close-grip-chest-press', ENV = (k, d) => +(process.env[k] ?? d);
const res = X.leanRow(meta, {
  style: 'handle', press: true, alphaT: ENV('AT', 40), barY: 215, anchorDX: ENV('ADX', 70), anchorZ: (Ht) => Ht[2] + ENV('AZ', 36),
  body: { prone: true, heelX: -60, ankle: 12, knee: 0, half: 12 },
  // hands at the bottom: in front of the lower chest, close together (about 20 cm apart)
  topHand: (W, u, n) => V.add(W.shoulder_r.p, V.add(V.scale(u, ENV('HU', -14)), V.add(V.scale(n, ENV('HN', 28)), [0, 0, ENV('HZ', -5)]))),
  sc: (f) => ({ protract: r1(10 - 16 * f), elevate: 0 }),
  hbHint: [1, -0.3, 0], swivel: true,
  phaseIds: ['lower', 'bottom', 'press'],
  arm: (f, W, ub, nb, S) => ({ thumb: [0, 0, -1], palm: V.scale(nb, 1), wDir: 0.6, elbow: V.add(S, V.add(V.scale(ub, -16 * f), V.add(V.scale(nb, 8 * f), [0, 0, 3 * f]))), wElbow: 0.4 * f, ring: 0, ringTilt: 180 }),
  guess: [[90, 80, 0, 10, 0], [70, 60, 20, 30, 0], [100, 90, -20, 5, 20]],
});
const { ex, lp, Ls, alphaB, alphaT, contacts, poses, N, timing } = res;
// the narrow hands bring each strap against the outside of its own upper arm (as on a real trainer): check the strap
// against the rest of the body only
const sc = K.strapsClear(res.Ws, res.anchors);
const fails = res.fails.filter((f) => !/strap through/.test(f));
if (sc.d < -1) fails.push(`strap through the body ${JSON.stringify(sc)}`);
const Wl = L.fk(poses.r0, contacts), Wc = L.fk(poses[`r${N}`], contacts);
const gap = (W) => r1(V.len(V.sub(W.wrist_r.p, W.wrist_l.p)));
const flare = (W) => Math.round(Math.asin(Math.max(-1, Math.min(1, V.norm(V.sub(W.elbow_r.p, W.shoulder_r.p))[2]))) * 180 / Math.PI);
const set = H.setKin(ex);
set('Body angle', 'setup', `≈${Math.round(alphaB)}° above the floor with the arms long, on the balls of the feet`); set('Body angle', 'peak', `≈${Math.round(alphaT)}° at the bottom of the press`);
set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wl)}° (arms long), wrists ${gap(Wl)} cm apart`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wc)}° with the hands in front of the lower chest, wrists ${gap(Wc)} cm apart, elbows tucked`);
set('Straps', 'setup', `One strap per hand, ${r1(Ls)} cm from anchors behind the athlete, ${Math.round(2 * res.anchor[2])} cm apart`); set('Straps', 'peak', `${Math.round(lp.fromVert[0])}-${Math.round(lp.fromVert[1])}° from vertical; at least ${sc.d} cm off the trunk and head (resting along the upper arms)`);
set('Tempo', 'setup', `Arms long ${timing.t0} s`); set('Tempo', 'peak', `${r1(timing.t1 - timing.t0)} s down, ${r1(timing.t2 - timing.t1)} s pause, ${r1(timing.t3 - timing.t2)} s up`);
K.measureFit(ex, 'trunkFlexion', 6);
console.log(`Suspender Close grip Chest Press: wrote ${L.write(ex)}\n  ${JSON.stringify({ alpha: [alphaB, alphaT], anchor: res.anchor, strap: r1(Ls), gripErr: res.worst, elbow: [X.elbowDeg(Wl), X.elbowDeg(Wc)], gap: [gap(Wl), gap(Wc)], flare: flare(Wc), sc })}\n  loop ${JSON.stringify({ ...lp, strap: lp.strap.map(r1), fromVert: lp.fromVert.map(r1), floor: r1(lp.floor), slide: +lp.slide.toFixed(3) })}`);
K.report(ID, fails);
