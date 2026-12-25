// Suspender Woodchopper: two
// suspension straps from one anchor on a pull-up bar in front; the athlete faces it with the feet flat a little wider
// than the hips, holds both handles together on straight arms and leans back a little. From high on the right (trunk
// turned right), turn the trunk and sweep the straight arms down and across to the left hip while the knees soften, then
// return under control. The hands (side by side) stay on the strap sphere: each key sets the lean, trunk turn and knee
// bend and puts the hands' midpoint on the sphere at straight-arm distance from the shoulders, on the side given by a
// direction that sweeps from up-right to down-left (b7-18.js stand, gear-bars onSphere and armTo). Authored high right to
// low left; the player mirrors it for the other side.
const L = require('./lib');
const { V, R, r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-bars');
const X = require('./families/gear-g3-bars');
const K = require('./families/b7-18');
const ID = 'suspender-woodchopper';
const meta = require('./families/b7-18-meta').write(ID);
const ENV = (k, d) => +(process.env[k] ?? d);
const ST = K.stand({ width: 40, toeOut: 12 });
const PITCH = ENV('PITCH', 12), ROT = ENV('ROT', 30), DROP = ENV('DROP', 4), HALF = 4.5;
const mid = (W) => V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
const DM = Math.sqrt((L.reach(ENV('EL', 8)) + 7.2) ** 2 - 15 ** 2); // shoulder midpoint to the hands' midpoint, arms straight and converging
const body = (f, pitch = PITCH) => ST.key({ pitch, rot: ROT * (1 - 2 * f), drop: 0.7 + DROP * K.ease(f), flex: 6 * f, sc: { protract: 10, elevate: r1(6 * (1 - f)) }, neck: 4 * f });
// hands' midpoint direction from the shoulder midpoint: forward, up and to the right at the start; forward, down and to
// the left at the end (the trunk turn carries the arms); the lean is solved per key so the hands lie on the strap sphere
const dirAt = (f) => X.unit(V.add(V.scale([ENV('SX', 0.72), ENV('SY', 0.4), ENV('SZ', 0.7)], 1 - f), V.scale([ENV('EX', 0.8), ENV('EY', -0.38), -ENV('EZ', 0.7)], f)));
const Wm = L.fk(body(0.5), ST.contacts);
const anchor = [r1(mid(Wm)[0] + ENV('ADX', 180)), 213.4, 0];
let Ls = 0;
const FS = Array.from({ length: 11 }, (_, i) => +(i / 10).toFixed(3)), poses = {};
let gR = [[60, 120, 0, 8, 90], [90, 90, 0, 8, 90], [30, 60, 20, 10, 90]], gL = [[60, 120, 0, 8, 90], [90, 90, 0, 8, 90], [30, 60, 20, 10, 90]], worst = 0;
const pitches = [];
// hands' midpoint along dirAt(f) from the shoulder midpoint, as far as the farther arm reaches (that arm straight)
const REACHT = L.reach(ENV('EL', 8)) + 7.2;
function handsAt(W, f) {
  const S = mid(W), a = dirAt(f);
  const at = (t) => { const M = V.add(S, V.scale(a, t)); let s = X.unit(V.cross(V.sub(M, anchor), [0, 1, 0])); if (s[2] < 0) s = V.scale(s, -1); return { M, s, gr: V.add(M, V.scale(s, HALF)), gl: V.sub(M, V.scale(s, HALF)) }; };
  let lo = 10, hi = 90; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2, h = at(m); if (Math.max(V.len(V.sub(h.gr, W.shoulder_r.p)), V.len(V.sub(h.gl, W.shoulder_l.p))) < REACHT - 1) lo = m; else hi = m; }
  return at((lo + hi) / 2);
}
Ls = V.len(V.sub(handsAt(Wm, 0.5).M, anchor));
FS.forEach((f, i) => {
  const dist = (pt) => { const W = L.fk(body(f, pt), ST.contacts); return V.len(V.sub(handsAt(W, f).M, anchor)) - Ls; };
  let lo = -14, hi = 45; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (dist(m) < 0) lo = m; else hi = m; }
  const pt = r1((lo + hi) / 2); pitches.push(pt);
  const p = body(f, pt), W = L.fk(p, ST.contacts), hh = handsAt(W, f), M = hh.M, s = hh.s, gr = hh.gr, gl = hh.gl, up = X.unit(V.sub(anchor, M));
  let q = G.armTo(p, gr, { grip: 'handle', thumb: up, palm: V.scale(s, -1), wDir: 0.4, guesses: gR, contacts: ST.contacts });
  worst = Math.max(worst, q.__err); if (process.env.DBG) console.log('key', i, 'R', q.__err, JSON.stringify(q.ch.shoulder_r), q.ch.elbow_r.flex); delete q.__err; delete q.__cost; gR = [G.guessOf(q)];
  q = X.armToL(q, gl, { grip: 'handle', thumb: up, palm: s, wDir: 0.4, guesses: gL, contacts: ST.contacts });
  worst = Math.max(worst, q.__err); if (process.env.DBG) console.log('key', i, 'L', q.__err, JSON.stringify(q.ch.shoulder_l), q.ch.elbow_l.flex); delete q.__err; delete q.__cost; gL = [X.guessOfL(q)];
  poses[`r${i}`] = q;
});
K.wrapAll(poses);
K.unwrapSeq(poses, FS.map((f, i) => `r${i}`));
const kf = K.downUp(meta, FS, ['chop', 'bottom', 'return'], 'r');
const ex = H.module_(meta, ST.contacts, poses, kf.keyframes);
const anchors = { r: anchor, l: anchor };
const bar = require('./families/equip').pullupBar({ x: anchor[0], height: 215, width: 120 });
const rings = G.ringProps({ anchors, style: 'handle' }); rings.forEach((r) => { r.params.swivel = true; });
ex.props = [bar.prop, ...rings, { id: 'ring_swivel', kind: 'rings', center: [0, 0, 0], size: [1, 1, 1], params: { role: 'swivel' } }];
const tl = R.buildTimeline(ex), Ws = [];
for (let i = 0; i <= 160; i++) Ws.push(R.evalPose(L.rig, tl.pose((i / 160) * kf.D), ST.contacts));
const len = { r: [1e9, -1e9], l: [1e9, -1e9] }; let elMax = 0, gap = [1e9, -1e9];
for (const W of Ws) { for (const sd of ['r', 'l']) { const l = G.strap(W, sd, anchor).len; len[sd] = [Math.min(len[sd][0], l), Math.max(len[sd][1], l)]; elMax = Math.max(elMax, X.elbowDeg(W, sd)); } const g = V.len(V.sub(EQ_grip(W, 'r'), EQ_grip(W, 'l'))); gap = [Math.min(gap[0], g), Math.max(gap[1], g)]; }
function EQ_grip(W, sd) { return require('./families/equip').gripPoint(W, sd, 'handle').p; }
const sc = K.strapsClear(Ws, anchors), rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'] });
const N = FS.length - 1, W0 = L.fk(poses.r0, ST.contacts), Wb = L.fk(poses[`r${N}`], ST.contacts);
const set = H.setKin(ex);
set('Trunk rotation', 'setup', `Spine turned ${ROT}° to the right, hands high on the right`); set('Trunk rotation', 'peak', `Turned ${ROT}° to the left, hands by the left hip, knees softened ${r1(Math.max(H.kneeOf(Wb, 'r'), H.kneeOf(Wb, 'l')))}°`);
set('Arms', 'setup', `Long: the far arm straight, the near elbow bent at most ${elMax}°, hands ${r1(EQ_grip(W0, 'r')[1])} cm up`); set('Arms', 'peak', `Hands ${r1(EQ_grip(Wb, 'r')[1])} cm up by the left hip, still straight`);
set('Straps', 'setup', `Two straps from one anchor ${anchor[1]} cm up in front, ${r1(Ls)} cm; handles ${r1(gap[0])}-${r1(gap[1])} cm apart`); set('Straps', 'peak', `Lengths ${r1(len.r[0])}-${r1(len.r[1])} cm; at least ${sc.d} cm off the trunk and head`);
set('Tempo', 'setup', `High right ${kf.t0} s`); set('Tempo', 'peak', `${r1(kf.t1 - kf.t0)} s down, ${r1(kf.t2 - kf.t1)} s pause, ${r1(kf.t3 - kf.t2)} s back`);
K.measureFit(ex, 'trunkFlexion', 6);
const fails = [];
if (worst > 0.8) fails.push(`hands off target ${r1(worst)}`);
for (const sd of ['r', 'l']) if (len[sd][1] - len[sd][0] > 1.5) fails.push(`strap ${sd} changes length ${len[sd].map(r1)}`);
if (sc.d < -1) fails.push(`strap through the body ${JSON.stringify(sc)}`);
if (rep.slide > 0.05) fails.push(`feet slide ${rep.slide}`);
if (rep.floor < -0.5) fails.push(`below the floor ${JSON.stringify(rep.floorAt)}`);
if (elMax > 40) fails.push(`elbows bend ${elMax}`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ anchor, Ls: r1(Ls), worst: r1(worst), len: { r: len.r.map(r1), l: len.l.map(r1) }, gap: gap.map(r1), elMax, sc, rep: { floor: rep.floor, slide: rep.slide, knee: rep.kneeR }, hands: [EQ_grip(W0, 'r').map(r1), EQ_grip(Wb, 'r').map(r1)], pitches })}`);
K.report(ID, fails);
