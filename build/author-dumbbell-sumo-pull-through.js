// Dumbbell Sumo Pull Through:
// feet wide, toes out (planted contacts), one dumbbell hanging upright, both palms cupping its top plate, arms long in front of the hips. Hinge the hips back with a flat back and soft knees so the dumbbell
// travels back between the thighs, then drive the hips forward to stand tall with the dumbbell in front of the hips.
// Hinge and straight-arm solve from author-band-pull-through.js (b4-power handArm on interpolated bodies); the dumbbell is
// carried by the right hand ('end' grip, author-dumbbell-sumo-deadlift.js) and checked against the legs. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const P = require('./families/b4-power');
const H = require('./families/hips');
const EQ = require('./families/equip');
const B5 = require('./families/b5-bandcore');
const F3 = require('./families/b3-shoulders');
const DB = require('./families/dumbbell');
const BB = require('./families/b8-22');
const ID = 'dumbbell-sumo-pull-through';
const meta = require('./families/b8-22-meta').write(ID);

const env = (k, d) => +(process.env[k] ?? d);
const F = P.makeFamily({ toe: 14, half: env('HALF', 30) });
const ZW = +(process.env.ZW ?? 7), D2R = Math.PI / 180;
const flat = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
// straight arms at `a` degrees from hanging (+ forward), overhand (palms toward the body), as in the kettlebell swing
const arm = (a, flex = 6) => {
  const dir = (W) => { const S = W.shoulder_r.p, len = L.reach(flex), dz = ZW - S[2], ls = Math.sqrt(len * len - dz * dz); return [ls * Math.sin(a * D2R), -ls * Math.cos(a * D2R), dz]; };
  return { w: (W) => V.add(W.shoulder_r.p, dir(W)), elbow: (W) => V.add(W.shoulder_r.p, V.scale(V.norm(dir(W)), L.UA)), palm: [0, 0, -1], thumb: [Math.cos(a * D2R), Math.sin(a * D2R), 0], elbowW: 0.6 };
};
const sc = (e, p) => ({ protract: p, elevate: e });
const Bd = {
  stand: { feet: flat, knee: 5, pitch: 0, sc: sc(-2, 4) },
  mid: { feet: flat, knee: 14, pitch: -32, shX: 6, spine: { l5: -1, t12: 0, t6: 0.5 }, sc: sc(-3, 6), neck: [-8, -6] },
  bottom: { feet: flat, knee: env('KB', 22), pitch: env('PB', -60), shX: 9, spine: { l5: -2, t12: 0, t6: 1 }, sc: sc(-4, 7), neck: [-14, -10] },
};
const ANG = { stand: 6, mid: -6, bottom: env('AB', -16) };
const KEYS = [['stand', 0], ['stand', 0.6], ['mid', 1.3, 2], ['bottom', 2.0, 2], ['bottom', 2.3], ['mid', 2.8, 2], ['stand', 3.3, 2], ['stand', 3.8]];
const poses = {}, keyframes = [], err = {}, state = {}, cfgs = {};
const solveKey = (name, cfg, ang) => { const b = P.body(F, cfg), p = P.mirror(P.handArm(b, arm(ang), state)); delete p.__spec; err[name] = state.err; return p; };
for (const [n] of KEYS) if (!cfgs[n]) { cfgs[n] = JSON.parse(JSON.stringify(Bd[n])); P.body(F, cfgs[n]); }
let prev = null, mid = 0;
for (const [n, t, between] of KEYS) {
  if (prev && between) for (let i = 1; i <= between; i++) {
    const f = i / (between + 1), nm = `${n}_m${mid++}`;
    poses[nm] = solveKey(nm, P.lerpCfg(cfgs[prev.n], cfgs[n], f), ANG[prev.n] + (ANG[n] - ANG[prev.n]) * f);
    keyframes.push({ t: +(prev.t + (t - prev.t) * f).toFixed(3), pose: nm });
  }
  if (!poses[n]) poses[n] = solveKey(n, cfgs[n], ANG[n]);
  keyframes.push({ t, pose: n }); prev = { n, t };
}
const ex = H.module_(meta, F.contacts, poses, keyframes);
// upright dumbbell cupped under its top plate by both palms ('end' grip as in author-dumbbell-sumo-deadlift.js); carried
// by the right hand, the left hand mirrors on the other side of the plate
const SIZE = [34, 14, 14], DSZ = { length: SIZE[0], diameter: SIZE[1] }, OFF = [20, 7, 0];
DB.GRIP.sumo = { off: [OFF[1], -OFF[0], -OFF[2]], axis: [0, -1, 0] };
ex.props = [{ id: 'dbR', kind: 'dumbbell', size: SIZE, attach: { joint: 'wrist_r', grip: 'end', offset: OFF } }];
// dumbbell between the two handle grips, axis along the grips; plates 7-16 cm out from the centre, radius 6
const LEGS = L.rig.shapes.filter((s) => /^(thigh|quad|shank|calf|knee|buttock|pelvis|foot|abdomen)/.test(s.id));
const dbPts = (W) => { const d = DB.dumbbellAt(W, 'r', 'sumo', DSZ), t = V.norm(V.cross(d.ax, [0, 0, 1])), bb = V.cross(d.ax, t), out = [];
  for (let k = -8; k <= 8; k++) { const s = (k / 8) * (SIZE[0] / 2), rr = Math.abs(s) > 7 ? SIZE[1] / 2 : 1.8; for (let j = 0; j < 10; j++) { const an = (j / 10) * 2 * Math.PI; out.push(V.add(d.c, V.add(V.scale(d.ax, s), V.add(V.scale(t, rr * Math.cos(an)), V.scale(bb, rr * Math.sin(an)))))); } }
  return { pts: out, c: d.c }; };
let clr = { d: 1e9 }, low = 1e9;
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz, t) => { const d = dbPts(W); for (const p of d.pts) { low = Math.min(low, p[1]); for (const s of LEGS) { const v = F3.shapeDist(W, s, p); if (v < clr.d) clr = { d: +v.toFixed(2), what: s.id, t: +t.toFixed(2) }; } } } });
BB.fit(ex, 'hipFlexion', 5);
const W = (n) => L.fk(poses[n], F.contacts), Wb = W('bottom'), Wt = W('stand'), set = H.setKin(ex), g = (Wx) => dbPts(Wx).c;
const deg = (v) => `≈${Math.round(v)}°`;
set('Hip flexion', 'setup', `${deg(poses.stand.ch.hip_r.flex)} standing tall`); set('Hip flexion', 'peak', `${deg(poses.bottom.ch.hip_r.flex)} (joint channel), trunk ${deg(P.trunkLean(Wb))} forward`);
set('Knee flexion', 'setup', deg(P.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', deg(P.kneeOf(Wb, 'r')));
set('Dumbbell', 'setup', `In front of the hips, ${Math.round(g(Wt)[1])} cm high`); set('Dumbbell', 'peak', `Back between the thighs, ${Math.round(g(Wb)[0])} cm from the ankles (forward +), ${Math.round(g(Wb)[1])} cm high; plates ${clr.d} cm from the legs at the closest`);
set('Stance', 'setup', `Ankles ${Math.round(2 * F.half)} cm apart, toes out`); set('Stance', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Stand 0.6 s'); set('Tempo', 'peak', '1.4 s down, 0.3 s pause, 1 s up, 0.5 s squeeze');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  err ${JSON.stringify(err)}\n  ${JSON.stringify(rep)} clear ${JSON.stringify(clr)} low ${r1(low)}`);
const fails = [];
if (rep.slide > 0.05) fails.push('planted feet slide');
if (clr.d < -0.3) fails.push('dumbbell through the legs');
if (low < 0) fails.push('dumbbell through the floor');
BB.fail(ID, fails);
