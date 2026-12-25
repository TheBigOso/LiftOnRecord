// Kneeling Pike Push-up (on Bench):
// kneeling with both shins along a flat 42 cm bench (knees near its end, insteps down), hands shoulder width on
// the floor in front of it, hips high so the trunk points down toward the hands and the head sits between the arms. The
// elbows bend back toward the bench and the top of the head lowers to just above the floor a little in front of the hands,
// then press back up. Bilateral. Built from author-pike-push-up.js: every key solves the root (x, y, pitch) and the hip and
// knee channels with the knee joints and ankles fixed on the bench (shins level on the pad), straight arms with the trunk
// in line at the top, and the head height / position on the way down.
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const B = require('./families/b4-floorpush');
const H = require('./families/hips');
const F = require('./families/b7-29');
const DB = require('./families/dumbbell');
const meta = require('./meta/kneeling-pike-push-up-on-bench.json');
const E = (k, v) => +(process.env[k] ?? v);

const HAND_X = 0, HAND_Z = 21, BENCH_H = 42;
const KX = E('KX', -50), KZ = 10, SHIN = 42.9;
const HEAD_BOT = 5, HEAD_AHEAD = 10, TOP_ELBOW = 6, ALIGN = E('ALIGN', 20);
const KY = BENCH_H + E('KR', 5.2), AY = BENCH_H + E('AR', 5.2);   // knee and ankle joint centres above the pad (shins resting on it)
const SHX = Math.sqrt(SHIN * SHIN - (KY - AY) ** 2);
let K = null, A = null;
const setKnees = (kx) => { K = { r: [kx, KY, KZ], l: [kx, KY, -KZ] }; A = { r: [r1(kx - SHX), AY, KZ], l: [r1(kx - SHX), AY, -KZ] }; };
setKnees(KX);
const WR = [HAND_X, B.PALM, HAND_Z], WL = [HAND_X, B.PALM, -HAND_Z];
const P0 = clone(L.POSES.plank().pose); delete P0.ik;
P0.root.pos = [-30, 85, 0]; P0.root.rot = { pitch: -150 };
for (const s of ['r', 'l']) { P0.ch[`hip_${s}`] = { flex: 70, abd: 0, rot: 0 }; P0.ch[`knee_${s}`] = { flex: 100 }; P0.ch[`ankle_${s}`] = { dorsi: E('DORSI', -72) }; }
const headLow = (W) => { let best = null; for (const id of ['hair', 'head', 'nose', 'jaw']) { const g = R.shapeWorld(W, B.shapeOf(id)), p = B.lowPoint(g); if (!best || p[1] < best[1]) best = p; } return best; };
const trunk = (W) => V.norm(V.sub(W.neck_c7.p, W.pelvis.p));
function setUpper(p, u) {
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { rot: 0, flex: 0, latFlex: 0 };
  const nf = -4 - 8 * u; p.ch.neck_c7 = { rot: 0, flex: r1(nf * 0.5) }; p.ch.head_c1 = { rot: 0, flex: r1(nf * 0.5) };
  p.ch.sc_r = { protract: r1(4 - 4 * u), elevate: r1(6 - 4 * u) }; p.ch.sc_l = clone(p.ch.sc_r);
  return p;
}
const legsFree = (W) => ['r', 'l'].flatMap((s) => [(W[`knee_${s}`].p[1] - KY) * 4, (W[`knee_${s}`].p[2] - K[s][2]) * 4, ...V.sub(V.sub(W[`ankle_${s}`].p, W[`knee_${s}`].p), [-SHX, AY - KY, 0]).map((v) => v * 4)]);
const legsAt = (W) => ['r', 'l'].flatMap((s) => [...V.sub(W[`knee_${s}`].p, K[s]).map((v) => v * 4), ...V.sub(W[`ankle_${s}`].p, A[s]).map((v) => v * 4)]);
let contacts = null;
function solve(objs, u, guess, free = false) {
  const p = setUpper(clone(guess || P0), u);
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch', 'ch.hip_r.flex', 'ch.hip_l.flex', 'ch.knee_r.flex', 'ch.knee_l.flex'], [free ? legsFree : legsAt, ...objs, L.obj.reg('ch.hip_r.flex', p.ch.hip_r.flex, 0.001)], { iters: 600 });
  let q = s.pose; q.__cost = s.cost;
  return q;
}
const top0 = solve([(W) => [(B.dist(W.shoulder_r.p, WR) - L.reach(TOP_ELBOW)) * 4], (W) => [(V.angle(trunk(W), V.sub(WR, W.shoulder_r.p)) - ALIGN) * 0.5], (W) => [(W.knee_r.p[0] - KX) * 0.05]], 0, null, true);
setKnees(r1(L.fk(top0).knee_r.p[0]));
// contacts from the solved top: hands palm down, shins/insteps on the pad (foot orientation as drawn)
const Wt0 = L.fk(top0);
contacts = [Object.assign(L.handContact('r'), { pole: [-1, 0.3, 0.42] }), Object.assign(L.handContact('l'), { pole: [-1, 0.3, -0.42] }),
  Object.assign(L.legContact('r'), { label: 'Right shin (bench)', pole: [0.4, -1, 0.05], handRot: H.qArr(Wt0.ankle_r.q) }), Object.assign(L.legContact('l'), { label: 'Left shin (bench)', pole: [0.4, -1, -0.05], handRot: H.qArr(Wt0.ankle_l.q) })];
function finishPose(q0) {
  let q = clone(q0); const c = q.__cost; delete q.__cost;
  q.ik = { arm_r: { target: WR.slice(), weight: 1 }, arm_l: { target: WL.slice(), weight: 1 }, leg_r: { target: A.r.slice(), weight: 1 }, leg_l: { target: A.l.slice(), weight: 1 } };
  for (const sd of ['r', 'l']) { q = B.matchLeg(q, sd, contacts); q = B.matchArm(q, sd, contacts); }
  q.__cost = c; return q;
}
const top = finishPose(top0);
const Wt = L.fk(top, contacts), h0 = headLow(Wt);
const keyAt = (u, prev) => finishPose(solve([(W) => { const h = headLow(W); return [(h[1] - (h0[1] + (HEAD_BOT - h0[1]) * u)) * 3, (h[0] - (h0[0] + (HAND_X + HEAD_AHEAD - h0[0]) * u)) * 1]; }], u, prev));
const ease = (f) => f * f * (3 - 2 * f);
const ph = meta.timeline.phases, Th = ph[0].end, Tb = ph[1].end, Tp = ph[2].end, Tr = ph[3].end, D = meta.timeline.duration;
const poses = { top }, keyframes = [{ t: 0, pose: 'top' }, { t: Th, pose: 'top' }];
let prev = top; const N = 6;
for (let i = 1; i <= N; i++) { const q = keyAt(ease(i / N), prev); prev = q; const nm = i === N ? 'bottom' : `down${i}`; poses[nm] = q; keyframes.push({ t: +(Th + ((Tb - Th) * i) / N).toFixed(3), pose: nm }); }
poses.bottomHold = keyAt(0.985, poses.bottom); keyframes.push({ t: +((Tb + Tp) / 2).toFixed(3), pose: 'bottomHold' }, { t: Tp, pose: 'bottom' });
for (let i = 1; i < 4; i++) { const nm = `up${i}`; poses[nm] = keyAt(1 - ease(i / 4), poses.bottom); keyframes.push({ t: +(Tp + ((Tr - Tp) * i) / 4).toFixed(3), pose: nm }); }
keyframes.push({ t: Tr, pose: 'top' }, { t: D, pose: 'top' });
const costs = Object.entries(poses).map(([k, p]) => [k, +p.__cost.toFixed(3)]); for (const p of Object.values(poses)) delete p.__cost;

const ex = H.module_(meta, contacts, poses, keyframes);
// flat bench along X under the shins: its front end just ahead of the knees
const LEN = 110, FRONT = r1(K.r[0] + 9), bench = DB.bench({ x: r1(FRONT - LEN / 2), seat: LEN, height: BENCH_H, width: 30, angle: 0, back: 0 });
const benchBox = { center: [FRONT - LEN / 2, 0, 0], size: [LEN, BENCH_H, 30] };
ex.props = [bench.prop];
const F16 = require('./families/b6-16');
const BODY = L.rig.shapes.map((s) => s.id).filter((id) => !/^(foot|toe|shank|calf)_/.test(id));
const rep = F.CA.scan(ex, { bench: (W) => F16.boxClear(W, benchBox, BODY).d, shin: (W) => Math.min(H.bottomOf(W, 'shank_r'), H.bottomOf(W, 'shank_l')) - BENCH_H, foot: (W) => Math.min(H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'foot_l')) - BENCH_H });
const Wb = L.fk(poses.bottom, contacts), hb = headLow(Wb);
const hipAng = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), V.sub(W.knee_r.p, W.hip_r.p));
const trunkH = (W) => { const t = trunk(W); return Math.atan2(-t[1], t[0]) / R.DEG; };
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Hip angle', 'setup', `${d(hipAng(Wt))} between trunk and thighs; knees ${d(H.kneeOf(Wt, 'r'))} on the bench`); set('Hip angle', 'peak', `${d(hipAng(Wb))} at the bottom (hips stay high)`);
set('Elbow flexion', 'setup', `${d(B.elbowFlexOf(Wt))} (arms straight, not locked)`); set('Elbow flexion', 'peak', `${d(B.elbowFlexOf(Wb))} at the bottom`);
set('Trunk angle', 'setup', `Trunk ${d(trunkH(Wt))} below horizontal (head down)`); set('Trunk angle', 'peak', `${d(trunkH(Wb))} at the bottom`);
set('Head position', 'setup', 'Head between the arms'); set('Head position', 'peak', `Lowest head point ${r1(hb[1])} cm above the floor, ${r1(hb[0] - HAND_X)} cm in front of the wrists`);
set('Hand width', 'setup', `Wrists ${2 * HAND_Z} cm apart; knees on the ${BENCH_H} cm bench ${r1(HAND_X - K.r[0])} cm behind the hands`); set('Hand width', 'peak', 'Unchanged (hands and shins planted)');
set('Tempo', 'setup', `Top ${Th} s`); set('Tempo', 'peak', `${r1(Tb - Th)} s down, ${r1(Tp - Tb)} s pause, ${r1(Tr - Tp)} s up, ${r1(D - Tr)} s at the top`);
F.finish(ex, rep, { extra: [rep.bench[0] < -0.6 && `body into the bench ${rep.bench[0]}`, Math.abs(rep.shin[0]) > 1.5 && `shins not on the pad ${rep.shin}`, rep.foot[0] < -0.8 && `foot into the pad ${rep.foot}`] });
console.log(`  costs ${JSON.stringify(costs)}\n  top hipAng ${r1(hipAng(Wt))} hip ${top.ch.hip_r.flex} knee ${top.ch.knee_r.flex} trunk ${r1(trunkH(Wt))} head ${h0.map(r1)} bottom elbow ${r1(B.elbowFlexOf(Wb))} head ${hb.map(r1)}`);
if (process.env.DBG) for (const [n, p] of Object.entries(poses)) { const W = L.fk(p); console.log(n, 'leg', legsAt(W).map((v) => r1(v / 4)).join(','), 'head', headLow(W).map(r1), 'sh-hand', r1(B.dist(W.shoulder_r.p, WR)), 'reach', r1(L.reach(6)), 'root', JSON.stringify(p.root), p.ch.hip_r.flex, p.ch.knee_r.flex); }
