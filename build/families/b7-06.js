// Batch 7 package b7-06 (mostly cable shoulder, triceps and leg work): a compact meta writer on build/families/g3-meta.js
// and a key / timeline / loop-check engine on eq-cable.js, equip.js and hips.js, without changing any of them.
//  - writeMeta(spec): builds build/meta/<id>.json from a compact spec.
// Sources are
//    copied by id from the meta files already in the repo.
//  - setArm / armC: arm channels set directly (plane, elev, axial, elbow flex, pron, wrist flex / dev, shoulder girdle).
//  - seq(poseAt, n): key poses at f = 0 .. 1 (start .. peak); assemble(): the loop from the meta's five phases (setup at
//    the start pose, eased concentric keys, hold at the peak, eased eccentric keys back, reset).
//  - check(): floor, planted feet, channel jumps, cable lines clear of the body, held items clear of the body, the
//    measure inside its range (b6-08 measurePeak, the verify formula), joint limits.
//  - props: towers, D-handles, a wrist cuff (the gear-pack ankle-strap cuff body-mounted on the forearm), bars, rope.
const fs = require('fs');
const path = require('path');
const L = require('../lib');
const { V, R, r1, clone } = L;
const H = require('./hips');
const EQ = require('./equip');
const C = require('./eq-cable');
const G3M = require('./g3-meta');
const X8 = require('./b6-08');
const GA = require('./gear-attach');

const META = path.join(__dirname, '../meta');

/* ---------------- meta ---------------- */
const CABLE_SAFETY = [
  'Check the cable, the clip and the attachment before the set, and set the pulley height and pin securely.',
  'The stack load is user-chosen: pick a weight you can control through the whole range for every rep.',
  'Return the stack under control at the end of the set; do not let go while it is lifted.',
  'Stop if sharp pain, numbness or tingling occurs.',
];
// spec: { id, name, url, aliases, bodyPart, secondary, equipment, difficulty, mechanics, plane, uni (one side, authored
//   right), muscles {target, synergist, stabilizer, lengthened} ('x*' = both sides), notes, breathing [pattern, cadence],
//   rx [sets, reps, tempo, frequency, progression], phases [[id, label, seconds, cue]] x5, breaths, efforts, mistakes
//   [[mistake, fix]], kin [[measure, norm, sources]], sources [ids], safety {cautions, modify, regressions, progressions},
//   camera, cameraOver, planted, still, measure [name, min, max], level {muscle: peak}, guides, noCable }
function writeMeta(spec) {
  const productRef = (spec.url.match(/\/(\d+)-/) || [])[1];
  const br = spec.breaths || ['natural', 'exhale', 'hold', 'inhale', 'natural'], ef = spec.efforts || [0.15, 0.85, 1, 0.6, 0.15];
  let t = 0;
  const phases = spec.phases.map(([id, label, dur, cue], i) => { const s = t; t = +(t + dur).toFixed(2); return [id, label, +s.toFixed(2), t, br[i], ef[i], cue]; });
  const safety = Object.assign({ cautions: [], modify: [], regressions: [], progressions: [] }, spec.safety);
  safety.cautions = [...(spec.noCable ? ['Stop if sharp pain, numbness or tingling occurs.'] : CABLE_SAFETY), ...safety.cautions];
  const m = G3M.build({
    ...spec, ref: [productRef, spec.url, spec.name, false], phases, kin: spec.kin.map(([a, b, s]) => [a, b, s || []]), safety,
    laterality: spec.uni ? 'Unilateral' : (spec.laterality || 'Bilateral, symmetric'), side: spec.uni ? 'right' : 'bilateral',
    planted: spec.planted || ['leg_r', 'leg_l'], still: spec.still || [], measure: spec.measure[0], camera: spec.camera || 'threeQuarter',
  });
  m.checks.measure = { name: spec.measure[0], min: spec.measure[1], max: spec.measure[2] };
  fs.writeFileSync(path.join(META, `${spec.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}

/* ---------------- arm channels ---------------- */
// c: { plane, elev, axial, flex, pron, wf, wd, sc: [protract, elevate] }
function setArm(p, s, c) {
  p.ch[`shoulder_${s}`] = { plane: r1(c.plane), elev: r1(c.elev), axial: r1(c.axial) };
  p.ch[`elbow_${s}`] = { flex: r1(c.flex) };
  p.ch[`wrist_${s}`] = { pron: r1(c.pron), flex: r1(c.wf || 0), dev: r1(c.wd || 0) };
  if (c.sc) p.ch[`sc_${s}`] = { protract: r1(c.sc[0]), elevate: r1(c.sc[1]) };
  return p;
}
const getArm = (p, s = 'r') => ({ plane: p.ch[`shoulder_${s}`].plane, elev: p.ch[`shoulder_${s}`].elev, axial: p.ch[`shoulder_${s}`].axial, flex: p.ch[`elbow_${s}`].flex, pron: p.ch[`wrist_${s}`].pron, wf: p.ch[`wrist_${s}`].flex, wd: p.ch[`wrist_${s}`].dev, sc: p.ch[`sc_${s}`] ? [p.ch[`sc_${s}`].protract, p.ch[`sc_${s}`].elevate] : [0, 0] });
// numeric lerp of two objects / arrays with the same keys
function lerp(a, b, f) {
  if (typeof a === 'number') return a + (b - a) * f;
  if (Array.isArray(a)) return a.map((v, i) => lerp(v, b[i], f));
  const o = {}; for (const k in a) o[k] = b[k] == null ? a[k] : lerp(a[k], b[k], f); return o;
}
// piecewise lerp through a list of [f, value] stops
function through(stops, f) {
  for (let i = 1; i < stops.length; i++) if (f <= stops[i][0] + 1e-9) { const [f0, a] = stops[i - 1], [f1, b] = stops[i]; return lerp(a, b, (f - f0) / Math.max(1e-9, f1 - f0)); }
  return stops[stops.length - 1][1];
}
const mirrorArm = (p) => { for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) if (p.ch[`${j}_r`]) p.ch[`${j}_l`] = clone(p.ch[`${j}_r`]); return p; };
const strip = (p) => { delete p.__err; delete p.__errL; delete p.__cost; return p; };

/* ---------------- loop ---------------- */
const ease = (u) => u * u * (3 - 2 * u);
const inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
const seq = (poseAt, n = 6) => Array.from({ length: n + 1 }, (_, i) => strip(poseAt(i / n)));
// keys: start .. peak poses (f = 0 .. 1, evenly spaced in f); the concentric phase plays them with an eased clock, the
// eccentric phase plays them back. back (optional): separate keys for the way back (e.g. a different path).
function assemble(meta, contacts, keys, props, { back = null, linear = false } = {}) {
  const [s, u, h, d, r] = meta.timeline.phases, D = meta.timeline.duration, n = keys.length - 1, tm = linear ? (x) => x : inv;
  const poses = {}; keys.forEach((k, i) => { poses[`k${i}`] = k; });
  if (back) back.forEach((k, i) => { poses[`b${i}`] = k; });
  const kf = []; const push = (t, pose) => { t = +t.toFixed(3); if (kf.length && t <= kf[kf.length - 1].t + 1e-6) kf[kf.length - 1] = { t: kf[kf.length - 1].t, pose }; else kf.push({ t, pose }); };
  push(0, 'k0'); push(u.start, 'k0');
  for (let i = 1; i <= n; i++) push(u.start + (u.end - u.start) * tm(i / n), `k${i}`);
  push(h.end, `k${n}`);
  if (back) { const m = back.length - 1; for (let i = 1; i <= m; i++) push(d.start + (d.end - d.start) * tm(i / m), `b${i}`); }
  else for (let i = n - 1; i >= 0; i--) push(d.start + (d.end - d.start) * tm((n - i) / n), `k${i}`);
  push(r.end, back ? `b${back.length - 1}` : 'k0');
  if (kf[kf.length - 1].t < D) push(D, kf[kf.length - 1].pose);
  const ex = H.module_(meta, contacts, poses, kf);
  ex.props = props;
  return ex;
}

// Target-driven keys (b5-cablepull pullKeys: right arm on grip / elbow / palm targets, eased positions, optional
// mirror). opt as pullKeys plus base (pose) for the default trunkAt. Returns { keys, err } (play with linear timing).
function solveKeys(opt) {
  const B = require('./b5-cablepull');
  const r = B.pullKeys({ trunkAt: () => clone(opt.base), ...opt });
  return { keys: r.names.map((n) => strip(r.poses[n])), err: r.err };
}

/* ---------------- props ---------------- */
const tower = (anchor, offset = [0, 12], id = 'tower', height = 215) => EQ.cableTower(anchor, { offset, height, id });
const handle = (anchor, s = 'r', id = null) => ({ id: id || `handle_${s}`, kind: 'cable', attachment: 'handle', anchor: anchor.slice(), attach: { joint: `wrist_${s}` } });
// Wrist cuff: the ankle-strap cuff (src/gear/attach.js) body-mounted on the forearm just above the wrist (elbow frame:
// the forearm runs along -Y), its D-ring `ring` (elbow frame, unit) out from the forearm.
const CUFF = { r: 3.6, h: 6, up: 4 };
function cuff(anchor, s = 'r', { ring = [0, 0, -1], id = null } = {}) {
  const rn = V.norm([ring[0], 0, ring[2]]);
  const offset = V.add([0, -(V.len(L.rig.byId.wrist_r.offset) - CUFF.up), 0], V.scale(rn, CUFF.r + 2.2)).map(r1);
  return { id: id || `cuff_${s}`, kind: 'cable', attachment: 'ankle_strap', anchor: anchor.slice(), attach: { joint: `elbow_${s}`, offset }, params: { attachment: 'ankle_strap', ring: rn.map((v) => +v.toFixed(3)), cuffR: CUFF.r, cuffH: CUFF.h } };
}
// D-ring direction (elbow frame) facing the pulley from the wrist in pose W
const ringToward = (W, s, anchor) => { const w = W[`wrist_${s}`].p, d = V.norm(V.sub(anchor, w)); return V.sub(GA.toFrame(W, `elbow_${s}`, V.add(w, d)), GA.toFrame(W, `elbow_${s}`, w)); };
const cuffPoint = (W, prop) => GA.fromFrame(W, prop.attach.joint, prop.attach.offset);
const bar = X8.barProp, rope = X8.ropeProp, vbar = X8.vbarProp, VBAR = X8.VBAR;
// The end of a cable prop's line in the world (grip point, bar centre, cuff ring)
function lineEnd(W, prop) {
  if (prop.attach.joint.startsWith('elbow_') || prop.attach.joint.startsWith('ankle_')) return cuffPoint(W, prop);
  if (prop.attach.with) return EQ.attachPoint(W, { two: true, rope: prop.attachment === 'rope', anchor: prop.anchor });
  return EQ.gripPoint(W, prop.attach.joint.slice(-1)).p;
}

/* ---------------- checks ---------------- */
const ARMCH = ['shoulder_r', 'elbow_r', 'wrist_r', 'sc_r', 'shoulder_l', 'elbow_l', 'wrist_l', 'sc_l'];
// opt: { planted, minLine, skip (RegExp per line, default the holding hand / forearm), maxJump, items: [(W) => {d, id}]
//   (held-item clearances, >= minItem), width: true (two-hand bar width constant within 1.5 cm), probe }
function check(id, ex, opt = {}) {
  const planted = opt.planted ?? ex.checks.plantedContacts ?? [];
  const lines = ex.props.filter((p) => p.kind === 'cable' && p.attach && p.anchor);
  const lc = {}; for (const p of lines) lc[p.id] = { d: 1e9 };
  let jump = { v: 0 }, prev = null, item = { d: 1e9 }, w = [1e9, -1e9];
  const rep = H.loopReport(ex, { planted, probe: (W, pz, t, o) => {
    const cc = {}; for (const j of ARMCH.concat(opt.jumpJoints || [])) for (const c in pz.ch[j] || {}) cc[`${j}.${c}`] = pz.ch[j][c];
    if (prev) for (const k in cc) { const dd = Math.abs(cc[k] - (prev[k] ?? cc[k])); if (dd > jump.v) jump = { v: +dd.toFixed(2), k, t: +t.toFixed(2) }; }
    prev = cc;
    for (const p of lines) {
      const s = p.attach.joint.slice(-1), sk = opt.skip?.[p.id] || (p.attach.with ? /^(hand|thumb|forearm)_/ : p.attach.joint.startsWith('ankle_') ? new RegExp(`^(shank|foot)_${s}$`) : new RegExp(`^(hand|thumb|forearm)_${s}$`));
      const c = EQ.lineClear(W, p.anchor, lineEnd(W, p), 0.5, { skip: sk });
      if (c.d < lc[p.id].d) lc[p.id] = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
    }
    for (const f of opt.items || []) { const c = f(W, t); if (c.d < item.d) item = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) }; }
    if (opt.width) { const bw = EQ.barAt(W).width; w = [Math.min(w[0], bw), Math.max(w[1], bw)]; }
    if (opt.probe) opt.probe(W, pz, t, o);
  } });
  rep.jump = jump; rep.lines = lc; rep.item = item; if (opt.width) rep.width = w.map((v) => +v.toFixed(2));
  rep.measure = X8.measurePeak(ex);
  const bad = [];
  if (rep.slide > 0.05) bad.push(`planted contact slides ${rep.slide} cm`);
  if (rep.floor < -(ex.checks.floorTolerance ?? 0.5)) bad.push(`below the floor ${rep.floor} (${rep.floorAt})`);
  for (const [k, v] of Object.entries(lc)) if (v.d < (opt.minLine ?? 0.5)) bad.push(`cable ${k} into the body ${JSON.stringify(v)}`);
  if (item.d < (opt.minItem ?? 0)) bad.push(`held item into the body ${JSON.stringify(item)}`);
  if (jump.v > (opt.maxJump ?? 6)) bad.push(`channel jump ${JSON.stringify(jump)}`);
  if (opt.width && w[1] - w[0] > (opt.maxWidth ?? 1.5)) bad.push(`grip width varies ${rep.width}`);
  const m = ex.checks.measure; if (rep.measure != null && (rep.measure < m.min || rep.measure > m.max)) bad.push(`peak ${m.name} ${rep.measure} outside ${m.min}-${m.max}`);
  if (bad.length) { console.error(`FAIL ${id}: ${bad.join('; ')}`); process.exitCode = 1; }
  C.limits(ex.poses);
  return rep;
}
// clearance of a one-hand D-handle (a point at the grip, radius r) from the body, skipping the holding hand / forearm
const handleClear = (s = 'r', r = 3, skip = null) => (W) => {
  const p = EQ.gripPoint(W, s).p, sk = skip || new RegExp(`^(hand|thumb|forearm)_${s}$`); let best = { d: 1e9 };
  for (const sh of L.rig.shapes) for (const id of sh.bilateral ? [`${sh.id}_r`, `${sh.id}_l`] : [sh.id]) { if (sk.test(id)) continue; const d = EQ.pointShape(W, p, id) - r; if (d < best.d) best = { d, id }; }
  return best;
};
// two-hand bar clearance (EQ.barClear on the bar between the hands)
const barClear = (length, r = 1.6) => (W) => { const b = EQ.barAt(W), c = EQ.segmentClear(W, V.add(b.c, V.scale(b.ax, length / 2)), V.sub(b.c, V.scale(b.ax, length / 2)), r, { skip: /^(hand|thumb|forearm)_/ }); return { d: c.d, id: c.id }; };

/* ---------------- measures and kinematics text ---------------- */
const S2 = require('./b4-shoulders2');
const humElev = S2.humElev, elbowAng = S2.elbowAng, planeDeg = S2.planeDeg;
const trunkLean = (W) => { const t = V.sub(W.neck_c7.p, W.pelvis.p); return Math.atan2(t[0], t[1]) / R.DEG; };
const leanText = (W) => { const a = trunkLean(W); return Math.abs(a) < 3 ? 'Upright' : `≈${Math.round(Math.abs(a))}° ${a > 0 ? 'forward' : 'back'} of vertical`; };
const deg = (v) => `≈${Math.round(v)}°`;
function fill(ex, rows) { const set = H.setKin(ex); for (const [k, [a, b]] of Object.entries(rows)) { set(k, 'setup', a); set(k, 'peak', b); } }
function tempoText(meta) { const p = meta.timeline.phases; return [`Pause ${p[0].end - p[0].start + (p[4].end - p[4].start)} s at the start`, `${+(p[1].end - p[1].start).toFixed(2)} s up, ${+(p[2].end - p[2].start).toFixed(2)} s hold, ${+(p[3].end - p[3].start).toFixed(2)} s back`]; }
function summary(name, ex, rep) { return `${name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`; }

module.exports = { writeMeta, CABLE_SAFETY, setArm, getArm, lerp, through, mirrorArm, strip, ease, inv, seq, solveKeys, assemble, tower, handle, cuff, cuffPoint, ringToward, CUFF, bar, rope, vbar, VBAR, lineEnd, check, handleClear, barClear, humElev, elbowAng, planeDeg, trunkLean, leanText, deg, fill, tempoText, summary };

/* ---------------- incline bench with back support, low pulleys in front (Y raises, V-bar press) ---------------- */
// Seated back on the adjustable bench (b3-shoulders seated: back on the pad, feet planted), pulleys low in front at the
// foot end. yRaise: arms from beside the thighs up into a Y (about 30 degrees out from the trunk line, palms facing
// forward, thumbs up), elbows soft. opt: { meta, id, two (both arms), strap (wrist cuff instead of a D-handle), angle }.
function yRaise({ meta, id, two = true, strap = false, angle = 55, N = 6 }) {
  const F = require('./b3-shoulders');
  const b = F.seated({ angle });
  const base = clone(b.pose);
  if (!two) setArm(base, 'l', { plane: 20, elev: 12, axial: 0, flex: 15, pron: 60 });
  const A = { plane: 40, elev: 22, axial: -60, flex: 10, pron: 90, sc: [2, 0] }, B = { plane: 25, elev: 150, axial: -60, flex: 12, pron: 90, sc: [0, 10] };
  const keys = seq((f) => { const p = setArm(clone(base), 'r', lerp(A, B, f)); return two ? mirrorArm(p) : p; }, N);
  const AR = [125, 10, 42], AL = [125, 10, -42];
  const W2 = L.fk(keys[2], b.contacts);
  const att = (a, s) => (strap ? cuff(a, s, { ring: ringToward(W2, 'r', AR) }) : handle(a, s));
  const props = [b.bench.prop, tower(AR, [12, 14], 'tower_r'), att(AR, 'r')];
  if (two) props.push(tower(AL, [12, -14], 'tower_l'), att(AL, 'l'));
  const ex = assemble(meta, b.contacts, keys, props);
  const items = strap ? [] : (two ? [handleClear('r'), handleClear('l')] : [handleClear('r')]);
  const rep = check(id, ex, { minLine: 1, items });
  const Wb = L.fk(keys[0], b.contacts), Wt = L.fk(keys[N], b.contacts), lid = props.find((p) => p.attach).id;
  fill(ex, {
    'Shoulder elevation': [`${deg(humElev(Wb))} from the trunk line (hands beside the thighs)`, `${deg(humElev(Wt))} (arms in a Y)`],
    'Arm angle from the midline': [`${deg(Math.abs(planeDeg(Wb)))} plane`, `Hands ${Math.round(Wt.wrist_r.p[2] - Wt.shoulder_r.p[2])} cm outside the shoulders`],
    'Elbow flexion': [deg(elbowAng(Wb)), deg(elbowAng(Wt))],
    'Back support': [`Bench back at ${angle}°, back on the pad`, 'Unchanged (no arching off the pad)'],
    Cable: [`Low pulley${two ? 's' : ''} ${AR[0]} cm in front, ${AR[2]} cm out, ${AR[1]} cm high`, `Clear of the body by at least ${rep.lines[lid].d} cm`],
    Tempo: tempoText(meta),
  });
  return { ex, rep };
}
module.exports.yRaise = yRaise;
// Meta spec shared by the four incline Y-raise modules (one or both arms; D-handle or wrist cuff)
function yRaiseSpec({ id, name, url, two, strap }) {
  const grip = strap ? 'wrist cuff (hand open)' : 'D-handle';
  return {
    id, name, url,
    aliases: [`${two ? '' : 'Single-arm '}cable Y-raise on an incline bench${strap ? ' with wrist cuffs' : ''}`, `Back-supported ${two ? '' : 'one-arm '}cable Y-raise`, 'Incline cable Y raise (low pulley)'],
    bodyPart: 'Shoulders (deltoids, lower trapezius)', secondary: ['Upper back (trapezius)', 'Serratus anterior'], equipment: ['Cable machine', strap ? 'Wrist cuff (ankle strap)' : 'D-handle', 'Adjustable bench'],
    difficulty: 'Intermediate', mechanics: 'Isolation (shoulder)', plane: 'Frontal', uni: !two,
    muscles: { target: ['ant_deltoid*', 'lat_deltoid*'], synergist: ['upper_traps*', 'serratus*', 'rhomboids_midtrap*'], stabilizer: ['infraspinatus*', 'core', ...(strap ? [] : ['forearm_flexors*'])] },
    notes: { ant_deltoid: 'Raises the arm forward and up into the Y.', lat_deltoid: 'Raises the arm in the scapular plane, more so as the arm passes shoulder height.', upper_traps: 'Upward rotation of the shoulder blades overhead.', serratus: 'Upward rotation and holds the shoulder blades to the rib cage overhead.', rhomboids_midtrap: 'The lower and middle trapezius set the shoulder blade for the overhead Y (Ekstrom 2003 found the arm-raised-overhead position strong for the lower trapezius).', infraspinatus: 'Rotator cuff: keeps the ball of the shoulder centred.', core: 'Keeps the back on the pad.', forearm_flexors: 'Grip the handle.' },
    breathing: ['Breathe out as you raise into the Y, breathe in as you lower.', 'About 2 s up, short hold, about 2 s down'],
    rx: [two ? '2-4' : '2-4 per arm', '10-15', '2-0.5-2-0.5 (up-hold-down-pause, seconds)', '2-3 times a week', 'Add reps, then a plate; longer hold at the top'],
    phases: [
      ['setup', 'Hands beside the thighs', 0.5, `Sit back on an incline bench (about 55 degrees) facing ${two ? 'two low pulleys' : 'a low pulley'} at the foot end; back and head on the pad, feet flat. ${two ? 'Both hands' : 'The right hand'} beside the thighs with the ${grip}${two ? '' : '; the left hand rests by the seat'}.`],
      ['raise', 'Raise into a Y', 2.0, 'Breathe out and raise the arm' + (two ? 's' : '') + ' forward and up into a Y, about 30 degrees out from the head line, thumbs up, elbows soft.'],
      ['top', 'Hold the Y', 0.5, 'Hold briefly with the shoulder blades down and the back on the pad.'],
      ['lower', 'Lower to the thighs', 2.0, 'Lower slowly along the same path to beside the thighs.'],
      ['reset', 'Pause, cable taut', 0.5, 'Brief pause with tension on the cable, then repeat.'],
    ],
    mistakes: [['Arching the back off the pad to reach the Y', 'Keep the ribs down and the back on the pad; stop where the shoulders allow.'], ['Shrugging the shoulders to the ears', 'Reach long through the arms with the shoulder blades sliding around and down.'], ['Bending the elbows to cheat', 'Keep the same soft elbow from bottom to top.'], ['Letting the cable snap the arms down', 'Lower in about 2 s.']],
    kin: [['Shoulder elevation', 'From beside the thighs to about 150 degrees from the trunk line (clinical opinion); Ekstrom 2003 tested the arm-overhead prone raise for the lower trapezius', ['ekstrom2003']], ['Arm angle from the midline', 'About 30 degrees out from the trunk line at the top: a Y (clinical opinion)'], ['Elbow flexion', 'Soft, about 10 degrees, held (clinical opinion)'], ['Back support', 'Back and head stay on the incline pad (clinical opinion)'], ['Cable', 'Low pulley in front gives tension from the bottom of the raise (clinical opinion)'], ['Tempo', 'About 2 s each way (clinical opinion)']],
    sources: ['ekstrom2003', 'campos2020', 'impinge2014'],
    safety: { cautions: ['Pinching at the top of the shoulder overhead: stop the Y lower.'], modify: ['Lower the end point to about shoulder height (a front raise in the scapular plane).', 'Steeper bench back for less range overhead.'], regressions: ['Lighter stack.', 'Band Y-raise.'], progressions: ['Slower lowering (3 s).', 'Longer hold at the top.'] },
    planted: ['leg_r', 'leg_l'], measure: ['trunkFlexion', 25, 45], cameraOver: { threeQuarter: { yaw: 60, pitch: 14, label: '3/4' } },
  };
}
module.exports.yRaiseSpec = yRaiseSpec;

/* ---------------- elbow-only keys (triceps extensions) ---------------- */
// The elbow is held on E (world) while only the elbow bends: one right-arm solve per entry of flexes (fixed elbow
// flexion), the grip kept at z = half (so a two-hand bar keeps its width when mirrored), palmAt(f) the palm direction.
// Keys are solved in order from the previous one (same branch). Returns poses (mirrored when mirror).
function elbowKeys({ base, contacts, E, flexes, half, palmAt, guess, mirror = true, wPalm = 1, wElbow = 4 }) {
  let g = guess; const keys = [], errs = [];
  flexes.forEach((fl, i) => {
    const q = C.armR(clone(base), contacts, { flex: fl, elbow: E, wElbow, gripZ: half, palm: palmAt(i / Math.max(1, flexes.length - 1)), wPalm, guess: { ...g, flex: fl }, axialRef: g.axial, wAxial: 0.004 });
    errs.push(q.__err); g = C.guessOf(q); keys.push(mirror ? mirrorArm(strip(q)) : strip(q));
  });
  return { keys, errs };
}
module.exports.elbowKeys = elbowKeys;
