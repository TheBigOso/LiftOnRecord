// Batch 8, package b8-29 (Smith machine, lever, cable and inverted-row variants): shared helpers for the b8-29 authors.
// Most exercises here are close variants of modules already in the library (a Smith bar instead of a free bar, one arm or
// alternating arms instead of both, another grip, a bench or a chest pad added). The source author is run with L.write
// intercepted (b7-09 capture / runAuthor) or its module is read, the captured module is edited, re-checked and written
// under the new id. Nothing in the source authors or the shared families is changed.
//   meta(srcId, ov)            b7-09 mkMeta
//   smithFrom(id, base, opt)   gear-g3lower smithify on a module object (not an id) + meta, Smith sweep and failures
//   resample(ex, dt)           dense keys (gear-g3lower)
//   alternate(ex, opt)         one-arm-at-a-time loop: right rep with the left arm parked at its start, then the left
//   onePose(ex, t)             pose of a module at time t (rounded)
//   cableProbe(ex)             clearance of every cable line (anchor -> grip) from the body over the loop
// Units: cm, world axes (+X forward, +Y up, +Z the figure's right).
const fs = require('fs');
const path = require('path');
const L = require('../lib');
const { R, V, rig, r1, clone } = L;
const EQ = require('./equip');
const K9 = require('./b7-09');
const G = require('./gear-g3lower');
const SG = require('./gear-smith');

const read = (id) => JSON.parse(fs.readFileSync(path.join(__dirname, `../../src/exercises/${id}.json`), 'utf8'));
const ARM = (s) => [`shoulder_${s}`, `elbow_${s}`, `wrist_${s}`, `sc_${s}`];

function meta(srcId, ov) { const m = K9.mkMeta(srcId, ov); delete require.cache[require.resolve(path.join(__dirname, `../meta/${ov.id}.json`))]; return m; }

// Smith conversion of a module object (the same steps as gear-g3lower smithAuthor, which takes an id)
function smithFrom(id, base, opt = {}) {
  const m = require(`../meta/${id}.json`);
  const r = G.smithify(base, opt), ex = G.attachMeta(r.ex, m);
  G.kinFromBase(ex, base);
  const row = ex.exercise.kinematics.find((k) => /^Bar (path|position)/.test(k.measure));
  const ang = Math.abs(r.sm.incline) < 0.5 ? 'vertical rails' : `rails ${Math.abs(r.sm.incline).toFixed(1)}° from vertical (top toward the ${r.sm.incline > 0 ? 'front' : 'back'})`;
  if (row) { row.setup = `Smith ${ang}, bar ${r1(r.top)} cm high at the top`; row.peak = `${r1(r.bot)} cm at the bottom (${r1(r.top - r.bot)} cm along the rails); hands' midpoint within ${r.fit.keyWorst} cm of the rail line at every key`; }
  if (opt.edit) opt.edit(ex, r);
  const sw = SG.sweep(ex, r.sm, { skip: opt.skip || /^(hand|thumb|forearm)_/, planted: opt.planted });
  if (opt.after) opt.after(ex, r, sw);
  console.log(`${m.exercise.name}: wrote ${L.write(ex)}\n  rail ${JSON.stringify(r.line)} incline ${r.sm.incline} (free-bar fit ${r.fit.incline}) keys ${Object.keys(ex.poses).length} gripErr ${r.fit.gripWorst}\n  sweep ${JSON.stringify(sw)}`);
  SG.fail(sw, opt.fail || {});
  return { ex, r, sw };
}

// a library module with this exercise's meta on it (poses, contacts, props and timeline kept)
function rebaseFrom(srcId, m) { const ex = K9.rebase(read(srcId), m, { keepTimeline: true }); ex.timeline.phases = clone(m.timeline.phases); return ex; }
function onePose(ex, t) { return G.round(clone(R.buildTimeline(ex).pose(t))); }

// Alternating arms. The base loop (duration D) becomes 2D long: [0, D] the right arm works while the left arm keeps its
// channels at time `parkT` (default 0); [D, 2D] the left arm works (mirrored channel values, the rig mirrors them) while the
// right arm is parked. Phases and activation follow (b7-01 altActivation). opt: { dt, parkT, phaseSuffix }
function alternate(ex, opt = {}) {
  const tl = R.buildTimeline(ex), D = ex.timeline.duration, dt = opt.dt ?? 0.1, parkT = opt.parkT ?? 0;
  const park = tl.pose(parkT), poses = {}, keyframes = [];
  const times = new Set(); for (let t = 0; t <= D + 1e-9; t += dt) times.add(+t.toFixed(3)); for (const k of ex.keyframes) times.add(+k.t.toFixed(3)); times.add(D);
  const ts = [...times].sort((a, b) => a - b);
  let n = 0;
  for (const [side, off, other] of [['r', 0, 'l'], ['l', D, 'r']]) {
    for (const t of ts) {
      if (side === 'l' && t === 0) continue;
      const p = G.round(clone(tl.pose(t)));
      for (const j of ARM(other)) if (park.ch[j]) p.ch[j] = clone(park.ch[j]);
      if (p.ik) for (const [cid, k] of Object.entries(p.ik)) if (new RegExp(`_${other}$`).test(cid) && /^arm_/.test(cid) && park.ik && park.ik[cid]) p.ik[cid] = clone(park.ik[cid]);
      const nm = `k${n++}`; poses[nm] = p; keyframes.push({ t: +(t + off).toFixed(3), pose: nm });
    }
  }
  ex.poses = poses; ex.keyframes = keyframes;
  const B = [ex.timeline.phases[0].start, ...ex.timeline.phases.map((p) => p.end)];
  const ph = [];
  for (const [side, off] of [['r', 0], ['l', D]]) for (const p of ex.timeline.phases) ph.push(Object.assign({}, p, { id: `${p.id}_${side}`, label: `${p.label} (${side === 'r' ? 'right' : 'left'})`, start: +(p.start + off).toFixed(3), end: +(p.end + off).toFixed(3) }));
  ex.timeline = Object.assign({}, ex.timeline, { duration: 2 * D, phases: ph });
  if (ex.activation) ex.activation = require('./b7-01').altActivation(ex.activation, B, B, B.map((b) => b + D), 2 * D);
  if (ex.guides) ex.guides = ex.guides.map((g) => (g.from != null ? Object.assign({}, g, { from: g.from, to: g.to }) : g));
  return ex;
}
// phases / activation for the meta of an alternating module (so the meta matches what alternate() writes)
function altMeta(m) {
  const D = m.timeline.duration, B = [m.timeline.phases[0].start, ...m.timeline.phases.map((p) => p.end)], ph = [];
  for (const [side, off] of [['r', 0], ['l', D]]) for (const p of m.timeline.phases) ph.push(Object.assign({}, p, { id: `${p.id}_${side}`, label: `${p.label} (${side === 'r' ? 'right' : 'left'})`, start: +(p.start + off).toFixed(3), end: +(p.end + off).toFixed(3) }));
  m.timeline = Object.assign({}, m.timeline, { duration: 2 * D, phases: ph });
  m.activation = require('./b7-01').altActivation(m.activation, B, B, B.map((b) => b + D), 2 * D);
  return m;
}

// cable lines from each cable attachment's anchor to its grip point(s), clearance from the body over the loop
function cableProbe(ex, { skip = /^(hand|thumb)_/, n = 200 } = {}) {
  const tl = R.buildTimeline(ex), cab = (ex.props || []).filter((p) => p.kind === 'cable' && p.attach && p.anchor);
  let best = { d: 1e9 };
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * ex.timeline.duration, W = R.evalPose(rig, tl.pose(t), ex.contacts);
    for (const p of cab) {
      const g = p.attach.with ? EQ.barAt(W, p.attach.grip || 'handle').c : EQ.gripPoint(W, p.attach.joint.slice(-1), p.attach.grip || 'handle').p;
      const c = EQ.lineClear(W, p.anchor, g, 0.5, { skip });
      if (c.d < best.d) best = { d: +c.d.toFixed(2), id: c.id, prop: p.id, t: +t.toFixed(2) };
    }
  }
  return best;
}

module.exports = { rebaseFrom, read, ARM, meta, smithFrom, onePose, alternate, altMeta, cableProbe, resample: G.resample, round: G.round, K9 };

// Smith bent-over row with an overhand grip: the free-bar wide-grip row author (author-barbell-bent-over-wide-grip-row.js)
// captured at another grip width (env GW) and elbow spread (env EZ), then turned into a Smith move (mode 'arms').
// spec: { id, name, url, aliases, gw, ez, cues, mistakes, elbowNorm }
function smithRow(spec) {
  const m = meta('smith-reverse-grip-bent-over-row', {
    id: spec.id, name: spec.name, url: spec.url, aliases: spec.aliases,
    cues: spec.cues, mistakes: spec.mistakes,
  });
  m.exercise.muscles = { target: ['lats_r', 'lats_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'], synergist: ['post_deltoid_r', 'post_deltoid_l', 'biceps_r', 'biceps_l', 'forearm_flexors_r', 'forearm_flexors_l'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'hamstrings_r', 'hamstrings_l', 'glute_max_r', 'glute_max_l', 'core'] };
  for (const s of ['r', 'l']) { m.exercise.muscleNotes[`biceps_${s}`] = 'Elbow flexor; less involved than with the palms up.'; m.exercise.muscleNotes[`lats_${s}`] = spec.latNote || 'Pull the elbows back past the trunk.'; }
  const k = m.exercise.kinematics.find((x) => x.measure === 'Elbow flexion'); if (k) { k.norm = spec.elbowNorm; k.sources = []; }
  m.exercise.safety.cautions = m.exercise.safety.cautions.filter((c) => !/underhand/.test(c));
  m.exercise.safety.cautions.splice(4, 0, 'Wrist or elbow discomfort with the overhand grip: try a slightly different hand width.');
  m.exercise.safety.modify = ['Lower back tires: more upright trunk or a chest-supported row.', 'Grip tires: lifting straps.'];
  m.exercise.safety.regressions = ['Chest-supported dumbbell row.', 'Seated cable row.', 'Lighter load with a pause at the top.'];
  m.exercise.secondaryBodyParts = ['Mid back', 'Rear shoulders', 'Biceps', 'Lower back'];
  m.guides = [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 1.9, label: spec.pathLabel || 'Bar to the lower chest' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [70, 110], label: 'Elbows well bent at the top' }];
  fs.writeFileSync(path.join(__dirname, `../meta/${spec.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  delete require.cache[require.resolve(path.join(__dirname, `../meta/${spec.id}.json`))];
  // body, hinge, bar path and Smith set-up from the underhand Smith row (already on the rails); the arms are re-solved per
  // key onto the same bar centre at the new grip width with the palms turned back (overhand), elbows out by spec.ez cm
  const ex = rebaseFrom('smith-reverse-grip-bent-over-row', m);
  const { Q } = L; let prev = null, worst = 0, k0 = 0;
  const names = ex.keyframes.map((k) => k.pose).filter((v, i, a) => a.indexOf(v) === i);
  for (const nm of names) {
    let p = ex.poses[nm]; const W = L.fk(p, ex.contacts), b = EQ.barAt(W, 'bar');
    if (prev) for (const s of ['r', 'l']) for (const j of [`shoulder_${s}`, `elbow_${s}`, `wrist_${s}`]) p.ch[j] = clone(prev.ch[j]);
    for (const s of ['r', 'l']) {
      const sg = s === 'r' ? 1 : -1, g = V.add(b.c, [0, 0, sg * spec.gw / 2]);
      const e = V.add(W[`elbow_${s}`].p, [0, 0, sg * spec.ez]);
      const q = G.armTo(p, s, g, { thumb: [0, 0, -sg], palm: null, elbow: e, elbowW: 0.25, dirW: 1.2, contacts: ex.contacts, iters: 400, guesses: prev ? null : [[60, 20, 30, 5, 150], [80, 40, 0, 5, 100], [40, 10, 20, 5, 160], [0, 10, 0, 5, 90]] });
      worst = Math.max(worst, q.__err); delete q.__err; p = q;
    }
    p = G.round(p); ex.poses[nm] = p; prev = p;
  }
  const pr = ex.props.find((x) => x.kind === 'smith' && x.center);
  const sm = SG.smith({ x: pr.center[0], z: pr.center[2], incline: pr.params.incline, plates: pr.params.plates, plateD: pr.params.plateD });
  const ln = { x0: pr.center[0], slope: Math.tan((pr.params.incline || 0) * R.DEG), z: pr.center[2], width: spec.gw };
  const added = G.refineKeys(ex, ln, 'arms');
  const sw = SG.sweep(ex, sm, { skip: /^(hand|thumb|forearm)_/ });
  const Wt = L.fk(ex.poses[ex.keyframes.find((k) => k.t >= 1.9).pose], ex.contacts), W0 = L.fk(ex.poses[ex.keyframes[0].pose], ex.contacts);
  const elb = (W) => Math.round(180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)));
  const kk = ex.exercise.kinematics.find((x) => x.measure === 'Elbow flexion');
  if (kk) { kk.setup = `≈${elb(W0)}°, overhand ${spec.gw} cm grip (handle centres)`; kk.peak = `≈${elb(Wt)}° at the top, elbows ${r1(Wt.elbow_r.p[2] - Wt.shoulder_r.p[2])} cm out from the shoulder joints`; }
  console.log(`${m.exercise.name}: wrote ${L.write(ex)}\n  arm err ${worst.toFixed(2)} keys ${Object.keys(ex.poses).length} (+${added})\n  sweep ${JSON.stringify(sw)}`);
  SG.fail(sw, { width: 1.2 });
  if (worst > 0.5) { console.error('FAIL: hands off the bar grip points'); process.exitCode = 1; }
  const rep = { ex, sw };
  return rep;
}
module.exports.smithRow = smithRow;

// Smith 'root' mode on straight legs: after the fore-aft shift, a key whose planted feet can no longer reach their IK
// targets is lowered (root y, bisection) until they do, then shifted onto the rail line again (a few rounds). ln: the rail
// line { x0, slope, z }; legs: contact ids that must reach (default leg_r, leg_l).
function reachFix(ex, ln, { legs = ['leg_r', 'leg_l'], tol = 0.03 } = {}) {
  const lineX = (y) => ln.x0 + ln.slope * y;
  const miss = (p) => { const W = L.fk(p, ex.contacts); let m = 0; for (const id of legs) { const k = p.ik && p.ik[id]; if (!k || (k.weight ?? 1) < 0.999) continue; const c = ex.contacts.find((x) => x.id === id); m = Math.max(m, V.len(V.sub(W[c.chain[2]].p, k.target))); } return m; };
  let worstDrop = 0;
  for (const nm of Object.keys(ex.poses)) {
    const p = ex.poses[nm]; let drop = 0;
    for (let round = 0; round < 4; round++) {
      if (miss(p) > tol) { const y0 = p.root.pos[1]; let a = 0, b = 15; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; p.root.pos[1] = y0 - m; if (miss(p) > tol) a = m; else b = m; } p.root.pos[1] = +(y0 - b - 0.06).toFixed(2); drop += b + 0.06; }
      const c = EQ.barAt(L.fk(p, ex.contacts), 'bar').c; p.root.pos[0] = +(p.root.pos[0] + lineX(c[1]) - c[0]).toFixed(2);
    }
    worstDrop = Math.max(worstDrop, drop);
  }
  return worstDrop;
}
module.exports.reachFix = reachFix;

// Inverted row on a fixed bar (pull-up bar station set low), heels on the floor: gear-g3-bars leanRow (style 'fixed': the
// hands stay on the bar while the straight body turns about the heels), set up like author-inverted-row-under-table.js with
// the bar station of author-inverted-legs-elevated-close-grip-row.js. spec: { m (b7-23 meta), id, alphaT, rf, hu, hn, hz,
// elbowZ, label, gripWord }
function invRow(spec) {
  const X = require('./gear-g3-bars'), B23 = require('./b7-23');
  const ENV = (k, d) => +(process.env[k] ?? d);
  const res = X.leanRow(spec.m, {
    style: 'fixed', alphaT: ENV('AT', spec.alphaT), reachFlex: ENV('RF', spec.rf ?? 15), FS: [0, 0.04, 0.08, 0.12, 0.17, 0.23, 0.3, 0.38, 0.46, 0.54, 0.62, 0.7, 0.78, 0.86, 0.93, 1],
    topHand: (W, u, n) => V.add(W.shoulder_r.p, V.add(V.scale(u, ENV('HU', spec.hu)), V.add(V.scale(n, ENV('HN', spec.hn)), [0, 0, ENV('HZ', spec.hz)]))),
    guess: spec.guess,
    sc: (f) => ({ protract: r1(6 - 16 * f), elevate: 0 }),
    arm: (f, W, ub, nb, S) => ({ thumb: [0, 0, -1], palm: V.scale(ub, -1), elbow: V.add(S, V.add(V.scale(ub, -(spec.elbowU ?? 16) * f), V.add(V.scale(nb, -6 * f + 10 * (1 - f)), [0, 0, spec.elbowZ + 4 * f]))), wElbow: 0.3 * f }),
  });
  const { ex, alphaB, alphaT, contacts, poses, N, timing, Ht } = res;
  const fails = res.fails.filter((f) => !/hands slide/.test(f));
  for (let i = 1; i <= N; i++) X.unwrapArms(poses[`r${i}`], poses[`r${i - 1}`]);
  const bar = EQ.pullupBar({ x: r1(Ht[0]), height: r1(Ht[1]), width: spec.barW ?? 120, id: 'bar' });
  ex.props = [bar.prop, { id: 'grip_helper', kind: 'rings', center: [0, 0, 0], size: [1, 1, 1], params: { role: 'grip' } }];
  const lp = { hand: 0, bar: { d: 1e9 }, posts: { d: 1e9 } };
  const hw = (spec.barW ?? 120) / 2, barA = [Ht[0], Ht[1], -hw], barB = [Ht[0], Ht[1], hw];
  const sw = X.sweep(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz, t) => {
    for (const s of ['r', 'l']) lp.hand = Math.max(lp.hand, V.len(V.sub(EQ.gripPoint(W, s, 'handle').p, s === 'r' ? Ht : [Ht[0], Ht[1], -Ht[2]])));
    const b = EQ.segmentClear(W, barA, barB, 1.6, { skip: /^(hand|thumb)_/, n: 24 }); if (b.d < lp.bar.d) lp.bar = { d: r1(b.d), id: b.id, t: r1(t) };
    for (const z of [-hw, hw]) { const c = EQ.segmentClear(W, [Ht[0], 0, z], [Ht[0], Ht[1], z], 3, { skip: /^$/, n: 20 }); if (c.d < lp.posts.d) lp.posts = { d: r1(c.d), id: c.id, t: r1(t) }; }
  } });
  if (sw.slide > 0.05) fails.push(`planted contacts slide ${sw.slide}`);
  if (lp.hand > 1.0) fails.push(`hands off the bar ${r1(lp.hand)} cm`);
  if (lp.bar.d < 0.3) fails.push(`body through the bar ${JSON.stringify(lp.bar)}`);
  if (lp.posts.d < 0.5) fails.push(`body into the posts ${JSON.stringify(lp.posts)}`);
  const Wb = L.fk(poses.r0, contacts), Wt = L.fk(poses[`r${N}`], contacts);
  const tf = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
  ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(Math.min(tf(Wb), tf(Wt)) - 3), max: Math.ceil(Math.max(tf(Wb), tf(Wt)) + 3) };
  const set = B23.setKin(ex);
  set('Body angle', 'setup', `≈${Math.round(alphaB)}° above the floor at the bottom, straight from heels to head`); set('Body angle', 'peak', `≈${Math.round(alphaT)}° at the top; bar ${Math.round(Ht[1])} cm high`);
  set('Elbow flexion', 'setup', `≈${X.elbowDeg(Wb)}° (arms long)`); set('Elbow flexion', 'peak', `≈${X.elbowDeg(Wt)}° with the chest at the bar; elbows ${r1(Wt.elbow_r.p[2] - Wt.shoulder_r.p[2])} cm out from the shoulder joints`);
  set('Grip', 'setup', `Overhand, hands ${Math.round(2 * Ht[2])} cm apart (shoulder joints about 40 cm)`); set('Grip', 'peak', 'Hands fixed on the bar; the body turns about the heels');
  set('Tempo', 'setup', `Hang ${timing.t0} s`); set('Tempo', 'peak', `${r1(timing.t1 - timing.t0)} s up, ${r1(timing.t2 - timing.t1)} s squeeze, ${r1(timing.t3 - timing.t2)} s down`);
  if (spec.camera) ex.camera = spec.camera;
  B23.write(ex);
  console.log('  ', JSON.stringify({ alpha: [alphaB, alphaT], Ht: Ht.map(r1), gripErr: res.worst, lp, measure: ex.checks.measure, sweep: { floor: sw.floor, slide: sw.slide, jump: sw.jump } }));
  X.report(spec.id, fails);
  return res;
}
module.exports.invRow = invRow;

// compact meta (g3-meta write, as b7-23 meta) from a spec with its movement reference url
function g3meta(spec) {
  const G3M = require('./g3-meta');
  const num = (spec.url.match(/\/(\d+)-/) || [])[1];
  const s = Object.assign({ difficulty: 'Beginner', equipment: ['Body weight'], camera: 'threeQuarter' }, spec, { ref: [num, spec.url, spec.name, false] });
  delete s.url;
  const m = G3M.write(s);

  const g = m.exercise.sources.find((x) => x.id === 'movement-reference'); if (g) g.title = `${spec.name}, ${/animated-gifs/.test(spec.url) ? 'animated GIF' : 'video'} (movement reference)`;
  if (spec.props) m.props = spec.props;
  fs.writeFileSync(path.join(__dirname, '../meta', `${spec.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  delete require.cache[require.resolve(path.join(__dirname, `../meta/${spec.id}.json`))];
  return m;
}
module.exports.g3meta = g3meta;

// Write a variant module after the loop checks (b7-09 check: floor, planted contacts, channel jumps, joint limits, the
// checks' measure, band strands) plus the cable-line clearance; opt.minCable (default 0.3 cm), opt.measurePad re-centres
// the checks' measure range on the loop peak.
function finishVariant(ex, label, opt = {}) {
  if (opt.measurePad != null) K9.measureRange(ex, null, { pad: opt.measurePad });
  const extra = [...(opt.extra || [])];
  const cab = cableProbe(ex, { skip: opt.cableSkip || /^(hand|thumb)_/ });
  if ((ex.props || []).some((p) => p.kind === 'cable' && p.attach) && cab.d < (opt.minCable ?? 0.3)) extra.push(`cable line through the body ${JSON.stringify(cab)}`);
  const rep = K9.check(ex, { planted: opt.planted || (ex.checks && ex.checks.plantedContacts) || [], bands: opt.bands, extra, maxJump: opt.maxJump ?? 8 });
  rep.cable = cab;
  return K9.finish(ex, rep, label);
}
// Set a channel value in every pose (e.g. setCh(ex, 'wrist_r', 'pron', 90))
function setCh(ex, j, k, v) { for (const p of Object.values(ex.poses)) { p.ch[j] = Object.assign({}, p.ch[j] || {}); p.ch[j][k] = typeof v === 'function' ? v(p.ch[j][k], p) : v; } }
module.exports.finishVariant = finishVariant; module.exports.setCh = setCh;
