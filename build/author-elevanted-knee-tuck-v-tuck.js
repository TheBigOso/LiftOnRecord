// Elevanted Knee Tuck V Tuck.
// 
// Sitting on the end of a flat bench (box prop), hands on the bench edges just behind the hips (planted contacts), trunk
// leaned back; the legs start long and raised in a V. Draw the knees in to the chest while the chest comes up a little to
// meet them, then push the legs back out long into the V. The feet never touch the floor. Seated lean-back body from the
// b7-39 seated-hands helper (copied to b7-40), built on the floor and lifted onto the bench top.
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/core-a');
const F = require('./families/b7-40');
const meta = require('./meta/elevanted-knee-tuck-v-tuck.json');

const HB = 44; // bench top height
const VLEG = { thigh: 26, knee: 4, dorsi: -25, abd: 2 }, TUCK = { thigh: 70, knee: 120, dorsi: -20, abd: 3 };
const lift = (p) => { const q = clone(p); q.root.pos[1] = r1(q.root.pos[1] + HB); if (q.ik) for (const k in q.ik) q.ik[k].target = [q.ik[k].target[0], r1(q.ik[k].target[1] + HB), q.ik[k].target[2]]; return q; };
const SEAT = ['buttock_r', 'buttock_l', 'pelvis', 'thigh_r', 'thigh_l'];
const HC = C.handContacts().map((c) => Object.assign(c, { pole: [1, 0.2, c.id.endsWith('_r') ? 0.4 : -0.4] }));
let targets = null;
const HX = +(process.env.HX || 8), HZ = +(process.env.HZ || 15.5);
// a key: trunk angle and both legs; body built on the floor, lifted, hands re-planted on the same bench spots
function key(trunk, legs) {
  let p = F.body({ trunk, curl: { l5: 6, t12: 4, t6: 2 }, neck: 10, legs });
  p.root.pos[1] = r1(p.root.pos[1] - C.minOf(L.fk(p), SEAT) + 0.2); // seat on the surface (arms are placed next)
  p = lift(p);
  if (!targets) { const W = L.fk(p); targets = { r: [r1(W.hip_r.p[0] - HX), r1(HB + 2.6), HZ], l: [r1(W.hip_r.p[0] - HX), r1(HB + 2.6), -HZ] }; } p.ch.sc_r = { protract: -4, elevate: 4 }; p.ch.sc_l = clone(p.ch.sc_r);
  return C.plantHands(p, targets, HC);
}
const mixLeg = (a, b, f) => Object.fromEntries(Object.keys(a).map((k) => [k, a[k] + (b[k] - a[k]) * f]));
const poses = { v: key(40, { r: VLEG, l: VLEG }), mid: key(42, { r: mixLeg(VLEG, TUCK, 0.5), l: mixLeg(VLEG, TUCK, 0.5) }), tuck: key(45, { r: TUCK, l: TUCK }), tuckH: key(45.5, { r: mixLeg(VLEG, TUCK, 1.03), l: mixLeg(VLEG, TUCK, 1.03) }) };
const keyframes = F.byPhases(meta, 'v', [['set', 'v'], ['tuck', 'tuck', 'mid'], ['hold', 'tuckH'], ['extend', 'v', 'mid'], ['rest', 'v']]);
const ex = C.buildModule(meta, poses, keyframes, HC);
// bench: from just ahead of the sit bones back past the hands
const Wv = L.fk(poses.v, HC);
const front = Wv.hip_r.p[0] + 8, back = Math.min(targets.r[0], Wv.pelvis.p[0]) - 30;
ex.props = [{ id: 'bench', kind: 'box', center: [r1((front + back) / 2), 0, 0], size: [r1(front - back), HB, 32] }];
const pk = F.hipMeasure(ex, 4, 4);
let wristErr = 0; for (const p of Object.values(poses)) { const W = L.fk(p, HC); for (const s of ['r', 'l']) wristErr = Math.max(wristErr, V.len(V.sub(W[`wrist_${s}`].p, targets[s]))); }
const rep = C.scan(ex, { feet: (W) => C.minOf(W, ['foot_r', 'foot_l', 'calf_r', 'calf_l']), seat: (W) => Math.min(C.bottomOf(W, 'buttock_r'), C.bottomOf(W, 'buttock_l'), C.bottomOf(W, 'pelvis')) - HB });
const Wt = L.fk(poses.tuck, HC), set = F.setKin(ex), d = F.deg;
set('Trunk lean', `${d(C.trunkFromFloor(Wv))} from the floor, hands on the bench edges`, `${d(C.trunkFromFloor(Wt))} at the tuck`);
set('Hip flexion', `${d(poses.v.ch.hip_r.flex)} in the V`, `${d(pk)} at the tuck`);
set('Knees', `${d(C.kneeOf(Wv, 'r'))} (straight) in the V`, `${d(C.kneeOf(Wt, 'r'))} at the tuck`);
set('Tempo', 'Set 0.6 s', '0.8 s tuck, 0.25 s squeeze, 0.9 s extend, 0.45 s hold');
F.finish('Elevanted Knee Tuck V Tuck', ex, rep, [rep.feet[0] < 2 && 'feet near the floor', wristErr > 1 && `hands off the bench (${wristErr.toFixed(1)})`, (rep.seat[0] < -0.8 || rep.seat[1] > 1.5) && `seat not on the bench ${rep.seat}`]);
console.log('  wristErr', wristErr.toFixed(2), 'bench', JSON.stringify(ex.props[0]));
