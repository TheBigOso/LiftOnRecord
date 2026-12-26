// Hanging Flutter Kick: dead
// hang from a free-standing pull-up bar (EQ.pullupBar), overhand grip a little wider than the shoulders, shoulder blades
// set down. Lift both straight legs to about 40 degrees, then kick them up and down in small alternating beats (one
// leg rising as the other lowers) without swinging, and lower back to the hang. Bilateral. Same bar, grip, balance solve
// and hand contacts as author-hanging-leg-hip-raise.js (hands planted on the bar, each key placed so the centre of mass
// stays under the hands).
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const HB = require('./families/b5-barkb');
const meta = require('./meta/hanging-flutter-kick.json');

const env = (k, d) => +(process.env[k] ?? d);
const BAR_H = env('BAR_H', 214);          // bar centre height (cm): straight legs clear the floor in the dead hang
const GZ = env('GZ', 25);                 // grip point |z| (cm): hands a little wider than the shoulder joints (|z| 20)
const PB = EQ.pullupBar({ height: BAR_H, width: 120 });
const bar = PB.bar;
const G = HB.overhandGrip({ bar, barH: BAR_H, gz: GZ, tilt: 5 });
const { WT, contacts, grip } = G;

// Keys. hip/knee/ankle: legs (both the same); spine flex per segment (+ = flexion: the pelvis curls up); sc: shoulder
// blades; shX: shoulder joint x relative to the hands (- = behind the bar); flex: elbow (arms nearly straight)
const HOV = 40, AMP = env('AMP', 14);
const KEY = {
  hang: { hip: 3, knee: 8, ankle: -12, spine: [0, 0, 0], neck: [0, 0], sc: { protract: 4, elevate: 22 }, shX: null, flex: 6 },
  set: { hip: 6, knee: 8, ankle: -12, spine: [0, 0, 0], neck: [0, 0], sc: { protract: 0, elevate: 8 }, shX: null, flex: 6 },
  hover: { hip: HOV, knee: 5, ankle: -20, spine: [4, 2, 0], neck: [2, 2], sc: { protract: 0, elevate: 6 }, shX: -3, flex: 7 },
  a: { hip: HOV, hipR: HOV + AMP, hipL: HOV - AMP, knee: 5, ankle: -22, spine: [4, 2, 0], neck: [2, 2], sc: { protract: 0, elevate: 6 }, shX: -3, flex: 7 },
  b: { hip: HOV, hipR: HOV - AMP, hipL: HOV + AMP, knee: 5, ankle: -22, spine: [4, 2, 0], neck: [2, 2], sc: { protract: 0, elevate: 6 }, shX: -3, flex: 7 },
};
const st = L.POSES.standing();
function bodyPose(k, root = [0, 100, 0], pitch = 0) {
  const p = clone(st.pose); delete p.ik;
  p.root.pos = root.slice(); p.root.rot = { pitch };
  ['spine_l5', 'spine_t12', 'spine_t6'].forEach((j, i) => { p.ch[j] = { rot: 0, latFlex: 0, flex: k.spine[i] }; });
  p.ch.neck_c7 = { rot: 0, flex: k.neck[0] }; p.ch.head_c1 = { rot: 0, flex: k.neck[1] };
  p.ch.sc_r = clone(k.sc); p.ch.sc_l = clone(k.sc);
  for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: (s === 'r' ? k.hipR : k.hipL) ?? k.hip, abd: 1, rot: 0 }; p.ch[`knee_${s}`] = { flex: k.knee }; p.ch[`ankle_${s}`] = { dorsi: k.ankle }; }
  p.ch.shoulder_r = { plane: 20, elev: 170, axial: 0 }; p.ch.shoulder_l = clone(p.ch.shoulder_r); p.ch.elbow_r = { flex: k.flex }; p.ch.elbow_l = { flex: k.flex };
  return p;
}
// root (x, y, pitch): arm length, shoulder x, centre of mass under the hands
function placeKey(k) {
  const want = L.reach(k.flex);
  const objs = [
    (W) => [(V.len(V.sub(W.shoulder_r.p, WT.r)) - want) * 3, k.shX == null ? 0 : (W.shoulder_r.p[0] - (WT.r[0] + k.shX)) * 2, (HB.comX(W) - WT.r[0]) * 2, Math.max(0, W.shoulder_r.p[1] - WT.r[1] + 20) * 5],
    (W, q) => [k.shX == null ? q.root.rot.pitch * 0.5 : 0], // dead hang: body vertical, the shoulders find their place
  ];
  const s = L.solvePose(bodyPose(k, [0, 110, 0], 0), ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], objs, { iters: 400 });
  return s;
}
const poses = {}, place = {};
const solveNamed = (n, k) => { const s = placeKey(k); place[n] = { cost: +s.cost.toFixed(4), pitch: s.pose.root.rot.pitch }; poses[n] = G.fitArms(s.pose, k.flex); };
for (const [n, k] of Object.entries(KEY)) solveNamed(n, k);
// in-between keys: solved from blended key settings (so the hands stay planted and the balance holds between keys)
const lerpN = (a, b, f) => (a == null || b == null ? null : a + (b - a) * f);
function lerpKey(a, b, f) {
  const o = { spine: a.spine.map((v, i) => v + (b.spine[i] - v) * f), neck: a.neck.map((v, i) => v + (b.neck[i] - v) * f), sc: { protract: lerpN(a.sc.protract, b.sc.protract, f), elevate: lerpN(a.sc.elevate, b.sc.elevate, f) } };
  for (const c of ['hip', 'knee', 'ankle', 'flex']) o[c] = lerpN(a[c], b[c], f);
  o.shX = a.shX == null && b.shX == null ? null : lerpN(a.shX ?? 0, b.shX ?? 0, f);
  return o;
}
const SEQ = [['hang', 0], ['hang', 0.6], ['set', 0.9], ['hover', 1.6]];
for (let i = 1; i <= 16; i++) SEQ.push([i === 16 ? 'hover' : (i % 2 ? 'a' : 'b'), +(1.6 + i * 0.25).toFixed(3)]);
SEQ.push(['set', 6.4], ['hang', 6.7], ['hang', 7.2]);
const keyframes = [];
SEQ.forEach(([n, t], i) => {
  if (i > 0 && SEQ[i - 1][0] !== n && !['a', 'b'].includes(n) && !['a', 'b'].includes(SEQ[i - 1][0])) {
    const [pn, pt] = SEQ[i - 1], nm = [pn, n].sort().join('_');
    if (!poses[nm]) solveNamed(nm, lerpKey(KEY[pn], KEY[n], 0.5));
    keyframes.push({ t: +((pt + t) / 2).toFixed(3), pose: nm });
  }
  keyframes.push({ t, pose: n });
});

const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [PB.prop];
for (const p of Object.values(ex.poses)) p.ik = { arm_r: { target: WT.r, weight: 1 }, arm_l: { target: WT.l, weight: 1 } };

// Self-check over the loop
const barA = V.sub(bar.c, [0, 0, 60]), barB = V.add(bar.c, [0, 0, 60]);
const barClear = (W) => EQ.segmentClear(W, barA, barB, bar.r, { skip: /^(hand|thumb)_/, n: 24 });
const tl = R.buildTimeline(ex), Dur = ex.timeline.duration;
const rep = { slide: 0, floor: 1e9, floorAt: null, bar: 1e9, barAt: null, gripErr: 0, comX: 0 };
for (let i = 0; i <= 1080; i++) {
  const t = (i / 1080) * Dur, W = R.evalPose(rig, tl.pose(t), ex.contacts);
  for (const s of ['r', 'l']) { rep.slide = Math.max(rep.slide, V.len(V.sub(W[`wrist_${s}`].p, WT[s]))); rep.gripErr = Math.max(rep.gripErr, V.len(V.sub(EQ.gripPoint(W, s).p, grip[s]))); }
  const f = L.shapeMinY(W); if (f.y < rep.floor) { rep.floor = f.y; rep.floorAt = [f.id, +t.toFixed(2)]; }
  const c = barClear(W); if (c.d < rep.bar) { rep.bar = c.d; rep.barAt = [c.id, +t.toFixed(2)]; }
  rep.comX = Math.max(rep.comX, Math.abs(HB.comX(W) - WT.r[0]));
}
const viol = HB.limitViolations(ex);
for (const k of ['slide', 'floor', 'bar', 'gripErr', 'comX']) rep[k] = +rep[k].toFixed(3);
const Wh = L.fk(poses.hang, contacts);
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${KEY.hang.hip}° in the dead hang`); set('Hip flexion', 'peak', `Legs held at ≈${HOV}° and kicked between ≈${HOV - AMP}° and ≈${HOV + AMP}°`);
set('Kick amplitude', 'setup', 'Legs together'); set('Kick amplitude', 'peak', `≈${2 * AMP}° between the legs at each beat`);
set('Knees', 'setup', `Nearly straight (≈${KEY.hang.knee}°)`); set('Knees', 'peak', `Nearly straight (≈${KEY.a.knee}°)`);
set('Body swing', 'setup', 'Body hangs under the hands'); set('Body swing', 'peak', `Centre of mass kept under the hands (within ${rep.comX.toFixed(1)} cm)`);
set('Tempo', 'setup', 'Hang 0.6 s, set the shoulders 0.3 s, 0.7 s to lift'); set('Tempo', 'peak', '16 beats in 4 s, then 0.8 s to lower');
ex.checks.measure = { name: 'hipFlexion', min: HOV + AMP - 4, max: HOV + AMP + 4 };
console.log(`Hanging Flutter Kick: wrote ${L.write(ex)}\n  place ${JSON.stringify(place)}\n  ${JSON.stringify(rep)}\n  feet ${L.shapeMinY(Wh).y.toFixed(1)} cm off the floor in the hang\n  limits ${viol.length ? viol.join(', ') : 'ok'}`);
if (rep.slide > 0.05) { console.error('FAIL: hands slide on the bar'); process.exitCode = 1; }
if (rep.floor < 0) { console.error('FAIL: feet touch the floor'); process.exitCode = 1; }
if (rep.bar < 0.5) { console.error('FAIL: body through the bar'); process.exitCode = 1; }
if (viol.length) { console.error('FAIL: joint limits'); process.exitCode = 1; }
