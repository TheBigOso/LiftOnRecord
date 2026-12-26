// Batch 8, package b8-43 (dumbbell shoulder / chest / arm work, dumbbell clean and jerk family, stability-ball work).
// Shared helpers for the package's authors:
//  - meta(spec): b7-13 meta generator.
//  - armSeq(base, list, guess): right-arm keys solved in order (one continuous branch), each from a wish
//    (W, Sh) -> { wrist, elbow?, hint?, palm?, thumb?, wPalm?, wElbow?, wristFlex? } in world cm.
//  - bi / alt / one: compose bilateral (mirrored), alternating (right key + left key) and one-arm (free left arm) poses.
//  - arc(a, b, f): spherical interpolation of directions; dirPt(Sh, dir, len).
//  - kf(list): keyframes from [[t, pose]] (strictly increasing times).
//  - finish(meta, base, poses, keyframes, opt): module, props, loop scan + gate, verify measure, write.
//  - ballSupine / ballSeat: bodies on a stability ball (upper back on the ball with the hips up; sitting on the ball).
const L = require('../lib');
const { R, V, Q, r1, clone } = L;
const H = require('./hips');
const F = require('./b3-shoulders');
const S = require('./b4-shoulders2');
const M = require('./b7-13');
const GA = require('./gear-attach');
const DB = require('./dumbbell');

const D2R = Math.PI / 180;
const ss = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
function arc(a, b, f) {
  a = V.norm(a); b = V.norm(b);
  const d = Math.max(-1, Math.min(1, V.dot(a, b))), th = Math.acos(d);
  if (th < 1e-4) return a;
  const s = Math.sin(th);
  return V.norm(V.add(V.scale(a, Math.sin((1 - f) * th) / s), V.scale(b, Math.sin(f * th) / s)));
}
const dirPt = (Sh, dir, len) => V.add(Sh, V.scale(V.norm(dir), len));
const sph = (elev, plane) => { const e = elev * D2R, p = plane * D2R; return [Math.sin(e) * Math.sin(p), -Math.cos(e), Math.sin(e) * Math.cos(p)]; };

// Right-arm keys in order. list: [[name, wish, sc?]]; returns { P: name -> pose (right arm set), err }
function armSeq(basePose, list, guess) {
  const P = {}, err = {};
  let g = guess || { plane: 30, elev: 20, axial: 0, flex: 10, pron: 90 };
  for (const [name, wish, sc] of list) {
    const p = clone(basePose);
    if (sc) p.ch.sc_r = clone(sc);
    const W = L.fk(p), Sh = W.shoulder_r.p, w = wish(W, Sh);
    let elbow = w.elbow;
    if (!elbow && w.hint) elbow = F.elbowFor(Sh, w.wrist, w.hint);
    const q = F.solveArm(p, { wrist: w.wrist, elbow, wElbow: w.wElbow ?? 1, palm: w.palm, thumb: w.thumb, wPalm: w.wPalm ?? 4, wThumb: w.wThumb ?? 3, wristFlex: w.wristFlex ?? 0, wristDev: w.wristDev ?? 0, guess: g });
    err[name] = q.__err; delete q.__err;
    g = F.armGuess(q); P[name] = q;
  }
  return { P, err, maxErr: Math.max(...Object.values(err).map((e) => e.wrist)) };
}
const ARMJ = ['shoulder', 'elbow', 'wrist', 'sc'];
const bi = (base, k) => S.combine(base, k, k);
const alt = (base, r, l) => S.combine(base, r, l);
// one-arm pose: right arm from k, left arm from `free` (a pose whose LEFT arm is used) or left hand on the hip
function one(base, k, free) {
  const p = S.combine(base, k, k);
  if (free) { for (const j of ARMJ) if (free.ch[`${j}_l`]) p.ch[`${j}_l`] = clone(free.ch[`${j}_l`]); return p; }
  return S.leftOnHip(p);
}
// left arm copied from a solved right-arm key (mirrored channels) onto a pose
function withLeft(p, k) { const q = clone(p); for (const j of ARMJ) if (k.ch[`${j}_r`]) q.ch[`${j}_l`] = clone(k.ch[`${j}_r`]); return q; }
const kf = (list) => list.map(([t, pose]) => ({ t: +(+t).toFixed(3), pose })).filter((k, i, a) => i === 0 || k.t > a[i - 1].t);
// eased in-between times for a run of n keys between t0 and t1 (excluding t0, including t1)
const run = (names, t0, t1) => { const ts = M.easeTimes(names.map((_, i) => (i + 1) / names.length), t0, t1); return names.map((n, i) => [ts[i], n]); };

// Unwrap the angle channels (shoulder plane / axial, wrist pron) of the poses in keyframe order, each to the value nearest
// the previous keyframe's pose (first pose into (-180, 180]); returns the largest remaining key-to-key change.
function unwrap(poses, keyframes) {
  const CH = [['shoulder_r', 'plane'], ['shoulder_r', 'axial'], ['wrist_r', 'pron'], ['shoulder_l', 'plane'], ['shoulder_l', 'axial'], ['wrist_l', 'pron']];
  const done = new Set(); let prev = null, worst = { d: 0 };
  for (const k of keyframes) {
    const p = poses[k.pose];
    if (!done.has(k.pose)) {
      for (const [j, c] of CH) { if (!p.ch[j] || p.ch[j][c] == null) continue; const ref = prev && prev.ch[j] ? prev.ch[j][c] : 0; p.ch[j][c] = r1(p.ch[j][c] + 360 * Math.round((ref - p.ch[j][c]) / 360)); }
      done.add(k.pose);
    }
    if (prev) for (const [j, c] of CH) { if (!p.ch[j] || !prev.ch[j]) continue; const d = Math.abs(p.ch[j][c] - prev.ch[j][c]); if (d > worst.d) worst = { d: r1(d), at: `${k.pose}.${j}.${c}`, t: k.t }; }
    prev = p;
  }
  return worst;
}
function finish(meta, base, poses, keyframes, opt = {}) {
  const id = meta.exercise.id;
  const uw = opt.noUnwrap ? null : unwrap(poses, keyframes);
  const ex = H.module_(meta, base.contacts, poses, keyframes);
  ex.props = opt.props || [];
  const rep = S.scan(ex, { planted: opt.planted ?? meta.checks.plantedContacts, sides: opt.sides || ['r', 'l'], pad: opt.pad || null, box: opt.box || null });
  if (opt.probe) opt.probe(ex, rep);
  if (opt.ball) { opt.ball.probe(ex); opt.fails = (opt.fails || []).concat(opt.ball.fails); opt.info = Object.assign({}, opt.info, opt.ball.info); }
  F.gate(id, rep, opt.gate || {});
  if (opt.fails) for (const [ok, msg] of opt.fails) if (!ok) { console.error(`FAIL ${id}: ${msg}`); process.exitCode = 1; }
  M.setMeasure(ex, opt.measure || 'rootTravel', opt.measurePad ?? 2);
  if (opt.kin) opt.kin(H.setKin(ex), ex);
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ slide: rep.slide, floor: rep.floor, clear: rep.clear, dbFloor: rep.dbFloor, jump: rep.jump, measure: ex.checks.measure, ...(opt.info || {}), unwrap: uw })}`);
  return { ex, rep };
}

const shapeOf = (id) => L.rig.shapes.find((x) => x.id === id);
// extreme point of a rig shape in direction n (world)
function extreme(W, id, n) {
  const g = R.shapeWorld(W, shapeOf(id)); n = V.norm(n);
  if (g.kind === 'capsule') { const pa = V.add(g.a, V.scale(n, g.r[0])), pb = V.add(g.b, V.scale(n, g.r[1])); return V.dot(pa, n) > V.dot(pb, n) ? pa : pb; }
  const k = Math.hypot(...g.axes.map((a) => V.dot(a, n)));
  return V.add(g.c, V.scale(g.axes.reduce((acc, a) => V.add(acc, V.scale(a, V.dot(a, n))), [0, 0, 0]), 1 / k));
}

/* ---------------- stability ball bodies ---------------- */
// Upper back on the ball, hips up level with the knees (table top), knees about 90, feet flat and hip width.
// Head toward -X. Returns { pose, contacts, ball }.
function ballSupine({ d = 55, footX = 46, stance = 16, toe = 6, hipY = null, pitch = 84 } = {}) {
  const contacts = S2legs(toe);
  const st = L.POSES.standing({ stance, toeOut: toe });
  const p = clone(st.pose);
  p.root.rot = { pitch };
  p.ch.spine_l5 = { rot: 0, flex: 0, latFlex: 0 }; p.ch.spine_t12 = { rot: 0, flex: 0, latFlex: 0 }; p.ch.spine_t6 = { rot: 0, flex: 2, latFlex: 0 };
  p.ch.sc_r = { protract: 4, elevate: 0 }; p.ch.sc_l = { protract: 4, elevate: 0 };
  p.ch.hip_r = { flex: 10, abd: 6, rot: -4 }; p.ch.hip_l = clone(p.ch.hip_r);
  p.ch.knee_r = { flex: 85 }; p.ch.knee_l = { flex: 85 };
  const knee = 40.6, shank = 42.9; // thigh / shank lengths (rig v2)
  p.root.pos = [0, hipY ?? r1(shank + L.ANKLE_H + 2), 0];
  // ball under the upper back: the ball's surface meets the back (traps / chest shapes) from below
  const W0 = L.fk(p);
  const back = V.lerp(W0.spine_t6.p, W0.neck_c7.p, 0.35);
  const ball0 = GA.stabilityBall({ x: 0, d });
  const lowBack = extreme(W0, 'chest', [0, -1, 0]);
  // ball centre straight below the upper back contact, top surface touching it
  const bx = r1(lowBack[0]);
  const ball = GA.stabilityBall({ x: bx, d });
  const gap = lowBack[1] - (ball.c[1] + ball.ry);
  p.root.pos[1] = r1(p.root.pos[1] - gap);
  // feet: ankles under / just in front of the knees
  const W = L.fk(p);
  const fx = r1(W.knee_r.p[0] + 4);
  p.ik = { leg_r: { target: [fx, L.ANKLE_H, stance], weight: 1 }, leg_l: { target: [fx, L.ANKLE_H, -stance], weight: 1 } };
  p.ch.neck_c7 = { rot: 0, flex: 14 }; p.ch.head_c1 = { rot: 0, flex: 10 };
  const q = F.plantLegs(p, contacts);
  void back; void ball0; void footX; void knee;
  return { pose: q, contacts, ball };
}
const S2legs = (toe) => F.legContacts(toe + 4, toe);

// Sitting tall on the ball: thighs about level, feet flat a little wider than the hips. Returns { pose, contacts, ball }.
function ballSeat({ d = 65, stance = 22, toe = 10, footAhead = 6 } = {}) {
  const contacts = S2legs(toe);
  const st = L.POSES.standing({ stance, toeOut: toe });
  const p = clone(st.pose);
  p.root.rot = { pitch: 0 };
  p.ch.spine_l5 = { rot: 0, flex: -2, latFlex: 0 }; p.ch.spine_t12 = { rot: 0, flex: 0, latFlex: 0 }; p.ch.spine_t6 = { rot: 0, flex: 2, latFlex: 0 };
  p.ch.sc_r = { protract: 2, elevate: 0 }; p.ch.sc_l = { protract: 2, elevate: 0 };
  p.ch.hip_r = { flex: 85, abd: 10, rot: -6 }; p.ch.hip_l = clone(p.ch.hip_r);
  p.ch.knee_r = { flex: 85 }; p.ch.knee_l = { flex: 85 };
  p.root.pos = [0, 70, 0];
  const W0 = L.fk(p);
  const seatPt = V.lerp(extreme(W0, 'buttock_r', [0, -1, 0]), extreme(W0, 'buttock_l', [0, -1, 0]), 0.5);
  const ball = GA.stabilityBall({ x: r1(seatPt[0] + 2), d, squash: 0.08 });
  // pelvis down onto the ball top (the ball gives a little: 1 cm)
  p.root.pos[1] = r1(p.root.pos[1] - (seatPt[1] - (ball.c[1] + ball.ry - 1)));
  const W = L.fk(p);
  const fx = r1(W.knee_r.p[0] + footAhead);
  p.ik = { leg_r: { target: [fx, L.ANKLE_H, stance], weight: 1 }, leg_l: { target: [fx, L.ANKLE_H, -stance], weight: 1 } };
  return { pose: F.plantLegs(p, contacts), contacts, ball };
}
// free left hand resting on the stomach (lying / ball supine) or on the thigh: wrist at a target, palm toward the body
function leftRest(p, target, palm, guess = { plane: 40, elev: 30, axial: 0, flex: 80, pron: 90 }) {
  const m = clone(p);
  // solve on the right with the target mirrored, then copy across (bodies are symmetric)
  const tR = [target[0], target[1], -target[2]], palmR = [palm[0], palm[1], -palm[2]];
  const q = F.solveArm(m, { wrist: tR, palm: palmR, wPalm: 3, guess });
  const out = clone(p); for (const j of ['shoulder', 'elbow', 'wrist']) out.ch[`${j}_l`] = clone(q.ch[`${j}_r`]);
  out.__err = q.__err; return out;
}

// Loop probe for a stability ball: body shapes (except those meant to rest on it) and the held dumbbells stay clear of it;
// the resting shapes stay within `rest` cm of its surface. Returns { probe, fails(), info() } for finish().
function ballProbe(ball, { restOn = /^(chest|traps_[rl])$/, skip = /^(buttock_[rl]|pelvis|thigh_[rl]|quad_[rl])$/, rest = 1.5, sides = ['r'] } = {}) {
  let body = { d: 1e9 }, db = { d: 1e9 }, restMin = 1e9;
  const probe = (ex) => {
    const tl = R.buildTimeline(ex);
    for (let i = 0; i <= 240; i++) {
      const t = (i / 240) * ex.timeline.duration, W = R.evalPose(L.rig, tl.pose(t), ex.contacts);
      for (const sh of L.rig.shapes) {
        const g = GA.shapeBallGap(W, ball, sh.id);
        if (restOn.test(sh.id)) restMin = Math.min(restMin, Math.abs(g) < 50 ? g : 1e9);
        else if (!skip.test(sh.id) && g < body.d) body = { d: +g.toFixed(2), id: sh.id, t: +t.toFixed(2) };
      }
      for (const sd of sides) for (const p of F.dbPoints(W, sd)) { const g = GA.ballDist(ball, p); if (g < db.d) db = { d: +g.toFixed(2), t: +t.toFixed(2) }; }
    }
  };
  return { probe, get fails() { return [[body.d > -0.5, `body into the ball ${JSON.stringify(body)}`], [db.d > -0.3, `dumbbell into the ball ${JSON.stringify(db)}`]]; }, get info() { return { ballBody: body, ballDb: db, rest: +restMin.toFixed(2) }; } };
}
module.exports = { ballProbe, unwrap, D2R, ss, arc, dirPt, sph, armSeq, bi, alt, one, withLeft, kf, run, finish, extreme, ballSupine, ballSeat, leftRest, meta: M.meta, phaseT: M.phaseT, easeTimes: M.easeTimes, F, S, H, M, GA, DB };
