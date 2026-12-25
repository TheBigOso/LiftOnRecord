// Batch 7 package b7-15 helpers (mostly dumbbell lower body, arms and core). Meta comes from a compact spec through
// build/families/g3-meta.js (sources copied by id from metas already in the repo); the author then measures the loop
// and sets the check range from the animation. Shared helpers are imported, never edited.
const fs = require('fs');
const path = require('path');
const L = require('../lib');
const { R, V, rig, r1, clone } = L;
const G = require('./g3-meta');

const NOTE = 'Reference used only to identify the movement. This rig, model and animation are original.';
const COMMON_CAUTIONS = ['Stop if sharp pain, numbness or giving-way occurs.', 'Choose a dumbbell load you can control for every rep; the load is user-chosen.'];

// spec as g3-meta.build, with `url` instead of `ref` (product number taken from the URL; page not readable here)
function meta(spec) {
  const s = Object.assign({}, spec);
  const num = (s.url.match(/videos\/(\d+)-/) || [])[1];
  s.ref = [num, s.url, s.name, false];
  s.safety = Object.assign({}, s.safety || {});
  s.safety.cautions = [...(s.safety.cautions || []), ...COMMON_CAUTIONS.filter((c) => !(s.safety.cautions || []).includes(c))];
  const m = G.build(s);

  return m;
}

// Exercise module from meta + animation parts
function assemble(m, { contacts, poses, keyframes, props }) {
  for (const k in poses) { delete poses[k].__armCost; delete poses[k].__err; }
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
// Whole-loop verify-style scan: peak measure, floor, planted slide, still drift, leg limits, channel limits
function scan(ex, n = 800) {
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
  }
  const viol = [];
  for (const [name, p] of Object.entries(ex.poses)) for (const j in p.ch) { const lim = rig.byId[j] && rig.byId[j].limits; if (!lim) continue; for (const c in p.ch[j]) if (lim[c] && (p.ch[j][c] < lim[c][0] - 0.5 || p.ch[j][c] > lim[c][1] + 0.5)) viol.push(`${name}.${j}.${c}=${p.ch[j][c]}`); }
  return { peak: +peak.toFixed(1), floor: +floor.toFixed(2), floorAt, slide: +slide.toFixed(3), drift: +drift.toFixed(3), legViol: [...legViol].slice(0, 4), viol: viol.slice(0, 6) };
}

// Set the measure range around the animated peak, write the module and its meta, report, and fail on verify-type problems
function finish(ex, m, { pad = 6, label, extra = {}, fails = [] } = {}) {
  const s0 = scan(ex);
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
const setKin = (ex, prefix, field, v) => { const k = ex.exercise.kinematics.find((x) => x.measure.startsWith(prefix)); if (k) k[field] = v; };
// fill several kinematics rows: { prefix: [setup, peak] }
const kin = (ex, rows) => { for (const [p, [a, b]] of Object.entries(rows)) { setKin(ex, p, 'setup', a); setKin(ex, p, 'peak', b); } };

// copy one arm's channels (and scapula) from pose a into pose b
const copyArm = (to, from, s) => { for (const j of ['sc', 'shoulder', 'elbow', 'wrist']) if (from.ch[`${j}_${s}`]) to.ch[`${j}_${s}`] = clone(from.ch[`${j}_${s}`]); return to; };
// a new pose: base with arm channels of each side taken from the given poses ({ r: poseR, l: poseL })
const withArms = (base, arms) => { const p = clone(base); for (const s of ['r', 'l']) if (arms[s]) copyArm(p, arms[s], s); return p; };

// Right-arm solve (b4-squats2 armSolve): wrist target (world), optional palm normal / thumb axis / elbow target (world).
// guess: { plane, elev, axial, flex, pron, wflex, wdev } (also used to unwrap angles for keyframe continuity).
const K = require('./b4-squats2');
const SEEDS = [{ plane: 90, elev: 20, axial: 0, flex: 10, pron: 90 }, { plane: 60, elev: 40, axial: -40, flex: 30, pron: 60 }, { plane: 20, elev: 30, axial: 40, flex: 60, pron: 120 },
  { plane: 100, elev: 90, axial: -80, flex: 20, pron: 150 }, { plane: 40, elev: 70, axial: 20, flex: 90, pron: 30 }];
const toMap = (g) => ({ 'ch.shoulder_r.plane': g.plane, 'ch.shoulder_r.elev': g.elev, 'ch.shoulder_r.axial': g.axial, 'ch.elbow_r.flex': g.flex, 'ch.wrist_r.pron': g.pron, 'ch.wrist_r.flex': g.wflex || 0, 'ch.wrist_r.dev': g.wdev || 0 });
const guessOf = (q, s = 'r') => ({ plane: q.ch[`shoulder_${s}`].plane, elev: q.ch[`shoulder_${s}`].elev, axial: q.ch[`shoulder_${s}`].axial, flex: q.ch[`elbow_${s}`].flex, pron: q.ch[`wrist_${s}`].pron, wflex: q.ch[`wrist_${s}`].flex, wdev: q.ch[`wrist_${s}`].dev });
function armTo(pose, spec, guess) {
  const g = guess || SEEDS[0];
  const seeds = (spec.noSeeds ? [] : SEEDS).map(toMap);
  const q = K.armSolve(pose, { wrist: spec.wrist, elbow: spec.elbow, wElbow: spec.wElbow, palm: spec.palm, wPalm: spec.wPalm, axis: spec.thumb, wAxis: spec.wThumb, extra: spec.extra, seeds }, toMap(g));
  return q;
}
// Left-arm solve: mirror the pose, solve the right arm for the mirrored targets, copy the channels back to the left
const mz = (v) => v && [v[0], v[1], -v[2]];
function armToL(pose, spec, guess) {
  const mp = K.mirrorPose(pose);
  const q = armTo(mp, Object.assign({}, spec, { wrist: mz(spec.wrist), elbow: mz(spec.elbow), palm: mz(spec.palm), thumb: mz(spec.thumb) }), guess);
  const out = clone(pose);
  for (const j of ['shoulder', 'elbow', 'wrist']) out.ch[`${j}_l`] = clone(q.ch[`${j}_r`]);
  if (q.ch.sc_r) out.ch.sc_l = clone(q.ch.sc_r);
  out.__err = q.__err;
  return out;
}
const mirrorRL = (q) => { for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) if (q.ch[`${j}_r`]) q.ch[`${j}_l`] = clone(q.ch[`${j}_r`]); return q; };

module.exports = { armTo, armToL, guessOf, mirrorRL, SEEDS, NOTE, meta, assemble, scan, finish, setKin, kin, copyArm, withArms, measureOf, G };
