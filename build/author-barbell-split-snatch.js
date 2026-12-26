// Barbell Split Snatch: the
// snatch caught in a split. From the floor with a wide snatch grip (90 cm between the handle centres), feet about hip
// width, toes out 15 degrees. First pull with the back angle held to above the knees; jump: hips, knees and ankles extend
// onto the balls of the feet with a shrug; high pull and turnover (the bar passes the face) while the feet leave the floor
// and split, the right foot forward flat and the left foot back on its ball; the bar is caught on locked arms overhead in
// the split (front knee about 80 degrees). Recover with the bar overhead (front foot steps back half way, then the back
// foot steps up) to stand, then lower the bar in front of the face to the hips and to the floor like a deadlift. Built
// from author-barbell-snatch.js (b6-02.js oly() kit, both arms on the bar at every key and in-between key) with the split
// and the recovery steps of author-dumbbell-split-jerk.js (b4-power.js flat / ball / lifted feet; airborne keys carry no
// planted contacts). Authored with the right foot forward (the player mirrors).
const L = require('./lib');
const { V, r1 } = L;
const B = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const X = require('./families/b5-bbhinge');
const W6 = require('./families/b6-02');
const meta = require('./meta/barbell-split-snatch.json');
const P8 = require('./families/b8-16');

const O = W6.oly({ GW: +(process.env.GW ?? 90), env: Object.assign({ TOE: 15, HALF: 14, PUP: 0.62, EO: 0.8, PDX: -1, PRANGE: '-20,200', EXM: 2, KNEE_B: 88, SPT12: 10, SPT6: 12, SCE: 8 }, process.env) });
const { F, flat, roll, sc, ARM, HANG, EXT, K, poses, errs, seq, state } = O;
const T = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const FS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.58, 0.65, 0.72], NH = FS.length - 1;
// wide-grip hang: start the first pull on the arm branch the lowering comes back on (elbow pits forward, wrist bent a
// little toward the thumb), so the loop closes without the humerus spinning half a turn
const HANG0 = Object.assign({}, HANG, { guesses: [[36, 84, 11, 8, 95, 3, 15]] });
FS.forEach((f, i) => O.addK(`d${i}`, O.solve(O.hingeCfg(f), HANG0, i > 0)));
const CFG = {
  ext: { feet: roll(24), knee: 6, pitch: 0, sc: sc(0, 14) },
  pull: { feet: roll(14), knee: 9, pitch: 1, sc: sc(0, 22) },
  rec1a: null, rec1: null, rec2u: null, rec2a: null,
  top: { feet: flat, knee: 5, pitch: 0, sc: sc(0, 24), neck: [-2, -2] },
};
const pullSeq = X.eased('d', FS.map((f) => f / FS[NH]), T.pull[0], T.pull[1]).map((x) => ({ t: x.t, name: x.pose }));
pullSeq.push({ t: +(T.pull[1] + 0.03).toFixed(3), name: `d${NH}` });
const t0 = T.snatch[0];
let k = K[`d${NH}`];
k = O.link(k, 'ext', CFG.ext, EXT, [0.25, 0.5, 0.7, 0.85, 0.95], t0 + 0.03, t0 + 0.12);
k = O.link(k, 'pull', CFG.pull, ARM.pull, [0.025, 0.05, 0.08, 0.12, 0.17, 0.23, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9], t0 + 0.12, t0 + 0.25);
// turnover: the bar passes in front of the face (elbows high, palms turning up), then the arms punch up to the lockout
const FACE = { bar: (W) => X.touchAlong(W, [W.head_c1.p[0], O.S_(W)[1] + +(process.env.FY ?? 18), 0], [1, 0, 0], O.GW / 2 - 8, { margin: +(process.env.FM ?? 4), skip: O.touchSkip }), elbow: (W) => O.sphere(O.S_(W), [-0.1, 0.55, 0.85]), elbowW: 0.6, th: +(process.env.FTH ?? 150) };
CFG.face = { feet: flat, knee: 16, pitch: 0, sc: sc(0, 22), neck: [-4, -4] };
// (a rolling foot lerped to a flat one degenerates for heel pitches under about 2 degrees: in-betweens stop at 0.85)
CFG.face.rootY = r1(O.P.body(F, Object.assign({}, CFG.face)).root.pos[1]); CFG.face.x = 0;
k = O.link(k, 'face', CFG.face, FACE, [0.06, 0.13, 0.2, 0.28, 0.36, 0.45, 0.55, 0.65, 0.75, 0.85], t0 + 0.25, t0 + 0.36, true);
// the face key itself with its own config (flat feet, explicit root) so the flight keys interpolate from it
O.addK('face', Object.assign(O.solve(CFG.face, FACE, true), {}), t0 + 0.36); O.seq.pop(); k = K.face;
// split: front foot FX forward flat, back foot BX back on its ball; root x and height for the knee angles (as the split jerk)
const FX = +(process.env.FX ?? 44), BX = +(process.env.BX ?? -56);
const P = O.P, fl = (x = 0, o = {}) => Object.assign({ c: 'flat', x }, o), bl = (x, o = {}) => Object.assign({ c: 'ball', x }, o);
const SP = { l5: -2, t12: 0, t6: 0 };
const splitCfg = (kf, kb, extra = {}) => {
  const c = Object.assign({ feet: { r: fl(FX), l: bl(BX) }, pitch: -10, spine: SP, sc: sc(0, 24), neck: [0, 0] }, extra);
  const cost = (x, y) => { const W = L.fk(F.build({ root: [x, y, 0], pitch: c.pitch, spine: SP, feet: c.feet }), F.contacts); return (P.kneeOf(W, 'r') - kf) ** 2 + (P.kneeOf(W, 'l') - kb) ** 2; };
  let best = { c: 1e9 };
  for (let x = -25; x <= 15; x += 1) for (let y = 50; y <= 95; y += 0.5) { const v = cost(x, y); if (v < best.c) best = { c: v, x, y }; }
  return Object.assign(c, { x: best.x, rootY: best.y, knee: kf });
};
CFG.split = splitCfg(+(process.env.KS ?? 76), +(process.env.KBK ?? 62));
CFG.settle = splitCfg(+(process.env.KS ?? 76) + 4, +(process.env.KBK ?? 62) + 3);
CFG.fly = { air: true, feet: { r: fl(FX * 0.5, { lift: 6, w: 0 }), l: bl(BX * 0.5, { lift: 9, w: 0 }) }, rootY: r1(CFG.face.rootY - 6), x: r1(CFG.split.x * 0.5), pitch: -4, spine: SP, sc: sc(0, 23), neck: [-2, -2] };
// flight keys: body configs interpolated explicitly (root height and x, feet travelling with no planted contact), so the
// in-betweens the oly kit solves on the bar follow the feet out into the split (b4-power.js lerpCfg wrapped at run time)
const lerpCfg0 = O.P.lerpCfg;
O.P.lerpCfg = (A, Bc, f) => {
  if (!(A.air || Bc.air)) return lerpCfg0(A, Bc, f);
  const lp = (a, b) => (a ?? 0) + ((b ?? 0) - (a ?? 0)) * f, o = { air: true, rootY: lp(A.rootY, Bc.rootY), x: lp(A.__x ?? A.x, Bc.__x ?? Bc.x), pitch: lp(A.pitch, Bc.pitch) };
  const sa = A.spine || SP, sb = Bc.spine || SP; o.spine = { l5: lp(sa.l5, sb.l5), t12: lp(sa.t12, sb.t12), t6: lp(sa.t6, sb.t6) };
  o.sc = { protract: r1(lp(A.sc.protract, Bc.sc.protract)), elevate: r1(lp(A.sc.elevate, Bc.sc.elevate)) }; o.neck = [lp((A.neck || [0, 0])[0], (Bc.neck || [0, 0])[0]), lp((A.neck || [0, 0])[1], (Bc.neck || [0, 0])[1])];
  o.feet = {};
  for (const sd of ['r', 'l']) { const fa = A.feet[sd], fb = Bc.feet[sd]; o.feet[sd] = { c: fa.c === 'ball' || fb.c === 'ball' ? 'ball' : (f < 0.5 ? fa.c : fb.c), x: lp(fa.x, fb.x), lift: lp(fa.lift, fb.lift) + 4 * Math.sin(Math.PI * f) * (fa.c === fb.c && fa.x === fb.x ? 0 : 1), w: 0 }; }
  return o;
};
CFG.land = { air: true, feet: { r: fl(FX, { lift: 1.5, w: 0 }), l: bl(BX, { lift: 2, w: 0 }) }, rootY: r1(CFG.split.rootY + 4), x: CFG.split.x, pitch: -10, spine: SP, sc: sc(0, 24), neck: [0, 0] };
CFG.rec1a = { feet: { r: fl(FX * 0.5, { lift: 5, w: 0 }), l: bl(BX) }, knee: 26, side: 'l', pitch: -2, x: r1(BX * 0.45), sc: sc(0, 24), neck: [0, 0] };
CFG.rec1 = { feet: { r: fl(0), l: bl(BX) }, knee: 32, pitch: -2, x: r1(BX * 0.3), sc: sc(0, 24), neck: [0, 0] };
CFG.rec2u = { feet: { r: fl(0), l: bl(BX + 3, { lift: 3, w: 0 }) }, knee: 20, pitch: 0, x: r1(BX * 0.18), sc: sc(0, 24), neck: [0, 0] };
CFG.rec2a = { feet: { r: fl(0), l: fl(BX * 0.5, { lift: 6, w: 0 }) }, knee: 8, pitch: 0, x: -2, sc: sc(0, 24), neck: [-2, -2] };
const air = (re) => { for (const [n, p] of Object.entries(poses)) if (re.test(n) && p.ik) for (const c of Object.keys(p.ik)) p.ik[c].weight = 0; };
k = O.link(k, 'fly', CFG.fly, ARM.ptop, [0.07, 0.14, 0.21, 0.28, 0.35, 0.42, 0.5, 0.58, 0.66, 0.74, 0.82, 0.9, 0.96], t0 + 0.36, t0 + 0.44, true);
k = O.link(k, 'land', CFG.land, ARM.ptop, [0.2, 0.4, 0.6, 0.8], t0 + 0.44, t0 + 0.5, true);
air(/^(fly|land)(_\d+)?$/);
CFG.split.air = false;
k = O.link(k, 'split', CFG.split, ARM.ptop, [0.33, 0.66], t0 + 0.5, t0 + 0.58);
for (const n of ['split_0', 'split_1']) for (const c of Object.keys(poses[n].ik || {})) poses[n].ik[c].weight = 0;
k = O.link(k, 'settle', CFG.settle, ARM.ptop, 2, t0 + 0.58, T.snatch[1]);
const tR = T.recover[0] + 0.25, dR = T.recover[1] - tR;
k = O.link(k, 'rec1a', CFG.rec1a, ARM.ptop, 2, tR, tR + dR * 0.22);
k = O.link(k, 'rec1', CFG.rec1, ARM.ptop, 2, tR + dR * 0.22, tR + dR * 0.42);
k = O.link(k, 'rec2u', CFG.rec2u, ARM.ptop, 1, tR + dR * 0.42, tR + dR * 0.55);
k = O.link(k, 'rec2a', CFG.rec2a, ARM.ptop, 2, tR + dR * 0.55, tR + dR * 0.75);
k = O.link(k, 'top', CFG.top, ARM.ptop, 2, tR + dR * 0.75, T.recover[1] - 0.1);
// steps in the air: the moving foot carries no planted contact between its lift-off and touch-down keys
const SWING = { rec1a: '_r', rec1: '_r', rec2u: '_l', rec2a: '_l', top: '_l' };
for (const n of Object.keys(poses)) { const m = n.match(/^(rec1a|rec1|rec2u|rec2a|top)_(\d+)$/); if (!m) continue; const p = poses[n]; for (const c of Object.keys(p.ik || {})) if (c.endsWith(SWING[m[1]])) p.ik[c].weight = 0; }
const up = [...pullSeq, ...seq];
// lowering: bar down in front of the face to the upper chest (elbows high and out), then to the hips (arms long), and the
// first pull in reverse to the floor
const S_ = O.S_, sphere = O.sphere;
const CHEST = { cfg: { feet: flat, knee: 10, pitch: 0, sc: sc(0, 16), neck: [-4, -4] }, arm: { bar: (W) => V.add(S_(W), [+(process.env.LCX ?? 20), +(process.env.LCY ?? -8), 0]), elbow: (W) => sphere(S_(W), [-0.2, 0.35, 0.9]), elbowW: 0.6, th: +(process.env.LTH ?? 200) } };
seq.length = 0;
const tL = T.lower[0];
k = O.link(K.top, 'lw1', CHEST.cfg, CHEST.arm, [0.08, 0.16, 0.22, 0.28, 0.32, 0.36, 0.4, 0.45, 0.5, 0.55, 0.65, 0.75, 0.85, 0.93], tL, tL + 0.6, true);
k = O.link(k, `e${NH}`, K[`d${NH}`].cfg, HANG, [0.08, 0.16, 0.25, 0.35, 0.45, 0.55, 0.65, 0.74, 0.82, 0.88, 0.93, 0.97, 0.99], tL + 0.6, tL + 1.3, true);
for (let i = NH - 1; i >= 0; i--) O.addK(`e${i}`, O.solve(K[`d${i}`].cfg, HANG, true));
const down = seq.slice();
const keyframes = [{ t: 0, pose: 'd0' }];
for (const x of up) keyframes.push({ t: x.t, pose: x.name });
keyframes.push({ t: T.recover[1], pose: 'top' });
for (const x of down) keyframes.push({ t: x.t, pose: x.name });
const tH2 = tL + 1.35;
keyframes.push({ t: +tH2.toFixed(3), pose: `e${NH}` });
X.eased('e', FS.map((f) => f / FS[NH]), tH2, T.lower[1], true).slice(1).forEach((x) => keyframes.push(x));
keyframes.push({ t: D, pose: 'd0' });
keyframes.push({ t: +(T.recover[0] + 0.22).toFixed(3), pose: 'settle' });
keyframes.sort((a, b) => a.t - b.t);
const ex = P8.unwrapKeys(H.module_(meta, F.contacts, poses, keyframes));
ex.props = [BB.barbellProp()];
const SKIP = /^(hand|thumb|forearm)_/;
const sw = BB.sweep(ex, { skip: SKIP, probe: (W, pz, t, o) => { const g = EQ.barGeometry(EQ.barAt(W, BB.GRIP)); let hd = 1e9; for (const [a, b, r] of g.caps.slice(0, 1)) for (const id of ['head', 'jaw', 'nose', 'neck']) { const c = EQ.segmentClear(W, a, b, r, { skip: new RegExp(`^(?!${id}$)`) }); hd = Math.min(hd, c.d); } if (hd < (o.head ?? 1e9)) { o.head = hd; o.headAt = +t.toFixed(2); } } }, 1100);
const jump = O.P.jumps(ex);
const Wn = (n) => L.fk(poses[n], F.contacts), Wf = Wn('d0'), Wc = Wn('settle'), Wt = Wn('top');
const humElev = (Wx) => V.angle(V.sub(Wx.elbow_r.p, Wx.shoulder_r.p), V.sub(Wx.pelvis.p, Wx.neck_c7.p));
const bt = EQ.barAt(Wt, BB.GRIP), d = (v) => `≈${Math.round(v)}°`;
const set = H.setKin(ex);
set('Start', 'setup', `Plates on the floor; knees ${d(B.kneeOf(Wf, 'r'))}, hip channel ${d(poses.d0.ch.hip_r.flex)}, trunk ${d(B.trunkLean(Wf))} from vertical`); set('Start', 'peak', `Above the knees after the first pull: knees ${d(B.kneeOf(Wn(`d${NH}`), 'r'))}, trunk ${d(B.trunkLean(Wn(`d${NH}`)))}`);
set('Catch', 'setup', 'Full extension on the balls of the feet, shrug, elbows high and out'); set('Catch', 'peak', `Split: front knee ${d(B.kneeOf(Wc, 'r'))}, back knee ${d(B.kneeOf(Wc, 'l'))} (front foot ${FX} cm forward, back foot ${-BX} cm back), arms locked overhead (elbows ${d(B.elbowOf(Wc, 'r'))}); standing: upper arm ${d(humElev(Wt))} from the trunk line, bar ${r1(bt.c[0] - O.MIDFOOT)} cm from mid-foot`);
set('Grip', 'setup', `Wide snatch grip, ${O.GW} cm between the handle centres`); set('Grip', 'peak', `Held: ${sw.width[0]}-${sw.width[1]} cm through the loop`);
set('Tempo', 'setup', `Set ${T.setup[1]} s, first pull ${r1(T.pull[1] - T.pull[0])} s`); set('Tempo', 'peak', `Jump and catch ${r1(T.snatch[1] - T.snatch[0])} s, recover ${r1(T.recover[1] - T.recover[0])} s, down ${r1(T.lower[1] - T.lower[0])} s`);
const maxErr = Math.max(...Object.values(errs));
const lim = require('./families/b5-bbsquat').limits(ex); if (Object.keys(lim).length) { console.error(`FAIL: joint limits ${JSON.stringify(lim)}`); process.exitCode = 1; }
const pk = P8.fitMeasure(ex, 'kneeFlexion', 3);
console.log(`Barbell Split Snatch: measure ${pk}`);
console.log(`Barbell Split Snatch: wrote ${L.write(ex)}\n  pitchB ${O.PITCH_B} maxErr ${maxErr} at ${Object.entries(errs).sort((a, b) => b[1] - a[1])[0]}\n  sweep ${JSON.stringify(sw)}\n  jump ${JSON.stringify(jump)}`);
// the ext -> pull switch moves the hands by up to about 2 cm for a few ms between keys (as in the clean and press)
if (sw.widthRange > 2.0 || maxErr > 0.6) { console.error('FAIL: hands do not stay on the bar at a constant grip width'); process.exitCode = 1; }
if (sw.barFloor < -0.1 || sw.barBody < -0.3 || sw.head < 0) { console.error('FAIL: bar or plates through the floor or the body'); process.exitCode = 1; }
if (sw.slide > 0.05) { console.error('FAIL: planted feet slide'); process.exitCode = 1; }
