// Batch 7 package b7-25 helpers: standing bodyweight chest drills (palm squeezes, elbow claps, flies) solved as FK arms
// on a planted standing body, plus a compact meta builder on top of g3-meta.js and push-up hand-lift helpers.
//  - armR(p, spec): right arm (shoulder, elbow, wrist channels) so the wrist (or a custom point) reaches spec.at, the
//    fingers point along spec.fing and the palm faces spec.palm; spec.elbow pulls the elbow to a point; spec.touch keeps the
//    medial surface of the hand on the plane z = touch (palms pressed together at the midline: touch 0).
//  - armsPose(base, r, l, contacts): both arms; the left arm is the right-arm solution of the z-mirrored left spec
//    (l = 'mirror' copies the right arm), so one solver serves both sides.
//  - standingModule(meta, keys, frames): a standing drill from named arm keys and [t, key] frames, with the loop checks.
//  - spec(o): meta for a bodyweight drill (g3-meta build), written to build/meta/<id>.json.
const L = require('../lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./hips');
const X = require('./b6-14');
const GM = require('./g3-meta');

const cj = (q) => [-q[0], -q[1], -q[2], q[3]];
const F_LOC = Q.rot(cj(L.handRotR), [1, 0, 0]), N_LOC = Q.rot(cj(L.handRotR), [0, -1, 0]);   // right hand-local finger axis, palm normal
const handShape = rig.shapes.find((s) => s.id === 'hand_r');
const handMinZ = (W) => { const g = R.shapeWorld(W, handShape); return g.c[2] - Math.hypot(g.axes[0][2], g.axes[1][2], g.axes[2][2]); };
const PATHS = ['ch.shoulder_r.plane', 'ch.shoulder_r.elev', 'ch.shoulder_r.axial', 'ch.elbow_r.flex', 'ch.wrist_r.pron', 'ch.wrist_r.flex', 'ch.wrist_r.dev'];
const lim = (q) => PATHS.map((p) => { const [, j, c] = p.split('.'), l = rig.byId[j].limits && rig.byId[j].limits[c], v = L.getPath(q, p) ?? 0; return l ? (Math.max(0, l[0] + 2 - v) + Math.max(0, v - l[1] + 2)) * 20 : 0; });
const GUESS = [
  { shoulder_r: { plane: 70, elev: 60, axial: 40 }, elbow_r: { flex: 90 }, wrist_r: { pron: 0, flex: -30, dev: 0 } },
  { shoulder_r: { plane: 90, elev: 80, axial: 0 }, elbow_r: { flex: 20 }, wrist_r: { pron: 60, flex: 0, dev: 0 } },
  { shoulder_r: { plane: 20, elev: 80, axial: 60 }, elbow_r: { flex: 90 }, wrist_r: { pron: 0, flex: 0, dev: 0 } },
  { shoulder_r: { plane: 60, elev: 140, axial: 0 }, elbow_r: { flex: 30 }, wrist_r: { pron: 0, flex: 0, dev: 0 } },
];
const pickArm = (p) => ({ shoulder_r: clone(p.ch.shoulder_r), elbow_r: clone(p.ch.elbow_r), wrist_r: clone(p.ch.wrist_r) });
// spec: { at, pt(W) (point to place, default the wrist), fing, palm, elbow, touch, wAt, wF, wN, wE, axial, sc, prev, extra(W,q) }
function armR(p0, s, contacts) {
  const pt = s.pt || ((W) => W.wrist_r.p);
  const objs = [(W) => V.sub(pt(W), s.at).map((v) => v * (s.wAt ?? 2.5))];
  if (s.fing) objs.push((W) => V.sub(Q.rot(W.wrist_r.q, F_LOC), V.norm(s.fing)).map((v) => v * (s.wF ?? 3)));
  if (s.palm) objs.push((W) => V.sub(Q.rot(W.wrist_r.q, N_LOC), V.norm(s.palm)).map((v) => v * (s.wN ?? 3)));
  if (s.elbow) objs.push((W) => V.sub(W.elbow_r.p, s.elbow).map((v) => v * (s.wE ?? 0.8)));
  if (s.touch != null) objs.push((W) => [(handMinZ(W) - s.touch) * 3]);
  objs.push((W, q) => [(q.ch.shoulder_r.axial - (s.axial ?? q.ch.shoulder_r.axial)) * 0.01, q.ch.wrist_r.dev * 0.02, q.ch.wrist_r.flex * 0.01, Math.max(0, q.ch.shoulder_r.elev - (s.maxElev ?? 176)) * 20, ...lim(q)]);
  if (s.axialKeep && s.prev) objs.push((W, q) => [(q.ch.shoulder_r.axial - s.prev.shoulder_r.axial) * s.axialKeep, (q.ch.wrist_r.pron - s.prev.wrist_r.pron) * s.axialKeep]);
  if (s.extra) objs.push(s.extra);
  let best = null;
  const gs = s.seedOnly && s.prev ? [s.prev] : (s.prev ? [s.prev] : []).concat(s.guesses || [], GUESS);
  for (const g of gs) {
    const q0 = clone(p0); Object.assign(q0.ch, clone(g));
    if (s.sc) q0.ch.sc_r = clone(s.sc);
    const r = L.solvePose(q0, PATHS, objs, { iters: s.iters ?? 400, contacts });
    if (!best || r.cost < best.cost) best = r;
    if (best.cost < 1e-3 && s.prev) break;
  }
  if (best.cost > (s.gridAbove ?? 0.5) && !s.noGrid) {   // poor fit: scan a coarse grid of seeds
    for (const plane of [0, 50, 100, 135]) for (const elev of [30, 80, 130]) for (const axial of [-60, 0, 60]) for (const flex of [20, 80, 130]) {
      const q0 = clone(p0); Object.assign(q0.ch, { shoulder_r: { plane, elev, axial }, elbow_r: { flex }, wrist_r: clone(s.prev ? s.prev.wrist_r : { pron: 0, flex: 0, dev: 0 }) });
      if (s.sc) q0.ch.sc_r = clone(s.sc);
      const r = L.solvePose(q0, PATHS, objs, { iters: 150, contacts });
      if (r.cost < best.cost) best = r;
    }
    const q0 = best.pose; best = L.solvePose(q0, PATHS, objs, { iters: 600, contacts });
  }
  const W = L.fk(best.pose, contacts);
  best.pose.__err = +V.len(V.sub(pt(W), s.at)).toFixed(2);
  return best.pose;
}
const mz = (v) => (v ? [v[0], v[1], -v[2]] : v);
const mirrorSpec = (s) => Object.assign({}, s, { at: mz(s.at), fing: mz(s.fing), palm: mz(s.palm), elbow: mz(s.elbow), touch: s.touch != null ? -s.touch : null, prev: s.prevL || null });
// both arms; l: spec (left side, world coordinates) or 'mirror'
function armsPose(base, r, l, contacts) {
  const pr = armR(base, r, contacts);
  const out = clone(pr), err = { r: pr.__err };
  if (l === 'mirror') {
    for (const j of ['shoulder', 'elbow', 'wrist']) out.ch[`${j}_l`] = clone(pr.ch[`${j}_r`]);
    out.ch.sc_l = clone(pr.ch.sc_r || { protract: 0, elevate: 0 });
  } else {
    const pl = armR(base, mirrorSpec(l), contacts);
    for (const j of ['shoulder', 'elbow', 'wrist']) out.ch[`${j}_l`] = clone(pl.ch[`${j}_r`]);
    out.ch.sc_l = clone(l.sc || pl.ch.sc_r || { protract: 0, elevate: 0 });
    err.l = pl.__err; out.__prevL = pickArm(pl);
  }
  delete out.__err; out.__e = err; out.__prevR = pickArm(pr);
  return out;
}
// standing base (feet planted, legs IK) with an optional chest / scapula setting
function standBase({ stance, toeOut } = {}) {
  const S = L.POSES.standing({ stance, toeOut });
  return { base: clone(S.pose), contacts: S.contacts };
}
// keys: { name: { r: spec, l: spec | 'mirror' } } solved in order (each key may name `from` for its solver seed)
function solveKeys(base, keys, contacts) {
  const poses = {}, errs = {};
  let prevR = null, prevL = null;
  for (const [name, k] of Object.entries(keys)) {
    const b = clone(base); if (k.sc) { b.ch.sc_r = clone(k.sc); b.ch.sc_l = clone(k.scL || k.sc); }
    if (k.spine) Object.assign(b.ch, clone(k.spine));
    const r = Object.assign({ prev: k.r.prev || prevR, sc: k.sc }, k.r), l = k.l === 'mirror' ? 'mirror' : Object.assign({ prevL: prevL, sc: k.scL || k.sc }, k.l);
    const p = armsPose(b, r, l, contacts);
    errs[name] = p.__e; prevR = p.__prevR; prevL = p.__prevL || prevR;
    delete p.__e; delete p.__prevR; delete p.__prevL;
    if (k.scL) p.ch.sc_l = clone(k.scL);
    poses[name] = p;
  }
  return { poses, errs };
}
const kf = (frames) => frames.map(([t, pose]) => ({ t: +t.toFixed(3), pose }));
// unwrap shoulder plane / axial between consecutive keys so interpolation takes the short way
function unwrap(poses, order) {
  let prev = null;
  for (const n of order) {
    const p = poses[n];
    if (prev) for (const s of ['r', 'l']) for (const c of ['plane', 'axial']) { const a = p.ch[`shoulder_${s}`]; a[c] = r1(a[c] + 360 * Math.round((prev.ch[`shoulder_${s}`][c] - a[c]) / 360)); }
    prev = p;
  }
}
// Hand-to-hand and hand-to-body probe: minimum gap between the hands' medial surfaces (for palms-together drills)
function handGap(W) {
  const gr = R.shapeWorld(W, handShape), gl = R.shapeWorld(W, rig.shapes.find((s) => s.id === 'hand_l'));
  const zr = gr.c[2] - Math.hypot(gr.axes[0][2], gr.axes[1][2], gr.axes[2][2]), zl = gl.c[2] + Math.hypot(gl.axes[0][2], gl.axes[1][2], gl.axes[2][2]);
  return zr - zl;
}
// arm shapes clearance from the trunk / head (rig shapes; negative = overlap)
const B6_20 = require('./b6-20');
const ARMS = { r: ['forearm_r', 'hand_r', 'upperarm_r'], l: ['forearm_l', 'hand_l', 'upperarm_l'] };
const TRUNK = ['head', 'jaw', 'chest', 'ribcage', 'pecs_r', 'pecs_l', 'neck', 'abdomen', 'pelvis'].filter((id) => rig.shapes.some((s) => s.id === id));
function armClear(W, sides = ['r', 'l'], parts) {
  let d = 1e9;
  for (const s of sides) { const a = (parts || ARMS[s].filter((x) => !/upperarm/.test(x))).map((x) => x.replace(/_[rl]$/, `_${s}`)).filter((id) => rig.shapes.some((q) => q.id === id)); d = Math.min(d, B6_20.shapeGap(W, a, TRUNK).d); }
  return d;
}
// Build, check and write a standing drill. opt: { planted, measurePad, probe(W, pz, t, out), still }
function standingModule(meta, contacts, poses, keyframes, opt = {}) {
  X.wrapPoses(poses);
  const ex = H.module_(meta, contacts, poses, keyframes);
  ex.props = clone(opt.props || meta.props || []);
  let clr = { d: 1e9 };
  const sw = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz, t, out) => {
    if (opt.clear !== false) { const c = armClear(W, opt.sides); if (c < clr.d) clr = { d: +c.toFixed(2), t: +t.toFixed(2) }; }
    if (opt.probe) opt.probe(W, pz, t, out);
  } });
  const pk = X.fitMeasure(ex, opt.measure || 'trunkFlexion', opt.measurePad ?? 3);
  return { ex, sw, clr, pk };
}
function finish(ex, id, sw, clr, extra = '') {
  console.log(`${ex.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(sw)} armClear ${JSON.stringify(clr)} ${extra}`);
  X.finishChecks(ex, id, sw);
  if (clr && clr.d < -1.5) { console.error(`FAIL ${id}: arm passes into the body ${JSON.stringify(clr)}`); process.exitCode = 1; }
}

/* ---------------- meta ---------------- */
// Fills the common parts of a bodyweight drill spec, then builds and writes the meta with g3-meta.js.
function spec(o) {
  const url = o.url, num = (url.match(/videos\/(\d+)-/) || [])[1];
  const s = Object.assign({
    ref: [num, url, o.name, false], bodyPart: 'Chest', equipment: ['Body weight'], difficulty: 'Beginner', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
    camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: [], measure: 'trunkFlexion', sources: [],
  }, o);
  if (!s.safety) s.safety = {};
  s.safety = Object.assign({ cautions: ['Stop if sharp pain, numbness or tingling occurs.'], modify: [], regressions: [], progressions: [] }, s.safety);
  const m = GM.build(s);

  if (o.props) m.props = o.props;
  require('fs').writeFileSync(require('path').join(__dirname, '../meta', `${s.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}

/* ---------------- push-up hand lift ---------------- */
// From a planted push-up pose (both palms planted), shift the body `shift` cm toward the left hand, refit the planted
// limbs (matchLeg / matchArm), then free the right arm (contact weight 0) and move its wrist to `target` (FK).
const B4 = require('./b4-floorpush');
function liftRight(F, pose, { shift = 2, roll = -1, drop = 0, target, wrist, guess, axial, extra, elbow }) {
  let p = clone(pose);
  p.root.pos[2] = r1(p.root.pos[2] - shift); p.root.pos[1] = +(p.root.pos[1] - drop).toFixed(2);
  p.root.rot = Object.assign({}, p.root.rot, { roll: r1((p.root.rot.roll || 0) + roll) });
  for (const sd of ['r', 'l']) { p = B4.matchLeg(p, sd, F.contacts); p = B4.matchArm(p, sd, F.contacts); }
  if (target) {
    const a0 = p.ch.shoulder_r;
    p = L.armToTarget(p, target(L.fk(p, F.contacts)), { wrist, axial: axial ?? a0.axial, axialW: 0.01, guess: guess || [a0.plane, a0.elev, a0.axial], extra: elbow ? (W) => V.sub(W.elbow_r.p, elbow(W)).map((v) => v * 0.5).concat(extra ? extra(W) : []) : extra });
    p.ik.arm_r = Object.assign({}, p.ik.arm_r, { weight: 0 });
  }
  return p;
}
// mirror a pose (core-b mirror) and restore the planted targets from the reference pose (free arm keeps weight 0)
const CB = require('./core-b');
function mirrorLift(F, pose, ref) {
  const q = CB.mirror(pose);
  q.ik = clone(ref.ik);
  q.ik.arm_l.weight = 0; q.ik.arm_r.weight = 1;
  let p = q;
  for (const sd of ['r']) p = B4.matchArm(p, sd, F.contacts);
  for (const sd of ['r', 'l']) p = B4.matchLeg(p, sd, F.contacts);
  return p;
}

module.exports = { armR, armsPose, standBase, solveKeys, kf, unwrap, handGap, handMinZ, armClear, standingModule, finish, spec, liftRight, mirrorLift, F_LOC, N_LOC, mz };

// Prayer position keys on a standing base: u 0 = palms together at the chest, 1 = arms almost straight at chest height.
// opt: { dy: height offset (cm), fingUp: finger tilt at u = 1 (deg from vertical), elbow: 18 (elbow flex at u = 1) }
function prayerKeys(base, contacts, { dy = 0, fingTilt = 70, elbow = 18, touch = 0.7 } = {}) {
  const W0 = L.fk(base, contacts), Sh = W0.shoulder_r.p, Y = r1((Sh[1] + W0.neck_c7.p[1]) / 2 - 8 + dy);
  const X0 = r1(Sh[0] + 22), X1 = r1(Sh[0] + Math.sqrt(L.reach(elbow) ** 2 - (Y - Sh[1]) ** 2 - (Sh[2] - 3) ** 2));
  const key = (u, o = {}) => ({ sc: { protract: r1(2 + 8 * u), elevate: 0 }, r: Object.assign({ at: [X0 + (X1 - X0) * u, Y, 3], wAt: 2, fing: [Math.sin((u * fingTilt * Math.PI) / 180), Math.cos((u * fingTilt * Math.PI) / 180), 0], palm: [0, 0, -1], touch, axial: 30 }, o), l: 'mirror' });
  return { key, X0, X1, Y, Sh };
}
module.exports.prayerKeys = prayerKeys;

// Push-up / knee push-up hand lift (right hand), from a planted top pose: shift (body moves onto the left hand, both
// planted), rel (right arm fitted FK to the same look, contact weight 0), lift (wrist up off the floor), act (wrist to the
// target given by spec(W) on the lifted pose). Left versions are exact mirrors (planted targets are symmetric).
function pushLift(F, top, { shift = 2, roll = -1.5, drop = 0.6, up = 12, act }) {
  const cR = F.contacts.find((c) => c.id === 'arm_r');
  const sh = liftRight(F, top, { shift, roll, drop });
  const rel = B4.armFK(sh, 'r', cR, V.add(sh.ik.arm_r.target, [0, 0.4, 0])); rel.ik.arm_r = Object.assign({}, rel.ik.arm_r, { weight: 0 });
  const prevOf = (p) => ({ shoulder_r: clone(p.ch.shoulder_r), elbow_r: clone(p.ch.elbow_r), wrist_r: clone(p.ch.wrist_r) });
  const T = rel.ik.arm_r.target;
  const lift = armR(rel, { at: [T[0] - 3, T[1] + up, T[2] - 2], palm: [0, -1, 0], fing: [1, 0, -0.15], wF: 1.5, wN: 2, prev: prevOf(rel), seedOnly: true, axialKeep: 0.01, iters: 600, noGrid: true }, F.contacts);
  const sp = act(L.fk(lift, F.contacts), lift);
  let actP;
  if (sp.att) {   // lib armToTarget (shoulder solve, elbow flex from the distance) as the kneeling shoulder tap uses
    const a0 = top.ch.shoulder_r;
    actP = L.armToTarget(lift, sp.at, { wrist: sp.wrist, axial: a0.axial, axialW: 0.01, guess: sp.guess || [a0.plane, a0.elev + 20, a0.axial], extra: sp.extra, flex: sp.flex });
    actP.__err = +V.len(V.sub(L.fk(actP, F.contacts).wrist_r.p, sp.at)).toFixed(2);
  } else actP = armR(lift, Object.assign({ prev: prevOf(lift), iters: 600 }, sp), F.contacts);
  const out = { shift: sh, rel, lift, act: actP };
  for (const k of Object.keys(out)) { const e = out[k].__err; delete out[k].__err; out[k].__e = e; }
  return out;
}
function mirrorPose(p) { const q = CB.mirror(p); delete q.__e; return q; }
module.exports.pushLift = pushLift; module.exports.mirrorPose = mirrorPose;

// Push-up meta defaults (rows filled by b6-14 pushKin), merged with o
function pushSpec(o) {
  return spec(Object.assign({
    secondary: ['Upper Arms', 'Shoulders'], difficulty: o.knees ? 'Beginner' : 'Intermediate', mechanics: 'Compound (closed-chain horizontal press)', camera: 'side',
    muscles: { target: ['pec*', 'triceps*', 'ant_deltoid*'], synergist: ['serratus*'], stabilizer: ['core', 'obliques*', 'rhomboids_midtrap*', 'glute_max*', 'quads*'] },
    notes: { pec: 'Main mover: presses the body away from the floor.', triceps: 'Straightens the elbows.', ant_deltoid: 'Flexes the shoulders in the press.', serratus: 'Holds the shoulder blades on the ribs.', core: 'Keeps the body in one line.', obliques: 'Resist the trunk twisting.', rhomboids_midtrap: 'Control the shoulder blades as the body lowers.', glute_max: 'Keeps the hips from sagging.', quads: 'Keep the legs straight.' },
    kin: [['Hand width', 'Shoulder width or a little wider (Kim 2016)', ['kim2016']], ['Elbow flexion', 'Arms straight but not locked at the top, about 90 degrees or more at the bottom (clinical opinion)'], ['Elbow tuck (upper arm from the trunk)', 'About 30-45 degrees from the body at the bottom (clinical opinion)'], ['Body line', `${o.knees ? 'Knees' : 'Head, trunk, hips and ankles'} in one straight line with the trunk throughout (clinical opinion)`], ['Wrist extension', 'Palms flat; the wrist is bent back about 90 degrees with the forearm vertical (clinical opinion)'], ['Tempo', 'Controlled, about 2 s down and 1 s up (Marcolin 2015)', ['marcolin2015']]],
    sources: ['kim2016', 'marcolin2015'],
    safety: {}, planted: ['leg_r', 'leg_l'], props: o.knees ? [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [183, 0.6, 61] }] : [],
  }, o, { safety: Object.assign({ cautions: ['Wrist pain: use push-up handles or fists, or raise the hands on a bench.', 'Shoulder pain: keep the elbows tucked and shorten the range.'], modify: [], regressions: [], progressions: [] }, o.safety || {}) }));
}
module.exports.pushSpec = pushSpec;

// Two push-up reps, each followed by a one-hand action (right after rep 1, left after rep 2). rep: F.rep result for one
// repetition timed from 0 (its keyframes end at T.D, at the top); lift: pushLift result; ph: phase ends
// [setup, lower, press, actR, lower2, press2, actL, reset]. Returns { poses, keyframes }.
function twoRepsWithAction(rep, lift, ph, hold = 0.25) {
  const poses = Object.assign({}, rep.poses);
  for (const k of ['shift', 'rel', 'lift', 'act']) { poses[`${k}R`] = lift[k]; poses[`${k}L`] = mirrorPose(lift[k]); }
  for (const p of Object.values(poses)) delete p.__e;
  const kfs = [];
  const add = (t, pose) => { if (!kfs.length || t > kfs[kfs.length - 1].t + 1e-3) kfs.push({ t: +t.toFixed(3), pose }); };
  const D1 = rep.keyframes[rep.keyframes.length - 1].t;
  for (const k of rep.keyframes) add(k.t, k.pose);
  const act = (t0, t1, s) => {
    const d = t1 - t0, seq = [[0.14, 'shift'], [0.22, 'rel'], [0.36, 'lift'], [0.52, 'act'], [0.52 + hold / d, 'act'], [0.7 + hold / d * 0.3, 'lift'], [0.82, 'rel'], [0.9, 'shift'], [1, null]];
    for (const [f, n] of seq) add(t0 + d * Math.min(f, 1), n ? `${n}${s}` : 'top');
  };
  act(D1, ph[3], 'R');
  for (const k of rep.keyframes) if (k.t > 0) add(ph[3] + k.t, k.pose);
  act(ph[3] + D1, ph[6], 'L');
  add(ph[7], 'top');
  return { poses, keyframes: kfs };
}
module.exports.twoRepsWithAction = twoRepsWithAction;
