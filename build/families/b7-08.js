// Batch 7, package b7-08: shared helpers for the band package (curls, raises, presses, rotations, chops, leg work).
// Builds on gear-g3attach.js (meta generator, standing one-leg poses, band-loop probe), b6-10.js (arm paths, the five-phase
// loop, band strand checks), b3-shoulders.js (standing / hinge bases, solveArm) and b6-14.js (measure fit, final checks)
// without changing them.
//  - meta(spec): G.meta with every literature source already cited in the repo available by id, and the standard five
//    phases setup / lift / hold / lower / reset built from durations.
//  - armMod(meta, opt): one module from a right-arm path (left arm mirrored or left as in the base pose), band props and
//    the band strand scan.
//  - sagPalm(d): palm direction for a supinated curl whose forearm points along d in a near-sagittal plane.
const fs = require('fs');
const path = require('path');
const L = require('../lib');
const { V, r1, clone } = L;
const H = require('./hips');
const G = require('./gear-g3attach');
const G10 = require('./b6-10');
const X = require('./b6-14');

// every source already cited in the repo, by id (G.meta reads 'title|url' strings)
(() => {
  const dir = path.join(__dirname, '../meta');
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.json')) continue;
    try { const m = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); for (const s of (m.exercise && m.exercise.sources) || []) if (s.id !== 'movement-reference' && !G.SRC[s.id] && s.url) G.SRC[s.id] = `${s.title}|${s.url}`; } catch (e) { /* skip */ }
  }
})();

const LISTING = 'Catalog entry only (the page not read; the proxy refused the connection). Movement from the exercise name and standard coaching.';
const BAND_CAUTION = 'Check the band for nicks or tears before use and anchor it securely; a band that snaps or slips can hit the face.';
// spec.ph: [[label, dur, cue, breath?], x5] for setup, lift, hold, lower, reset (w work levels fixed)
function meta(s) {
  const ids = ['setup', 'lift', 'hold', 'lower', 'reset'], W = [0.1, 1, 1, 0.15, 0.05], BR = ['natural', 'exhale', 'natural', 'inhale', 'natural'];
  let t = 0;
  const phases = s.phases || s.ph.map(([label, dur, cue, breath], i) => { t += dur; return { id: ids[i], label, end: +t.toFixed(2), cue, breath: breath || BR[i], w: W[i] }; });
  const safety = Object.assign({ cautions: [], modify: [], regressions: [], progressions: [] }, s.safety || {});
  if (s.band !== false) safety.cautions = [BAND_CAUTION, ...safety.cautions];
  const m = G.meta(Object.assign({}, s, { phases, safety }));

  if (/animated-gifs/.test(s.url))
  fs.writeFileSync(path.join(__dirname, `../meta/${s.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}

// palm of a supinated curl: perpendicular to the forearm d on its flexion side, for a curl about `axis` (right-hand rule;
// +Z = a sagittal curl of the right arm: forearm down -> palm forward, forearm up -> palm back)
function sagPalm(d, axis = [0, 0, 1]) {
  const a = V.norm(axis), dd = V.norm(V.sub(d, V.scale(a, V.dot(d, a))));
  return V.norm(V.cross(a, dd));
}

// opt: { base: { pose, contacts }, spec(f) -> { sc?, at(S, f) }, FS, mirror, guess, props(poses, contacts) -> props,
//        planted, minLine, skip, probe, maxJump }
function armMod(m, opt) {
  const FS = opt.FS || [0, 0.2, 0.4, 0.6, 0.8, 1];
  const { poses: keys, err } = G10.armPath(opt.base.pose, opt.base.contacts, opt.spec, FS, { mirror: opt.mirror !== false, guess: opt.guess });
  if (opt.post) keys.forEach((k, i) => opt.post(k, FS[i]));
  const { poses, keyframes } = G10.repKeys(m, keys, FS);
  const ex = H.module_(m, opt.base.contacts, poses, keyframes);
  ex.props = (m.props || []).concat(opt.props(poses, opt.base.contacts));
  const rep = G10.bandCheck(m.exercise.id, ex, { planted: opt.planted || ['leg_r', 'leg_l'], minLine: opt.minLine ?? 0.3, skip: opt.skip, probe: opt.probe, maxJump: opt.maxJump ?? 4 });
  const N = FS.length - 1;
  return { ex, rep, err, poses, keys, Wb: L.fk(poses.k0, opt.base.contacts), Wt: L.fk(poses[`k${N}`], opt.base.contacts), N };
}

// clearance (cm) of a hand (grip point, wrist, mid-forearm, minus `r`) from the body shapes, skipping that arm's own shapes
const EQ = require('./equip');
const SHAPES = L.rig.shapes.flatMap((s) => (s.bilateral ? [`${s.id}_r`, `${s.id}_l`] : [s.id]));
function handClear(W, s = 'r', { r = 3, skip = null } = {}) {
  const own = skip || new RegExp(`^(hand|thumb|forearm|biceps|upperarm|deltoid)_${s}$`);
  const pts = [EQ.gripPoint(W, s).p, W[`wrist_${s}`].p, V.lerp(W[`wrist_${s}`].p, W[`elbow_${s}`].p, 0.5)];
  let best = { d: 1e9 };
  for (const id of SHAPES) { if (own.test(id)) continue; for (const p of pts) { const d = EQ.pointShape(W, p, id) - r; if (d < best.d) best = { d: +d.toFixed(2), id }; } }
  return best;
}
const minProbe = (fn) => { const o = { d: 1e9 }; o.probe = (W, pz, t) => { const c = fn(W); if (c.d < o.d) Object.assign(o, c, { t: +t.toFixed(2) }); }; return o; };

const d0 = (v) => `≈${Math.round(v)}°`;
const elbowAng = (W, s = 'r') => 180 - V.angle(V.sub(W[`shoulder_${s}`].p, W[`elbow_${s}`].p), V.sub(W[`wrist_${s}`].p, W[`elbow_${s}`].p));
const humElev = (W, s = 'r') => V.angle(V.sub(W[`elbow_${s}`].p, W[`shoulder_${s}`].p), V.sub(W.pelvis.p, W.neck_c7.p));
const trunkLean = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
// write with the shared final checks (joint limits, leg limits, slide, floor, no section symbol) and a measure fit
function finish(ex, rep, { measure = null, pad = 3, label = null } = {}) {
  if (measure) X.fitMeasure(ex, measure, pad);
  for (const p of Object.values(ex.poses)) for (const j in p.ch) if (/^(hip|knee|ankle)_/.test(j)) for (const c in p.ch[j]) p.ch[j][c] = r1(L.wrap(p.ch[j][c]));
  X.finishChecks(ex, label || ex.exercise.id, rep);
  for (const k of ex.exercise.kinematics) if (!k.setup || !k.peak) { console.error(`FAIL ${ex.exercise.id}: empty kinematics row ${k.measure}`); process.exitCode = 1; }
  return L.write(ex);
}

// Side step out and back in a squat, mini band around both legs (lunge-family body from b4-power, as in
// author-dumbbell-lateral-walk.js), hands on the hips. Right foot steps out and back, then the left. Phase ids: setup,
// outR, inR, outL, inL. opt: { half, step, knee, wide (knee in the wide stance), lift, pitch, where ('knees'|'ankles') }
function stepOut(m, opt) {
  const P = require('./b4-power');
  const GA = require('./gear-attach');
  const o = Object.assign({ half: 12, step: 28, knee: 45, wide: 50, lift: 5, pitch: -14, where: 'knees' }, opt);
  const F = P.makeFamily({ toe: 8, half: o.half });
  const fl = (z, x = {}) => Object.assign({ c: 'flat', x: 0, z }, x);
  const up = (z, lift = o.lift) => fl(z, { lift, w: 0 });
  const cfg = (r, l, z, side, knee) => ({ feet: { r, l }, z, side, knee, pitch: o.pitch, spine: { l5: -2, t12: 0, t6: 1 }, shX: 4 + o.pitch * -0.1, sc: { protract: 2, elevate: 0 }, neck: P.levelNeck(-o.pitch + 1) });
  const Z = { r0: o.half, l0: -o.half, r1: o.half + o.step, l1: -o.half - o.step };
  const B = {
    s0: cfg(fl(Z.r0), fl(Z.l0), 0, 'r', o.knee),
    rUp: cfg(up(Z.r0 + o.step * 0.5), fl(Z.l0), -3, 'l', o.knee + 3), rReach: cfg(up(Z.r1 - 1.5, 1.2), fl(Z.l0), 3, 'l', o.knee + 2), rDn: cfg(fl(Z.r1), fl(Z.l0), o.step / 2, 'r', o.wide),
    rUpB: cfg(up(Z.r0 + o.step * 0.5), fl(Z.l0), -3, 'l', o.knee + 3), rInB: cfg(up(Z.r0 + 1.5, 1.2), fl(Z.l0), -2, 'l', o.knee + 2),
    lUp: cfg(fl(Z.r0), up(Z.l0 - o.step * 0.5), 3, 'r', o.knee + 3), lReach: cfg(fl(Z.r0), up(Z.l1 + 1.5, 1.2), -3, 'r', o.knee + 2), lDn: cfg(fl(Z.r0), fl(Z.l1), -o.step / 2, 'r', o.wide),
    lUpB: cfg(fl(Z.r0), up(Z.l0 - o.step * 0.5), 3, 'r', o.knee + 3), lInB: cfg(fl(Z.r0), up(Z.l0 - 1.5, 1.2), 2, 'r', o.knee + 2),
  };
  const poses = {};
  for (const [n, c] of Object.entries(B)) { const b = P.body(F, c); delete b.__spec; poses[n] = F.handsOnHips(b); }
  poses.rDnH = clone(poses.rDn); poses.lDnH = clone(poses.lDn); poses.s1 = clone(poses.s0); poses.s2 = clone(poses.s0);
  const ph = Object.fromEntries(m.timeline.phases.map((p) => [p.id, p])), D = m.timeline.duration;
  const at = (p, k) => +(p.start + (p.end - p.start) * k).toFixed(3);
  const keyframes = [{ t: 0, pose: 's0' }, { t: ph.setup.end, pose: 's0' },
    { t: at(ph.outR, 0.3), pose: 'rUp' }, { t: at(ph.outR, 0.6), pose: 'rReach' }, { t: at(ph.outR, 0.78), pose: 'rDn' }, { t: ph.outR.end, pose: 'rDnH' },
    { t: at(ph.inR, 0.3), pose: 'rUpB' }, { t: at(ph.inR, 0.6), pose: 'rInB' }, { t: at(ph.inR, 0.8), pose: 's1' },
    { t: at(ph.outL, 0.3), pose: 'lUp' }, { t: at(ph.outL, 0.6), pose: 'lReach' }, { t: at(ph.outL, 0.78), pose: 'lDn' }, { t: ph.outL.end, pose: 'lDnH' },
    { t: at(ph.inL, 0.3), pose: 'lUpB' }, { t: at(ph.inL, 0.6), pose: 'lInB' }, { t: at(ph.inL, 0.8), pose: 's2' }, { t: D, pose: 's0' }];
  const ex = H.module_(m, F.contacts, poses, keyframes);
  const band = GA.bandLoop({ where: o.where, id: 'miniband' });
  ex.props = (ex.props || []).concat([band]);
  const Bp = G.bandProbe(band);
  const lr = F.report(ex), rep = H.loopReport(ex, { probe: (W) => Bp.probe(W) });
  rep.slide = lr.slide;
  let footMin = 1e9; // lifted feet clear of the floor while they swing
  const tl = L.R.buildTimeline(ex);
  for (let i = 0; i <= 800; i++) { const t = (i / 800) * D, pz = tl.pose(t), W = L.R.evalPose(L.rig, pz, ex.contacts); for (const s of ['r', 'l']) if ((pz.ik[`leg_${s}`].weight ?? 1) < 0.5) footMin = Math.min(footMin, H.bottomOf(W, `foot_${s}`)); }
  if (lr.slide > 0.05) { console.error(`FAIL ${m.exercise.id}: planted feet slide ${lr.slide}`); process.exitCode = 1; }
  if (Bp.clear < 0) { console.error(`FAIL ${m.exercise.id}: legs overlap inside the band`); process.exitCode = 1; }
  if (footMin < -0.3) { console.error(`FAIL ${m.exercise.id}: swinging foot into the floor ${footMin}`); process.exitCode = 1; }
  return { ex, rep, lr, band: Bp, footMin, F, poses, o, W0: L.fk(poses.s0, F.contacts), Ww: L.fk(poses.rDn, F.contacts) };
}

module.exports = { stepOut, meta, sagPalm, armMod, finish, d0, elbowAng, humElev, trunkLean, LISTING, handClear, minProbe };
