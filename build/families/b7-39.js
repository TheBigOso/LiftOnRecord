// Batch 7 package b7-39 helpers (mostly body-weight core work). Built on the existing families without changing them:
//   make(spec) / writeMeta(spec)   compact meta generator (phases with an effort level drive the activation curves)
//   mirrorPose(p)                  left-right mirror of a pose (channels, spine/neck rotation and side bend, root, IK targets)
//   matchLeg / matchArm            fit FK channels to an IK-solved limb (as push.js does inside makePush)
//   phaseT(meta)                   { phaseId: [start, end] } from the meta timeline
//   seq(list)                      keyframes from [[pose, t], ...]
//   finish(name, ex, rep, extra)   write + guard (core-a)
const fs = require('fs'), path = require('path');
const L = require('../lib');
const { R, V, Q, rig, r1, clone } = L;
const C = require('./core-a');

/* ---------------- meta ---------------- */
const META = path.join(__dirname, '../meta');
const SRC = (() => {
  const out = {};
  for (const f of fs.readdirSync(META)) { try { const m = JSON.parse(fs.readFileSync(path.join(META, f), 'utf8')); for (const s of m.exercise.sources || []) if (s.id !== 'movement-reference' && !out[s.id]) out[s.id] = s; } catch (e) { /* skip */ } }
  return out;
})();
const both = (...ids) => ids.flatMap((i) => (i === 'core' ? ['core'] : [`${i}_r`, `${i}_l`]));
const CAMERA = { default: 'threeQuarter', presets: { threeQuarter: { yaw: 42, pitch: 18, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' }, front: { yaw: 90, pitch: 12, label: 'Front' }, back: { yaw: -60, pitch: 28, label: 'Back' }, top: { yaw: 20, pitch: 70, label: 'Top' } } };
const TAIL_SAFETY = ['Stop if you feel sharp, radiating or nerve-type pain.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'];
const MAT = { id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] };

// spec.phases: [[id, label, duration, breath, effort (0-1 at the end of the phase), cue text], ...]; spec.e0 = effort at t 0
function make(s) {
  let t = 0;
  const phases = s.phases.map(([id, label, d, breath], i) => { const p = { id, label, start: +t.toFixed(2), end: +(t + d).toFixed(2), breath, cue: `c${i + 1}` }; t += d; return p; });
  const D = +t.toFixed(2);
  const all = [...s.muscles.target, ...s.muscles.synergist, ...(s.muscles.stabilizer || [])];
  const activation = {};
  for (const m of all) {
    const base = m.replace(/_[rl]$/, ''), lv = s.act[m] || s.act[base];
    if (!lv) throw new Error(`${s.id}: no activation for ${m}`);
    const side = m.endsWith('_l') ? 'l' : m.endsWith('_r') ? 'r' : null;
    const k = (e) => +(lv[0] + (lv[1] - lv[0]) * e).toFixed(3);
    const eff = (i) => { const ph = s.phases[i]; return side && ph[6] && ph[6][side] != null ? ph[6][side] : ph[4]; };
    activation[m] = [[0, k(s.e0 ?? 0.1)], ...phases.map((p, i) => [p.end, k(eff(i))])];
  }
  const muscleNotes = {};
  for (const m of all) { const base = m.replace(/_[rl]$/, ''), n = s.notes[m] || s.notes[base]; if (n) muscleNotes[m] = n; }
  const productRef = (s.url.match(/\/(\d+)-/) || [])[1];
  return {
    exercise: {
      id: s.id, name: s.name, aliases: s.aliases,
      reference: { source: '', productRef, title: s.name, url: s.url, listing: 'Video (movement reference only; the page could not be read from the authoring environment, so the movement is taken from the exercise name and standard coaching practice)', note: '' },
      type: 'Strength', bodyPart: s.bodyPart, secondaryBodyParts: s.secondary, equipment: s.equipment, difficulty: s.difficulty || 'Beginner', mechanics: s.mechanics, plane: s.plane || 'Sagittal',
      laterality: s.laterality || 'Bilateral, symmetric', authoredSide: s.authoredSide || 'bilateral',
      muscles: s.muscles,
      breathing: s.breathing,
      prescription: Object.assign({ sets: '2-3', reps: '8-15', frequency: '2-4 times a week' }, s.prescription),
      cues: s.phases.map((p, i) => ({ id: `c${i + 1}`, phase: p[0], text: p[5] })),
      mistakes: s.mistakes.map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix })),
      kinematics: s.kin.map(([measure, norm, sources = []]) => ({ measure, setup: '', peak: '', norm, sources })),
      sources: [{ id: 'movement-reference', title: `${s.name}, video (movement reference)`, url: s.url }, ...s.sources.map((id) => { if (!SRC[id]) throw new Error(`${s.id}: unknown source ${id}`); return SRC[id]; })],
      safety: { cautions: [...(s.safety.cautions || []), ...TAIL_SAFETY], modify: s.safety.modify, regressions: s.safety.regressions, progressions: s.safety.progressions },
      muscleNotes,
    },
    camera: s.camera || CAMERA,
    props: s.props || [clone(MAT)],
    timeline: { duration: D, fps: 60, loop: true, interpolation: 'monotoneCubic', phases },
    activation,
    guides: s.guides || [],
    checks: Object.assign({ floorTolerance: 0.5 }, s.checks || {}),
  };
}
function writeMeta(s) { const m = make(s); fs.writeFileSync(path.join(META, `${s.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1) + '\n'); return m; }

/* ---------------- poses ---------------- */
function mirrorPose(p) {
  const q = clone(p);
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6', 'neck_c7', 'head_c1']) if (q.ch[j]) { if (q.ch[j].latFlex != null) q.ch[j].latFlex = -q.ch[j].latFlex; if (q.ch[j].rot != null) q.ch[j].rot = -q.ch[j].rot; }
  for (const j of ['shoulder', 'elbow', 'wrist', 'sc', 'hip', 'knee', 'ankle']) { const a = p.ch[`${j}_r`], b = p.ch[`${j}_l`]; if (a) q.ch[`${j}_l`] = clone(a); else delete q.ch[`${j}_l`]; if (b) q.ch[`${j}_r`] = clone(b); else delete q.ch[`${j}_r`]; }
  q.root.pos = [p.root.pos[0], p.root.pos[1], -(p.root.pos[2] || 0)];
  if (q.root.rot.yaw) q.root.rot.yaw = -q.root.rot.yaw;
  if (q.root.rot.roll) q.root.rot.roll = -q.root.rot.roll;
  if (p.ik) {
    q.ik = {};
    for (const [id, k] of Object.entries(p.ik)) { const nid = id.endsWith('_r') ? id.slice(0, -1) + 'l' : id.endsWith('_l') ? id.slice(0, -1) + 'r' : id; q.ik[nid] = Object.assign(clone(k), { target: [k.target[0], k.target[1], -k.target[2]] }); }
  }
  return q;
}
// Fit FK leg channels to the IK solution of contact `c` (stored channels then match what is drawn).
function matchLeg(pose, s, cs) {
  const Wi = L.fk(pose, cs), p = clone(pose);
  const set = (x) => { const q = clone(p); q.ch[`hip_${s}`] = { flex: x[0], abd: x[1], rot: x[2] }; q.ch[`knee_${s}`] = { flex: x[3] }; q.ch[`ankle_${s}`] = { dorsi: x[4] }; return q; };
  const res = (x) => { const W = L.fk(set(x)); return [...V.sub(W[`knee_${s}`].p, Wi[`knee_${s}`].p), ...V.sub(W[`ankle_${s}`].p, Wi[`ankle_${s}`].p), ...V.sub(W[`toe_${s}`].p, Wi[`toe_${s}`].p).map((v) => v * 0.15)].concat([x[1] * 0.05, x[2] * 0.05]); };
  const c = p.ch[`hip_${s}`] || {}, x0 = [c.flex || 0, c.abd || 0, c.rot || 0, (p.ch[`knee_${s}`] || {}).flex || 5, (p.ch[`ankle_${s}`] || {}).dorsi || 0];
  return set(R.solveLM(x0, res, { iters: 300 }).x.map(L.wrap).map(r1));
}
function matchArm(pose, s, cs) {
  const Wi = L.fk(pose, cs), p = clone(pose), hq = Wi[`wrist_${s}`].q;
  const paths = [`ch.shoulder_${s}.plane`, `ch.shoulder_${s}.elev`, `ch.shoulder_${s}.axial`, `ch.elbow_${s}.flex`, `ch.wrist_${s}.pron`, `ch.wrist_${s}.flex`, `ch.wrist_${s}.dev`];
  let best = null;
  const c0 = p.ch[`shoulder_${s}`] || {};
  for (const g of [[c0.plane ?? 90, c0.elev ?? 78, c0.axial ?? 0], [90, 78, 0], [60, 70, 30], [120, 70, -30], [30, 40, 0], [0, 20, 60]]) {
    const q0 = clone(p); q0.ch[`shoulder_${s}`] = { plane: g[0], elev: g[1], axial: g[2] }; q0.ch[`elbow_${s}`] = { flex: (p.ch[`elbow_${s}`] || {}).flex || 10 }; q0.ch[`wrist_${s}`] = q0.ch[`wrist_${s}`] || { pron: 0, flex: 0, dev: 0 };
    const r = L.solvePose(q0, paths, [L.obj.at(`elbow_${s}`, Wi[`elbow_${s}`].p, 2), L.obj.at(`wrist_${s}`, Wi[`wrist_${s}`].p, 3),
      (W) => [...V.sub(Q.rot(W[`wrist_${s}`].q, [1, 0, 0]), Q.rot(hq, [1, 0, 0])), ...V.sub(Q.rot(W[`wrist_${s}`].q, [0, 1, 0]), Q.rot(hq, [0, 1, 0]))].map((v) => v * 10),
      C.limitPen(paths.filter((x) => !/pron|axial/.test(x)), 3)], { iters: 300 });
    if (!best || r.cost < best.cost) best = r;
  }
  const out = best.pose;
  out.ch[`wrist_${s}`].pron = r1(L.wrap(out.ch[`wrist_${s}`].pron)); out.ch[`shoulder_${s}`].axial = r1(L.wrap(out.ch[`shoulder_${s}`].axial)); out.ch[`shoulder_${s}`].plane = r1(L.wrap(out.ch[`shoulder_${s}`].plane));
  return out;
}
// Free arm of side s: wrist to a world target, shoulder and elbow solved within the joint limits, arm shapes kept above the
// floor (clr), several seeds (the current channels first).
function armTo(pose, s, tgt, { elbow = null, clr = 0.5, seeds = [], axialW = 0.02 } = {}) {
  const paths = [`ch.shoulder_${s}.plane`, `ch.shoulder_${s}.elev`, `ch.shoulder_${s}.axial`, `ch.elbow_${s}.flex`];
  const c0 = pose.ch[`shoulder_${s}`];
  const objs = [L.obj.at(`wrist_${s}`, tgt, 3), C.limitPen(paths, 4), L.obj.reg(`ch.shoulder_${s}.axial`, c0.axial || 0, axialW),
    (W) => [`upperarm_${s}`, `forearm_${s}`, `hand_${s}`].map((id) => Math.min(0, C.bottomOf(W, id) - clr) * 3)];
  if (elbow != null) objs.push(L.obj.reg(`ch.elbow_${s}.flex`, elbow, 0.05));
  let best = null;
  for (const g of [[c0.plane, c0.elev, c0.axial, pose.ch[`elbow_${s}`].flex], ...seeds]) {
    const q = clone(pose); q.ch[`shoulder_${s}`] = { plane: g[0], elev: g[1], axial: g[2] }; q.ch[`elbow_${s}`] = { flex: g[3] };
    const r = L.solvePose(q, paths, objs, { iters: 400 });
    if (!best || r.cost < best.cost) best = r;
  }
  const lim = rig.byId[`shoulder_${s}`].limits, sh = best.pose.ch[`shoulder_${s}`];
  sh.elev = r1(Math.max(lim.elev[0] + 0.2, Math.min(lim.elev[1] - 0.2, sh.elev))); sh.plane = r1(Math.max(lim.plane[0] + 0.2, Math.min(lim.plane[1] - 0.2, sh.plane)));
  best.pose.__cost = best.cost;
  return best.pose;
}
const phaseT = (meta) => Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]]));
const seq = (list) => list.map(([pose, t]) => ({ t: +t.toFixed(3), pose }));
// keyframes from the meta phases: list of [phaseId, poseAtPhaseEnd, ...midPoses]; the loop starts with `start`
function byPhases(meta, start, list) {
  const ph = phaseT(meta), out = [{ t: 0, pose: start }];
  for (const [id, end, ...mids] of list) {
    const [a, b] = ph[id]; if (a == null) throw new Error('no phase ' + id);
    mids.forEach((m, i) => out.push({ t: +(a + ((b - a) * (i + 1)) / (mids.length + 1)).toFixed(3), pose: m }));
    out.push({ t: +b.toFixed(3), pose: end });
  }
  return out;
}
const setKin = (ex) => (prefix, setup, peak) => { const k = ex.exercise.kinematics.find((x) => x.measure.startsWith(prefix)); if (!k) throw new Error('no kinematics row ' + prefix); k.setup = setup; k.peak = peak; };
const deg = (v) => `≈${Math.round(v)}°`;
function finish(name, ex, rep, extra = []) {
  for (const k of ex.exercise.kinematics) { if (!k.setup) k.setup = '–'; if (!k.peak) k.peak = '–'; }
  console.log(`${name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
  C.guard(ex.exercise.id, rep, extra);
}
// peak hip flexion over the key poses
const hipPeak = (poses) => Math.max(...Object.values(poses).map((p) => Math.max(p.ch.hip_r ? p.ch.hip_r.flex : -99, p.ch.hip_l ? p.ch.hip_l.flex : -99)));
const hipMeasure = (ex, lo = 4, hi = 4) => { const pk = hipPeak(ex.poses); ex.checks.measure = { name: 'hipFlexion', min: Math.floor(pk - lo), max: Math.ceil(pk + hi) }; return pk; };


/* ---------------- supine body (from author-v-up.js): trunk angle from the floor, legs per side, arms, grounded ---------------- */
let _SB = null;
const TORSO = ['pelvis', 'buttock_r', 'buttock_l', 'abdomen', 'ribcage', 'chest', 'traps_r', 'traps_l', 'neck', 'head', 'hair'];
// arms by the sides, palms down on the mat (core-a planted-hand fit, without the contacts)
function armsSide(p, abd = 12, wristY = 2.4) { const q = C.plantHands(p, C.handTargets(p, { abd, wristY }), C.handContacts()); delete q.ik; return q; }
const SB = () => (_SB || (_SB = C.lie({ kneeFlex: 0 })));
const ARMS_IDS = [...C.ARM_IDS('r')];
// Arms straight overhead resting on the mat (slightly wider than the shoulders), as author-v-up.js
function armsOverhead(p) {
  const q = clone(p); q.ch.shoulder_r = { plane: 85, elev: 175, axial: 0 }; q.ch.elbow_r = { flex: 6 }; q.ch.sc_r = { protract: 0, elevate: 12 }; q.ch.wrist_r = { pron: 0, flex: 0, dev: 0 };
  const paths = ['ch.shoulder_r.plane', 'ch.shoulder_r.elev', 'ch.shoulder_r.axial'];
  const s = L.solvePose(q, paths, [
    (W) => [(C.minOf(W, ARMS_IDS) - 0.4) * 3],
    (W) => [(W.wrist_r.p[2] - W.shoulder_r.p[2] - 5) * 0.5],
    (W, q2) => [Math.max(0, q2.ch.shoulder_r.elev - 200) * 4, Math.max(0, q2.ch.shoulder_r.plane - 132) * 4], L.obj.reg('ch.shoulder_r.plane', 95, 0.03), L.obj.reg('ch.shoulder_r.axial', 0, 0.05),
  ], { iters: 400 });
  return C.mirrorArm(s.pose);
}
// Right arm: wrist to a world target (straight-ish elbow); left arm solved on the mirrored pose to tgtL (world) and copied.
function armR(p, tgt, o = {}) { return L.armToTarget(p, tgt, { flex: 'flex' in o ? o.flex : 6, wrist: o.wrist || { pron: 0, flex: 0, dev: 0 }, axial: o.axial ?? 0, guess: o.guess || [90, 80, 0], extra: o.extra }); }
function armsTo(p, tgtR, tgtL, o = {}) {
  let q = armR(p, tgtR, o);
  const m = mirrorPose(q), ml = armR(m, [tgtL[0], tgtL[1], -tgtL[2]], Object.assign({}, o, o.left || {}));
  for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(ml.ch[`${j}_r`]);
  if (o.sc) { q.ch.sc_r = clone(o.sc); q.ch.sc_l = clone(o.sc); }
  return q;
}
// Arms straight from the shoulders at angle a (deg from the floor toward the feet, 90 = vertical), spread `out` (z share)
function armsAt(p, a, { out = 0.12, guess = [90, 110, 0] } = {}) {
  const W = L.fk(p), S = W.shoulder_r.p, dir = V.norm([Math.cos(a * R.DEG), Math.sin(a * R.DEG), out]);
  return C.mirrorArm(L.armToTarget(p, V.add(S, V.scale(dir, L.reach(6))), { flex: 6, wrist: { pron: 0, flex: 0, dev: 0 }, axial: 0, guess }));
}
// Both arms straight along world direction dir (right arm; the left arm mirrored in z)
function armsDir(p, dir, { guess = [90, 90, 0], flex = 6, reachF = 1 } = {}) {
  const W = L.fk(p), d = V.norm(dir), r = L.reach(flex) * reachF;
  const tR = V.add(W.shoulder_r.p, V.scale(d, r)), tL = V.add(W.shoulder_l.p, V.scale([d[0], d[1], -d[2]], r));
  return armsTo(p, tR, tL, { guess, flex });
}
// Arms long toward the feet, resting (clr cm) on the mat: armsAt with the angle found by bisection (same branch as armsAt)
function armsDown(p, { out = 0.18, clr = 0.4, guess = [90, 60, 0] } = {}) {
  let lo = -40, hi = 30, q = null;
  for (let i = 0; i < 30; i++) { const a = (lo + hi) / 2; q = armsAt(p, a, { out, guess }); if (C.minOf(L.fk(q), ARMS_IDS) < clr) lo = a; else hi = a; }
  return armsAt(p, hi, { out, guess });
}
// Leg by thigh angle from the floor (deg) and knee flexion
function legThigh(pose, s, { thigh, knee = 90, dorsi = -15, abd = 0, rot = 0 }) {
  const p = clone(pose); p.ch[`knee_${s}`] = { flex: knee }; p.ch[`ankle_${s}`] = { dorsi };
  let lo = -20, hi = 140;
  for (let i = 0; i < 50; i++) { const h = (lo + hi) / 2; p.ch[`hip_${s}`] = { flex: h, abd, rot }; if (C.thighFromFloor(L.fk(p), s) < thigh) lo = h; else hi = h; }
  p.ch[`hip_${s}`] = { flex: r1((lo + hi) / 2), abd, rot };
  return p;
}
function setLegSpec(p, s, o) {
  if (o.thigh != null) return legThigh(p, s, o);
  if (o.hip != null) { const q = clone(p); q.ch[`hip_${s}`] = { flex: o.hip, abd: o.abd ?? 0, rot: o.rot ?? 0 }; q.ch[`knee_${s}`] = { flex: o.knee ?? 3 }; q.ch[`ankle_${s}`] = { dorsi: o.dorsi ?? -15 }; return q; }
  return C.setLeg(p, s, { deg: o.deg ?? 0, heel: o.heel ?? null, knee: o.knee ?? 3, dorsi: o.dorsi ?? -25, abd: o.abd ?? -3 });
}
// k: { trunk (deg from floor; pitch solved) | pitch (offset), curl:{l5,t12,t6}, lat, rot, neck, legs:{r,l} | leg (both), arms:(p)=>p, ground:true }
function body(k) {
  const B = SB(), lie = B.pose;
  let p = clone(lie);
  C.spine(p, lie, k.curl || {}); C.neck(p, k.neck ?? B.NECK);
  if (k.lat || k.rot) { const sp = { spine_l5: 0.2, spine_t12: 0.4, spine_t6: 0.4 }; for (const j in sp) { p.ch[j].latFlex = r1((k.lat || 0) * sp[j]); p.ch[j].rot = r1((k.rot || 0) * (j === 'spine_l5' ? 0.1 : 0.45)); } }
  const setP = (q, P) => { q.root.rot.pitch = r1(P); return q; };
  if (k.trunk != null) { let lo = 0, hi = B.P0 + 5; for (let i = 0; i < 50; i++) { const P = (lo + hi) / 2; if (C.trunkFromFloor(L.fk(setP(clone(p), P))) > k.trunk) lo = P; else hi = P; } setP(p, (lo + hi) / 2); }
  else if (k.pitch) setP(p, B.P0 + k.pitch);
  const legs = k.legs || { r: k.leg || { heel: 0.2 }, l: k.leg || { heel: 0.2 } };
  if (k.ground !== false) p.root.pos[1] = r1(p.root.pos[1] - C.minOf(L.fk(p), TORSO) + 0.15); // torso on the mat first
  p = setLegSpec(p, 'r', legs.r); p = setLegSpec(p, 'l', legs.l);
  if (k.arms) p = k.arms(p);
  if (k.ground !== false) { const m = L.shapeMinY(L.fk(p)).y; if (m < 0.1) p.root.pos[1] = r1(p.root.pos[1] - m + 0.15); }
  return p;
}
// Seated lean-back on the hands: trunk `trunk` degrees from the floor (pitch solved), torso grounded, wrists planted behind
// the hips (fingers forward) at `back` cm behind the hip joints and `wide` cm out from them. Returns { pose, HC, targets }.
function seatedHands({ trunk = 55, curl = { l5: 6, t12: 4, t6: 2 }, neck = 10, back = 6, wide = 16, flex = 14, legs } = {}) {
  let p = body({ trunk, curl, neck, legs: legs || { r: { deg: 8 }, l: { deg: 8 } } });
  const W = L.fk(p), HC = C.handContacts().map((c) => Object.assign(c, { pole: [1, 0.2, c.id.endsWith('_r') ? 0.4 : -0.4] }));
  // wrist `back` cm behind and `wide` cm outside the shoulder, on the floor, at the reach of elbow flexion `flex`
  const S = W.shoulder_r.p, dy = S[1] - 2.6, rr = L.reach(flex), hz = Math.sqrt(Math.max(1, rr * rr - dy * dy - wide * wide));
  const tR = [r1(S[0] - Math.max(back, 0) - Math.max(0, hz - back) * 0), 2.6, r1(S[2] + wide)];
  tR[0] = r1(S[0] - Math.sqrt(Math.max(0, rr * rr - dy * dy - wide * wide)));
  const targets = { r: tR, l: [tR[0], tR[1], -tR[2]] };
  p.ch.sc_r = { protract: -4, elevate: 4 }; p.ch.sc_l = clone(p.ch.sc_r);
  p = C.plantHands(p, targets, HC);
  return { pose: p, HC, targets };
}
const handToSeg = (W, a, b, h) => { const A = W[a].p, B2 = W[b].p, H = W[h].p, ab = V.sub(B2, A), t = Math.max(0, Math.min(1, V.dot(V.sub(H, A), ab) / V.dot(ab, ab))); return V.len(V.sub(H, V.add(A, V.scale(ab, t)))); };
const ptOn = (W, a, b, f) => V.add(W[a].p, V.scale(V.sub(W[b].p, W[a].p), f));

module.exports = { armTo, seatedHands, armsDir, armsDown, TORSO, armsSide, SB, armsOverhead, armR, armsTo, armsAt, legThigh, setLegSpec, body, handToSeg, ptOn,  make, writeMeta, both, MAT, CAMERA, SRC, mirrorPose, matchLeg, matchArm, phaseT, seq, byPhases, setKin, deg, finish, hipPeak, hipMeasure };
