// Wall Assisted Handstand to Tuck Planche Negative:
// chest-to-wall handstand (hands about a forearm from the wall, fingers toward it, arms locked, toes
// resting on the wall). The knees tuck to the chest and the toes leave the wall; then, arms straight, the shoulders lean
// toward the wall while the hips lower slowly from over the shoulders to shoulder height: a tuck planche, held briefly.
// The feet then come down to the floor into a crouch, and the athlete presses back up to the wall (the reverse path,
// faster) for the next rep. Hands: arm contacts (constant targets, weight 1) as in author-handstand-push-up.js, fingers
// toward -X where the wall stands. Each key solves root x / y / pitch for the arm length, the shoulder lean and the trunk
// angle (or the feet on the floor in the crouch). The legs are FK; their contacts are only active in the crouch.
const F = require('./families/b7-38');
const { L, V, Q, R, rig, r1, clone, H, P } = F;
const meta = require('./meta/wall-assisted-handstand-to-tuck-planche-negative.json');

const HZ = 22, PALM = 2.6, ELB = 9;
const WR = [0, PALM, HZ], WL = [0, PALM, -HZ];
const handQ = (s) => { const q = Q.mul(Q.axis([0, 1, 0], 180), L.handRotR); return (s === 'r' ? q : Q.mirrorZ(q)).map((v) => +v.toFixed(6)); };
const contacts = [Object.assign(L.handContact('r'), { pole: [-0.8, 0, 0.6], handRot: handQ('r') }), Object.assign(L.handContact('l'), { pole: [-0.8, 0, -0.6], handRot: handQ('l') }),
  Object.assign(L.legContact('r'), { pole: [-1, 0.3, 0.15] }), Object.assign(L.legContact('l'), { pole: [-1, 0.3, -0.15] })];
const base = clone(L.POSES.standing().pose); delete base.ik;
Object.assign(base.ch, { hip_r: { flex: 0, abd: 1, rot: 0 }, hip_l: { flex: 0, abd: 1, rot: 0 }, knee_r: { flex: 2 }, knee_l: { flex: 2 }, ankle_r: { dorsi: -40 }, ankle_l: { dorsi: -40 },
  spine_l5: { rot: 0, flex: 0, latFlex: 0 }, spine_t12: { rot: 0, flex: 0, latFlex: 0 }, spine_t6: { rot: 0, flex: 0, latFlex: 0 }, sc_r: { protract: 8, elevate: 20 }, sc_l: { protract: 8, elevate: 20 },
  shoulder_r: { plane: 90, elev: 170, axial: 0 }, shoulder_l: { plane: 90, elev: 170, axial: 0 }, elbow_r: { flex: 6 }, elbow_l: { flex: 6 } });
base.root = { pos: [0, 120, 0], rot: { pitch: 180 } };
const ARM = L.reach(ELB);
const midSX = (W) => (W.shoulder_r.p[0] + W.shoulder_l.p[0]) / 2;
const tdir = (W) => V.norm(V.sub(W.neck_c7.p, W.pelvis.p));
const tAng = (W) => { const d = tdir(W); return Math.atan2(d[0], -d[1]) / R.DEG; };   // 0 = inverted vertical, 90 = horizontal with the head toward +X (the wall)
const minX = (W, id) => { const g = R.shapeWorld(W, rig.shapes.find((s) => s.id === id) || { id }); return g.kind === 'capsule' ? Math.min(g.a[0] - g.r[0], g.b[0] - g.r[1]) : g.c[0] - Math.hypot(g.axes[0][0], g.axes[1][0], g.axes[2][0]); };
const sid = (id) => rig.shapes.find((s) => s.id === id) ? id : null;
const shapeIds = rig.shapes.flatMap((s) => (s.bilateral ? [`${s.id}_r`, `${s.id}_l`] : [s.id]));
const bodyMinX = (W, skip = /^$/) => Math.min(...shapeIds.filter((id) => !skip.test(id)).map((id) => { try { return H.frontOf(W, id) * 0 + minXs(W, id); } catch (e) { return 1e9; } }));
function minXs(W, id) { const sh = rig.shapes.find((s) => s.id === id) || rig.shapes.find((s) => s.bilateral && `${s.id}_${id.slice(-1)}` === id && id.startsWith(s.id)); const g = R.shapeWorld(W, Object.assign({}, sh, { id })); return g.kind === 'capsule' ? Math.min(g.a[0] - g.r[0], g.b[0] - g.r[1]) : g.c[0] - Math.hypot(g.axes[0][0], g.axes[1][0], g.axes[2][0]); }
const head = (p, f) => { p.ch.neck_c7 = { rot: 0, flex: r1(f * 0.45) }; p.ch.head_c1 = { rot: 0, flex: r1(f * 0.55) }; return p; };
function legs(p, hip, knee, ankle) { for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: r1(hip), abd: 3, rot: 0 }; p.ch[`knee_${s}`] = { flex: r1(knee) }; p.ch[`ankle_${s}`] = { dorsi: r1(ankle) }; } return p; }
function fitArms(p) {
  let q = clone(p); q.ik = Object.assign({}, q.ik || {}, { arm_r: { target: WR, weight: 1 }, arm_l: { target: WL, weight: 1 } });
  const G = (sd) => [{ [`shoulder_${sd}`]: { plane: 90, elev: 170, axial: 0 }, [`elbow_${sd}`]: { flex: 8 } }, { [`shoulder_${sd}`]: { plane: 60, elev: 150, axial: 30 }, [`elbow_${sd}`]: { flex: 8 } }, { [`shoulder_${sd}`]: { plane: 100, elev: 120, axial: 0 }, [`elbow_${sd}`]: { flex: 8 } }];
  for (const sd of ['r', 'l']) { q = H.fitArm(q, sd, contacts.find((c) => c.id === `arm_${sd}`), sd === 'r' ? WR : WL, G(sd)); delete q.__cost; }
  return q;
}
// u: 0 handstand ... 1 tuck planche. Tuck first (u 0..0.35), then the trunk tips to horizontal with the shoulders leaning.
const LEAN = +(process.env.LEAN || 12), HS_ANG = -(+(process.env.HSA || 12)), HS_SX = -3;
function key(u, { hipF = null } = {}) {
  const tk = Math.min(1, u / 0.35), tip = Math.max(0, (u - 0.2) / 0.8);
  let p = clone(base);
  legs(p, 135 * F.ease(tk), 2 + 143 * F.ease(tk), -40 + 10 * tk);
  p.ch.spine_l5 = { rot: 0, flex: r1(18 * tk), latFlex: 0 }; p.ch.spine_t12 = { rot: 0, flex: r1(14 * tk), latFlex: 0 }; p.ch.spine_t6 = { rot: 0, flex: r1(6 * tk), latFlex: 0 };
  p.ch.sc_r = { protract: r1(8 + 12 * tip), elevate: r1(20 - 14 * tip) }; p.ch.sc_l = clone(p.ch.sc_r);
  head(p, -10 + 2 * tip);
  const ang = (W) => tAng(W);
  const want = HS_ANG + (84 - HS_ANG) * F.ease(tip), sx = HS_SX + (LEAN - HS_SX) * F.ease(tip);
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [(W) => [(V.len(V.sub(W.shoulder_r.p, WR)) - ARM) * 4, (midSX(W) - sx) * 2, (ang(W) - want) * 0.5]], { iters: 600, contacts });
  return fitArms(s.pose);
}
const hs = key(0);
const Whs = L.fk(hs, contacts);
const maxXs = (W, id) => { const sh = rig.shapes.find((x) => x.id === id) || rig.shapes.find((x) => x.bilateral && id.startsWith(x.id)); const g = R.shapeWorld(W, Object.assign({}, sh, { id })); return g.kind === 'capsule' ? Math.max(g.a[0] + g.r[0], g.b[0] + g.r[1]) : g.c[0] + Math.hypot(g.axes[0][0], g.axes[1][0], g.axes[2][0]); };
const bodyMaxX = (W) => Math.max(...shapeIds.map((id) => { try { return maxXs(W, id); } catch (e) { return -1e9; } }));
const WALL = r1(Math.max(maxXs(Whs, 'calf_r'), maxXs(Whs, 'calf_l'), maxXs(Whs, 'foot_r'), maxXs(Whs, 'foot_l')) + 0.2);
// crouch: on the balls of the feet (heels up), hips and knees deeply flexed, shoulders a little ahead of the hands
function crouch() {
  let p = clone(key(1));
  for (const sd of ['r', 'l']) { p.ch[`hip_${sd}`].flex = 128; p.ch[`knee_${sd}`] = { flex: 140 }; p.ch[`ankle_${sd}`] = { dorsi: -28 }; }
  p = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [(W) => [(V.len(V.sub(W.shoulder_r.p, WR)) - L.reach(14)) * 4, (midSX(W) - 4) * 2, (Math.min(H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'foot_l')) - 0.2) * 3]], { iters: 600, contacts }).pose;
  return fitArms(p);
}
const CA = require('./families/core-a');
const cr0 = crouch();
const Wc = L.fk(cr0, contacts);
const AT = { r: Wc.ankle_r.p.map((v) => +v.toFixed(3)), l: Wc.ankle_l.p.map((v) => +v.toFixed(3)) };
for (const sd of ['r', 'l']) contacts.find((c) => c.id === `leg_${sd}`).handRot = P.qArr(Wc[`ankle_${sd}`].q);
const legsOn = (p, w) => { const q = clone(p); q.ik = Object.assign({}, q.ik, { leg_r: { target: AT.r, weight: w }, leg_l: { target: AT.l, weight: w } }); return q; };
const ph = F.phaseEnds(meta);
const U = Array.from({ length: 21 }, (_, i) => +(i * 0.05).toFixed(2)).concat([]).filter((u) => true), KU = U.map((u) => legsOn(key(u), 0));
const NT = 7, IL = U.length - 1; // u 0..0.35 is the tuck (keys 1..7), 0.35..1 the lowering (keys 8..20)
const crouchK = legsOn(cr0, 1);
// between the tuck planche and the crouch (legs FK): root and ankles interpolated, arms refitted (f = 0 planche ... 1 crouch)
const landF = (f) => { const a = KU[KU.length - 1], q = clone(a); q.root.pos = a.root.pos.map((v, i) => r1(v + (cr0.root.pos[i] - v) * f)); q.root.rot = { pitch: r1(a.root.rot.pitch + (cr0.root.rot.pitch - a.root.rot.pitch) * f) };
  for (const sd of ['r', 'l']) for (const [j, c] of [['hip', 'flex'], ['knee', 'flex'], ['ankle', 'dorsi']]) q.ch[`${j}_${sd}`][c] = r1(a.ch[`${j}_${sd}`][c] + (cr0.ch[`${j}_${sd}`][c] - a.ch[`${j}_${sd}`][c]) * f);
  return legsOn(fitArms(q), 0); };
const land = landF(0.5), land1 = landF(0.25), land3 = landF(0.75);
const planH = (() => { const q = clone(KU[KU.length - 1]); q.ch.sc_r = { protract: r1(q.ch.sc_r.protract + 2), elevate: q.ch.sc_r.elevate }; q.ch.sc_l = clone(q.ch.sc_r); return legsOn(fitArms(q), 0); })();
const list = [[0, 'u0', KU[0]], [ph.handstand, 'u0']];
for (let i = 1; i <= NT; i++) list.push([ph.handstand + (ph.tuck - ph.handstand) * F.ease(i / NT), `u${i}`, KU[i]]);
for (let i = NT + 1; i <= IL; i++) list.push([ph.tuck + (ph.negative - ph.tuck) * F.ease((i - NT) / (IL - NT)), `u${i}`, KU[i]]);
list.push([(ph.negative + ph.planche) / 2, 'planH', planH], [ph.planche, `u${IL}`], [ph.planche + (ph.down - ph.planche) * 0.25, 'land1', land1], [(ph.planche + ph.down) / 2, 'land', land], [ph.planche + (ph.down - ph.planche) * 0.75, 'land3', land3], [ph.down, 'crouch', crouchK], [ph.crouch, 'crouch']);
list.push([ph.crouch + (ph.up - ph.crouch) * 0.08, 'land3'], [ph.crouch + (ph.up - ph.crouch) * 0.16, 'land'], [ph.crouch + (ph.up - ph.crouch) * 0.24, 'land1'], [ph.crouch + (ph.up - ph.crouch) * 0.32, `u${IL}`]);
const back = []; for (let i = IL - 2; i >= 0; i -= 2) back.push(i); if (back[back.length - 1] !== 0) back.push(0);
back.forEach((i, j) => list.push([ph.crouch + (ph.up - ph.crouch) * (0.32 + 0.68 * F.ease((j + 1) / back.length)), `u${i}`]));
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, contacts, poses, keyframes);
ex.props = meta.props.concat([{ id: 'wall', kind: 'wall', center: [r1(WALL + 5), 0, 0], size: [10, 240, 160] }]);
// loop: wall penetration, heels near the wall in the handstand
const tl = R.buildTimeline(ex); let wallPen = -1e9, wallAt = null;
for (let i = 0; i <= 300; i++) { const t = tl.duration * i / 300, W = R.evalPose(rig, tl.pose(t), contacts), m = bodyMaxX(W) - WALL; if (m > wallPen) { wallPen = m; wallAt = t; } }
const W = (n) => L.fk(poses[n], contacts), Wh = W('u0'), Wp = W(`u${IL}`);
const set = F.H.setKin(ex);
set('Handstand', 'setup', `Trunk ${F.deg(Math.abs(tAng(Wh)))} from vertical, elbows ${F.deg(P.elbowAngle(Wh, 'r'))}, heels on the wall ${r1(WALL)} cm from the wrists`); set('Handstand', 'peak', 'Toes leave the wall as the knees tuck');
set('Tuck planche', 'setup', 'Not yet'); set('Tuck planche', 'peak', `Trunk ${F.deg(tAng(Wp))} from vertical (near horizontal), hips ${r1(Wp.pelvis.p[1] - Wp.shoulder_r.p[1])} cm above the shoulders, hips ${F.deg(poses[`u${IL}`].ch.hip_r.flex)}, knees ${F.deg(poses[`u${IL}`].ch.knee_r.flex)}, elbows ${F.deg(P.elbowAngle(Wp, 'r'))}`);
set('Shoulder lean', 'setup', `Shoulders ${r1(midSX(Wh))} cm from over the wrists`); set('Shoulder lean', 'peak', `${r1(midSX(Wp))} cm ahead of the wrists (toward the wall)`);
set('Tempo', 'setup', `${ph.handstand} s handstand`); set('Tempo', 'peak', `${r1(ph.tuck - ph.handstand)} s tuck, ${r1(ph.negative - ph.tuck)} s lowering, ${r1(ph.planche - ph.negative)} s tuck planche, feet down, ${r1(ph.up - ph.crouch)} s back up`);
F.finish(ex, 'wall-assisted-handstand-to-tuck-planche-negative', { measure: 'trunkFlexion', bad: [wallPen > 0.5 && `body into the wall ${wallPen.toFixed(1)} at ${wallAt.toFixed(2)}`].filter(Boolean) });
console.log('  WALL', WALL, 'wallPen', wallPen.toFixed(1), 'at', wallAt.toFixed(2), 'crouch', JSON.stringify(cr0.root), 'ankles', JSON.stringify(AT), 'dorsi', cr0.ch.ankle_r.dorsi);
