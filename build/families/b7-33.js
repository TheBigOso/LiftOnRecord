// Batch 7 package b7-33 helpers (mostly bodyweight thigh work: lunge combinations, squat variations, lying leg work, plus a
// sandbag, a steel mace and a plate). Meta comes from a compact spec through build/families/g3-meta.js (sources copied by
// id from metas already in the repo); each author measures its loop and sets the check range from the animation.
// Shared helpers are imported, never edited. Gear: src/gear/b7-33-heavy.js (geometry below matches it).
const fs = require('fs');
const path = require('path');
const L = require('../lib');
const { R, V, Q, rig, r1, clone } = L;
const G = require('./g3-meta');
const EQ = require('./equip');
const GB = require('./gear-bars');

const NOTE = 'Reference used only to identify the movement. This rig, model and animation are original.';
const STOP = 'Stop if sharp pain, numbness or giving-way occurs.';

// spec as g3-meta.build, with `url` instead of `ref` (product number taken from the URL; page not readable here)
function meta(spec) {
  const s = Object.assign({}, spec);
  const num = (s.url.match(/videos\/(\d+)-/) || [])[1];
  s.ref = [num, s.url, s.name, false];
  s.safety = Object.assign({}, s.safety || {});
  const extra = [STOP, ...(s.load ? [s.load] : [])];
  s.safety.cautions = [...(s.safety.cautions || []), ...extra.filter((c) => !(s.safety.cautions || []).includes(c))];
  const m = G.build(s);

  return m;
}
function assemble(m, { contacts, poses, keyframes, props }) {
  for (const k in poses) { delete poses[k].__armCost; delete poses[k].__err; delete poses[k].__cost; }
  return { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(m.exercise), camera: m.camera, props: props || m.props || [], contacts: contacts || [],
    timeline: m.timeline, poses, keyframes, activation: m.activation, guides: m.guides, checks: clone(m.checks) };
}

// Same measures as test/verify.mjs
const ANKLE_REST = V.angle(V.scale(rig.byId.ankle_r.offset, -1), rig.byId.toe_r.offset);
function measureOf(name, W, pose, W0) {
  if (name === 'shoulderLineIncl') return R.measures(W).shoulderLineIncl;
  if (name === 'kneeFlexion') return Math.max(R.measures(W).knee, 180 - V.angle(V.sub(W.hip_l.p, W.knee_l.p), V.sub(W.ankle_l.p, W.knee_l.p)));
  if (name === 'hipFlexion') return Math.max(pose.ch.hip_r?.flex ?? 0, pose.ch.hip_l?.flex ?? 0);
  if (name === 'trunkFlexion') return V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
  if (name === 'rootTravel') return V.len(V.sub(W.pelvis.p, W0.pelvis.p));
  return null;
}
// Whole-loop verify-style scan: peak measure, floor, planted slide, still drift, leg limits, channel limits; probe(W, pose, t)
function scan(ex, n = 800, probe = null) {
  const tl = R.buildTimeline(ex), ck = ex.checks || {}, W0 = R.evalPose(rig, tl.pose(0), ex.contacts);
  let peak = -1e9, floor = 1e9, floorAt = null, slide = 0, drift = 0, prev = null; const legViol = new Set();
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * tl.duration, pose = tl.pose(t), W = R.evalPose(rig, pose, ex.contacts);
    for (const id of ck.plantedContacts || []) {
      const k = pose.ik && pose.ik[id]; if (!k || (k.weight ?? 1) < 0.999) continue;
      const c = ex.contacts.find((x) => x.id === id);
      slide = Math.max(slide, V.len(V.sub(W[c.chain[2]].p, k.target)));
      if (prev && prev[id] && (prev[id].weight ?? 1) >= 0.999) slide = Math.max(slide, V.len(V.sub(k.target, prev[id].target)));
    }
    prev = pose.ik ? clone(pose.ik) : null;
    for (const j of ck.stillJoints || []) drift = Math.max(drift, V.len(V.sub(W[j].p, W0[j].p)));
    const f = L.shapeMinY(W); if (f.y < floor) { floor = f.y; floorAt = [f.id, +t.toFixed(2)]; }
    for (const c of ex.contacts || []) {
      if (!c.chain[0].startsWith('hip_')) continue;
      const k = pose.ik && pose.ik[c.id]; if (!k || (k.weight ?? 1) < 0.5) continue;
      const [h, kn, an, to] = c.chain, kf = 180 - V.angle(V.sub(W[h].p, W[kn].p), V.sub(W[an].p, W[kn].p));
      const dorsi = ANKLE_REST - V.angle(V.sub(W[kn].p, W[an].p), V.sub(W[to].p, W[an].p));
      const kl = rig.byId[kn].limits.flex, al = rig.byId[an].limits.dorsi;
      if (kf > kl[1] + 0.5) legViol.add(`${c.id} knee ${kf.toFixed(0)} at ${t.toFixed(2)}`);
      if (dorsi < al[0] - 1 || dorsi > al[1] + 1) legViol.add(`${c.id} ankle ${dorsi.toFixed(0)} at ${t.toFixed(2)}`);
    }
    if (ck.measure) { const v = measureOf(ck.measure.name, W, pose, W0); if (v != null) peak = Math.max(peak, v); }
    if (probe) probe(W, pose, t);
  }
  const viol = [];
  for (const [name, p] of Object.entries(ex.poses)) for (const j in p.ch) { const lim = rig.byId[j] && rig.byId[j].limits; if (!lim) continue; for (const c in p.ch[j]) if (lim[c] && (p.ch[j][c] < lim[c][0] - 0.5 || p.ch[j][c] > lim[c][1] + 0.5)) viol.push(`${name}.${j}.${c}=${p.ch[j][c]}`); }
  return { peak: +peak.toFixed(1), floor: +floor.toFixed(2), floorAt, slide: +slide.toFixed(3), drift: +drift.toFixed(3), legViol: [...legViol].slice(0, 4), viol: viol.slice(0, 6) };
}
// Clamp every channel into its rig limit (tiny solver overshoots), wrap angles
function clampLimits(poses) {
  for (const p of Object.values(poses)) for (const j in p.ch) { const lim = rig.byId[j] && rig.byId[j].limits; if (!lim) continue; for (const c in p.ch[j]) { if (typeof p.ch[j][c] !== 'number') continue; let v = L.wrap(p.ch[j][c]); if (lim[c]) v = Math.max(lim[c][0], Math.min(lim[c][1], v)); p.ch[j][c] = Math.round(v * 1000) / 1000; } }
}
// Set the measure range around the animated peak, write the module and its meta, report, fail on verify-type problems
function finish(ex, m, { pad = 6, label, extra = {}, fails = [], probe = null } = {}) {
  const s0 = scan(ex, 800, probe);
  if (ex.checks.measure) { ex.checks.measure.min = Math.floor(s0.peak - pad); ex.checks.measure.max = Math.ceil(s0.peak + pad); }
  m.checks = clone(ex.checks);
  fs.writeFileSync(path.join(__dirname, `../meta/${ex.exercise.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  const f = L.write(ex);
  console.log(`${label || ex.exercise.name}: wrote ${f}\n  ${JSON.stringify(s0)}${Object.keys(extra).length ? `\n  ${JSON.stringify(extra)}` : ''}`);
  const bad = [...fails];
  if (s0.floor < -0.5) bad.push(`floor ${s0.floor} (${s0.floorAt})`);
  if (s0.slide > 0.05) bad.push(`slide ${s0.slide}`);
  if (s0.drift > 0.05) bad.push(`still drift ${s0.drift}`);
  if (s0.legViol.length) bad.push(`legs ${s0.legViol.join('; ')}`);
  if (s0.viol.length) bad.push(`limits ${s0.viol.join(', ')}`);
  if (bad.length) { console.error(`FAIL ${ex.exercise.id}: ${bad.join(' | ')}`); process.exitCode = 1; }
  return s0;
}
const setKin = (ex, prefix, field, v) => { const k = ex.exercise.kinematics.find((x) => x.measure.startsWith(prefix)); if (!k) throw new Error(`no kinematics row ${prefix}`); k[field] = v; };
const kin = (ex, rows) => { for (const [p, [a, b]] of Object.entries(rows)) { setKin(ex, p, 'setup', a); setKin(ex, p, 'peak', b); } };
const deg = (v) => `≈${Math.round(v)}°`;

/* ---------------- arms ---------------- */
// Either arm onto grip point g (world): grip 'handle' | 'bar'; thumb: thumb-side handle axis (world, signed); palm: palm
// normal; elbow target. Joint-limit margins are soft. Returns the pose with __err (cm off the grip point).
const GUESS = [[0, 10, 0, 20, 0], [-50, 15, 90, 4, 150], [20, 15, 10, 40, 10], [30, 80, -60, 100, 90], [10, 20, 20, 60, 160], [0, 5, 0, 5, 90], [60, 30, 0, 5, 90], [80, 150, 0, 10, 90], [40, 170, 20, 15, 0]];
const unit = (v) => { const l = V.len(v); return l > 1e-9 ? V.scale(v, 1 / l) : [0, 0, 0]; };
function armTo(p, s, g, { grip = 'handle', thumb, palm, elbow, wGrip = 6, wDir = 1.5, wElbow = 0.5, wristW = 0.04, guesses = GUESS, contacts = null, extra = [] } = {}) {
  const thumbOf = (W) => { const z = Q.rot(W[`wrist_${s}`].q, [0, 0, 1]); return s === 'r' ? z : V.scale(z, -1); };
  const paths = [`ch.shoulder_${s}.plane`, `ch.shoulder_${s}.elev`, `ch.shoulder_${s}.axial`, `ch.elbow_${s}.flex`, `ch.wrist_${s}.pron`, `ch.wrist_${s}.flex`, `ch.wrist_${s}.dev`];
  const objs = [
    (W) => V.sub(EQ.gripPoint(W, s, grip).p, g).map((v) => v * wGrip),
    (W) => (thumb ? V.sub(thumbOf(W), unit(thumb)).map((v) => v * wDir) : []),
    (W) => (palm ? V.sub(Q.rot(W[`wrist_${s}`].q, [1, 0, 0]), unit(palm)).map((v) => v * wDir) : []),
    (W) => (elbow ? V.sub(W[`elbow_${s}`].p, elbow).map((v) => v * wElbow) : []),
    (W, q) => { const sh = q.ch[`shoulder_${s}`], el = q.ch[`elbow_${s}`].flex, w = q.ch[`wrist_${s}`]; return [w.flex * wristW, w.dev * wristW, Math.min(0, sh.elev - 4) * 3, Math.max(0, sh.elev - 200) * 3, Math.min(0, sh.plane + 58) * 3, Math.max(0, sh.plane - 138) * 3, Math.min(0, el - 2) * 3, Math.max(0, el - 148) * 3, Math.min(0, w.flex + 70) * 3, Math.max(0, w.flex - 70) * 3, Math.min(0, w.dev + 18) * 3, Math.max(0, w.dev - 33) * 3]; },
    ...extra,
  ];
  let best = null;
  for (const gs of guesses) {
    const q0 = clone(p);
    q0.ch[`shoulder_${s}`] = { plane: gs[0], elev: gs[1], axial: gs[2] }; q0.ch[`elbow_${s}`] = { flex: gs[3] }; q0.ch[`wrist_${s}`] = { pron: gs[4], flex: gs[5] ?? 0, dev: gs[6] ?? 0 };
    const rr = L.solvePose(q0, paths, objs, { iters: 400, contacts });
    if (!best || rr.cost < best.cost - 1e-6) best = rr;
  }
  const q = best.pose;
  for (const [j, c] of [[`shoulder_${s}`, 'axial'], [`wrist_${s}`, 'pron'], [`shoulder_${s}`, 'plane']]) q.ch[j][c] = r1(L.wrap(q.ch[j][c]));
  for (const c of ['flex', 'dev']) q.ch[`wrist_${s}`][c] = r1(q.ch[`wrist_${s}`][c]);
  q.ch[`shoulder_${s}`].elev = r1(q.ch[`shoulder_${s}`].elev); q.ch[`elbow_${s}`].flex = r1(q.ch[`elbow_${s}`].flex);
  const W = L.fk(q, contacts);
  q.__err = +V.len(V.sub(EQ.gripPoint(W, s, grip).p, g)).toFixed(2);
  return q;
}
const guessOf = (q, s = 'r') => [q.ch[`shoulder_${s}`].plane, q.ch[`shoulder_${s}`].elev, q.ch[`shoulder_${s}`].axial, q.ch[`elbow_${s}`].flex, q.ch[`wrist_${s}`].pron, q.ch[`wrist_${s}`].flex, q.ch[`wrist_${s}`].dev];
const mirrorArm = (q) => { for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) if (q.ch[`${j}_r`]) q.ch[`${j}_l`] = clone(q.ch[`${j}_r`]); return q; };
const copyArms = (to, from) => { const p = clone(to); for (const s of ['r', 'l']) for (const j of ['sc', 'shoulder', 'elbow', 'wrist']) if (from.ch[`${j}_${s}`]) p.ch[`${j}_${s}`] = clone(from.ch[`${j}_${s}`]); return p; };
// Trunk frame from the shoulders: mid point, up (pelvis -> neck), right (left shoulder -> right shoulder), forward
function trunkFrame(W) {
  const mid = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5), up = unit(V.sub(W.neck_c7.p, W.pelvis.p));
  let right = V.sub(W.shoulder_r.p, W.shoulder_l.p); right = unit(V.sub(right, V.scale(up, V.dot(right, up))));
  return { mid, up, right, fwd: V.cross(up, right) };
}
const at = (F, a, b, c) => V.add(F.mid, V.add(V.scale(F.fwd, a), V.add(V.scale(F.up, b), V.scale(F.right, c))));

/* ---------------- held items (src/gear/b7-33-heavy.js) ---------------- */
const BAG = { len: 60, d: 28, up: 9, back: 4 };
const MACE = { len: 100, below: 22, ballD: 13 };
const PLATE = { D: 45, thick: 4 };
const sandbagProp = (o = {}) => ({ id: 'sandbag', kind: 'barbell', size: [o.len ?? BAG.len, o.d ?? BAG.d, o.d ?? BAG.d], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' }, params: { shape: 'sandbag_b733', up: o.up ?? BAG.up, back: o.back ?? BAG.back } });
const maceProp = (o = {}) => ({ id: 'steel_mace', kind: 'barbell', size: [o.len ?? MACE.len, MACE.ballD, MACE.ballD], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' }, params: { shape: 'mace_b733', below: o.below ?? MACE.below, ballD: MACE.ballD } });
const plateFaceProp = (o = {}) => ({ id: 'plate', kind: 'barbell', size: [o.D ?? PLATE.D, o.D ?? PLATE.D, PLATE.thick], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' }, params: { shape: 'plateface_b733', thick: PLATE.thick } });
// item frame as the player builds it: x = left grip -> right grip, y = up orthogonalised (mace: world +X orthogonalised)
function itemFrame(W, mace = false) {
  const r = EQ.gripPoint(W, 'r', 'handle').p, l = EQ.gripPoint(W, 'l', 'handle').p, c = V.scale(V.add(r, l), 0.5), x = unit(V.sub(r, l));
  const y = unit(mace ? V.sub([1, 0, 0], V.scale(x, x[0])) : V.sub([0, 1, 0], V.scale(x, x[1])));
  return { c, x, y, z: V.cross(x, y), width: V.len(V.sub(r, l)) };
}
const toW = (f, p) => V.add(f.c, V.add(V.scale(f.x, p[0]), V.add(V.scale(f.y, p[1]), V.scale(f.z, p[2]))));
function sandbagGeom(W, o = {}) {
  const f = itemFrame(W), len = o.len ?? BAG.len, d = o.d ?? BAG.d, c = [0, o.up ?? BAG.up, o.back ?? BAG.back];
  const a = toW(f, [-(len - d) / 2, c[1], c[2]]), b = toW(f, [(len - d) / 2, c[1], c[2]]);
  return { caps: [[a, b, d / 2 * 0.95, 'sandbag']], discs: [], f };
}
function maceGeom(W, o = {}) {
  const f = itemFrame(W, true), len = o.len ?? MACE.len, below = o.below ?? MACE.below;
  return { caps: [[toW(f, [-below, 0, 0]), toW(f, [len - below, 0, 0]), 1.4, 'handle'], [toW(f, [len - below, 0, 0]), toW(f, [len - below + 0.01, 0, 0]), MACE.ballD / 2, 'ball']], discs: [], f, ball: toW(f, [len - below, 0, 0]) };
}
function plateFaceGeom(W, o = {}) { const f = itemFrame(W); return { caps: [], discs: [{ c: f.c, ax: f.z, r: (o.D ?? PLATE.D) / 2, w: PLATE.thick }], f }; }
// loop probe for a held item: grip width range, body clearance, floor
function itemProbe(geomFn, skip = /^(hand|thumb|forearm)_/) {
  const o = { width: [1e9, -1e9], clear: { d: 1e9 }, minY: 1e9 };
  o.fn = (W, pose, t) => {
    const g = geomFn(W); o.width = [Math.min(o.width[0], g.f.width), Math.max(o.width[1], g.f.width)];
    const c = GB.geomClear(W, g, skip); if (c.d < o.clear.d) o.clear = { d: r1(c.d), id: c.id, t: +t.toFixed(2) };
    o.minY = Math.min(o.minY, GB.geomMinY(g));
  };
  o.summary = () => ({ width: o.width.map(r1), clear: o.clear, minY: r1(o.minY) });
  o.fails = (minClear = -0.5) => { const f = []; if (o.width[1] - o.width[0] > 1.2) f.push(`grip width varies ${o.width.map(r1)}`); if (o.clear.d < minClear) f.push(`item into the body ${JSON.stringify(o.clear)}`); if (o.minY < 0) f.push('item through the floor'); return f; };
  return o;
}

/* ---------------- lunge combinations (left foot planted, right foot steps) ---------------- */
// Built on lunge.js exactly as author-barbell-forward-backward-lunge.js (forward half) and author-bodyweight-rear-lunge.js /
// author-kettlebell-ipsilateral-reverse-lunge-high-knee.js (backward half and the high knee) with the legs swapped.
function lungeSpecs(F, { STEP = 80, REAR = -80, KX = 34, KL = 38, fwd = {}, back = {} } = {}) {
  const { BALL_SHIFT } = require('./lunge');
  const BACKX = r1(BALL_SHIFT);
  const stand = F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 4 });
  const SF = F.split('r', STEP, BACKX, Object.assign({ backKneeY: 14, pitchTop: -10, pitchBottom: -8 }, fwd));
  const SB = F.split('l', 0, REAR, Object.assign({ pitchTop: -10, pitchBottom: -8 }, back));
  const onLeft = (rf, x, knee, pitch = -3, z = -1.5) => F.rootY({ root: [x, 85, z], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { l: { c: 'flat', x: 0 }, r: rf } }, knee, 'l');
  const mixRoot = (a, b, f, feet) => ({ root: a.root.map((v, i) => r1(v + (b.root[i] - v) * f)), pitch: r1(a.pitch + (b.pitch - a.pitch) * f), spine: a.spine, feet });
  const withFeet = (s, feet, dx = 0) => Object.assign(clone(s), { root: [r1(s.root[0] + dx), s.root[1], s.root[2]], feet });
  const reach = onLeft({ c: 'flat', x: 52, lift: 5, w: 0 }, 16, 14, -5);
  const heel = withFeet(SF.top, { r: { c: 'flat', x: STEP, lift: 0.6, w: 0 }, l: { c: 'ball', x: BACKX } }, -3);
  const unload = withFeet(SF.top, { r: { c: 'flat', x: STEP - 2, lift: 2, w: 0 }, l: { c: 'ball', x: BACKX } }, -6);
  const rollDown = onLeft({ c: 'flat', x: 62, lift: 5, w: 0 }, 28, 22, -6);
  const roll = (a, b, f, pitch, rx, rlift) => mixRoot(a, b, f, { l: { c: 'roll', pitch, ballX: F.BALL_X }, r: { c: 'flat', x: rx, lift: rlift, w: 0 } });
  const S = {
    stand,
    // forward lunge (right foot steps forward, the left heel rolls up)
    lift: onLeft({ c: 'flat', x: 10, lift: 6, w: 0 }, 2, 8), reach,
    up16: roll(reach, heel, 0.25, 16, 59, 3.8), up32: roll(reach, heel, 0.5, 32, 66, 2.7), up48: roll(reach, heel, 0.75, 48, 73, 1.6), heel,
    ftop: SF.top, f33: SF.at(0.33), f66: SF.at(0.66), fbottom: SF.bottom, fsettle: SF.at(0.99), f50: SF.at(0.5), unload,
    dn48: roll(unload, rollDown, 0.25, 48, 74, 2.8), dn32: roll(unload, rollDown, 0.5, 32, 70, 3.5), dn16: roll(unload, rollDown, 0.75, 16, 66, 4.3), rollDown,
    swingBack: onLeft({ c: 'flat', x: 30, lift: 7, w: 0 }, 5, 12, -5),
    // reverse lunge (right foot steps back onto its ball, the left is the front leg)
    pass: onLeft({ c: 'flat', x: 0, lift: 6, w: 0 }, -1, 8, -4),
    breach: onLeft({ c: 'ball', x: -55, lift: 6, w: 0 }, r1(SB.top.root[0] * 0.6), 14, -10, -1),
    btouch: Object.assign(clone(SB.top), { feet: { l: { c: 'flat', x: 0 }, r: { c: 'ball', x: REAR, w: 0 } } }),
    btop: SB.top, b33: SB.at(0.33), b66: SB.at(0.66), bbottom: SB.bottom, bsettle: SB.at(0.99), b50: SB.at(0.5),
    bunload: Object.assign(clone(SB.top), { root: [r1(SB.top.root[0] + 4), SB.top.root[1], 0], feet: { l: { c: 'flat', x: 0 }, r: { c: 'ball', x: REAR + 2, lift: 2, w: 0 } } }),
    swingIn: onLeft({ c: 'flat', x: -35, lift: 8, w: 0 }, -6, 12, -8),
    preLand: onLeft({ c: 'flat', x: 0, lift: 0.8, w: 0 }, -1, 6, -4),
    // right high knee (standing on the left)
    kneePass: onLeft({ c: 'flat', x: -38, lift: 9, w: 0, pitch: 12 }, -4, 9, -5),
    knee50: onLeft({ c: 'flat', x: 14, lift: 18, w: 0, pitch: 12 }, 0, 6, -3),
    knee: onLeft({ c: 'flat', x: KX, lift: KL, w: 0, pitch: 22 }, 0, 4, -1),
    kneeHold: onLeft({ c: 'flat', x: KX + 1, lift: KL + 1.5, w: 0, pitch: 22 }, 0, 4, -1),
    kneeDown: onLeft({ c: 'flat', x: 10, lift: 14, w: 0, pitch: 10 }, 0, 5, -2),
    // from the high knee straight out into the forward step
    kneeOut: onLeft({ c: 'flat', x: 50, lift: 16, w: 0, pitch: 8 }, 8, 8, -4),
    // from the reverse lunge, the right leg swings through to the front
    swingThrough: onLeft({ c: 'flat', x: 18, lift: 8, w: 0 }, 3, 10, -4),
  };
  return { S, SF, SB, STEP, REAR, BACKX, onLeft, mixRoot, withFeet };
}
const seqForward = (t0) => { // forward lunge keys (relative times from t0), 3.2 s from reach to standing again
  const k = [['reach', 0], ['up16', 0.065], ['up32', 0.13], ['up48', 0.195], ['heel', 0.26], ['ftop', 0.4], ['f33', 0.75], ['f66', 1.1], ['fbottom', 1.4], ['fsettle', 1.55], ['fbottom', 1.7], ['f50', 2.1], ['ftop', 2.45],
    ['unload', 2.6], ['dn48', 2.65], ['dn32', 2.7], ['dn16', 2.75], ['rollDown', 2.8], ['swingBack', 2.95]];
  return k.map(([pose, dt]) => ({ t: +(t0 + dt).toFixed(3), pose }));
};
const seqBack = (t0) => { // reverse lunge from the foot reaching back to the top again (2.25 s)
  const k = [['breach', 0], ['btouch', 0.2], ['btop', 0.35], ['b33', 0.7], ['b66', 1.05], ['bbottom', 1.35], ['bsettle', 1.5], ['bbottom', 1.65], ['b50', 2.05], ['btop', 2.4]];
  return k.map(([pose, dt]) => ({ t: +(t0 + dt).toFixed(3), pose }));
};

// Hands clasped in front of the chest (prayer / goblet-style clasp without a weight)
function claspArms(p, opt = {}) {
  const B = require('./b3-legs');
  const q = B.gobletArms(p, Object.assign({ at: [26, 6, 4.5], elbow: [18, -12, 15], tilt: 0.25 }, opt)); delete q.__armCost; return q;
}

module.exports = { NOTE, meta, assemble, scan, finish, clampLimits, setKin, kin, deg, measureOf, armTo, guessOf, mirrorArm, copyArms, trunkFrame, at, unit,
  BAG, MACE, PLATE, sandbagProp, maceProp, plateFaceProp, itemFrame, sandbagGeom, maceGeom, plateFaceGeom, itemProbe,
  lungeSpecs, seqForward, seqBack, claspArms, G };

/* ---------------- both feet planted, heels may rise about the balls of the feet ---------------- */
// As author-standing-calf-raise.js: each foot pivots about a fixed sole point under the ball (14 cm in front of the ankle,
// foot-local); per key the ankle IK target follows the arc about that point and ik handRot carries the heel-up pitch.
// The leg channels are fitted to the IK solution (hips.js fitLeg). Root height by bisection on a knee angle.
function tipFeet({ toe = 8, half = 12, ballLX = 14, pole = null } = {}) {
  const HP = require('./hips');
  const yawOf = (s) => (s === 'r' ? -toe : toe);
  const pd = pole ?? toe + 4, toeDir = (s) => [Math.cos(pd * R.DEG), 0, (s === 'r' ? 1 : -1) * Math.sin(pd * R.DEG)].map((v) => +v.toFixed(4));
  const contacts = ['r', 'l'].map((s) => HP.legC(s, { rot: HP.footQ(0, yawOf(s)), pole: toeDir(s) }));
  const fs = rig.shapes.find((x) => x.id === 'foot_r');
  const BL = [ballLX, fs.c[1] - fs.r[1] * Math.sqrt(1 - ((ballLX - fs.c[0]) / fs.r[0]) ** 2), 0];
  const ANK = { r: [0, L.ANKLE_H, half], l: [0, L.ANKLE_H, -half] };
  const B = { r: V.add(ANK.r, Q.rot(HP.footQ(0, yawOf('r')), BL)), l: V.add(ANK.l, Q.rot(HP.footQ(0, yawOf('l')), BL)) };
  const ankleFor = (s, pitch) => V.sub(B[s], Q.rot(HP.footQ(pitch, yawOf(s)), BL)).map((v) => +v.toFixed(3));
  const st = L.POSES.standing({ stance: half, toeOut: toe }).pose;
  // spec: { root: [x, y, z], pitch, spine: {l5,t12,t6}, heel: deg (both) or { r, l }, arms(p), sc }
  function build(spec) {
    const p = clone(st);
    p.root.pos = spec.root.slice(); p.root.rot = { pitch: spec.pitch || 0, ...(spec.rot || {}) };
    const sp = spec.spine || { l5: 0, t12: 0, t6: 0 };
    Object.assign(p.ch, { spine_l5: { rot: 0, flex: sp.l5, latFlex: sp.lat5 || 0 }, spine_t12: { rot: 0, flex: sp.t12, latFlex: sp.lat12 || 0 }, spine_t6: { rot: 0, flex: sp.t6, latFlex: 0 } });
    const lean = -(spec.pitch || 0) + sp.l5 + sp.t12 + sp.t6;
    p.ch.neck_c7 = { rot: 0, flex: r1(-lean * 0.4) }; p.ch.head_c1 = { rot: 0, flex: r1(-lean * 0.45) };
    p.ik = {};
    for (const s of ['r', 'l']) { const hp = typeof spec.heel === 'object' ? spec.heel[s] : (spec.heel || 0); p.ik[`leg_${s}`] = { target: ankleFor(s, hp), weight: 1, handRot: HP.qArr(HP.footQ(hp, yawOf(s))) }; }
    return p;
  }
  const kneeAt = (spec) => { const W = L.fk(build(spec), contacts); return Math.max(HP.kneeOf(W, 'r'), HP.kneeOf(W, 'l')); };
  const kneeOfSide = (spec, side) => HP.kneeOf(L.fk(build(spec), contacts), side);
  function rootY(spec, knee, side = null) { // knee flexion falls as the pelvis rises
    let a = 20, b = 110;
    for (let i = 0; i < 50; i++) { const y = (a + b) / 2, s2 = clone(spec); s2.root[1] = y; const k = side ? kneeOfSide(s2, side) : kneeAt(s2); if (k > knee) a = y; else b = y; }
    const s2 = clone(spec); s2.root[1] = r1((a + b) / 2); return s2;
  }
  function pose(spec) {
    let p = build(spec);
    if (spec.arms) p = spec.arms(p);
    for (const s of ['r', 'l']) p = HP.fitLeg(p, s, contacts.find((c) => c.id === `leg_${s}`), p.ik[`leg_${s}`].target, { handRot: p.ik[`leg_${s}`].handRot, rot: 0, abd: s === 'r' ? 4 : -4 });
    for (const s of ['r', 'l']) for (const [j, cs] of [[`hip_${s}`, ['flex', 'abd', 'rot']], [`knee_${s}`, ['flex']], [`ankle_${s}`, ['dorsi']]]) for (const c of cs) p.ch[j][c] = Math.round(L.wrap(p.ch[j][c]) * 1e4) / 1e4;
    delete p.__armCost; return p;
  }
  // ball drift over a loop (should stay ~0) and heel lift
  const ballDrift = (W) => Math.max(...['r', 'l'].map((s) => V.len(V.sub(V.add(W[`ankle_${s}`].p, Q.rot(W[`ankle_${s}`].q, BL)), B[s]))));
  return { contacts, build, pose, rootY, kneeAt, ankleFor, B, BL, st, ballDrift, half, toe };
}
// arms reaching forward at shoulder height (lunge.js armsForward), usable on any pose
function armsForward(p) {
  const W = L.fk(p), S = W.shoulder_r.p;
  const q = L.armToTarget(p, [S[0] + L.reach(6) * 0.995, S[1] - 2, S[2] - 2], { flex: 6, wrist: { pron: 0, flex: 0, dev: 0 }, axial: 0, guess: [90, 90, 0] });
  ['shoulder', 'elbow', 'wrist'].forEach((j) => { q.ch[`${j}_l`] = clone(q.ch[`${j}_r`]); });
  q.ch.sc_r = { protract: 8, elevate: 2 }; q.ch.sc_l = { protract: 8, elevate: 2 };
  return q;
}
Object.assign(module.exports, { tipFeet, armsForward });

/* ---------------- supine base (core-b lie) with arms resting on the mat ---------------- */
function supineBase() {
  const C = require('./core-b');
  let b = C.lie({ kneeFlex: 0, spine: { l5: 3, t12: 2, t6: 4 }, pitch: 93 });
  b = C.headDown(b, 0.2);
  b.ch.elbow_r = { flex: 6 }; b.ch.wrist_r = { pron: 0, flex: 0, dev: 0 }; b.ch.shoulder_r = { plane: 0, elev: 12, axial: 0 };
  b = L.solvePose(b, ['ch.shoulder_r.elev', 'ch.shoulder_r.plane'], [(W) => [(Math.min(C.bottomOf(W, 'hand_r'), C.bottomOf(W, 'forearm_r')) - 0.4) * 3], L.obj.reg('ch.shoulder_r.plane', -10, 0.05), L.obj.reg('ch.shoulder_r.elev', 14, 0.02)]).pose;
  mirrorArm(b); b.ch.sc_l = clone(b.ch.sc_r);
  for (const s of ['r', 'l']) { b.ch[`hip_${s}`] = { flex: 0, abd: 2, rot: 0 }; b.ch[`knee_${s}`] = { flex: 3 }; b.ch[`ankle_${s}`] = { dorsi: -20 }; }
  return b;
}
const STAND_DY = (() => { const W = L.fk(L.POSES.standing({ stance: 9, toeOut: 0 }).pose); return W.toe_r.p[1] - W.ankle_r.p[1]; })();
// hook-lying leg: knee bent `knee` degrees, foot flat on the mat
function legHook(p0, s, knee = 95) {
  const C = require('./core-b');
  const p = clone(p0); p.ch[`knee_${s}`] = { flex: knee }; p.ch[`hip_${s}`] = { flex: 50, abd: 2, rot: 0 }; p.ch[`ankle_${s}`] = { dorsi: 0 };
  return L.solvePose(p, [`ch.hip_${s}.flex`, `ch.ankle_${s}.dorsi`], [(W) => [(C.bottomOf(W, `foot_${s}`) - 0.2) * 3, (W[`toe_${s}`].p[1] - W[`ankle_${s}`].p[1] - STAND_DY) * 3]]).pose;
}
// tabletop leg: thigh vertical, shin level (author-dead-bug.js legTable)
function legTable(p0, s, dorsi = -12) {
  const p = clone(p0);
  p.ch[`hip_${s}`] = { flex: 90, abd: 0, rot: 0 }; p.ch[`knee_${s}`] = { flex: 90 }; p.ch[`ankle_${s}`] = { dorsi };
  return L.solvePose(p, [`ch.hip_${s}.flex`, `ch.knee_${s}.flex`], [(W) => [(W[`knee_${s}`].p[0] - W[`hip_${s}`].p[0]) * 2, (W[`ankle_${s}`].p[1] - W[`knee_${s}`].p[1]) * 2]]).pose;
}
// straight leg at `elev` degrees above the mat (thigh-shank line), knee nearly straight
function legLong(p0, s, elev = 45, { knee = 3, dorsi = -15 } = {}) {
  const p = clone(p0); p.ch[`knee_${s}`] = { flex: knee }; p.ch[`ankle_${s}`] = { dorsi }; p.ch[`hip_${s}`] = { flex: elev, abd: 0, rot: 0 };
  return L.solvePose(p, [`ch.hip_${s}.flex`], [(W) => { const d = V.sub(W[`ankle_${s}`].p, W[`hip_${s}`].p); return [(Math.atan2(d[1], d[0]) / R.DEG - elev) * 0.5]; }]).pose;
}
const mixLeg = (a, b, s, f) => { const p = clone(a); for (const j of [`hip_${s}`, `knee_${s}`, `ankle_${s}`]) for (const c in b.ch[j]) p.ch[j][c] = r1(a.ch[j][c] + (b.ch[j][c] - a.ch[j][c]) * f); return p; };
Object.assign(module.exports, { supineBase, legHook, legTable, legLong, mixLeg });
