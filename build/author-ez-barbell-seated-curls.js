// EZ Barbell Seated Curls: seated
// tall on the end of a flat 45 cm bench (the seated front raise base, b4-shoulders2.js benchEnd: buttocks on the seat,
// trunk upright, feet flat and planted). Underhand grip on the outer cambers of an EZ curl bar (44 cm between the grip
// points, the camber turning the hands a little toward neutral), elbows at the sides. The bar starts just above the thighs
// (the lowest grip angle at which the EZ bar clears the thighs, by bisection), so the range is shorter than a standing
// curl: both arms curl it up about pinned elbows to the top, short squeeze, slow lower back to just above the thighs.
// Arms from b8-14.js ezCurlPoses (author-ez-barbell-curl.js solve); bar turns with the hands (src/gear/bars.js ez_bar).
// Bilateral.
const L = require('./lib');
const { V, R, r1, clone } = L;
const C = require('./families/b3-curls');
const K = require('./families/b4-curls2');
const H = require('./families/hips');
const S2 = require('./families/b4-shoulders2');
const G = require('./families/gear-bars');
const Z = require('./families/b8-14');
const meta = require('./meta/ez-barbell-seated-curls.json');

const ENV = (k, d) => +(process.env[k] ?? d);
const GW = G.EZ.width, UARM = ENV('U', 6), EZE = ENV('EZ', 21), A1 = ENV('A1', 150), CLEAR = 1.0;
const seat = S2.benchEnd({ footAhead: -4 });
const contacts = seat.contacts, base = clone(seat.pose);
base.ch.sc_r = { protract: -2, elevate: 0 }; base.ch.sc_l = clone(base.ch.sc_r);
const BAR = G.ezProp({ width: GW, grip: 'outer' });
const S = L.fk(base, contacts).shoulder_r.p, UA = V.len(L.rig.byId.elbow_r.offset);
const E = [S[0] + UA * Math.sin(UARM * R.DEG), 0, EZE]; E[1] = S[1] - Math.sqrt(UA * UA - (E[0] - S[0]) ** 2 - (E[2] - S[2]) ** 2);
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const cp = Z.ezCurlPoses(base, contacts, { E, a1: A1, FS, gw: GW, drift: [3, 1, 0], fit: (W) => G.ezClear(W, BAR.params).d >= CLEAR, lo: 20, hi: 120 });
const poses = {}, names = [];
cp.poses.forEach((q, i) => { poses[`c${i}`] = q; names.push(`c${i}`); });
poses.squeeze = clone(poses[names[names.length - 1]]); for (const s of ['r', 'l']) poses.squeeze.ch[`wrist_${s}`].flex = r1(poses.squeeze.ch[`wrist_${s}`].flex + 3);
const ph = (id) => meta.timeline.phases.find((p) => p.id === id);
const keyframes = K.keys(names, FS, { t0: ph('lift').start, t1: ph('lift').end, t2: ph('top').end, t3: ph('lower').end, D: meta.timeline.duration, squeeze: 'squeeze' });
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [seat.bench.prop, BAR];

const tl = R.buildTimeline(ex), D = ex.timeline.duration, sw = { width: [1e9, -1e9], clear: { d: 1e9 }, floor: 1e9, slide: 0 };
for (let i = 0; i <= 300; i++) {
  const t = (i / 300) * D, pz = tl.pose(t), W = R.evalPose(L.rig, pz, contacts), ez = G.ezAt(W);
  sw.width = [Math.min(sw.width[0], ez.width), Math.max(sw.width[1], ez.width)];
  const c = G.ezClear(W, BAR.params); if (c.d < sw.clear.d) sw.clear = { ...c, t: +t.toFixed(2) };
  sw.floor = Math.min(sw.floor, L.shapeMinY(W).y);
  for (const id of ['leg_r', 'leg_l']) { const k = pz.ik[id]; const cc = contacts.find((x) => x.id === id); sw.slide = Math.max(sw.slide, V.len(V.sub(W[cc.chain[2]].p, k.target))); }
}
const Wb = L.fk(poses.c0, contacts), Wt = L.fk(poses.squeeze, contacts);
C.fillCurlKin(ex, Wb, Wt, poses.c0, poses.squeeze, 'r', ['Bar just above the thighs 0.6 s', '1.2 s up, 0.3 s squeeze, 2.4 s down, 0.9 s at the bottom']);
const set = H.setKin(ex);
set('Bar clearance', 'setup', `Seated on the bench end (45 cm); EZ bar ${r1(sw.clear.d)} cm or more off the body and thighs; outer cambers, ${GW} cm between the grip points`);
set('Bar clearance', 'peak', `Grip width steady within ${r1(sw.width[1] - sw.width[0])} cm; nearest the bar comes: ${sw.clear.id}`);
const tf = V.angle(V.sub(Wb.neck_c7.p, Wb.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.max(0, Math.floor(tf - 3)), max: Math.ceil(tf + 3) };
const info = { a0: cp.a0, gripErr: +cp.gripErr.toFixed(2), kink: r1(cp.kink), elbow: [r1(C.elbowFlex(Wb, 'r')), r1(C.elbowFlex(Wt, 'r'))], bar0: G.ezAt(Wb).c.map(r1), barTop: G.ezAt(Wt).c.map(r1) };
console.log(`EZ Barbell Seated Curls: wrote ${L.write(ex)}\n  ${JSON.stringify(info)}\n  sweep ${JSON.stringify({ ...sw, width: sw.width.map(r1), clear: { ...sw.clear, d: r1(sw.clear.d) } })}`);
const fails = [];
if (sw.width[1] - sw.width[0] > 1.0) fails.push('grip width varies');
if (cp.gripErr > 0.6) fails.push('hands off the bar');
if (cp.kink > 4) fails.push('hands off the cambers');
if (sw.clear.d < 0) fails.push(`EZ bar into the body (${sw.clear.id} at ${sw.clear.t}s)`);
if (sw.floor < -0.5) fails.push('body through the floor');
if (sw.slide > 0.05) fails.push('planted feet slide');
if (fails.length) { console.error(`FAIL ez-barbell-seated-curls: ${fails.join('; ')}`); process.exitCode = 1; }
