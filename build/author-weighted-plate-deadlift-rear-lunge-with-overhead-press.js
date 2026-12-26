// Weighted Plate Deadlift Rear Lunge with Overhead Press: one
// complex with a 38 cm weight plate held by the rim at 3 and 9 o'clock. Standing, plate at the thighs: a Romanian deadlift
// (hips back, soft knees, flat back, the plate hanging down the front of the legs to the shins) and back up; the plate comes
// up to the chest; a reverse lunge with the right foot stepping back onto its ball and in again (the left foot stays
// planted); then the plate is pressed overhead and lowered to the chest and the thighs. Authored right leg stepping (the
// player mirrors). Body keys from build/families/lunge.js (makeFamily stand, and the reverse-lunge states of b7-33
// lungeSpecs as in author-weighted-plate-overhead-reverse-lunge.js); both hands solved onto the plate rim on every key with
// b7-31 twoGrip (family b8-23 plateAt2): hanging (lowest arm angle that clears the legs), at the chest, or pressed.
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const H33 = require('./families/b7-33');
const B = require('./families/b7-31');
const P8 = require('./families/b8-23');
const meta = require('./families/b8-23-meta').write('weighted-plate-deadlift-rear-lunge-with-overhead-press');
const ID = meta.exercise.id, D = 38, opt = { two: true, D, thick: 4 };

const F = makeFamily({ toe: 6, half: 9 });
const { S } = H33.lungeSpecs(F);
const flat = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const hingeSpec = (f) => F.stand(flat, { knee: r1(4 + 16 * f), pitch: r1(-58 * f), x: r1(-13 * f), spine: { l5: r1(2 * f), t12: 0, t6: 0 } });
let prev = null;
const clearOf = (q) => B.GB.plateClear(L.fk(q, F.contacts), opt).d;
function hang(spec) {
  const p = F.pose(clone(spec)); p.ch.sc_r = { protract: 4, elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
  let lo = 0, hi = 60, best = null;
  for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2, q = P8.plateAt2(p, F.contacts, { e: m, D, prev, keepAxial: 0.04 }); if (clearOf(q) < 2) lo = m; else { hi = m; best = q; } }
  best = best || P8.plateAt2(p, F.contacts, { e: hi, D, prev, keepAxial: 0.04 }); prev = best; return best;
}
function held(spec, e, radAdj, tilt = 0, sc = { protract: 6, elevate: 2 }) {
  const p = F.pose(clone(spec)); p.ch.sc_r = clone(sc); p.ch.sc_l = clone(sc);
  const q = P8.plateAt2(p, F.contacts, { e, radAdj, tilt, D, prev, keepAxial: 0.04 }); prev = q; return q;
}
const RACK = [76, -34], poses = {}, err = {};
const put = (nm, q) => { err[nm] = q.__err; delete q.__err; delete q.__cost; poses[nm] = q; };
// order of solving keeps one arm branch: chest hold first, then the rack keys down to the thighs, then the deadlift
put('L_stand', held(S.stand, RACK[0], RACK[1]));
const E0 = 24, NR = 18, RK = [];
for (let i = NR - 1; i >= 1; i--) { const f = i / NR; put(`rk${i}`, held(S.stand, r1(E0 + (RACK[0] - E0) * f), r1(-1.2 + (RACK[1] + 1.2) * f))); }
for (let i = 1; i < NR; i++) RK.push(`rk${i}`);
const NH = 12; for (let i = 0; i <= NH; i++) put(`h${i}`, hang(hingeSpec(i / NH)));
prev = poses.L_stand;
// reverse lunge with the plate at the chest
const LN = ['stand', 'pass', 'breach', 'btouch', 'btop', 'b33', 'b66', 'bbottom', 'bsettle', 'b50', 'bunload', 'swingIn', 'preLand'];
for (const n of LN) put(`L_${n}`, held(S[n], RACK[0], RACK[1]));
// press: chest to overhead
prev = poses.L_stand;
const NP = 16; for (let i = 1; i <= NP; i++) { const f = i / NP, e = RACK[0] + (165 - RACK[0]) * f; put(`p${i}`, held(S.stand, r1(e), r1(RACK[1] + (-1.5 - RACK[1]) * f), r1(Math.max(0, e - 95) * 0.9), { protract: r1(6 - 2 * f), elevate: r1(2 + 12 * f) })); }
H33.clampLimits(poses);
B.unwrapKeys(poses, Object.keys(poses));
const P = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), Dur = meta.timeline.duration;
const kf = [{ t: 0, pose: 'h0' }, { t: P.setup.end, pose: 'h0' }];
const spread = (names, a, b) => { const ts = B.G.easeTimes(names.map((_, i) => (i + 1) / names.length), a, b); names.forEach((n, i) => kf.push({ t: ts[i], pose: n })); };
const HN = [...Array(NH).keys()].map((i) => `h${i + 1}`), PN = [...Array(NP).keys()].map((i) => `p${i + 1}`);
spread(HN, P.hinge.start, P.hinge.end);
spread([...HN.slice(0, -1).reverse(), 'h0'], P.rise.start, P.rise.end);
spread([...RK, 'L_stand'], P.rack.start, P.rack.end);
const T0 = P.lunge.start;
[['L_pass', 0.2], ...H33.seqBack(0.4).map((k) => [`L_${k.pose}`, k.t]), ['L_bunload', 3.0], ['L_swingIn', 3.25], ['L_preLand', 3.5], ['L_stand', 3.65]].forEach(([n, dt]) => kf.push({ t: +(T0 + dt).toFixed(3), pose: n }));
spread(PN, P.press.start, P.press.end);
spread([...PN.slice(0, -1).reverse(), 'L_stand', ...RK.slice().reverse()], P.lower.start, P.lower.end - 0.1);
kf.push({ t: Dur, pose: 'h0' });
const ex = H33.assemble(meta, { contacts: F.contacts, poses, keyframes: kf.filter((k, i, a) => i === 0 || k.t > a[i - 1].t + 1e-4), props: [B.GB.plateProp(opt)] });
const rep = F.report(ex);
const tl = L.R.buildTimeline(ex); let clr = { d: 1e9 }, low = 1e9, wd = [1e9, -1e9];
for (let i = 0; i <= 600; i++) { const t = (i / 600) * Dur, W = L.R.evalPose(L.rig, tl.pose(t), F.contacts); const c = B.GB.plateClear(W, opt, /^(hand|thumb)_/); if (c.d < clr.d) clr = { d: r1(c.d), id: c.id, t: r1(t) }; const pa = B.GB.plateAt(W, opt); low = Math.min(low, pa.c[1] - pa.r); wd = [Math.min(wd[0], pa.width), Math.max(wd[1], pa.width)]; }
const Wh = F.fk(poses[`h${NH}`]), Wb = F.fk(poses.L_bbottom), Wp = F.fk(poses[`p${NP}`]);
const humElev = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
B.kin(ex, {
  'Hip flexion': ['Standing', `≈${Math.round(poses[`h${NH}`].ch.hip_r.flex)}° at the bottom of the deadlift, knees ≈${Math.round(F.kneeOf(Wh, 'r'))}°`],
  'Front knee': [`${Math.round(F.kneeOf(F.fk(poses.L_stand), 'l'))}° standing`, `≈${Math.round(F.kneeOf(Wb, 'l'))}° at the bottom of the lunge (80 cm step back)`],
  'Shoulder flexion': [`Plate at the chest`, `≈${Math.round(humElev(Wp))}° with the plate overhead`],
  Plate: [`${D} cm plate at the rim, ${r1(B.GB.plateGripWidth(D))} cm between the grip points`, `Lowest edge ${r1(low)} cm above the floor (at the shins in the deadlift)`],
  Tempo: ['Stand 0.5 s', '1.2 s down, 1 s up, 0.6 s to the chest, 3.65 s lunge, 1 s press, 1.4 s lower'],
});
const s0 = H33.finish(ex, meta, { extra: rep, fails: [] });
console.log(`  plate clear ${JSON.stringify(clr)} low ${r1(low)} width ${wd.map(r1)} err ${Math.max(...Object.values(err))}`);
const bad = [rep.slide > 0.05 && `slide ${rep.slide}`, rep.floor < -0.5 && 'floor', clr.d < -0.3 && 'plate into the body', low < -0.3 && 'plate below the floor', wd[1] - wd[0] > 1.4 && 'grip width changes', Math.max(...Object.values(err)) > 1 && 'grip miss', ...B.G.limits(ex.poses)].filter(Boolean);
if (bad.length) { console.error('FAIL ' + bad.join('; ')); process.exitCode = 1; }
if (process.env.DBG) console.log(JSON.stringify(err));
