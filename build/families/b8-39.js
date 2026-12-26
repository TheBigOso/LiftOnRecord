// Batch 8 package b8-39 helpers (kettlebell variants). Most exercises are built from an existing module: the source
// author is run with L.write intercepted (b7-09 capture), the captured poses are edited (holds swapped, keys added) and
// re-checked, then written under the new id with meta from the source meta plus this exercise's own text (b7-09 mkMeta).
// Also the authoring side of the gear plug-in src/gear/b8-39-kbgrip.js (a kettlebell that changes grip mid-loop):
//   clean: one hand; the bell hangs past the knuckles (handle grip) while the elbow is long and rolls onto the back of the
//          forearm (rack grip) as the elbow bends (blend by elbow flexion between params.f0 and params.f1 degrees)
//   goblet: two hands; the bell hangs past the knuckles of both hands on the handle (swing) while the elbows are long and
//          moves to the goblet (horns) hold against the chest as the elbows bend (as b7-10 kbGoblet)
// Nothing in the source authors or their families is changed.
const L = require('../lib');
const { R, V, Q, rig, r1, clone } = L;
const D = require('./b7-09');
const T = require('./b7-10');
const EQ = require('./equip');
const H = require('./hips');

const KB = EQ.KB;
const smooth = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
const elbowFlex = (W, s) => 180 - V.angle(V.sub(W[`shoulder_${s}`].p, W[`elbow_${s}`].p), V.sub(W[`wrist_${s}`].p, W[`elbow_${s}`].p));
const ARMJ = ['sc', 'shoulder', 'elbow', 'wrist'];

// grip-changing kettlebell prop (src/gear/b8-39-kbgrip.js)
const kbGrip = (id, params) => ({ id, kind: 'kettlebell', center: [0, 0, 0], size: [KB.width, KB.bell, KB.bell], params: Object.assign({ grip839: 'clean', side: 'r', f0: 60, f1: 100 }, params) });
// bell centre for that prop (same placement as the plug-in, on the rig)
function gripBell(W, P) {
  const drop = 6 + KB.bell * 0.42, rad = (KB.bell / 2) * 0.96;
  if (P.grip839 === 'goblet') {
    const fl = (elbowFlex(W, 'r') + elbowFlex(W, 'l')) / 2, w = smooth((fl - (P.f0 ?? 60)) / ((P.f1 ?? 100) - (P.f0 ?? 60)));
    const a = EQ.kettlebellAt(W, 'r', { two: true });
    const g = T.gobletBell(W, P.offset || T.GOBLET_OFF);
    const h = V.lerp(a.handle, g.handle, w);
    const dA = V.norm(V.sub(a.c, a.handle)), dir = V.norm(V.lerp(dA, [0, -1, 0], w));
    return { handle: h, c: V.add(h, V.scale(dir, drop)), r: rad, w };
  }
  const s = P.side || 'r', wq = W[`wrist_${s}`].q, fl = elbowFlex(W, s), w = smooth((fl - (P.f0 ?? 60)) / ((P.f1 ?? 100) - (P.f0 ?? 60)));
  const hH = EQ.gripPoint(W, s, 'handle').p, hR = EQ.gripPoint(W, s, 'rack').p, h = V.lerp(hH, hR, w);
  const dir = V.norm(V.lerp(Q.rot(wq, [0, -1, 0]), Q.rot(wq, [-1, 0, 0]), w));
  return { handle: h, c: V.add(h, V.scale(dir, drop)), r: rad, w };
}
const shapeIds = rig.shapes.flatMap((s) => (s.bilateral ? [`${s.id}_r`, `${s.id}_l`] : [s.id]));
function sphereClear(W, c, r, skip) { let best = { d: 1e9 }; for (const id of shapeIds) { if (skip && skip.test(id)) continue; const d = EQ.pointShape(W, c, id) - r; if (d < best.d) best = { d: +d.toFixed(2), id }; } return best; }

// Scan bells over the loop. holds: [{ type: 'goblet'|'rack'|'handle'|'two'|'grip', side, params (grip), skip, off }]
// boxes: box props a bell must not enter. Returns problems (strings) and a summary.
function bellScan(ex, holds, { boxes = [], minBell = -0.5, n = 500 } = {}) {
  const tl = R.buildTimeline(ex), Dd = ex.timeline.duration, out = holds.map(() => ({ floor: 1e9, body: { d: 1e9 }, box: { d: 1e9 } }));
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Dd, W = R.evalPose(rig, tl.pose(t), ex.contacts);
    holds.forEach((h, k) => {
      const b = h.type === 'grip' ? gripBell(W, h.params) : T.bellOf(W, h), o = out[k];
      const two = h.type === 'goblet' || h.type === 'two' || (h.type === 'grip' && h.params.grip839 === 'goblet');
      const sk = h.skip || (two ? /^(hand|thumb|forearm)_/ : new RegExp(`^(hand|thumb|forearm)_${(h.params && h.params.side) || h.side || 'r'}$`));
      o.floor = Math.min(o.floor, +(b.c[1] - b.r).toFixed(2));
      const c = sphereClear(W, b.c, b.r, sk); if (c.d < o.body.d) o.body = { d: c.d, id: c.id, t: +t.toFixed(2) };
      for (const bx of boxes) { const d = D.boxClear(b.c, b.r, bx); if (d < o.box.d) o.box = { d: +d.toFixed(2), id: bx.id, t: +t.toFixed(2) }; }
    });
  }
  const bad = [];
  out.forEach((o, i) => { if (o.floor < -0.3) bad.push(`bell ${i} below the floor ${o.floor}`); if (o.body.d < minBell) bad.push(`bell ${i} into the body ${JSON.stringify(o.body)}`); if (o.box.d < -0.3) bad.push(`bell ${i} into ${JSON.stringify(o.box)}`); });
  return { bells: out, bad };
}

// Goblet arms on every pose (horns hold solved once on pose `ref`, then the same arm channels in every pose so the bell
// rides with the trunk)
function gobletAll(ex, ref, opt) {
  const g = T.goblet(ex.poses[ref], opt);
  for (const k of Object.keys(ex.poses)) ex.poses[k] = g.apply(ex.poses[k]);
  return g;
}
// copy arm channels (both or one side) from pose object `arms`
function setArms(p, from, sides = ['r', 'l']) { for (const s of sides) for (const j of ARMJ) if (from.ch[`${j}_${s}`]) p.ch[`${j}_${s}`] = clone(from.ch[`${j}_${s}`]); return p; }

// The whole gate: D.check (floor, planted, limits, jumps, peak) plus the bell scan
function gateAll(ex, { planted = [], holds = [], boxes = [], minBell = -0.5, maxJump = 8, extra = [], label }) {
  const bs = bellScan(ex, holds, { boxes, minBell });
  const rep = D.check(ex, { planted, maxJump, extra: [...bs.bad, ...extra] });
  rep.bells = bs.bells.map((b) => ({ floor: b.floor, body: b.body.d, at: b.body.id, box: b.box.d < 1e8 ? b.box.d : undefined }));
  fixText(ex); fixMetaFile(ex);
  return D.finish(ex, rep, label || ex.exercise.name);
}
// timed keyframes from a list of [t, pose]
const kfs = (list) => list.map(([t, pose]) => ({ t: +(+t).toFixed(3), pose }));
// set a meta timeline (phases [[id, label, start, end]]) and duration
// phases: [[id, label, start, end, breath]]; phase i gets cue c(i+1). Cues given as text are re-pointed at the phases.
function timeline(meta, dur, phases, cues) {
  meta.timeline = { duration: dur, fps: 60, loop: true, interpolation: 'monotoneCubic', phases: phases.map(([id, label, start, end, breath], i) => ({ id, label, start, end, breath: breath || 'natural', cue: `c${i + 1}` })) };
  if (cues) meta.exercise.cues = cues.map((text, i) => ({ id: `c${i + 1}`, phase: phases[i][0], text }));
}

// rewrite build/meta/<id>.json after in-memory edits to the meta
function saveMeta(meta) { require('fs').writeFileSync(require('path').join(__dirname, `../meta/${meta.exercise.id}.json`), JSON.stringify(require('../clean-meta')(meta), null, 1)); return meta; }
// activation curve derived from another (scaled)
function actFrom(meta, id, from, f = 1) { meta.activation[id] = meta.activation[from].map(([t, v]) => [t, +Math.min(1, v * f).toFixed(2)]); }

module.exports = { saveMeta, actFrom, D, T, EQ, H, KB, smooth, elbowFlex, kbGrip, gripBell, sphereClear, bellScan, gobletAll, setArms, gateAll, kfs, timeline };

/* ---------------- Turkish get-up keys (kettlebell Turkish get-up to hand / to knee) ---------------- */
// Supine start (head toward -X), right knee bent with the foot planted (IK), left leg long, left hand planted on the floor
// out to the side (IK), right arm vertical holding the bell. Each key is solved (root height and rotation, spine, left leg)
// for: a target trunk direction (pelvis -> C7), the pelvis / buttocks on the floor (or a pelvis height for the bridge), the
// left heel or knee on the floor, the head clear of the floor; then the right arm is set vertical (L.armToTarget).
const CB = require('./core-b');
function tguBase({ footX = 34, footZ = 13, hand = [-14, 2.6, -68] } = {}) {
  const p = clone(L.POSES.supine({ kneeFlex: 0 }).pose);
  Object.assign(p.ch, { hip_r: { flex: 60, abd: 0, rot: 0 }, knee_r: { flex: 100 }, ankle_r: { dorsi: 0 }, hip_l: { flex: 0, abd: 12, rot: 0 }, knee_l: { flex: 3 }, ankle_l: { dorsi: -20 },
    shoulder_l: { plane: 30, elev: 45, axial: 0 }, elbow_l: { flex: 10 }, wrist_l: { pron: 0, flex: 0, dev: 0 }, sc_r: { protract: 6, elevate: 0 }, sc_l: { protract: 0, elevate: 0 } });
  const legR = Object.assign(L.legContact('r'), { pole: [0.2, 1, 0.35] });
  const armL = Object.assign(L.handContact('l'), { pole: [0.3, -1, -0.3] });
  const legL = Object.assign(L.legContact('l'), { pole: [0, 1, -0.2] });
  void armL;
  return { p, contacts: [legR, legL], footT: [footX, L.ANKLE_H, footZ], handT: hand.slice() };
}
const bot = (W, id) => CB.bottomOf(W, id);
// key spec: { dir: trunk direction, seat: true (pelvis on floor) | pelvisY, leftLeg: 'long' | { knee: [x,z] } , headUp }
function tguKey(base, spec, guess) {
  const p = clone(guess || base.p);
  p.ik = { leg_r: { target: base.footT.slice(), weight: 1 } };
  if (spec.kneel) p.ik.leg_l = { target: spec.kneel.ankle.slice(), weight: 1, handRot: spec.kneel.rot };
  // explicit trunk: root pitch / roll / yaw and spine flexion from the spec; solved: root height and the left hip
  p.root.pos = [spec.x ?? 0, p.root.pos[1], spec.z ?? 0]; p.root.rot = { yaw: spec.yaw ?? 0, pitch: spec.pitch, roll: spec.roll ?? 0 };
  const sf = spec.flex ?? 4, sr = spec.rot ?? 0;
  p.ch.spine_l5 = { rot: r1(sr * 0.2), flex: r1(sf * 0.5), latFlex: 0 }; p.ch.spine_t12 = { rot: r1(sr * 0.4), flex: sf, latFlex: r1(spec.lat ?? 0) }; p.ch.spine_t6 = { rot: r1(sr * 0.4), flex: sf, latFlex: r1(spec.lat ?? 0) };
  if (!spec.kneel) { p.ch.hip_l = { flex: p.ch.hip_l.flex ?? 0, abd: spec.abd ?? 14, rot: 0 }; p.ch.knee_l = { flex: 3 }; p.ch.ankle_l = { dorsi: -20 }; }
  let paths = spec.kneel ? ['root.pos.1'] : ['root.pos.1', 'ch.hip_l.flex', 'ch.hip_l.abd'];
  if (spec.kneelFK) { // left knee on the floor at kneelFK.knee [x, z], shin back along kneelFK.back, toes on the floor
    const K = spec.kneelFK; Object.assign(p.ch, { hip_l: Object.assign({ flex: 10, abd: 0, rot: 0 }, K.hip0 || {}), knee_l: { flex: K.knee0 ?? 90 }, ankle_l: { dorsi: K.dorsi ?? -10 } });
    paths = ['root.pos.1', 'ch.hip_l.flex', 'ch.hip_l.abd', 'ch.hip_l.rot', 'ch.knee_l.flex'];
    if (spec.solveX) paths.push('root.pos.0', 'root.pos.2');
    if (spec.solvePitch) paths.push('root.rot.pitch', 'root.rot.roll');
    spec.extra = [...(spec.extra || []), (W) => [(W.knee_l.p[0] - K.knee[0]) * 2, (W.knee_l.p[1] - (K.y ?? 5.5)) * 3, (W.knee_l.p[2] - K.knee[1]) * 2, (W.ankle_l.p[1] - (K.ankleY ?? 9)) * 1.5, ...(K.back ? V.sub(V.norm(V.sub(W.ankle_l.p, W.knee_l.p)), V.norm(K.back)).map((v) => v * 3) : [])],
      (W, q) => [Math.max(0, q.ch.knee_l.flex - 148) * 3, Math.max(0, q.ch.hip_l.flex - 135) * 3, Math.max(0, -q.ch.hip_l.flex - 25) * 3]];
  }
  const extraX = [];
  if (spec.pelvisAt) { p.root.pos = spec.pelvisAt.slice(); extraX.push( (W) => V.sub(W.pelvis.p, spec.pelvisAt).map((v) => v * (spec.pelvisW ?? 1))); }
  if (spec.shoulderToHand) extraX.push( (W) => [(V.len(V.sub(W.shoulder_l.p, base.handT)) - spec.shoulderToHand) * 2]);
  const objs = [
    (W) => (spec.kneelFK ? [] : spec.pelvisY != null ? [(W.pelvis.p[1] - spec.pelvisY) * 2] : [(Math.min(bot(W, 'buttock_r'), bot(W, 'buttock_l'), bot(W, 'pelvis'), bot(W, 'thigh_r')) - 0.4) * 3]),
    (W) => (spec.kneel || spec.kneelFK ? [] : [(Math.min(bot(W, 'calf_l'), bot(W, 'thigh_l'), bot(W, 'foot_l')) - 0.2) * 3, spec.calf === false ? 0 : (bot(W, 'calf_l') - 0.3) * 1.5]),
    (W, q) => (spec.kneel || spec.kneelFK ? [] : [(q.ch.hip_l.abd - (spec.abd ?? 14)) * 0.05]),
    ...(spec.extra || []), ...extraX,
  ];
  if (spec.pelvisY != null) p.root.pos[1] = spec.pelvisY;
  let r = null;
  for (const hf of [null, 0, 25, 50, 80]) {
    const p2 = clone(p); if (hf != null && !spec.kneelFK) { p2.ch.hip_l.flex = hf; p2.ch.hip_l.abd = spec.abd ?? 14; }
    const rr = L.solvePose(p2, paths, objs, { iters: 500, contacts: base.contacts }); if (!r || rr.cost < r.cost - 1e-6) r = rr;
    if (r.cost < 0.05) break;
  }
  const q = r.pose;
  if (spec.armFree) { Object.assign(q.ch, clone(spec.armFree)); q.__armGuess = null; return { q, cost: r.cost, armErr: 0 }; }
  const a = tguLeft(q, base, spec);
  return { q: a.q, cost: r.cost, armErr: a.err };
}
// left arm (FK): wrist on the floor point, palm down, elbow height spec.elbowY (on the floor in the elbow stage) or long
function tguLeft(q0, base, spec) {
  const paths = ['ch.shoulder_l.plane', 'ch.shoulder_l.elev', 'ch.shoulder_l.axial', 'ch.elbow_l.flex', 'ch.wrist_l.pron', 'ch.wrist_l.flex', 'ch.wrist_l.dev'];
  const lim = { 'ch.shoulder_l.elev': [2, 205], 'ch.shoulder_l.plane': [-58, 138], 'ch.elbow_l.flex': [0, 148], 'ch.wrist_l.flex': [-75, 75], 'ch.wrist_l.dev': [-18, 30] };
  const hY = Q.rot(L.handRotL, [0, 1, 0]);
  const HT = spec.hand || base.handT;
  const objs = [L.obj.at('wrist_l', HT, 4),
    (W) => V.sub(Q.rot(W.wrist_l.q, [0, 1, 0]), hY).map((v) => v * 0.12),
    (W, q) => [q.ch.wrist_l.flex * 0.03, q.ch.wrist_l.dev * 0.04, spec.armGuess ? (q.ch.wrist_l.pron - spec.armGuess[4]) * 0.01 : 0],
    (W, q) => (spec.elbowY != null ? [(W.elbow_l.p[1] - spec.elbowY) * 1.5] : [q.ch.elbow_l.flex * 0.1]),
    (W) => ['upperarm_l', 'forearm_l', 'hand_l', 'thumb_l'].map((id) => Math.min(0, bot(W, id) - 1.8) * 4),
    (W, q) => paths.map((pp) => { const l = lim[pp], v = L.getPath(q, pp) ?? 0; return l ? (Math.max(0, l[0] - v) + Math.max(0, v - l[1])) * 4 : 0; })];
  let best = null;
  for (const g of (spec.armGuess ? [spec.armGuess] : [[40, 60, 0, 20, 0, 0, 0], [80, 90, 30, 60, 0, 0, 0], [20, 40, -40, 90, 0, 30, 0], [-20, 55, -70, 40, 110, 0, 0]])) {
    const p = clone(q0); paths.forEach((pp, i) => L.setPathV(p, pp, g[i]));
    const r = L.solvePose(p, paths, objs, { iters: 400, contacts: base.contacts }); if (!best || r.cost < best.cost) best = r;
  }
  const q = best.pose; for (const pp of ['ch.shoulder_l.plane', 'ch.shoulder_l.axial', 'ch.wrist_l.pron']) L.setPathV(q, pp, r1((((L.getPath(q, pp) % 360) + 540) % 360) - 180));
  const W = L.fk(q, base.contacts);
  q.__armGuess = paths.map((pp) => L.getPath(q, pp));
  return { q, err: +V.len(V.sub(W.wrist_l.p, HT)).toFixed(2) };
}
// right arm vertical over the shoulder (wrist straight), head looking toward the bell
function tguArm(q, contacts, g) {
  const S = L.fk(q, contacts).shoulder_r.p;
  const a = L.armToTarget(q, V.add(S, [0, L.reach(3), 0]), { flex: 3, wrist: { pron: 0, flex: 0, dev: 0 }, axial: 0, axialW: 0.005, guess: g || [90, 90, 0] });
  return a;
}
Object.assign(module.exports, { tguBase, tguKey, tguArm, CB });
// root yaw / pitch / roll whose frame has the trunk axis (local +Y) along `up` and the chest (local +X) toward `fwd`
function eulerFor(up, fwd) {
  const u = V.norm(up); let f = V.sub(fwd, V.scale(u, V.dot(fwd, u))); f = V.norm(f);
  const res = (x) => { const q = Q.mul(Q.mul(Q.axis([0, 1, 0], x[0]), Q.axis([0, 0, 1], x[1])), Q.axis([1, 0, 0], x[2])); return [...V.sub(Q.rot(q, [0, 1, 0]), u), ...V.sub(Q.rot(q, [1, 0, 0]), f)].map((v) => v * 10); };
  let best = null; for (const g of [[0, 0, 0], [-60, 40, 0], [60, -40, 0], [-90, 60, -30], [0, 80, -40]]) { const s = R.solveLM(g, res, { iters: 200 }); if (!best || s.cost < best.cost) best = s; }
  return { yaw: r1(best.x[0]), pitch: r1(best.x[1]), roll: r1(best.x[2]), cost: best.cost };
}
module.exports.eulerFor = eulerFor;

/* ---------------- text clean-up for meta copied from dumbbell / bodyweight sources ---------------- */
const CITE = /\b(19|20)\d\d\b|MVIC|MVC|Saeterbakken|McCurdy|Edelburg|Swinton/;
const OVR = {
  'kettlebell-dead-clean': { 'breathing.pattern': 'Brace at the floor, breathe out as the bell lands in the rack; breathe in at the top and brace before lowering it back to the floor.', 'prescription.load': 'User-chosen kettlebell you can clean with a flat back and a soft landing in the rack. Stop about 2 reps short of failure (RIR 2).' },
  'kettlebell-bottoms-up-clean-from-the-hang-position': { 'breathing.pattern': 'Breathe in as you hinge to the hang, breathe out as the bell turns over, breathe behind the brace while it balances bottom up.', 'prescription.load': 'Light: the grip and balance limit the load long before the legs do. Stop when the bell starts to tip.' },
  'kettlebell-one-arm-jerk': { 'breathing.pattern': 'Brace in the rack, short breath out on the drive, breathe at lockout before bringing the bell back to the rack.', 'kinematics.1.norm': 'Arm straight overhead with the bell over the shoulder, trunk upright (clinical opinion)' },
  'kettlebell-sots-press': { 'breathing.pattern': 'Breathe in as you squat down, brace and breathe out as you press from the bottom, breathe in as the bell returns to the rack, breathe out standing up.', 'muscleNotes.quads_r': 'Hold the deep squat during the press and drive back up to standing.', 'muscleNotes.quads_l': 'Hold the deep squat during the press and drive back up to standing.', 'muscleNotes.biceps_r': 'Controls the bell back down to the rack.', 'kinematics.1.norm': 'Arm straight overhead with the bell over the shoulder and mid-foot, chest tall (clinical opinion)' },
  'kettlebell-deadlift-from-bench': { 'muscleNotes.quads_r': 'Extend the knees off the bench height; the raised start keeps the knees less bent than a floor deadlift (clinical opinion).', 'muscleNotes.quads_l': 'Extend the knees off the bench height; the raised start keeps the knees less bent than a floor deadlift (clinical opinion).', 'safety.modify.0': 'Limited hip or ankle mobility: raise the bell higher (a taller step).' },
  'kettlebell-goblet-single-leg-split-squat': { 'muscleNotes.upper_traps_r': 'Help hold the bell up at the chest with the shoulders down (clinical opinion).', 'muscleNotes.upper_traps_l': 'Help hold the bell up at the chest with the shoulders down (clinical opinion).', 'muscleNotes.forearm_flexors_r': 'Grip the horns of the kettlebell (clinical opinion).', 'muscleNotes.forearm_flexors_l': 'Grip the horns of the kettlebell (clinical opinion).', 'safety.modify.1': 'Balance concerns: hold a rack with one hand and the kettlebell at the chest with the other, or hold it in one hand at the side.' },
  'kettlebell-elevanted-goblet-squat': { 'muscleNotes.forearm_flexors_r': 'Grip the horns and keep the kettlebell from slipping (clinical opinion).', 'muscleNotes.forearm_flexors_l': 'Grip the horns and keep the kettlebell from slipping (clinical opinion).' },
  'kettlebell-pirate-ships': { 'prescription.progression': 'Heavier bell, wider arcs, or a pause at each side' },
  'kettlebell-sitting-tibialis-press': { 'prescription.progression': 'Heavier bell, slower lowering, then a tib bar', 'safety.modify.0': 'Lighter bell, or no bell, for an easier set.', 'muscleNotes.core': 'Keeps the trunk tall and still on the box.' },
  'kettlebell-single-leg-deadlift-pass': { 'kinematics.3.norm': 'A load in the hand opposite the standing leg gave higher gluteus maximus and erector spinae activity than the same-side hand with a dumbbell (Mo 2023); here the bell changes hands each rep' },
  'kettlebell-goblet-carry': { 'prescription.load': 'User-chosen kettlebell you can hold at the chest and walk tall with for the whole distance.', 'prescription.progression': 'Heavier kettlebell, longer distance, or a double kettlebell front-rack carry', 'muscleNotes.core': 'Brace so the trunk stays upright under the load held in front of the chest (clinical opinion).' },
};
function fixText(ex) {
  const e = ex.exercise, two = (e.equipment || []).some((x) => /\(2\)|kettlebells/i.test(x));
  const fix = (s) => s.replace(/heavy dumbbells/g, two ? 'heavy kettlebells' : 'a heavy kettlebell').replace(/the dumbbells/g, two ? 'the kettlebells' : 'the kettlebell').replace(/Dumbbells/g, two ? 'Kettlebells' : 'Kettlebell').replace(/dumbbells/g, two ? 'kettlebells' : 'kettlebell')
    .replace(/Dumbbell/g, 'Kettlebell').replace(/dumbbell/g, 'kettlebell').replace(/Cup the top plate and keep/g, 'Grip the horns and keep').replace(/kettlebell handles/g, 'kettlebell horns');
  const walk = (o, p) => { for (const k of Object.keys(o)) { const pp = p ? `${p}.${k}` : k; if (/^(sources|reference|name|aliases|id)/.test(pp)) continue; if (typeof o[k] === 'string') { if (!CITE.test(o[k])) o[k] = fix(o[k]); } else if (o[k] && typeof o[k] === 'object') walk(o[k], pp); } };
  walk(e, '');
  for (const [pp, v] of Object.entries(OVR[e.id] || {})) L.setPathV(e, pp, v);
  return ex;
}
function fixMetaFile(ex) {
  const f = require('path').join(__dirname, `../meta/${ex.exercise.id}.json`), fs = require('fs'); const m = JSON.parse(fs.readFileSync(f, 'utf8'));
  fixText(m); fs.writeFileSync(f, JSON.stringify(require('../clean-meta')(m), null, 1));
}
module.exports.fixText = fixText; module.exports.fixMetaFile = fixMetaFile;
// Activation curves re-timed to this exercise's own phases: every muscle keeps its source peak and floor; each phase gets
// the level floor + (peak - floor) * weight (a plateau inside the phase). weights: { phaseId: 0..1 }; keep: muscle ids left as
// they are (already written for this timeline).
function actPhases(meta, weights, { keep = [] } = {}) {
  const ph = meta.timeline.phases, Dd = meta.timeline.duration;
  for (const [m, curve] of Object.entries(meta.activation)) {
    if (keep.includes(m)) continue;
    const vs = curve.map((x) => x[1]), hi = Math.max(...vs), lo = Math.min(Math.min(...vs), hi * 0.3);
    const pts = [];
    for (const p of ph) { const w = weights[p.id] ?? 0, v = +(lo + (hi - lo) * w).toFixed(2), len = p.end - p.start; pts.push([+(p.start + len * 0.15).toFixed(3), v], [+(p.end - len * 0.15).toFixed(3), v]); }
    const first = pts[0][1], last = pts[pts.length - 1][1];
    meta.activation[m] = [[0, first], ...pts.filter((x) => x[0] > 0 && x[0] < Dd), [Dd, last]];
  }
}
module.exports.actPhases = actPhases;
// Goblet bell fixed to the chest (free kettlebell, hold 'joint' in the spine_t6 frame at the goblet handle, 2.5 cm further
// forward): it stays against the sternum when the trunk tips forward or back (a world-hanging goblet bell swings away).
function chestBell(ex, ref, id = 'kb') {
  const W = L.fk(ex.poses[ref], ex.contacts), gh = T.gobletBell(W).handle, t6 = W.spine_t6;
  const off = V.add(Q.rot(Q.conj(t6.q), V.sub(gh, t6.p)), [2.5, 0, 0]).map(r1);
  return D.kbFree(id, { hold: 'joint', joint: 'spine_t6', offset: off, hang: false });
}
// gate with a chest bell: the usual gate plus the free-bell clearance
function gateChest(ex, kbp, opt) {
  const rep = D.check(ex, { kbs: [{ free: kbp.params, skip: /^(hand|thumb|forearm)_/ }] });
  const extra = [...(opt.extra || [])]; if (rep.bell.body.d < -0.5 || rep.bell.floor < 0) extra.push(`chest bell ${JSON.stringify(rep.bell.body)}`);
  return gateAll(ex, Object.assign({}, opt, { holds: [], extra }));
}
Object.assign(module.exports, { chestBell, gateChest });
