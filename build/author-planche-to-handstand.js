// Planche to Handstand.
// Hands shoulder width on a mat, arms locked: from a tuck planche
// (shoulders leaning ahead of the wrists, knees tucked, hips at shoulder height, feet off the floor) press up with straight
// arms: the hips rise over the shoulders as the lean comes back over the hands, then the legs extend into a free
// handstand; hold, then lower back down the same path to the tuck planche. Hands are arm contacts (constant targets,
// weight 1). Key solve copied from author-wall-assisted-handstand-to-tuck-planche-negative.js (root x / y / pitch for the
// arm length, the shoulder lean and the trunk angle; legs FK), without the wall and the crouch; the free handstand is
// stacked over the hands (trunk a few degrees from vertical).
const F = require('./families/b7-38');
const { L, V, Q, R, rig, r1, clone, H, P } = F;
const ID = 'planche-to-handstand';
const meta = require('./families/b8-27-meta').write(ID);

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
const LEAN = +(process.env.LEAN || 14), HS_ANG = -(+(process.env.HSA || 4)), HS_SX = 0;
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
const U = Array.from({ length: 21 }, (_, i) => +(i * 0.05).toFixed(2)), KU = U.map((u) => { const q = key(u); q.ik = { arm_r: q.ik.arm_r, arm_l: q.ik.arm_l, leg_r: { target: [0, 6.8, 9], weight: 0 }, leg_l: { target: [0, 6.8, -9], weight: 0 } }; return q; });
const IL = U.length - 1;
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]]));
const planH = (() => { const q = clone(KU[IL]); q.ch.sc_r = { protract: r1(q.ch.sc_r.protract + 2), elevate: q.ch.sc_r.elevate }; q.ch.sc_l = clone(q.ch.sc_r); return Object.assign(fitArms(q), { ik: clone(KU[IL].ik) }); })();
const hsH = (() => { const q = clone(KU[0]); q.ch.sc_r = { protract: q.ch.sc_r.protract, elevate: r1(q.ch.sc_r.elevate + 2) }; q.ch.sc_l = clone(q.ch.sc_r); return Object.assign(fitArms(q), { ik: clone(KU[0].ik) }); })();
const list = [[0, `u${IL}`, KU[IL]], [ph.planche[1] / 2, 'planH', planH], [ph.planche[1], `u${IL}`]];
// press: planche (u 1) -> handstand (u 0), eased; lower: the reverse
for (let j = 1; j <= IL; j++) { const i = IL - j; list.push([ph.press[0] + (ph.press[1] - ph.press[0]) * F.ease(j / IL), `u${i}`, KU[i]]); }
list.push([(ph.handstand[0] + ph.handstand[1]) / 2, 'hsH', hsH], [ph.handstand[1], 'u0']);
for (let i = 1; i <= IL; i++) list.push([ph.lower[0] + (ph.lower[1] - ph.lower[0]) * F.ease(i / IL), `u${i}`]);
list.push([ph.hold[1], `u${IL}`]);
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, contacts, poses, keyframes);
ex.props = [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [190, 0.6, 66] }];
const W = (n) => L.fk(poses[n], contacts), Wh = W('u0'), Wp = W(`u${IL}`);
let footMin = 1e9; { const tl = R.buildTimeline(ex); for (let i = 0; i <= 400; i++) { const Wx = R.evalPose(rig, tl.pose(tl.duration * i / 400), contacts); footMin = Math.min(footMin, H.bottomOf(Wx, 'foot_r'), H.bottomOf(Wx, 'foot_l'), H.bottomOf(Wx, 'shank_r'), H.bottomOf(Wx, 'buttock_r')); } }
const set = F.H.setKin(ex);
set('Handstand', 'setup', 'Not yet'); set('Handstand', 'peak', `Trunk ${F.deg(Math.abs(tAng(Wh)))} from vertical, elbows ${F.deg(P.elbowAngle(Wh, 'r'))}, legs straight`);
set('Tuck planche', 'setup', `Trunk ${F.deg(tAng(Wp))} from vertical (near horizontal), hips ${r1(Wp.pelvis.p[1] - Wp.shoulder_r.p[1])} cm above the shoulders, knees ${F.deg(poses[`u${IL}`].ch.knee_r.flex)}, feet ${r1(Math.min(H.bottomOf(Wp, 'foot_r'), H.bottomOf(Wp, 'foot_l')))} cm off the mat`); set('Tuck planche', 'peak', 'Returned to at the end of each rep');
set('Shoulder lean', 'setup', `Shoulders ${r1(midSX(Wp))} cm ahead of the wrists in the planche`); set('Shoulder lean', 'peak', `${r1(midSX(Wh))} cm in the handstand`);
set('Tempo', 'setup', `${ph.planche[1]} s tuck planche`); set('Tempo', 'peak', `${r1(ph.press[1] - ph.press[0])} s press, ${r1(ph.handstand[1] - ph.handstand[0])} s handstand, ${r1(ph.lower[1] - ph.lower[0])} s lowering`);
F.finish(ex, ID, { measure: 'trunkFlexion', bad: [footMin < 0.5 && `feet touch the mat ${r1(footMin)}`].filter(Boolean) });
console.log('  footMin', r1(footMin), 'lean', r1(midSX(Wp)), 'hs angle', r1(tAng(Wh)));
