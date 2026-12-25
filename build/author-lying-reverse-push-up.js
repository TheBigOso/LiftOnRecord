// Lying Reverse Push-up.
// Lying on the back on a mat, knees bent about 80 degrees with the feet flat (planted contacts), elbows
// bent about 90 degrees beside the trunk with the upper arms on the mat and the forearms pointing up. Drive the elbows into
// the mat and squeeze the shoulder blades together: the thoracic spine extends and the chest and upper back lift off the
// mat; hold, lower. The pelvis stays down; the elbows stay on the same spots (each arm solved so the elbow joint holds its
// floor point and the forearm stays vertical). Lying base and planted feet from core-a.
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/core-a');
const H = require('./families/hips');
const X = require('./families/b6-14');
const K = require('./families/b8-27');
const ID = 'lying-reverse-push-up';
const meta = require('./families/b8-27-meta').write(ID);

const B = C.lie({ kneeFlex: 80 });
const PF = C.plantFeet(B.pose, 80);
const base = PF.pose, contacts = PF.contacts;
const ARMS = ['upperarm_r', 'elbow_r', 'triceps_r', 'biceps_r', 'deltoid_r'].filter((id) => L.rig.shapes.some((s) => s.id === id));
const W0 = L.fk(base, contacts);
const EX = r1(W0.shoulder_r.p[0] + 20), EZ = r1(W0.shoulder_r.p[2] + 8);
const AP = ['ch.shoulder_r.plane', 'ch.shoulder_r.elev', 'ch.shoulder_r.axial', 'ch.elbow_r.flex'];
// right arm: elbow joint at (EX, y, EZ), forearm vertical, upper arm resting `clr` cm above the mat (y solved on the
// lying pose, then held for every key); the left arm copies the channels (the pose is symmetric)
let EY = null;
function arm(p) {
  const q = clone(p);
  q.ch.shoulder_r = { plane: 20, elev: 15, axial: 80 }; q.ch.elbow_r = { flex: 90 }; q.ch.wrist_r = { pron: 0, flex: 0, dev: 0 };
  const objs = [(W) => [(W.elbow_r.p[0] - EX) * 3, (W.elbow_r.p[2] - EZ) * 3], (W) => [(W.wrist_r.p[0] - W.elbow_r.p[0]) * 2, (W.wrist_r.p[2] - W.elbow_r.p[2]) * 2],
    (W) => (EY == null ? [(C.minOf(W, ARMS) - 0.3) * 3] : [(W.elbow_r.p[1] - EY) * 3, Math.min(0, C.minOf(W, ARMS) - 0.2) * 3]), C.limitPen(AP, 6), L.obj.reg('ch.elbow_r.flex', 90, 0.02)];
  let best = null;
  for (const ax of [80, 40, 0, -40]) { const q0 = clone(q); q0.ch.shoulder_r.axial = ax; const r = L.solvePose(q0, AP, objs, { iters: 400 }); if (!best || r.cost < best.cost) best = r; }
  const out = best.pose; for (const pth of AP) L.setPathV(out, pth, r1(L.getPath(out, pth)));
  out.ch.shoulder_r.axial = r1(L.wrap(out.ch.shoulder_r.axial)); out.ch.shoulder_r.plane = r1(L.wrap(out.ch.shoulder_r.plane));
  if (EY == null) EY = L.fk(out, contacts).elbow_r.p[1];
  for (const j of ['shoulder', 'elbow', 'wrist']) out.ch[`${j}_l`] = clone(out.ch[`${j}_r`]);
  out.__cost = best.cost;
  return out;
}
// lift u (0..1): thoracic extension, shoulder blades retracted and depressed, neck long
function lift(u) {
  const p = clone(base);
  p.ch.spine_t12 = Object.assign({}, p.ch.spine_t12, { flex: r1(base.ch.spine_t12.flex - 14 * u) });
  p.ch.spine_t6 = Object.assign({}, p.ch.spine_t6, { flex: r1(base.ch.spine_t6.flex - 12 * u) });
  p.ch.sc_r = { protract: r1(-14 * u), elevate: r1(-4 * u) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: r1(base.ch.neck_c7.flex + 4 * u) }; p.ch.head_c1 = { rot: 0, flex: r1(base.ch.head_c1.flex + 2 * u) };
  // the back of the head stays where it rests and the buttocks stay on the mat: root pitch and height solved
  const S0 = L.fk(base, contacts).shoulder_r.p[1], RISE = +(process.env.RISE || 7);
  let q = L.solvePose(p, ['root.rot.pitch', 'root.pos.1'], [(W) => [(W.shoulder_r.p[1] - S0 - RISE * u) * 3, (C.bottomOf(W, 'buttock_r') - C.bottomOf(L.fk(base, contacts), 'buttock_r')) * 3]], { iters: 300 }).pose;
  q.root.rot.pitch = r1(q.root.rot.pitch); q.root.pos[1] = +q.root.pos[1].toFixed(2);
  q = C.fitLeg(C.fitLeg(q, 'r', PF.targets.r, contacts), 'l', PF.targets.l, contacts);
  q.ik = clone(base.ik);
  return arm(q);
}
const poses = { lie: lift(0), u30: lift(0.3), u65: lift(0.65), top: lift(1), hold: lift(1.04), d50: lift(0.5) };
const cost = Math.max(...Object.values(poses).map((p) => p.__cost)); for (const p of Object.values(poses)) delete p.__cost;
const keyframes = K.kf(meta, [['lie', 'setup', 0], ['lie', 'setup', 1], ['u30', 'press', 0.3], ['u65', 'press', 0.62], ['top', 'press', 1], ['hold', 'hold', 0.5], ['top', 'hold', 1], ['d50', 'lower', 0.5], ['lie', 'lower', 1], ['lie', 'end']]);
const ex = C.buildModule(meta, poses, keyframes, contacts);
K.unwrapKeys(ex);
ex.props = [{ id: 'mat', kind: 'mat', center: [10, 0, 0], size: [183, 0.6, 61] }];
const rep = C.scan(ex, { shY: (W) => W.shoulder_r.p[1], elbowY: (W) => W.elbow_r.p[1], elbowX: (W) => W.elbow_r.p[0], back: (W) => Math.min(C.bottomOf(W, 'chest'), C.bottomOf(W, 'traps_r')), but: (W) => C.bottomOf(W, 'buttock_r') });
const pk = X.fitMeasure(ex, 'trunkFlexion', 2);
const Wl = L.fk(poses.lie, contacts), Wt = L.fk(poses.top, contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Upper back lift', 'setup', 'Upper back on the mat'); set('Upper back lift', 'peak', `Shoulder joints ${r1(Wt.shoulder_r.p[1] - Wl.shoulder_r.p[1])} cm higher; upper back ${r1(rep.back[1])} cm off the mat`);
set('Elbows', 'setup', `${d(poses.lie.ch.elbow_r.flex)}, upper arms on the mat beside the trunk`); set('Elbows', 'peak', `${d(poses.top.ch.elbow_r.flex)}, elbows held on the same spot (moves ${r1(Math.max(rep.elbowX[1] - rep.elbowX[0], rep.elbowY[1] - rep.elbowY[0]))} cm)`);
set('Shoulder blades', 'setup', 'Neutral'); set('Shoulder blades', 'peak', `Retracted ${-poses.top.ch.sc_r.protract}° and depressed ${-poses.top.ch.sc_r.elevate}°`);
set('Tempo', 'setup', 'Lying 0.6 s'); set('Tempo', 'peak', '1.2 s up, 1 s hold, 1.4 s down');
K.done(ex, ID, { slide: rep.slide, floor: rep.floor }, [[rep.limits.length === 0, `limits ${rep.limits.slice(0, 3)}`], [cost < 60, `arm solve cost ${cost}`], [rep.but[1] < 1.5, 'pelvis lifts']]);
console.log(`Lying Reverse Push-up: wrote ${L.write(ex)} peak ${pk.toFixed(1)} cost ${cost.toFixed(3)} EY ${r1(EY)}\n  ${JSON.stringify(rep)}`);
if (process.env.DBG) for (const n of Object.keys(poses)) { const W = L.fk(poses[n], contacts); console.log(n, JSON.stringify(poses[n].ch.shoulder_r), poses[n].ch.elbow_r.flex, 'E', W.elbow_r.p.map(r1), 'Wr', W.wrist_r.p.map(r1), 'S', W.shoulder_r.p.map(r1), 'armMin', r1(C.minOf(W, ARMS)), JSON.stringify(poses[n].ch.sc_r)); }
