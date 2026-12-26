// Batch 8, package b8-12: shared helpers for the package's authors.
//  - meta(baseId, id, over): build/meta/<id>.json derived from the closest existing module's meta (b7-12.js derive:
//    same phases, activation curves and checks; names, cues, mistakes, muscles replaced from `over`). The movement reference block
//    is rebuilt from the package list with a listing note (page not readable here; movement from the name and standard
//    coaching). The outside reference is a movement reference only.
const fs = require('fs');
const path = require('path');
const { derive, mus } = require('./b7-12');
const META = path.join(__dirname, '../meta');

function meta(baseId, id, over) {
  const m = derive(baseId, id, over);

  const s = m.exercise.sources.find((x) => x.id === 'movement-reference'); if (s) s.title = s.title.replace(/\(movement reference only\)/, '(movement reference only; page not readable here)');
  if (over.kin) for (const k of m.exercise.kinematics) { const n = over.kin[k.measure]; if (n) { k.norm = n; } }
  if (over.renameKin) for (const k of m.exercise.kinematics) { const n = over.renameKin[k.measure]; if (n) k.measure = n; }
  fs.writeFileSync(path.join(META, `${id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}
const STOP = 'Stop if sharp pain, numbness, tingling or giving-way occurs.';
const ILLU = 'Muscle glow colours and activation curves are illustrative, not measured EMG.';

/* ---------------- landmine handle yokes (src/gear/b8-12-handles.js) ---------------- */
// A hinged Viking press or linebacker yoke on the landmine bar, held in both hands (neutral handles `width` cm apart). The
// player draws the handles along the hands' grip axes and the yoke frame, sleeve and shaft from the midpoint of the grip
// points toward the pivot, `reach` cm long. Authors keep the yoke centre on the sphere of radius `reach` about the pivot
// and the crossbar level (world Z, bilateral); the handles turn freely about the crossbar (hinge).
const L = require('../lib');
const { V, r1, clone } = L;
const EQ = require('./equip');
const GB = require('./gear-bars');
const YOKE = { reach: 222, pivotY: 8, width: { viking_b812: 50, linebacker_b812: 56 }, sleeve: 41, off: 7 };
const unit = (v) => { const l = V.len(v); return l > 1e-9 ? V.scale(v, 1 / l) : [0, 0, 0]; };
function yokeProps({ anchor, handles = 'viking_b812', width, plates = 1, plateD = 38, id = 'landmine' } = {}) {
  const w = width ?? YOKE.width[handles];
  return [
    { id: `${id}_bar`, kind: 'landmine', center: [r1(anchor[0]), 0, r1(anchor[2])], size: [34, anchor[1], 34], params: { handles, pivotY: anchor[1], width: w, reach: YOKE.reach, plates, plateD } },
    { id: `${id}_handles`, kind: 'landmine', size: [w, 15, 15], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' }, params: { handles, width: w } },
  ];
}
// state of the yoke from the two hands: centre, crossbar, width, distance error vs reach, bar direction (yoke to pivot)
function yokeState(W, anchor) {
  const r = EQ.gripPoint(W, 'r', 'handle').p, l = EQ.gripPoint(W, 'l', 'handle').p, c = V.scale(V.add(r, l), 0.5), x = unit(V.sub(r, l));
  let z = V.sub(anchor, c); z = unit(V.sub(z, V.scale(x, V.dot(z, x))));
  return { c, x, width: V.len(V.sub(r, l)), err: V.len(V.sub(anchor, c)) - YOKE.reach, s: z };
}
// clearance of the yoke frame, sleeve, plate and shaft from the body (capsules; hands and forearms skipped)
function yokeClear(W, anchor, { plateD = 38, width = 50 } = {}) {
  const st = yokeState(W, anchor), z = st.s, c = V.add(st.c, V.scale(z, YOKE.off));
  const caps = [[V.add(c, V.scale(st.x, width / 2 - 3)), V.add(c, V.scale(st.x, -width / 2 + 3)), 1.5, 'crossbar'], [c, V.add(c, V.scale(z, YOKE.sleeve)), 2.5, 'sleeve'], [V.add(c, V.scale(z, YOKE.sleeve)), anchor, 1.4, 'shaft']];
  const discs = [{ c: V.add(c, V.scale(z, 12)), ax: z, r: plateD / 2, w: 5 }];
  return GB.geomClear(W, { caps, discs }, /^(hand|thumb|forearm)_/);
}
// right arm onto the right handle (yoke centre c, crossbar along world Z), mirrored to the left; palms face each other
function yokeArms(p, c, anchor, { width, contacts, guesses, wDir = 1, elbow, wElbow = 0.4, thumb, extra = [] } = {}) {
  const g = V.add(c, [0, 0, width / 2]);
  return GB.armTo(p, g, { grip: 'handle', palm: [0, 0, -1], thumb, wDir, elbow, wElbow, guesses, extra, mirror: true, contacts });
}
const onSphereC = (anchor, P, R = YOKE.reach) => V.add(anchor, V.scale(unit(V.sub(P, anchor)), R));

// Two-hand press on a yoke along the bar's arc (Viking shoulder press, neutral-grip chest press). cfg: { id, name,
// handles, stance: gear-g3-bars stance options, lean (deg per spine segment), c0: yoke centre at the start relative to the
// shoulder midpoint [fwd, up], top: { reach (elbow flex for the right arm reach), hint }, rows(set, info) }
function yokePress(meta, cfg) {
  const H = require('./hips'), K = require('./b4-shoulders3'), X = require('./gear-g3-bars');
  const E = (k, d) => +(process.env[k] ?? d);
  const handles = cfg.handles || 'viking_b812', Wd = YOKE.width[handles];
  const base = X.stance(cfg.stance), P0 = base.pose, contacts = base.contacts, LEAN = cfg.lean ?? 0;
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) P0.ch[j] = { rot: 0, latFlex: 0, flex: LEAN };
  P0.ch.neck_c7 = { rot: 0, flex: -LEAN }; P0.ch.head_c1 = { rot: 0, flex: -LEAN };
  const W0 = L.fk(P0, contacts), S0 = W0.shoulder_r.p, M0 = V.scale(V.add(W0.shoulder_r.p, W0.shoulder_l.p), 0.5);
  const c0 = [r1(M0[0] + E('C0X', cfg.c0[0])), r1(M0[1] + E('C0Y', cfg.c0[1])), 0];
  const anchor = GB.landmineAnchorFor(c0, { R: YOKE.reach, y: YOKE.pivotY, z: 0 });
  // top: the point of the sphere over the midline where the right hand is at full reach (elbow cfg.top.elbow) from the shoulder
  const cAt = (y) => [anchor[0] - Math.sqrt(YOKE.reach ** 2 - (y - anchor[1]) ** 2), y, 0];
  const reachTop = L.reach(cfg.top.elbow ?? 8) + 7;
  let ya = M0[1], yb = M0[1] + 80;
  for (let i = 0; i < 40; i++) { const ym = (ya + yb) / 2, g = V.add(cAt(ym), [0, 0, Wd / 2]); if (V.len(V.sub(g, S0)) < reachTop) ya = ym; else yb = ym; }
  const c1 = cAt(process.env.TOPY ? M0[1] + +process.env.TOPY : (ya + yb) / 2);
  const FS = cfg.keys || [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1], poses = {}, err = {};
  let guess = cfg.guesses || [[20, 30, -30, 130, -80], [40, 40, -40, 120, -90], [10, 20, 20, 140, -60], [60, 60, -60, 110, -90]];
  let worst = { grip: 0, dist: 0 };
  const solveKey = (f, i) => {
    const p = clone(P0); p.ch.sc_r = { protract: r1(4 + 6 * f), elevate: r1((cfg.scUp ?? 8) * f * f) }; p.ch.sc_l = clone(p.ch.sc_r);
    const c = GB.sphereArc(anchor, YOKE.reach, c0, c1, f);
    const q = yokeArms(p, c, anchor, { width: Wd, contacts, guesses: guess, wDir: E('WD', 1) });
    err[`p${i}`] = q.__err; delete q.__err; delete q.__cost;
    const st = yokeState(L.fk(q, contacts), anchor);
    worst = { grip: Math.max(worst.grip, err[`p${i}`]), dist: Math.max(worst.dist, Math.abs(st.err)) };
    guess = [GB.guessOf(q)]; poses[`p${i}`] = q;
  };
  FS.forEach(solveKey);
  guess = [GB.guessOf(poses.p1)]; solveKey(0, 0);
  const NK = FS.length - 1, ph = (id) => meta.timeline.phases.find((pp) => pp.id === id);
  const a = ph('press').start, b = ph('press').end, c = ph('top').end, d = ph('lower').end, D = meta.timeline.duration, fr = FS.slice(1);
  const kf = [{ t: 0, pose: 'p0' }, { t: a, pose: 'p0' }, ...K.easeTimes(fr, a, b).map((t, i) => ({ t, pose: `p${i + 1}` })), { t: c, pose: `p${NK}` },
    ...K.easeTimes(fr, c, d).map((t, i) => ({ t, pose: `p${NK - 1 - i}` })), { t: D, pose: 'p0' }];
  const ex = H.module_(meta, contacts, poses, kf);
  ex.props = yokeProps({ anchor, handles });
  const lm = { dist: 0, clear: { d: 1e9 }, w: [1e9, -1e9] };
  const rep = K.scanHeld(ex, [], { probe: (W, pz, t) => {
    const st = yokeState(W, anchor); lm.dist = Math.max(lm.dist, Math.abs(st.err)); lm.w = [Math.min(lm.w[0], st.width), Math.max(lm.w[1], st.width)];
    const cc = yokeClear(W, anchor, { width: Wd }); if (cc.d < lm.clear.d) lm.clear = { ...cc, d: r1(cc.d), t: +t.toFixed(2) };
  } });
  const Wb = L.fk(poses.p0, contacts), Wt = L.fk(poses[`p${NK}`], contacts), sb = yokeState(Wb, anchor), stt = yokeState(Wt, anchor);
  const set = H.setKin(ex);
  const info = { W0, Wb, Wt, anchor, c0, c1, sb, st: stt, Wd, K, a, b, c, d, D, poses, contacts };
  cfg.rows(set, info);
  const tf = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
  ex.checks.measure = { name: 'trunkFlexion', min: Math.max(0, Math.floor(Math.min(tf(Wb), tf(Wt)) - 4)), max: Math.ceil(Math.max(tf(Wb), tf(Wt)) + 5) };
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  anchor ${anchor.map(r1)} c0 ${c0} c1 ${c1.map(r1)} err ${JSON.stringify(err)} worst ${JSON.stringify({ grip: worst.grip, dist: r1(worst.dist) })}\n  loop ${JSON.stringify({ dist: r1(lm.dist), w: lm.w.map(r1), clear: lm.clear, floor: rep.floor, slide: rep.slide, jump: rep.jump })}`);
  const fails = [];
  if (worst.grip > 0.8) fails.push(`hands off the handles (${worst.grip} cm)`);
  if (lm.dist > 1.5) fails.push(`yoke off the bar's arc (${r1(lm.dist)} cm)`);
  if (lm.w[1] - lm.w[0] > 1.2) fails.push(`grip width varies ${lm.w.map(r1)}`);
  if (lm.clear.d < 0) fails.push(`bar into the body (${lm.clear.id} ${lm.clear.what} at ${lm.clear.t}s)`);
  if (rep.slide > 0.05) fails.push('feet slide');
  if (rep.floor < -0.5) fails.push('below the floor');
  if (rep.jump.v > 4) fails.push(`channel jump ${rep.jump.v}`);
  X.report(meta.exercise.id, fails);
  return ex;
}

/* ---------------- EZ bar arm paths ---------------- */
// ezPath(meta, cfg): both hands on an EZ curl bar (src/gear/bars.js ez_bar) along a keyed path. The right arm is solved
// onto the right grip point at every key (gear-bars armTo, camber-turned hand axes) and mirrored, so the grip width stays
// constant. cfg: { body: { pose, contacts }, grip: 'outer' | 'inner', GW, plateD, props: [...] (bench etc.), boxes (oriented
//   bench boxes for the bar clearance), FS: key fractions (0 start ... 1 end of the move), key(f, p) -> { g, palm0, E, wE,
//   sc } (right grip point, palm normal on a straight bar, elbow target and weight, shoulder-blade channels), overhand
//   (true: thumbs in), guesses, rows(set, info), measure: 'trunk' | { name, min, max }, gate: extra fail strings }.
// Phases: meta phases [setup, move, hold, back, reset] (the move runs 0 -> 1, the back phase 1 -> 0).
function ezPath(meta, cfg) {
  const H = require('./hips'), K = require('./b4-shoulders3'), X = require('./gear-g3-bars');
  const R = L.R, CAMBER = GB.EZ.camber, GW = cfg.GW ?? GB.EZ.width, grip = cfg.grip || 'outer';
  const bar = GB.ezProp({ width: GW, grip, camber: CAMBER, plates: 1, plateD: cfg.plateD ?? 25 });
  const { pose: body, contacts } = cfg.body;
  const sgn = cfg.overhand === false ? 1 : -1; // thumb-side axis: -Z (thumbs in) overhand, +Z underhand
  const axes = (palm0) => { const c = Math.cos(CAMBER * R.DEG), s = (cfg.camberSign ?? 1) * Math.sin(CAMBER * R.DEG), Z = [0, 0, sgn]; return { thumb: V.add(V.scale(Z, c), V.scale(palm0, s)), palm: V.sub(V.scale(palm0, c), V.scale(Z, s)) }; };
  const FS = cfg.FS || [0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 1], poses = {};
  let guess = cfg.guesses || [[60, 30, 0, 10, 90], [30, 20, 20, 20, 0], [80, 60, -20, 40, 90], [20, 90, 0, 30, 90]], worst = 0;
  let prevQ = null;
  const contObj = () => { const pv = prevQ; if (!pv || !cfg.cont) return []; const ch = (q) => [q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial, q.ch.elbow_r.flex, q.ch.wrist_r.pron]; const a = ch(pv); return [(W, qq) => ch(qq).map((v, i) => L.wrap(v - a[i]) * cfg.cont)]; };
  const solveF = (f) => {
    const p = clone(body), k0 = cfg.key(f, p);
    if (k0.sc) { p.ch.sc_r = clone(k0.sc); p.ch.sc_l = clone(k0.sc); }
    const k = cfg.key(f, p), ax = axes(k.palm0);
    return { k, q: GB.armTo(p, k.g, { grip: 'bar', thumb: ax.thumb, palm: ax.palm, wDir: k.wDir ?? 1.5, elbow: k.E || null, wElbow: k.wE ?? 0.3, guesses: guess, extra: [...(k.extra || []), ...contObj()], mirror: true, contacts }) };
  };
  FS.forEach((f, i) => {
    const { k, q } = solveF(f);
    if (process.env.DBG) console.log('key', f, q.__err, k.g.map(r1), JSON.stringify(q.ch.shoulder_r), q.ch.elbow_r.flex, JSON.stringify(q.ch.wrist_r));
    worst = Math.max(worst, q.__err); delete q.__err; delete q.__cost; guess = [GB.guessOf(q)];
    poses[`p${i}`] = X.unwrapArms(q, i ? poses[`p${i - 1}`] : null); prevQ = poses[`p${i}`];
  });
  if (cfg.reseed0) { // the first key again, seeded from the second (same branch as the rest of the path)
    guess = [GB.guessOf(poses.p1)]; prevQ = poses.p1; const { q } = solveF(FS[0]);
    if (q.__err < 0.8) { worst = Math.max(worst, q.__err); delete q.__err; delete q.__cost; poses.p0 = X.unwrapArms(q, poses.p1); }
  }
  const N = FS.length - 1, ph = meta.timeline.phases, D = meta.timeline.duration;
  const t0 = ph[1].start, t1 = ph[1].end, t2 = ph[2].end, t3 = ph[3].end;
  const keyframes = [{ t: 0, pose: 'p0' }, ...K.easeTimes(FS, t0, t1).map((t, i) => ({ t, pose: `p${i}` })), { t: t2, pose: `p${N}` }, ...K.easeTimes(FS.slice(0, -1).map((x) => 1 - x).reverse(), t2, t3).map((t, i) => ({ t, pose: `p${N - 1 - i}` })), { t: D, pose: 'p0' }];
  const ex = H.module_(meta, contacts, poses, keyframes);
  ex.props = [...(cfg.props || []), bar];
  const sw = { width: [1e9, -1e9], clear: { d: 1e9 }, bench: { d: 1e9 }, camber: 0, floor: 1e9 };
  const rep = K.scanHeld(ex, [], { planted: cfg.planted, probe: (W, pz, t) => {
    const ez = GB.ezAt(W); sw.width = [Math.min(sw.width[0], ez.width), Math.max(sw.width[1], ez.width)]; sw.camber = Math.max(sw.camber, Math.abs(ez.camber - CAMBER));
    const c = GB.ezClear(W, bar.params, cfg.skip); if (c.d < sw.clear.d) sw.clear = { ...c, d: r1(c.d), t: +t.toFixed(2) };
    if (cfg.boxes) { const b = X.geomBoxClear(GB.ezGeometry(W, bar.params), cfg.boxes); if (b.d < sw.bench.d) sw.bench = { ...b, d: r1(b.d), t: +t.toFixed(2) }; }
    sw.floor = Math.min(sw.floor, GB.ezMinY(W, bar.params));
  } });
  const Wb = L.fk(poses.p0, contacts), Wt = L.fk(poses[`p${N}`], contacts), set = H.setKin(ex);
  const info = { Wb, Wt, W0: Wb, sw, poses, N, t0, t1, t2, t3, D, K, GW, grip, contacts };
  cfg.rows(set, info);
  const tf = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
  if (cfg.measure && cfg.measure.name) ex.checks.measure = cfg.measure;
  else { let a = 1e9, b = -1e9; for (const k of Object.keys(poses)) { const v = tf(L.fk(poses[k], contacts)); a = Math.min(a, v); b = Math.max(b, v); } ex.checks.measure = { name: 'trunkFlexion', min: Math.max(0, Math.floor(a - 4)), max: Math.ceil(b + 4) }; }
  const fails = [];
  if (worst > 0.8) fails.push(`hands off the bar (${worst} cm)`);
  if (sw.width[1] - sw.width[0] > 1.0) fails.push(`grip width varies ${sw.width.map(r1)}`);
  if (sw.camber > 6) fails.push(`hands off the cambers (${r1(sw.camber)} deg)`);
  if (sw.clear.d < (cfg.minClear ?? 0)) fails.push(`EZ bar into the body ${JSON.stringify(sw.clear)}`);
  if (cfg.boxes && sw.bench.d < 0) fails.push(`EZ bar into the bench ${JSON.stringify(sw.bench)}`);
  if (sw.floor < 0.5) fails.push(`EZ bar at the floor ${r1(sw.floor)}`);
  if (rep.slide > 0.05) fails.push('feet slide');
  if (rep.floor < -0.5) fails.push('below the floor');
  if (rep.jump.v > 4) fails.push(`channel jump ${JSON.stringify(rep.jump)}`);
  for (const x of cfg.gate ? cfg.gate(info) : []) if (x) fails.push(x);
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  worst ${worst} elbows ${FS.map((f, i) => Math.round(poses['p' + i].ch.elbow_r.flex))}\n  loop ${JSON.stringify({ ...sw, width: sw.width.map(r1), camber: r1(sw.camber), floor: r1(sw.floor), rfloor: rep.floor, slide: rep.slide, jump: rep.jump })}`);
  X.report(meta.exercise.id, fails);
  return { ex, info };
}

module.exports = { ezPath, yokePress, meta, mus, STOP, ILLU, YOKE, yokeProps, yokeState, yokeClear, yokeArms, onSphereC };
