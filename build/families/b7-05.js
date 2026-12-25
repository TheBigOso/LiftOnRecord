// Batch 7 package b7-05 (mostly cable): shared helpers for the b7-05 authors. Builds on gear-g3attach.js (G: standing on
// one leg, rep rhythm, strap probe), eq-cable.js (C: right-arm solve on the grip point, loop scan, gate), b5-cablepull.js
// (B: pullKeys / pullFrames) and equip.js (EQ) without changing them.
//  - meta(spec): the gear-g3attach.js meta generator, but literature ids are looked up in every meta file already in the
//    repo (titles and links copied from them), and the movement reference listing note says the page was not readable.
//  - armModule(opt): one cable arm module from a base pose: right grip path, palm and handle axis per key (pullKeys),
//    mirrored for two-arm moves or with the left arm held by a free-arm function, cable props from opt.props(W0), and
//    the usual loop checks (floor, planted contacts, channel jumps, each cable line clear of the body, joint limits).
//  - lineChecks: clearance of a list of cable lines (anchor -> grip point of a side) over the loop.
const fs = require('fs');
const path = require('path');
const L = require('../lib');
const { R, V, r1, clone } = L;
const H = require('./hips');
const EQ = require('./equip');
const C = require('./eq-cable');
const B = require('./b5-cablepull');

const META = path.join(__dirname, '../meta');
const SRC = (() => {
  const out = {};
  for (const f of fs.readdirSync(META)) {
    try { const m = JSON.parse(fs.readFileSync(path.join(META, f), 'utf8')); for (const s of m.exercise.sources || []) if (s.id !== 'movement-reference' && !out[s.id] && s.url) out[s.id] = { title: s.title, url: s.url }; } catch (e) { /* skip */ }
  }
  return out;
})();
const CAM = {
  side: { yaw: 0, pitch: 6, label: 'Side' }, threeQuarter: { yaw: -40, pitch: 16, label: '3/4' }, front: { yaw: 60, pitch: 14, label: 'Front' },
  back: { yaw: -120, pitch: 16, label: 'Back' }, top: { yaw: -15, pitch: 70, label: 'Top' },
};
const CAUTIONS = ['Stop if sharp pain, numbness or cramping occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'];
const LISTING = 'Video; the page could not be read here, so the movement follows the exercise name and standard coaching.';
// spec: id, name, url, aliases, bodyPart, secondary, equipment, difficulty, mechanics, plane, side ('right' | 'bilateral'),
// cam, muscles, notes, breathing, rx, phases [{ id, label, end, breath, cue, w }], mistakes [[m, fix]], kin [[measure,
// norm, [src]]], safety, act { muscle: [rest, peak] }, props, guides, checks
function meta(s) {
  const num = (s.url.match(/\/(\d+)-/) || [])[1] || '';
  let t0 = 0; const phases = s.phases.map((p, i) => { const ph = { id: p.id, label: p.label, start: t0, end: p.end, breath: p.breath || 'natural', cue: `c${i + 1}` }; t0 = p.end; return ph; });
  const duration = s.phases[s.phases.length - 1].end;
  const work = [[0, s.phases[s.phases.length - 1].w ?? 0], ...s.phases.map((p) => [p.end, p.w ?? 0])];
  const activation = {};
  for (const [m, [lo, hi]] of Object.entries(s.act)) activation[m] = work.map(([t, w]) => [+t.toFixed(2), +(lo + (hi - lo) * w).toFixed(2)]);
  const ids = [...new Set([...(s.sources || []), ...s.kin.flatMap((k) => k[2] || [])])];
  for (const id of ids) if (!SRC[id]) throw new Error(`unknown source ${id}`);
  const sources = [{ id: 'movement-reference', title: `${s.name}, video (movement reference)`, url: s.url }, ...ids.map((id) => ({ id, title: SRC[id].title, url: SRC[id].url }))];
  const ex = {
    id: s.id, name: s.name, aliases: s.aliases || [],
    reference: { source: '', productRef: num, title: s.name, url: s.url, listing: LISTING, note: '' },
    type: 'Strength', bodyPart: s.bodyPart, secondaryBodyParts: s.secondary || [], equipment: s.equipment, difficulty: s.difficulty || 'Beginner',
    mechanics: s.mechanics || 'Isolation', plane: s.plane || 'Sagittal', laterality: s.side === 'bilateral' ? 'Bilateral' : 'Unilateral', authoredSide: s.side || 'right',
    muscles: s.muscles, breathing: s.breathing,
    prescription: Object.assign({ sets: '2-4', reps: '10-15', tempo: '1-1-2-0', frequency: '2-3 times a week', rest: '45-75 s' }, s.rx || {}),
    cues: s.phases.map((p, i) => ({ id: `c${i + 1}`, phase: p.id, text: p.cue })),
    mistakes: s.mistakes.map(([m, f], i) => ({ id: `m${i + 1}`, mistake: m, fix: f })),
    kinematics: s.kin.map(([measure, norm, src]) => ({ measure, setup: '', peak: '', norm, sources: src || [] })),
    sources,
    safety: { cautions: [...CAUTIONS, ...((s.safety && s.safety.cautions) || [])], modify: (s.safety && s.safety.modify) || [], regressions: (s.safety && s.safety.regressions) || [], progressions: (s.safety && s.safety.progressions) || [] },
    muscleNotes: s.notes || {},
  };
  const m = { exercise: ex, camera: { default: s.cam || 'threeQuarter', presets: Object.assign(clone(CAM), s.camPresets || {}) }, props: s.props || [], timeline: { duration, fps: 60, loop: true, interpolation: 'monotoneCubic', phases }, activation, guides: s.guides || [], checks: Object.assign({ floorTolerance: 0.5 }, s.checks || {}) };
  fs.writeFileSync(path.join(META, `${s.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1));
  return m;
}
// standard five phases for a cable arm move: setup, go, hold, back, reset (ids given; times in s)
const phases5 = (ids, labels, cues, ends = [0.6, 2.0, 2.5, 4.4, 5.0], breath = ['natural', 'exhale', 'natural', 'inhale', 'natural'], w = [0.15, 1, 1, 0.2, 0.15]) =>
  ids.map((id, i) => ({ id, label: labels[i], end: ends[i], breath: breath[i], cue: cues[i], w: w[i] }));

/* ---------------- cable line checks ---------------- */
// lines: [{ anchor, side }] (one-hand handle) -> min clearance over the loop of each line from the body, skipping the
// holding hand and forearm (and `skip` regexp, if given)
function lineChecks(ex, lines, { planted = [], extra = null } = {}) {
  const out = lines.map(() => ({ d: 1e9 }));
  const rep = H.loopReport(ex, { planted, probe: (W, pz, t) => {
    lines.forEach((ln, i) => {
      const g = ln.point ? ln.point(W) : EQ.gripPoint(W, ln.side).p;
      const c = EQ.lineClear(W, ln.anchor, g, 0.5, { skip: ln.skip || new RegExp(`^(hand|thumb|forearm)_${ln.side}$`) });
      if (c.d < out[i].d) out[i] = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
    });
    if (extra) extra(W, pz, t);
  } });
  rep.lines = out; rep.lineMin = Math.min(...out.map((o) => o.d));
  return rep;
}
// channel jumps between consecutive loop frames (all channels), as eq-cable scan does for the arms
function jumps(ex, contacts) {
  const tl = L.R.buildTimeline(ex); let prev = null, best = { v: 0 };
  for (let i = 0; i <= 400; i++) {
    const t = (i / 400) * tl.duration, p = tl.pose(t), cc = {};
    for (const j in p.ch) for (const c in p.ch[j]) cc[`${j}.${c}`] = p.ch[j][c];
    if (prev) for (const k in cc) { const d = Math.abs(cc[k] - (prev[k] ?? cc[k])); if (d > best.v) best = { v: +d.toFixed(2), k, t: +t.toFixed(2) }; }
    prev = cc;
  }
  return best;
}
const fail = (id, m) => { console.error(`FAIL ${id}: ${m}`); process.exitCode = 1; };
function gate(id, rep, { minLine = 0.8, maxJump = 5, jump = null } = {}) {
  if (rep.slide > 0.05) fail(id, `planted contact slides ${rep.slide} cm`);
  if (rep.floor < -0.5) fail(id, `below the floor ${rep.floor}`);
  if (rep.lineMin != null && rep.lineMin < minLine) fail(id, `cable line into the body ${JSON.stringify(rep.lines)}`);
  if (jump && jump.v > maxJump) fail(id, `channel jump ${JSON.stringify(jump)}`);
}

/* ---------------- generic cable arm module ---------------- */
// opt: { meta, base: { pose, contacts }, trunkAt(f, k) (default: base pose), gripAt(f, k, W, p), palmAt(f, k, W),
//   axis | axisAt, elbowAt, wElbowAt, flexAt, guess, mirror (default true), post(q, f, k), N, go/hold/back/rest phase ids }
function armModule(o) {
  const trunkAt = o.trunkAt || (() => clone(o.base.pose));
  const pk = B.pullKeys({ N: o.N ?? 10, contacts: o.base.contacts, trunkAt, gripAt: o.gripAt, elbowAt: o.elbowAt || null, wElbowAt: o.wElbowAt || (() => 0.5), palmAt: o.palmAt, axis: o.axis || null, axisAt: o.axisAt || null, flexAt: o.flexAt || null, guess: o.guess, mirror: o.mirror ?? true, post: o.post || null, wPalm: o.wPalm ?? 3, wristFlex: o.wristFlex ?? 0 });
  const ph = o.meta.timeline.phases.map((p) => p.id);
  const keyframes = B.pullFrames(o.meta, pk.names, { go: o.go || ph[1], hold: o.hold || ph[2], back: o.back || ph[3], rest: o.rest || ph[4] });
  const ex = H.module_(o.meta, o.base.contacts, pk.poses, keyframes);
  return { ex, poses: pk.poses, err: pk.err, names: pk.names, contacts: o.base.contacts };
}
const maxErr = (err) => Math.max(...Object.values(err).map((e) => e.grip || 0));
const deg = (v) => `≈${Math.round(v)}°`;
const armTrunk = B.armTrunk, trunkDeg = B.trunkDeg, elbowAng = C.elbowAng;
// horizontal angle of the upper arm (0 = straight ahead +X, 90 = out to the right side +Z) in the world
const horiz = (W, s = 'r') => { const u = V.sub(W[`elbow_${s}`].p, W[`shoulder_${s}`].p); return Math.atan2(s === 'r' ? u[2] : -u[2], u[0]) / R.DEG; };

module.exports = { SRC, meta, phases5, lineChecks, jumps, gate, fail, armModule, maxErr, deg, armTrunk, trunkDeg, elbowAng, horiz };

/* ---------------- lying on the mat, ankle strap(s) to a low pulley beyond the feet ---------------- */
// Supine on the mat (b6-16 supine: hands planted beside the hips, palms down), one or both ankles strapped to a low
// pulley past the feet. f = 0: legs long, heels hovering `heel` cm; f = 1: hip `hip1`, knee `knee1` (knee to the chest).
// Returns { poses, keyframes, contacts, base, strapR, strapL, pulley }.
function lyingHipFlex({ both = false, heel = 4, hip1 = 100, knee1 = 112, dorsi = 0, T = {} } = {}) {
  const S16 = require('./b6-16'), CA = require('./core-a'), G = require('./gear-g3attach'), GA = require('./gear-attach');
  const sp = S16.supine(), base = sp.base, contacts = sp.HC;
  const rest = CA.setLeg(base, 'r', { heel, knee: 4, dorsi, abd: 2 });
  const h0 = rest.ch.hip_r.flex;
  const legAt = (q, s, f) => {
    const k = 4 + (knee1 - 4) * Math.min(1, f * 1.08), h = h0 + (hip1 - h0) * f;
    q.ch[`hip_${s}`] = { flex: r1(h), abd: r1(2 + 3 * f), rot: 0 }; q.ch[`knee_${s}`] = { flex: r1(k) }; q.ch[`ankle_${s}`] = { dorsi: r1(dorsi) };
  };
  const poseAt = (f) => {
    const q = clone(base); legAt(q, 'r', f);
    if (both) legAt(q, 'l', f);
    const lift = (qq) => { const W = L.fk(qq, contacts); return Math.min(H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'shank_r'), both ? Math.min(H.bottomOf(W, 'foot_l'), H.bottomOf(W, 'shank_l')) : 9); };
    if (lift(q) < 1.2) { let a = q.ch.hip_r.flex, b = a + 30; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; q.ch.hip_r.flex = m; if (both) q.ch.hip_l.flex = m; if (lift(q) < 1.2) a = m; else b = m; } q.ch.hip_r.flex = r1(b + 0.2); if (both) q.ch.hip_l.flex = q.ch.hip_r.flex; }
    return q;
  };
  const { poses, keyframes } = G.rep(poseAt, T);
  const W0 = L.fk(poses.rest, contacts);
  const pulley = [r1(W0.ankle_r.p[0] + 70), 14, both ? 0 : r1(W0.ankle_r.p[2] + 4)];
  const ar = both ? [pulley[0], pulley[1], 3] : pulley, al = [pulley[0], pulley[1], -3];
  const strapR = GA.ankleStrap(ar, { side: 'r', ring: [1, 0, 0], id: 'strap_r', schemaAttachment: 'ankle_strap' });
  const strapL = both ? GA.ankleStrap(al, { side: 'l', ring: [1, 0, 0], id: 'strap_l', schemaAttachment: 'ankle_strap' }) : null;
  return { poses, keyframes, contacts, base, strapR, strapL, pulley };
}
module.exports.lyingHipFlex = lyingHipFlex;

/* ---------------- one- or two-arm cable fly arcs (reverse flys) ---------------- */
// The right grip point moves on a sphere about the shoulder from direction d0 to d1 (slerp), the elbow fixed at `flex`
// with the elbow a little below the straight line; palm = -(direction of travel) (neutral grip: the back of the hand
// leads) unless palmAt is given. trunkAt(f, k) may move the shoulder girdle. Left arm mirrored (two-arm) or set by
// post(q) (one-arm). Returns armModule's result plus { d0, d1, reach }.
const CHs = () => require('./b3-chest');
function flyArc(o) {
  const slerp = CHs().slerpV, d0 = V.norm(o.d0), d1 = V.norm(o.d1), flex = o.flex ?? 14, reach = L.reach(flex) + 7.2;
  const dirAt = (k) => slerp(d0, d1, k);
  const tangent = (k) => { const a = dirAt(Math.max(0, k - 0.02)), b = dirAt(Math.min(1, k + 0.02)); const t = V.sub(b, a), dk = dirAt(k); return V.norm(V.sub(t, V.scale(dk, V.dot(t, dk)))); };
  const palmAt = o.palmAt || ((f, k) => V.scale(tangent(k), -1));
  const res = armModule({
    meta: o.meta, base: o.base, trunkAt: o.trunkAt, N: o.N ?? 10, guess: o.guess, mirror: o.mirror ?? true, post: o.post || null, wPalm: o.wPalm ?? 2.5,
    flexAt: () => flex,
    gripAt: (f, k, W) => V.add(W.shoulder_r.p, V.scale(dirAt(k), reach)),
    elbowAt: (f, k, W) => V.add(V.add(W.shoulder_r.p, V.scale(dirAt(k), L.UA)), V.scale(o.elbowSide ? o.elbowSide(k) : [0, -1, 0], o.drop ?? 2.5)), wElbowAt: () => 0.5,
    palmAt: (f, k, W) => palmAt(f, k, W, tangent(k)), axis: o.axis || null, axisAt: o.axisAt || null,
  });
  return Object.assign(res, { d0, d1, reach, dirAt, tangent });
}
// segment-segment distance (sampled), for two crossing cables
function segDist(a, b, c, d, n = 30) { let m = 1e9; for (let i = 0; i <= n; i++) { const p = V.add(a, V.scale(V.sub(b, a), i / n)); for (let j = 0; j <= n; j++) m = Math.min(m, V.len(V.sub(p, V.add(c, V.scale(V.sub(d, c), j / n))))); } return m; }
// left hand on the left hip for every key (one-arm moves)
const leftOnHip = (q) => B.leftHandOnHip(q);
Object.assign(module.exports, { flyArc, segDist, leftOnHip });

/* ---------------- bent-over (45 degree) cable reverse flys ---------------- */
// Shared by the cable-45-degrees-* reverse fly authors. Standing between two towers with low pulleys, hip hinge with a
// flat back (b3-shoulders hinge, trunk 45 degrees above horizontal), knees soft (planted leg contacts). The right hand holds
// the cable from the LEFT low pulley (and the left hand the right one), so the cables cross in front of the shins. From
// the arms hanging under the shoulders the arms sweep out to the sides with a soft fixed elbow until about level with the
// back, then return. grip: 'neutral' (thumbs forward, the back of the hand leads) or 'reverse' (palms facing forward,
// toward the head). one: right arm only, left hand on the hip.
const SH = () => require('./b3-shoulders');
function rf45({ meta, id, grip = 'neutral', one = false }) {
  const base = SH().hinge({ trunk: 45, knee: 18, stance: 13 });
  const sc0 = base.pose.ch.sc_r;
  const trunkAt = (f, k) => { const p = clone(base.pose); p.ch.sc_r = { protract: r1(10 - 20 * k), elevate: 2 }; p.ch.sc_l = one ? clone(sc0) : clone(p.ch.sc_r); return p; };
  const W0 = L.fk(trunkAt(0, 0), base.contacts), up = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p));
  const d0 = [0.08, -1, 0.02], d1 = V.norm(V.add([0, 0, 1], V.scale(up, -0.12)));
  const palmAt = grip === 'reverse' ? (f, k, W, tg) => { const dk = CHs().slerpV(V.norm(d0), d1, k); return V.norm(V.sub(up, V.scale(dk, V.dot(up, dk)))); } : null;
  const guess = grip === 'reverse' ? { plane: 60, elev: 20, axial: 40, pron: 170, flex: 14 } : { plane: 60, elev: 20, axial: -10, pron: 90, flex: 14 };
  const r = flyArc({ meta, base, trunkAt, mirror: !one, post: one ? leftOnHip : null, d0, d1, flex: 14, guess, palmAt, drop: 2 });
  const { ex, poses, contacts } = r;
  const S0 = W0.shoulder_r.p;
  const AL = [r1(S0[0] + 6), 16, -58], AR = [r1(S0[0] - 6), 26, 58]; // right hand -> left pulley (low), left hand -> right pulley
  ex.props = [EQ.cableTower(AL, { offset: [0, -12], id: 'towerL' }), { id: 'handle_r', kind: 'cable', attachment: 'handle', anchor: AL, attach: { joint: 'wrist_r' } }];
  const lines = [{ anchor: AL, side: 'r' }];
  if (!one) { ex.props.push(EQ.cableTower(AR, { offset: [0, 12], id: 'towerR' }), { id: 'handle_l', kind: 'cable', attachment: 'handle', anchor: AR, attach: { joint: 'wrist_l' } }); lines.push({ anchor: AR, side: 'l' }); }
  let elb = [1e9, -1e9], cross = 1e9, handLeg = 1e9;
  const rep = lineChecks(ex, lines, { planted: ['leg_r', 'leg_l'], extra: (W, pz, t) => {
    const e = C.elbowAng(W); elb = [Math.min(elb[0], e), Math.max(elb[1], e)];
    if (!one && Math.round(t * 100) % 5 === 0) cross = Math.min(cross, segDist(AL, EQ.gripPoint(W, 'r').p, AR, EQ.gripPoint(W, 'l').p, 24));
    for (const s of one ? ['r'] : ['r', 'l']) for (const sid of ['thigh_r', 'thigh_l', 'shank_r', 'shank_l', 'quad_r', 'quad_l']) { try { handLeg = Math.min(handLeg, EQ.pointShape(W, EQ.gripPoint(W, s).p, sid) - 3); } catch (e) { /* shape missing */ } }
  } });
  const jump = jumps(ex);
  gate(id, rep, { jump });
  C.limits(poses);
  if (maxErr(r.err) > 1.5) fail(id, `grip off target ${maxErr(r.err)}`);
  if (!one && cross < 1) fail(id, `the cables touch where they cross (${cross.toFixed(2)} cm)`);
  if (handLeg < 0) fail(id, `hand into the legs ${handLeg.toFixed(2)}`);
  const Ws = L.fk(poses.start, contacts), We = L.fk(poses.end, contacts), set = H.setKin(ex), d = deg;
  const outAng = (W) => { const u = V.norm(V.sub(W.elbow_r.p, W.shoulder_r.p)); return Math.asin(Math.max(-1, Math.min(1, u[2]))) / L.R.DEG; };
  set('Shoulder horizontal abduction', 'setup', `Arms hanging under the shoulders (upper arm ${d(outAng(Ws))} out to the side)`); set('Shoulder horizontal abduction', 'peak', `Upper arm ${d(outAng(We))} out to the side, about level with the back`);
  set('Elbow flexion', 'setup', `${d(elb[0])}-${d(elb[1]).slice(1)} over the loop`); set('Elbow flexion', 'peak', 'Unchanged');
  set('Trunk', 'setup', `Hinged, trunk ${d(90 - trunkDeg(Ws))} above horizontal, knees ${d(H.kneeOf(Ws, 'r'))}`); set('Trunk', 'peak', 'Unchanged (flat back)');
  set('Cable', 'setup', one ? `Low pulley (${AL[1]} cm) on the left; the cable crosses in front of the shins` : `Low pulleys (${AL[1]} / ${AR[1]} cm), crossed in front of the shins`); set('Cable', 'peak', `Clears the body by at least ${rep.lineMin} cm`);
  set('Tempo', 'setup', 'Pause 0.6 s with the arms hanging'); set('Tempo', 'peak', '1.4 s out, 0.5 s hold, 1.9 s back');
  ex.checks.measure = { name: 'trunkFlexion', min: 38, max: 52 };
  console.log(`${id}: wrote ${L.write(ex)}\n  err ${maxErr(r.err)} ${JSON.stringify(rep)} jump ${JSON.stringify(jump)} elbow ${elb.map(r1)} cross ${cross.toFixed(2)} handLeg ${handLeg.toFixed(2)} trunk ${trunkDeg(Ws).toFixed(1)}`);
  return r;
}
module.exports.rf45 = rf45;

/* ---------------- lying face up on the floor, two-hand cable bar from a low pulley past the feet ---------------- */
// Supine on the mat, legs long (core-a lie, no contacts: the body just rests), a cable bar held in both hands on the cable
// from a pulley past the feet (`pulleyY` cm high so the cable runs above the legs). The right arm is solved on gripAt and
// mirrored (constant grip width when gripAt keeps z fixed). Checks: floor, cable clear of the body, the bar (a capsule
// between the hands, `half` cm each side of the centre) clear of the body, grip width, joint limits, jumps.
const shapeTop = (W, id) => { const g = R.shapeWorld(W, L.rig.shapes.find((s) => s.id === id)); return g.kind === 'capsule' ? Math.max(g.a[1] + g.r[0], g.b[1] + g.r[1]) : g.c[1] + Math.hypot(g.axes[0][1], g.axes[1][1], g.axes[2][1]); };
function supineBar(o) {
  const CA = require('./core-a');
  const pose = CA.lie({ kneeFlex: 0 }).pose; delete pose.ik;
  pose.ch.sc_r = { protract: 2, elevate: 0 }; pose.ch.sc_l = clone(pose.ch.sc_r);
  const base = { pose, contacts: [] };
  const W0 = L.fk(pose), S0 = W0.shoulder_r.p;
  const r = armModule({ meta: o.meta, base, trunkAt: o.trunkAt, N: o.N ?? 10, guess: o.guess, gripAt: (f, k, W) => o.gripAt(k, W), palmAt: (f, k, W) => o.palmAt(k, W), elbowAt: o.elbowAt ? (f, k, W) => o.elbowAt(k, W) : null, wElbowAt: o.wElbowAt, flexAt: o.flexAt || null, wPalm: o.wPalm ?? 2.5, axisAt: o.axisAt || null });
  const { ex, poses } = r;
  const feetX = Math.max(W0.toe_r.p[0], W0.toe_l.p[0]);
  const A = [r1(feetX + 60), o.pulleyY ?? 35, 0];
  ex.props = [{ id: 'mat', kind: 'mat', center: [r1(S0[0] + 70), 0, 0], size: [200, 0.6, 75] }, EQ.cableTower(A, { offset: [12, 0], id: 'tower' }), { id: 'bar', kind: 'cable', attachment: 'bar', size: [o.barLen ?? 60, 3, 3], anchor: A, attach: { joint: 'wrist_r', with: 'wrist_l' } }];
  const mid = (W) => V.scale(V.add(EQ.gripPoint(W, 'r').p, EQ.gripPoint(W, 'l').p), 0.5);
  let barClr = { d: 1e9 }, w = [1e9, -1e9], elbowFloor = 1e9;
  const rep = lineChecks(ex, [{ anchor: A, point: mid, skip: /^(hand|thumb|forearm)_/ }], { extra: (W, pz, t) => {
    const a = EQ.gripPoint(W, 'r').p, b = EQ.gripPoint(W, 'l').p, c = mid(W), ax = V.norm(V.sub(a, b)), half = o.half ?? 25;
    const s = EQ.segmentClear(W, V.add(c, V.scale(ax, half)), V.sub(c, V.scale(ax, half)), 1.5, { skip: /^(hand|thumb|forearm)_/ });
    if (s.d < barClr.d) barClr = { d: +s.d.toFixed(2), id: s.id, t: +t.toFixed(2) };
    const wd = V.len(V.sub(a, b)); w = [Math.min(w[0], wd), Math.max(w[1], wd)];
    elbowFloor = Math.min(elbowFloor, W.elbow_r.p[1]);
  } });
  const jump = jumps(ex);
  gate(o.id, rep, { jump });
  C.limits(poses);
  if (maxErr(r.err) > 1.5) fail(o.id, `grip off target ${maxErr(r.err)}`);
  if (barClr.d < 0.5) fail(o.id, `bar into the body ${JSON.stringify(barClr)}`);
  if (w[1] - w[0] > 1.2) fail(o.id, `grip width varies ${w.map(r1)}`);
  return Object.assign(r, { A, rep, jump, barClr, width: w.map(r1), S0, W0, elbowFloor });
}
Object.assign(module.exports, { shapeTop, supineBar });

/* ---------------- keys by blending two solved end poses ---------------- */
// For moves whose free solve flips branch mid-path: the start and end keys are solved free (pullKeys at N = 1), and each
// in-between key is solved from the channel blend of the two (guess) with a firmer pull of the shoulder axial rotation
// toward the blend, so the whole path stays on one branch. Same options as armModule (gripAt, palmAt, elbowAt, ...).
function blendModule(o) {
  const ends = B.pullKeys({ N: 1, contacts: o.base.contacts, trunkAt: o.trunkAt, gripAt: o.gripAt, elbowAt: o.elbowAt || null, wElbowAt: o.wElbowAt || (() => 0.5), palmAt: o.palmAt, guess: o.guess, mirror: false, wPalm: o.wPalm ?? 2 });
  const g0 = C.guessOf(ends.poses.start), g1 = C.guessOf(ends.poses.end);
  const N = o.N ?? 10, poses = {}, err = {}, names = [];
  for (let i = 0; i <= N; i++) {
    const f = i / N, k = B.ease(f), name = i === 0 ? 'start' : i === N ? 'end' : `k${i}`;
    const p = o.trunkAt(f, k), W = L.fk(p, o.base.contacts), g = {}; for (const c in g0) g[c] = g0[c] + (g1[c] - g0[c]) * k;
    const spec = { grip: o.gripAt(f, k, W, p), palm: o.palmAt(f, k, W), guess: g, wPalm: o.wPalm ?? 2, wDev: 0.05, axialRef: g.axial, wAxial: o.wAxial ?? 0.05 };
    const el = o.elbowAt ? o.elbowAt(f, k, W) : null; if (el) { spec.elbow = el; spec.wElbow = (o.wElbowAt || (() => 0.5))(k); }
    let q = C.armR(p, o.base.contacts, spec);
    err[name] = q.__err; q = (o.mirror ?? true) ? C.mirrorArm(q) : C.strip(q);
    poses[name] = q; names.push(name);
  }
  poses.endHold = clone(poses.end); poses.startHold = clone(poses.start);
  const ph = o.meta.timeline.phases.map((x) => x.id);
  const keyframes = B.pullFrames(o.meta, names, { go: ph[1], hold: ph[2], back: ph[3], rest: ph[4] });
  const ex = H.module_(o.meta, o.base.contacts, poses, keyframes);
  return { ex, poses, err, names, contacts: o.base.contacts };
}
module.exports.blendModule = blendModule;
