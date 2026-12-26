// Batch 8 package b8-31 (cable arm, shoulder-rotation, pulldown and pullover work, machine crunches, hack and calf
// variants). Shared helpers for the package's authors, built on b7-04.js (meta / check / handles), b7-06.js (arm channels,
// seq / assemble), eq-cable.js, equip.js and hips.js without changing any of them.
//  - base(id): an existing module (src/exercises/<id>.json) to derive a variant from (poses, keyframes, contacts, props).
//  - phasesFrom(baseId, texts, opt): the base module's phase ids and timing in the b7-04 PULL format with new cue texts,
//    so a derived module can keep the base keyframes.
//  - metaVariant(baseId, id, edit): clone a base meta file (build/meta/<baseId>.json) and edit it for a close variant
//    (used where an existing parametric author makes the module, e.g. hackAuthor / legPressAuthor).
//  - finish(id, meta, parts, opt): module_ + props + b7-04 check (floor, slides, jumps, lines, limits, measure range).
//  - ref(url, title): the movement reference reference block (videos or animated GIFs), movement reference only.
const fs = require('fs');
const path = require('path');
const L = require('../lib');
const { V, r1, clone } = L;
const H = require('./hips');
const EQ = require('./equip');
const M = require('./b7-04');

const ROOT = path.join(__dirname, '../..');
const base = (id) => JSON.parse(fs.readFileSync(path.join(ROOT, 'src/exercises', `${id}.json`), 'utf8'));
const ref = (url, title) => [(url.match(/\/(\d+)-/) || [])[1], url, title, false];

// texts: 5 (or as many as the base phases) cue texts; labels / effort optional overrides
function phasesFrom(baseId, texts, { labels = null, effort = null } = {}) {
  const b = base(baseId), ph = b.timeline.phases;
  if (texts.length !== ph.length) throw new Error(`phasesFrom ${baseId}: ${ph.length} phases, ${texts.length} texts`);
  const ef = effort || ph.map((p, i) => (i === 0 || i === ph.length - 1 ? 0.3 : p.breath === 'inhale' ? 0.6 : p.breath === 'hold' ? 1 : 0.9));
  return ph.map((p, i) => [p.id, labels ? labels[i] : p.label, p.start, p.end, p.breath, ef[i], texts[i]]);
}

function metaVariant(baseId, id, edit) {
  const m = JSON.parse(fs.readFileSync(path.join(__dirname, '../meta', `${baseId}.json`), 'utf8'));
  m.exercise.id = id;
  edit(m);
  const txt = JSON.stringify(require('../clean-meta')(m), null, 1);
  if (txt.includes(String.fromCharCode(0xa7))) throw new Error(`${id}: section symbol`);
  fs.writeFileSync(path.join(__dirname, '../meta', `${id}.json`), txt);
  return m;
}
// movement reference reference block for metaVariant
function refBlock(url, title) {
  const gif = /animated-gifs/.test(url);
  return { source: '', productRef: (url.match(/\/(\d+)-/) || [])[1], title, url, listing: `${gif ? 'Animated GIF' : 'Video'} (title and number from the catalog listing; the page could not be read from this environment, so the movement follows the exercise name and standard coaching)`, note: '' };
}
function gvSource(url, title) { return { id: 'movement-reference', title: `${title}, ${/animated-gifs/.test(url) ? 'animated GIF' : 'video'} (movement reference)`, url }; }

// parts: { poses, keyframes, contacts, props }; opt: b7-04 check options (lines, planted, measure, probe, ...)
function finish(id, meta, parts, opt = {}) {
  const ex = H.module_(meta, parts.contacts, parts.poses, parts.keyframes);
  ex.props = parts.props;
  const { rep, fail } = M.check(id, ex, opt);
  return { ex, rep, fail };
}
const write = (ex) => L.write(ex);
const d = (v) => `≈${Math.round(v)}°`;

module.exports = { base, ref, phasesFrom, metaVariant, refBlock, gvSource, finish, write, d, M, ROOT };

/* ---------------- standing 90/90 shoulder rotation (cable-90-degrees-internal-rotation-catch layout) ---------------- */
// Standing tall, feet about hip width (planted), left hand on the hip; right upper arm out at shoulder height (PLANE
// degrees forward of the frontal plane), elbow bent 90 degrees and held still while the forearm rotates about the upper
// arm. The forearm angle a is measured from vertical-up (0) toward forward-level (90). opt: { from, to (forearm angles at
// the start / end of the concentric phase), anchor(g0, g1) -> [x, y, z] (pulley from the start / end grip points),
// towerOffset }. Returns { ex, rep, fail, poses, contacts, ANCHOR, fa(W) }.
function rot9090(id, meta, { from, to, anchor, towerOffset = [10, 0], N = 10 } = {}) {
  const F = require('./b3-shoulders'), C = require('./eq-cable'), B = require('./b5-cablepull'), X = require('./b6-08');
  const FLEX = 90, PLANE = 10;
  const st = F.standing({ stance: 14, knee: 8 }), contacts = st.contacts;
  let b0 = clone(st.pose); b0.ch.neck_c7 = { rot: 0, flex: 0 }; b0.ch.head_c1 = { rot: 0, flex: -2 };
  b0 = B.leftHandOnHip(b0); b0.ch.sc_r = { protract: 2, elevate: 2 };
  const trunkAt = () => clone(b0);
  const W0 = L.fk(b0, contacts), S = W0.shoulder_r.p, UAD = B.armDir(PLANE, 90), E = V.add(S, V.scale(UAD, L.UA));
  const guess = { plane: PLANE, elev: 90, axial: 80, pron: 90, flex: FLEX };
  const t0 = C.armR(b0, contacts, { flex: FLEX, elbow: E, wElbow: 5, palm: [1, 0, 0], guess });
  const RF = V.len(V.sub(EQ.gripPoint(L.fk(t0, contacts), 'r').p, L.fk(t0, contacts).elbow_r.p));
  const FWD = V.norm(V.sub([1, 0, 0], V.scale(UAD, UAD[0])));
  const angAt = (k) => (from + (to - from) * k) * Math.PI / 180;
  const fdir = (k) => { const a = angAt(k); return V.norm(V.add(V.scale([0, 1, 0], Math.cos(a)), V.scale(FWD, Math.sin(a)))); };
  const tang = (k) => { const a = angAt(k); return V.norm(V.add(V.scale([0, 1, 0], -Math.sin(a)), V.scale(FWD, Math.cos(a)))); };
  // the guess for the first solved key: axial follows the forearm angle (80 at forearm up; the catch's seed)
  const g1 = { ...guess, axial: 80 - (from > 45 ? 70 : 0) };
  const { poses, err, names } = X.pullKeys2({ reverse: false, mirror: false, N, contacts, trunkAt, guess: g1, flexAt: () => FLEX,
    gripAt: (f, k) => V.add(E, V.scale(fdir(k), RF)), elbowAt: () => E, wElbowAt: () => 4, palmAt: (f, k) => tang(k), wPalm: 2, wAxial: 0.002 });
  const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });
  const g0 = EQ.gripPoint(L.fk(poses.start, contacts), 'r').p, gE = EQ.gripPoint(L.fk(poses.end, contacts), 'r').p;
  const ANCHOR = anchor(g0, gE).map(r1);
  const props = [EQ.cableTower(ANCHOR, { offset: towerOffset, height: Math.max(215, ANCHOR[1] + 15) }), M.handle(ANCHOR)];
  let hb = { d: 1e9 }, drift = 0;
  const Es = L.fk(poses.start, contacts).elbow_r.p;
  const out = finish(id, meta, { poses, keyframes, contacts, props }, { lines: [{ anchor: ANCHOR, side: 'r' }], measure: 'rootTravel', probe: (W) => {
    const c = M.gripClear(W, 'r', ['head', 'ear_r', 'chest', 'pecs_r']); if (c.d < hb.d) hb = c;
    drift = Math.max(drift, V.len(V.sub(W.elbow_r.p, Es)));
  } });
  if (hb.d < 0) out.fail(`handle into the body ${JSON.stringify(hb)}`);
  if (drift > 3) out.fail(`elbow moves ${drift.toFixed(2)} cm`);
  const fa = (W) => V.angle(V.sub(W.wrist_r.p, W.elbow_r.p), [0, 1, 0]);
  const Ws = L.fk(poses.start, contacts), We = L.fk(poses.end, contacts), set = H.setKin(out.ex);
  const C2 = require('./eq-cable');
  const fdesc = (W) => { const a = fa(W); return a < 20 ? 'pointing up' : a > 70 && a < 110 ? 'about level, forward' : a >= 110 ? 'below level, forward-down' : 'between up and forward'; };
  set('Shoulder rotation', 'setup', `Forearm ${d(fa(Ws))} from vertical (${fdesc(Ws)})`); set('Shoulder rotation', 'peak', `Forearm ${d(fa(We))} from vertical (${fdesc(We)})`);
  set('Elbow flexion', 'setup', d(C2.elbowAng(Ws))); set('Elbow flexion', 'peak', d(C2.elbowAng(We)));
  set('Shoulder abduction', 'setup', `Upper arm ${d(B.armTrunk(Ws))} from the trunk, ${PLANE} degrees forward of the frontal plane`); set('Shoulder abduction', 'peak', `Unchanged (elbow moves at most ${r1(drift)} cm)`);
  const ph = meta.timeline.phases;
  set('Cable', 'setup', `Pulley ${Math.round(Math.abs(ANCHOR[0] - g0[0]))} cm ${ANCHOR[0] > g0[0] ? 'in front of' : 'behind'} the hand, ${ANCHOR[1]} cm high`); set('Cable', 'peak', `Clear of the body by at least ${out.rep.line.d} cm`);
  set('Tempo', 'setup', `Pause ${ph[0].end} s`); set('Tempo', 'peak', `${r1(ph[1].end - ph[1].start)} s rotate, ${r1(ph[2].end - ph[2].start)} s hold, ${r1(ph[3].end - ph[3].start)} s back`);
  console.log(`${meta.exercise.name}: wrote ${write(out.ex)}\n  keys ${JSON.stringify(err)} RF ${RF.toFixed(1)} anchor ${ANCHOR}\n  ${JSON.stringify(out.rep)}\n  hb ${JSON.stringify(hb)} drift ${drift.toFixed(2)}`);
  return { ...out, poses, contacts, ANCHOR, fa };
}
// shared meta parts for the 90/90 rotations
const ROT_KIN = (extra) => [['Shoulder rotation', extra], ['Elbow flexion', 'Fixed at about 90 degrees (clinical opinion)'], ['Shoulder abduction', 'Upper arm level, out to the side, a little forward of the frontal plane (scapular plane, clinical opinion)'], ['Cable', 'The pulley height sets where in the range the cable resists most: the pull is hardest where the cable runs square to the forearm (mechanics)'], ['Tempo', 'Slow and controlled, about 1.5 s each way with a short hold (clinical opinion)']];
const ROT_SAFETY = (o = {}) => Object.assign({ cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Shoulder instability or pain at the front of the shoulder in the 90/90 position: skip it or start with the arm lower (shoulder impingement is common in recreational weight trainers, J Strength Cond Res 2014).', 'Use a light load; this is control work for the rotator cuff, not a strength lift.'], modify: ['Start with the upper arm at 45 degrees of abduction, or the elbow resting on a bench.'], regressions: ['Band version.', 'Side-lying dumbbell rotation.'], progressions: ['Slower lowering (3 s).', 'Half-kneeling version.'] }, o);
module.exports.rot9090 = rot9090; module.exports.ROT_KIN = ROT_KIN; module.exports.ROT_SAFETY = ROT_SAFETY;

/* ---------------- elbow-at-the-side rotation (cable-kneeling-shoulder-external-rotation layout), any base ---------------- */
// The right upper arm hangs with the elbow a little out from the ribs, bent 90 degrees; the forearm swings about the upper
// arm (phi: 0 = straight ahead, + = out to the right, - = across the stomach). rot: list of phi for the concentric keys
// (start .. end). base: { pose, contacts }; anchorAt(gripAtStart, gripAtEnd) -> anchor. Plays with the meta's five phases
// (b7-06 assemble). Returns { ex, rep, fail, ANCHOR, foreAng }.
function sideRotation(id, meta, { st, rot, anchorAt, towerOffset = [0, 12], extraProps = [] }) {
  const C = require('./eq-cable'), CA = require('./b5-cablearms'), B = require('./b5-cablepull'), X6 = require('./b7-06');
  let b0 = clone(st.pose);
  b0.ch.sc_r = { protract: 0, elevate: 0 }; b0.ch.neck_c7 = { rot: 0, flex: 0 }; b0.ch.head_c1 = { rot: 0, flex: 0 };
  b0 = B.leftHandOnHip(b0);
  const W0 = L.fk(b0, st.contacts), S = W0.shoulder_r.p;
  const u = V.norm([0.05, -1, 0.16]), E = V.add(S, V.scale(u, L.UA));
  const fwd = V.norm(V.sub([1, 0, 0], V.scale(u, u[0]))), lat = V.norm(V.cross(fwd, u)).map((v) => -v);
  const dirAt = (phi) => { const c = Math.cos(phi * Math.PI / 180), s = Math.sin(phi * Math.PI / 180); return V.add(V.scale(fwd, c), V.scale(lat, s)); };
  const palmAt = (phi) => { const c = Math.cos(phi * Math.PI / 180), s = Math.sin(phi * Math.PI / 180); return V.add(V.scale(fwd, s), V.scale(lat, -c)); };
  const g0 = { plane: 20, elev: 10, axial: 0, pron: 90, flex: 90 };
  const m0 = C.armR(b0, st.contacts, { flex: 90, elbow: E, wElbow: 4, grip: V.add(E, V.scale(dirAt(0), 30)), wGrip: 1, palm: palmAt(0), guess: g0, axialRef: 0, wAxial: 0.01, wDev: 0.05 });
  const Wm = L.fk(m0, st.contacts), gd = V.len(V.sub(EQ.gripPoint(Wm, 'r').p, Wm.elbow_r.p)), Em = Wm.elbow_r.p;
  // solve from phi = 0 outward in both directions so each key starts from a neighbour on the same branch
  const sol = {}; let g = C.guessOf(m0);
  const order = rot.map((phi, i) => [phi, i]).sort((a, b) => Math.abs(a[0]) - Math.abs(b[0]));
  const errs = {};
  for (const [phi, i] of order) {
    const nb = Object.entries(sol).sort((a, b) => Math.abs(rot[a[0]] - phi) - Math.abs(rot[b[0]] - phi))[0];
    const gg = nb ? C.guessOf(nb[1]) : g;
    const q = C.armR(b0, st.contacts, { flex: 90, lockUA: true, grip: V.add(Em, V.scale(dirAt(phi), gd)), palm: palmAt(phi), guess: { ...gg, flex: 90 }, axialRef: gg.axial, wAxial: 0.002, wDev: 0.05 });
    errs[i] = q.__err; sol[i] = q;
  }
  const keys = rot.map((_, i) => C.strip(sol[i]));
  const Ws = L.fk(keys[0], st.contacts), We = L.fk(keys[keys.length - 1], st.contacts);
  const ANCHOR = anchorAt(EQ.gripPoint(Ws, 'r').p, EQ.gripPoint(We, 'r').p).map(r1);
  const props = [...extraProps, EQ.cableTower(ANCHOR, { offset: towerOffset }), M.handle(ANCHOR)];
  const ex = X6.assemble(meta, st.contacts, keys, props, { linear: false });
  let hc = { d: 1e9 }, drift = 0;
  const { rep, fail } = M.check(id, ex, { lines: [{ anchor: ANCHOR, side: 'r' }], measure: meta.checks.measure.name, probe: (W, pz, t) => { const c = CA.handleClear(W); if (c.d < hc.d) hc = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) }; drift = Math.max(drift, V.len(V.sub(W.elbow_r.p, Ws.elbow_r.p))); } });
  if (hc.d < 0) fail(`handle into the body ${JSON.stringify(hc)}`);
  if (drift > 0.05) fail(`elbow moves ${drift.toFixed(3)} cm`);
  const foreAng = (W) => { const f = V.norm(V.sub(W.wrist_r.p, W.elbow_r.p)); return Math.atan2(f[2], f[0]) * 180 / Math.PI; };
  console.log(`  keys ${JSON.stringify(errs)} gd ${gd.toFixed(1)} anchor ${ANCHOR}\n  ${JSON.stringify(rep)}\n  handle ${JSON.stringify(hc)} drift ${drift.toFixed(3)}`);
  return { ex, rep, fail, ANCHOR, foreAng, Ws, We, drift, keys };
}
module.exports.sideRotation = sideRotation;

// measure range around the authored peak (b6-08 measurePeak, the verify formula)
function autoMeasure(ex, pad = 4) {
  const X8 = require('./b6-08');
  ex.checks.measure = { name: ex.checks.measure.name, min: 0, max: 1e6 };
  const pk = X8.measurePeak(ex);
  ex.checks.measure = { name: ex.checks.measure.name, min: Math.max(0, Math.floor(pk - pad)), max: Math.ceil(pk + pad) };
  return pk;
}
module.exports.autoMeasure = autoMeasure;

/* ---------------- two-hand lat bar pulldown on any base (cable-kneeling-pulldown's arm path) ---------------- */
// trunkAt(f, k) -> pose (k eased 0 top .. 1 bottom); HALF: half the grip width; topFlex: elbow at the top. The grips start
// 4 cm in front of the shoulders with the arms long and finish at the upper chest. Returns { poses, names, keyframes, G0,
// G1, err }.
function pulldownKeys(meta, contacts, trunkAt, { HALF = 26, topFlex = 10, gx = 6, gy = 1, plEnd = -15, elEnd = 40, ro = 7.5, N = 16, plStart = 20, reverse = false, guess = null } = {}) {
  const B = require('./b5-cablepull'), X = require('./b6-08');
  const W0 = L.fk(trunkAt(0, 0), contacts), W1 = L.fk(trunkAt(1, 1), contacts), S0 = W0.shoulder_r.p, S1 = W1.shoulder_r.p;
  const R0 = L.reach(topFlex) + ro;
  const G0 = [r1(S0[0] + 4), r1(S0[1] + Math.sqrt(Math.max(1, R0 * R0 - 16 - (HALF - S0[2]) ** 2))), HALF];
  const G1 = [r1(B.extreme(W1, 'chest', [1, 0, 0])[0] + gx), r1(S1[1] + gy), HALF];
  const D0 = B.armDir(plStart, 160), D1 = B.armDir(plEnd, elEnd);
  const gripAt = (f, k) => { const g = B.lerpV(G0, G1, k); g[0] += 6 * Math.sin(Math.PI * k); g[2] = HALF; return g; };
  const elbowAt = (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA));
  const palmAt = (f, k, W) => { const u = V.norm(V.sub(gripAt(f, k), elbowAt(f, k, W))); return V.norm(V.sub([1, 0, 0], V.scale(u, u[0]))); };
  const { poses, err, names } = X.pullKeys2({ reverse, wAxial: 0.004, contacts, trunkAt, guess: guess || { plane: plStart, elev: 160, axial: 0, pron: 90, flex: topFlex },
    gripAt, elbowAt, wElbowAt: () => 0.25, palmAt, axis: [0, 0, 1], wPalm: 2, N });
  const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });
  return { poses, names, keyframes, G0, G1, err };
}
module.exports.pulldownKeys = pulldownKeys;

/* ---------------- straight-arm pullover arc on any base (cable-straight-arm-pulldown's arm path) ---------------- */
// The grips travel on a sagittal arc about the shoulders with the elbows fixed (FLEX); theta = angle of the shoulder-to-
// grip line from straight down (90 = level, 180 = straight up). th0 -> th1 (or the lowest theta keeping the bar barGap cm
// off the body when th1 is null). opt.rope: a rope (hands close, palms facing) instead of an overhand bar.
function pulloverKeys(meta, contacts, trunkAt, { FLEX = 12, HALF = 22, BAR = 50, th0 = 112, th1 = null, barGap = 2.5, rope = false, N = 12, guess = null } = {}) {
  const B = require('./b5-cablepull');
  const R0 = L.reach(FLEX) + 7.2;
  const gripOn = (S, th) => { const h = Math.sqrt(R0 * R0 - (HALF - S[2]) ** 2), a = th * Math.PI / 180; return [S[0] + h * Math.sin(a), S[1] - h * Math.cos(a), HALF]; };
  const barClr = (W, g) => { const gl = [g[0], g[1], -g[2]], ext = rope ? 4 : BAR / 2 - HALF; return EQ.segmentClear(W, V.add(g, [0, 0, ext]), V.add(gl, [0, 0, -ext]), 1.5, { skip: /^(hand|thumb|forearm)_/ }).d; };
  const Wb = L.fk(trunkAt(1, 1), contacts), Sb = Wb.shoulder_r.p;
  const T1 = th1 ?? r1(B.bis(-20, 80, (th) => barClr(Wb, gripOn(Sb, th)) < barGap));
  const palmAt = rope ? () => [0, 0, -1] : (f, k) => { const a = (th0 + (T1 - th0) * k) * Math.PI / 180; return [-Math.cos(a), -Math.sin(a), 0]; };
  const axis = rope ? null : [0, 0, 1];
  const r = B.pullKeys({
    contacts, trunkAt, guess: guess || (rope ? { plane: 85, elev: 110, axial: 0, pron: 90, flex: FLEX } : { plane: 85, elev: 110, axial: -40, pron: 170, flex: FLEX }), flexAt: () => FLEX, N,
    gripAt: (f, k, W) => gripOn(W.shoulder_r.p, th0 + (T1 - th0) * k),
    elbowAt: (f, k, W) => { const S = W.shoulder_r.p, g = gripOn(S, th0 + (T1 - th0) * k); return V.add(V.add(S, V.scale(V.norm(V.sub(g, S)), L.UA)), [0, 0, 2]); }, wElbowAt: () => 0.4,
    palmAt, ...(axis ? { axis } : {}),
  });
  const keyframes = B.pullFrames(meta, r.names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });
  return { poses: r.poses, names: r.names, err: r.err, keyframes, th1: T1, gripOn, R0 };
}
module.exports.pulloverKeys = pulloverKeys;

/* ---------------- seated lever crunch machine (lever_machine, axis 'z', single arm; author-lever-lying-crunch.js layout) ---------------- */
// Seated on the machine seat, feet on the floor under a fixed foot roller (planted), a padded lever on the upper chest with
// a handle each side beside the shoulders. The trunk curls forward (spine flexion, chin tucked) from tall to crunched;
// opt.rot / opt.lat add trunk rotation / side bend toward the right through the crunch (oblique version). The lever's pivot
// is the circle through the pad points at three trunk positions, so the pad rides on the sternum. Returns { ex, rep, M }.
function seatedCrunch(id, meta, { flex = { l5: 12, t12: 28, t6: 22 }, neck = 18, rot = 0, lat = 0, N = 6, HZ = 21, PADT = 4, padGap = 2.8, maxOffArc = 1.2 } = {}) {
  const GL = require('./gear-lever'), G3 = require('./gear-g3m'), C = require('./eq-cable'), X6 = require('./b7-06');
  const SEAT = { x: 0, y: 46, d: 38, w: 40, t: 8 };
  const M0 = GL.machine('chest_press', { seat: SEAT, back: null });
  const st = GL.seated(M0, { feet: 'floor', knee: 88, stance: 13, footAhead: 2, lean: 0 }), contacts = st.contacts;
  const flat = clone(st.pose); flat.ch.neck_c7 = { rot: 0, flex: 0 }; flat.ch.head_c1 = { rot: 0, flex: 2 };
  const sp3 = ['spine_l5', 'spine_t12', 'spine_t6'], rs = [0.2, 0.4, 0.4];
  const at = (f) => { const p = clone(flat); sp3.forEach((j, i) => { p.ch[j] = { rot: r1(rot * rs[i] * f), flex: r1((p.ch[j].flex || 0) + [flex.l5, flex.t12, flex.t6][i] * f), latFlex: r1(lat * rs[i] * f) }; }); p.ch.neck_c7 = { rot: r1(-rot * 0.1 * f), flex: r1(neck * 0.6 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(2 + neck * 0.4 * f) }; return p; };
  const Wf = L.fk(at(0), contacts), Wm = L.fk(at(0.5), contacts), Wc = L.fk(at(1), contacts);
  const CHEST = ['chest', 'ribcage', 'pecs_r', 'pecs_l'];
  const sp = V.add(Wf.neck_c7.p, V.scale(V.sub(Wf.spine_t6.p, Wf.neck_c7.p), 0.36)), nrm = (W) => { const dd = V.norm(V.sub(W.spine_t6.p, W.neck_c7.p)); return [-dd[1], dd[0], 0]; };
  const depth = 30 - Math.min(...CHEST.map((s) => EQ.pointShape(Wf, V.add(sp, V.scale(nrm(Wf), 30)), s)));
  const off = r1(depth + PADT / 2 + padGap), follow = { grip: null, joints: ['neck_c7', 'spine_t6'], t: 0.36, off };
  const padAt = (W) => { const a = W.neck_c7.p, c = W.spine_t6.p, p = V.add(a, V.scale(V.sub(c, a), 0.36)), dd = V.norm([c[0] - a[0], c[1] - a[1], 0]); return V.add(p, [-dd[1] * off, dd[0] * off, 0]); };
  const P0 = padAt(Wf), Pm = padAt(Wm), P1 = padAt(Wc), cc = G3.circle3(P0, Pm, P1);
  // foot roller just in front of the lower shins (clear of them by 1 cm)
  const ank = Wf.ankle_r.p; let rx = ank[0] + 4; const ry = r1(L.ANKLE_H + 16);
  while (Math.min(...['shank_r', 'shank_l', 'calf_r', 'calf_l', 'foot_r', 'foot_l'].map((s) => EQ.pointShape(Wf, [rx, ry, 13], s))) < 6) rx += 0.5;
  const pads = [{ c: [r1(rx), ry, 0], size: [44, 5], kind: 'roller', post: true }];
  const mk = (range) => GL.machine('chest_press', { arms: 'single', pivot: [r1(cc[0]), r1(cc[1]), 0], end: [r1(P0[0]), r1(P0[1]), 0], armZ: HZ + 8, handleZ: HZ, endKind: 'handles', endSize: [10, 1.6], endRot: [0, 90, 0], follow, range, seat: SEAT, back: null, load: 'stack', stack: { x: -55, z: 0, h: 120 },
    armPads: [{ c: [r1(P0[0]), r1(P0[1]), 0], size: [10, PADT, 26] }], pads, columns: [[r1(cc[0]), HZ + 14], [r1(cc[0]), -(HZ + 14)]] });
  const M1 = mk([-179, 179]), A1 = r1(GL.angleOf(M1, Wc, 'arm'));
  const M = mk(G3.rangeOf(0, A1, 4));
  const fs = Array.from({ length: N + 1 }, (_, i) => i / N), errs = [];
  let g = { plane: 40, elev: 60, axial: 0, pron: 90, flex: 110 };
  const keys = fs.map((f) => {
    const p = at(f), W = L.fk(p, contacts), a = GL.angleOf(M, W, 'arm'), e = GL.endAt(M, 'arm', a);
    const q = C.armR(p, contacts, { grip: [e[0], e[1], HZ], axis: [1, 0, 0], palm: [0, 0, -1], wPalm: 0.5, guess: g });
    errs.push(+q.__err.grip.toFixed(2)); g = C.guessOf(q);
    const qq = C.mirrorArm(C.strip(q));
    if (rot || lat) { // left hand: its own solve (the trunk is not symmetric)
      const B5 = require('./b5-bandcore');
      const ql = B5.armSide(qq, contacts, 'l', { grip: [e[0], e[1], -HZ], axis: [1, 0, 0], palm: [0, 0, 1], wPalm: 0.5, guess: g }); errs.push(+ql.__err.grip.toFixed(2)); delete ql.__err; return ql;
    }
    return qq;
  });
  const ex = X6.assemble(meta, contacts, keys, [M.prop, ...GL.handProps()]);
  const rep = GL.track(ex, M, { planted: ['leg_r', 'leg_l'], skip: /^(hand|thumb|forearm)_/ });
  GL.gate(id, rep, { maxOffArc, minClear: -1.5 });
  C.limits(ex.poses);
  if (Math.max(...errs) > 0.8) { console.error(`FAIL ${id}: hands off the handles ${Math.max(...errs)}`); process.exitCode = 1; }
  autoMeasure(ex, 4);
  console.log(`  pivot ${M.P.pivot} r ${r1(cc[2])} A1 ${A1} grip ${Math.max(...errs)}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, arms: rep.arms, clear: rep.clear, measure: ex.checks.measure })}`);
  return { ex, rep, M, Wf, Wc, A1, keys };
}
module.exports.seatedCrunch = seatedCrunch;

// shared meta parts for the seated machine crunches
const CRUNCH = (o) => Object.assign({
  bodyPart: 'Waist (abdominals)', secondary: ['Waist (obliques)'], difficulty: 'Beginner',
  mechanics: 'Isolation (trunk flexion)', plane: 'Sagittal', laterality: 'Bilateral', side: 'bilateral',
  equipment: ['Ab crunch machine (lever, chest pad and handles)'],
  muscles: { target: ['core'], synergist: ['obliques*'], stabilizer: ['hip_flexors*', 'forearm_flexors*', 'quads*'] },
  notes: { core: 'Rectus abdominis: curls the spine forward against the lever (Escamilla 2006 compared machine and traditional abdominal exercises).', obliques: 'Help flex the trunk.', hip_flexors: 'Hold the pelvis on the seat; should not pull the trunk forward.', forearm_flexors: 'Hold the handles (the arms only ride with the lever).', quads: 'Brace the shins against the foot roller.' },
  breathing: ['Breathe out as you curl down, breathe in as you uncurl.', 'About 1.3 s down, short squeeze, about 2 s up'],
  rx: ['2-4', '10-15', '1.3-0.5-2-0.5 (crunch-squeeze-return-pause, seconds)', '2-3 times a week', 'Add reps, then one plate on the stack'],
  sources: ['escamilla2006', 'axler1997'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Low-back pain or flexion intolerance: start with a curl-up or plank (Axler and McGill 1997).', 'Pick a load you can curl with the spine, not by pulling with the arms or hips.'], modify: ['Smaller range: stop at a half crunch.'], regressions: ['Lighter stack.', 'Floor crunch.'], progressions: ['Slower 3 s return.', 'Pause 1 s in the squeeze.'] },
  camera: 'side', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
}, o);
module.exports.CRUNCH = CRUNCH;
