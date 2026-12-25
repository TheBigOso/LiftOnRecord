// Barbell Split Clean: a clean from
// the floor caught in a split. Feet hip width (toes out 8 degrees), overhand grip 58 cm between the handle centres. First
// pull from the floor to above the knees with the back angle held; jump (hips, knees and ankles extend onto the balls of the
// feet with a shrug), the bar rising close to the body with the elbows high; the feet leave the floor briefly (no planted
// contact while airborne) and land in a split, right foot about 30 cm forward and flat, left foot about 46 cm back on its
// ball, while the elbows whip round and the bar is caught on the front of the shoulders, trunk upright. Hold, recover
// (front foot back halfway, back foot up to meet it), stand tall, then lower to the thighs and back to the floor. Arms from
// the b6-02.js oly kit (both arms solved onto the bar at every key on one continuous branch, as in
// author-barbell-clean-and-jerk.js); the split bodies and footwork follow author-dumbbell-split-jerk.js (b4-power.js body
// with flat / ball / airborne feet). Authored with the right foot forward (the player mirrors).
const L = require('./lib');
const { V, r1 } = L;
const B = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const X = require('./families/b5-bbhinge');
const W6 = require('./families/b6-02');
const meta = require('./meta/barbell-split-clean.json');
const ENV = (k, d) => +(process.env[k] ?? d);
const O = W6.oly({ GW: ENV('GW', 58), env: process.env });
const { F, P, flat, roll, sc, ARM, HANG, EXT, K, poses, errs, seq } = O;
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const FS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.62], NH = FS.length - 1;
FS.forEach((f, i) => O.addK(`d${i}`, O.solve(O.hingeCfg(f), HANG, i > 0)));
const FX = ENV('FX', 30), BX = ENV('BX', -46), SP = ENV('SP', -6), KS = ENV('KS', 62), KB = ENV('KB', 50);
const fl = (x = 0, o = {}) => Object.assign({ c: 'flat', x }, o), bl = (x, o = {}) => Object.assign({ c: 'ball', x }, o);
const SPLIT = { r: fl(FX), l: bl(BX) };
// split body: root x / height so the front knee bends KS and the back knee KB (grid search as in the split jerk)
function splitCfg(knee, back, extra = {}) {
  const c = Object.assign({ feet: SPLIT, knee, pitch: SP, spine: { l5: -2, t12: 0, t6: 0 }, sc: sc(4, 8), neck: [0, 0] }, extra);
  const cost = (x, y) => { const W = L.fk(F.build({ root: [x, y, 0], pitch: c.pitch, spine: c.spine, feet: c.feet }), F.contacts); return (P.kneeOf(W, 'r') - knee) ** 2 + (P.kneeOf(W, 'l') - back) ** 2; };
  let best = { c: 1e9 };
  for (let x = -25; x <= 15; x += 1) for (let y = 55; y <= 95; y += 0.5) { const v = cost(x, y); if (v < best.c) best = { c: v, x, y }; }
  return Object.assign(c, { x: best.x, rootY: best.y });
}
const CFG = {
  ext: { feet: roll(24), knee: 6, pitch: 0, sc: sc(0, 14) },
  pull: { feet: roll(14), knee: 9, pitch: 1, sc: sc(0, 18) },
  catch: splitCfg(KS, KB),
  absorb: splitCfg(KS + 5, KB + 4),
  rec1: { feet: { r: fl(0), l: bl(BX) }, knee: 26, pitch: 0, sc: sc(4, 8), neck: [0, 0] },
  rack: { feet: flat, knee: 5, pitch: 0, sc: sc(4, 8), neck: [0, 0] },
};
const pPull = P.body(F, L.clone(CFG.pull));
CFG.fly = { feet: { r: fl(FX * 0.5, { lift: 5, w: 0 }), l: fl(BX * 0.5, { lift: 8, w: 0 }) }, rootY: r1(pPull.root.pos[1] - ENV('FLYDY', 7)), x: r1(CFG.catch.x * 0.5), pitch: 0, sc: sc(2, 12), neck: [0, 0] };
CFG.land = Object.assign({}, CFG.catch, { feet: { r: fl(FX, { lift: 1.5, w: 0 }), l: bl(BX, { lift: 2, w: 0 }) }, rootY: r1(CFG.catch.rootY + 3) });
CFG.rec1a = { feet: { r: fl(FX * 0.5, { lift: 5, w: 0 }), l: bl(BX) }, knee: 24, side: 'l', pitch: 0, x: r1(BX * 0.45), sc: sc(4, 8), neck: [0, 0] };
CFG.rec1.x = r1(BX * 0.3);
CFG.rec2a = { feet: { r: fl(0), l: fl(BX * 0.5, { lift: 6, w: 0 }) }, knee: 8, pitch: 0, x: -2, sc: sc(4, 8), neck: [0, 0] };
const pullSeq = X.eased('d', FS.map((f) => f / FS[NH]), T.pull[0], T.pull[1]).map((x) => ({ t: x.t, name: x.pose }));
pullSeq.push({ t: +(T.pull[1] + 0.03).toFixed(3), name: `d${NH}` });
const t0 = T.clean[0];
let k = K[`d${NH}`];
k = O.link(k, 'ext', CFG.ext, EXT, [0.25, 0.5, 0.7, 0.85, 0.95], t0 + 0.03, t0 + 0.12);
k = O.link(k, 'pull', CFG.pull, ARM.pull, [0.025, 0.05, 0.08, 0.12, 0.17, 0.23, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9], t0 + 0.12, t0 + 0.24);
// footwork: in-betweens across a foot change keep a root (lerped from the two keys' actual roots) and move airborne feet
// unplanted (b4-power.js lerpCfg would drop the root and plant a rolling foot); patched for this module only
const lerp0 = P.lerpCfg;
const rootOf = (c) => (c.rootY != null ? [c.x ?? 0, c.rootY] : (() => { const b = P.body(F, L.clone(c)); return [b.root.pos[0], b.root.pos[1]]; })());
const airborne = (c) => ['r', 'l'].some((s) => c.feet[s].w === 0);
P.lerpCfg = (A, Bc, f) => {
  const o = lerp0(A, Bc, f);
  if (A.rootY == null && Bc.rootY == null && !airborne(A) && !airborne(Bc)) return o;
  const ra = rootOf(A), rb = rootOf(Bc);
  o.x = r1(ra[0] + (rb[0] - ra[0]) * f); o.rootY = r1(ra[1] + (rb[1] - ra[1]) * f);
  for (const sd of ['r', 'l']) {
    const fa = A.feet[sd], fb = Bc.feet[sd];
    if (fa.w === 0 || fb.w === 0) { const xa = fa.c === 'roll' ? 0 : fa.x ?? 0, xb = fb.c === 'roll' ? 0 : fb.x ?? 0; o.feet[sd] = { c: fb.c === 'roll' ? 'flat' : fb.c, x: r1(xa + (xb - xa) * f), lift: r1((fa.lift ?? (fa.c === 'roll' ? 3 : 0)) * (1 - f) + (fb.lift ?? 0) * f + 4 * Math.sin(Math.PI * f)), w: 0 }; }
  }
  return o;
};
k = O.link(k, 'fly', CFG.fly, ARM.rack, [0.04, 0.09, 0.15, 0.25, 0.37, 0.5, 0.63, 0.76, 0.88], t0 + 0.24, t0 + 0.4);
k = O.link(k, 'land', CFG.land, ARM.rack, [0.35, 0.7], t0 + 0.4, t0 + 0.48);
k = O.link(k, 'catch', CFG.catch, ARM.rack, 1, t0 + 0.48, T.clean[1]);
k = O.link(k, 'absorb', CFG.absorb, ARM.rack, 0, T.clean[1], T.clean[1] + 0.2);
O.addK('hold', k, T.hold[1]);
k = O.link(k, 'rec1a', CFG.rec1a, ARM.rack, 1, T.recover[0], T.recover[0] + 0.25);
k = O.link(k, 'rec1', CFG.rec1, ARM.rack, 1, T.recover[0] + 0.25, T.recover[0] + 0.45);
k = O.link(k, 'rec2a', CFG.rec2a, ARM.rack, 1, T.recover[0] + 0.45, T.recover[1] - 0.1);
k = O.link(k, 'rack', CFG.rack, ARM.rack, 1, T.recover[1] - 0.1, T.stand[1] - 0.1);
P.lerpCfg = lerp0;
const up = [...pullSeq, ...seq];
const S_ = O.S_, sphere = O.sphere;
const LOWER = {
  chest: { cfg: { feet: flat, knee: 8, pitch: -1, sc: sc(3, 4) }, arm: { bar: (W) => V.add(S_(W), [24, -14, 0]), elbow: (W, c) => [c[0] - 4, c[1] - L.FA, O.GW / 2 + 2], elbowW: 0.5, th: 0 } },
  waist: { cfg: { feet: flat, knee: 12, pitch: -6, sc: sc(3, 0) }, arm: { bar: (W) => V.add(S_(W), [30, -36, 0]), elbow: (W) => sphere(S_(W), [0.15, -1, 0.2]), elbowW: 0.5, th: -80 } },
};
seq.length = 0;
const tL = T.lower[0];
O.state.guess = K.rack.guess.slice();
k = O.link(K.rack, 'lw1', LOWER.chest.cfg, LOWER.chest.arm, 5, tL + 0.1, tL + 0.5);
k = O.link(k, 'lw2', LOWER.waist.cfg, LOWER.waist.arm, 5, tL + 0.5, tL + 0.9);
k = O.link(k, `e${NH}`, K[`d${NH}`].cfg, Object.assign({}, HANG, { th: -180 }), [0.15, 0.3, 0.45, 0.6, 0.72, 0.82, 0.88, 0.93, 0.97, 0.99], tL + 0.9, tL + 1.7, true, false);
for (let i = NH - 1; i >= 0; i--) O.addK(`e${i}`, O.solve(K[`d${i}`].cfg, Object.assign({}, HANG, { th: -180 }), true));
const down = seq.slice();
const keyframes = [{ t: 0, pose: 'd0' }];
for (const x of up) keyframes.push({ t: x.t, pose: x.name });
keyframes.push({ t: T.stand[1], pose: 'rack' });
for (const x of down) keyframes.push({ t: x.t, pose: x.name });
const tH2 = tL + 1.75;
keyframes.push({ t: +tH2.toFixed(3), pose: `e${NH}` });
X.eased('e', FS.map((f) => f / FS[NH]), tH2, T.lower[1], true).slice(1).forEach((x) => keyframes.push(x));
keyframes.push({ t: D, pose: 'd0' });
const seen = new Set(); const kf2 = keyframes.filter((x) => { const key = x.t.toFixed(3); if (seen.has(key)) return false; seen.add(key); return true; });
const ex = H.module_(meta, F.contacts, poses, kf2);
ex.props = [BB.barbellProp()];
const SKIP = /^(hand|thumb|forearm)_|^deltoid_|^chest$|^pecs_|^traps_/;
const sw = BB.sweep(ex, { skip: SKIP });
const rest = BB.sweep(ex, {}, 300);
const jump = P.jumps(ex);
const lim = require('./families/b6-14').limitViol(ex);
const Wn = (n) => L.fk(poses[n], F.contacts), Wf = Wn('d0'), Wc = Wn('absorb'), Wr = Wn('rack');
const humElev = (Wx) => V.angle(V.sub(Wx.elbow_r.p, Wx.shoulder_r.p), V.sub(Wx.pelvis.p, Wx.neck_c7.p));
const d = (v) => `≈${Math.round(v)}°`;
const set = H.setKin(ex);
set('Start', 'setup', `Plates on the floor; knees ${d(B.kneeOf(Wf, 'r'))}, trunk ${d(B.trunkLean(Wf))} from vertical`); set('Start', 'peak', `Above the knees after the first pull: knees ${d(B.kneeOf(Wn(`d${NH}`), 'r'))}, trunk ${d(B.trunkLean(Wn(`d${NH}`)))}`);
set('Catch', 'setup', 'Second pull on the balls of the feet, bar to the lower chest with the elbows high'); set('Catch', 'peak', `Split catch; bar on the front of the shoulders, elbows ${d(humElev(Wc))} from the trunk line, trunk ${d(B.trunkLean(Wc))} from vertical`);
set('Split', 'setup', `Right foot ${FX} cm forward (flat), left foot ${-BX} cm back on its ball`); set('Split', 'peak', `Front knee ${d(P.kneeOf(Wc, 'r'))}, back knee ${d(P.kneeOf(Wc, 'l'))}`);
set('Grip', 'setup', `Overhand, ${O.GW} cm between the handle centres`); set('Grip', 'peak', `Held: ${sw.width[0]}-${sw.width[1]} cm through the loop`);
set('Tempo', 'setup', `Set ${T.setup[1]} s, first pull ${r1(T.pull[1] - T.pull[0])} s`); set('Tempo', 'peak', `Jump and split ${r1(T.clean[1] - T.clean[0])} s, hold ${r1(T.hold[1] - T.hold[0])} s, recover ${r1(T.recover[1] - T.recover[0])} s, down to the floor ${r1(T.lower[1] - T.lower[0])} s`);
const pk = require('./families/b6-14').fitMeasure(ex, 'kneeFlexion', 4);
console.log(`Barbell Split Clean: wrote ${L.write(ex)}\n  catch ${JSON.stringify({ x: CFG.catch.x, y: CFG.catch.rootY })} knee peak ${r1(pk)} measure ${JSON.stringify(ex.checks.measure)} maxErr ${Math.max(...Object.values(errs))} at ${Object.entries(errs).sort((a, b) => b[1] - a[1])[0]}\n  sweep ${JSON.stringify(sw)}\n  rest ${rest.barBody} at ${JSON.stringify(rest.barBodyAt)}, jump ${JSON.stringify(jump)} limits ${JSON.stringify(lim)}`);
const maxErr = Math.max(...Object.values(errs));
if (sw.widthRange > 1.5 || maxErr > 0.6) { console.error('FAIL: hands do not stay on the bar at a constant grip width'); process.exitCode = 1; }
if (sw.barFloor < -0.1 || sw.barBody < -0.3 || rest.barBody < -2) { console.error('FAIL: bar or plates through the floor or the body'); process.exitCode = 1; }
if (sw.slide > 0.05 || sw.floor < -0.5) { console.error('FAIL: planted feet slide or body through the floor'); process.exitCode = 1; }
if (lim.length) { console.error('FAIL: joint limits'); process.exitCode = 1; }
