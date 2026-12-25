// Diagonal Pick and Carry (Woodchop).
// Feet a little wider than the hips (planted leg contacts), a medicine ball held between the palms at
// the chest. Squat and turn to the right, carrying the ball down to outside the right shin; drive up and turn to the left,
// lifting the ball on a diagonal arc to above the left shoulder; lower it back down the same diagonal, then stand and bring
// it back to the chest. Authored low on the right
// (the player mirrors). Turning stance from b6-07 turnStand and the two-hand arm solve of author-dumbbell-wood-chop.js
// (palms on the ball's sides, b5-bandcore armSide); ball as the gear medicine ball (two-hand plate, shape ball).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const B5 = require('./families/b5-bandcore');
const G = require('./families/b6-07');
const GA = require('./families/gear-g3attach');
const F = require('./families/b7-40');
const meta = require('./meta/diagonal-pick-and-carry-woodchop.json');

const ID = 'diagonal-pick-and-carry-woodchop';
const BALL = 24, GZ = BALL / 2 + 0.5;
const ease = (f) => f * f * (3 - 2 * f), lerp = (a, b, f) => a + (b - a) * f;
const KB = +(process.env.KB || 66), PB = +(process.env.PB || -46);
const A = {
  chest: { b: { knee: 6, yaw: 0, pitch: 0, rot: 0, lat: 0, flex: 0, shiftZ: 0, pr: 8, el: 4 }, c: JSON.parse(process.env.CH || '[36, -12, 0]') },
  low: { b: { knee: KB, yaw: +(process.env.LY || 10), pitch: PB, rot: +(process.env.LR || 14), lat: 6, flex: 8, shiftZ: 3, pr: 10, el: 2 }, c: JSON.parse(process.env.LOW || '[24, -50, 10]') },
  high: { b: { knee: 6, yaw: -16, pitch: 0, rot: -28, lat: -6, flex: 0, shiftZ: -3, pr: 4, el: 14 }, c: JSON.parse(process.env.HIGH || '[20, 32, -28]') },
};
const bodyOf = (b) => G.turnStand({ stance: 19, toe: 12, knee: b.knee, kneeSide: 'min', yaw: b.yaw, pitch: b.pitch, rot: b.rot, lat: b.lat, flex: b.flex, shiftZ: b.shiftZ, sc: { protract: r1(b.pr), elevate: r1(b.el) } });
const mixB = (a, b, f) => Object.fromEntries(Object.keys(a).map((k) => [k, lerp(a[k], b[k], f)]));
const slerp = (a, b, f) => { const d = Math.max(-1, Math.min(1, V.dot(a, b))), th = Math.acos(d), sn = Math.sin(th); if (sn < 1e-6) return a; return V.norm(V.add(V.scale(a, Math.sin((1 - f) * th) / sn), V.scale(b, Math.sin(f * th) / sn))); };
const mixC = (a, b, f) => V.scale(slerp(V.norm(a), V.norm(b), f), lerp(V.len(a), V.len(b), f));
const midSh = (W) => V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
const SEEDS = [{ plane: 90, elev: 60, axial: 0, pron: 90, flex: 60 }, { plane: 60, elev: 40, axial: 0, pron: 90, flex: 20 }, { plane: 110, elev: 120, axial: -20, pron: 90, flex: 20 }, { plane: 130, elev: 50, axial: 20, pron: 60, flex: 30 }];
function bestSide(pose, contacts, side, spec, prev) {
  let best = null;
  const tryG = (g) => {
    const q = B5.armSide(pose, contacts, side, { ...spec, guess: g }), e = q.__err;
    const ch = q.ch[`shoulder_${side}`], ok = ch.plane >= -60 && ch.plane <= 140 && ch.elev >= 0 && ch.elev <= 210;
    const jumpD = Math.abs(ch.plane - prev.plane) + Math.abs(ch.elev - prev.elev) + Math.abs(ch.axial - prev.axial) + Math.abs(q.ch[`wrist_${side}`].pron - prev.pron);
    const sc = e.cost + (ok ? 0 : 50) + 0.01 * jumpD;
    if (!best || sc < best.sc) best = { q, sc, cost: e.cost, ok };
  };
  tryG(prev);
  if (!best.ok || best.cost > 0.3) for (const g of SEEDS) tryG(g);
  return best.q;
}
let gR = SEEDS[0], gL = SEEDS[0];
const err = {};
function key(name, bp, crel) {
  const b = bodyOf(bp), W = L.fk(b.pose, b.contacts), c = V.add(midSh(W), crel);
  const d = V.norm(V.sub(c, midSh(W))), ax = V.norm(V.sub([0, 0, 1], V.scale(d, d[2])));
  const thumb = V.norm(V.cross(ax, d));
  let p = bestSide(b.pose, b.contacts, 'r', { grip: V.add(c, V.scale(ax, GZ)), palm: V.scale(ax, -1), wPalm: 5, axis: thumb, wGrip: 4, guess: gR }, gR); const eR = p.__err; gR = C.guessOf(p); delete p.__err;
  p = bestSide(p, b.contacts, 'l', { grip: V.sub(c, V.scale(ax, GZ)), palm: ax, wPalm: 5, axis: thumb, wGrip: 4, guess: gL }, gL); const eL = p.__err; delete p.__err;
  gL = { plane: p.ch.shoulder_l.plane, elev: p.ch.shoulder_l.elev, axial: p.ch.shoulder_l.axial, pron: p.ch.wrist_l.pron, flex: p.ch.elbow_l.flex };
  err[name] = [r1(eR.grip), r1(eL.grip)];
  return { pose: p, contacts: b.contacts };
}
const poses = {}; let contacts = null;
const seg = (from, to, n, pre, fn = ease) => { for (let i = 1; i <= n; i++) { const f = fn(i / n); const k = key(`${pre}${i}`, mixB(A[from].b, A[to].b, f), mixC(A[from].c, A[to].c, f)); poses[`${pre}${i}`] = k.pose; contacts = k.contacts; } };
{ const k = key('chest', A.chest.b, A.chest.c); poses.chest = k.pose; contacts = k.contacts; }
const NA = 8, NB = 14;
seg('chest', 'low', NA, 'a');
seg('low', 'high', NB, 'b');
poses.topH = clone(poses[`b${NB}`]); poses.lowH = clone(poses[`a${NA}`]);
const ph = F.phaseT(meta), even = (id, names) => names.map((n, i) => [n, ph[id][0] + ((ph[id][1] - ph[id][0]) * (i + 1)) / names.length]);
const keyframes = F.seq([['chest', 0], ['chest', ph.set[1]], ...even('pick', Array.from({ length: NA }, (_, i) => `a${i + 1}`)), ...even('carry', Array.from({ length: NB }, (_, i) => `b${i + 1}`)), ['topH', ph.top[1]], ...even('lower', [...Array.from({ length: NB - 1 }, (_, i) => `b${NB - 1 - i}`), 'lowH']), ...even('back', [...Array.from({ length: NA - 1 }, (_, i) => `a${NA - 1 - i}`), 'chest'])]);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [GA.medBall({ d: BALL })];
let clr = { d: 1e9 }, ballLow = 1e9, gap = [999, -999]; const gapAt = [0, 0];
H.loopReport(ex, { probe: (W, pz, t) => { const c = GA.medBallClear(W, ex.props[0]); if (c.d < clr.d) clr = { ...c, t: +t.toFixed(2) }; const b = GA.medBallAt(W, ex.props[0]); ballLow = Math.min(ballLow, b.c[1] - b.r); if (b.width < gap[0]) gapAt[0] = +t.toFixed(2); if (b.width > gap[1]) gapAt[1] = +t.toFixed(2); gap = [Math.min(gap[0], b.width), Math.max(gap[1], b.width)]; } });
const rep = C.scan(ex, {});
const BC = B5.MEASURE.kneeFlexion;
let pk = 0; H.loopReport(ex, { probe: (W) => { pk = Math.max(pk, BC(W)); } });
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(pk - 6), max: Math.ceil(pk + 6) };
const Wl = L.fk(poses[`a${NA}`], contacts), Wh = L.fk(poses[`b${NB}`], contacts), set = F.setKin(ex), d = F.deg;
const shTurn = (W) => { const v = V.sub(W.shoulder_r.p, W.shoulder_l.p); return Math.atan2(-v[0], v[2]) / G.D2R; };
const ballC = (W) => GA.medBallAt(W, ex.props[0]).c;
set('Knee flexion', `${d(H.kneeOf(L.fk(poses.chest, contacts), 'r'))} standing`, `${d(H.kneeOf(Wl, 'r'))} R / ${d(H.kneeOf(Wl, 'l'))} L at the pick (peak ${r1(pk)}°)`);
set('Trunk rotation', `Square`, `Shoulders ${d(shTurn(Wl))} to the right at the pick, ${d(-shTurn(Wh))} to the left at the top`);
set('Ball path', 'At the chest', `From ${Math.round(ballC(Wl)[1])} cm up outside the right shin to ${Math.round(ballC(Wh)[1])} cm up above the left shoulder (${Math.round(V.len(V.sub(ballC(Wl), ballC(Wh))))} cm diagonal)`);
set('Tempo', 'Stand 0.6 s', '1.3 s down, 1.2 s lift across, 0.3 s top, 1.3 s lower, 1 s back');
console.log(`Diagonal Pick and Carry: wrote ${L.write(ex)}\n  grip err ${JSON.stringify(err)}\n  ${JSON.stringify(rep)}\n  ball clear ${JSON.stringify(clr)} low ${r1(ballLow)} width ${gap.map(r1)} at ${gapAt} knee peak ${r1(pk)}`);
const fails = [];
if (clr.d < -0.5) fails.push(`ball into the body ${JSON.stringify(clr)}`);
if (ballLow < 0.5) fails.push('ball into the floor');
if (gap[1] - gap[0] > 4.5) fails.push(`hands slide on the ball ${gap.map(r1)}`);
if (Math.max(...Object.values(err).flat()) > 2.5) fails.push('hands off the ball');
if (rep.limits && rep.limits.length) fails.push('limits ' + rep.limits.slice(0, 3));
if (fails.length) { console.error(`FAIL ${ID}: ${fails.join('; ')}`); process.exitCode = 1; }
if (process.env.DBG) for (const n of ['chest', 'a1', 'a2', 'a3']) console.log(n, JSON.stringify(['shoulder_r', 'elbow_r', 'wrist_r', 'shoulder_l', 'elbow_l', 'wrist_l'].map((j) => poses[n].ch[j])));
