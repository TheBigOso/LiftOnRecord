// Handstand Push-up from Kneeling Position:
// the kneeling (box) handstand push-up, a vertical press with the knees supported. Knees and shins rest on top
// of a hip-high box (70 cm) behind the hands (shins level on the box, insteps down), hips stacked above the shoulders
// with the thighs sloping down to the box, hands shoulder width on the floor, arms straight, trunk near vertical
// upside down. Bend the
// elbows and lower the head toward the floor a little in front of the hands (head and hands make a triangle), then press
// back to straight arms. Bilateral. Palms planted (arm contacts); ankles planted on the box (leg contacts); each key solves
// the root and the leg channels (hips and knees) so the ankles stay on their box points and the knees stay on the box
// top, with the arm reach (top) or the head target (lower keys) as in author-pike-push-up.js.
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const B = require('./families/b4-floorpush');
const H = require('./families/hips');
const meta = require('./meta/handstand-push-up-from-kneeling-position.json');

const env = (k, d) => +(process.env[k] ?? d);
const HAND_Z = 21, BOX_H = env('BOX_H', 70), HEAD_BOT = 5, HEAD_AHEAD = 9, TOP_ELBOW = 6, KNEE_R = 5.2, FOOT_Z = 10;
const ANKLE_X = env('ANKLE_X', -78);   // ankle points on the box top (behind the hands)
const contacts = [Object.assign(L.handContact('r'), { pole: [-1, 0.3, 0.45] }), Object.assign(L.handContact('l'), { pole: [-1, 0.3, -0.45] }), L.legContact('r'), L.legContact('l')];
const WR = [0, B.PALM, HAND_Z], WL = [0, B.PALM, -HAND_Z];
// shins level on the box, foot pointed back (instep down): standing foot turned so the toes point -X and the sole faces up
const footRot = H.qArr(Q.axis([0, 0, 1], -90 - 45));
for (const c of contacts.slice(2)) { c.handRot = footRot; c.pole = [0, -1, 0]; }
const AT = { r: [ANKLE_X, r1(BOX_H + 4.2), FOOT_Z], l: [ANKLE_X, r1(BOX_H + 4.2), -FOOT_Z] };
const P0 = clone(L.POSES.plank().pose); delete P0.ik;
P0.ch.hip_r = { flex: 100, abd: 0, rot: 0 }; P0.ch.hip_l = clone(P0.ch.hip_r); P0.ch.knee_r = { flex: 90 }; P0.ch.knee_l = { flex: 90 }; P0.ch.ankle_r = { dorsi: -45 }; P0.ch.ankle_l = { dorsi: -45 };
P0.root.pos = [-20, 95, 0]; P0.root.rot = { pitch: -160 };
const headLow = (W) => { let best = null; for (const id of ['hair', 'head', 'nose', 'jaw']) { const g = R.shapeWorld(W, B.shapeOf(id)), p = B.lowPoint(g); if (!best || p[1] < best[1]) best = p; } return best; };
const trunk = (W) => V.norm(V.sub(W.neck_c7.p, W.pelvis.p));
function setUpper(p, u) {
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { rot: 0, flex: 0, latFlex: 0 };
  const nf = -6 - 8 * u; p.ch.neck_c7 = { rot: 0, flex: r1(nf * 0.5) }; p.ch.head_c1 = { rot: 0, flex: r1(nf * 0.5) };
  p.ch.sc_r = { protract: r1(2 - 2 * u), elevate: r1(14 - 8 * u) }; p.ch.sc_l = clone(p.ch.sc_r);
  return p;
}
const legObj = (W) => [...V.sub(W.ankle_r.p, AT.r).map((v) => v * 3), (W.knee_r.p[1] - (BOX_H + KNEE_R)) * 3];
const tie = (W, q) => [(q.ch.hip_l.flex - q.ch.hip_r.flex) * 3, (q.ch.knee_l.flex - q.ch.knee_r.flex) * 3, (q.ch.ankle_l.dorsi - q.ch.ankle_r.dorsi) * 3, Math.max(0, q.ch.hip_r.flex - 136) * 3];
const PATHS = ['root.pos.0', 'root.pos.1', 'root.rot.pitch', 'ch.hip_r.flex', 'ch.hip_l.flex', 'ch.knee_r.flex', 'ch.knee_l.flex'];
function solve(objs, u, guess) {
  const p = setUpper(clone(guess || P0), u);
  const s = L.solvePose(p, PATHS, [legObj, tie, ...objs], { iters: 600 });
  let q = s.pose;
  q.ik = { arm_r: { target: WR.slice(), weight: 1 }, arm_l: { target: WL.slice(), weight: 1 }, leg_r: { target: AT.r.slice(), weight: 1 }, leg_l: { target: AT.l.slice(), weight: 1 } };
  for (const sd of ['r', 'l']) { q = B.matchLeg(q, sd, contacts); q = B.matchArm(q, sd, contacts); }
  q.__cost = s.cost;
  return q;
}
const top = solve([(W) => [(B.dist(W.shoulder_r.p, WR) - L.reach(TOP_ELBOW)) * 4], (W) => [((W.shoulder_r.p[0] - WR[0]) - env('SHX', -4)) * 0.6]], 0);
const Wt = L.fk(top, contacts), h0 = headLow(Wt);
const keyAt = (u, prev) => solve([(W) => { const h = headLow(W); return [(h[1] - (h0[1] + (HEAD_BOT - h0[1]) * u)) * 3, (h[0] - (h0[0] + (HEAD_AHEAD - h0[0]) * u)) * 1]; }], u, prev);
const ease = (f) => f * f * (3 - 2 * f);
const ph = meta.timeline.phases, Th = ph[0].end, Tb = ph[1].end, Tp = ph[2].end, Tr = ph[3].end, D = meta.timeline.duration;
const poses = { top }, keyframes = [{ t: 0, pose: 'top' }, { t: Th, pose: 'top' }];
let prev = top; const N = 6;
for (let i = 1; i <= N; i++) { const q = keyAt(ease(i / N), prev); prev = q; const nm = i === N ? 'bottom' : `down${i}`; poses[nm] = q; keyframes.push({ t: +(Th + ((Tb - Th) * i) / N).toFixed(3), pose: nm }); }
poses.bottomHold = keyAt(0.985, poses.bottom); keyframes.push({ t: +((Tb + Tp) / 2).toFixed(3), pose: 'bottomHold' }, { t: Tp, pose: 'bottom' });
for (let i = 1; i < 4; i++) { const nm = `up${i}`; poses[nm] = keyAt(1 - ease(i / 4), poses.bottom); keyframes.push({ t: +(Tp + ((Tr - Tp) * i) / 4).toFixed(3), pose: nm }); }
keyframes.push({ t: Tr, pose: 'top' }, { t: D, pose: 'top' });
const costs = Object.entries(poses).map(([k, p]) => [k, +p.__cost.toFixed(4)]); for (const p of Object.values(poses)) delete p.__cost;
require('./families/b6-14').wrapPoses(poses);

const ex = H.module_(meta, contacts, poses, keyframes);
// box: from just behind the knees back past the feet
const Wk = L.fk(top, contacts), kneeX = Math.max(Wk.knee_r.p[0], Wk.knee_l.p[0]);
const x1 = r1(kneeX + 6), x0 = r1(Math.min(Wk.toe_r.p[0], Wk.ankle_r.p[0]) - 8);
ex.props = [{ id: 'box', kind: 'box', center: [r1((x0 + x1) / 2), 0, 0], size: [r1(x1 - x0), BOX_H, 50] }, { id: 'mat', kind: 'mat', center: [20, 0, 0], size: [90, 0.6, 70] }];
const box = { center: ex.props[0].center, size: ex.props[0].size };
const HB = require('./families/b6-16');
const pr = { box: { d: 1e9 }, knee: [1e9, -1e9] };
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], probe: (W) => {
  const ids = HB.shapeIdsAll.filter((id) => !/^(foot_|toe|shank_|calf_)/.test(id)); const b = HB.boxClear(W, box, ids); if (b.d < pr.box.d) pr.box = b;
  const k = W.knee_r.p[1] - BOX_H; pr.knee = [Math.min(pr.knee[0], k), Math.max(pr.knee[1], k)];
} });
const legBox = HB.boxClear(L.fk(top, contacts), box, HB.shapeIdsAll.filter((id) => /^(shank_|calf_)/.test(id)));
const Wb = L.fk(poses.bottom, contacts), hb = headLow(Wb);
const hipAng = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), V.sub(V.scale(V.add(W.knee_r.p, W.knee_l.p), 0.5), V.scale(V.add(W.hip_r.p, W.hip_l.p), 0.5)));
const trunkV = (W) => { const t = trunk(W); return Math.acos(Math.max(-1, Math.min(1, -t[1]))) / R.DEG; };
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Hip angle', 'setup', `${d(hipAng(Wt))} between trunk and thighs (knees on a ${BOX_H} cm box)`); set('Hip angle', 'peak', `${d(hipAng(Wb))} at the bottom`);
set('Elbow flexion', 'setup', `${d(B.elbowFlexOf(Wt))} (arms straight, not locked)`); set('Elbow flexion', 'peak', `${d(B.elbowFlexOf(Wb))} at the bottom`);
set('Trunk angle', 'setup', `Trunk ${d(trunkV(Wt))} from vertical (head down)`); set('Trunk angle', 'peak', `${d(trunkV(Wb))} from vertical at the bottom`);
set('Head position', 'setup', 'Head between the arms'); set('Head position', 'peak', `Lowest head point ${r1(hb[1])} cm above the floor, ${r1(hb[0])} cm in front of the wrists`);
set('Hand width', 'setup', `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(B.dist(Wt.shoulder_r.p, Wt.shoulder_l.p))} cm)`); set('Hand width', 'peak', 'Unchanged (hands planted, knees and shins on the box)');
set('Tempo', 'setup', `Top ${Th} s`); set('Tempo', 'peak', `${r1(Tb - Th)} s down, ${r1(Tp - Tb)} s pause, ${r1(Tr - Tp)} s up, ${r1(D - Tr)} s at the top`);
const hf = (p) => p.ch.hip_r.flex;
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(Math.min(...Object.values(poses).map(hf)) - 3), max: Math.ceil(Math.max(...Object.values(poses).map(hf)) + 3) };
console.log(`HSPU from kneeling: wrote ${L.write(ex)}\n  costs ${JSON.stringify(costs)}\n  top hipAng ${hipAng(Wt).toFixed(0)} trunk ${trunkV(Wt).toFixed(0)} hip ${top.ch.hip_r.flex} knee ${top.ch.knee_r.flex}; bottom elbow ${B.elbowFlexOf(Wb).toFixed(0)} head ${hb.map(r1)}\n  box ${JSON.stringify(pr.box)} legBox ${JSON.stringify(legBox)} kneeY ${pr.knee.map(r1)} props ${JSON.stringify(ex.props[0])}\n  loop ${JSON.stringify(rep)}`);
require('./families/b6-14').finishChecks(ex, 'handstand-push-up-from-kneeling-position', rep);
if (pr.box.d < -1) { console.error('FAIL: body into the box'); process.exitCode = 1; }
if (Math.max(...costs.filter((c) => c[0] !== 'top').map((c) => c[1])) > 0.05) { console.error('FAIL: key solve'); process.exitCode = 1; }
