// Dumbbell Seated Tuck Twisting Crunch on Floor: seated on the mat,
// leaning back with a long spine, legs extended and the heels a little off the floor, one dumbbell held by its ends in both
// hands in front of the chest. Tuck: the knees pull in toward the chest while the trunk comes up to meet them and turns the
// dumbbell toward the right hip; extend: turn back, push the legs out and lean back; then the same to the left. The seat
// stays on the mat and the feet never touch down. Seated base, two-hand dumbbell hold (b6-06 twoHands in the T6 frame) and
// spine rotation split from author-dumbbell-russian-twist-with-legs-floor-off.js; every key is solved on the blend of the
// open and tucked shapes so the grip gap stays constant. Bilateral (alternating; the left side mirrors).
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const C = require('./families/core-b');
const M = require('./families/b5-misc');
const G = require('./families/b6-06');
const meta = require('./meta/dumbbell-seated-tuck-twisting-crunch-on-floor.json');
const ID = meta.exercise.id;

const GAP = 23, ELV = 45, REACH = +(process.env.RE || 46);
const OPEN = { lean: 55, knee: 22, feet: 9 }, TUCK = { lean: 36, knee: 108, feet: 22 }, THETA = +(process.env.TH || 34);
const sitBottom = (W) => Math.min(C.bottomOf(W, 'pelvis'), C.bottomOf(W, 'buttock_r'), C.bottomOf(W, 'buttock_l'));
const heelOf = (W) => Math.min(C.bottomOf(W, 'foot_r'), C.bottomOf(W, 'calf_r'), C.bottomOf(W, 'shank_r'), C.bottomOf(W, 'foot_l'), C.bottomOf(W, 'calf_l'));
const base0 = C.lie({ kneeFlex: 90, spine: { l5: 2, t12: 2, t6: 4 }, pitch: 93 });
Object.assign(base0.ch, { spine_l5: { rot: 0, latFlex: 0, flex: 10 }, spine_t12: { rot: 0, latFlex: 0, flex: 6 }, spine_t6: { rot: 0, latFlex: 0, flex: 2 } });
C.neck(base0, 6);
base0.ch.sc_r = { protract: 8, elevate: 2 }; base0.ch.sc_l = { protract: 8, elevate: 2 };
const X0 = base0.root.pos[0];
const lerp = (a, b, f) => a + (b - a) * f;
function shape(f) {
  const p = clone(base0), lean = lerp(OPEN.lean, TUCK.lean, f), knee = lerp(OPEN.knee, TUCK.knee, f), feet = lerp(OPEN.feet, TUCK.feet, f);
  const setPitch = (P) => { p.root.rot = { pitch: r1(P) }; };
  { let lo = 0, hi = 90; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; setPitch(m); if (C.trunkFromVertical(L.fk(p)) < lean) lo = m; else hi = m; } setPitch((lo + hi) / 2); }
  for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: 60, abd: 3, rot: 0 }; p.ch[`knee_${s}`] = { flex: r1(knee) }; p.ch[`ankle_${s}`] = { dorsi: -20 }; }
  p.root.pos = [X0, r1(p.root.pos[1] - sitBottom(L.fk(p)) + 0.2), 0];
  for (let it = 0; it < 3; it++) {
    let lo = 0, hi = 140; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2, q = clone(p); q.ch.hip_r.flex = m; q.ch.hip_l.flex = m; if (heelOf(L.fk(q)) < feet) lo = m; else hi = m; }
    p.ch.hip_r.flex = r1((lo + hi) / 2); p.ch.hip_l = clone(p.ch.hip_r);
    p.root.pos[1] = r1(p.root.pos[1] - sitBottom(L.fk(p)) + 0.2);
  }
  return p;
}
let prev = null;
function hold(pose, extra = 0, drop = 0) {
  const W = L.fk(pose), fr = W.spine_t6.q, org = W.spine_t6.p, a = extra * R.DEG;
  const c = V.add(org, Q.rot(fr, [REACH * Math.cos(a), +(process.env.DY || 4) - drop * 0.7, REACH * Math.sin(a)]));
  const ax = Q.rot(fr, [-Math.sin(a), 0, Math.cos(a)]);
  if (!prev) { for (const s of ['r', 'l']) { pose.ch[`shoulder_${s}`] = { plane: 95, elev: 60, axial: 20 }; pose.ch[`elbow_${s}`] = { flex: 70 }; pose.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 }; } }
  const q = G.twoHands(pose, c, ax, GAP, { up: Q.rot(fr, [0, 1, 0]), wUp: 1, guess: prev, extra: [L.obj.reg('ch.shoulder_r.elev', ELV, 0.08), L.obj.reg('ch.shoulder_l.elev', ELV, 0.08)], seedArms: [[95, 60, 20, 70, 0], [80, 50, 0, 90, 90], [100, 70, 40, 60, -60], [60, 40, -30, 100, 60]] });
  prev = q;
  return q;
}
const SPLIT = { spine_l5: 0.1, spine_t12: 0.45, spine_t6: 0.45 };
function key(f, turn) {
  const p = shape(f), th = THETA * turn;
  for (const j of Object.keys(SPLIT)) p.ch[j] = Object.assign({}, p.ch[j], { rot: r1(th * SPLIT[j]), latFlex: r1(4 * turn * (j === 'spine_l5' ? 0.2 : 0.4)) });
  C.neck(p, 6, th * 0.45);
  return hold(p, +(process.env.EX || 14) * turn, +(process.env.DR || 0) * turn);
}
const poses = {}, err = {};
const FR = [0, 0.25, 0.5, 0.75, 1];
FR.forEach((f, i) => { const e = G.ease(f); poses[`k${i}`] = key(f, e); err[`k${i}`] = poses[`k${i}`].__err; });
poses.hold = key(1, 1.04); err.hold = poses.hold.__err;
for (const k of Object.keys(poses)) G.strip(poses[k]);
for (const k of Object.keys(poses)) if (k !== 'k0') poses[`L${k}`] = C.mirror(poses[k]);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const go = (id, names) => { const P = ph[id]; const ts = G.easeTimes(names.map((_, i) => (i + 1) / names.length), P.start, P.end); return names.map((n, i) => ({ t: ts[i], pose: n })); };
const keyframes = [{ t: 0, pose: 'k0' }, { t: ph.setup.end, pose: 'k0' }, ...go('tuckR', ['k1', 'k2', 'k3', 'k4']), { t: ph.holdR.end, pose: 'hold' }, ...go('openR', ['k3', 'k2', 'k1', 'k0']),
  ...go('tuckL', ['Lk1', 'Lk2', 'Lk3', 'Lk4']), { t: ph.holdL.end, pose: 'Lhold' }, ...go('openL', ['Lk3', 'Lk2', 'Lk1', 'k0'])].map((k) => ({ t: +k.t.toFixed(3), pose: k.pose }));
const ex = C.moduleOf(meta, poses, keyframes, []);
const rep = C.scan(ex, { still: [] });
let clr = { d: 1e9 }, gap = [1e9, -1e9], dbY = 1e9, heel = 1e9, seat = [1e9, -1e9];
{ const tl = R.buildTimeline(ex); for (let i = 0; i <= 600; i++) { const t = (i / 600) * tl.duration, W = R.evalPose(rig, tl.pose(t), []); const c = M.twoHandDbClear(W, { len: 28 }); if (c.d < clr.d) clr = { d: +c.d.toFixed(2), what: c.what, t: +t.toFixed(2) }; dbY = Math.min(dbY, c.minY); const g = G.gapOf(W); gap = [Math.min(gap[0], g), Math.max(gap[1], g)]; heel = Math.min(heel, heelOf(W)); const sb = sitBottom(W); seat = [Math.min(seat[0], sb), Math.max(seat[1], sb)]; } }
const Wo = L.fk(poses.k0), Wt = L.fk(poses.k4), rh = poses.hold.ch;
const rotSum = rh.spine_l5.rot + rh.spine_t12.rot + rh.spine_t6.rot;
C.setKin(ex, 'Trunk lean', `${C.deg(C.trunkFromVertical(Wo))} back from vertical, legs long`, `${C.deg(C.trunkFromVertical(Wt))} back from vertical in the tuck`);
C.setKin(ex, 'Trunk rotation', 'Facing the knees', `${C.deg(rotSum)} each way at the tuck (mostly thoracic), head turns with the dumbbell`);
C.setKin(ex, 'Legs', `Knees ${C.deg(C.kneeOf(Wo, 'r'))}, hips ${C.deg(poses.k0.ch.hip_r.flex)}, heels ${r1(heelOf(Wo))} cm off the floor`, `Knees ${C.deg(C.kneeOf(Wt, 'r'))}, hips ${C.deg(poses.k4.ch.hip_r.flex)} (tucked); heels never below ${r1(heel)} cm`);
C.setKin(ex, 'Dumbbell', `Held by the ends ${Math.round(gap[0])} cm apart, in front of the chest`, `Turned toward the hip, ${r1(dbY)} cm above the floor at the lowest`);
C.setKin(ex, 'Tempo', 'Lean back 0.6 s', '1.2 s tuck and twist, 0.3 s squeeze, 1.3 s extend, per side');
const tf = C.trunkFromVertical(Wo);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 3), max: Math.ceil(tf + 3) };
Object.assign(rep, { err, clr, gap: gap.map(r1), dbY: r1(dbY), heel: r1(heel), seat: seat.map(r1) });
C.finish(ex, rep, meta.exercise.name);
G.fail(ID, [clr.d < 0 && `dumbbell in the body ${clr.what}`, dbY < 0 && 'dumbbell below floor', gap[1] - gap[0] > 1.2 && `grip gap varies ${gap}`, heel < 2 && 'feet on the floor', seat[0] < -0.5 && 'seat below the floor', ...G.limits(ex.poses)]);
