// Batch 7, package b7-22: helpers shared by the b7-22 authors (pull-up bar variants, dips, hanging core, chair core).
//  - meta(spec): gear-g3attach meta() plus literature already cited in the repo (looked up by id in build/meta/*.json).
//  - hangSet(): b6-15 hang() with optional one-handed keys (the free arm is channel-driven, its contact weight 0).
//  - hangScan(): loop self-check for hanging authors (hands planted while weighted, floor, bar, joint limits).
const fs = require('fs');
const path = require('path');
const L = require('../lib');
const { R, V, rig, r1, clone } = L;
const H = require('./hips');
const G = require('./gear-g3attach');
const B = require('./b6-15');
const EQ = require('./equip');

/* ---------------- meta ---------------- */
let SRCS = null;
function srcById(id) {
  if (!SRCS) {
    SRCS = {};
    const dir = path.join(__dirname, '../meta');
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith('.json')) continue;
      let m; try { m = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { continue; }
      for (const s of (m.exercise && m.exercise.sources) || []) if (s.id !== 'movement-reference' && !SRCS[s.id]) SRCS[s.id] = { id: s.id, title: s.title, url: s.url };
    }
  }
  if (!SRCS[id]) throw new Error(`unknown source ${id}`);
  return clone(SRCS[id]);
}
// spec as gear-g3attach meta(); spec.cite: extra source ids from the repo; kin rows [measure, norm, [source ids]]
function meta(spec) {
  const kin = spec.kin.map(([m, n]) => [m, n, []]);
  const m = G.meta(Object.assign({}, spec, { kin, sources: [] }));
  const ids = [...new Set([...(spec.cite || []), ...spec.kin.flatMap((k) => k[2] || [])])];
  for (const id of ids) m.exercise.sources.push(srcById(id));
  spec.kin.forEach((k, i) => { m.exercise.kinematics[i].sources = k[2] || []; });
  fs.writeFileSync(path.join(__dirname, `../meta/${spec.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}
const both = G.both;
// activation pairs for both sides
const act2 = (o) => { const a = {}; for (const [k, v] of Object.entries(o)) { if (k === 'core') a.core = v; else { a[`${k}_r`] = v; a[`${k}_l`] = v; } } return a; };
const notes2 = (o) => { const a = {}; for (const [k, v] of Object.entries(o)) { if (k === 'core') a.core = v; else { a[`${k}_r`] = v; a[`${k}_l`] = v; } } return a; };

/* ---------------- hanging from a pull-up bar ---------------- */
// hangSet(opt): b6-15 hang() plus one-handed keys. A key with `oneArm: 'r'` keeps the right hand on the bar and drives the
// left arm by channels (k.free: { plane, elev, axial, elbow }), contact weight 0. Root z (k.z) shifts the body under the
// working hand; k.roll tilts it.
function hangSet(opt) {
  const Hh = B.hang(opt);
  function solve(k) {
    if (!k.oneArm) { const p = Hh.solveKey(k); p.ik = { arm_r: { target: Hh.WT.r, weight: 1 }, arm_l: { target: Hh.WT.l, weight: 1 } }; return p; }
    const s = k.oneArm, o = s === 'r' ? 'l' : 'r';
    const kk = Object.assign({}, k, { side: s });
    const { x, z } = Hh.place(kk), y = Hh.rootY(kk, x, z);
    let p = Hh.bodyPose(kk, x, y, z);
    const f = k.free;
    p.ch[`shoulder_${o}`] = { plane: f.plane, elev: f.elev, axial: f.axial || 0 }; p.ch[`elbow_${o}`] = { flex: f.elbow }; p.ch[`wrist_${o}`] = { pron: f.pron || 0, flex: 0, dev: 0 };
    const W0 = L.fk(p), c = Hh.contacts.find((cc) => cc.id === `arm_${s}`), fl = L.flexFor(V.len(V.sub(W0[`shoulder_${s}`].p, Hh.WT[s])));
    p.ik = { [`arm_${s}`]: { target: Hh.WT[s], weight: 1 } };
    p = H.fitArm(p, s, c, Hh.WT[s], [0, 20, 45].map((pl) => ({ [`shoulder_${s}`]: { plane: pl, elev: 180 - fl * 0.8, axial: 0 }, [`elbow_${s}`]: { flex: fl } }))); delete p.__cost;
    p.ik = { arm_r: { target: Hh.WT.r, weight: s === 'r' ? 1 : 0 }, arm_l: { target: Hh.WT.l, weight: s === 'l' ? 1 : 0 } };
    for (const j of Object.keys(p.ch)) for (const cc in p.ch[j]) p.ch[j][cc] = r1(p.ch[j][cc]);
    return p;
  }
  return Object.assign({}, Hh, { solve });
}
// Loop scan for hanging modules: weighted hands stay on their targets, floor, bar clearance, joint limits
function hangScan(ex, Hh, { skip = /^(hand|thumb)_/, n = 900 } = {}) {
  const tl = R.buildTimeline(ex), D = ex.timeline.duration;
  const rep = { slide: 0, floor: 1e9, floorAt: null, bar: 1e9, barAt: null };
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * D, pz = tl.pose(t), W = R.evalPose(rig, pz, ex.contacts);
    for (const s of ['r', 'l']) { const k = pz.ik && pz.ik[`arm_${s}`]; if (!k || (k.weight ?? 1) < 0.999) continue; const d = V.len(V.sub(W[`wrist_${s}`].p, k.target)); if (d > rep.slide) { rep.slide = d; rep.slideAt = [s, +t.toFixed(2)]; } }
    const f = L.shapeMinY(W); if (f.y < rep.floor) { rep.floor = f.y; rep.floorAt = [f.id, +t.toFixed(2)]; }
    // a released hand may pass the bar only near its own grip: skip the free hand's forearm too
    const free = ['r', 'l'].filter((s) => (pz.ik[`arm_${s}`].weight ?? 1) < 0.999);
    const sk = free.length ? new RegExp(`${skip.source}|^(forearm|hand|thumb)_(${free.join('|')})$`) : skip;
    const c = Hh.barClear(W, sk); if (c.d < rep.bar) { rep.bar = c.d; rep.barAt = [c.id, +t.toFixed(2)]; }
  }
  rep.viol = limits(ex.poses);
  for (const k of ['slide', 'floor', 'bar']) rep[k] = +rep[k].toFixed(3);
  return rep;
}
function limits(poses) {
  const viol = [];
  for (const [nm, p] of Object.entries(poses)) for (const j in p.ch) { const lim = rig.byId[j] && rig.byId[j].limits; if (!lim) continue; for (const c in p.ch[j]) if (lim[c] && (p.ch[j][c] < lim[c][0] - 0.5 || p.ch[j][c] > lim[c][1] + 0.5)) viol.push(`${nm}.${j}.${c}=${p.ch[j][c]}`); }
  return viol;
}
function gate(id, list) {
  const f = list.filter(Boolean);
  if (f.length) { console.error(`FAIL ${id}: ${f.join('; ')}`); process.exitCode = 1; } else console.log(`OK ${id}`);
}
const kf = (seq) => seq.map(([pose, t]) => ({ t, pose }));
const deg = (v) => `≈${Math.round(v)}°`;
const peakRoot = (ex) => { const tl = R.buildTimeline(ex), W0 = R.evalPose(rig, tl.pose(0), ex.contacts); let m = 0; for (let i = 0; i <= 800; i++) { const W = R.evalPose(rig, tl.pose((i / 800) * ex.timeline.duration), ex.contacts); m = Math.max(m, V.len(V.sub(W.pelvis.p, W0.pelvis.p))); } return m; };
const setRootTravel = (ex, pad = 3) => { const v = peakRoot(ex); ex.checks.measure = { name: 'rootTravel', min: Math.max(0, Math.floor(v - pad)), max: Math.ceil(v + pad) }; return v; };
const peakOf = (ex, fn) => { const tl = R.buildTimeline(ex); let m = -1e9; for (let i = 0; i <= 800; i++) { const pz = tl.pose((i / 800) * ex.timeline.duration); m = Math.max(m, fn(R.evalPose(rig, pz, ex.contacts), pz)); } return m; };
const setMeasure = (ex, name, pad = 4) => {
  const fn = { hipFlexion: (W, p) => Math.max(p.ch.hip_r?.flex ?? 0, p.ch.hip_l?.flex ?? 0), trunkFlexion: (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]), shoulderLineIncl: (W) => R.measures(W).shoulderLineIncl }[name];
  const v = peakOf(ex, fn); ex.checks.measure = { name, min: Math.floor(v - pad), max: Math.ceil(v + pad) }; return v;
};

module.exports = { meta, srcById, both, act2, notes2, hangSet, hangScan, limits, gate, kf, deg, setRootTravel, setMeasure, peakOf, B, EQ };

// Standard pull-up module run: solve keys, build, scan, fill the common kinematics rows, gate. kinRows(ctx) adds rows.
function pullRun(ID, meta, Hh, K, seq, { kin = () => {}, props = [], gripText, minChin = 0, chinOf = null } = {}) {
  const poses = {}; for (const [n, k] of Object.entries(K)) poses[n] = Hh.solve(k);
  const ex = H.module_(meta, Hh.contacts, poses, kf(seq));
  ex.props = [Hh.PB.prop, ...props];
  const rep = hangScan(ex, Hh);
  const Wh = L.fk(poses.hang, Hh.contacts), topName = K.top ? 'top' : Object.keys(K).pop(), Wt = L.fk(poses[topName], Hh.contacts);
  const chin = chinOf ? chinOf(poses) : H.bottomOf(Wt, 'jaw') - Hh.barH, shW = V.len(V.sub(Wh.shoulder_r.p, Wh.shoulder_l.p));
  const travel = setRootTravel(ex);
  const set = H.setKin(ex), has = (p) => ex.exercise.kinematics.some((x) => x.measure.startsWith(p));
  if (has('Elbow flexion')) { set('Elbow flexion', 'setup', `${deg(B.elbowOf(Wh))} in the dead hang`); set('Elbow flexion', 'peak', `${deg(B.elbowOf(Wt))} at the top`); }
  if (has('Grip')) { set('Grip', 'setup', `${gripText}; shoulder joints ${Math.round(shW)} cm apart`); set('Grip', 'peak', 'Unchanged (hands planted on the bar)'); }
  if (has('Chin height')) { set('Chin height', 'setup', `Chin ${Math.round(Hh.barH - H.bottomOf(Wh, 'jaw'))} cm below the bar in the hang`); set('Chin height', 'peak', `Chin ${chin.toFixed(1)} cm above the bar; body rises ${Math.round(travel)} cm`); }
  if (has('Shoulder blades')) { set('Shoulder blades', 'setup', `Elevated (${K.hang.sc.elevate}) in the hang`); set('Shoulder blades', 'peak', `Depressed and retracted at the top (elevate ${K[topName].sc.elevate ?? K[topName].scR.elevate})`); }
  kin({ set, poses, ex, Wh, Wt, chin, travel, rep, shW });
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  chin ${chin.toFixed(1)} travel ${travel.toFixed(1)} ${JSON.stringify(rep)}`);
  gate(ID, [rep.slide > 0.05 && 'hands slide', rep.floor < 0 && `below floor ${JSON.stringify(rep.floorAt)}`, rep.bar < 0.5 && `body through the bar ${JSON.stringify(rep.barAt)} ${rep.bar}`, chin < minChin && `chin below the bar ${chin}`, rep.viol.length && `limits ${rep.viol.join(',')}`]);
  return { ex, poses, rep, chin, travel, Wh, Wt };
}
module.exports.pullRun = pullRun;
// common pull-up meta pieces
module.exports.PULL = {
  muscles: { target: both('lats', 'biceps'), synergist: both('rhomboids_midtrap', 'post_deltoid', 'pec', 'forearm_flexors'), stabilizer: ['core', ...both('obliques', 'triceps', 'infraspinatus', 'serratus')], lengthened: [] },
  notes: notes2({ lats: 'Prime mover of the pull (Youdas 2010).', biceps: 'Bends the elbows (Youdas 2010).', rhomboids_midtrap: 'Retract and set the shoulder blades (clinical opinion).', post_deltoid: 'Helps pull the arms down and back (clinical opinion).', pec: 'Lower fibres help bring the arms down (Youdas 2010).', forearm_flexors: 'Hold the bar (clinical opinion).', core: 'Stops the body swinging (Youdas 2010).', obliques: 'Steady the trunk (clinical opinion).', triceps: 'Long head steadies the shoulder (clinical opinion).', infraspinatus: 'Centres the shoulder (clinical opinion).', serratus: 'Controls the shoulder blades in the hang (clinical opinion).' }),
  act: act2({ lats: [0.15, 0.85], biceps: [0.1, 0.75], rhomboids_midtrap: [0.15, 0.6], post_deltoid: [0.1, 0.45], pec: [0.05, 0.35], forearm_flexors: [0.4, 0.7], core: [0.15, 0.4], obliques: [0.1, 0.25], triceps: [0.1, 0.2], infraspinatus: [0.15, 0.3], serratus: [0.15, 0.3] }),
  breathing: { pattern: 'Breathe out as you pull up, breathe in on the way down.', cadence: 'About 1 s up, 2 s down' },
  rx: { sets: '3-5', reps: '4-10', tempo: '1-1-2-0', rest: '90-150 s', load: 'Bodyweight', progression: 'More reps, then add load' },
  phases: (pullCue, topCue) => [
    { id: 'hang', label: 'Dead hang', end: 0.8, cue: 'Start from a still dead hang.', w: 0.1 },
    { id: 'set', label: 'Set the shoulders', end: 1.1, cue: 'Pull the shoulder blades down first.', w: 0.35 },
    { id: 'pull', label: 'Pull', end: 2.2, breath: 'exhale', cue: pullCue, w: 1 },
    { id: 'top', label: 'Top', end: 2.6, breath: 'hold', cue: topCue, w: 1 },
    { id: 'lower', label: 'Lower', end: 4.6, breath: 'inhale', cue: 'Lower under control to straight arms.', w: 0.5 },
    { id: 'reset', label: 'Hang', end: 5.2, cue: 'Full hang before the next rep.', w: 0.1 },
  ],
  seq: [['hang', 0], ['hang', 0.8], ['scap', 1.1], ['m1', 1.5], ['m2', 1.8], ['m3', 2.0], ['top', 2.2], ['top', 2.6], ['m3', 2.95], ['m2', 3.4], ['m1', 3.95], ['scap', 4.4], ['hang', 4.6], ['hang', 5.2]],
  kin: (gripNorm) => [['Elbow flexion', 'About 10 degrees in the hang to 140 degrees at the top (Youdas 2010)', ['youdas2010']], ['Grip', gripNorm, []], ['Chin height', 'Chin clears the bar (clinical opinion)', []], ['Shoulder blades', 'Depressed and retracted at the top (clinical opinion)', []], ['Tempo', 'About 1 s up, 2 s down (clinical opinion)', []]],
  safety: (extra = []) => ({ cautions: ['Shoulder or elbow pain: stop and use an easier variation (clinical opinion).', ...extra] }),
};

/* ---------------- plank with stepping feet (hands planted on the floor or a surface) ---------------- */
// plankWalk({ handY, handX, handZ, footZ, footTilt }): palms planted at (handX, handY) (arm contacts, constant targets,
// palm-down orientation as push.js); the feet on their balls (leg contacts, world-fixed foot orientation). stance(xr, xl,
// { bend, armD }) solves root x / y / pitch so both legs keep a soft-knee length to their ankle points, the arm reaches
// with armD and the hip bend (trunk to leg line, deg) is `bend`. step(from, to, side): a released key (that leg's weight
// 0, channels lifted toward the midpoint) between two stances. Returns helpers and a sequencer.
const PU = require('./push');
function plankWalk({ handY = 0, handX = 0, handZ = 22, footZ = 9, footTilt = 0, flarePole = [-1, 0.25, 0.75] } = {}) {
  const M = PU.makePush({ handY, handZ, ankleZ: footZ, flarePole, footTilt });
  const PALM = M.PALM, contacts = M.contacts;
  const WR = [handX, r1(handY + PALM), handZ], WL = [handX, r1(handY + PALM), -handZ];
  const legLen = (kf) => { const a = V.len(rig.byId.knee_r.offset), b = V.len(rig.byId.ankle_r.offset); return Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(kf * R.DEG)); };
  const LEG_D = legLen(PU.LEG_KNEE);
  const trunkDir = (W) => V.norm(V.sub(W.neck_c7.p, W.pelvis.p));
  const sag = (a, b) => Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]) / R.DEG;
  const W0 = L.fk(M.base), BEND0 = sag(V.sub(W0.hip_l.p, W0.ankle_l.p), trunkDir(W0));
  const ank = (x, s) => [r1(x), M.AR[1], s === 'r' ? footZ : -footZ];
  const legOf = (s) => contacts.find((c) => c.id === `leg_${s}`), armOf = (s) => contacts.find((c) => c.id === `arm_${s}`);
  const bendOf = (W) => sag(V.sub(V.scale(V.add(W.hip_l.p, W.hip_r.p), 0.5), V.scale(V.add(W.ankle_l.p, W.ankle_r.p), 0.5)), trunkDir(W)) - BEND0;
  // hip: hip flexion (deg) of the legs as channels (0 = plank line, + = pike); the root is solved so the FK ankles land on
  // their points and the arms reach with armD; then the legs and arms are fitted to the IK targets
  function stance(xr, xl, { hip = 0, knee = PU.LEG_KNEE, armD = L.reach(8), sc = { protract: 8, elevate: 0 }, neck = [1, 1], guess = null, nearW = 0, nearSlack = 4 } = {}) {
    const opt2 = { nearW, nearSlack };
    const AR = ank(xr, 'r'), AL = ank(xl, 'l');
    const p = clone(M.base);
    p.ch.sc_r = clone(sc); p.ch.sc_l = clone(sc); p.ch.neck_c7 = { rot: 0, flex: neck[0] }; p.ch.head_c1 = { rot: 0, flex: neck[1] };
    for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: hip, abd: 0, rot: 0 }; p.ch[`knee_${s}`] = { flex: knee }; }
    if (guess) { p.root = clone(guess.root); } else { p.root.pos = [p.root.pos[0], p.root.pos[1] + handY * 0.8 + hip * 0.4, 0]; p.root.rot.pitch = p.root.rot.pitch + handY * 0.5 + hip * 0.5; }
    const objs = [(W) => [(W.ankle_r.p[0] - AR[0]) * 3, (W.ankle_r.p[1] - AR[1]) * 3, (W.ankle_l.p[0] - AL[0]) * 3, (W.ankle_l.p[1] - AL[1]) * 3], (W) => [(V.len(V.sub(W.shoulder_r.p, WR)) - armD) * 4], (W, q) => [((q.ch.hip_r.flex + q.ch.hip_l.flex) / 2 - hip) * 0.04]];
    // symmetric solve with both feet at their mean x; a staggered stance gets softer knees (slack) so each leg's IK then
    // reaches its own point
    const xm = (AR[0] + AL[0]) / 2, stag = Math.abs(AR[0] - AL[0]) > 0.5;
    // the shoulders above the hands (not level with them, arms reaching forward): solved first with a guide on the
    // shoulder height, then without it from there
    const up = (W) => [(W.shoulder_r.p[1] - (WR[1] + armD * 0.8)) * 0.5];
    const objs1 = [(W) => [(W.ankle_r.p[0] - xm) * 3, (W.ankle_r.p[1] - AR[1]) * 3], objs[1]];
    let sol = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], objs1.concat([up]), { iters: 500 });
    sol = L.solvePose(sol.pose, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], objs1, { iters: 500 });
    if (stag) { // both legs within reach: the leg to the farther point straight (soft knee), the other bends a little
      const r0 = clone(sol.pose.root), far = Math.abs(AR[0]) > Math.abs(AL[0]) ? 'r' : 'l', T = far === 'r' ? AR : AL;
      const near = far === 'r' ? 'l' : 'r', Tn = far === 'r' ? AL : AR;
      const o2 = [(W) => [(V.len(V.sub(W[`hip_${far}`].p, T)) - LEG_D + 0.3) * 4, (V.len(V.sub(W[`hip_${near}`].p, Tn)) - LEG_D + (opt2.nearSlack ?? 4)) * (opt2.nearW ?? 0)], objs[1], (W, q) => [(q.root.rot.pitch - r0.rot.pitch) * 0.3, (q.root.pos[0] - r0.pos[0]) * 0.2, (q.root.rot.yaw || 0) * 0.05, (q.root.rot.roll || 0) * 0.05]];
      const paths = ['root.pos.0', 'root.pos.1', 'root.rot.pitch'].concat(opt2.nearW ? ['root.rot.yaw', 'root.rot.roll'] : []);
      if (opt2.nearW) { sol.pose.root.rot.yaw = 0; sol.pose.root.rot.roll = 0; }
      sol = L.solvePose(sol.pose, paths, o2, { iters: 500 });
    }
    let q = sol.pose; q.__solve = sol.cost;
    q.ik = { arm_r: { target: WR, weight: 1 }, arm_l: { target: WL, weight: 1 }, leg_r: { target: AR, weight: 1, handRot: M.footQ.r }, leg_l: { target: AL, weight: 1, handRot: M.footQ.l } };
    const cost = q.__solve; delete q.__solve;
    for (const s of ['r', 'l']) { q = H.fitLeg(q, s, legOf(s), s === 'r' ? AR : AL, { handRot: M.footQ[s] }); delete q.__cost; q = H.fitArm(q, s, armOf(s), s === 'r' ? WR : WL, [{ [`shoulder_${s}`]: { plane: 90, elev: 80, axial: 0 }, [`elbow_${s}`]: { flex: 8 } }]); delete q.__cost; }
    for (const j of Object.keys(q.ch)) for (const c in q.ch[j]) q.ch[j][c] = r1(L.wrap(q.ch[j][c]));
    q.__solveCost = cost;
    return q;
  }
  // released key between stances a and b for leg s: average body, leg s lifted (channels toward the lifted midpoint)
  function lifted(a, b, s, lift = 7) {
    const p = clone(a);
    p.root.pos = a.root.pos.map((v, i) => r1((v + b.root.pos[i]) / 2)); p.root.rot = { pitch: r1((a.root.rot.pitch + b.root.rot.pitch) / 2), yaw: 0, roll: 0 };
    const o = s === 'r' ? 'l' : 'r';
    const A = a.ik[`leg_${s}`].target, Bt = b.ik[`leg_${s}`].target, mid = [r1((A[0] + Bt[0]) / 2), r1(A[1] + lift), A[2]];
    let q = H.fitLeg(p, s, legOf(s), mid, { handRot: M.footQ[s] }); delete q.__cost;
    q = H.fitLeg(q, o, legOf(o), q.ik[`leg_${o}`].target, { handRot: M.footQ[o] }); delete q.__cost;
    for (const sd of ['r', 'l']) { q = H.fitArm(q, sd, armOf(sd), sd === 'r' ? WR : WL, [{ [`shoulder_${sd}`]: clone(q.ch[`shoulder_${sd}`]), [`elbow_${sd}`]: clone(q.ch[`elbow_${sd}`]) }]); delete q.__cost; }
    for (const j of Object.keys(q.ch)) for (const c in q.ch[j]) q.ch[j][c] = r1(L.wrap(q.ch[j][c]));
    const q1 = clone(q); q1.ik[`leg_${s}`] = Object.assign({}, a.ik[`leg_${s}`], { weight: 0 });
    const q2 = clone(q); q2.ik[`leg_${s}`] = Object.assign({}, b.ik[`leg_${s}`], { weight: 0 });
    return [q1, q2];
  }
  return { M, contacts, WR, WL, stance, lifted, ank, bendOf, footQ: M.footQ, LEG_D };
}
module.exports.plankWalk = plankWalk;
// Walk sequence: stances[i] = [xr, xl, hip]; consecutive stances differ in one foot. Returns { poses, keyframes } from
// time t0 with `dt` per step (release, swing, plant); key names prefixed.
function walkSeq(P, stances, t0, dt, prefix, opt = {}) {
  const poses = {}, keyframes = [];
  const S = stances.map(([xr, xl, hip], i) => { const q = P.stance(xr, xl, Object.assign({ hip }, opt)); delete q.__solveCost; poses[`${prefix}s${i}`] = q; return q; });
  keyframes.push({ t: +t0.toFixed(3), pose: `${prefix}s0` });
  for (let i = 1; i < S.length; i++) {
    const a = stances[i - 1], b = stances[i], side = a[0] !== b[0] ? 'r' : 'l', t = t0 + dt * (i - 1);
    const [q1, q2] = P.lifted(S[i - 1], S[i], side);
    poses[`${prefix}u${i}`] = q1; poses[`${prefix}v${i}`] = q2;
    keyframes.push({ t: +(t + dt * 0.45).toFixed(3), pose: `${prefix}u${i}` }, { t: +(t + dt * 0.5).toFixed(3), pose: `${prefix}v${i}` }, { t: +(t + dt).toFixed(3), pose: `${prefix}s${i}` });
  }
  return { poses, keyframes, end: t0 + dt * (S.length - 1) };
}
module.exports.walkSeq = walkSeq;
