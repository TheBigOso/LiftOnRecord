// Ring Elevated Pike Push-up from deficit:
// the feet hang in suspension foot cradles (one strap per foot from a pull-up bar; src/gear/g3-bars.js
// 'cradle') about 55 cm off the floor, the hands on two low blocks (15 cm, the deficit) a little wider than the shoulders,
// hips piked about 95 degrees with straight legs. Bend the elbows back and lower the head between the blocks below hand
// level, then press back to straight arms. Each key solves root x / y / pitch: top = straight arms with the trunk close
// to the arm line and the feet at cradle height; lower keys = the right cradle on its strap sphere and the lowest head
// point / its x interpolated to the bottom. Hands planted (palms down on the blocks). Bilateral.
const L = require('./lib');
const { V, R, r1, clone } = L;
const H = require('./families/hips');
const B = require('./families/b4-floorpush');
const X = require('./families/gear-g3-bars');
const K = require('./families/b7-18');
const meta = require('./families/b7-18-meta').write('ring-elevated-pike-push-up-from-deficit');

const ID = 'ring-elevated-pike-push-up-from-deficit', ENV = (k, d) => +(process.env[k] ?? d);
const BLOCK = ENV('BLOCK', 15), HZ = 24, HC = ENV('HC', 55), HIP = ENV('HIP', 95), ALIGN = ENV('ALIGN', 22), HEAD_BOT = ENV('HEADB', 5), HEAD_AHEAD = ENV('HEADX', 6);
const WR = [0, BLOCK + B.PALM, HZ], WL = [0, BLOCK + B.PALM, -HZ];
const contacts = [Object.assign(L.handContact('r'), { label: 'Right hand (block)', pole: [-1, 0.3, 0.45] }), Object.assign(L.handContact('l'), { label: 'Left hand (block)', pole: [-1, 0.3, -0.45] })];
const base = clone(L.POSES.plank().pose); delete base.ik;
for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) base.ch[j] = K.zs();
Object.assign(base.ch, { hip_r: { flex: HIP, abd: 1, rot: 0 }, hip_l: { flex: HIP, abd: 1, rot: 0 }, knee_r: { flex: 2 }, knee_l: { flex: 2 }, ankle_r: { dorsi: -22 }, ankle_l: { dorsi: -22 } });
base.root = { pos: [-30, 95, 0], rot: { pitch: -140 } };
const headLow = (W) => { let best = null; for (const id of ['hair', 'head', 'nose', 'jaw']) { const p = B.lowPoint(R.shapeWorld(W, B.shapeOf(id))); if (!best || p[1] < best[1]) best = p; } return best; };
const trunk = (W) => V.norm(V.sub(W.neck_c7.p, W.pelvis.p));
const upper = (p, u) => { p.ch.sc_r = { protract: r1(6 - 4 * u), elevate: r1(6 - 4 * u) }; p.ch.sc_l = clone(p.ch.sc_r); p.ch.neck_c7 = { rot: 0, flex: r1(-3 - 4 * u) }; p.ch.head_c1 = { rot: 0, flex: r1(-3 - 4 * u) }; return p; };
function solve(p, objs) {
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], objs, { iters: 600 });
  let q = s.pose; q.ik = { arm_r: { target: WR.slice(), weight: 1 }, arm_l: { target: WL.slice(), weight: 1 } };
  for (const sd of ['r', 'l']) q = B.matchArm(q, sd, contacts);
  q.__cost = s.cost; return q;
}
const top = solve(upper(clone(base), 0), [(W) => [(V.len(V.sub(W.shoulder_r.p, WR)) - L.reach(5)) * 4], (W) => [(V.angle(trunk(W), V.sub(WR, W.shoulder_r.p)) - ALIGN) * 0.5], (W) => [(X.cradlePoint(W, 'r')[1] - HC) * 3]]);
const Wt = L.fk(top, contacts), C0 = { r: X.cradlePoint(Wt, 'r'), l: X.cradlePoint(Wt, 'l') };
const anchors = { r: [r1(C0.r[0] + ENV('D', 12)), 215, r1(C0.r[2])], l: [r1(C0.l[0] + ENV('D', 12)), 215, r1(C0.l[2])] };
const Ls = V.len(V.sub(C0.r, anchors.r)), h0 = headLow(Wt);
const sphere = (W) => ['r', 'l'].map((sd) => (V.len(V.sub(X.cradlePoint(W, sd), anchors[sd])) - Ls) * 3);
const keyAt = (u, prev) => { const p = upper(clone(prev), u); delete p.ik; return solve(p, [sphere, (W) => { const h = headLow(W); return [(h[1] - (h0[1] + (HEAD_BOT - h0[1]) * u)) * 3, (h[0] - (h0[0] + (WR[0] + HEAD_AHEAD - h0[0]) * u)) * 1]; }]); };
const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], poses = {}, costs = [];
let prev = top;
FS.forEach((u, i) => { const q = i === 0 ? top : keyAt(u, prev); costs.push(+q.__cost.toFixed(3)); poses[`p${i}`] = q; prev = q; });
for (const p of Object.values(poses)) delete p.__cost;
K.wrapAll(poses);
const kf = K.downUp(meta, FS, ['lower', 'bottom', 'press']);
const ex = H.module_(meta, contacts, poses, kf.keyframes);
const bar = require('./families/equip').pullupBar({ x: anchors.r[0], height: 216.6, width: 120 });
const blocks = ['r', 'l'].map((sd) => ({ id: `block_${sd}`, kind: 'box', center: [0, 0, sd === 'r' ? HZ : -HZ], size: [16, BLOCK, 13] }));
ex.props = [bar.prop, ...X.cradleProps(anchors), ...blocks];
const tl = R.buildTimeline(ex), Ws = [];
for (let i = 0; i <= 160; i++) Ws.push(R.evalPose(L.rig, tl.pose((i / 160) * kf.D), contacts));
const cl = X.cradleLoop(Ws, anchors, Ls), rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'] });
let blk = { d: 1e9 }; Ws.forEach((W, i) => { for (const b of blocks) { const c = X.boxClear(W, b, /^(hand|thumb|forearm)_/); if (c.d < blk.d) blk = { d: r1(c.d), id: c.id, i }; } });
const N = FS.length - 1, Wb = L.fk(poses[`p${N}`], contacts), hb = headLow(Wb);
const hipAng = (W) => Math.round(V.angle(V.sub(W.neck_c7.p, W.pelvis.p), V.sub(W.ankle_r.p, W.hip_r.p)));
const set = H.setKin(ex);
set('Hip angle', 'setup', `≈${hipAng(Wt)}° between trunk and legs (hip flexion ${HIP}°)`); set('Hip angle', 'peak', `≈${hipAng(Wb)}° at the bottom; hips stay high`);
set('Elbow flexion', 'setup', `≈${Math.round(B.elbowFlexOf(Wt))}° (arms straight)`); set('Elbow flexion', 'peak', `≈${Math.round(B.elbowFlexOf(Wb))}° at the bottom`);
set('Head position', 'setup', `Lowest head point ${r1(h0[1])} cm above the floor`); set('Head position', 'peak', `${r1(hb[1])} cm above the floor, ${r1(BLOCK - hb[1])} cm below the block tops, ${r1(hb[0] - WR[0])} cm in front of the wrists`);
set('Straps', 'setup', `One strap per foot, ${r1(Ls)} cm from anchors ${anchors.r[1]} cm up; cradles ${HC} cm off the floor`); set('Straps', 'peak', `Feet swing ${r1(X.cradlePoint(Wb, 'r')[0] - C0.r[0])} cm on the strap arcs; straps at least ${cl.clear.d} cm off the body`);
set('Tempo', 'setup', `Top ${kf.t0} s`); set('Tempo', 'peak', `${r1(kf.t1 - kf.t0)} s down, ${r1(kf.t2 - kf.t1)} s pause, ${r1(kf.t3 - kf.t2)} s up`);
K.measureFit(ex, 'hipFlexion', 4);
const fails = [];
if (cl.len[1] - cl.len[0] > 1.5) fails.push(`foot straps change length ${r1(cl.len[1] - cl.len[0])}`);
if (cl.clear.d < 0) fails.push(`foot strap through the body ${JSON.stringify(cl.clear)}`);
if (rep.slide > 0.05) fails.push(`hands slide ${rep.slide}`);
if (rep.floor < 1) fails.push(`near the floor ${JSON.stringify(rep.floorAt)} ${rep.floor}`);
if (blk.d < -0.5) fails.push(`body into a block ${JSON.stringify(blk)}`);
if (Math.max(...costs) > 0.5) fails.push(`keys not solved ${costs}`);
console.log(`Ring Elevated Pike Push-up from deficit: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs, anchors, Ls: r1(Ls), C0: C0.r.map(r1), cl, blk, rep: { floor: rep.floor, at: rep.floorAt, slide: rep.slide }, elbow: Math.round(B.elbowFlexOf(Wb)), head: hb.map(r1) })}`);
K.report(ID, fails);
