// Dumbbell Seated Upright Alternate Squeeze Press:
// sitting tall near the front of a bench (a seat box), feet flat (planted), two dumbbells held with a
// neutral grip (palms facing) pressed together in front of the chest. The right dumbbell is pressed straight forward at
// chest height to arm's length while the left one stays squeezed at the chest, then returns; the left arm does the same.
// Each key is a right-arm solve onto a point on the press line (b7-19.js solveSpec: gear-bars armTo with palm / thumb
// wishes and an elbow hint); the left arm uses the same channel values (mirrored by the rig) at its own phase. Seated base
// b7-19.js chairBase (b5-cablepull seatedBox), seat box only.
const L = require('./lib');
const { V, r1, clone } = L;
const Y = require('./families/b7-19');
const H = require('./families/hips');
const K = require('./families/b7-11');
const M = require('./families/b6-14');
const B3 = require('./families/b3-back');
const EQ = require('./families/equip');
const FB = require('./families/b8-40');
const meta = require('./meta/dumbbell-seated-upright-alternate-squeeze-press.json');
const base = Y.chairBase(), P0 = clone(base.pose), contacts = base.contacts;
const W0 = L.fk(P0, contacts), S = W0.shoulder_r.p, SZ = [30, 12, 12];
const R0 = Y.gripReach(P0, 10, contacts);
// press line, relative to the right shoulder joint: from the squeeze at the chest to arm's length at the same height
const Z_IN = 6.5 - S[2], G0 = [22, -14, Z_IN];
const dx1 = Math.sqrt(Math.max(1, R0 * R0 - G0[1] * G0[1] - Z_IN * Z_IN)), G1 = [dx1, G0[1], Z_IN];
const E0 = [2, -20, 12];
const N = 5, specs = [], err = [];
let g = [20, 40, 40, 120, 0, 0, 0];
for (let i = 0; i <= N; i++) {
  const f = i / N, gr = V.lerp(G0, G1, f);
  const r = Y.solveSpec(P0, { gripRel: gr, palm: [0, 0, -1], thumb: [0, 1, 0], elbowRel: f < 0.99 ? V.lerp(E0, V.scale(V.norm(gr), 22), f * f) : null, wElbow: 0.5 * (1 - f) + 0.05, sc: { protract: r1(4 + 10 * f), elevate: 0 }, guess: g, contacts });
  g = r.guess; err.push(r.err); specs.push(Y.unwrapSpec(r.spec, i ? specs[i - 1] : null));
}
const setArm = (p, s, a) => { p.ch[`shoulder_${s}`] = { plane: r1(a.sh.plane), elev: r1(a.sh.elev), axial: r1(a.sh.axial) }; p.ch[`elbow_${s}`] = { flex: r1(a.el) }; p.ch[`wrist_${s}`] = { pron: r1(a.wr.pron), flex: r1(a.wr.flex), dev: r1(a.wr.dev) }; p.ch[`sc_${s}`] = clone(a.sc); return p; };
const poses = {};
const pose = (ir, il) => setArm(setArm(clone(P0), 'r', specs[ir]), 'l', specs[il]);
poses.rest = pose(0, 0);
for (let i = 1; i <= N; i++) { poses[`R${i}`] = pose(i, 0); poses[`L${i}`] = pose(0, i); }
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const kf = [{ t: 0, pose: 'rest' }, { t: ph.setup[1], pose: 'rest' }];
for (const [s, a, b] of [['R', 'pressR', 'returnR'], ['L', 'pressL', 'returnL']]) {
  for (let i = 1; i <= N; i++) kf.push({ t: FB.eased(ph[a][0], ph[a][1] - 0.15, i / N), pose: `${s}${i}` });
  kf.push({ t: ph[a][1], pose: `${s}${N}` });
  for (let i = N - 1; i >= 1; i--) kf.push({ t: FB.eased(ph[b][0], ph[b][1] - 0.15, 1 - i / N), pose: `${s}${i}` });
  kf.push({ t: r1(ph[b][1] - 0.15), pose: 'rest' });
}
kf.push({ t: D, pose: 'rest' });
const ex = H.module_(meta, contacts, poses, kf);
const seat = clone(base.seat); seat.id = 'bench_seat';
ex.props = [seat, B3.heldProp('r', 'handle', SZ), B3.heldProp('l', 'handle', SZ)];
let dbGap = 1e9, dbBody = { d: 1e9 };
const DBH = require('./families/dumbbell');
const rep = Y.armScan(ex, { probe: (W, pz, t) => {
  const a = EQ.gripPoint(W, 'r', 'handle').p, b = EQ.gripPoint(W, 'l', 'handle').p; dbGap = Math.min(dbGap, V.len(V.sub(a, b)) - SZ[1]);
  for (const s of ['r', 'l']) { const c = B3.dbBody(W, s, 'handle', { length: SZ[0], diameter: SZ[1] }, ['hand_r', 'hand_l', 'thumb_r', 'thumb_l', 'forearm_r', 'forearm_l']); if (c.d < dbBody.d) dbBody = { d: r1(c.d), id: c.shape, t: +t.toFixed(2) }; }
} });
const Wr = L.fk(poses.rest, contacts), Wp = L.fk(poses[`R${N}`], contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Hand path', 'setup', `Dumbbells together ${r1(Wr.wrist_r.p[0] - S[0])} cm in front of the shoulders, ${r1(S[1] - Wr.wrist_r.p[1])} cm below them`); set('Hand path', 'peak', `Straight forward to ${r1(R0)} cm from the shoulder (grip point), hands staying ${r1(2 * (S[2] + Z_IN))} cm apart`);
set('Elbow flexion', 'setup', d(Y.elbowAng(Wr))); set('Elbow flexion', 'peak', `${d(Y.elbowAng(Wp))} at full reach`);
set('Trunk', 'setup', 'Sitting tall'); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', `${ph.setup[1]} s squeeze`); set('Tempo', 'peak', `${r1(ph.pressR[1] - ph.pressR[0])} s out, ${r1(ph.returnR[1] - ph.returnR[0])} s back, each arm`);
const pk = M.fitMeasure(ex, 'trunkFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  errs ${err.map((e) => e.toFixed(2))} R0 ${r1(R0)} trunk ${r1(pk)}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, clear: rep.clear, gap: rep.gap, jump: rep.jump })} dbGap ${r1(dbGap)} dbBody ${JSON.stringify(dbBody)}`);
K.fail(meta.exercise.id, [[Math.max(...err) <= 1, 'hand off the press line'], [rep.slide <= 0.05, 'feet slide'], [rep.floor >= -0.5, 'floor'], [rep.clear.d >= -0.5, `arm into body ${JSON.stringify(rep.clear)}`], [dbGap >= -1.5, `dumbbells through each other ${dbGap}`], [dbBody.d >= -0.5, `dumbbell into the body ${JSON.stringify(dbBody)}`], [Y.limits(poses).length === 0, `limits ${Y.limits(poses)}`]]);
