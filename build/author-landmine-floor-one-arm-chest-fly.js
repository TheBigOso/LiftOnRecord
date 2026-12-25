// Landmine Floor One Arm Chest Fly:
// lying on the mat, knees bent and feet flat (planted leg contacts, b4-floorpush lieFloor), the left hand resting
// on the stomach. The right hand holds the end of a landmine bar's sleeve (one small plate on it) with the palm up; the
// pivot sits on the floor beyond the head, in line with the right shoulder, so the bar runs back past the right side of
// the head. From the arm straight up over the shoulder (soft elbow, about 20 degrees), the arm opens out to the side in a
// fly arc until the upper arm nears the floor, then sweeps back up over the chest. The hand rides the circle where the
// bar's sphere (216 cm about the pivot) meets the arm's reach sphere about the shoulder, so the arc lies across the body
// (transverse plane) and the sleeve keeps pointing at the pivot (gear-bars landmineObjective). Authored right (the player
// mirrors).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const B = require('./families/b4-floorpush');
const C = require('./families/b3-chest');
const P4 = require('./families/b4-benchpress');
const G = require('./families/gear-bars');
const X = require('./families/gear-g3-bars');
const meta = require('./meta/landmine-floor-one-arm-chest-fly.json');

const ID = 'landmine-floor-one-arm-chest-fly', ENV = (k, d) => +(process.env[k] ?? d);
const PLATE_D = ENV('PD', 26), ELB = ENV('ELB', 20);
const { base, contacts, foot } = B.lieFloor();
let P0 = clone(base);
{ const rh = P4.restHand(P0, { lift: 3 }); for (const j of ['shoulder_l', 'elbow_l', 'wrist_l']) P0.ch[j] = clone(rh.pose.ch[j]); }
const W0 = L.fk(P0, contacts), S0 = W0.shoulder_r.p;
const dR = L.reach(ELB) + 7; // shoulder to the grip point (wrist reach plus the hand to the grip centre)
// pivot on the floor beyond the head, in line with the shoulder: the shoulder-to-pivot distance makes the hand circle pass
// straight over the shoulder (sqrt(R^2 - d^2))
const dyS = S0[1] - G.LM.pivotY, Lh = Math.sqrt(G.LM.R ** 2 - dR * dR - dyS * dyS);
const anchor = [r1(S0[0] - Lh), G.LM.pivotY, r1(S0[2])];
const BOT = ENV('BOT', 74); // arm angle from vertical at the bottom of the arc (toward the right side)
const hintAt = (f) => { const a = (BOT * (1 - f)) * Math.PI / 180; return [0.02, Math.cos(a), Math.sin(a)]; };
let guess = [[90, 90, 0, 20, 0], [90, 80, 30, 20, 90], [60, 90, -30, 20, -90], [100, 60, 0, 20, 0]];
let worst = { grip: 0, kink: 0, dist: 0 };
function key(f) {
  const p = clone(P0); p.ch.sc_r = { protract: r1(8 * f), elevate: 0 };
  const S = L.fk(p, contacts).shoulder_r.p, g = G.onSphere(anchor, G.LM.R, S, dR, hintAt(f));
  const a = (BOT * (1 - f)) * Math.PI / 180, palm = V.norm([0, Math.sin(a) * 0.9 + 0.1, -Math.cos(a)]); // palm up at the bottom, facing in at the top
  const q = G.armTo(p, g, { grip: 'handle', palm, wDir: 0.3, guesses: guess, extra: [G.landmineObjective(anchor, { w: 5 }), (W, qq) => [(qq.ch.elbow_r.flex - ELB) * 0.4]], contacts });
  const e = q.__err; delete q.__err; delete q.__cost;
  const st = G.landmineState(L.fk(q, contacts), anchor);
  worst = { grip: Math.max(worst.grip, e), kink: Math.max(worst.kink, st.kink), dist: Math.max(worst.dist, Math.abs(st.err)) };
  guess = [G.guessOf(q)]; q.ik = clone(P0.ik);
  return q;
}
const N = 6, path = [];
for (let i = N; i >= 0; i--) path.unshift({ f: i / N, pose: key(i / N) });
const settle = key(0.015);
const T = C.phaseT(meta), { poses, keyframes } = C.repKeys(path, T, settle);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [183, 0.6, 61] }, ...G.landmineProps({ anchor, plateD: PLATE_D })];
// loop: bar arc, sleeve alignment, bar / plate clear of the body and the floor, planted feet, floor
const discMin = (W) => { const f = G.handFrame(W, 'r'), t = f.thumb, c = V.add(f.p, V.scale(t, -G.LM.plateAt)); return c[1] - (PLATE_D / 2) * Math.sqrt(Math.max(0, 1 - t[1] * t[1])) - 2.5 * Math.abs(t[1]); };
const tl = L.R.buildTimeline(ex), D = ex.timeline.duration, z = { kink: 0, dist: 0, clear: { d: 1e9 }, plateFloor: 1e9, floor: 1e9, slide: 0 };
const ik0 = {};
for (let i = 0; i <= 500; i++) {
  const t = (i / 500) * D, pz = tl.pose(t), W = L.R.evalPose(L.rig, pz, contacts), s = G.landmineState(W, anchor);
  z.kink = Math.max(z.kink, s.kink); z.dist = Math.max(z.dist, Math.abs(s.err));
  const cc = G.landmineClear(W, anchor, { plateD: PLATE_D }); if (cc.d < z.clear.d) z.clear = { ...cc, d: r1(cc.d), t: +t.toFixed(2) };
  z.plateFloor = Math.min(z.plateFloor, discMin(W)); z.floor = Math.min(z.floor, L.shapeMinY(W).y);
  for (const c of contacts) { const e = W[c.chain[2]].p; if (!ik0[c.id]) ik0[c.id] = e; z.slide = Math.max(z.slide, V.len(V.sub(e, ik0[c.id]))); }
}
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const fromVert = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, 1, 0]);
set('Arm opening', 'setup', `Upper arm ${d(fromVert(Wt))} from vertical, hand over the shoulder`); set('Arm opening', 'peak', `${d(fromVert(Wb))} from vertical at the bottom, upper arm ${r1(B.armMinY(Wb))} cm above the floor`);
set('Elbow flexion', 'setup', d(C.elbowFlexOf(Wt))); set('Elbow flexion', 'peak', `${d(C.elbowFlexOf(Wb))} (soft, fixed)`);
set('Bar', 'setup', `Pivot on the floor ${r1(S0[0] - anchor[0])} cm beyond the right shoulder, toward the head`); set('Bar', 'peak', `Hand on the bar's arc (within ${r1(z.dist)} cm), plate ${r1(z.plateFloor)} cm or more above the floor`);
set('Knee flexion', 'setup', `${d(H.kneeOf(W0, 'r'))}, feet ${2 * foot[2]} cm apart`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
set('Tempo', 'setup', `Top ${T.h} s`); set('Tempo', 'peak', `${r1(T.b - T.h)} s out, ${r1(T.p - T.b)} s stretch, ${r1(T.r - T.p)} s up, ${r1(T.D - T.r)} s squeeze`);
const tf = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]); ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 3), max: Math.ceil(tf + 3) };
console.log(`Landmine Floor One Arm Chest Fly: wrote ${L.write(ex)}\n  anchor ${anchor} dR ${r1(dR)} worst ${JSON.stringify({ grip: r1(worst.grip), kink: r1(worst.kink), dist: r1(worst.dist) })}\n  loop ${JSON.stringify({ ...z, plateFloor: r1(z.plateFloor), floor: r1(z.floor), kink: r1(z.kink), dist: r1(z.dist) })} elbow ${poses.top.ch.elbow_r.flex}/${poses.bottom.ch.elbow_r.flex}`);
const fails = [];
if (worst.grip > 0.8) fails.push(`hand off its target (${worst.grip})`);
if (z.dist > 1.5) fails.push(`hand off the bar's arc (${z.dist})`);
if (z.kink > 10) fails.push(`sleeve kink ${z.kink}`);
if (z.clear.d < 0) fails.push(`bar into the body ${JSON.stringify(z.clear)}`);
if (z.plateFloor < 0.3) fails.push(`plate through the floor ${z.plateFloor}`);
if (z.slide > 0.05) fails.push('feet slide');
if (z.floor < -0.5) fails.push('below the floor');
X.report(ID, fails);
