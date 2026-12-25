// EZ Barbell Deadlift with Biceps Curl:
// a deadlift from the floor straight into a biceps curl with an EZ curl bar (gear pack ez_bar, 45 cm plates).
// Feet hip width (ankle centres 26 cm apart), toes out 8 degrees, planted. Underhand grip on the outer cambers (44 cm
// between the grip points, hands turned 22 degrees toward neutral by the camber). Start with the plates on the floor,
// knees bent about 80 degrees, back flat, arms long; stand up with the bar close to the legs to a tall lockout; curl the
// bar up about pinned elbows, short squeeze, lower to straight arms; then hinge and bend the knees to set the plates back
// on the floor. Hinge: b3-back.js hinge (balanced over mid-foot with the bar mass), both arms solved onto the bar at every
// key (barbell.js armsOnBar with the EZ camber axis, mirrored); the start pitch puts the plates on the floor. Curl: as
// author-ez-barbell-curl.js from the lockout. Bilateral.
const L = require('./lib');
const { V, R, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const BB = require('./families/barbell');
const C = require('./families/b3-curls');
const K4 = require('./families/b4-curls2');
const H = require('./families/hips');
const G = require('./families/gear-bars');
const X = require('./families/b5-bbhinge');
const meta = require('./meta/ez-barbell-deadlift-with-biceps-curl.json');

const ENV = (k, d) => +(process.env[k] ?? d);
const GW = G.EZ.width, CAMBER = G.EZ.camber, KB = ENV('KB', 80), UARM = ENV('U', 4), EZE = ENV('EZ', 21), A1 = ENV('A1', 130);
const bar = G.ezProp({ width: GW, grip: 'outer', camber: CAMBER, plateD: 45 });
const F = makeFamily({ toe: 8, half: 13 });
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const AXH = G.ezHandAxes([1, 0, 0], CAMBER);   // hanging underhand: palms forward
const GUESS = [[0, 10, 0, 5, 25], [-20, 10, -10, 5, 40], [20, 15, 10, 5, 10], [0, 30, 0, 5, 30]];
let gErr = 0, guess = null;
const straight = (W, q) => [(q.ch.elbow_r.flex - 5) * 0.3];
const arms = (p) => {
  const c = X.hangPlace(p, F.contacts, { gw: GW, clear: 2.0 }), g = [c[0], c[1], GW / 2];
  const q = BB.armsOnBar(p, g, { palm: AXH.palm, thumb: AXH.thumb, ax: AXH.thumb, dirW: 1.5, guesses: guess ? [guess, ...GUESS] : GUESS, extra: [straight] });
  delete q.__cost; guess = G.guessOf(q);
  gErr = Math.max(gErr, V.len(V.sub(G.handFrame(L.fk(q, F.contacts), 'r', 'bar').p, g)));
  return q;
};
const hinge = (pitch, knee, g) => B.hinge(F, { pitch: r1(pitch), knee: r1(knee), feet, spine: { l5: r1(-3 * g), t12: r1(1 * g), t6: r1(3 * g) }, sc: { protract: r1(6 * g), elevate: r1(-2 - 4 * g) }, kg: 20, midfoot: 5, arms });
let pa = -5, pb = -80;
for (let i = 0; i < 22; i++) { const pm = (pa + pb) / 2, r = hinge(pm, KB, 1); if (G.ezMinY(r.W, bar.params) > 0.05) pa = pm; else pb = pm; }
const PITCH_B = r1((pa + pb) / 2);
const atF = (f) => { const gk = 1 - Math.pow(1 - f, 1.7), gp = Math.pow(f, 1.5); return hinge(PITCH_B * (1 - gp), KB + (4 - KB) * gk, 1 - f).pose; };
const FS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.62, 0.75, 0.88, 1], N = FS.length - 1, poses = {};
guess = null; FS.forEach((f, i) => { poses[`p${i}`] = atF(f); });
// curl from the lockout: elbows pinned a little in front of the shoulders, the bar turning with the hands
const base = clone(poses[`p${N}`]);
const S = L.fk(base, F.contacts).shoulder_r.p, UA = V.len(L.rig.byId.elbow_r.offset);
const E = [S[0] + UA * Math.sin(UARM * R.DEG), 0, EZE]; E[1] = S[1] - Math.sqrt(UA * UA - (E[0] - S[0]) ** 2 - (E[2] - S[2]) ** 2);
const q0 = clone(base); C.setArm(q0, 'r', { plane: 0, elev: 0.01, axial: 0, flex: 0, pron: 25 });
const W0a = L.fk(q0); const FR = V.len(V.sub(G.handFrame(W0a, 'r', 'bar').p, W0a.elbow_r.p));
const dz = GW / 2 - E[2], rr = Math.sqrt(FR * FR - dz * dz);
let cg = [G.guessOf(base), ...GUESS];
const solve = (a) => {
  const g = [E[0] + rr * Math.sin(a * R.DEG), E[1] - rr * Math.cos(a * R.DEG), GW / 2];
  const ax = G.ezHandAxes([Math.cos(a * R.DEG), Math.sin(a * R.DEG), 0], CAMBER);
  const q = BB.armsOnBar(base, g, { palm: ax.palm, thumb: ax.thumb, ax: ax.thumb, elbow: E, elbowW: 2, guesses: cg }); delete q.__cost;
  gErr = Math.max(gErr, V.len(V.sub(G.handFrame(L.fk(q, F.contacts), 'r', 'bar').p, g)));
  return q;
};
let lo = 0, hi = 60;
for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (G.ezClear(L.fk(solve(m), F.contacts), bar.params).d >= 1.0) hi = m; else lo = m; }
const a0 = r1(hi + 0.05);
const CF = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], cn = [];
let prev = null;
CF.forEach((f, i) => { const q = solve(a0 + (A1 - a0) * f); cg = [G.guessOf(q)]; if (prev) K4.unwrapTo(q, prev); poses[`c${i}`] = q; cn.push(`c${i}`); prev = q; });
poses.squeeze = clone(poses[cn[cn.length - 1]]); for (const s of ['r', 'l']) poses.squeeze.ch[`wrist_${s}`].flex = r1(poses.squeeze.ch[`wrist_${s}`].flex + 3);
// the lockout key is the curl start (one arm branch from the pull into the curl)
poses[`p${N}`] = clone(poses.c0);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const curlK = K4.keys(cn, CF, { t0: ph.curl[0], t1: ph.curl[1], t2: ph.top[1], t3: ph.uncurl[1], D: ph.uncurl[1], squeeze: 'squeeze' }).filter((k) => k.t > ph.curl[0] + 1e-6);
const keyframes = [{ t: 0, pose: 'p0' }, ...X.eased('p', FS, ph.pull[0], ph.pull[1]), ...curlK, ...X.eased('p', FS, ph.lower[0], ph.lower[1], true).filter((k) => k.t > ph.lower[0] + 1e-6), { t: D, pose: 'p0' }];
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [bar];
const tl = R.buildTimeline(ex), sw = { width: [1e9, -1e9], clear: { d: 1e9 }, barFloor: 1e9, floor: 1e9, slide: 0 };
for (let i = 0; i <= 500; i++) {
  const t = (i / 500) * D, pz = tl.pose(t), W = R.evalPose(L.rig, pz, F.contacts), ez = G.ezAt(W);
  sw.width = [Math.min(sw.width[0], ez.width), Math.max(sw.width[1], ez.width)];
  const c = G.ezClear(W, bar.params); if (c.d < sw.clear.d) sw.clear = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
  sw.barFloor = Math.min(sw.barFloor, G.ezMinY(W, bar.params)); sw.floor = Math.min(sw.floor, L.shapeMinY(W).y);
  for (const id of ['leg_r', 'leg_l']) { const k = pz.ik[id]; const cc = F.contacts.find((x) => x.id === id); sw.slide = Math.max(sw.slide, V.len(V.sub(W[cc.chain[2]].p, k.target))); }
}
const Wb = L.fk(poses.p0, F.contacts), Wl = L.fk(poses.c0, F.contacts), Wt = L.fk(poses.squeeze, F.contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Knee flexion', 'setup', `${d(B.kneeOf(Wb, 'r'))} with the plates on the floor`); set('Knee flexion', 'peak', `${d(B.kneeOf(Wl, 'r'))} at lockout`);
set('Trunk inclination', 'setup', `${d(B.trunkLean(Wb))} from vertical, back flat (hip channel ${d(poses.p0.ch.hip_r.flex)})`); set('Trunk inclination', 'peak', `${d(B.trunkLean(Wl))} at lockout`);
set('Elbow flexion', 'setup', `${d(C.elbowFlex(Wl, 'r'))} at lockout (arms long)`); set('Elbow flexion', 'peak', `${d(C.elbowFlex(Wt, 'r'))} at the top of the curl, elbows pinned`);
set('Grip', 'setup', `Underhand on the outer cambers, ${GW} cm between the grip points`); set('Grip', 'peak', `Steady within ${r1(sw.width[1] - sw.width[0])} cm; bar ${sw.clear.d} cm or more off the body`);
set('Tempo', 'setup', `Set ${ph.setup[1]} s, ${r1(ph.pull[1] - ph.pull[0])} s up`); set('Tempo', 'peak', `Curl ${r1(ph.curl[1] - ph.curl[0])} s up, ${r1(ph.top[1] - ph.top[0])} s squeeze, ${r1(ph.uncurl[1] - ph.uncurl[0])} s down; ${r1(ph.lower[1] - ph.lower[0])} s back to the floor`);
const pk = require('./families/b6-14').fitMeasure(ex, 'kneeFlexion');
console.log(`EZ Barbell Deadlift with Biceps Curl: wrote ${L.write(ex)}\n  pitchB ${PITCH_B} hip ${poses.p0.ch.hip_r.flex} a0 ${a0} gripErr ${gErr.toFixed(2)} knee peak ${r1(pk)}\n  sweep ${JSON.stringify({ ...sw, width: sw.width.map(r1), barFloor: r1(sw.barFloor), floor: r1(sw.floor) })}`);
require('./families/b7-11').fail(meta.exercise.id, [[sw.width[1] - sw.width[0] <= 1.0 && gErr <= 0.6, `hands off the bar ${r1(sw.width[1] - sw.width[0])} / ${gErr.toFixed(2)}`], [sw.clear.d >= -0.3, `EZ bar into the body ${JSON.stringify(sw.clear)}`], [sw.barFloor >= -0.15, `plates through the floor ${sw.barFloor}`], [sw.floor > -0.5, 'body through the floor'], [sw.slide <= 0.05, 'planted feet slide'], [poses.p0.ch.hip_r.flex <= 139, 'hip flexion at the rig limit']]);
