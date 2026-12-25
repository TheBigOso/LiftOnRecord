// Batch 8 package b8-11 helpers (kettlebell variants, a few barbell and landmine moves).
// Most exercises here are close variants of modules already in the library. As in build/families/b7-09.js, the source
// author is run with L.write intercepted (capture), the captured poses are edited or recombined, re-checked (floor,
// planted contacts, joint limits, kettlebell clearance, peak measure) and written under the new id. Nothing in the source
// authors or their families is changed.
//   meta(srcId, ov)          build/meta/<id>.json from the source meta (b7-09 mkMeta) plus: word swaps in the text
//                            (ov.swap), a new timeline (ov.phases + ov.duration; activation curves rescaled in time)
//   pushPress()              the captured kettlebell double push press (rack, dip, drive and press keys), cached
//   armCh(p, side)           arm channels (sc, shoulder, elbow, wrist) of a pose; setArm(p, side, ch) puts them on a pose
//   copyR2L(ch)              right-arm channels as left-arm channels (the rig mirrors channels by side)
//   handsHip(p)              left hand on the hip (hips.js handsOnHips, left arm only)
//   keysFrom(list)           [[t, pose], ...] -> keyframes
const fs = require('fs');
const path = require('path');
const L = require('../lib');
const { V, Q, r1, clone } = L;
const D = require('./b7-09');
const T = require('./b7-10');
const H = require('./hips');
const EQ = require('./equip');

const URLS = {
  'kettlebell-swing-clean-grip-front-squat': '',
  'kettlebell-open-palm-clean': '',
  'kettlebell-standing-crush-curl': '',
  'kettlebell-kickstand-one-leg-deadlift': '',
  'kettlebell-one-legged-deadlift': '',
  'kettlebell-double-jerk': '',
  'kettlebell-double-snatch': '',
  'kettlebell-double-windmill': '',
  'kettlebell-figure-8': '',
  'kettlebell-single-front-squat': '',
  'kettlebell-half-turkish-get-up': '',
  'kettlebell-half-kneeling-shoulder-press': '',
  'kettlebell-sumo-high-pull': '',
  'kettlebell-suitcase-hold': '',
  'kettlebell-lunge-pass-through': '',
  'kettlebell-single-rack-pistol-squat': '',
  'kettlebell-seesaw-press': '',
  'kettlebell-strict-press': '',
  'kettlebell-wide-upright-row': '',
  'barbell-palms-down-wrist-curl-over-a-bench': '',
  'barbell-standing-ab-rollout': '',
  'barbell-front-raise-and-pullover': '',
  'landmine-squat-and-press': '',
};

// deep string replace over the exercise text (not the reference or the sources)
function swapText(e, pairs) {
  const fix = (s) => (/\b(19|20)\d\d\b/.test(s) ? s : pairs.reduce((a, [re, to]) => a.replace(re, to), s)); // citations left as written
  const walk = (o) => { if (typeof o === 'string') return fix(o); if (Array.isArray(o)) return o.map(walk); if (o && typeof o === 'object') { for (const k of Object.keys(o)) o[k] = walk(o[k]); } return o; };
  for (const k of Object.keys(e)) if (!['reference', 'sources', 'id', 'name', 'muscles'].includes(k)) e[k] = walk(e[k]);
}
const DB2KB = [[/Dumbbells/g, 'Kettlebells'], [/dumbbells/g, 'kettlebells'], [/Dumbbell/g, 'Kettlebell'], [/dumbbell/g, 'kettlebell']];

// phases: [[id, label, start, end, breath], ...] (cue c<i+1> each); activation curves scaled in time to the new duration
function meta(srcId, ov) {
  const o = Object.assign({ url: URLS[ov.id] }, ov);
  const src = JSON.parse(fs.readFileSync(path.join(__dirname, `../meta/${srcId}.json`), 'utf8'));
  if (ov.phases) {
    const dur = ov.duration || ov.phases[ov.phases.length - 1][3];
    o.timeline = Object.assign({}, src.timeline, { duration: dur, phases: ov.phases.map(([id, label, start, end, breath], i) => ({ id, label, start, end, breath: breath || 'natural', cue: `c${i + 1}` })) });
    if (o.cues) o.cues = o.cues.map((c, i) => (typeof c === 'string' ? { phase: ov.phases[i] ? ov.phases[i][0] : ov.phases[ov.phases.length - 1][0], text: c } : c));
    if (!ov.activation) { const f = dur / src.timeline.duration; o.activation = Object.fromEntries(Object.entries(src.activation).map(([k, a]) => [k, a.map(([t, v]) => [+(t * f).toFixed(2), v])])); }
  }
  if (ov.guides) o.guides = ov.guides;
  const m = D.mkMeta(srcId, o);
  const e = m.exercise;
  if (ov.swap) { swapText(e, ov.swap); for (const g of m.guides || []) if (g.label) g.label = ov.swap.reduce((a, [re, to]) => a.replace(re, to), g.label); }
  if (ov.muscles) e.muscles = ov.muscles;
  // kettlebell (not dumbbell) exercises built on dumbbell metas: dumbbell words in the remaining text become kettlebell
  const eq = JSON.stringify(e.equipment);
  if (!ov.swap && /ettlebell/.test(eq) && !/umbbell/.test(eq)) swapText(e, DB2KB);
  if (ov.swap || (/ettlebell/.test(eq) && !/umbbell/.test(eq))) { const pr = ov.swap || DB2KB, f = (t) => pr.reduce((a, [re, to]) => a.replace(re, to), t); for (const ph of m.timeline.phases || []) if (ph.label) ph.label = f(ph.label); for (const g of m.guides || []) if (g.label) g.label = f(g.label); }
  // notes only for the listed muscles; notes still naming a dumbbell on a non-dumbbell exercise are dropped
  if (e.muscleNotes) { const ids = new Set(Object.values(e.muscles).flat()); for (const k of Object.keys(e.muscleNotes)) if (!ids.has(k) || (!/umbbell/.test(eq) && /umbbell/.test(e.muscleNotes[k]) && !/\b(19|20)\d\d\b/.test(e.muscleNotes[k]))) delete e.muscleNotes[k]; }
  if (ov.prescription) Object.assign(e.prescription, ov.prescription);
  if (ov.breathing) e.breathing = ov.breathing;
  if (ov.kinematics) e.kinematics = ov.kinematics.map(([measure, norm, sources = []]) => ({ measure, setup: '', peak: '', norm, sources }));
  if (ov.guides) m.guides = ov.guides;
  if (ov.camera) m.camera = ov.camera;
  if (ov.checks) m.checks = Object.assign({}, m.checks, ov.checks);
  // keep only the activation of muscles that exist on the rig; guides inside the timeline
  for (const g of m.guides || []) { if (g.from != null && g.from > m.timeline.duration) g.from = 0; if (g.to != null && g.to > m.timeline.duration) g.to = m.timeline.duration; }
  fs.writeFileSync(path.join(__dirname, `../meta/${ov.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}

let _pp = null;
const pushPress = () => (_pp = _pp || D.runAuthor('kettlebell-double-push-press'));
const ARM = ['sc', 'shoulder', 'elbow', 'wrist'];
const armCh = (p, s) => Object.fromEntries(ARM.filter((j) => p.ch[`${j}_${s}`]).map((j) => [j, clone(p.ch[`${j}_${s}`])]));
const setArm = (p, s, ch) => { for (const [j, v] of Object.entries(ch)) p.ch[`${j}_${s}`] = clone(v); return p; };
const legCh = ['hip', 'knee', 'ankle', 'toe'];
function handsHip(p) { const h = H.handsOnHips(clone(p)); const q = clone(p); for (const j of ARM) if (h.ch[`${j}_l`]) q.ch[`${j}_l`] = clone(h.ch[`${j}_l`]); return q; }
const keysFrom = (list) => list.map(([t, pose]) => ({ t: +(+t).toFixed(3), pose }));
const kbR = (side, id) => D.kb(side, id, 'rack');

// check + range + write in one go
function done(ex, label, opt = {}, range = null) {
  if (range) D.measureRange(ex, null, range);
  if (!/umbbell/.test(JSON.stringify(ex.exercise.equipment))) for (const k of ex.exercise.kinematics || []) for (const f of ['setup', 'peak']) if (typeof k[f] === 'string') k[f] = DB2KB.reduce((a, [re, to]) => a.replace(re, to), k[f]);
  const rep = D.check(ex, opt);
  return D.finish(ex, rep, label);
}

// Activation curves from on/off windows: spec { muscle: [base, peak, [[t0, t1], ...]] } with `ramp` s ramps
function act(spec, dur, ramp = 0.25) {
  const o = {};
  for (const [m, [b, pk, wins]] of Object.entries(spec)) {
    const pts = [[0, b]];
    for (const [t0, t1] of wins) { pts.push([Math.max(0, t0 - ramp), b], [t0, pk], [t1, pk], [Math.min(dur, t1 + ramp), b]); }
    pts.push([dur, b]);
    const c = []; for (const [t, v] of pts.sort((a, b2) => a[0] - b2[0])) { const tt = +t.toFixed(2); if (c.length && c[c.length - 1][0] >= tt) { c[c.length - 1][1] = Math.max(c[c.length - 1][1], v); continue; } c.push([tt, v]); }
    o[m] = c;
  }
  return o;
}
const both = (ids) => ids.flatMap((i) => (i === 'core' ? ['core'] : [`${i}_r`, `${i}_l`]));

// Press arm keys (right arm) of the double push press on its standing legs: rack, p1, p2, lock, lockHold (channels)
function pressArms() {
  const ex = pushPress(), o = {};
  for (const n of ['stand', 'p1', 'p2', 'lock', 'lockHold']) o[n === 'stand' ? 'rack' : n] = armCh(ex.poses[n], 'r');
  return { arms: o, base: clone(ex.poses.stand), ex };
}

// Re-solved press keys on a standing base pose (right arm; trunk frame offsets from the shoulder [fwd, up, out]), as the
// double push press (b4-squats2 pressArm, solved top-down) with the p1 wrist further forward and out so a bell on the
// back of the forearm ('rack' grip) clears the face. Returns arm channels { p1, p2, lock, lockHold }.
function pressKeys(base, { p1 = [22, 12, 18], p2 = [8, 34, 8], p1Hint = [1, -0.6, 0.8] } = {}) {
  const K = require('./b4-squats2');
  const P = [
    { n: 'p1', wrist: p1, elbowHint: p1Hint, sc: { protract: 6, elevate: 10 }, palm: [0.3, 0, -1] },
    { n: 'p2', wrist: p2, elbowHint: [0.5, -0.3, 1], sc: { protract: 5, elevate: 14 }, palm: [0.5, 0, -1] },
    { n: 'lock', wrist: [1, r1(L.reach(5) - 0.3), -1], elbowHint: [0.3, 0, 1], sc: { protract: 4, elevate: 18 }, palm: [0.6, 0, -1] },
  ];
  let g = K.chOf(base); const out = {}, err = {};
  for (const k of [P[1], P[2]]) { const q = K.pressArm(base, k, g); err[k.n] = q.__err; g = K.chOf(q); delete q.__err; out[k.n] = armCh(q, 'r'); }
  { const q = K.pressArm(base, P[0], K.chOf(B_(base, out.p2))); err.p1 = q.__err; delete q.__err; out.p1 = armCh(q, 'r'); }
  out.lockHold = clone(out.lock); out.lockHold.elbow.flex = r1(out.lock.elbow.flex + 2);
  out.err = err;
  return out;
}
const B_ = (base, ch) => setArm(clone(base), 'r', ch);

// Two-hand kettlebell: move the right hand so its handle grip point sits at z = z0 (x, y kept), the hand orientation held
// close; the left arm is the mirror, so the grip width is exactly 2 * z0 in every pose (verify: within 1.5 cm)
const ARM_PATHS = ['ch.shoulder_r.plane', 'ch.shoulder_r.elev', 'ch.shoulder_r.axial', 'ch.elbow_r.flex', 'ch.wrist_r.pron', 'ch.wrist_r.flex', 'ch.wrist_r.dev'];
function fixGrip(pose, z0, { contacts = [], grip = 'handle', mirror = true } = {}) {
  const W0 = L.fk(pose, contacts), g0 = EQ.gripPoint(W0, 'r', grip).p, f0 = Q.rot(W0.wrist_r.q, [0, -1, 0]), a0 = Q.rot(W0.wrist_r.q, [0, 0, 1]);
  const objs = [(W) => { const g = EQ.gripPoint(W, 'r', grip).p; return [(g[0] - g0[0]) * 3, (g[1] - g0[1]) * 3, (g[2] - z0) * 6]; },
    (W) => V.sub(Q.rot(W.wrist_r.q, [0, -1, 0]), f0).map((v) => v * 0.6), (W) => V.sub(Q.rot(W.wrist_r.q, [0, 0, 1]), a0).map((v) => v * 0.6),
    ...ARM_PATHS.map((pp) => L.obj.reg(pp, L.getPath(pose, pp) ?? 0, 0.01)),
    (W, q) => { const r = []; const lim = { 'ch.wrist_r.flex': [-70, 70], 'ch.wrist_r.dev': [-20, 30], 'ch.elbow_r.flex': [0, 148] }; for (const [pp, [a, b]] of Object.entries(lim)) { const v = L.getPath(q, pp) ?? 0; r.push((Math.max(0, a - v) + Math.max(0, v - b)) * 3); } return r; }];
  const res = L.solvePose(clone(pose), ARM_PATHS, objs, { iters: 300 });
  const q = res.pose; for (const pp of ARM_PATHS) L.setPathV(q, pp, r1(L.getPath(q, pp)));
  if (mirror) for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) if (q.ch[`${j}_r`]) q.ch[`${j}_l`] = clone(q.ch[`${j}_r`]);
  return q;
}

// Resample a module's loop at the given times (sec): each sample becomes a key pose (optionally passed through fn)
function resample(ex, times, fn = (p) => p) {
  const tl = L.R.buildTimeline(ex), poses = {}, keyframes = [];
  times.forEach((t, i) => { const nm = `s${i}`; const p = clone(tl.pose(t)); for (const k of Object.keys(p)) if (!['root', 'ch', 'ik'].includes(k)) delete p[k]; poses[nm] = fn(p, t); keyframes.push({ t: +t.toFixed(3), pose: nm }); });
  ex.poses = poses; ex.keyframes = keyframes; return ex;
}

// One arm's wrist to a world target with a fixed elbow bend: shoulder channels solved with the joint limits as penalties
// (elev 0..200, plane -55..135), seeded from the previous solution of that side (state[s]) and a few standard guesses
// opt.grip: the target is the hand's handle grip point (not the wrist), the wrist free to bend so the fingers point down
function armTo(p, s, tgt, flex, state = {}, { wrist = { pron: 80, flex: 0, dev: 0 }, axial = 0, grip = false, auto = true } = {}) {
  // the elbow bends at least `flex`, more when the target is closer than that arm length
  if (auto) { const dist = V.len(V.sub(tgt, L.fk(p)[`shoulder_${s}`].p)); flex = r1(Math.min(145, Math.max(flex, L.flexFor(dist)))); }
  const q0 = clone(p); q0.ch[`elbow_${s}`] = { flex }; q0.ch[`wrist_${s}`] = clone(wrist);
  const paths = [`ch.shoulder_${s}.plane`, `ch.shoulder_${s}.elev`, `ch.shoulder_${s}.axial`, ...(grip ? [`ch.wrist_${s}.flex`, `ch.wrist_${s}.dev`] : [])];
  const lim = (W, q) => { const pl = L.getPath(q, paths[0]), e = L.getPath(q, paths[1]), r = [Math.max(0, 2 - e) * 6, Math.max(0, e - 200) * 6, Math.max(0, -55 - pl) * 6, Math.max(0, pl - 135) * 6];
    if (grip) { const wf = L.getPath(q, paths[3]), wd = L.getPath(q, paths[4]); r.push(Math.max(0, Math.abs(wf) - 60) * 6, Math.max(0, -18 - wd) * 6, Math.max(0, wd - 30) * 6); } return r; };
  const objs = [grip ? (W) => V.sub(EQ.gripPoint(W, s).p, tgt).map((v) => v * 3) : L.obj.at(`wrist_${s}`, tgt, 3), lim, L.obj.reg(paths[2], state[s] ? state[s][2] : axial, 0.02)];
  if (grip) objs.push((W) => V.sub(Q.rot(W[`wrist_${s}`].q, [0, -1, 0]), [0, -1, 0]).map((v) => v * 0.8));
  // with grip targets the elbow bend is set from the grip distance (hand length included)
  if (grip) { const dist2 = V.len(V.sub(tgt, L.fk(p)[`shoulder_${s}`].p)) - 7; flex = r1(Math.min(145, Math.max(flex, L.flexFor(dist2)))); q0.ch[`elbow_${s}`] = { flex }; }
  let best = null;
  for (const g of [state[s], [10, 20, 0], [60, 40, 0], [90, 60, 0], [30, 80, -30], [110, 40, 20], [-30, 30, 0]].filter(Boolean)) {
    const q = clone(q0); paths.forEach((pp, i) => L.setPathV(q, pp, g[i] ?? 0));
    const r = L.solvePose(q, paths, objs, { iters: 300 }); if (!best || r.cost < best.cost - 1e-6) best = r;
  }
  const q = best.pose; for (const pp of paths) L.setPathV(q, pp, r1(L.getPath(q, pp)));
  state[s] = paths.map((pp) => L.getPath(q, pp)); { const Wq = L.fk(q); state.err = Math.max(state.err || 0, V.len(V.sub(grip ? EQ.gripPoint(Wq, s).p : Wq[`wrist_${s}`].p, tgt))); }
  return q;
}

module.exports = { armTo, resample, fixGrip, pressKeys, pressArms, act, both, URLS, meta, swapText, DB2KB, pushPress, armCh, setArm, legCh, handsHip, keysFrom, kbR, done, D, T, H, EQ, L };
