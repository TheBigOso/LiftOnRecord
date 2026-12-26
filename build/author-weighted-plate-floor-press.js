// Weighted Plate Floor Press. Lying on
// the mat, knees bent and feet flat (planted leg contacts). Both hands hold a weight plate by its rim at 3 and 9 o'clock,
// palms facing in, thumbs toward the head, so the plate lies parallel to the trunk over the chest. From arms long over
// the shoulders, lower the plate toward the lower chest with the elbows about 45 degrees from the body until the upper
// arms rest on the floor, pause, press back up. Bilateral. Arms solved on the right rim grip point and mirrored
// (constant grip width), as in author-weighted-plate-incline-press.js; floor body from b4-floorpush.js (lieFloor);
// the bottom is set where the elbows bend about 115 degrees with the upper arms just off the floor (the narrow rim grip keeps
// the elbows from going lower without folding the arms right down onto the chest).
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b4-floorpush');
const C = require('./families/b3-chest');
const H = require('./families/hips');
const K = require('./families/b4-shoulders3');
const G = require('./families/gear-bars');
const X = require('./families/gear-g3-bars');
const meta = require('./meta/weighted-plate-floor-press.json');

const ID = 'weighted-plate-floor-press', PD = 40, TH = 3.5, GW = G.plateGripWidth(PD);
const { base, contacts } = B.lieFloor();
const W0 = L.fk(base, contacts), F = C.trunkFrame(W0), across = [0, 0, 1];
const Pt = V.add(F.mid, V.add(V.scale(F.u, -4), V.scale(F.v, 60)));
let guess = [[90, 90, 0, 10, 90], [70, 80, 20, 20, 90], [60, 60, -20, 90, 90]];
function at(Pb, f, g0) {
  const p = clone(base); p.ch.sc_r = { protract: r1(6 - 10 * f), elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
  const P = V.add(Pt, V.scale(V.sub(Pb, Pt), f)), g = V.add(P, V.scale(across, GW / 2)), S = L.fk(p, contacts).shoulder_r.p;
  const E = V.add(S, V.add(V.scale(F.u, -10 * f), V.add(V.scale(F.v, -2 * f + 20 * (1 - f)), [0, 0, 16 * f])));
  return G.armTo(p, g, { grip: 'handle', thumb: F.u, palm: [0, 0, -1], wDir: 1.2, elbow: E, wElbow: 0.3 * f + 0.05, guesses: g0 || guess, mirror: true, contacts });
}
const PbOf = (bv) => V.add(F.mid, V.add(V.scale(F.u, -9), V.scale(F.v, bv)));
const BV = +(process.env.BV ?? 30); // narrow rim grip: at this depth the elbows are bent about 115 degrees and the upper arms are just off the floor
const Pb = PbOf(BV);
const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], poses = {};
let worst = 0;
FS.forEach((f, i) => {
  const q = at(Pb, f); worst = Math.max(worst, q.__err); delete q.__err; delete q.__cost; guess = [G.guessOf(q)];
  q.ik = clone(base.ik); poses[`p${i}`] = X.unwrapArms(q, i ? poses[`p${i - 1}`] : null);
});
const N = FS.length - 1, ph = (id) => meta.timeline.phases.find((p) => p.id === id), D = meta.timeline.duration;
const t0 = ph('lower').start, t1 = ph('lower').end, t2 = ph('bottom').end, t3 = ph('press').end;
const keyframes = [{ t: 0, pose: 'p0' }, ...K.easeTimes(FS, t0, t1).map((t, i) => ({ t, pose: `p${i}` })), { t: t2, pose: `p${N}` }, ...K.easeTimes(FS.slice(0, -1).map((k) => 1 - k).reverse(), t2, t3).map((t, i) => ({ t, pose: `p${N - 1 - i}` })), { t: D, pose: 'p0' }];
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [...meta.props, G.plateProp({ two: true, D: PD, thick: TH })];
let pl = { width: [1e9, -1e9], clear: { d: 1e9 }, minY: 1e9 };
const sw = B.floorSweep(ex, { grips: [], probe: (W, pz, t) => {
  const d = G.plateAt(W, { two: true, D: PD, thick: TH }); pl.width = [Math.min(pl.width[0], d.width), Math.max(pl.width[1], d.width)];
  const c = G.plateClear(W, { two: true, D: PD, thick: TH }, /^(hand|thumb|forearm)_/); if (c.d < pl.clear.d) pl.clear = { ...c, d: r1(c.d), t: +t.toFixed(2) };
} });
const fails = [];
if (worst > 0.8) fails.push(`hands off the rim (${worst} cm)`);
if (pl.width[1] - pl.width[0] > 1.2) fails.push(`grip width varies ${pl.width.map(r1)}`);
if (pl.clear.d < 0) fails.push(`plate into the body ${JSON.stringify(pl.clear)}`);
if (sw.slide > 0.05) fails.push('feet slide');
if (sw.floor < -0.5) fails.push(`below the floor ${JSON.stringify(sw.floorAt)}`);
const Wt = L.fk(poses.p0, contacts), Wb = L.fk(poses[`p${N}`], contacts);
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `≈${Math.round(C.elbowFlexOf(Wt))}° (arms long)`); set('Elbow flexion', 'peak', `≈${Math.round(C.elbowFlexOf(Wb))}° with the upper arms just off the floor (arm shapes ${r1(B.armMinY(Wb))} cm up)`);
set('Elbow flare', 'setup', 'Arms vertical over the shoulders'); set('Elbow flare', 'peak', `≈${Math.round(C.elbowFlare(Wb))}° from the trunk at the bottom`);
set('Grip', 'setup', `Rim at 3 and 9 o'clock, ${r1(GW)} cm between the grip points (${PD} cm plate), plate parallel to the trunk`); set('Grip', 'peak', `Steady within ${r1(pl.width[1] - pl.width[0])} cm; plate at least ${pl.clear.d} cm off the body`);
set('Tempo', 'setup', `Arms long ${t0} s`); set('Tempo', 'peak', `${r1(t1 - t0)} s down, ${r1(t2 - t1)} s pause, ${r1(t3 - t2)} s up`);
const tf = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 3), max: Math.ceil(tf + 3) };
console.log(`Weighted Plate Floor Press: wrote ${L.write(ex)}\n  BV ${BV} worst ${worst} elbow ${Math.round(C.elbowFlexOf(Wt))}->${Math.round(C.elbowFlexOf(Wb))} flare ${Math.round(C.elbowFlare(Wb))} trunk ${r1(tf)}\n  loop ${JSON.stringify({ ...pl, width: pl.width.map(r1), slide: sw.slide, floor: r1(sw.floor), armFloor: r1(sw.armFloor) })}`);
X.report(ID, fails);
