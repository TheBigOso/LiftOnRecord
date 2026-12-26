// Seated Leg Raise. Sitting on the
// end of a flat bench (box prop), hands gripping the bench edges just behind the hips (planted contacts), trunk leaned
// back; both legs straight and together, angled down past the bench end with the feet off the floor. Raise both straight
// legs together to about level with the hips and a little above, pause, and lower them slowly back down without touching
// the floor. This is the bench version of the two-leg seated raise (the floor version is siting-floor-leg-raise). Built
// like author-elevanted-knee-tuck-v-tuck.js (b7-40 seated body, built on the floor and lifted onto the bench top).
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/core-a');
const F = require('./families/b7-40');
const P = require('./families/b8-64');
const ID = 'seated-leg-raise';
const meta = P.derive('elevanted-knee-tuck-v-tuck', ID, {
  url: '', name: 'Seated Leg Raise',
  aliases: ['Bench seated leg raise', 'Seated straight-leg raise on a bench', 'Bench-end leg raise'],
  difficulty: 'Intermediate', mechanics: 'Isolation (hip flexion with the legs straight, trunk held leaning back)',
  cueText: { c1: 'Sit on the end of a bench, hands gripping the edges behind the hips, lean back; legs straight and together, feet off the floor.', c2: 'Brace and raise both straight legs together to hip height or a little above.', c3: 'Pause at the top, knees straight, toes pointed.', c4: 'Lower the legs slowly; stop before the feet touch the floor.', c5: 'Hold briefly with the feet off the floor, then repeat.' },
  labels: { set: 'Lean back on the bench', tuck: 'Raise', hold: 'Top', extend: 'Lower', rest: 'Bottom, feet off the floor' },
  mistakes: [{ id: 'm1', mistake: 'Bending the knees', fix: 'Keep the legs straight and together; raise them lower if needed.' }, { id: 'm2', mistake: 'Swinging the legs up', fix: 'Lift and lower slowly, no momentum.' }, { id: 'm3', mistake: 'Slumping back onto the arms', fix: 'Keep a long spine; the hands only steady you.' }],
  kinNorm: { Knees: 'Straight throughout (clinical opinion)', 'Hip flexion': 'Legs from below the seat to about hip height (clinical opinion)', Tempo: 'About 1 s up, 1.5 s down (clinical opinion)' },
  safety: { cautions: ['Low back problems: keep the range small and stop if the low back arches (McGill 1998).', 'Stop if you feel sharp, radiating or nerve-type pain.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Bend the knees a little.', 'Smaller range.'], regressions: ['Seated knee tuck on a bench.', 'Siting floor leg raise.'], progressions: ['Slower lowering.', 'Light ankle weights.'] },
});
const HB = 44; // bench top height
const LOW = { thigh: +(process.env.LO || -14), knee: 3, dorsi: -25, abd: 2 }, HIGH = { thigh: +(process.env.HI || 32), knee: 3, dorsi: -28, abd: 2 };
const lift = (p) => { const q = clone(p); q.root.pos[1] = r1(q.root.pos[1] + HB); if (q.ik) for (const k in q.ik) q.ik[k].target = [q.ik[k].target[0], r1(q.ik[k].target[1] + HB), q.ik[k].target[2]]; return q; };
const SEAT = ['buttock_r', 'buttock_l', 'pelvis'];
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
const TR = +(process.env.TR || 52);
const poses = { v: key(TR, { r: LOW, l: LOW }), mid: key(TR, { r: mixLeg(LOW, HIGH, 0.5), l: mixLeg(LOW, HIGH, 0.5) }), tuck: key(TR, { r: HIGH, l: HIGH }), tuckH: key(TR, { r: mixLeg(LOW, HIGH, 1.03), l: mixLeg(LOW, HIGH, 1.03) }) };
const keyframes = F.byPhases(meta, 'v', [['set', 'v'], ['tuck', 'tuck', 'mid'], ['hold', 'tuckH'], ['extend', 'v', 'mid'], ['rest', 'v']]);
const ex = C.buildModule(meta, poses, keyframes, HC);
// bench: from just ahead of the sit bones back past the hands
const Wv = L.fk(poses.v, HC);
const front = Wv.hip_r.p[0] + 5, back = Math.min(targets.r[0], Wv.pelvis.p[0]) - 30;
ex.props = [{ id: 'bench', kind: 'box', center: [r1((front + back) / 2), 0, 0], size: [r1(front - back), HB, 32] }];
const pk = F.hipMeasure(ex, 4, 4);
let wristErr = 0; for (const p of Object.values(poses)) { const W = L.fk(p, HC); for (const s of ['r', 'l']) wristErr = Math.max(wristErr, V.len(V.sub(W[`wrist_${s}`].p, targets[s]))); }
const rep = C.scan(ex, { feet: (W) => C.minOf(W, ['foot_r', 'foot_l', 'calf_r', 'calf_l']), seat: (W) => Math.min(C.bottomOf(W, 'buttock_r'), C.bottomOf(W, 'buttock_l'), C.bottomOf(W, 'pelvis')) - HB });
const Wt = L.fk(poses.tuck, HC), set = F.setKin(ex), d = F.deg;
set('Trunk lean', `${d(C.trunkFromFloor(Wv))} from the floor, hands on the bench edges`, 'Unchanged');
set('Hip flexion', `${d(poses.v.ch.hip_r.flex)} at the bottom (ankles ${r1(Wv.ankle_r.p[1])} cm off the floor)`, `${d(pk)} at the top (ankles ${r1(Wt.ankle_r.p[1])} cm, hips ${r1(Wt.hip_r.p[1])} cm)`);
set('Knees', `${d(C.kneeOf(Wv, 'r'))} (straight)`, `${d(C.kneeOf(Wt, 'r'))} (straight)`);
set('Tempo', 'Set 0.6 s', '0.8 s up, 0.25 s pause, 0.9 s down, 0.45 s at the bottom');
F.finish('Seated Leg Raise', ex, rep, [rep.feet[0] < 2 && 'feet near the floor', wristErr > 1 && `hands off the bench (${wristErr.toFixed(1)})`, (rep.seat[0] < -0.8 || rep.seat[1] > 1.5) && `seat not on the bench ${rep.seat}`]);
console.log('  wristErr', wristErr.toFixed(2), 'bench', JSON.stringify(ex.props[0]));
