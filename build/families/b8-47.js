// Batch 8 package b8-47 (dumbbell shoulders, lunges, forearms, twists): helpers shared by the b8-47 authors.
//  - derive(spec): writes build/meta/<id>.json from the meta of the closest existing module (same author engine, so the
//    kinematics rows, timeline and activation curves line up), then rewrites the names, reference, cues, mistakes and
//    anything else that differs. Returns the meta object. movement reference links are movement references only.
// 
//  - retime(meta, phases): new phase list (ids, labels, ends, breath, cues), activation remapped piecewise by phase index
//    (same phase count) or rebuilt from per-phase effort levels.
const fs = require('fs'), path = require('path');
const META = path.join(__dirname, '../meta');
const clone = (o) => JSON.parse(JSON.stringify(o));
const listing = (url) => `${/animated-gifs/.test(url) ? 'Animated GIF' : 'Video'} (movement reference only; the page could not be fetched from the authoring environment, so the data sheet was not read; the movement is taken from the exercise name and standard coaching practice)`;

function bilateralize(m) {
  const e = m.exercise, mus = e.muscles;
  for (const k of Object.keys(mus)) { const out = []; for (const id of mus[k]) { out.push(id); if (/_r$/.test(id)) { const l = id.replace(/_r$/, '_l'); if (!mus[k].includes(l)) out.push(l); } } mus[k] = [...new Set(out)]; }
  for (const id of Object.keys(m.activation)) if (/_r$/.test(id)) { const l = id.replace(/_r$/, '_l'); if (!m.activation[l]) m.activation[l] = clone(m.activation[id]); }
  e.laterality = 'Bilateral'; e.authoredSide = 'bilateral';
}

// phases: [[id, label, dur, breath, cue, effort 0..1]]; activation from the base's per-muscle min/max scaled by effort
function rephase(m, phases) {
  let t = 0;
  const ph = phases.map(([id, label, dur, breath, cue], i) => { const p = { id, label, start: +t.toFixed(2), end: +(t + dur).toFixed(2), breath, cue: `c${i + 1}` }; t += dur; return p; });
  m.timeline.phases = ph; m.timeline.duration = +t.toFixed(2);
  m.exercise.cues = phases.map((p, i) => ({ id: `c${i + 1}`, phase: p[0], text: p[4] }));
  const eff = phases.map((p) => p[5] ?? 0.5), e0 = eff[eff.length - 1];
  for (const id of Object.keys(m.activation)) {
    const vs = m.activation[id].map((k) => k[1]), lo = Math.min(...vs), hi = Math.max(...vs), k = (e) => +(lo + (hi - lo) * e).toFixed(3);
    const out = [[0, k(e0)]];
    ph.forEach((p, i) => { const prev = i ? eff[i - 1] : e0; if (p.end - p.start > 0.8) out.push([+((p.start + p.end) / 2).toFixed(2), k((prev + eff[i]) / 2)]); out.push([p.end, k(eff[i])]); });
    m.activation[id] = out.filter((q, i, a) => i === 0 || q[0] > a[i - 1][0]);
  }
  for (const g of m.guides || []) { if (g.from != null) { const w = ph.find((p) => p.id === (phases.find((q) => q[6] === 'path') || [ph[1].id])[0]) || ph[1]; g.from = w.start; g.to = w.end; } }
}

function derive(s) {
  const m = clone(require(`../meta/${s.base}.json`)), e = m.exercise;
  if (s.bilateral) bilateralize(m);
  const productRef = (s.url.match(/\/(\d+)-/) || [])[1];
  e.id = s.id; e.name = s.name; e.aliases = s.aliases;
  e.reference = { source: '', productRef, title: s.name, url: s.url, listing: listing(s.url), note: '' };
  const gv = { id: 'movement-reference', title: `${s.name}, ${/animated-gifs/.test(s.url) ? 'animated GIF' : 'video'} (movement reference)`, url: s.url };
  e.sources = [gv, ...(e.sources || []).filter((x) => x.id !== 'movement-reference')];
  if (s.sources) { const SRC = require('./b7-05').SRC, old = Object.fromEntries(e.sources.map((x) => [x.id, x])); e.sources = [gv, ...s.sources.map((id) => old[id] || (SRC[id] ? { id, title: SRC[id].title, url: SRC[id].url } : (() => { throw new Error(`${s.id}: unknown source ${id}`); })()))]; }
  for (const k of ['equipment', 'bodyPart', 'secondaryBodyParts', 'difficulty', 'mechanics', 'plane', 'laterality', 'authoredSide', 'breathing']) if (s[k] !== undefined) e[k] = s[k];
  if (s.phases) rephase(m, s.phases);
  else if (s.cues) e.cues.forEach((c, i) => { if (s.cues[i]) c.text = s.cues[i]; });
  if (s.phaseLabels) m.timeline.phases.forEach((p, i) => { if (s.phaseLabels[i]) p.label = s.phaseLabels[i]; });
  if (s.mistakes) e.mistakes = s.mistakes.map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix }));
  if (s.prescription) Object.assign(e.prescription, s.prescription);
  if (s.safety) for (const k of Object.keys(s.safety)) e.safety[k] = s.safety[k];
  if (s.muscles) Object.assign(e.muscles, s.muscles);
  if (s.act) for (const [id, lv] of Object.entries(s.act)) { const src = m.activation[id] || Object.values(m.activation)[0]; const vs = src.map((k) => k[1]), lo = Math.min(...vs), hi = Math.max(...vs); m.activation[id] = src.map(([t, v]) => [t, +(lv[0] + (lv[1] - lv[0]) * (hi > lo ? (v - lo) / (hi - lo) : 0)).toFixed(3)]); }
  if (s.kin) for (const [meas, v] of Object.entries(s.kin)) { const row = e.kinematics.find((k) => k.measure === meas); if (row) Object.assign(row, v); else e.kinematics.push(Object.assign({ measure: meas, setup: '', peak: '', norm: '', sources: [] }, v)); }
  if (s.dropKin) e.kinematics = e.kinematics.filter((k) => !s.dropKin.includes(k.measure));
  for (const k of e.kinematics) { k.setup = ''; k.peak = ''; }
  if (s.notes) Object.assign(e.muscleNotes = e.muscleNotes || {}, s.notes);
  const all = new Set(Object.values(e.muscles).flat());
  if (e.muscleNotes) for (const k of Object.keys(e.muscleNotes)) if (!all.has(k)) delete e.muscleNotes[k];
  for (const id of Object.keys(m.activation)) if (!all.has(id)) delete m.activation[id];
  for (const id of all) if (!m.activation[id]) throw new Error(`${s.id}: no activation for ${id}`);
  if (s.checks) Object.assign(m.checks, s.checks);
  if (s.guides !== undefined) m.guides = s.guides;
  if (s.camera) m.camera = s.camera;
  if (s.edit) s.edit(m);
  if (s.replace) { const keep = { reference: e.reference, sources: e.sources }; let txt = JSON.stringify(Object.assign({}, m.exercise, { reference: null, sources: null })); for (const [a, b] of s.replace) txt = txt.replace(a, b); m.exercise = Object.assign(JSON.parse(txt), keep); }
  const txt = JSON.stringify(require('../clean-meta')(m), null, 1);
  if (txt.includes(String.fromCharCode(0xa7))) throw new Error(`section symbol in ${s.id}`);
  fs.writeFileSync(path.join(META, `${s.id}.json`), txt + '\n');
  return m;
}

module.exports = { derive, bilateralize, rephase, listing, clone };

/* ---------------- side-lying forearm rotation with a one-end-loaded dumbbell ---------------- */
// Lying on the left side (b6-06 sideLie), the right upper arm along the side of the trunk, elbow 90 degrees, the forearm
// pointing forward a little above horizontal (PHI degrees). The arm is solved once (b6-06 rotKeys at PHI); only the wrist
// pronation channel moves, from `from` to `to` degrees relative to the solved palm-toward-the-head (supinated) value. The
// dumbbell is held off-centre (attach.offset along the handle) so the long, loaded end hangs below the hand at the start.
function lyingRotation(meta, { from, to, end = 'pinkie', phi = 25, size = [24, 9, 9], shift = 7, label, rowText }) {
  const L = require('../lib'), { V, Q, r1, clone: cl } = L;
  const H = require('./hips'), K = require('./b4-shoulders3'), G = require('./b6-06');
  const side = G.sideLie(), base = side.pose;
  base.ch.sc_r = { protract: 0, elevate: 0 };
  const W0 = L.fk(base);
  const down = V.norm(V.sub(W0.pelvis.p, W0.neck_c7.p)), fwd = Q.rot(W0.spine_t6.q, [1, 0, 0]);
  const uaDir = V.norm(V.add(down, V.scale([0, 1, 0], 0.32)));
  const E = V.add(W0.shoulder_r.p, V.scale(uaDir, L.UA - 0.05));
  const f0 = V.norm(V.sub(fwd, V.scale(uaDir, V.dot(fwd, uaDir))));
  let s0 = V.norm(V.cross(uaDir, f0)); if (s0[1] < 0) s0 = V.scale(s0, -1);
  const D2R = Math.PI / 180, toHead = V.scale(uaDir, -1);
  const d = (ph) => V.add(V.scale(f0, Math.cos(ph * D2R)), V.scale(s0, Math.sin(ph * D2R)));
  const palm = () => toHead;
  const rk = G.rotKeys(base, E, d, palm, phi, [phi], { guess: { plane: 10, elev: 20, axial: 0, flex: 90, pron: 90 } });
  const arm = rk.poses.r0, P0 = arm.ch.wrist_r.pron;
  const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], poses = {};
  FS.forEach((f, i) => { const q = cl(arm); q.ch.wrist_r = Object.assign({}, q.ch.wrist_r, { pron: r1(P0 + from + (to - from) * f) }); poses[`r${i}`] = q; });
  const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
  const up = G.easeTimes(FS.slice(1), ph.rotate.start, ph.rotate.end), dn = G.easeTimes(FS.slice(1), ph.lower.start, ph.lower.end);
  const keyframes = [{ t: 0, pose: 'r0' }, { t: ph.rotate.start, pose: 'r0' }, ...up.map((t, i) => ({ t, pose: `r${i + 1}` })), { t: ph.lower.start, pose: 'r5' }, ...dn.map((t, i) => ({ t, pose: `r${4 - i}` })), { t: D, pose: 'r0' }];
  const ex = H.module_(meta, [], poses, keyframes);
  const offset = [7.2, 2.2, end === 'pinkie' ? shift : -shift];
  ex.props = [{ id: 'dbR', kind: 'dumbbell', size, attach: { joint: 'wrist_r', grip: 'handle', offset } }];
  const held = [{ side: 'r', grip: 'handle', size, offset }];
  const rep = K.scanHeld(ex, held, { planted: [] });
  const Wa = L.fk(poses.r0), Wb = L.fk(poses.r5), set = H.setKin(ex), dg = G.deg;
  set(rowText[0], 'setup', rowText[1](from)); set(rowText[0], 'peak', rowText[2](to, Math.abs(to - from)));
  set('Elbow position', 'setup', `Elbow ${dg(K.elbowAng(Wa))}, upper arm along the side of the trunk, forearm ${dg(phi)} above horizontal, pointing forward`); set('Elbow position', 'peak', 'Unchanged (only the forearm turns)');
  set('Body position', 'setup', `On the left side, hips ${dg(base.ch.hip_l.flex)}, knees ${dg(base.ch.knee_l.flex)}, left hand under the head`); set('Body position', 'peak', 'Unchanged');
  set('Tempo', 'setup', 'Pause 0.6 s'); set('Tempo', 'peak', `${r1(ph.rotate.end - ph.rotate.start)} s up, ${r1(ph.lower.start - ph.rotate.end)} s hold, ${r1(ph.lower.end - ph.lower.start)} s down`);
  console.log(`${label}: wrote ${L.write(ex)}\n  ${JSON.stringify({ err: rk.err, P0, arm: arm.ch.shoulder_r, ...rep })}`);
  G.fail(meta.exercise.id, [rep.floor < -0.5 && 'below floor', rep.clear.d < 0 && `dumbbell clearance ${JSON.stringify(rep.clear)}`, rep.dbFloor < 0 && `dumbbell below floor ${rep.dbFloor}`, rep.jump.v > 30 && 'channel jump', ...G.limits(poses)]);
  return { ex, rep };
}
module.exports.lyingRotation = lyingRotation;

/* ---------------- standing (or seated) two-arm dumbbell raise sequences (b7-14 chain) ---------------- */
// segs: [[phaseId, [key, ...]], ...]; key: [plane, elev, flex = 12] (straight-ish arm, palm facing the way the arm comes
// back down) or an object passed to b7-14 armKey as is ({ wrist, hint, palm } / { ua, fa, palm }). The first key of the
// first segment is the start pose. Returns { ex, poses, err, base }; the author fills kinematics and calls finish.
const palmFor = (elev, plane) => { const e = elev * Math.PI / 180, p = plane * Math.PI / 180; return [-Math.cos(e) * Math.sin(p), -Math.sin(e), -Math.cos(e) * Math.cos(p)]; };
function raiseSeq(meta, segs, { base, guess, scOf } = {}) {
  const L = require('../lib'), { r1 } = L, H = require('./hips'), F = require('./b3-shoulders'), B = require('./b7-14');
  const bs = base || F.standing({ stance: 12, knee: 6 });
  const sc = scOf || ((elev) => ({ protract: r1(2 + 4 * Math.min(1, elev / 90)), elevate: r1(Math.max(0, elev - 30) * 0.12) }));
  const keys = [], seq = [];
  let n = 0;
  const mk = (k) => { const name = `k${n++}`; if (Array.isArray(k)) { const [plane, elev, flex = 12] = k; keys.push({ name, dir: B.dirOf(plane, elev), flex, palm: k[3] || palmFor(elev, plane), sc: sc(elev), wHand: 4 }); } else keys.push(Object.assign({ name }, k)); return name; };
  for (const [id, ks] of segs) seq.push([id, ks.map(mk)]);
  const first = seq[0][1][0];
  seq[0][1] = seq[0][1].slice(1);
  const { poses, err } = B.chain(bs.pose, bs.contacts, keys, { guess: guess || { plane: 60, elev: 20, axial: -40, flex: 12, pron: 120 } });
  const kf = B.seqFrames(meta, seq, first);
  const ex = H.module_(meta, bs.contacts, poses, kf);
  ex.props = [B.dbProp('r'), B.dbProp('l')];
  return { ex, poses, err, base: bs, kf };
}
module.exports.raiseSeq = raiseSeq; module.exports.palmFor = palmFor;

/* ---------------- W press (seated on the 85-degree bench or standing) ---------------- */
// Start in a W: elbows bent and tucked down and out (upper arms about W_ELEV degrees from the trunk, a little in front of
// the frontal plane), forearms vertical, dumbbells beside the ears, palms forward. Press up and slightly in to nearly
// straight arms overhead (palms forward), lower back to the W. Same arm solve as the seated Arnold press author.
function wPress(meta, { seated = true, wElev = 60, wPlane = 18, label }) {
  const L = require('../lib'), { V, r1, clone: cl } = L, H = require('./hips'), F = require('./b3-shoulders');
  const base = seated ? F.seated({ angle: 85 }) : F.standing({ stance: 12, knee: 6 });
  const D2R = Math.PI / 180, ss = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
  function targets(f, Sh) {
    const plane = (wPlane + 8 * f) * D2R, elev = (wElev + (160 - wElev) * f) * D2R;
    const dir = [Math.sin(elev) * Math.sin(plane), -Math.cos(elev), Math.sin(elev) * Math.cos(plane)];
    const e = V.add(Sh, V.scale(dir, L.UA)), wLow = V.add(e, [0.5, L.FA * 0.995, -1.5]);
    const reach = L.reach(10), wTop = V.add(Sh, [2, Math.sqrt(reach * reach - 4 - 9), 3]);
    const k = ss((f - 0.35) / 0.65), wrist = V.add(V.scale(wLow, 1 - k), V.scale(wTop, k));
    return { wrist, hint: dir, palm: V.norm([1, 0.15 * f, -0.12]) };
  }
  function poseAt(f, guess) {
    const p = cl(base.pose);
    p.ch.sc_r = { protract: r1(2 + 2 * f), elevate: r1(-2 + 14 * f * f) };
    const Sh = L.fk(p, base.contacts).shoulder_r.p, tg = targets(f, Sh), elbow = F.elbowFor(Sh, tg.wrist, tg.hint);
    return F.solveArm(p, { wrist: tg.wrist, elbow, palm: tg.palm, wPalm: 4, wristFlex: -5, guess });
  }
  const keysF = { start: 0, a20: 0.2, a40: 0.4, a60: 0.6, a80: 0.8, top: 1 };
  const poses = {}, err = {};
  let g = { plane: 20, elev: 45, axial: 60, flex: 110, pron: 120 };
  for (const [name, f] of Object.entries(keysF)) { const q = poseAt(f, g); err[name] = q.__err; g = F.armGuess(q); poses[name] = F.mirrorArm(q); }
  poses.topHold = cl(poses.top); poses.topHold.ch.elbow_r.flex = poses.topHold.ch.elbow_l.flex = r1(poses.top.ch.elbow_r.flex + 2);
  const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
  const up = ['a20', 'a40', 'a60', 'a80', 'top'], G = require('./b6-06');
  const tu = G.easeTimes([0.2, 0.4, 0.6, 0.8, 1], ph.press.start, ph.press.end), td = G.easeTimes([0.2, 0.4, 0.6, 0.8, 1], ph.lower.start, ph.lower.end);
  const keyframes = [{ t: 0, pose: 'start' }, { t: ph.press.start, pose: 'start' }, ...up.map((n, i) => ({ t: tu[i], pose: n })), { t: ph.lower.start, pose: 'topHold' }, ...['a80', 'a60', 'a40', 'a20', 'start'].map((n, i) => ({ t: td[i], pose: n })), { t: D, pose: 'start' }];
  const ex = H.module_(meta, base.contacts, poses, keyframes);
  ex.props = seated ? [base.bench.prop, ...cl(F.DUMBBELLS)] : cl(F.DUMBBELLS);
  const rep = seated ? F.scan(ex, { pad: base.bench, box: { center: base.bench.prop.center, size: base.bench.prop.size } }) : F.scan(ex);
  F.gate(meta.exercise.id, rep);
  const Ws = L.fk(poses.start, base.contacts), Wt = L.fk(poses.top, base.contacts);
  const elbowAng = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p));
  const humElev = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
  const planeDeg = (W) => { const u = V.sub(W.elbow_r.p, W.shoulder_r.p); return Math.atan2(u[0], u[2]) * 180 / Math.PI; };
  const set = H.setKin(ex);
  set('Start position (W)', 'setup', `Elbows ≈${Math.round(humElev(Ws))}° from the trunk, ${Math.round(Ws.shoulder_r.p[1] - Ws.elbow_r.p[1])} cm below shoulder height; dumbbells ${Math.round(Ws.wrist_r.p[1] - Ws.shoulder_r.p[1])} cm above the shoulders, palms forward`); set('Start position (W)', 'peak', 'Back to the W after each rep');
  set('Shoulder elevation', 'setup', `≈${Math.round(humElev(Ws))}° (upper arm vs trunk)`); set('Shoulder elevation', 'peak', `≈${Math.round(humElev(Wt))}°`);
  set('Plane of elevation', 'setup', `elbows ≈${Math.round(planeDeg(Ws))}° in front of the frontal plane`); set('Plane of elevation', 'peak', `≈${Math.round(planeDeg(Wt))}°`);
  set('Elbow flexion', 'setup', `≈${Math.round(elbowAng(Ws))}°`); set('Elbow flexion', 'peak', `≈${Math.round(elbowAng(Wt))}°`);
  set('Tempo', 'setup', `Pause ${r1(ph.press.start)} s in the W`); set('Tempo', 'peak', `${r1(ph.press.end - ph.press.start)} s up, ${r1(ph.lower.start - ph.press.end)} s at the top, ${r1(ph.lower.end - ph.lower.start)} s down`);
  if (!seated) { const tf = V.angle(V.sub(Ws.neck_c7.p, Ws.pelvis.p), [0, 1, 0]); ex.checks.measure = { name: 'trunkFlexion', min: 0, max: Math.ceil(tf + 8) }; }
  console.log(`${label}: wrote ${L.write(ex)}\n  ${JSON.stringify({ err, ...rep })}`);
  return { ex, rep };
}
module.exports.wPress = wPress;
const WN = {
  ant_deltoid: 'Front of the shoulder: drives the press from the W to overhead (pressing gave the highest anterior deltoid activity among tested exercises, Campos 2020; no EMG study of the W press itself was found).',
  lat_deltoid: 'Side of the shoulder: works throughout, with the elbows out to the sides in the W (clinical opinion; medial deltoid is high in pressing, Campos 2020).',
  triceps: 'Straighten the elbow from the W to the top.',
  pec: 'The clavicular fibres help a little early in the press (clinical opinion).',
  upper_traps: 'Upward rotation and elevation of the shoulder blade overhead.',
  serratus: 'Upward rotation of the shoulder blade so the arms can finish overhead.',
  infraspinatus: 'Rotator cuff: holds the upper arm turned out in the W with the palms forward.',
  post_deltoid: 'Steadies the shoulder with the elbows drawn down and back in the W.',
};
const W_NOTES = Object.fromEntries(Object.entries(WN).flatMap(([k, v]) => [[`${k}_r`, v], [`${k}_l`, v]]));
const W_KIN = {
  'Shoulder elevation (humerus)': { norm: 'From about 55-65 degrees in the W to about 160-170 degrees overhead (clinical opinion; overhead pressing, Saeterbakken and Fimland 2013).', sources: ['saeterbakken2013'] },
  'Plane of elevation': { norm: 'Elbows a little in front of the frontal plane (about 15-30 degrees) throughout (clinical opinion).', sources: [] },
  'Elbow flexion': { norm: 'About 110-130 degrees in the W to nearly straight at the top (clinical opinion).', sources: [] },
  'Tempo': { norm: 'About 1.6 s up, controlled 2 s down (clinical opinion).', sources: [] },
  'Start position (W)': { norm: 'Elbows tucked down and out below shoulder height, about 55-65 degrees from the trunk, forearms vertical, palms forward (clinical opinion).', sources: [] },
};
module.exports.W_NOTES = W_NOTES; module.exports.W_KIN = W_KIN;
