// Barbell Lying Preacher Curl:
// lying face down on a high flat bench (88 cm pad), chest on the pad with the armpits at its end, legs straight along the
// bench, head in line looking down past the end. The upper arms hang straight down in front of the bench end, the backs
// of the upper arms against its end face (the bench end works as a vertical preacher pad), underhand grip about shoulder
// width (42 cm between the handle points). From nearly straight arms the bar curls up about the elbows, which stay
// against the bench end, toward the forehead, stopping a few centimetres short of the head (top angle by bisection on
// the bar's clearance from the head shapes); slow lower. Only the elbows move. Body from b6-02.js proneOnPad, arms from
// b5-bbarms.js curlPoses (both hands on the bar at a constant width, pinned elbows), bench solids from b6-02.js. Bilateral.
const L = require('./lib');
const { V, R, r1, clone } = L;
const C = require('./families/b3-curls');
const K = require('./families/b4-curls2');
const H = require('./families/hips');
const BB = require('./families/barbell');
const A = require('./families/b5-bbarms');
const W6 = require('./families/b6-02');
const P5 = require('./families/b5-bbpress');
const DB = require('./families/dumbbell');
const meta = require('./meta/barbell-lying-preacher-curl.json');

const ENV = (k, d) => +(process.env[k] ?? d);
const PAD = 88, SHX = 10, U = ENV('U', 3), EZ = ENV('EZ', 17), HEAD_CLEAR = 4, ARM_GAP = ENV('GAP', 0.7);
const body = W6.proneOnPad({ padY: PAD, shX: SHX });
const base = body.pose, contacts = [];
base.ch.sc_r = { protract: 4, elevate: 0 }; base.ch.sc_l = clone(base.ch.sc_r);
const W0 = L.fk(base), S = W0.shoulder_r.p, UA = V.len(L.rig.byId.elbow_r.offset);
// elbow below the shoulder, the upper arm U degrees forward (toward the head) of straight down
const E = [S[0] + UA * Math.sin(U * R.DEG), 0, EZ]; E[1] = S[1] - Math.sqrt(UA * UA - (E[0] - S[0]) ** 2 - (E[2] - S[2]) ** 2);
// bench end face just behind the upper arms (placed so the backs of the upper arms just touch it)
const END_X = r1(Math.min(S[0], E[0]) - ARM_GAP), SEAT = 60;
const bench = DB.bench({ x: r1(END_X - SEAT / 2), seat: SEAT, height: PAD, width: 26, angle: 0, back: 60 });
const solids = W6.benchSolids(bench);
const FS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
const A0 = ENV('A0', 8);
// top angle: the bar stops HEAD_CLEAR cm short of the head shapes
let lo = 90, hi = 175;
for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2, q = A.curlPoses(base, contacts, { E, a1: m, FS: [0], a0: m }).poses[0]; if (P5.clearHead(L.fk(q)).d > HEAD_CLEAR) lo = m; else hi = m; }
const A1 = r1(Math.min(lo, ENV('A1MAX', 150)));
const cp = A.curlPoses(base, contacts, { E, a1: A1, FS, a0: A0 });
const poses = {}, names = [];
cp.poses.forEach((q, i) => { poses[`c${i}`] = q; names.push(`c${i}`); });
poses.squeeze = clone(poses[names[names.length - 1]]); for (const s of ['r', 'l']) poses.squeeze.ch[`wrist_${s}`].flex = r1(poses.squeeze.ch[`wrist_${s}`].flex + 3);
const ph = (id) => meta.timeline.phases.find((p) => p.id === id);
const keyframes = K.keys(names, FS, { t0: ph('lift').start, t1: ph('lift').end, t2: ph('top').end, t3: ph('lower').end, D: meta.timeline.duration, squeeze: 'squeeze' });
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [bench.prop, BB.barbellProp({ plateD: A.PLATE_D })];
const pr = { bar: { d: 1e9 }, hand: { d: 1e9 }, arms: { d: 1e9 }, head: { d: 1e9 }, elbow: 0 };
const sw = BB.sweep(ex, { skip: A.SKIP, fixed: ['pelvis'], probe: (W, pz, t) => {
  const c = W6.barBenchClear(W, solids); if (c.bar.d < pr.bar.d) pr.bar = c.bar; if (c.hand.d < pr.hand.d) pr.hand = c.hand;
  const h = P5.clearHead(W); if (h.d < pr.head.d) pr.head = { d: +h.d.toFixed(2), id: h.id, t: +t.toFixed(2) };
  pr.elbow = Math.max(pr.elbow, V.len(V.sub(W.elbow_r.p, E)));
} });
for (const q of Object.values(poses)) { const c = W6.bodyBenchClear(L.fk(q), solids); if (c.other.d < pr.arms.d) pr.arms = c.other; }
const Wb = L.fk(poses.c0), Wt = L.fk(poses.squeeze), body2 = W6.bodyBenchClear(Wb, solids);
C.fillCurlKin(ex, Wb, Wt, poses.c0, poses.squeeze, 'r', ['Arms nearly straight 0.6 s', '1.2 s up, 0.3 s squeeze, 2.4 s down, 0.9 s at the bottom']);
const set = H.setKin(ex);
set('Upper arm on the pad', 'setup', `Face down on an ${PAD} cm flat bench, armpits at its end; the backs of the upper arms against the end face (${r1(pr.arms.d)} cm at the closest)`);
set('Upper arm on the pad', 'peak', `Elbows stay put (drift ≤${r1(pr.elbow)} cm); the bar stops ${pr.head.d} cm short of the head`);
ex.checks.measure = { name: 'rootTravel', min: 0, max: 2 };
const info = { body: body.info, endX: END_X, a0: A0, a1: A1, E: E.map(r1), gripErr: +cp.gripErr.toFixed(2), elbow: [r1(C.elbowFlex(Wb, 'r')), r1(C.elbowFlex(Wt, 'r'))], benchBar: pr.bar, benchHand: pr.hand, benchArms: pr.arms, rest: body2.rest, head: pr.head };
A.report('Barbell Lying Preacher Curl', L.write(ex), sw, info, A.failures(sw, [[cp.gripErr < 0.5, 'hands off the bar'], [pr.bar.d > 0, 'bar into the bench'], [pr.hand.d > -0.5, 'hands into the bench'], [pr.arms.d > -1.0, `arms sink into the bench (${JSON.stringify(pr.arms)})`], [pr.arms.d < 1.5, `upper arms off the bench end (${JSON.stringify(pr.arms)})`], [pr.head.d > 2, 'bar into the head'], [pr.elbow < 2, 'elbows move']]));
