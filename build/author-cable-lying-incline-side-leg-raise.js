// Cable Lying Incline Side Leg Raise: lying on the
// left side on an adjustable bench, hips on the seat and the trunk propped on the back pad set to a 20 degree incline (the
// trunk rises 20 degrees from the horizontal in the body frontal plane, head end up), both legs straight and stacked,
// sloping a little below the seat (the bottom hip adducted 12 degrees, so the legs run about 8 degrees below horizontal); the bottom arm lies
// along the pad above the head, the right hand rests on the right hip. An ankle strap on the right ankle runs to a pulley
// set a little below the legs, about a metre beyond the feet. The top leg lifts straight up (hip abduction, toes forward, hip slightly extended) to about 38
// degrees above the bottom leg, pauses, and lowers more slowly. Side-lying body after author-hip-abduction.js; strap and
// tower after author-cable-hip-abduction.js. Authored on the right (top) leg.
const L = require('./lib');
const { R, V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const GA = require('./families/gear-attach');
const DBH = require('./families/dumbbell');
const meta = require('./meta/cable-lying-incline-side-leg-raise.json');

const INC = 20, LIFT = 38, BOT = -12, SEAT = 40, BENCH_H = 45, BW = 30;
const zero = () => ({ rot: 0, flex: 0, latFlex: 0 });
const bench = DBH.bench({ x: -SEAT / 2, z: 0, seat: SEAT, height: BENCH_H, width: BW, angle: INC, back: 80, side: 1 });
const dir = bench.padDir, nrm = [-dir[1], dir[0], 0];
function body(pos) {
  return { root: { pos, rot: { yaw: -90, pitch: 0, roll: -90 + INC } }, ch: {
    spine_l5: zero(), spine_t12: zero(), spine_t6: zero(), neck_c7: { rot: 0, flex: 4, latFlex: -8 }, head_c1: { rot: 0, flex: 4, latFlex: -6 },
    sc_r: { protract: 4, elevate: 0 }, sc_l: { protract: 0, elevate: 10 },
    shoulder_l: { plane: 80, elev: 165, axial: 0 }, elbow_l: { flex: 20 }, wrist_l: { pron: 0, flex: 0, dev: 0 },
    shoulder_r: { plane: 20, elev: 20, axial: 0 }, elbow_r: { flex: 60 }, wrist_r: { pron: 0, flex: 0, dev: 0 },
    hip_l: { flex: 4, abd: BOT, rot: 0 }, knee_l: { flex: 4 }, ankle_l: { dorsi: -12 },
    hip_r: { flex: 0, abd: -BOT, rot: 0 }, knee_r: { flex: 2 }, ankle_r: { dorsi: -10 } } };
}
// place the body: the bottom of the pelvis on the seat, the left side of the trunk on the incline pad
const TRUNK = ['ribcage', 'chest', 'deltoid_l', 'abdomen'];
const padGap = (W) => Math.min(...TRUNK.map((id) => { const s = L.rig.shapes.find((x) => x.id === id || `${x.id}_l` === id); if (!s) return 1e9; const sid = s.bilateral ? id : s.id; void sid; let m = 1e9; for (let k = -20; k <= 20; k += 2) { const p = V.add(V.add(bench.hinge, V.scale(dir, 10 + k * 2)), [0, 0, 0]); void p; } return m; }));
void padGap;
const sideGap = (W) => { // min distance of trunk surface points from the pad plane (along its normal)
  let m = 1e9; for (const id of TRUNK) { const s = L.rig.shapes.find((x) => x.id === id.replace(/_l$/, '')); if (!s) continue; const g = R.shapeWorld(W, Object.assign({}, s, s.bilateral ? { id } : {})); if (!g) continue; const ext = Math.sqrt(g.axes.reduce((a, ax) => a + V.dot(ax, nrm) ** 2, 0)); m = Math.min(m, V.dot(V.sub(g.c, bench.hinge), nrm) - ext); } return m; };
const seatGap = (W) => Math.min(H.bottomOf(W, 'pelvis'), H.bottomOf(W, 'buttock_l')) - BENCH_H;
let pos = [bench.hinge[0] - 4, BENCH_H + 18, 0];
for (let it = 0; it < 60; it++) {
  const W = L.fk(body(pos)), gs = seatGap(W) - 0.3, gp = sideGap(W) - 0.3;
  pos = [pos[0] - gp * nrm[0] * 0.8, pos[1] - gs * 0.8 - gp * nrm[1] * 0.3, 0];
  if (Math.abs(gs) < 0.01 && Math.abs(gp) < 0.01) break;
}
pos = pos.map((v) => +v.toFixed(2));
const base = body(pos), Wb = L.fk(base);
const hand = H.handsOnHips(clone(base)); for (const j of ['shoulder_r', 'elbow_r', 'wrist_r']) base.ch[j] = clone(hand.ch[j]);
// resting top leg: lowered until the right ankle is just above the left one (12 cm between the ankle centres, the strap clear of the bottom leg)
const up = V.norm(V.sub(Wb.hip_r.p, Wb.hip_l.p));
const ABD_REST = (() => { let a = -20, b = 30; for (let i = 0; i < 40; i++) { const m = (a + b) / 2, p = clone(base); p.ch.hip_r.abd = m; const W = L.fk(p); if (V.dot(V.sub(W.ankle_r.p, W.ankle_l.p), up) > 12) b = m; else a = m; } return r1((a + b) / 2); })();
const poseAt = (f) => { const p = clone(base); p.ch.hip_r = { flex: r1(-3 * f), abd: r1(ABD_REST + LIFT * f), rot: 0 }; return p; };
const ease = (x) => x * x * (3 - 2 * x);
const poses = { rest: poseAt(0), u25: poseAt(ease(0.25)), u50: poseAt(0.5), u75: poseAt(ease(0.75)), top: poseAt(1), hold: poseAt(1.02), d70: poseAt(ease(0.7)), d40: poseAt(ease(0.4)), d15: poseAt(ease(0.15)), near: poseAt(0.03) };
const keyframes = [{ t: 0, pose: 'rest' }, { t: 0.8, pose: 'rest' }, { t: 1.1, pose: 'u25' }, { t: 1.4, pose: 'u50' }, { t: 1.7, pose: 'u75' }, { t: 2.0, pose: 'top' }, { t: 2.25, pose: 'hold' }, { t: 2.5, pose: 'top' },
  { t: 3.0, pose: 'd70' }, { t: 3.5, pose: 'd40' }, { t: 3.9, pose: 'd15' }, { t: 4.3, pose: 'near' }, { t: 4.6, pose: 'rest' }, { t: 5.0, pose: 'rest' }];
const ex = H.module_(meta, [], poses, keyframes);
const Wr = L.fk(poses.rest), Wt = L.fk(poses.top);
const PULLEY = [r1(Wr.ankle_l.p[0] - 100), r1(Wr.ankle_l.p[1] - 12), r1(Wr.ankle_l.p[2] - 12)];
const strap = GA.ankleStrap(PULLEY, { side: 'r', id: 'strap' });
ex.props = [bench.prop, EQ.cableTower(PULLEY, { offset: [-12, 0], id: 'tower' }), strap];
let lineMin = { d: 1e9 }, cable = [1e9, -1e9];
const rep = H.loopReport(ex, { planted: [], probe: (W) => { const c = GA.strapLineClear(W, strap); if (c.d < lineMin.d) lineMin = c; const k = GA.strapCable(W, strap); cable = [Math.min(cable[0], k), Math.max(cable[1], k)]; } });
const legAngle = (W) => V.angle(V.sub(W.knee_r.p, W.hip_r.p), V.sub(W.knee_l.p, W.hip_l.p));
const set = H.setKin(ex), dg = (v) => `≈${Math.round(v)}°`;
set('Hip abduction', 'setup', `${dg(ABD_REST)} (joint channel: top leg resting on the bottom leg)`); set('Hip abduction', 'peak', `${dg(poses.top.ch.hip_r.abd)} (joint channel); top thigh ${dg(legAngle(Wt))} from the bottom thigh`);
set('Pelvis and trunk', 'setup', `On the left side, pelvis on the ${BENCH_H} cm seat, trunk on the pad at ${INC}°`); set('Pelvis and trunk', 'peak', 'Unchanged (pelvis still)');
set('Cable line', 'setup', `Low pulley ${r1(Wr.ankle_l.p[0] - PULLEY[0])} cm beyond the feet; cable ${Math.round(cable[0])} cm`); set('Cable line', 'peak', `Cable ${Math.round(cable[1])} cm; clear of the body by ${lineMin.d.toFixed(1)} cm or more`);
set('Tempo', 'setup', 'Rest 0.8 s'); set('Tempo', 'peak', '1.2 s up, 0.5 s hold, 1.8 s down');
const low = {}; for (const id of ['pelvis', 'buttock_l', 'deltoid_l', 'ribcage', 'thigh_l', 'foot_l']) low[id] = +H.bottomOf(Wr, id).toFixed(1);
console.log(`Cable Lying Incline Side Leg Raise: wrote ${L.write(ex)}\n  root ${pos} rest ${ABD_REST} seatGap ${seatGap(Wr).toFixed(2)} padGap ${sideGap(Wr).toFixed(2)} low ${JSON.stringify(low)}\n  ${JSON.stringify(rep)} line ${JSON.stringify(lineMin)} cable ${cable.map(r1)}`);
if (lineMin.d < 0.5) { console.error('FAIL: cable passes through the body'); process.exitCode = 1; }
if (Math.abs(seatGap(Wr) - 0.3) > 1 || sideGap(Wr) < -1) { console.error('FAIL: body not resting on the bench'); process.exitCode = 1; }
