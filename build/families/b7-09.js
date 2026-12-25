// Batch 7 package b7-09 helpers (kettlebell and band variants).
// Most exercises here are close variants of modules already in the library (another grip, one arm instead of two, a
// kettlebell instead of a dumbbell, a band instead of a bar). For those, the source author or family builder is run with
// L.write intercepted (capture), the captured module is edited (props swapped, a free arm parked, a base changed) and
// re-checked here (floor, planted contacts, joint limits, kettlebell and band clearance), then written under the new id.
// mkMeta writes build/meta/<id>.json from the source meta plus this exercise's own text (name, reference, cues ...).
// Nothing in the source authors or their families is changed.
const fs = require('fs');
const path = require('path');
const L = require('../lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./hips');
const EQ = require('./equip');
const K = require('./b6-12');
const BP = require('./b5-bandpush');

const LISTING = (url) => `${/animated-gifs/.test(url) ? 'Animated GIF' : 'Video'} (movement reference only; the page could not be fetched from the authoring environment, so the movement follows the name and standard coaching)`;
const refOf = (url, title) => ({ source: '', productRef: (url.match(/\/(\d+)-/) || [])[1] || '', title, url, listing: LISTING(url), note: '' });

// Run fn (an author require or a family builder call) with L.write intercepted; return the captured module(s)
function capture(fn) {
  const real = L.write, got = [];
  const log = console.log;
  L.write = (ex) => { got.push(clone(ex)); return `(captured ${ex.exercise.id})`; };
  console.log = () => {};
  const code0 = process.exitCode;
  try { fn(); } finally { L.write = real; console.log = log; }
  if (process.exitCode && !code0) { console.error('  (source author reported a failure; re-checked below)'); process.exitCode = code0; }
  if (!got.length) throw new Error('nothing captured');
  return got[got.length - 1];
}
const runAuthor = (id, env = {}) => capture(() => { Object.assign(process.env, env); require(path.join(__dirname, `../author-${id}.js`)); });

// Meta for a derived exercise: the source meta plus overrides.
// ov: { id, name, url, aliases, exercise: {...shallow}, cues: [text per source cue] | [{phase,text}], mistakes: [[m, fix]],
//       safety: {cautions, modify, regressions, progressions} (replace), muscleNotes, timeline, checks, activation }
function mkMeta(srcId, ov) {
  const src = JSON.parse(fs.readFileSync(path.join(__dirname, `../meta/${srcId}.json`), 'utf8'));
  const m = clone(src), e = m.exercise;
  e.id = ov.id; e.name = ov.name; e.aliases = ov.aliases || [];
  e.reference = refOf(ov.url, ov.name);
  Object.assign(e, ov.exercise || {});
  if (ov.cues) e.cues = ov.cues.map((c, i) => (typeof c === 'string' ? { id: `c${i + 1}`, phase: src.exercise.cues[i].phase, text: c } : { id: `c${i + 1}`, phase: c.phase, text: c.text }));
  if (ov.mistakes) e.mistakes = ov.mistakes.map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix }));
  if (ov.safety) e.safety = Object.assign({}, e.safety, ov.safety);
  if (e.safety && e.safety.cautions && !e.safety.cautions.some((c) => /illustrative/.test(c))) e.safety.cautions.push('Muscle glow colours and activation curves are illustrative, not measured EMG.');
  if (ov.muscleNotes) e.muscleNotes = ov.muscleNotes;
  if (ov.kinematics) e.kinematics = ov.kinematics;
  // the movement reference source entry points at this exercise's own reference
  e.sources = (e.sources || []).filter((s) => s.id !== 'movement-reference');
  e.sources.unshift({ id: 'movement-reference', title: `${ov.name}, ${/animated-gifs/.test(ov.url) ? 'animated GIF' : 'video'} (movement reference)`, url: ov.url });
  for (const k of ['timeline', 'checks', 'activation', 'camera', 'guides', 'props']) if (ov[k]) m[k] = ov[k];
  if (ov.labels) m.timeline = Object.assign({}, m.timeline, { phases: m.timeline.phases.map((p, i) => Object.assign({}, p, ov.labels[i] ? { label: ov.labels[i] } : {})) });
  if (ov.guideLabels) m.guides = (m.guides || []).map((g, i) => Object.assign({}, g, ov.guideLabels[i] ? { label: ov.guideLabels[i] } : {}));
  // one-sided (right authored): drop the left-side muscles from the lists, notes and activation curves
  if (ov.oneSide) {
    const keep = (id) => !/_l$/.test(id);
    for (const k of Object.keys(e.muscles)) e.muscles[k] = e.muscles[k].filter(keep);
    if (e.muscleNotes) e.muscleNotes = Object.fromEntries(Object.entries(e.muscleNotes).filter(([k]) => keep(k)));
    m.activation = Object.fromEntries(Object.entries(m.activation).filter(([k]) => keep(k)));
  }
  if (ov.addMuscles) for (const [k, ids] of Object.entries(ov.addMuscles)) for (const id of ids) { for (const kk of Object.keys(e.muscles)) e.muscles[kk] = e.muscles[kk].filter((x) => x !== id); (e.muscles[k] = e.muscles[k] || []).push(id); }
  if (ov.actScale) for (const [id, f] of Object.entries(ov.actScale)) if (m.activation[id]) m.activation[id] = m.activation[id].map(([t, v]) => [t, +Math.min(1, v * f).toFixed(2)]);
  if (ov.actAdd) Object.assign(m.activation, ov.actAdd);
  fs.writeFileSync(path.join(__dirname, `../meta/${ov.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}
// Put the new meta on a captured module (keeps the captured poses / keyframes / contacts; the measured kinematics rows are
// kept from the capture when the new meta has a row with the same measure name)
function rebase(ex, meta, { keepTimeline = false } = {}) {
  const kin = ex.exercise.kinematics || [];
  ex.exercise = clone(meta.exercise);

  for (const k of ex.exercise.kinematics || []) { const o = kin.find((x) => x.measure === k.measure); if (o && !k.setup && !k.peak) { k.setup = o.setup; k.peak = o.peak; } }
  if (!keepTimeline) ex.timeline = meta.timeline;
  ex.activation = meta.activation; ex.guides = meta.guides; ex.checks = clone(meta.checks); ex.camera = meta.camera;
  return ex;
}
const setKin = (ex, prefix, field, v) => { const k = ex.exercise.kinematics.find((x) => x.measure.startsWith(prefix)); if (k) k[field] = v; };

// Park one arm: copy its channels from pose `from` into every pose
function parkArm(ex, side, from) {
  const src = ex.poses[from];
  for (const p of Object.values(ex.poses)) for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) if (src.ch[`${j}_${side}`]) p.ch[`${j}_${side}`] = clone(src.ch[`${j}_${side}`]);
}
// Set arm channels in every pose
function setArmAll(ex, side, ch) { for (const p of Object.values(ex.poses)) for (const [j, v] of Object.entries(ch)) p.ch[`${j}_${side}`] = clone(v); }

const kb = (side, id, grip = 'handle') => ({ id: id || `kb${side.toUpperCase()}`, kind: 'kettlebell', size: [EQ.KB.width, EQ.KB.bell, EQ.KB.bell], attach: { joint: `wrist_${side}`, grip } });
const kb2 = (id = 'kettlebell') => ({ id, kind: 'kettlebell', size: [EQ.KB.width, EQ.KB.bell, EQ.KB.bell], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'handle' } });

// Free kettlebell (src/gear/b7-09-kbfree.js): a moving prop, hanging from the handle (hang) or past the knuckles, held in
// one hand or passed between the hands by the straighter-elbow rule. Same placement as the plug-in, on the rig.
const kbFree = (id, params) => ({ id, kind: 'kettlebell', center: [0, 0, 0], size: params && params.bell ? [EQ.KB.width - 1, params.bell, params.bell] : [EQ.KB.width, EQ.KB.bell, EQ.KB.bell], params: Object.assign({ free: true, hold: 'r', hang: true }, params) });
const smooth01 = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
const elbowFlexW = (W, s) => 180 - V.angle(V.sub(W[`shoulder_${s}`].p, W[`elbow_${s}`].p), V.sub(W[`wrist_${s}`].p, W[`elbow_${s}`].p));
function freeBellAt(W, P) {
  if (P.hold === 'joint') {
    const J = W[P.joint], hnd = V.add(J.p, Q.rot(J.q, P.offset || [0, 0, 0])), Y = Q.rot(J.q, [0, 1, 0]);
    const B = P.bell || EQ.KB.bell, drop = 6 + B * 0.42, r = (B / 2) * 0.96;
    return { handle: hnd, c: V.sub(hnd, V.scale(Y, drop)), r, w: 1, ax: Q.rot(J.q, [0, 0, 1]) };
  }
  let w = P.hold === 'l' ? 0 : 1;
  if (P.hold === 'pass') w = smooth01(0.5 + (elbowFlexW(W, 'l') - elbowFlexW(W, 'r')) / (P.band || 10));
  const gR = EQ.gripPoint(W, 'r').p, gL = EQ.gripPoint(W, 'l').p, p = V.lerp(gL, gR, w);
  let aR = Q.rot(W.wrist_r.q, [0, 0, 1]), aL = Q.rot(W.wrist_l.q, [0, 0, 1]); if (V.dot(aR, aL) < 0) aL = V.scale(aL, -1);
  const X = V.norm(V.lerp(aL, aR, w));
  let Y;
  if (P.hang !== false) Y = [0, 1, 0];
  else Y = V.scale(V.lerp(Q.rot(W.wrist_l.q, [0, -1, 0]), Q.rot(W.wrist_r.q, [0, -1, 0]), w), -1);
  Y = V.sub(Y, V.scale(X, V.dot(Y, X))); Y = V.len(Y) < 1e-6 ? [0, 1, 0] : V.norm(Y);
  const B = P.bell || EQ.KB.bell, drop = 6 + B * 0.42, r = (B / 2) * 0.96;
  return { handle: p, c: V.sub(p, V.scale(Y, drop)), r, w };
}
function freeBellClear(W, P, skip) {
  const k = freeBellAt(W, P); let best = { d: 1e9 };
  const ids = L.rig.shapes.flatMap((s) => (s.bilateral ? [`${s.id}_r`, `${s.id}_l`] : [s.id]));
  for (const id of ids) { if (skip.test(id)) continue; const d = EQ.pointShape(W, k.c, id) - k.r; if (d < best.d) best = { d, id }; }
  return { k, best };
}

// Lowest point of a box prop's top and a point-in-box test, for bells near benches and boxes
function boxClear(p, r, box) {
  const [cx, cy, cz] = box.center, [sx, sy, sz] = box.size;
  const q = [Math.max(Math.abs(p[0] - cx) - sx / 2, 0), Math.max(Math.max(cy - p[1], p[1] - (cy + sy)), 0), Math.max(Math.abs(p[2] - cz) - sz / 2, 0)];
  const inside = Math.abs(p[0] - cx) <= sx / 2 && p[1] >= cy && p[1] <= cy + sy && Math.abs(p[2] - cz) <= sz / 2;
  return inside ? -r : V.len(q) - r;
}

// Kettlebell / band loop check and gate. kbs: [{ side, two, grip, skip }]; boxes: box props the bells must clear.
function check(ex, { planted = [], kbs = [], boxes = [], bands = false, bandSkip = null, minBand = 0.3, maxJump = 8, minBell = -0.5, extra = [] } = {}) {
  let bell = { floor: 1e9, body: { d: 1e9 }, box: { d: 1e9 } }, w = [1e9, -1e9], band = { d: 1e9 }, jump = { v: 0 }, prevC = null;
  const bandProps = (ex.props || []).filter((p) => p.kind === 'band' && p.attach && (p.anchor || p.anchorJoint));
  const rep = H.loopReport(ex, { planted, probe: (W, pz, t) => {
    const cc = K.CH(pz);
    if (prevC) for (const k in cc) { const d = Math.abs(cc[k] - (prevC[k] ?? cc[k])); if (d > jump.v) jump = { v: +d.toFixed(2), k, t: +t.toFixed(2) }; }
    prevC = cc;
    for (const k of kbs) {
      if (k.free) {
        const fc = freeBellClear(W, k.free, k.skip || (k.free.hold === 'pass' ? /^(hand|thumb|forearm)_/ : new RegExp(`^(hand|thumb|forearm)_${k.free.hold}$`)));
        bell.floor = Math.min(bell.floor, fc.k.c[1] - fc.k.r);
        if (fc.best.d < bell.body.d) bell.body = { d: +fc.best.d.toFixed(2), id: fc.best.id, t: +t.toFixed(2), w: +fc.k.w.toFixed(2) };
        for (const b of boxes) { const d = boxClear(fc.k.c, fc.k.r, b); if (d < bell.box.d) bell.box = { d: +d.toFixed(2), id: b.id, t: +t.toFixed(2) }; }
        if (k.probe) k.probe(W, fc, t);
        continue;
      }
      const o = { two: !!k.two, grip: k.grip || 'handle' }, at = EQ.kettlebellAt(W, k.side || 'r', o);
      bell.floor = Math.min(bell.floor, at.c[1] - at.r);
      const c = EQ.kettlebellClear(W, k.side || 'r', Object.assign({ skip: k.skip || (k.two ? /^(hand|thumb|forearm)_/ : new RegExp(`^(hand|thumb|forearm)_${k.side}$`)) }, o));
      if (c.d < bell.body.d) bell.body = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2), side: k.side };
      for (const b of boxes) { const d = boxClear(at.c, at.r, b); if (d < bell.box.d) bell.box = { d: +d.toFixed(2), id: b.id, t: +t.toFixed(2) }; }
      if (k.two) { const ww = EQ.barAt(W).width; w = [Math.min(w[0], ww), Math.max(w[1], ww)]; }
    }
    if (bands) for (const s of BP.strands(W, bandProps)) {
      const c = EQ.lineClear(W, s.a, s.b, 0.6, { skip: bandSkip || new RegExp(`^(hand|thumb|forearm)_${s.side}$`) });
      if (c.d < band.d) band = { d: +c.d.toFixed(2), id: c.id, strand: s.id, t: +t.toFixed(2) };
    }
  } });
  rep.jump = jump;
  if (kbs.length) { bell.floor = +bell.floor.toFixed(2); rep.bell = bell; if (w[0] < 1e8) rep.gripW = w.map((v) => +v.toFixed(2)); }
  if (bands) rep.band = band;
  const bad = [];
  if (rep.slide > 0.05) bad.push(`planted contact slides ${rep.slide} cm`);
  if (rep.floor < -0.5) bad.push(`below the floor ${rep.floor} (${rep.floorAt})`);
  if (jump.v > maxJump) bad.push(`channel jump ${jump.v} (${jump.k} at ${jump.t}s)`);
  if (kbs.length) { if (bell.floor < 0) bad.push(`kettlebell below the floor ${bell.floor}`); if (bell.body.d < minBell) bad.push(`kettlebell into the body ${JSON.stringify(bell.body)}`); if (bell.box.d < -0.3) bad.push(`kettlebell into ${JSON.stringify(bell.box)}`); }
  if (rep.gripW && rep.gripW[1] - rep.gripW[0] > 1.5) bad.push(`two-hand grip width varies ${rep.gripW}`);
  if (bands && band.d < minBand) bad.push(`band through the body ${JSON.stringify(band)}`);
  const viol = K.limits(ex.poses); if (viol.length) bad.push(`joint limits ${viol.slice(0, 6).join(', ')}`);
  if (rep.kneeR[1] > 150.5 || rep.kneeL[1] > 150.5) bad.push(`knee past 150 ${rep.kneeR} ${rep.kneeL}`);
  for (const e of extra) if (e) bad.push(e);
  // the checks' measure must peak inside its range
  const pk = peakMeasure(ex); rep.peak = pk;
  if (ex.checks && ex.checks.measure && (pk < ex.checks.measure.min || pk > ex.checks.measure.max)) bad.push(`peak ${ex.checks.measure.name} ${pk} outside ${ex.checks.measure.min}-${ex.checks.measure.max}`);
  rep.bad = bad;
  return rep;
}
// peak of the checks measure over the loop (as test/verify.mjs measures it)
function peakMeasure(ex) {
  const ck = ex.checks || {}, m = ck.measure && ck.measure.name; if (!m) return null;
  const tl = R.buildTimeline(ex), W0 = R.evalPose(rig, tl.pose(0), ex.contacts);
  let peak = -1e9;
  for (let i = 0; i <= 400; i++) {
    const pose = tl.pose((i / 400) * tl.duration), W = R.evalPose(rig, pose, ex.contacts); let v;
    if (m === 'kneeFlexion') v = Math.max(R.measures(W).knee, 180 - V.angle(V.sub(W.hip_l.p, W.knee_l.p), V.sub(W.ankle_l.p, W.knee_l.p)));
    else if (m === 'hipFlexion') v = Math.max(pose.ch.hip_r?.flex ?? 0, pose.ch.hip_l?.flex ?? 0);
    else if (m === 'trunkFlexion') v = V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
    else if (m === 'rootTravel') v = V.len(V.sub(W.pelvis.p, W0.pelvis.p));
    else if (m === 'shoulderLineIncl') v = R.measures(W).shoulderLineIncl;
    if (v != null) peak = Math.max(peak, v);
  }
  return +peak.toFixed(1);
}
// Set the checks measure range around the measured peak (min/max given, or +-pad)
function measureRange(ex, meta, { name, pad = 8, min, max } = {}) {
  if (name) ex.checks.measure = { name, min: 0, max: 999 };
  const pk = peakMeasure(ex);
  ex.checks.measure.min = min ?? Math.max(0, Math.floor(pk - pad)); ex.checks.measure.max = max ?? Math.ceil(pk + pad);
  return pk;
}
// write the module, print the report, fail on problems
function finish(ex, rep, label) {
  const ids = new Set(L.rigDef.muscles.flatMap((m) => (m.id === 'core' ? ['core'] : [`${m.id}_r`, `${m.id}_l`])));
  for (const id of [...Object.values(ex.exercise.muscles).flat(), ...Object.keys(ex.activation || {})]) if (!ids.has(id)) rep.bad.push(`unknown muscle ${id}`);
  const f = L.write(ex);
  console.log(`${label}: wrote ${f}\n  ${JSON.stringify(Object.fromEntries(Object.entries(rep).filter(([k]) => k !== 'bad')))}`);
  if (rep.bad.length) { console.error(`FAIL ${ex.exercise.id}: ${rep.bad.join('; ')}`); process.exitCode = 1; }
  return f;
}

module.exports = { kbFree, freeBellAt, freeBellClear, elbowFlexW, refOf, capture, runAuthor, mkMeta, rebase, setKin, parkArm, setArmAll, kb, kb2, boxClear, check, peakMeasure, measureRange, finish, LISTING };

/* ---------------- standing band twist (horizontal), after author-band-twist-up-down.js ---------------- */
// Side-on to a rack upright with the band tied at chest height on the athlete's right; two hands on the handle. Start
// turned toward the anchor, turn away across the body to the left (pelvis yaw over the planted feet plus spine rotation,
// mostly thoracic), pause, return. o: { anchor, yaw, rot, knee, pitch, elev: [start-ish ignored, end elevation deg],
//   side, arm: f => hand distance from the mid-shoulder point (cm), loc0: optional fixed start direction in the trunk
//   frame (default: toward the anchor), label }
function bandTwist(meta, o) {
  const { makeFamily } = require('./lunge');
  const C = require('./eq-cable');
  const B5 = require('./b5-bandcore');
  const F = makeFamily({ toe: 8, half: o.half ?? 18 });
  const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
  const KK = { yaw: o.yaw || [22, -20], rot: o.rot || [36, -38], knee: o.knee || [10, 12], pitch: o.pitch || [-1, -2] };
  const SPLIT = { spine_l5: 0.12, spine_t12: 0.44, spine_t6: 0.44 };
  const GZ = 2.2, lerp = (a, f) => a[0] + (a[1] - a[0]) * f, ease = (f) => f * f * (3 - 2 * f);
  function body(f) {
    const spec = F.rootY({ root: [0, 88, 0], pitch: lerp(KK.pitch, f), rot: { yaw: lerp(KK.yaw, f) }, spine: { l5: 0, t12: 0, t6: 0 }, feet }, lerp(KK.knee, f));
    const p = F.pose(spec), th = lerp(KK.rot, f);
    for (const j of Object.keys(SPLIT)) p.ch[j] = Object.assign({}, p.ch[j], { rot: r1(th * SPLIT[j]) });
    p.ch.neck_c7 = Object.assign({}, p.ch.neck_c7, { rot: r1(-th * 0.15) }); p.ch.head_c1 = Object.assign({}, p.ch.head_c1, { rot: r1(-th * 0.2) });
    p.ch.sc_r = { protract: o.protract ?? 6, elevate: 1 }; p.ch.sc_l = { protract: o.protract ?? 6, elevate: 1 };
    return p;
  }
  const A = o.anchor, midOf = (W) => V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
  const W0b = F.fk(body(0)), LOC0 = o.loc0 ? V.norm(o.loc0) : Q.rot(Q.conj(W0b.spine_t6.q), V.norm(V.sub(A, midOf(W0b))));
  const e1 = o.elev * Math.PI / 180, LOC1 = V.norm([Math.cos(e1), Math.sin(e1), (o.side || 0)]);
  const spec = (f) => (W, mirrored) => {
    const fr = W.spine_t6.q, u = V.norm(V.lerp(LOC0, LOC1, ease(f))), loc = mirrored ? [u[0], u[1], -u[2]] : u;
    const dirW = Q.rot(fr, loc), up = Q.rot(fr, [0, 1, 0]), ax = V.norm(V.sub(up, V.scale(dirW, V.dot(up, dirW))));
    return { grip: V.add(V.add(midOf(W), V.scale(dirW, o.arm(f))), Q.rot(fr, [0, 0, GZ])), axis: ax, palm: Q.rot(fr, [0, 0, -1]), wPalm: 1.5,
      guess: o.guess ? o.guess(f, u) : { plane: 80, elev: 90 + Math.asin(u[1]) * 180 / Math.PI, axial: 10, pron: 30, flex: 10 } };
  };
  const FR = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], poses = {}, err = {};
  FR.forEach((f, i) => {
    let p = body(f);
    p = B5.armSide(p, F.contacts, 'r', spec(f)); const e = p.__err;
    p = B5.armSide(p, F.contacts, 'l', spec(f)); err[`k${i}`] = [+e.grip.toFixed(2), +p.__err.grip.toFixed(2)]; delete p.__err;
    poses[`k${i}`] = p;
  });
  poses.low = clone(poses[`k${FR.length - 1}`]);
  const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), Dd = meta.timeline.duration, ks = FR.map((_, i) => `k${i}`);
  const seg = (t0, t1, names) => names.map((n, i) => ({ t: +(t0 + ((t1 - t0) * i) / (names.length - 1)).toFixed(3), pose: n }));
  const keyframes = [{ t: 0, pose: 'k0' }, ...seg(ph.chop.start, ph.chop.end, ks), { t: ph.hold.end, pose: 'low' }, ...seg(ph.return.start, ph.return.end, ks.slice().reverse()).slice(1), { t: Dd, pose: 'k0' }];
  const W0 = F.fk(poses.k0);
  const rk = B5.uprightX(A[0], A[2], { toward: -1, hookY: 120 });
  const ex = H.module_(meta, F.contacts, poses, keyframes);
  ex.props = [rk.prop, B5.band('band', { joint: 'wrist_r', with: 'wrist_l' }, rk.anchor(A[1]))];
  const Wl = F.fk(poses.low), set = H.setKin(ex), rot = (c) => c.spine_l5.rot + c.spine_t12.rot + c.spine_t6.rot, g0 = EQ.barAt(W0).c, gl = EQ.barAt(Wl).c;
  set('Trunk rotation', 'setup', `Turned ${B5.deg(KK.yaw[0] + rot(poses.k0.ch))} toward the anchor (pelvis ${B5.deg(KK.yaw[0])}, spine ${B5.deg(rot(poses.k0.ch))})`);
  set('Trunk rotation', 'peak', `Turned ${B5.deg(-(KK.yaw[1] + rot(poses.low.ch)))} away (pelvis ${B5.deg(-KK.yaw[1])}, spine ${B5.deg(-rot(poses.low.ch))})`);
  set('Hand path', 'setup', `Hands at ${Math.round(g0[1])} cm toward the anchor (band tied ${Math.round(A[1])} cm high, ${A[2]} cm to the side)`); set('Hand path', 'peak', `Turned away: hands at ${Math.round(gl[1])} cm, ${Math.round(-gl[2])} cm left of the midline`);
  set('Knee flexion', 'setup', B5.deg(H.kneeOf(W0, 'r'))); set('Knee flexion', 'peak', B5.deg(H.kneeOf(Wl, 'r')));
  set('Elbow flexion', 'setup', B5.deg(C.elbowAng(W0))); set('Elbow flexion', 'peak', B5.deg(C.elbowAng(Wl)));
  return { ex, err, poses, F };
}
module.exports.bandTwist = bandTwist;
