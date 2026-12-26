// Package b7-32 helpers: meta generator (sources looked up by id in the repo's existing meta files), upper-body overlays
// (FK arms, trunk twist, mirrored arm solves) applied on top of lower-body poses from the lunge / single / squat families,
// a wall-face helper and the body-mounted sandbag (src/gear/b7-32-sandbag.js).
const fs = require('fs');
const path = require('path');
const L = require('../lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./hips');

/* ---------------- meta ---------------- */
const META = path.join(__dirname, '../meta');
let SRC = null;
function srcOf(id) {
  if (!SRC) {
    SRC = {};
    for (const f of fs.readdirSync(META)) { try { const m = JSON.parse(fs.readFileSync(path.join(META, f), 'utf8')); for (const s of m.exercise.sources || []) if (s.id !== 'movement-reference' && !SRC[s.id]) SRC[s.id] = { id: s.id, title: s.title, url: s.url }; } catch (e) { /* skip */ } }
  }
  if (!SRC[id]) throw new Error(`unknown source ${id}`);
  return SRC[id];
}
const CAM = {
  threeQuarter: { yaw: 50, pitch: 14, label: '3/4' }, front: { yaw: 90, pitch: 8, label: 'Front' }, side: { yaw: 0, pitch: 6, label: 'Side' },
  back: { yaw: -120, pitch: 18, label: 'Back' }, top: { yaw: 70, pitch: 70, label: 'Top' },
};
const both = (...ids) => ids.flatMap((id) => (id === 'core' ? ['core'] : [`${id}_r`, `${id}_l`]));
const CAUTIONS = ['Stop if sharp pain, numbness or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'];
// s: { id, name, url, aliases, bodyPart, secondary, equipment, difficulty, mechanics, plane, side ('right'|'bilateral'|'alternating'),
//      muscles, notes, breathing, rx, phases [{ id, label, end, breath, cue, w }], mistakes [[m, fix]], kin [[measure, norm, [src]]],
//      sources [ids], safety { cautions, modify, regressions, progressions }, act { muscle: [lo, hi] } (base ids apply to both
//      sides), props, guides, checks, cam }
function meta(s) {
  const num = (s.url.match(/\/(\d+)-/) || [])[1] || '';
  let t0 = 0;
  const phases = s.phases.map((p, i) => { const ph = { id: p.id, label: p.label, start: +t0.toFixed(2), end: p.end, breath: p.breath || 'natural', cue: `c${i + 1}` }; t0 = p.end; return ph; });
  const duration = s.phases[s.phases.length - 1].end;
  const wStart = s.phases[s.phases.length - 1].w ?? 0;
  const work = [[0, wStart], ...s.phases.map((p) => [p.end, p.w ?? 0])];
  const all = [...s.muscles.target, ...(s.muscles.synergist || []), ...(s.muscles.stabilizer || [])];
  const activation = {};
  for (const m of all) {
    const lv = s.act[m] || s.act[m.replace(/_[rl]$/, '')]; if (!lv) throw new Error(`${s.id}: no activation for ${m}`);
    activation[m] = work.map(([t, w]) => [+t.toFixed(2), +(lv[0] + (lv[1] - lv[0]) * w).toFixed(2)]);
  }
  const notes = {};
  for (const m of [...all, ...(s.muscles.lengthened || [])]) { const n = (s.notes || {})[m] || (s.notes || {})[m.replace(/_[rl]$/, '')]; if (n) notes[m] = n; }
  const ids = [...new Set([...(s.sources || []), ...s.kin.flatMap((k) => k[2] || [])])];
  const lat = { right: 'Unilateral', bilateral: 'Bilateral', alternating: 'Unilateral, alternating' }[s.side || 'right'];
  const ex = {
    id: s.id, name: s.name, aliases: s.aliases || [],
    reference: { source: '', productRef: num, title: s.name, url: s.url, listing: 'Video (movement reference only). The page could not be read from the authoring environment, so the movement is taken from the exercise name and standard coaching practice.', note: '' },
    type: 'Strength', bodyPart: s.bodyPart, secondaryBodyParts: s.secondary || [], equipment: s.equipment, difficulty: s.difficulty || 'Beginner',
    mechanics: s.mechanics || 'Compound (hip, knee and ankle)', plane: s.plane || 'Sagittal', laterality: lat, authoredSide: s.side === 'bilateral' ? 'bilateral' : 'right',
    muscles: s.muscles, breathing: s.breathing,
    prescription: Object.assign({ sets: '2-3', reps: '8-12', tempo: 'Controlled, 2 s down, 1 s up', frequency: '2-3 times a week' }, s.rx || {}),
    cues: s.phases.map((p, i) => ({ id: `c${i + 1}`, phase: p.id, text: p.cue })),
    mistakes: s.mistakes.map(([m, f], i) => ({ id: `m${i + 1}`, mistake: m, fix: f })),
    kinematics: s.kin.map(([measure, norm, src]) => ({ measure, setup: '', peak: '', norm, sources: src || [] })),
    sources: [{ id: 'movement-reference', title: `${s.name}, video (movement reference)`, url: s.url }, ...ids.map(srcOf)],
    safety: { cautions: [...CAUTIONS, ...((s.safety && s.safety.cautions) || [])], modify: (s.safety && s.safety.modify) || [], regressions: (s.safety && s.safety.regressions) || [], progressions: (s.safety && s.safety.progressions) || [] },
    muscleNotes: notes,
  };
  const m = { exercise: ex, camera: { default: s.cam || 'threeQuarter', presets: clone(CAM) }, props: s.props || [], timeline: { duration, fps: 60, loop: true, interpolation: 'monotoneCubic', phases }, activation, guides: s.guides || [], checks: Object.assign({ floorTolerance: 0.5 }, s.checks || {}) };
  fs.writeFileSync(path.join(META, `${s.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}
const NOTE = 'Reference used only to identify the movement. This rig, model and animation are original.';
function module_(m, contacts, poses, keyframes) {
  for (const p of Object.values(poses)) { delete p.__cost; delete p.__spec; for (const j in p.ch) for (const c in p.ch[j]) if (typeof p.ch[j][c] === 'number') p.ch[j][c] = r1(L.wrap(p.ch[j][c])); }
  const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(m.exercise), camera: m.camera, props: clone(m.props), contacts,
    timeline: clone(m.timeline), poses, keyframes, activation: m.activation, guides: m.guides, checks: clone(m.checks) };

  return ex;
}
const setKin = (ex) => (prefix, field, v) => { const k = ex.exercise.kinematics.find((x) => x.measure.startsWith(prefix)); if (!k) throw new Error(`no kinematics row ${prefix}`); k[field] = v; };
// rescale a module's timeline (phases, activation) to a new duration given by the keyframes
function retime(ex, D) {
  const k = D / ex.timeline.duration;
  ex.timeline.duration = +D.toFixed(3);
  for (const ph of ex.timeline.phases) { ph.start = +(ph.start * k).toFixed(2); ph.end = +(ph.end * k).toFixed(2); }
  ex.timeline.phases[ex.timeline.phases.length - 1].end = +D.toFixed(3);
  for (const m in ex.activation) ex.activation[m] = ex.activation[m].map(([t, v]) => [+(t * k).toFixed(2), v]);
  ex.activation = Object.fromEntries(Object.entries(ex.activation).map(([m, a]) => { a[a.length - 1][0] = +D.toFixed(3); return [m, a]; }));
}

/* ---------------- upper-body overlays (do not touch the legs) ---------------- */
// Both arms by FK: plane 90 = forward (sagittal), 0 = out to the side; elev 0 = hanging, 90 = shoulder height, 180 = overhead
function armsFK(p, { plane = 90, elev = 6, elbow = 6, axial = 0, wrist = { pron: 0, flex: 0, dev: 0 }, sc = null } = {}) {
  const q = clone(p);
  for (const s of ['r', 'l']) { q.ch[`shoulder_${s}`] = { plane: r1(plane), elev: r1(elev), axial: r1(axial) }; q.ch[`elbow_${s}`] = { flex: r1(elbow) }; q.ch[`wrist_${s}`] = clone(wrist); }
  if (sc) { q.ch.sc_r = clone(sc); q.ch.sc_l = clone(sc); }
  return q;
}
// Trunk rotation (deg, + turns the chest toward the right... sign checked in the author) spread over the spine
function twist(p, deg) {
  const q = clone(p);
  const sp = (j, f) => { q.ch[j] = Object.assign({ rot: 0, flex: 0, latFlex: 0 }, q.ch[j]); q.ch[j].rot = r1(deg * f); };
  sp('spine_l5', 0.1); sp('spine_t12', 0.45); sp('spine_t6', 0.45);
  return q;
}
// Right arm to a world wrist target; left arm to its own target by solving the mirrored problem (symmetric trunk only)
function armR(p, target, opt = {}) { const q = L.armToTarget(p, target, opt); return q; }
function armL(p, target, opt = {}) {
  const m = clone(p);
  for (const j of ['sc', 'shoulder', 'elbow', 'wrist']) { if (p.ch[`${j}_l`]) m.ch[`${j}_r`] = clone(p.ch[`${j}_l`]); }
  const rz = (p.root && p.root.pos[2]) || 0; // mirror about the body's midplane (no trunk yaw, roll or side bend)
  const s = L.armToTarget(m, [target[0], target[1], 2 * rz - target[2]], opt);
  const q = clone(p);
  for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(s.ch[`${j}_r`]);
  return q;
}
function armsMirror(p) { const q = clone(p); for (const j of ['sc', 'shoulder', 'elbow', 'wrist']) if (q.ch[`${j}_r`]) q.ch[`${j}_l`] = clone(q.ch[`${j}_r`]); return q; }

/* ---------------- walls ---------------- */
const shapeOf = (id) => rig.shapes.find((x) => x.id === id);
const backOf = (W, id) => { const g = R.shapeWorld(W, shapeOf(id)); return g.kind === 'capsule' ? Math.min(g.a[0] - g.r[0], g.b[0] - g.r[1]) : g.c[0] - Math.hypot(g.axes[0][0], g.axes[1][0], g.axes[2][0]); };
// rearmost x of the back (ribcage, chest, pelvis, buttocks, scapulae region) for a pose
function backX(W) { return Math.min(...rig.shapes.filter((s) => /^(ribcage|chest|abdomen|pelvis|buttock_[rl]|traps_[rl]|lats_[rl])$/.test(s.id)).map((s) => backOf(W, s.id))); }

/* ---------------- sandbag (src/gear/b7-32-sandbag.js) ---------------- */
// prop for a bag whose centre is `centre` (world, cm) with length direction `axis` and bulge side `up` (world) in the
// reference frame W, fixed to joint j from then on
function sandbag(W, j, centre, axis, up, { len = 60, d = 28, drape = 0, id = 'sandbag', color = null } = {}) {
  const J = W[j], qi = Q.conj(J.q);
  const params = { shape: 'b732_sandbag', joint: j, offset: Q.rot(qi, V.sub(centre, J.p)).map((v) => +v.toFixed(2)), axis: Q.rot(qi, V.norm(axis)).map((v) => +v.toFixed(4)), up: Q.rot(qi, V.norm(up)).map((v) => +v.toFixed(4)), drape };
  return Object.assign({ id, kind: 'plate', center: [0, 0, 0], size: [len, d, d], params }, color ? { color } : {});
}
// world centre / axis of the bag for any frame
function sandbagAt(W, pr) { const P = pr.params, J = W[P.joint]; return { c: V.add(J.p, Q.rot(J.q, P.offset)), axis: Q.rot(J.q, P.axis), up: Q.rot(J.q, P.up), len: pr.size[0], r: pr.size[1] / 2 }; }
// world point on the bag surface: u along the axis (-0.5..0.5 of the length), around angle a (deg, 0 = up side, 90 = toward
// axis x up), radial offset dr (cm) beyond the surface
function bagPoint(W, pr, u, a, dr = 0) {
  const b = sandbagAt(W, pr), x = V.norm(b.axis), y = V.norm(V.sub(b.up, V.scale(x, V.dot(b.up, x)))), z = V.cross(x, y);
  const rad = (a * Math.PI) / 180, rr = b.r + dr;
  return V.add(V.add(b.c, V.scale(x, u * b.len)), V.add(V.scale(y, Math.cos(rad) * rr), V.scale(z, Math.sin(rad) * rr)));
}
// clearance of the bag (straight cylinder model) to the body shapes, skipping hands/forearms; < 0 = into the body
function bagClear(W, pr, skip = /^(hand|thumb|forearm|finger)/) {
  const b = sandbagAt(W, pr), x = V.norm(b.axis);
  let best = { d: 1e9, id: null };
  for (const s of rig.shapes) {
    if (skip.test(s.id)) continue;
    const g = R.shapeWorld(W, s);
    const pts = g.kind === 'capsule' ? [0, 0.25, 0.5, 0.75, 1].map((k) => [V.lerp(g.a, g.b, k), g.r[0] + (g.r[1] - g.r[0]) * k]) : [[g.c, Math.min(...g.axes.map((a) => V.len(a)))]];
    for (const [pt, rr] of pts) {
      const rel = V.sub(pt, b.c), t = Math.max(-b.len / 2 + b.r * 0.6, Math.min(b.len / 2 - b.r * 0.6, V.dot(rel, x)));
      const d = V.len(V.sub(rel, V.scale(x, t))) - b.r - rr;
      if (d < best.d) best = { d: +d.toFixed(2), id: s.id };
    }
  }
  return best;
}

module.exports = { L, H, meta, module_, setKin, retime, both, armsFK, twist, armR, armL, armsMirror, backX, sandbag, sandbagAt, bagPoint, bagClear, NOTE };

/* ---------------- rear (reverse) lunge with overlays ---------------- */
// Right leg stays planted, left steps back onto its ball, lowers, rises and steps in (as author-bodyweight-rear-lunge.js).
// opts: { back: -80, upper(pose, g, name) -> pose (g = effort/depth level 0..1 of the key), arms: F.handsOnHips | null,
//         kick: false (the left leg swings through into a front kick before landing), kneeBottom }
function rearLunge(opts = {}) {
  const { makeSingle } = require('./single');
  const F = makeSingle({ toe: 6, half: 9 });
  const BACK = opts.back ?? -80;
  const S = F.split('r', 0, BACK, opts.split || {});
  const armsFn = opts.arms === 'hips' ? F.handsOnHips : opts.arms;
  const armsP = (s) => (armsFn ? Object.assign(s, { arms: armsFn }) : s);
  const stand = F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 4 });
  const swing = (lf, x, knee, z = 1.5, pitch = -4) => F.rootY({ root: [x, 85, z], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: 0 }, l: lf } }, knee, 'r');
  const up = opts.upper || ((p) => p);
  const P = (s, g, name) => up(F.pose(armsP(clone(s))), g, name);
  const specs = {
    stand: [stand, 0], lift: [swing({ c: 'flat', x: -8, lift: 5, w: 0 }, -1, 8), 0.1],
    reach: [swing({ c: 'ball', x: -55, lift: 6, w: 0 }, r1(S.top.root[0] * 0.6), 14, 1, -10), 0.3],
    touch: [Object.assign(clone(S.top), { feet: { r: { c: 'flat', x: 0 }, l: { c: 'ball', x: BACK, w: 0 } } }), 0.5],
    top: [S.top, 0.6], d33: [S.at(0.33), 0.75], d66: [S.at(0.66), 0.9], bottom: [S.bottom, 1], settle: [S.at(0.99), 1], r50: [S.at(0.5), 0.75], top2: [S.top, 0.55],
    unload: [Object.assign(clone(S.top), { root: [r1(S.top.root[0] + 4), S.top.root[1], 0], feet: { r: { c: 'flat', x: 0 }, l: { c: 'ball', x: BACK + 2, lift: 2, w: 0 } } }), 0.4],
    swingIn: [swing({ c: 'flat', x: -35, lift: 8, w: 0 }, -6, 12, 1.5, -8), 0.25],
    preLand: [swing({ c: 'flat', x: 0, lift: 0.8, w: 0 }, -1, 6), 0.05], land: [stand, 0],
  };
  let keys = [['stand', 0], ['stand', 0.8], ['lift', 1.0], ['reach', 1.25], ['touch', 1.45], ['top', 1.6], ['d33', 1.95], ['d66', 2.3], ['bottom', 2.6], ['settle', 2.75], ['bottom', 2.9], ['r50', 3.3], ['top2', 3.65], ['unload', 3.85], ['swingIn', 4.1], ['preLand', 4.35], ['land', 4.5], ['stand', 6.0]];
  if (opts.kick) {
    const kickAt = (fwd, knee, g) => { const s = swing({ c: 'flat', x: 10, lift: 20, w: 0 }, -5, 5, 0.5, 2); s.feet.l = Object.assign(F.freeFoot(s, 'l', { knee, fwd, pitch: -10 }), { z: -9 }); return [s, g]; };
    specs.through = [swing({ c: 'flat', x: -5, lift: 12, w: 0 }, -3, 8, 1, -3), 0.4];
    specs.kick1 = kickAt(40, 35, 0.6); specs.kick = kickAt(opts.kickFwd ?? 68, 4, 0.8); specs.kick2 = kickAt(35, 40, 0.5);
    specs.back1 = [swing({ c: 'flat', x: 6, lift: 12, w: 0 }, -2, 7, 1, -3), 0.2];
    keys = [['stand', 0], ['stand', 0.8], ['lift', 1.0], ['reach', 1.25], ['touch', 1.45], ['top', 1.6], ['d33', 1.95], ['d66', 2.3], ['bottom', 2.6], ['settle', 2.75], ['bottom', 2.9], ['r50', 3.3], ['top2', 3.65], ['unload', 3.85],
      ['through', 4.05], ['kick1', 4.2], ['kick', 4.4], ['kick', 4.5], ['kick2', 4.75], ['back1', 4.95], ['preLand', 5.15], ['land', 5.3], ['stand', 6.4]];
  }
  const poses = {};
  for (const [n] of keys) if (!poses[n]) poses[n] = P(specs[n][0], specs[n][1], n);
  // a straight swinging knee leaves hip rotation free: keep the kicking foot pointing forward
  for (const n of ['kick1', 'kick', 'kick2']) if (poses[n]) poses[n].ch.hip_l.rot = r1(Math.max(-10, Math.min(4, poses[n].ch.hip_l.rot)));
  const keyframes = keys.map(([pose, t]) => ({ t, pose }));
  return { F, S, BACK, poses, keyframes, specs };
}
module.exports.rearLunge = rearLunge;

/* ---------------- single-leg squat with the free leg bent behind (skater / shrimp) ---------------- */
// Free (left) ankle from the hip: thigh th degrees from vertical (+ forward), knee kn degrees, foot plantarflexed pf
// degrees; returns a swing-foot spec (weight 0) for the lunge-family build
function backFoot(F, spec, { th, kn, pf = 40, dz = 2 }) {
  const W = F.fk(F.build(spec)), hip = W.hip_l.p, D = Math.PI / 180;
  const d1 = [Math.sin(th * D), -Math.cos(th * D)];
  const d2 = [d1[0] * Math.cos(kn * D) + d1[1] * Math.sin(kn * D), -d1[0] * Math.sin(kn * D) + d1[1] * Math.cos(kn * D)];
  const knee = [hip[0] + 40.6 * d1[0], hip[1] + 40.6 * d1[1]], ank = [knee[0] + 42.9 * d2[0], knee[1] + 42.9 * d2[1]];
  const alpha = Math.atan2(d2[1], d2[0]) / D;
  const pitch = L.wrap(pf - alpha - 90);
  return { c: 'flat', x: r1(ank[0]), z: r1(hip[2] + dz), lift: r1(ank[1] - F.ANK_FLAT), w: 0, pitch: r1(pitch) };
}
// opts: { knee(g) stance knee, th(g), kn(g), pf(g), pitch(g) pelvis pitch, rootX(g), spine(g), arms, cx, cz }
function singleBack(F, opts, g) {
  const sp = { root: [r1(opts.rootX(g)), 70, 9], pitch: r1(opts.pitch(g)), spine: opts.spine ? opts.spine(g) : { l5: 0, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: 0, z: 9 }, l: { c: 'flat', x: -20, z: -6, lift: 30, w: 0, pitch: 60 } }, arms: opts.arms };
  const knee = opts.knee(g), bal = (s) => (knee < 20 ? F.balanceTall(s, { knee, cx: opts.cx ?? 4, cz: opts.cz ?? 9 }) : F.balance(s, { knee, cx: opts.cx ?? 4, cz: opts.cz ?? 9 }));
  // start from the nearest depth solved before (the root solve can wander off from a far start)
  opts.__seen = opts.__seen || [];
  const near = opts.__seen.slice().sort((a, b) => Math.abs(a.g - g) - Math.abs(b.g - g))[0];
  if (near) { sp.root = near.root.slice(); sp.feet.l = clone(near.foot); }
  let s = sp;
  for (let i = 0; i < 3; i++) { s = bal(s); s.feet.l = backFoot(F, s, { th: opts.th(g), kn: opts.kn(g), pf: opts.pf ? opts.pf(g) : 40 }); }
  opts.__seen.push({ g, root: s.root.slice(), foot: clone(s.feet.l) });
  return s;
}
Object.assign(module.exports, { backFoot, singleBack });

/* ---------------- two-foot squats on flat or raised heels (lunge-family feet) ---------------- */
// cfg: { knee, heel (deg heel-up pitch, 0 = flat), half, x (pelvis x), pitch (pelvis), spine, arms, feetX (ankle x when flat) }
// Root height by bisection on the drawn (fitted) right knee, so rolled feet work too.
function squatKey(F, cfg) {
  const half = cfg.half ?? F.half, fx = cfg.feetX ?? 0, heel = cfg.heel || 0;
  const foot = (s) => (heel > 0.01 ? { c: 'roll', pitch: heel, ballX: fx + F.BALL_X, z: s === 'r' ? half : -half } : { c: 'flat', x: fx, z: s === 'r' ? half : -half });
  const spec = { root: [cfg.x ?? 0, 80, cfg.z ?? 0], pitch: cfg.pitch ?? 0, spine: cfg.spine || { l5: 0, t12: 0, t6: 0 }, feet: { r: foot('r'), l: foot('l') } };
  const kneeAt = (y) => { const s2 = clone(spec); s2.root[1] = y; return F.kneeOf(F.fk(F.pose(s2)), 'r'); };
  let a = cfg.lo ?? 25, b = cfg.hi ?? 100;
  if (heel <= 0.01) { const s2 = F.rootY(spec, cfg.knee, 'r'); a = b = s2.root[1]; }
  else for (let i = 0; i < 22; i++) { const y = (a + b) / 2; if (kneeAt(y) > cfg.knee) a = y; else b = y; }
  spec.root[1] = r1((a + b) / 2);
  if (cfg.arms) spec.arms = cfg.arms;
  if (cfg.comX != null && !cfg.__inner) { // shift the pelvis until the centre of mass sits over comX (a few passes)
    const { com } = require('./single');
    let x = spec.root[0];
    for (let i = 0; i < 4; i++) { const p = squatKey(F, Object.assign({}, cfg, { x, __inner: true })); const e = com(F.fk(p))[0] - cfg.comX; if (Math.abs(e) < 0.3) return p; x = r1(x - e); }
    return squatKey(F, Object.assign({}, cfg, { x, __inner: true }));
  }
  const p = F.pose(spec);
  return p;
}
module.exports.squatKey = squatKey;
