// Machine Pendulum Squat (plate loaded): deep squat in a
// plate-loaded pendulum squat (prop kind 'lever_machine', calf_raise preset re-fitted). GYM-242 rebuild:
//  - the athlete stands on a fixed footplate (PH cm high, flat: a toes-up plate would push the ankles past the rig's 35
//    degree dorsiflexion limit, which the deep squat already nearly reaches);
//  - one swing arm on the midline behind the athlete carries a back pad against the upper back, a shoulder pad on top of
//    each shoulder and a handle beside each pad (pointing forward, neutral grip); its pivot sits behind and below the
//    pads, chosen so the pads travel down and a little forward on an arc and the arm turns about as much as the trunk
//    leans; the plate horn is on the arm. No crossbar.
// The body motion is the authored barbell full squat (feet planted, deep knee bend), resampled densely and lifted onto
// the footplate; each key's root is shifted fore-aft over the planted feet so the back pad stays exactly on the arc, and
// both hands are solved onto the handles (fists closed, 'handle' grip point) at every key. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const G = require('./families/gear-g3lower');
const GL = require('./families/gear-lever');
const LV = require('../src/gear/lever.js');
const EQ = require('./families/equip');
const meta = require('./meta/lever-pendulum-squat-plate-loaded.json');

const ID = meta.exercise.id, PH = 6;
const PAD = [8, 34, 34];          // back pad: thickness, height, width (cm)
const HF = 26, HD = -8, HZ = 8;  // handle centre from the shoulder joint in the trunk frame: forward, up, out
const SP = { w: 10, t: 6, front: 14 }; // shoulder pads: width, thickness, front end ahead of the shoulder joint
const BRK = 14;                   // handle bracket: forward of the shoulder joint
const NOT_ARM = /^(hand|thumb|forearm|upperarm|biceps|triceps|elbow)/;
const SHAPES = L.rig.shapes.flatMap((s) => (s.bilateral ? [`${s.id}_r`, `${s.id}_l`] : [s.id]));
const BODY = SHAPES.filter((id) => !NOT_ARM.test(id));
const clearAt = (W, p, ids = BODY) => Math.min(...ids.map((id) => EQ.pointShape(W, p, id)));

const base = G.fromBase('barbell-full-squat'), contacts = base.contacts;
const { poses, keyframes } = G.resample(base, 0.1);
const names = keyframes.map((k) => k.pose);
for (const nm of names) { const p = poses[nm]; p.root.pos[1] = +(p.root.pos[1] + PH).toFixed(2); for (const k in p.ik || {}) p.ik[k].target[1] = +(p.ik[k].target[1] + PH).toFixed(2); }

// trunk frame (upper back): up = T6 -> C7, forward = up turned 90 degrees clockwise in the sagittal plane
const frame = (W) => { const u = V.norm([W.neck_c7.p[0] - W.spine_t6.p[0], W.neck_c7.p[1] - W.spine_t6.p[1], 0]); return { u, f: [u[1], -u[0], 0], lean: (Math.atan2(u[0], u[1]) * 180) / Math.PI }; };
const W0a = L.fk(poses[names[0]], contacts), F0a = frame(W0a);
// back pad: centre on the T6 -> C7 line (t = BT), moved back until its front face rests on the upper back
const BT = 0.25, mid = V.add(W0a.spine_t6.p, V.scale(V.sub(W0a.neck_c7.p, W0a.spine_t6.p), BT));
let back = 0; while (clearAt(W0a, V.sub(mid, V.scale(F0a.f, back))) < 0 && back < 30) back += 0.1;
const follow = { joints: ['spine_t6', 'neck_c7'], t: BT, off: r1(back + PAD[0] / 2 + 0.8) };
// a floor rail joins the swing arm's frame to the footplate
const floorRail = (pv) => ({ c: [r1((pv[0] - 29) / 2), 1.5, 0], size: [r1(-29 - pv[0]), 3, 12], kind: 'box' });
const mk = (extra) => GL.machine('calf_raise', Object.assign({ follow, armZ: 0, endKind: 'pad', endSize: PAD, endRot: [0, 0, r1(-F0a.lean)], load: 'plates', plateAt: 0.45,
  pads: [{ c: [-6, PH / 2, 0], size: [46, PH, 76], kind: 'box' }, ...(extra.pivot ? [floorRail(extra.pivot)] : [])], range: [-60, 60] }, extra));
const M0 = mk({ pivot: [-120, 60, 0], end: [0, 150, 0] });

// pivot: the arc through the first followed point that best fits the path and turns the arm about as much as the trunk
const Wk = names.map((nm) => L.fk(poses[nm], contacts)), Tk = Wk.map((W) => GL.targetOf(M0, W, 'arm')), lk = Wk.map((W) => frame(W).lean);
const T0 = Tk[0], angOf = (q, p) => (Math.atan2(p[1] - q[1], p[0] - q[0]) * 180) / Math.PI;
let best = null;
for (let x = -170; x <= -60; x += 2.5) for (let y = -110; y <= -10; y += 2.5) {
  const q = [T0[0] + x, T0[1] + y], R0 = Math.hypot(T0[0] - q[0], T0[1] - q[1]), a0 = angOf(q, T0);
  let fit = 0, turn = 0; Tk.forEach((p, i) => { fit = Math.max(fit, Math.abs(Math.hypot(p[0] - q[0], p[1] - q[1]) - R0)); turn = Math.max(turn, Math.abs(angOf(q, p) - a0 + (lk[i] - lk[0]))); });
  const cost = fit + 0.12 * turn; if (!best || cost < best.cost) best = { cost, fit, turn, q };
}
const piv = [r1(best.q[0]), r1(best.q[1]), 0], end = T0.map(r1);
let M = mk({ pivot: piv, end });
const Rr = Math.hypot(end[0] - piv[0], end[1] - piv[1]);

// root correction: |target - pivot| = R (bisection on the root x shift; the feet stay on their IK targets)
const radial = (p) => { const T = GL.targetOf(M, L.fk(p, contacts), 'arm'); return Math.hypot(T[0] - piv[0], T[1] - piv[1]) - Rr; };
let rootWorst = 0;
for (const nm of names) {
  const p = poses[nm], f0 = radial(p);
  const sgn = Math.sign(radial(Object.assign(clone(p), { root: Object.assign({}, p.root, { pos: [p.root.pos[0] + 1, p.root.pos[1], p.root.pos[2]] }) })) - f0) || 1;
  let a = -25, b = 25; for (let i = 0; i < 40; i++) { const m = (a + b) / 2, q = clone(p); q.root.pos[0] = p.root.pos[0] + m; if (radial(q) * sgn < 0) a = m; else b = m; }
  const dx = (a + b) / 2; p.root.pos[0] = +(p.root.pos[0] + dx).toFixed(2); rootWorst = Math.max(rootWorst, Math.abs(dx));
}

// pads and handles carried by the arm (machine-local = world at lever angle 0, the first key)
const W0 = L.fk(poses[names[0]], contacts), F0 = frame(W0), S = W0.shoulder_r.p, rotZ = r1(-F0.lean);
const tf = (s, u, z) => [r1(S[0] + F0.f[0] * s + F0.u[0] * u), r1(S[1] + F0.f[1] * s + F0.u[1] * u), r1(z)]; // trunk frame from the shoulder joint
const spZ = r1(S[2] * 0.72);
const sBack = V.dot(V.sub(end, S), F0.f), hzAbs = r1(S[2] + HZ);
// shoulder pads: lowered onto the shoulders until any point of their underside touches (traps, deltoids, neck)
const under = []; for (let i = 0; i <= 8; i++) for (const dz of [-SP.w / 2, 0, SP.w / 2]) under.push([sBack + ((SP.front - sBack) * i) / 8, spZ + dz]);
let top = 0; while (top < 25 && under.some(([sf, z]) => clearAt(W0, [...tf(sf, top, z).slice(0, 2), z], SHAPES) < 0)) top += 0.1;
const upPad = top + SP.t / 2 + 0.2;
const armPads = [];
for (const s of [1, -1]) {
  armPads.push({ c: tf((sBack + SP.front) / 2, upPad, s * spZ), size: [r1(SP.front - sBack), SP.t, SP.w], rot: [0, 0, rotZ] });                       // shoulder pad
  armPads.push({ c: tf(BRK, upPad, s * (spZ + hzAbs) / 2), size: [3, 3, r1(hzAbs - spZ + 1.5)], rot: [0, 0, rotZ] });                                 // cross piece out to the bracket
  armPads.push({ c: tf(BRK, (upPad + HD) / 2, s * hzAbs), size: [3, r1(upPad - HD + 1.5), 3], rot: [0, 0, rotZ] });                                   // bracket down to the handle
  armPads.push({ c: tf((BRK + HF + 6) / 2, HD, s * hzAbs), size: [r1(HF + 6 - BRK), 3.4, 3.4], rot: [0, 0, rotZ] });                                // handle (forward from the bracket)
}
M = mk({ pivot: piv, end, armPads });
const arm = M.arms[0], hc = tf(HF, HD, hzAbs);

// hands onto the handles at every key (neutral grip, fists closed on the 'handle' grip point)
const GUESS = [[20, 40, 40, 120, 90], [0, 30, 0, 110, 90], [40, 60, 60, 120, 90], [10, 50, 20, 130, 60]];
let prev = null, handErr = 0;
const angs = [];
for (const nm of names) {
  let q = poses[nm]; const W = L.fk(q, contacts), a = GL.angleOf(M, W, 'arm'); angs.push(a);
  const g = M.toWorld(LV.leverRotate(M.P, arm, hc, a)), ax = M.toWorld(LV.leverRotate(M.P, arm, V.add(hc, F0.f), a)).map((v, i) => v - g[i]);
  for (const sd of ['r', 'l']) {
    const m = sd === 'r' ? 1 : -1, gs = [g[0], g[1], g[2] * m], Ws = W[`shoulder_${sd}`].p;
    const elbow = V.add(Ws, V.scale(V.norm([0.15, -1, 0.25 * m]), L.UA));
    const start = clone(q); if (prev) for (const j of [`shoulder_${sd}`, `elbow_${sd}`, `wrist_${sd}`]) start.ch[j] = clone(prev.ch[j]);
    q = G.armTo(start, sd, gs, { axis: ax, palm: [0, 0, -m], elbow, elbowW: 0.3, contacts, iters: 300, grip: 'handle', guesses: GUESS });
    handErr = Math.max(handErr, q.__err); delete q.__err;
  }
  poses[nm] = G.round(q); prev = poses[nm];
}
const lo = Math.min(...angs), hi = Math.max(...angs);
M = mk({ pivot: piv, end, armPads, range: [r1(lo - 4), r1(hi + 4)] });

const ex = G.attachMeta(clone(base), meta); ex.poses = poses; ex.keyframes = keyframes; ex.contacts = contacts;
ex.props = [M.prop, ...GL.handProps()];
const rep = GL.track(ex, M, { planted: ex.checks.plantedContacts || [], skip: /^(hand|thumb|forearm)_/, n: 800 });
G.kinFromBase(ex, base);
const k = ex.exercise.kinematics.find((x) => x.measure === 'Bar position');
k.measure = 'Pads and swing arm';
k.setup = `Back pad on the upper back, shoulder pads on top of the shoulders; swing-arm pivot ${r1(end[0] - piv[0])} cm behind and ${r1(end[1] - piv[1])} cm below the back pad`;
k.peak = `Arm swings ${r1(hi - lo)}°: the pads travel down and a little forward on the arc (pad within ${rep.arms.arm.offArc} cm of it)`;
const fp = ex.exercise.kinematics.find((x) => /Stance/.test(x.measure)); if (fp && fp.setup && !/footplate/.test(fp.setup)) fp.setup += `, on a ${PH} cm footplate`;
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  pivot ${piv} R ${r1(Rr)} (fit ${best.fit.toFixed(2)} cm, turn mismatch ${best.turn.toFixed(1)}°) root shift <= ${r1(rootWorst)} cm, hand err ${handErr.toFixed(2)}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, arms: rep.arms, clear: rep.clear })}`);
GL.gate(ID, rep, { maxOffArc: 0.8 });
if (handErr > 0.6) { console.error('FAIL: hands off the handles'); process.exitCode = 1; }
