// Batch 8 package b8-51 helpers (stability ball, medicine ball, weight plate, padded stool and weighted neck work).
// Meta from a compact spec through build/families/g3-meta.js (sources copied by id from metas already in the repo); the
// module is written by build/families/b7-33.js finish (verify-style scan, measure range set around the animated peak).
// Builds on b7-16 (standing medicine-ball runs), gear-g3attach (balls, seated base) and b7-33 (arms onto grip points,
// plate held flat-on, lunge specs). Shared files are imported, never edited.
const L = require('../lib');
const { R, V, Q, rig, r1, clone } = L;
const GM = require('./g3-meta');
const H33 = require('./b7-33');
const B7 = require('./b7-16');
const G = require('./gear-g3attach');
const H = require('./hips');
const EQ = require('./equip');

const NOTE = 'Reference used only to identify the movement. This rig, model and animation are original.';
const STOP = 'Stop if sharp pain, numbness or giving-way occurs.';

// spec as g3-meta.build with `url`
function meta(spec) {
  const s = Object.assign({}, spec);
  const num = (s.url.match(/\/(\d+)-/) || [])[1];
  s.ref = [num, s.url, s.name, false];
  s.safety = Object.assign({}, s.safety || {});
  const extra = [STOP, ...(s.load ? [s.load] : [])];
  s.safety.cautions = [...(s.safety.cautions || []), ...extra.filter((c) => !(s.safety.cautions || []).includes(c))];
  const m = GM.build(s);

  return m;
}

// [[t, name, pose?]] -> { poses, keyframes } (a name seen before reuses its pose)
function timeline(list) {
  const poses = {}, keyframes = [];
  for (const [t, name, pose] of list) { if (pose && !poses[name]) poses[name] = pose; if (!poses[name]) throw new Error(`timeline: no pose ${name}`); keyframes.push({ t: +(+t).toFixed(3), pose: name }); }
  for (const p of Object.values(poses)) { delete p.__cost; delete p.__err; delete p.__armCost; }
  return { poses, keyframes };
}

// standing medicine-ball loop from keyed postures (b7-16 standBody + ballRun): K { name: { x, y, hinge, spine, neck, elev,
// ang, reach | C } }, plan [[from, to, t0, t1, n]]; returns { ex, rep, bp, poses }
function standBall(m, { K, first, hold, plan, end, half = 18, toe = 10, BALL = 24, props = [], probe = null, gR }) {
  const S = B7.standBody({ half, toe });
  const run = B7.ballRun(S, B7.samples(K, first, hold, plan, end), { width: BALL + 3, gR });
  const ball = G.medBall({ d: BALL });
  const ex = H33.assemble(m, { contacts: S.contacts, poses: run.poses, keyframes: run.keyframes, props: [...props, ball] });
  const bp = B7.ballProbe(ball, BALL);
  bp.worst = { d: 1e9 };
  return { ex, S, ball, bp, run, poses: run.poses, probe: (W, pose, t) => { bp.probe(W); const c = G.medBallClear(W, ball); if (c.d < bp.worst.d) bp.worst = { d: r1(c.d), id: c.id, t: +t.toFixed(2) }; if (probe) probe(W, pose, t); } };
}
// fail list for a two-hand medicine ball
function ballFails(bp, err, { body = -1.5 } = {}) {
  const f = [];
  if (bp.width[1] - bp.width[0] > 1.5) f.push(`hands leave the ball ${bp.width.map(r1)}`);
  if (bp.low < -0.5) f.push('ball through the floor');
  if (err > 1.2) f.push(`arm solve misses ${err.toFixed(2)}`);
  if (bp.clr < body) f.push(`ball into the body ${JSON.stringify(bp.worst || bp.clr)}`);
  return f;
}
// scan with the probe first (so probes are filled), then finish with fails() computed from them
function done(ex, m, { pad = 3, probe = null, fails = () => [], extra = {} } = {}) {
  if (probe) H33.scan(ex, 800, probe);
  return H33.finish(ex, m, { pad, fails: fails(), extra });
}
const wall = (x, { z = 0, w = 160, id = 'wall' } = {}) => ({ id, kind: 'wall', center: [r1(x + 5), 0, z], size: [10, 220, w] });

module.exports = { done, NOTE, STOP, meta, timeline, standBall, ballFails, wall, L, R, V, Q, rig, r1, clone, GM, H33, B7, G, H, EQ };

/* ---------------- weight plate held flat-on (src/gear/b7-33-heavy.js plateface) ---------------- */
// Both hands on the rim at 3 and 9 o'clock, the plate centre at (fwd, up) in the trunk frame (b7-33 trunkFrame). mode
// 'front' = fingers forward, thumbs up (plate in front of the chest / pressed forward); 'over' = as the b7-33 overhead hold.
// Returns a stateful solver keeping one arm branch through successive calls.
function plateArms({ D = 38, contacts = null, guess = null } = {}) {
  const GW = D - 3; let gR = guess, gL = guess; const st = { worst: 0 };
  st.solve = (p0, fwd, up, { mode = 'front', sc = null, elbow = null, wElbow = 0.3 } = {}) => {
    const p = clone(p0); p.ch.sc_r = sc ? clone(sc) : { protract: 4, elevate: up > 30 ? 14 : up > 0 ? 8 : 4 }; p.ch.sc_l = clone(p.ch.sc_r);
    const T = H33.trunkFrame(L.fk(p, contacts));
    const tm = mode === 'over' ? 1 : mode === 'front' ? 0 : mode, thumb = mode === 'free' ? undefined : H33.unit(V.add(V.scale(T.fwd, -tm), V.scale(T.up, 1 - tm)));
    let q = H33.armTo(p, 'r', H33.at(T, fwd, up, GW / 2), { thumb, palm: V.scale(T.right, -1), guesses: gR ? [gR] : undefined, contacts, elbow: elbow && H33.at(T, elbow[0], elbow[1], elbow[2]), wElbow });
    st.worst = Math.max(st.worst, q.__err); gR = H33.guessOf(q, 'r');
    q = H33.armTo(q, 'l', H33.at(T, fwd, up, -GW / 2), { thumb, palm: T.right, guesses: gL ? [gL] : undefined, contacts, elbow: elbow && H33.at(T, elbow[0], elbow[1], -elbow[2]), wElbow });
    st.worst = Math.max(st.worst, q.__err); gL = H33.guessOf(q, 'l'); delete q.__err;
    return q;
  };
  st.prop = () => H33.plateFaceProp({ D });
  st.probe = H33.itemProbe((W) => H33.plateFaceGeom(W, { D }), /^(hand|thumb|forearm)_/);
  st.D = D; st.GW = GW;
  return st;
}
module.exports.plateArms = plateArms;

/* ---------------- seated on a padded stool, leaning back on the hands, legs free ---------------- */
// The stool is a box prop (top seatH). pose({ lean, spine, neck, r: { th, knee, ankle, abd, rot }, l: {...} }): pelvis
// pitched back `lean` deg, rolled about the buttocks (they stay on the seat top; hip x fixed); each thigh `th` deg above
// level (hip flexion = 90 + th - lean); both hands planted on the top edges of the stool behind the hips (fitArm per pose).
function stool({ seatH = 45, handBack = 9, handZ = 15.5, len = 36, width = 34 } = {}) {
  const b = G.seatedBase({ seatH, handBack, handZ });
  const HX = L.fk(b.pose).hip_r.p[0];
  const HAND = { r: [r1(HX - handBack), seatH + 2.7, handZ], l: [r1(HX - handBack), seatH + 2.7, -handZ] };
  const arms = b.contacts.arms;
  const prop = { id: 'stool', kind: 'box', center: [r1(HX - 3), 0, 0], size: [len, seatH, width], color: '#5b5f66' };
  function pose(o) {
    let p = clone(b.pose); p.root.rot = { pitch: r1(o.lean) };
    const sf = o.spine || 0;
    Object.assign(p.ch, { spine_l5: { rot: 0, flex: r1(2 + sf * 0.4), latFlex: 0 }, spine_t12: { rot: 0, flex: r1(2 + sf * 0.35), latFlex: 0 }, spine_t6: { rot: 0, flex: r1(2 + sf * 0.25), latFlex: 0 } });
    const nk = o.neck ?? Math.min(30, o.lean * 0.6); p.ch.neck_c7 = { rot: 0, flex: r1(nk * 0.5) }; p.ch.head_c1 = { rot: 0, flex: r1(nk * 0.5) };
    for (const s of ['r', 'l']) { const g = o[s]; p.ch[`hip_${s}`] = { flex: r1(90 + g.th - o.lean), abd: r1(g.abd ?? 4), rot: r1(g.rot ?? -4) }; p.ch[`knee_${s}`] = { flex: r1(g.knee) }; p.ch[`ankle_${s}`] = { dorsi: r1(g.ankle ?? -20) }; }
    p = L.solvePose(p, ['root.pos.0', 'root.pos.1'], [(W) => [(G.seatYOf(W) - seatH) * 3, (W.hip_r.p[0] - HX) * 3]], { iters: 200 }).pose;
    delete p.ik; p = G.handsOn(p, arms, HAND, { protract: 0, elevate: 4 }); delete p.__cost;
    return p;
  }
  return { pose, HAND, contacts: arms, prop, planted: ['arm_r', 'arm_l'], seatH, HX };
}
module.exports.stool = stool;
// stool exercise from keyed postures: keys { name: o }, list [[t, name]]; returns { ex } after writing (F.done)
function stoolEx(m, keys, list, { kin = null } = {}) {
  const S = stool(), P = {};
  for (const [n, o] of Object.entries(keys)) P[n] = S.pose(o);
  const { poses, keyframes } = timeline(list.map(([t, n]) => [t, n, P[n]]));
  H33.clampLimits(poses);
  const ex = H33.assemble(m, { contacts: S.contacts, poses, keyframes, props: [S.prop] });
  const pr = { foot: 1e9, legs: 1e9, seat: [1e9, -1e9] };
  const probe = (W) => { pr.foot = Math.min(pr.foot, H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'foot_l')); pr.legs = Math.min(pr.legs, EQ.segmentClear ? legGap(W) : 99); const sy = G.seatYOf(W) - S.seatH; pr.seat = [Math.min(pr.seat[0], sy), Math.max(pr.seat[1], sy)]; };
  if (kin) kin(ex, P, S);
  done(ex, m, { probe, fails: () => [pr.foot < 1 && `feet touch the floor ${r1(pr.foot)}`, pr.legs < -0.8 && `legs interpenetrate ${r1(pr.legs)}`, (pr.seat[0] < -1 || pr.seat[1] > 1) && `seat contact ${pr.seat.map(r1)}`].filter(Boolean) });
  console.log('  stool probe', JSON.stringify({ foot: r1(pr.foot), legs: r1(pr.legs), seat: pr.seat.map(r1) }));
  return { ex, P, S };
}
// closest approach between the two legs (thigh / shank capsules), cm (< 0 = overlap)
function legGap(W) {
  const sh = (id) => R.shapeWorld(W, rig.shapes.find((s) => s.id === id));
  let best = 1e9;
  for (const a of ['thigh_r', 'shank_r']) for (const b of ['thigh_l', 'shank_l']) {
    const A = sh(a), B = sh(b); if (A.kind !== 'capsule' || B.kind !== 'capsule') continue;
    for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) { const pa = V.lerp(A.a, A.b, i / 8), pb = V.lerp(B.a, B.b, j / 8), ra = A.r[0] + (A.r[1] - A.r[0]) * i / 8, rb = B.r[0] + (B.r[1] - B.r[0]) * j / 8; best = Math.min(best, V.len(V.sub(pa, pb)) - ra - rb); }
  }
  return best;
}
Object.assign(module.exports, { stoolEx, legGap });

/* ---------------- prone over a stability ball, hands on the floor ---------------- */
// Hips and belly on top of a stability ball (static prop), head toward +X, trunk tilted a little head-down, both hands
// planted on the floor under the shoulders (hand contacts). legs(p, s, hip, knee, dorsi) sets one leg; hang(s) solves the hip
// flexion that rests the toes `clr` cm above the floor. clear(W) = body gap to the ball (resting shapes skipped).
function proneBall({ d = 55, shY = 51, hipBack = 9, handFwd = 9, handZ = 19 } = {}) {
  const GA = require('./gear-attach');
  const ball = GA.stabilityBall({ x: 0, d, squash: 0.03 });
  const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
  let p = { root: { pos: [0, ball.c[1] + ball.ry + 12, 0], rot: { pitch: -100 } }, ch: { spine_l5: z0(), spine_t12: z0(), spine_t6: z0(), neck_c7: { rot: 0, flex: -8 }, head_c1: { rot: 0, flex: -10 } } };
  for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: 0, abd: 3, rot: 0 }; p.ch[`knee_${s}`] = { flex: 4 }; p.ch[`ankle_${s}`] = { dorsi: -30 }; p.ch[`sc_${s}`] = { protract: 8, elevate: 0 }; p.ch[`shoulder_${s}`] = { plane: 90, elev: 70, axial: 0 }; p.ch[`elbow_${s}`] = { flex: 5 }; p.ch[`wrist_${s}`] = { pron: 90, flex: -70, dev: 0 }; }
  const rest = ['abdomen', 'pelvis'];
  p = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [(W) => [Math.min(...rest.map((id) => GA.shapeBallGap(W, ball, id))) * 3 + 1.5, (W.hip_r.p[0] - (ball.c[0] - hipBack)) * 1, (W.shoulder_r.p[1] - shY) * 1, Math.min(0, GA.shapeBallGap(W, ball, 'chest')) * 4]], { iters: 400 }).pose;
  const W0 = L.fk(p);
  const HAND = { r: [r1(W0.shoulder_r.p[0] + handFwd), 2.7, handZ], l: [r1(W0.shoulder_r.p[0] + handFwd), 2.7, -handZ] };
  const contacts = [H.handC('r', [1, 0.2, 0.6]), H.handC('l', [1, 0.2, -0.6])];
  const GUESS = (s) => [{ [`shoulder_${s}`]: { plane: 90, elev: 70, axial: 0 }, [`elbow_${s}`]: { flex: 8 }, [`wrist_${s}`]: { pron: 90, flex: -70, dev: 0 } }, { [`shoulder_${s}`]: { plane: 70, elev: 60, axial: 20 }, [`elbow_${s}`]: { flex: 20 }, [`wrist_${s}`]: { pron: 90, flex: -60, dev: 0 } }];
  for (const s of ['r', 'l']) { p = H.fitArm(p, s, contacts.find((c) => c.id === `arm_${s}`), HAND[s], GUESS(s)); delete p.__cost; }
  p.ik = { arm_r: { target: HAND.r.slice(), weight: 1 }, arm_l: { target: HAND.l.slice(), weight: 1 } };
  const base = p;
  const legs = (q0, s, hip, knee, dorsi = -30, abd = 3) => { const q = clone(q0); q.ch[`hip_${s}`] = { flex: r1(hip), abd: r1(abd), rot: 0 }; q.ch[`knee_${s}`] = { flex: r1(knee) }; q.ch[`ankle_${s}`] = { dorsi: r1(dorsi) }; return q; };
  function hang(q0, s, knee = 4, clr = 0.4, dorsi = -10) {
    let lo = -20, hi = 120; const q = clone(q0);
    for (let i = 0; i < 50; i++) { const mm = (lo + hi) / 2; Object.assign(q, legs(q, s, mm, knee, dorsi)); if (Math.min(H.bottomOf(L.fk(q, contacts), `foot_${s}`), L.fk(q, contacts)[`toe_${s}`].p[1] - 1) > clr) lo = mm; else hi = mm; }
    return legs(q0, s, lo, knee, dorsi);
  }
  const skip = /^(abdomen|pelvis|buttock_[rl]|chest|ribcage|hand_[rl]|thumb_[rl])$/;
  const clear = (W) => GA.ballClear(W, ball, { skip });
  const rest0 = (W) => Math.min(...rest.map((id) => GA.shapeBallGap(W, ball, id)));
  const trunkTilt = (W) => Math.atan2(W.pelvis.p[1] - W.neck_c7.p[1], W.neck_c7.p[0] - W.pelvis.p[0]) / R.DEG;
  return { ball, base, legs, hang, contacts, HAND, clear, rest0, trunkTilt, planted: ['arm_r', 'arm_l'] };
}
module.exports.proneBall = proneBall;
// prone-over-ball leg raise: sides 'both' (reverse hyper) or 'r' (single leg, the left resting with the toes down)
function proneBallRaise(m, { sides = 'both', top = -16, T = { rest: 0.6, top: 1.8, hold: 2.4, back: 3.9, end: 4.5 }, kin = null } = {}) {
  const P = proneBall();
  const lift = sides === 'both' ? ['r', 'l'] : ['r'];
  let low = P.hang(P.hang(P.base, 'r', 8), 'l', 8);
  const HB = low.ch.hip_r.flex;
  const at = (f) => { let q = clone(low); for (const s of lift) q = P.legs(q, s, HB + (top - HB) * f, 8 * (1 - f) + 2 * f, -10 - 25 * f, 3); return q; };
  const { poses, keyframes } = G.repDense((f) => at(f), T, 6);
  H33.clampLimits(poses);
  const ex = H33.assemble(m, { contacts: P.contacts, poses, keyframes, props: [P.ball.prop] });
  const pr = { clear: { d: 1e9 }, rest: [1e9, -1e9], toe: 1e9 };
  const probe = (W, pose, t) => { const c = P.clear(W); if (c.d < pr.clear.d) pr.clear = { d: r1(c.d), id: c.id, t: +t.toFixed(2) }; const r = P.rest0(W); pr.rest = [Math.min(pr.rest[0], r), Math.max(pr.rest[1], r)]; pr.toe = Math.min(pr.toe, H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'foot_l')); };
  if (kin) kin(ex, poses, P, HB);
  done(ex, m, { probe, fails: () => [pr.clear.d < -1 && `body into the ball ${JSON.stringify(pr.clear)}`, pr.toe < -0.3 && 'toes through the floor', (pr.rest[0] < -2 || pr.rest[1] > 1) && `belly off the ball ${pr.rest.map(r1)}`].filter(Boolean) });
  console.log('  ball probe', JSON.stringify({ clear: pr.clear, rest: pr.rest.map(r1), toe: r1(pr.toe), HB }));
  return { ex, P };
}
module.exports.proneBallRaise = proneBallRaise;
