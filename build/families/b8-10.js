// Batch 8 package b8-10 helpers (kettlebell presses, cleans, carries, squats, rows and curls).
// Standing kettlebell work is built on build/families/b4-power.js (body keys on planted / rolling feet, one right arm solved
// per key onto wrist / elbow targets, in-between keys, walking gait), as the kettlebell clean and push press. Adds:
//   - meta(spec): build/meta/<id>.json from a compact spec
//
//   - arm keys: hang, rack (bell on the back of the forearm), bottoms-up rack, press-to-side, overhead
//   - left-arm modes: relaxed, hand on the hip, out to the side, racked (mirrored right rack), hanging
//   - alternate(): append the mirrored half so an alternating loop works both arms (stance symmetric)
//   - run(spec): solve the chain, props, checks (build/families/b7-09.js check: floor, slides, joint limits, kettlebell
//     clearance from the floor and the body, two-hand grip width, channel jumps, peak measure in range) and write
// Shared helpers are imported, never edited.
const fs = require('fs');
const path = require('path');
const L = require('../lib');
const { V, Q, r1, clone } = L;
const P = require('./b4-power');
const H = require('./hips');
const D = require('./b7-09');
const T = require('./b7-10');
const G = require('./g3-meta');
const X = require('./b6-12');

const NOTE = 'Reference used only to identify the movement. This rig, model and animation are original.';
const STOP = 'Stop if sharp pain, numbness or giving-way occurs.';

// spec as g3-meta.build, with `url` instead of `ref` (product number from the URL; page not readable here)
function meta(spec) {
  const s = Object.assign({}, spec);
  const num = (s.url.match(/videos\/(\d+)-/) || [])[1];
  s.ref = [num, s.url, s.name, false];
  s.safety = Object.assign({}, s.safety || {});
  s.safety.cautions = [...(s.safety.cautions || []), STOP];
  const m = G.build(s);

  for (const k of m.exercise.kinematics) { const row = (spec.kin.find((r) => r[0] === k.measure) || []); k.setup = row[3] || ''; k.peak = row[4] || ''; }
  if (spec.cameraDefault) m.camera.default = spec.cameraDefault;
  fs.writeFileSync(path.join(__dirname, `../meta/${spec.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}

/* ---------------- standing family ---------------- */
const F = P.makeFamily({ toe: 8, half: 11 });
const flat = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const BD = P.cleanBodies(F);
const sp = (l5, t12, t6) => ({ l5, t12, t6 });
const bodies = Object.assign({}, BD, {
  tall: { feet: flat, knee: 4, pitch: 1, sc: { protract: 2, elevate: 4 } },
  dip: { feet: flat, knee: 28, pitch: 1, sc: { protract: 4, elevate: 6 } },
  p50: { feet: flat, knee: 6, pitch: 1, sc: { protract: 2, elevate: 10 } },
  top: { feet: flat, knee: 4, pitch: 1, sc: { protract: 0, elevate: 20 } },
  redip: { feet: flat, knee: 34, pitch: -2, sc: { protract: 0, elevate: 20 } },
  squat: { feet: flat, knee: 112, pitch: -26, spine: sp(-4, -3, 1), shX: 6, sc: { protract: 4, elevate: 6 } },
  sq50: { feet: flat, knee: 60, pitch: -12, spine: sp(-2, -1, 0.5), shX: 3, sc: { protract: 4, elevate: 6 } },
  swingBack: { feet: flat, knee: 26, pitch: -52, shX: 9, spine: sp(-2, 0, 2), sc: { protract: 6, elevate: -2 } },
  swingTop: { feet: flat, knee: 4, pitch: 2, sc: { protract: 6, elevate: 6 } },
});
// arm keys (right arm, offsets from the right shoulder: [forward, up, out])
const S = (o) => (W) => V.add(W.shoulder_r.p, o);
const ARM = {
  hang: P.hangKey(1, 8, 5), hang0: P.hangKey(0, 8, 5),
  rack: { w: S([15, -6, 0]), elbow: S([8, -26, 4]), thumb: [-1, 0, 0], elbowW: 1 },
  // bottoms-up: forearm vertical in front of the shoulder, hand in line with it (the handle-grip bell sits above the fist)
  bup: { w: S([20, -4, 7]), elbow: S([17, -27, 10]), thumb: [-1, 0, 0.15], elbowW: 1 },
  bupMid: { w: S([13, 24, 10]), elbow: S([12, 0, 15]), thumb: [-1, 0, 0.2], elbowW: 1 },
  bupTop: { w: S([3, 49, 2]), elbow: S([3, 24.5, 4]), thumb: [-1, 0, 0.1], elbowW: 1 },
  pressMid: { w: S([17, 21, 16.5]), elbow: S([17, -3, 22]), thumb: [-1, 0, 0], elbowW: 1 },
  down: { w: S([19, 9, 13]), elbow: S([14, -14, 17]), thumb: [-1, 0, 0], elbowW: 1 },
  overhead: { w: S([2, 48.6, 2]), elbow: S([2.5, 24.2, 4]), thumb: [-1, 0, 0], elbowW: 1 },
  // press to the side: elbow out in the frontal plane (upper arm about level, forearm vertical), then up
  sideLow: { w: S([2, 18, 24]), elbow: S([1, -3, 24]), thumb: [-1, 0, 0], elbowW: 1.5 },
  sideMid: { w: S([2, 38, 18]), elbow: S([1, 14, 22]), thumb: [-1, 0, 0], elbowW: 1.2 },
  // swing float: straight arm forward at chest height, thumb up
  float: { w: S([47, -8, 2]), elbow: S([24, -3, 2]), thumb: [0, 1, 0], elbowW: 0.8 },
  // hiked: wrist between the thighs, behind the knees line (arm hangs from the hinged trunk)
  hike: { w: S([-6, -46, -12]), elbow: S([-1, -24, -5]), thumb: [-1, 0, 0], elbowW: 0.8 },
};
const ARM_J = ['sc', 'shoulder', 'elbow', 'wrist'];
const copyLeftFromRight = (dst, src) => { for (const j of ARM_J) if (src.ch[`${j}_r`]) dst.ch[`${j}_l`] = clone(src.ch[`${j}_r`]); return dst; };

// left arm of every pose: 'relaxed' | 'hip' | 'rack' (mirror of `ref` pose's right arm) | 'out' | a function (pose) => pose
function leftArm(poses, mode, ref) {
  const names = Object.keys(poses);
  // fixed left arm (solved once on the first pose, channels and clavicle copied to every pose: rides with the trunk)
  let fixed = null;
  if (mode === 'relaxed' || mode === 'hip') {
    let p0 = clone(poses[names[0]]); p0.ch.sc_l = { protract: 2, elevate: 0 };
    if (mode === 'relaxed') p0 = P.leftRelaxed(p0, { out: 6, fwd: 2, elbow: 12 });
    else { const hh = H.handsOnHips(clone(p0)); for (const j of ARM_J) if (hh.ch[`${j}_l`]) p0.ch[`${j}_l`] = clone(hh.ch[`${j}_l`]); }
    fixed = p0;
  }
  for (const n of names) {
    let p = poses[n];
    if (fixed) for (const j of ARM_J) { if (fixed.ch[`${j}_l`]) p.ch[`${j}_l`] = clone(fixed.ch[`${j}_l`]); }
    else if (mode === 'mirrorRef') copyLeftFromRight(p, ref);
    else if (mode === 'out') { const W = L.fk(p), Sl = W.shoulder_l.p; p.ch.sc_l = { protract: 2, elevate: 4 }; p = X.leftTo(p, V.add(Sl, [4, 2, -L.reach(10) * 0.96]), [80, 90, 0], { wrist: { pron: 80, flex: 0, dev: 0 } }); }
    else if (mode && mode.solve) { // left arm solved as the right arm of the mirrored pose onto a right-arm key
      const m = X.mirror(p), st = { guess: mode.__g }; const q = P.handArm(m, mode.solve, st); mode.__g = st.guess;
      for (const j of ARM_J) if (q.ch[`${j}_r`]) p.ch[`${j}_l`] = clone(q.ch[`${j}_r`]);
    }
    else if (typeof mode === 'function') p = mode(p, n);
    poses[n] = p;
  }
}
// Append the mirrored half (time-shifted by T); the last key of the first half should be symmetric with the first
function alternate(poses, keyframes, T) {
  const out = keyframes.slice();
  for (const n of Object.keys(poses)) poses[`${n}_m`] = X.mirror(poses[n]);
  for (const k of keyframes) if (k.t > 0) out.push({ t: +(k.t + T).toFixed(3), pose: `${k.pose}_m` });
  return out;
}
// wrap a pose's arm angles near the previous one's (no 360 jumps across keys solved separately)
function unwrapAll(poses, keyframes) {
  let prev = null;
  for (const k of keyframes) {
    const p = poses[k.pose];
    if (prev) for (const s of ['r', 'l']) for (const [j, c] of [['shoulder', 'plane'], ['shoulder', 'axial'], ['wrist', 'pron']]) {
      const a = p.ch[`${j}_${s}`], b = prev.ch[`${j}_${s}`]; if (a && b && a[c] != null && b[c] != null) a[c] = r1(a[c] + 360 * Math.round((b[c] - a[c]) / 360));
    }
    prev = p;
  }
}

// Kettlebell props
const kbR = (grip = 'rack', side = 'r') => ({ id: `kb${side.toUpperCase()}`, kind: 'kettlebell', size: [T.KB.width, T.KB.bell, T.KB.bell], attach: { joint: `wrist_${side}`, grip } });
const kbTwo = () => T.kbTwo('kb');

// Build a standing chain module. spec.chain: { keys, both, left, leftRef, alternate, props, kbs, measure, pad, maxJump }
function standing(m, c) {
  const st = {};
  const { poses, keyframes, err } = P.chain(c.F || F, c.keys, { both: !!c.both, state: st });
  if (!c.both && c.left) leftArm(poses, c.left, c.leftRef ? poses[c.leftRef] : null);
  if (c.post) c.post(poses);
  let kf = keyframes;
  if (c.alternate) kf = alternate(poses, keyframes, keyframes[keyframes.length - 1].t);
  unwrapAll(poses, kf);
  const ex = T.finishRef(T.modOf(m, (c.F || F).contacts, poses, kf, c.props));
  ex.timeline = Object.assign({}, ex.timeline, { duration: kf[kf.length - 1].t });
  return { ex, err, poses };
}
// Flip kettlebell (src/gear/b8-10-kbflip.js): same placement on the rig
const EQ = require('./equip');
const smooth01 = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
function flipBellAt(W, s = 'r') {
  const flex = 180 - V.angle(V.sub(W[`shoulder_${s}`].p, W[`elbow_${s}`].p), V.sub(W[`wrist_${s}`].p, W[`elbow_${s}`].p));
  const w = Math.max(smooth01((flex - 50) / 40), smooth01((W[`wrist_${s}`].p[1] - W[`shoulder_${s}`].p[1] + 5) / 20));
  const q = W[`wrist_${s}`].q, gH = EQ.gripPoint(W, s, 'handle').p, gR = EQ.gripPoint(W, s, 'rack').p, p = V.lerp(gH, gR, w);
  const X = V.norm(Q.rot(q, [0, 0, 1])); let Y = V.lerp(Q.rot(q, [0, 1, 0]), Q.rot(q, [1, 0, 0]), w); Y = V.norm(V.sub(Y, V.scale(X, V.dot(Y, X))));
  const drop = 6 + EQ.KB.bell * 0.42, r = (EQ.KB.bell / 2) * 0.96;
  return { handle: p, c: V.sub(p, V.scale(Y, drop)), r, w };
}
const kbFlip = (side = 'r') => ({ id: `kb${side.toUpperCase()}`, kind: 'kettlebell', center: [0, 0, 0], size: [EQ.KB.width, EQ.KB.bell, EQ.KB.bell], params: { kbflip: true, side } });
function flipScan(ex, s = 'r', skip = new RegExp(`^(hand|thumb|forearm|upperarm|deltoid)_${s}$`)) {
  const tl = L.R.buildTimeline(ex), Dur = ex.timeline.duration, o = { floor: 1e9, body: { d: 1e9 } };
  for (let i = 0; i <= 600; i++) {
    const t = (i / 600) * Dur, W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts), b = flipBellAt(W, s);
    o.floor = Math.min(o.floor, b.c[1] - b.r);
    const c = T.sphereClear(W, b.c, b.r, skip); if (c.d < o.body.d) o.body = { d: c.d, id: c.id, t: +t.toFixed(2), w: +b.w.toFixed(2) };
  }
  o.floor = +o.floor.toFixed(2);
  return o;
}
function finish(ex, m, c, label, err) {
  if (Math.abs(ex.timeline.duration - m.timeline.duration) > 1e-6) { ex.timeline = clone(m.timeline); ex.timeline.duration = ex.keyframes[ex.keyframes.length - 1].t; }
  const lastPh = ex.timeline.phases[ex.timeline.phases.length - 1];
  if (Math.abs(lastPh.end - ex.timeline.duration) > 1e-6) throw new Error(`${ex.exercise.id}: phases end ${lastPh.end} but keys end ${ex.timeline.duration}`);
  if (c.measure) D.measureRange(ex, m, Object.assign({ name: c.measure }, c.range || {}));
  const rep = D.check(ex, { planted: c.planted ?? ['leg_r', 'leg_l'], kbs: c.kbs || [], maxJump: c.maxJump ?? 12, boxes: c.boxes || [], minBell: c.minBell ?? -0.5 });
  for (const fside of [].concat(c.flip || [])) { const fs_ = flipScan(ex, fside); rep[`flipBell_${fside}`] = fs_; if (fs_.floor < 0) rep.bad.push(`flip bell below the floor ${fs_.floor}`); if (fs_.body.d < (c.minBell ?? -0.5)) rep.bad.push(`flip bell into the body ${JSON.stringify(fs_.body)}`); }
  if (err) { const e = Object.values(err).map((x) => (x && x.wrist) || 0); rep.armErr = +Math.max(0, ...e).toFixed(2); if (rep.armErr > 3) rep.bad.push(`arm solve error ${rep.armErr} cm`); }
  return D.finish(ex, rep, label);
}
function run(m, c) {
  const { ex, err } = standing(m, c);
  return finish(ex, m, c, m.exercise.name, err);
}

/* ---------------- side bend (spine latFlex on top of the lunge-family body) ---------------- */
// cfg.spine.lat (deg, + bends the trunk toward the left side, away from a right-hand bell) split over l5 / t12 / t6.
// lerpCfg drops it, so use explicit keys (no in-betweens) where it changes.
const FL = Object.assign({}, F, {
  pose(spec) {
    const p = F.pose(spec), lat = (spec.spine && spec.spine.lat) || 0;
    if (lat) { const sgn = LAT_SIGN; p.ch.spine_l5.latFlex = r1(sgn * lat * 0.3); p.ch.spine_t12.latFlex = r1(sgn * lat * 0.35); p.ch.spine_t6.latFlex = r1(sgn * lat * 0.35); p.ch.neck_c7.latFlex = r1(-sgn * lat * 0.4); }
    return p;
  },
});
const FW = P.makeFamily({ toe: 12, half: 23 });
const LAT_SIGN = -1; // rig latFlex: negative bends the trunk toward the left (checked: neck moves to -Z)

/* ---------------- alternating loops from a captured bilateral module ---------------- */
// left arm held at `rest` (pose name) through the first half, then the mirrored half appended
function altCapture(ex, rest, { left = true } = {}) {
  const Dur = ex.keyframes[ex.keyframes.length - 1].t;
  if (left) for (const n of Object.keys(ex.poses)) copyArmSide(ex.poses[n], ex.poses[rest], 'l');
  ex.keyframes = alternate(ex.poses, ex.keyframes, Dur);
  unwrapAll(ex.poses, ex.keyframes);
  return Dur;
}
const copyArmSide = (dst, src, s) => { for (const j of ARM_J) if (src.ch[`${j}_${s}`]) dst.ch[`${j}_${s}`] = clone(src.ch[`${j}_${s}`]); return dst; };
// timeline phases doubled (cue ids reused), activation alternated (right then left; unsided curves repeated)
function altTimeline(tl, Dur, suffix = ['right', 'left']) {
  const ph = [];
  for (const [h, off] of [[0, 0], [1, Dur]]) for (const p of tl.phases) ph.push(Object.assign({}, p, { id: `${p.id}_${suffix[h][0]}`, label: `${p.label} (${suffix[h]})`, start: +(p.start + off).toFixed(3), end: +(p.end + off).toFixed(3) }));
  return Object.assign({}, tl, { duration: +(2 * Dur).toFixed(3), phases: ph });
}
function altActivation(act, Dur) {
  const out = {};
  const rest = (c) => Math.min(...c.map((x) => x[1]));
  for (const [k, c] of Object.entries(act)) {
    const sh = c.map(([t, v]) => [+(t + Dur).toFixed(3), v]), r = rest(c);
    if (/_r$/.test(k)) out[k] = [...c.slice(0, -1), [Dur, r], [+(2 * Dur).toFixed(3), r]];
    else if (/_l$/.test(k)) { const src = act[k.replace(/_l$/, '_r')] || c; out[k] = [[0, r], ...src.map(([t, v]) => [+(t + Dur).toFixed(3), v]).slice(1)]; out[k].splice(1, 0, [Dur, r]); }
    else out[k] = [...c.slice(0, -1), ...sh];
  }
  for (const k of Object.keys(out)) { const cl = []; for (const q of out[k]) { if (cl.length && q[0] <= cl[cl.length - 1][0]) cl[cl.length - 1] = q; else cl.push(q); } out[k] = cl; }
  return out;
}

/* ---------------- squat family wrapper ---------------- */
const SQ = require('./squat');
function squat(m, cfg, { props, kbs, pad = 6 }) {
  const { ex, report: r, contacts, poses } = SQ.author(cfg, m);
  ex.props = props; T.finishRef(ex);
  const Wt = L.fk(poses.stand, contacts), set = T.setKin(ex);
  const tryset = (a, b, v) => { try { set(a, b, v); } catch (e) { /* row absent */ } };
  tryset('Stance width', 'setup', `${2 * cfg.stance} cm between the ankles, toes out ${cfg.toe} degrees`); tryset('Stance width', 'peak', 'Unchanged');
  tryset('Knee flexion', 'setup', `About ${Math.round(SQ.kneeOf(Wt, 'r'))} degrees`); tryset('Knee flexion', 'peak', `About ${r.knee[1]} degrees`);
  tryset('Hip flexion', 'setup', `About ${Math.round(r.hipTop)} degrees`); tryset('Hip flexion', 'peak', `About ${Math.round(r.hipBottom)} degrees (joint channel)`);
  tryset('Trunk inclination', 'setup', `About ${Math.round(r.trunkTop)} degrees`); tryset('Trunk inclination', 'peak', `About ${Math.round(r.trunkBottom)} degrees forward`);
  ex.checks.measure = { name: 'kneeFlexion', min: 0, max: 999 };
  D.measureRange(ex, m, { pad });
  const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], kbs, maxJump: 12 });
  if (r.feet > 0.05) rep.bad.push('feet move');
  if (r.dorsi > 34) rep.bad.push(`ankle dorsiflexion ${r.dorsi}`);
  return D.finish(ex, rep, m.exercise.name);
}

const B3mirror = (p) => { for (const j of ARM_J) if (p.ch[`${j}_r`]) p.ch[`${j}_l`] = clone(p.ch[`${j}_r`]); return p; };
module.exports = { B3mirror, flipBellAt, kbFlip, flipScan, FW, FL, altCapture, copyArmSide, altTimeline, altActivation, squat, SQ, NOTE, meta, F, flat, bodies, sp, ARM, S, leftArm, alternate, unwrapAll, kbR, kbTwo, copyLeftFromRight, standing, finish, run, P, H, D, T, X, G, ARM_J };
