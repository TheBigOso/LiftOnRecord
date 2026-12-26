// Landmine Single Arm Side Low Fly:
// standing tall, feet about hip width and planted, side-on to a landmine whose pivot sits on the floor out to
// the LEFT (across the body), a little forward of the shoulders; left hand on the hip. The right hand holds the end of the
// sleeve (one plate) low in front of the right thigh, palm facing back, thumb toward the pivot, elbow soft. Keeping the
// soft elbow, the arm sweeps up and across the body in a low-to-high fly arc until the hand is in front of the chest just
// past the midline at about shoulder height (palm down), then lowers back. Each key is the fly arc about the shoulder
// pulled onto the bar sphere (216 cm about the pivot) and the sleeve keeps pointing at the pivot (gear-bars
// landmineObjective). Built on author-landmine-press.js (gear-g3-bars stance). Authored right (the player mirrors).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b4-shoulders3');
const G = require('./families/gear-bars');
const X = require('./families/gear-g3-bars');
const meta = require('./meta/landmine-single-arm-side-low-fly.json');

const ID = 'landmine-single-arm-side-low-fly', ENV = (k, d) => +(process.env[k] ?? d);
const base = X.stance({ front: 'l', step: 0, width: 28, drop: 2 });
const P0 = base.pose;
{ const hh = H.handsOnHips(P0); for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) P0.ch[`${j}_l`] = clone(hh.ch[`${j}_l`]); }
const W0 = L.fk(P0, base.contacts), S0 = W0.shoulder_r.p;
const H0 = V.add(S0, [ENV('H0X', 26), ENV('H0Y', -45), ENV('H0Z', 10)]); // low beside the right thigh
const HT = V.add(S0, [ENV('HTX', 52), ENV('HTY', -2), ENV('HTZ', -20)]);  // in front of the chest near the midline
// pivot on the floor out to the right, the bar's length from both end points
function pivotFor(a, b, R, y) {
  const ra = Math.sqrt(R * R - (a[1] - y) ** 2), rb = Math.sqrt(R * R - (b[1] - y) ** 2);
  const A = [a[0], a[2]], B = [b[0], b[2]], d = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / d, (B[1] - A[1]) / d];
  const s = (ra * ra - rb * rb + d * d) / (2 * d), hgt = Math.sqrt(ra * ra - s * s), m = [A[0] + u[0] * s, A[1] + u[1] * s];
  const c1 = [m[0] - u[1] * hgt, m[1] + u[0] * hgt], c2 = [m[0] + u[1] * hgt, m[1] - u[0] * hgt], c = c1[1] < c2[1] ? c1 : c2; // the one to the left (-z)
  return [r1(c[0]), y, r1(c[1])];
}
// pivot on the floor out to the left (across the body), AX cm forward of the shoulder, the bar's length from the top point
const AX = S0[0] + ENV('AX', 30), anchor = [r1(AX), G.LM.pivotY, r1(HT[2] - Math.sqrt(G.LM.R ** 2 - (HT[1] - G.LM.pivotY) ** 2 - (HT[0] - AX) ** 2))];
void pivotFor;
const ELB = ENV('ELB', 18), PD = ENV('PD', 28);
// the fly arc about the shoulder (slerp between the low and the high hand directions, reach blended), pulled onto the
// bar's sphere along the line to the pivot
const d0 = V.sub(H0, S0), d1 = V.sub(HT, S0), u0 = V.norm(d0), u1 = V.norm(d1), om = Math.acos(V.dot(u0, u1));
function flyPt(f) {
  const u = V.add(V.scale(u0, Math.sin((1 - f) * om) / Math.sin(om)), V.scale(u1, Math.sin(f * om) / Math.sin(om)));
  const P = V.add(S0, V.scale(u, V.len(d0) * (1 - f) + V.len(d1) * f));
  return V.add(anchor, V.scale(V.norm(V.sub(P, anchor)), G.LM.R));
}
let H0g = null;
const keys = [0, 0.2, 0.4, 0.6, 0.8, 1], poses = {}, err = {};
let guess = [[60, 20, 0, 18, 0], [40, 30, 20, 18, 90], [80, 30, -20, 18, -40], [20, 40, 40, 18, 60]];
let worst = { grip: 0, kink: 0, dist: 0 };
const solveKey = (f, i) => {
  const p = clone(P0); p.ch.sc_r = { protract: r1(10 * f), elevate: r1(2 * f) };
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { rot: r1(-2 * f), latFlex: 0, flex: 0 };
  const g = flyPt(f); if (i === 0) H0g = g;
  const palm = V.norm(V.add(V.scale([-1, 0, 0.2], 1 - f), V.scale([0, -1, 0.2], f))); // palm back low, facing down at the top (thumb toward the pivot)
  const q = G.armTo(p, g, { grip: 'handle', palm, wDir: ENV('WD', 0.05), guesses: guess, extra: [G.landmineObjective(anchor, { w: 5 }), (W, qq) => [(qq.ch.elbow_r.flex - ELB) * 0.3]], contacts: base.contacts });
  err[`p${i}`] = q.__err; delete q.__err; delete q.__cost;
  const W = L.fk(q, base.contacts), st = G.landmineState(W, anchor);
  worst = { grip: Math.max(worst.grip, err[`p${i}`]), kink: Math.max(worst.kink, st.kink), dist: Math.max(worst.dist, Math.abs(st.err)) };
  guess = [G.guessOf(q)]; poses[`p${i}`] = q;
};
keys.forEach(solveKey);
guess = [G.guessOf(poses.p1)]; solveKey(0, 0);
const NK = keys.length - 1, ph = (id) => meta.timeline.phases.find((p) => p.id === id);
const a = ph('press').start, b = ph('press').end, c = ph('top').end, d = ph('lower').end, D = meta.timeline.duration;
const fr = keys.slice(1);
const kf = [{ t: 0, pose: 'p0' }, { t: a, pose: 'p0' }, ...K.easeTimes(fr, a, b).map((t, i) => ({ t, pose: `p${i + 1}` })), { t: c, pose: `p${NK}` },
  ...K.easeTimes(fr, c, d).map((t, i) => ({ t, pose: `p${NK - 1 - i}` })), { t: D, pose: 'p0' }];
const ex = H.module_(meta, base.contacts, poses, kf);
ex.props = G.landmineProps({ anchor, plateD: PD });
let lm = { kink: 0, dist: 0, clear: { d: 1e9 } };
const rep = K.scanHeld(ex, [], { probe: (W, pz, t) => {
  const s = G.landmineState(W, anchor); lm.kink = Math.max(lm.kink, s.kink); lm.dist = Math.max(lm.dist, Math.abs(s.err));
  const cc = G.landmineClear(W, anchor, { plateD: PD }); if (cc.d < lm.clear.d) lm.clear = { ...cc, d: r1(cc.d), t: +t.toFixed(2) };
} });
const Wb = L.fk(poses.p0, base.contacts), Wt = L.fk(poses[`p${NK}`], base.contacts);
const set = H.setKin(ex);
set('Stance', 'setup', `Feet 28 cm apart, side-on to the bar; pivot ${r1(W0.pelvis.p[2] - anchor[2])} cm to the left, ${r1(anchor[0] - W0.pelvis.p[0])} cm forward`); set('Stance', 'peak', 'Unchanged; hips and trunk stay square');
set('Shoulder elevation', 'setup', `≈${Math.round(K.humElev(Wb))}°, hand in front of the thigh`); set('Shoulder elevation', 'peak', `≈${Math.round(K.humElev(Wt))}°, hand in front of the chest`);
set('Elbow flexion', 'setup', `≈${Math.round(K.elbowAng(Wb))}°`); set('Elbow flexion', 'peak', `≈${Math.round(K.elbowAng(Wt))}° (soft, about fixed)`);
set('Hand path', 'setup', `Hand ${r1(Wb.wrist_r.p[2] - Wt.wrist_r.p[2])} cm further out than at the top`); set('Hand path', 'peak', `Up and across in an arc about the shoulder (${r1(V.len(V.sub(HT, H0)))} cm end to end)`);
set('Tempo', 'setup', `${a} s low`); set('Tempo', 'peak', `${r1(b - a)} s up, ${r1(c - b)} s squeeze, ${r1(d - c)} s down`);
const tf = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]); ex.checks.measure = { name: 'trunkFlexion', min: 0, max: Math.ceil(tf + 6) };
console.log(`Landmine Single Arm Side Low Fly: wrote ${L.write(ex)}\n  anchor ${anchor} err ${JSON.stringify(err)} worst ${JSON.stringify({ grip: worst.grip, kink: r1(worst.kink), dist: r1(worst.dist) })}\n  loop ${JSON.stringify({ kink: r1(lm.kink), dist: r1(lm.dist), clear: lm.clear, floor: rep.floor, slide: rep.slide, jump: rep.jump })} elbow ${keys.map((f, i) => poses[`p${i}`].ch.elbow_r.flex)}`);
const fails = [];
if (worst.grip > 0.8) fails.push(`hand off its target (${worst.grip} cm)`);
if (lm.dist > 1.5) fails.push(`hand off the bar's arc (${lm.dist.toFixed(1)} cm)`);
if (lm.kink > 10) fails.push(`sleeve not aligned with the shaft (${lm.kink.toFixed(1)} deg)`);
if (lm.clear.d < 0) fails.push(`bar into the body (${lm.clear.id} ${lm.clear.what} at ${lm.clear.t}s)`);
if (rep.slide > 0.05) fails.push('feet slide');
if (rep.floor < -0.5) fails.push('below the floor');
if (rep.jump.v > 4) fails.push(`channel jump ${rep.jump.v}`);
X.report(ID, fails);
