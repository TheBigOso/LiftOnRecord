// Landmine Overhead Rear Lunge:
// standing facing a landmine pivot, both hands on the end of the sleeve held up overhead on long arms (right hand at the
// end, left hand just behind it), the bar angled down to the pivot in front. The right foot steps straight back onto its
// ball and the body lowers until the front (left) knee is about 90 degrees and the back knee is just above the floor;
// drive up through the front heel and step back in. The arms stay locked: the bar end rides its arc (216 cm about the
// pivot) at a constant reach from the shoulders, so the arms tilt from up-and-forward toward vertical as the hips drop.
// Body loop from author-weighted-plate-overhead-reverse-lunge.js (lunge.js through b7-33.js; run and captured, b7-09.js
// runAuthor, resampled densely with gear-g3lower.js resample); both hands re-solved on the sleeve at every key (b8-16.js twoHandSleeve). Authored right leg stepping.
const L = require('./lib');
const { V, r1, clone } = L;
const G = require('./families/gear-bars');
const X = require('./families/gear-g3-bars');
const K = require('./families/b4-shoulders3');
const H = require('./families/hips');
const EQ = require('./families/equip');
const C9 = require('./families/b7-09');
const S5 = require('./families/b5-bbsquat');
const P8 = require('./families/b8-16');
const meta = require('./meta/landmine-overhead-rear-lunge.json');

const ID = 'landmine-overhead-rear-lunge', ENV = (k, d) => +(process.env[k] ?? d);
const src0 = C9.runAuthor('weighted-plate-overhead-reverse-lunge');
// dense keys (every ~0.07 s) so both hands stay on the sleeve between keys
const src = Object.assign(clone(src0), require('./families/gear-g3lower').resample(src0, +(process.env.DT ?? 0.07)));
const mid = (W) => [(W.shoulder_r.p[0] + W.shoulder_l.p[0]) / 2, (W.shoulder_r.p[1] + W.shoulder_l.p[1]) / 2, 0];
const first = src.keyframes[0].pose, W0 = L.fk(src.poses[first], src.contacts), M0 = mid(W0);
const REACH = L.reach(8) + ENV('RX', -2), HINT = [ENV('HX', 0.45), 1, 0];
const tip0 = V.add(M0, V.scale(X.unit(HINT), REACH));
const anchor = G.landmineAnchorFor(tip0, { y: G.LM.pivotY, z: 0 });
const poses = {}, errs = {}, st = {};
// solve in time order so each key starts from the previous one's arms
const seen = new Set(), order = [];
for (const k of src.keyframes) if (!seen.has(k.pose)) { seen.add(k.pose); order.push(k.pose); }
for (const n of Object.keys(src.poses)) if (!seen.has(n)) order.push(n);
for (const name of order) {
  const p0 = clone(src.poses[name]);
  p0.ch.sc_r = { protract: 6, elevate: 18 }; p0.ch.sc_l = clone(p0.ch.sc_r);
  const W = L.fk(p0, src.contacts), M = mid(W);
  const tip = G.onSphere(anchor, G.LM.R, M, REACH, HINT);
  const r = P8.twoHandSleeve(p0, src.contacts, tip, anchor, st);
  errs[name] = r1(r.err); poses[name] = r.q;
}
const ex = P8.unwrapKeys(H.module_(meta, src.contacts, poses, clone(src.keyframes)));
ex.props = G.landmineProps({ anchor });
ex.props[1].attach.with = 'wrist_l'; ex.props[1].params.plateAt = -26;
let lm = { gap: [1e9, -1e9], dist: 0, clear: { d: 1e9 } };
const rep = K.scanHeld(ex, [], { planted: src.checks.plantedContacts, probe: (W, pz, t) => {
  const r = EQ.gripPoint(W, 'r', 'handle').p, l = EQ.gripPoint(W, 'l', 'handle').p, gap = V.len(V.sub(r, l));
  lm.gap = [Math.min(lm.gap[0], gap), Math.max(lm.gap[1], gap)];
  lm.dist = Math.max(lm.dist, Math.abs(V.len(V.sub(anchor, r)) - G.LM.R));
  const caps = [[anchor, l, 1.4, 'shaft']], discs = [{ c: V.add(r, V.scale(X.unit(V.sub(anchor, r)), 26 + 4.5)), ax: X.unit(V.sub(anchor, r)), r: G.LM.plateD / 2, w: 5 }];
  const c = G.geomClear(W, { caps, discs }, /^(hand|thumb|forearm)_/); if (c.d < lm.clear.d) lm.clear = { ...c, d: r1(c.d), t: +t.toFixed(2) };
} });
const lim = S5.limits(ex);
for (const k of ex.exercise.kinematics) { const s = src.exercise.kinematics.find((x) => x.measure === k.measure); if (s) { k.setup = s.setup; k.peak = s.peak; } }
const bottomName = Object.entries(poses).reduce((a, [n, p]) => (p.root.pos[1] < a[1] ? [n, p.root.pos[1]] : a), ['', 1e9])[0];
const Wb = L.fk(poses[bottomName], src.contacts), Wt = L.fk(poses[first], src.contacts);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Bar end', 'setup', `Both hands on the sleeve end ${r1(EQ.gripPoint(Wt, 'r', 'handle').p[1])} cm up, arms long (elbows ${d(K.elbowAng(Wt))}); pivot ${r1(anchor[0] - Wt.ankle_l.p[0])} cm in front of the front foot`);
set('Bar end', 'peak', `Rides its arc down to ${r1(EQ.gripPoint(Wb, 'r', 'handle').p[1])} cm at the bottom; upper arms ${d(K.humElev(Wt))} -> ${d(K.humElev(Wb))} from the trunk line`);
P8.fitMeasure(ex, 'kneeFlexion', 3);
console.log(`Landmine Overhead Rear Lunge: wrote ${L.write(ex)}\n  anchor ${anchor.map(r1)} err ${Math.max(...Object.values(errs))} loop ${JSON.stringify({ gap: lm.gap.map(r1), dist: r1(lm.dist), clear: lm.clear, floor: rep.floor, slide: rep.slide, jump: rep.jump })} measure ${JSON.stringify(ex.checks.measure)}`);
const fails = [];
if (Math.max(...Object.values(errs)) > 0.8) fails.push(`hands off their grip points ${JSON.stringify(Object.entries(errs).filter(([, v]) => v > 0.8))}`);
if (lm.gap[1] - lm.gap[0] > 1.5) fails.push(`hands drift on the sleeve ${lm.gap.map(r1)}`);
if (lm.dist > 1.5) fails.push(`bar end off its arc ${r1(lm.dist)}`);
if (lm.clear.d < 0) fails.push(`bar into the body ${JSON.stringify(lm.clear)}`);
if (rep.slide > 0.05) fails.push('feet slide');
if (rep.floor < -0.5) fails.push('below the floor');
if (Object.keys(lim).length) fails.push(`joint limits ${JSON.stringify(lim)}`);
X.report(ID, fails);
