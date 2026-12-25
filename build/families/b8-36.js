// Batch 8, package b8-36: shared bits for the band package (band rows, pulldowns, hinges, presses, core and forearm
// work, and the hanging-band barbell lifts). Builds on build/families/g3-meta.js (meta from a compact spec),
// b7-07.js (arm solved per key on a body that may change, band scan, measure range), b6-10.js, b5-bandpush.js and
// b3-shoulders.js without changing them.
//  - meta(spec): g3-meta build with the reference taken from the package list URL (videos or animated GIFs) and a
//    standard set of band cautions; writes build/meta/<id>.json and returns the meta.
//  - rackFront / rackSide: a rack upright to tie the band to.
const fs = require('fs');
const path = require('path');
const M = require('./g3-meta');

const SAFE = 'Stop if you feel sharp, radiating or nerve-type pain.';
const BAND = 'Check the band for nicks or tears before each session and anchor it to something that cannot move; a band that snaps or slips can hit the face.';
const BAND_RET = 'Band tension rises as it stretches: let it return under control rather than snapping back.';

function meta(spec) {
  const url = spec.url, num = (url.match(/\/(\d+)-/) || [])[1];
  const s = Object.assign({}, spec, { ref: [num, url, spec.name, false] });
  s.safety = Object.assign({ cautions: [], modify: [], regressions: [], progressions: [] }, spec.safety || {});
  const pre = [SAFE];
  if (spec.band !== false) pre.push(BAND, BAND_RET);
  s.safety.cautions = [...pre, ...s.safety.cautions.filter((c) => !pre.includes(c))];
  const m = M.build(s);
  if (spec.extra) spec.extra(m);
  const txt = JSON.stringify(require('../clean-meta')(m), null, 1);
  if (txt.includes(String.fromCharCode(0xa7))) throw new Error(`${spec.id}: section symbol`);
  fs.writeFileSync(path.join(__dirname, '../meta', `${spec.id}.json`), txt);
  return m;
}

// standard five-phase timeline used by b6-10 repKeys (setup, lift, hold, lower, reset)
// t: [setup, lift, hold, lower, reset] durations; lab / cue / breath per phase
function phases5(lab, cue, { t = [0.6, 1.1, 0.4, 1.8, 0.4], breath = ['inhale', 'exhale', 'hold', 'inhale', 'natural'], e = [0.3, 1, 1, 0.6, 0.3] } = {}) {
  const ids = ['setup', 'lift', 'hold', 'lower', 'reset'];
  let s = 0;
  return ids.map((id, i) => { const a = +s.toFixed(2); s += t[i]; return [id, lab[i], a, +s.toFixed(2), breath[i], e[i], cue[i]]; });
}

module.exports = { meta, phases5, SAFE };

/* ---------------- close-grip band pulldown (tall kneeling or seated) ---------------- */
// Band looped over a pull-up bar in front and above; both hands hold the band close together (neutral grip, palms
// facing). The wrist travels from reaching up and forward toward the bar to in front of the upper chest, the elbows
// driving down and slightly forward; the shoulder blades go from raised to drawn down. opt: { base: {pose, contacts},
// barDX (bar ahead of the shoulders), barH, half (hand z), up (reach angle above horizontal), fin: [dx, dy] of the wrist
// from the shoulder at the finish, lean: [start, end] trunk lean back (spine flex, deg), props(extra), rows }
function closePulldown(meta, opt) {
  const L = require('../lib'); const { V, r1, clone } = L;
  const F = require('./b3-shoulders'), EQ = require('./equip'), B5 = require('./b5-bandpush'), G = require('./b6-10'), X = require('./b7-07');
  const base = opt.base, half = opt.half ?? 6, UP = (opt.up ?? 64) * Math.PI / 180, [fx, fy] = opt.fin || [16, -6], lean = opt.lean || [0, -4];
  const body = (f) => { const p = clone(base.pose), e = G.ease(f); p.ch.spine_t6 = Object.assign({ rot: 0, latFlex: 0 }, p.ch.spine_t6, { flex: r1((base.pose.ch.spine_t6?.flex || 0) + lean[0] + (lean[1] - lean[0]) * e) }); p.ch.neck_c7 = { rot: 0, flex: 0 }; p.ch.head_c1 = { rot: 0, flex: r1(-8 + 4 * e) }; return p; };
  const S0 = L.fk(body(0), base.contacts).shoulder_r.p;
  const BX = r1(S0[0] + (opt.barDX ?? 60)), BH = opt.barH ?? r1(S0[1] + 95);
  const ANCHOR = [BX, r1(BH - 1.6), 0];
  const spec = (f) => ({
    sc: { protract: r1(6 - 8 * G.ease(f)), elevate: r1(16 - 22 * G.ease(f)) },
    at: (S) => {
      const R0 = L.reach(10), dz = half - S[2], rh = Math.sqrt(R0 * R0 - dz * dz);
      const w0 = [S[0] + rh * Math.cos(UP), S[1] + rh * Math.sin(UP), half], w1 = [S[0] + fx, S[1] + fy, half];
      const e = G.ease(f), wrist = G.lerp(w0, w1, e);
      return { wrist, elbow: F.elbowFor(S, wrist, G.lerp([0.6, 0.2, 0.5], [0.15, -1, 0.35], e)), wElbow: 0.6, palm: [0, 0, -1], wPalm: 2, guess: { plane: 60, elev: 150, axial: 0, flex: 10, pron: 90 } };
    },
  });
  return X.build(meta, {
    base, spec, mode: 'mirror', minLine: 0.5, skip: /^(hand|thumb|forearm)_/, planted: opt.planted,
    props: (ctx) => [EQ.pullupBar({ x: BX, height: BH, width: 120 }).prop, ...(opt.props ? opt.props(ctx) : []), B5.bandTwoHand({ anchor: ANCHOR, color: B5.COLOR.medium })],
    rows: (set, ctx) => {
      const { W0, WN, rep } = ctx;
      set('Elbow flexion', 'setup', `${X.d0(X.elbowAng(W0))} (arms reaching up toward the bar)`); set('Elbow flexion', 'peak', `${X.d0(X.elbowAng(WN))} with the hands in front of the upper chest`);
      set('Shoulder elevation', 'setup', `${X.d0(G.humElev(W0))} from the trunk`); set('Shoulder elevation', 'peak', `${X.d0(G.humElev(WN))} from the trunk`);
      set('Grip', 'setup', `Neutral, hands about ${Math.round(2 * half)} cm apart`); set('Grip', 'peak', 'Unchanged');
      set('Band', 'setup', `Over a bar ${BH} cm up, ${r1(BX - S0[0])} cm in front of the shoulders; strands ${rep.strand ? rep.strand[0] : ''} cm`); set('Band', 'peak', `Strands ${rep.strand ? rep.strand[1] : ''} cm at the bottom, clear of the head`);
      set('Tempo', 'setup', 'Stretch 0.6 s at the top'); set('Tempo', 'peak', '1.1 s down, 0.4 s squeeze, 1.8 s up');
      if (opt.rows) opt.rows(set, ctx);
    },
  });
}
module.exports.closePulldown = closePulldown;

const PULL_KIN = [['Elbow flexion', 'From nearly straight to about 100-120 degrees (common coaching)'], ['Shoulder elevation', 'From overhead to about 30-50 degrees from the trunk (common coaching)'],
  ['Grip', 'Close neutral grip; grip width and forearm orientation change lat activity only a little in the pulldown (Lusk 2010)', ['lusk2010']], ['Band', 'Two strands from the bar; tension rises as the band stretches (Andersen 2010)', ['andersen2010']], ['Tempo', 'About 1 s down and 2 s up (clinical opinion)']];
const PULL_MUS = { target: ['lats*'], synergist: ['biceps*', 'rhomboids_midtrap*', 'post_deltoid*', 'forearm_flexors*'], stabilizer: ['core', 'spinal_extensors*'], lengthened: ['lats*'] };
const PULL_NOTES = { lats: 'Pull the elbows down toward the ribs against the band.', biceps: 'Bend the elbows; the neutral grip shares the work with the brachialis.', rhomboids_midtrap: 'Draw the shoulder blades down and together.', post_deltoid: 'Helps take the arms down and back.', forearm_flexors: 'Hold the band.', core: 'Keeps the ribs down as the arms come down.', spinal_extensors: 'Hold the trunk tall.' };
module.exports.PULL = { KIN: PULL_KIN, MUS: PULL_MUS, NOTES: PULL_NOTES };

/* ---------------- hanging band technique (src/gear/b8-36-hbt.js) ---------------- */
// two kettlebells hanging on bands from the barbell sleeves, `out` cm from the bar centre, band `drop` cm long
const HBT = { out: 90, drop: 30, bell: 21 };
function hbtProps({ out = HBT.out, drop = HBT.drop, color = '#d9534f' } = {}) {
  return ['r', 'l'].map((s) => ({ id: `kb_${s}`, kind: 'kettlebell', center: [0, 0, 0], size: [15, HBT.bell, HBT.bell], params: { hbt: { side: s, out, drop, color } } }));
}
// lowest point of the hanging bells (cm) and their distance to body shapes, over the loop: bar from EQ.barAt(W, 'bar')
function hbtScan(ex, { out = HBT.out, drop = HBT.drop } = {}) {
  const L = require('../lib'); const { V, R } = L; const EQ = require('./equip');
  const tl = R.buildTimeline(ex); let low = 1e9, clr = 1e9;
  for (let i = 0; i <= 200; i++) {
    const W = R.evalPose(L.rig, tl.pose(ex.timeline.duration * i / 200), ex.contacts), b = EQ.barAt(W, 'bar');
    for (const sg of [1, -1]) {
      const top = V.add(b.c, V.scale(b.ax, sg * out)), bot = top[1] - drop - HBT.bell - 2;
      low = Math.min(low, bot);
      clr = Math.min(clr, EQ.lineClear(W, top, [top[0], bot, top[2]], 9, { skip: /^$/ }).d);
    }
  }
  return { low: +low.toFixed(1), clear: +clr.toFixed(1) };
}
module.exports.HBT = HBT; module.exports.hbtProps = hbtProps; module.exports.hbtScan = hbtScan;

/* ---------------- band twisting crunch (standing or tall kneeling) ---------------- */
// Hands held by the forehead on a band looped over a pull-up bar in front (two strands); the spine curls down (and the
// pelvis tilts about the hips when kneeling) while the trunk turns to the right (authored right), the hands staying
// fixed to the head (right arm solved with b5-bandcore armSide in the head frame, left mirrored). opt: { kneel, rot,
// flex, phases ids crunch/squeeze/return }
function twistCrunch(meta, opt) {
  const L = require('../lib'); const { V, Q, r1, clone } = L;
  const H = require('./hips'), EQ = require('./equip'), BC = require('./b5-bandcore'), C = require('./eq-cable');
  const id = meta.exercise.id, ROT = opt.rot ?? 30, SPLIT = { spine_l5: 0.15, spine_t12: 0.45, spine_t6: 0.4 };
  let body, contacts, fk;
  if (opt.kneel) {
    const B = require('./b5-cablearms'); const k = B.tallKneel({ thigh: 0, toePitch: 76 }); contacts = k.contacts;
    const P0 = -10, P1 = -32, SP1 = opt.flex ?? 58;
    body = (f) => { const p = B.pitchAboutHips(k.pose, contacts, r1(P0 + (P1 - P0) * f)); const sp = 4 + (SP1 - 4) * f; for (const j in SPLIT) p.ch[j] = { rot: r1(ROT * f * SPLIT[j]), flex: r1(sp * (j === 'spine_l5' ? 0.3 : 0.35)), latFlex: 0 }; const nk = 4 + 18 * f; p.ch.neck_c7 = { rot: 0, flex: r1(nk * 0.5) }; p.ch.head_c1 = { rot: 0, flex: r1(nk * 0.5) }; p.ch.sc_r = { protract: r1(4 + 4 * f), elevate: 2 }; p.ch.sc_l = clone(p.ch.sc_r); return p; };
    fk = (p) => L.fk(p, contacts);
  } else {
    const { makeFamily } = require('./lunge'); const FAM = makeFamily({ toe: 6, half: 10 }); contacts = FAM.contacts;
    const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
    const K = { l5: [0, 14], t12: [0, 26], t6: [0, 24], pitch: [0, -12], knee: [6, 14], x: [0, -7], neck: [0, 10] };
    const lerp = (a, f) => a[0] + (a[1] - a[0]) * f;
    body = (f) => { const sp = FAM.rootY({ root: [lerp(K.x, f), 88, 0], pitch: lerp(K.pitch, f), spine: { l5: lerp(K.l5, f), t12: lerp(K.t12, f), t6: lerp(K.t6, f) }, feet }, lerp(K.knee, f)); const p = FAM.pose(sp), nk = lerp(K.neck, f); for (const j in SPLIT) p.ch[j] = Object.assign({}, p.ch[j], { rot: r1(ROT * f * SPLIT[j]) }); p.ch.neck_c7 = { rot: 0, flex: r1(nk * 0.5) }; p.ch.head_c1 = { rot: 0, flex: r1(nk * 0.5) }; p.ch.sc_r = { protract: 8, elevate: 4 }; p.ch.sc_l = { protract: 8, elevate: 4 }; return p; };
    fk = (p) => FAM.fk(p);
  }
  const spec = (W) => { const hq = W.head_c1.q, at = (v) => V.add(W.head_c1.p, Q.rot(hq, v)); return { grip: at(opt.grip || [21, 6, 6]), axis: Q.rot(hq, [0.2, 1, 0]), palm: Q.rot(hq, [0, 0, -1]), wPalm: 1.5, elbow: at([8, -24, 15]), wElbow: 0.3, guess: { plane: 60, elev: 120, axial: -40, pron: 40, flex: 130 } }; };
  const FR = [0, 0.2, 0.4, 0.6, 0.8, 1], poses = {}, err = {};
  FR.forEach((f, i) => { let p = BC.armSide(body(f), contacts, 'r', spec); err[`k${i}`] = p.__err; p = C.mirrorArm(p); poses[`k${i}`] = p; });
  poses.squeeze = clone(poses.k5);
  const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration, ks = FR.map((_, i) => `k${i}`);
  const seg = (t0, t1, names) => names.map((n, i) => ({ t: +(t0 + ((t1 - t0) * i) / (names.length - 1)).toFixed(3), pose: n }));
  const keyframes = [{ t: 0, pose: 'k0' }, ...seg(ph.crunch.start, ph.crunch.end, ks), { t: ph.squeeze.end, pose: 'squeeze' }, ...seg(ph.return.start, ph.return.end, ks.slice().reverse()).slice(1), { t: D, pose: 'k0' }];
  const W0 = fk(poses.k0), g0 = EQ.barAt(W0).c;
  const BAR_X = r1(g0[0] + (opt.barDX ?? 80)), BAR_H = opt.barH ?? 218, bar = EQ.pullupBar({ x: BAR_X, height: BAR_H });
  const ex = H.module_(meta, contacts, poses, keyframes);
  ex.props = [bar.prop, ...(opt.props ? opt.props(W0) : []), BC.band('band', { joint: 'wrist_r', with: 'wrist_l' }, [BAR_X, BAR_H - 1.6, 0])];
  const rep = BC.scan(ex, { measure: BC.MEASURE.trunkFlexion, skip: /^(hand|thumb|forearm)_/ });
  ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(rep.peak - 6), max: Math.ceil(rep.peak + 6) };
  BC.gate(id, rep, { minBand: 0.3 });
  const Wb = fk(poses.k5), set = H.setKin(ex), rot = (c) => c.spine_l5.rot + c.spine_t12.rot + c.spine_t6.rot, sp = (c) => c.spine_l5.flex + c.spine_t12.flex + c.spine_t6.flex;
  set('Trunk flexion', 'setup', `${BC.deg(BC.MEASURE.trunkFlexion(W0))} from vertical (pelvis to C7)`); set('Trunk flexion', 'peak', `${BC.deg(BC.MEASURE.trunkFlexion(Wb))} from vertical; spine channels ${BC.deg(sp(poses.k5.ch))} of flexion`);
  set('Trunk rotation', 'setup', 'Square to the front'); set('Trunk rotation', 'peak', `${BC.deg(rot(poses.k5.ch))} to the right (spine channels, mostly thoracic)`);
  set('Hands', 'setup', `By the forehead; band over a bar ${BAR_H} cm up, ${Math.round(BAR_X - g0[0])} cm in front of the hands`); set('Hands', 'peak', 'Unchanged relative to the head');
  set('Band', 'setup', `Two strands from the bar, at least ${rep.band.d} cm from the body`); set('Band', 'peak', 'Taut through the crunch');
  set('Tempo', 'setup', 'Pause 0.5 s tall'); set('Tempo', 'peak', `${r1(ph.crunch.end - ph.crunch.start)} s down and round, ${r1(ph.squeeze.end - ph.squeeze.start)} s squeeze, ${r1(ph.return.end - ph.return.start)} s up`);
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  arm err ${JSON.stringify(err)}\n  ${JSON.stringify(rep)}`);
  return ex;
}
module.exports.twistCrunch = twistCrunch;
const CRUNCH = {
  muscles: { target: ['obliques*', 'core'], synergist: [], stabilizer: ['forearm_flexors*', 'lats*', 'glute_max*'] },
  notes: { obliques_r: 'The right internal oblique turns the trunk to the right as you curl down.', obliques_l: 'The left external oblique turns the trunk to the right with the curl.', core: 'Rectus abdominis curls the spine down against the band.', forearm_flexors: 'Hold the band.', lats: 'Hold the hands by the head.', glute_max: 'Keep the hips steady.' },
  kin: [['Trunk flexion', 'The spine curls down mostly through the thoracic segments (common coaching)'], ['Trunk rotation', 'About 25-35 degrees to one side; the obliques are the main rotators (McGill 1998)', ['mcgill1998']], ['Hands', 'Fixed by the forehead: the band resists the trunk, not the arms (common coaching)'], ['Band', 'Looped over a bar in front and above; abdominal activity in resisted crunches is high (Escamilla 2006)', ['escamilla2006']], ['Tempo', 'About 1.2 s down, 2 s up (clinical opinion)']],
};
module.exports.CRUNCH = CRUNCH;

/* ---------------- band bar (a light bar with a band to each end) ---------------- */
// the bar is the b7-31 stick (dowel drawn as a steel training bar); one band per hand
function bandBar({ length = 120, d = 3 } = {}) {
  const S = require('./b7-31');
  return S.stickProp({ length, d, id: 'bandbar', color: '#3a3f48' });
}
module.exports.bandBar = bandBar;
// least clearance (cm) of the band bar (between and beyond the hands) to the body over the loop
function barClear(ex, { length = 120, r = 1.5 } = {}) {
  const L = require('../lib'); const { V, R } = L; const EQ = require('./equip');
  const tl = R.buildTimeline(ex); let best = { d: 1e9 };
  for (let i = 0; i <= 200; i++) {
    const t = ex.timeline.duration * i / 200, W = R.evalPose(L.rig, tl.pose(t), ex.contacts), b = EQ.barAt(W, 'handle');
    const c = EQ.segmentClear(W, V.sub(b.c, V.scale(b.ax, length / 2)), V.add(b.c, V.scale(b.ax, length / 2)), r, { skip: /^(hand|thumb|forearm)_/, n: 24 });
    if (c.d < best.d) best = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
  }
  return best;
}
module.exports.barClear = barClear;

// X.build (b7-07) variant that solves the right hand's GRIP point (b5-bandcore armSide: grip, axis, palm, elbow) so a
// rigid two-hand bar keeps a constant grip width; the left arm is mirrored. opt: { bodyAt(f), contacts, FS,
// grip(f) -> (W) => armSide spec, sc(f), props(ctx), bands (run the band scan), minLine, skip, rows(set, ctx) }
function gripBuild(meta, opt) {
  const L = require('../lib'); const { clone } = L;
  const H = require('./hips'), BC = require('./b5-bandcore'), C = require('./eq-cable'), G = require('./b6-10'), X = require('./b7-07');
  const FS = opt.FS || [0, 0.2, 0.4, 0.6, 0.8, 1], keys = [], err = [];
  let prev = null;
  for (const f of FS) {
    const p = clone(opt.bodyAt(f)); if (opt.sc) { p.ch.sc_r = opt.sc(f); p.ch.sc_l = clone(p.ch.sc_r); }
    const sp = opt.grip(f), g = prev;
    let q = BC.armSide(p, opt.contacts, 'r', (W) => Object.assign(sp(W), g ? { guess: g } : {})); prev = C.guessOf(q); err.push(q.__err && q.__err.grip); q = C.mirrorArm(q); keys.push(q);
  }
  const { poses, keyframes } = G.repKeys(meta, keys, FS);
  const ex = H.module_(meta, opt.contacts, poses, keyframes);
  const W0 = L.fk(keys[0], opt.contacts), WN = L.fk(keys[keys.length - 1], opt.contacts), ctx = { keys, W0, WN, ex };
  ex.props = opt.props(ctx);
  ctx.rep = opt.bands ? G.bandCheck(meta.exercise.id, ex, { planted: meta.checks.plantedContacts, minLine: opt.minLine ?? 0.5, skip: opt.skip, maxJump: 6 }) : {};
  const peak = X.measureRange(ex);
  if (opt.rows) opt.rows(G.setter(ex), ctx);
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  grip err ${JSON.stringify(err)} peak ${peak}\n  ${JSON.stringify(ctx.rep)}`);
  return { ex, ctx };
}
module.exports.gripBuild = gripBuild;
