// Trap Bar Overhead Press:
// standing tall, feet about hip width and planted, knees soft, holding a hex (trap) bar by
// its side handles with a neutral grip (palms facing in, 62 cm between the handle centres) at shoulder height, the head
// inside the hexagon and the elbows under the wrists. The bar is pressed straight up until the arms are nearly straight
// overhead, then lowered under control back to shoulder height; the frame stays level. The neutral grip lets the elbows
// stay a little in front of the body. Arms solved onto the handles with gear-bars armTo (mirrored, so the grip width is
// constant); trap bar clearance from gear-bars trapClear (as in author-trap-bar-deadlift.js). Bilateral (b7-12).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const K = require('./families/b4-shoulders3');
const G = require('./families/gear-bars');
const meta = require('./meta/trap-bar-overhead-press.json');

const base = F.standing({ stance: 12, knee: 6 });
const P0 = clone(base.pose);
const bar = G.trapProp({ width: G.TRAP.width, plates: 1, plateD: 45 });
const HW = G.TRAP.width / 2;
const reach = (() => { const q = clone(P0); q.ch.shoulder_r = { plane: 0, elev: 0.01, axial: 0 }; q.ch.elbow_r = { flex: 6 }; q.ch.wrist_r = { pron: 90, flex: 0, dev: 0 }; const W = L.fk(q); return V.len(V.sub(G.handFrame(W, 'r').p, W.shoulder_r.p)); })();
const FS = [0, 0.1, 0.22, 0.35, 0.5, 0.65, 0.8, 0.92, 1], N = FS.length - 1;
const poses = {};
let guess = null, worst = 0;
FS.forEach((f, i) => {
  const p = clone(P0);
  p.ch.sc_r = { protract: r1(2 + 4 * f), elevate: r1(2 + 18 * f) }; p.ch.sc_l = clone(p.ch.sc_r);   // blades rotate up overhead
  const S = L.fk(p, base.contacts).shoulder_r.p, dz = HW - S[2];
  const yTop = Math.sqrt(Math.max(1, reach * reach - dz * dz - 4)) - 0.5;
  const BY = +(process.env.BY ?? 30), g = [r1(S[0] + 8 - 6 * f), r1(S[1] + BY + (yTop - BY) * f), HW];
  const q = G.armTo(p, g, { grip: 'handle', axis: [1, 0, 0], thumb: [1, 0, 0], palm: [0, 0, -1], wDir: 1, guesses: guess ? [guess] : [[30, 80, 0, 120, 90], [20, 90, 30, 110, 90], [40, 70, -30, 130, 90]], mirror: true });
  worst = Math.max(worst, q.__err); guess = G.guessOf(q); delete q.__err; delete q.__cost;
  poses[`p${i}`] = q;
});
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const up = K.easeTimes(FS.slice(1), ph.press[0], ph.press[1]), down = K.easeTimes(FS.slice(0, -1).reverse().map((f) => 1 - f), ph.lower[0], ph.lower[1]);
const keyframes = [{ t: 0, pose: 'p0' }, { t: ph.setup[1], pose: 'p0' }, ...up.map((t, i) => ({ t, pose: `p${i + 1}` })), { t: ph.top[1], pose: `p${N}` }, ...down.map((t, i) => ({ t, pose: `p${N - 1 - i}` })), { t: D, pose: 'p0' }];
const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = [bar];
const tl = L.R.buildTimeline(ex), tb = { width: [1e9, -1e9], clear: { d: 1e9 }, tilt: 0, floor: 1e9, slide: 0 };
for (let i = 0; i <= 300; i++) {
  const t = (i / 300) * D, pz = tl.pose(t), W = L.R.evalPose(L.rig, pz, ex.contacts), fr = G.trapAt(W);
  tb.width = [Math.min(tb.width[0], fr.width), Math.max(tb.width[1], fr.width)]; tb.tilt = Math.max(tb.tilt, fr.tilt);
  const c = G.trapClear(W, bar.params); if (c.d < tb.clear.d) tb.clear = { ...c, d: r1(c.d), t: +t.toFixed(2) };
  tb.floor = Math.min(tb.floor, L.shapeMinY(W).y);
  for (const id of ['leg_r', 'leg_l']) { const k = pz.ik[id]; const cc = ex.contacts.find((x) => x.id === id); tb.slide = Math.max(tb.slide, V.len(V.sub(W[cc.chain[2]].p, k.target))); }
}
const Wb = L.fk(poses.p0, base.contacts), Wt = L.fk(poses[`p${N}`], base.contacts);
const planeDeg = (W) => { const v = V.sub(W.elbow_r.p, W.shoulder_r.p); return Math.round(Math.atan2(v[0], v[2]) / L.R.DEG); };
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Shoulder elevation', 'setup', `${d(K.humElev(Wb))} with the handles at shoulder height`); set('Shoulder elevation', 'peak', `${d(K.humElev(Wt))} overhead`);
set('Elbow flexion', 'setup', d(K.elbowAng(Wb))); set('Elbow flexion', 'peak', d(K.elbowAng(Wt)));
set('Plane of elevation', 'setup', `Elbows ${d(planeDeg(Wb))} in front of the frontal plane (neutral grip)`); set('Plane of elevation', 'peak', `${d(planeDeg(Wt))}`);
set('Trunk', 'setup', `Tall, knees soft; trap bar frame level (within ${r1(tb.tilt)}°), handles ${G.TRAP.width} cm apart`); set('Trunk', 'peak', `Unchanged; frame ≥${tb.clear.d} cm from the head and body`);
set('Tempo', 'setup', `Hold ${ph.setup[1]} s`); set('Tempo', 'peak', `${r1(ph.press[1] - ph.press[0])} s up, ${r1(ph.top[1] - ph.top[0])} s at the top, ${r1(ph.lower[1] - ph.lower[0])} s down`);
console.log(`Trap Bar Overhead Press: wrote ${L.write(ex)}\n  reach ${r1(reach)} gripErr ${worst} elbow ${r1(K.elbowAng(Wb))}->${r1(K.elbowAng(Wt))}\n  ${JSON.stringify({ ...tb, width: tb.width.map(r1), tilt: r1(tb.tilt), floor: r1(tb.floor) })}`);
const fails = [];
if (tb.width[1] - tb.width[0] > 1.0 || worst > 0.6) fails.push('hands off the handles / grip width varies');
if (tb.clear.d < 0) fails.push(`trap bar into the body (${tb.clear.id} ${tb.clear.what} at ${tb.clear.t}s)`);
if (tb.tilt > 4) fails.push('frame not level');
if (tb.slide > 0.05) fails.push('planted feet slide');
if (fails.length) { console.error(`FAIL trap-bar-overhead-press: ${fails.join('; ')}`); process.exitCode = 1; }
