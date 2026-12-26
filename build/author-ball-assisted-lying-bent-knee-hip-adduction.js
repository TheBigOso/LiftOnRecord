// Ball Assisted Lying Bent Knee Hip Adduction:
// lying on the back on a mat, knees bent about 90 degrees with the feet flat on the floor, a small
// soft ball (23 cm) between the knees, arms on the floor by the sides (planted). Squeeze the knees together into the ball
// (the ball gives a centimetre or two), hold while breathing, release. The feet stay where they are: each key solves the
// leg channels so the ankle and toe keep their floor spots while the knee moves in (FK only; no leg contacts, so the
// knees can move in). Trunk and arms: gear-g3attach.js supineRoll. The ball rides between the knees (rolling-ball gear
// of src/gear/g3attach-balls.js, attach knee_r with knee_l). Bilateral.
// B849_ADD selects the variant: 'bent' (this file), '90' (author-ball-assisted-lying-90-degrees-bent-knee-hip-adduction.js:
// hips and knees at 90 degrees, shins level) or 'supine' (author-ball-assisted-lying-supine-hip-adduction.js: legs straight).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');
const K = require('./families/b7-18');
const VAR = process.env.B849_ADD || 'bent';
const ID = { bent: 'ball-assisted-lying-bent-knee-hip-adduction', 90: 'ball-assisted-lying-90-degrees-bent-knee-hip-adduction', supine: 'ball-assisted-lying-supine-hip-adduction' }[VAR];
const meta = require('./families/b8-49-meta').write(ID);
const ENV = (k, d) => +(process.env[k] ?? d);
const D = 23, SQZ = ENV('SQZ', 1.5);
const B = G.supineRoll();
const T0 = B.trunk(VAR === 'supine' ? 0 : 0);
const shapes = ['thigh', 'quad', 'shank', 'calf'];
// ball between the knees: centre on the midline at the knees' height, a little above the joint toward the hips
const ballC = (W) => { const k = W.knee_r.p, h = W.hip_r.p, u = V.norm(V.sub(h, k)); return [k[0] + u[0] * 4, k[1] + u[1] * 4, 0]; };
const gap = (W) => Math.min(...shapes.map((s) => GA.shapeBallGap(W, { c: ballC(W), r: D / 2, rx: D / 2, ry: D / 2 }, `${s}_r`)));
const mirror = (p) => { for (const j of ['hip', 'knee', 'ankle']) p.ch[`${j}_l`] = clone(p.ch[`${j}_r`]); return p; };
let A = null, TOE = null;
function legs(g) {
  // g: target gap (0 = touching, negative = squeezed into the ball)
  const p = clone(T0);
  if (VAR === 'bent') {
    if (!A) { const q = clone(p); q.ch.hip_r = { flex: 45, abd: 8, rot: 0 }; q.ch.knee_r = { flex: 92 }; q.ch.ankle_r = { dorsi: 0 }; mirror(q); const W = L.fk(q); const lowF = H.bottomOf(W, 'foot_r'); q.root.pos[1] -= 0; A = W.ankle_r.p.slice(); A[1] -= lowF; TOE = W.toe_r.p[1] - lowF; Object.assign(p.ch, q.ch); }
    p.ch.hip_r = clone(p.ch.hip_r || { flex: 45, abd: 8, rot: 0 }); if (!p.ch.knee_r || p.ch.knee_r.flex < 30) { p.ch.hip_r = { flex: 45, abd: 8, rot: 0 }; p.ch.knee_r = { flex: 92 }; p.ch.ankle_r = { dorsi: 0 }; }
    const s = L.solvePose(p, ['ch.hip_r.flex', 'ch.hip_r.abd', 'ch.hip_r.rot', 'ch.knee_r.flex', 'ch.ankle_r.dorsi'], [(W) => V.sub(W.ankle_r.p, A).map((v) => v * 3), (W) => [(W.toe_r.p[1] - TOE) * 2, (gap(W) - g) * 4], (W, q) => [(q.ch.hip_r.rot) * 0.01]], { iters: 500 });
    return mirror(s.pose);
  }
  if (VAR === '90') { p.ch.hip_r = { flex: 90, abd: 6, rot: 0 }; p.ch.knee_r = { flex: 90 }; p.ch.ankle_r = { dorsi: -10 }; }
  else { p.ch.hip_r = { flex: ENV('HF', 3.5), abd: 6, rot: 0 }; p.ch.knee_r = { flex: 3 }; p.ch.ankle_r = { dorsi: -20 }; }
  let a = -10, b = 30; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; p.ch.hip_r.abd = m; if (gap(L.fk(mirror(p))) > g) b = m; else a = m; }
  p.ch.hip_r.abd = r1((a + b) / 2);
  return mirror(p);
}
const lift = (p) => { const W = L.fk(p); const m = Math.min(...L.rig.shapes.filter((s) => !/^(hand|thumb|forearm)$/.test(s.id)).flatMap((s) => (s.bilateral ? [`${s.id}_r`, `${s.id}_l`] : [s.id])).map((id) => H.bottomOf(W, id))); if (m < 0) p.root.pos[1] = r1(p.root.pos[1] - m + 0.05); return p; };
const pose = (g) => { const p = B.arms(lift(legs(g))); for (const j of ['hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l']) for (const c in p.ch[j]) p.ch[j][c] = r1(p.ch[j][c]); delete p.__cost; return p; };
const k0 = pose(0), k1 = pose(-SQZ), km = pose(-SQZ * 0.8);
const poses = { k0, k1, km };
K.wrapAll(poses);
const keyframes = K.kfAt(meta, [['setup', 0, 'k0'], ['setup', 1, 'k0'], ['squeeze', 1, 'k1'], ['hold', 0.4, 'km'], ['hold', 0.75, 'k1'], ['hold', 1, 'k1'], ['release', 1, 'k0']]);
const ex = H.module_(meta, B.contacts, poses, keyframes);
const W0 = L.fk(k0), W1 = L.fk(k1);
const ball = { id: 'ball', kind: 'stability_ball', size: [D, D, D], attach: { joint: 'knee_r', with: 'knee_l', offset: V.sub(ballC(W0), V.scale(V.add(W0.knee_r.p, W0.knee_l.p), 0.5)).map(r1) }, params: { squash: 0.04 }, color: '#d9534f' };
ex.props = [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }, ball];
let gapR = [1e9, -1e9], clr = 1e9, ballDrift = 0;
const c0 = G.rollingBallAt(W0, ball).c;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'], probe: (W) => { const b = G.rollingBallAt(W, ball); const bb = { c: b.c, r: D / 2, rx: D / 2, ry: D / 2 }; for (const s of ['r', 'l']) { const g = Math.min(...shapes.map((sh) => GA.shapeBallGap(W, bb, `${sh}_${s}`))); gapR = [Math.min(gapR[0], g), Math.max(gapR[1], g)]; } clr = Math.min(clr, GA.ballClear(W, bb, { skip: /^(thigh|quad|shank|calf)_/ }).d); ballDrift = Math.max(ballDrift, V.len(V.sub(b.c, c0))); } });
const set = H.setKin(ex);
const kneeTxt = VAR === 'bent' ? `Hips ≈${Math.round(k0.ch.hip_r.flex)}°, knees ≈${Math.round(H.kneeOf(W0, 'r'))}°, feet flat` : VAR === '90' ? `Hips ${k0.ch.hip_r.flex}°, knees ${k0.ch.knee_r.flex}°` : 'Legs straight on the mat';
set('Knees', 'setup', kneeTxt); set('Knees', 'peak', `Knees ${r1(W1.knee_r.p[2] - W1.knee_l.p[2])} cm apart (from ${r1(W0.knee_r.p[2] - W0.knee_l.p[2])})`);
set('Squeeze', 'setup', `Hips ${k0.ch.hip_r.abd}° abducted around the ball`); set('Squeeze', 'peak', `${k1.ch.hip_r.abd}° (the ball gives ${SQZ} cm a side)`);
set('Ball', 'setup', `${D} cm soft ball between the knees`); set('Ball', 'peak', `Stays between the knees (moves ${r1(ballDrift)} cm)`);
set('Tempo', 'setup', '0.8 s set-up, 1 s squeeze'); set('Tempo', 'peak', '3 s hold, 1 s release');
if (VAR === 'bent') { set('Pelvis', 'setup', 'Pelvis and lower back on the mat'); set('Pelvis', 'peak', 'Unchanged during the squeeze'); }
K.measureFit(ex, 'hipFlexion', 3);
const fails = [];
let footSlide = 0;
if (VAR === 'bent') for (const W of [W0, W1, L.fk(km)]) footSlide = Math.max(footSlide, V.len(V.sub(W.ankle_r.p, A)), Math.abs(H.bottomOf(W, 'foot_r')));
if (rep.slide > 0.05) fails.push(`hands slide ${rep.slide}`);
if (rep.floor < -0.5) fails.push(`floor ${JSON.stringify(rep.floorAt)}`);
if (gapR[0] < -SQZ - 0.8 || gapR[1] > 0.8) fails.push(`ball not held between the knees ${gapR.map(r1)}`);
if (clr < 0) fails.push(`ball through the body ${r1(clr)}`);
if (footSlide > 0.8) fails.push(`feet move ${r1(footSlide)}`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ rep: { floor: rep.floor, at: rep.floorAt, slide: rep.slide }, gap: gapR.map(r1), clr: r1(clr), drift: r1(ballDrift), footSlide: r1(footSlide), hip0: k0.ch.hip_r, hip1: k1.ch.hip_r, knee: k0.ch.knee_r })}`);
K.report(ID, fails);
