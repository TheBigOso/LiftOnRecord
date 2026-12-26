// Trap Bar Romanian Deadlift from Deficit:
// standing on a 10 cm platform inside a hex (trap) bar, feet about hip width (planted), neutral grip on the side
// handles (62 cm between the handle centres), arms straight, soft knees. From standing tall, push the hips back with a flat
// back and a little more knee bend (to about 28 degrees), letting the bar sink toward the level of the platform until the
// trunk is close to level (the plates stay off the floor), then drive the hips
// forward to stand tall. The platform fits inside the hex frame. The root is balanced so the body + bar centre of mass sits
// over mid-foot (b3-back.js hinge); arms hang straight to the handles (gear-bars.js armTo, handle axis fore-aft), as in
// author-trap-bar-deadlift.js. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const C = require('./families/b3-curls');
const H = require('./families/hips');
const H4 = require('./families/b4-hinges');
const G = require('./families/gear-bars');
const K = require('./families/b7-11');
const M = require('./families/b6-14');
const meta = require('./meta/trap-bar-romanian-deadlift-from-deficit.json');

const E = (k, v) => +(process.env[k] ?? v);
const STEP = { h: 10, x0: -16, x1: 26, w: 44 };
const F = makeFamily({ toe: 6, half: 11 });
const feet = { r: { c: 'flat', x: 0, lift: STEP.h }, l: { c: 'flat', x: 0, lift: STEP.h } };
const platform = { id: 'platform', kind: 'box', center: [r1((STEP.x0 + STEP.x1) / 2), 0, 0], size: [STEP.x1 - STEP.x0, STEP.h, STEP.w] };
const bar = G.trapProp({ width: G.TRAP.width, plates: 1, plateD: 45 });
const HW = bar.params.width / 2, KG = 30, KNEE_TOP = 5, KNEE_B = E('KB', 28), PLATE_GAP = E('GAP', 3);
const reach = (() => { const q = clone(F.pose({ root: [0, 105, 0], pitch: 0, feet })); C.setArm(q, 'r', { plane: 0, elev: 0.01, axial: 0, flex: 4, pron: 90 }); const W = L.fk(q); return V.len(V.sub(G.handFrame(W, 'r').p, W.shoulder_r.p)) - 0.3; })();
let gripWorst = 0, guess = null;
const arms = (p) => {
  const S = L.fk(p, F.contacts).shoulder_r.p, dz = HW - S[2], y = S[1] - Math.sqrt(reach * reach - dz * dz), g = [S[0], y, HW];
  const q = G.armTo(p, g, { grip: 'handle', axis: [1, 0, 0], thumb: [1, 0, 0], palm: [0, 0, -1], wDir: 1, guesses: guess ? [guess, [10, 15, 0, 5, 90]] : [[10, 15, 0, 5, 90], [60, 30, 0, 5, 90], [80, 60, 0, 5, 90]], extra: [(W, qq) => [(qq.ch.elbow_r.flex - 4) * 0.3]], mirror: true });
  gripWorst = Math.max(gripWorst, q.__err); guess = G.guessOf(q); delete q.__err; delete q.__cost;
  return q;
};
const hinge = (pitch, knee, g) => B.hinge(F, { pitch: r1(pitch), knee: r1(knee), feet, spine: { l5: r1(-4 * g), t12: r1(-1 * g), t6: r1(2 * g) }, sc: { protract: r1(6 * g), elevate: r1(-2 - 4 * g) }, kg: KG, midfoot: 5, arms });
// bottom: the pelvis pitch that brings the plates PLATE_GAP cm off the floor at the bottom knee angle
let pa = -10, pb = -88;
for (let i = 0; i < 22; i++) { const pm = (pa + pb) / 2, r = hinge(pm, KNEE_B, 1); if (G.trapMinY(r.W, bar.params) > PLATE_GAP) pa = pm; else pb = pm; }
const PITCH_B = r1(pa);
const at = (f) => { const g = f * f * (3 - 2 * f) * 0.35 + f * 0.65; return hinge(PITCH_B * g, KNEE_TOP + (KNEE_B - KNEE_TOP) * Math.min(1, f / 0.5), f).pose; };
const T = H4.phaseT(meta), [T0, T1] = T.lower, [T2, T3] = T.rise, D = meta.timeline.duration;
const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], N = FS.length - 1, poses = {};
FS.forEach((f, i) => { poses[`h${i}`] = at(f); });
poses.settle = at(0.985);
const keyframes = [{ t: 0, pose: 'h0' }, ...H4.easedKeys('h', FS, T0, T1), { t: T1 + 0.15, pose: 'settle' }, { t: T2, pose: `h${N}` }, ...H4.easedKeys('h', FS, T2, T3, true), { t: D, pose: 'h0' }];
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [platform, bar];
// loop: feet, floor, grip width, frame / plates vs body, floor and platform
const tl = L.R.buildTimeline(ex), sw = B.sweep(ex, { fixed: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'] }, 600);
const tb = { width: [1e9, -1e9], clear: { d: 1e9 }, floor: 1e9, tilt: 0, plat: 1e9 };
const inPlat = (p) => p[0] > STEP.x0 - 2 && p[0] < STEP.x1 + 2 && Math.abs(p[2]) < STEP.w / 2 + 2;
for (let i = 0; i <= 300; i++) {
  const t = (i / 300) * D, W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts), f = G.trapAt(W);
  tb.width = [Math.min(tb.width[0], f.width), Math.max(tb.width[1], f.width)];
  const c = G.trapClear(W, bar.params); if (c.d < tb.clear.d) tb.clear = { ...c, d: r1(c.d), t: +t.toFixed(2) };
  tb.floor = Math.min(tb.floor, G.trapMinY(W, bar.params)); tb.tilt = Math.max(tb.tilt, f.tilt);
  for (const [a, b2, rr] of G.trapGeometry(W, bar.params).caps) for (let k = 0; k <= 10; k++) { const p = V.lerp(a, b2, k / 10); if (inPlat(p)) tb.plat = Math.min(tb.plat, p[1] - rr - STEP.h); }
}
const Wt = F.fk(poses.h0), Wb = F.fk(poses[`h${N}`]), ft = G.trapAt(Wt), fb = G.trapAt(Wb), set = H.setKin(ex);
set('Hip flexion', 'setup', K.d(poses.h0.ch.hip_r.flex)); set('Hip flexion', 'peak', `${K.d(poses[`h${N}`].ch.hip_r.flex)} (joint channel), trunk ${K.d(90 - B.trunkLean(Wb))} above horizontal`);
set('Knee flexion', 'setup', K.d(B.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', K.d(B.kneeOf(Wb, 'r')));
set('Trunk inclination', 'setup', `${K.d(B.trunkLean(Wt))} from vertical`); set('Trunk inclination', 'peak', `${K.d(B.trunkLean(Wb))} from vertical, back flat`);
set('Deficit', 'setup', `${STEP.h} cm platform inside the hex frame; handles ${r1(ft.c[1])} cm high standing`); set('Deficit', 'peak', `Handles ${r1(fb.c[1])} cm high at the bottom (${r1(fb.c[1] - STEP.h)} cm above the platform top); plates ${r1(tb.floor)} cm off the floor`);
set('Tempo', 'setup', `Stand ${T0} s`); set('Tempo', 'peak', `${r1(T1 - T0)} s down, ${r1(T2 - T1)} s pause, ${r1(T3 - T2)} s up, ${r1(D - T3)} s reset`);
const pk = M.fitMeasure(ex, 'hipFlexion');
console.log(`Trap Bar Romanian Deadlift from Deficit: wrote ${L.write(ex)}\n  pitch ${PITCH_B} hip ${poses.h0.ch.hip_r.flex}->${poses[`h${N}`].ch.hip_r.flex} peak ${r1(pk)} gripErr ${gripWorst.toFixed(2)} handles ${ft.c.map(r1)} -> ${fb.c.map(r1)}\n  trap ${JSON.stringify({ ...tb, width: tb.width.map(r1), floor: r1(tb.floor), tilt: r1(tb.tilt), plat: r1(tb.plat) })} sweep slide ${sw.slide} drift ${sw.drift} floor ${sw.floor}`);
K.fail(meta.exercise.id, [[tb.width[1] - tb.width[0] <= 1.0 && gripWorst <= 0.6, 'hands off the handles'], [tb.floor > 0.5, 'plates touch the floor'], [tb.clear.d >= 0, `trap bar into the body ${JSON.stringify(tb.clear)}`], [tb.tilt <= 2, 'bar tilts'], [tb.plat > 0, `frame through the platform ${r1(tb.plat)}`],
  [sw.slide <= 0.05 && sw.drift <= 0.05, 'feet move'], [sw.floor > -0.5, 'body below the floor'], [poses[`h${N}`].ch.hip_r.flex <= 139, 'hip flexion at the rig limit']]);
