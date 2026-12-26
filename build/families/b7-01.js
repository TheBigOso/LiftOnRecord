// Batch 7, package b7-01 (mostly lever and Smith work): shared helpers.
//   metaFrom(baseId, spec)  writes build/meta/<id>.json from the closest existing module's meta (same phases, timeline,
//                           activation, camera and checks), replacing the identity, the movement reference reference and whatever
//                           the spec overrides (dotted paths). Literature stays the base meta's (already in the repo).
//   run(spec)               metaFrom + write, then returns the meta (authors call it first, so meta and module stay in step)
const fs = require('fs');
const path = require('path');
const META = path.join(__dirname, '../meta');
const clone = (o) => JSON.parse(JSON.stringify(o));

const LISTING = 'Video (movement reference only; the page could not be fetched from the authoring environment, so the data sheet was not read and the movement follows the exercise name and standard coaching)';

function setPath(obj, p, v) {
  const ks = p.split('.'); let o = obj;
  for (let i = 0; i < ks.length - 1; i++) { if (o[ks[i]] == null) o[ks[i]] = {}; o = o[ks[i]]; }
  o[ks[ks.length - 1]] = v;
}

// spec: { id, name, url, aliases, base, set: { 'exercise.equipment': [...], ... }, cues: [text per phase] (optional),
//         mistakes: [[mistake, fix]] (optional), kin: [[measure, norm, sources?]] (optional, replaces the rows),
//         phaseLabels: [label per phase] (optional), mirror: 'right' | 'bilateral' (sets laterality / authoredSide) }
function metaFrom(spec) {
  const m = clone(require(path.join(META, `${spec.base}.json`)));
  const e = m.exercise, productRef = (spec.url.match(/\/(\d+)-/) || [])[1];
  e.id = spec.id; e.name = spec.name; e.aliases = spec.aliases || [];
  e.reference = { source: '', productRef, title: spec.name, url: spec.url, listing: LISTING, note: '' };
  e.sources = [{ id: 'movement-reference', title: `${spec.name}, video (movement reference)`, url: spec.url }, ...e.sources.filter((s) => s.id !== 'movement-reference')];
  for (const k of e.kinematics) { k.setup = ''; k.peak = ''; }
  if (spec.cues) spec.cues.forEach((t, i) => { if (t) e.cues[i].text = t; });
  if (spec.phaseLabels) spec.phaseLabels.forEach((t, i) => { if (t) m.timeline.phases[i].label = t; });
  if (spec.mistakes) e.mistakes = spec.mistakes.map(([a, b], i) => ({ id: `m${i + 1}`, mistake: a, fix: b }));
  if (spec.kin) {
    const ids = new Set(e.sources.map((s) => s.id));
    e.kinematics = spec.kin.map(([measure, norm, src = []]) => { for (const s of src) if (!ids.has(s)) throw new Error(`${spec.id}: source ${s} not in the base sources`); return { measure, setup: '', peak: '', norm, sources: src }; });
  }
  for (const [p, v] of Object.entries(spec.set || {})) setPath(m, p, clone(v));
  if (spec.extraKin) { const ids = new Set(e.sources.map((s) => s.id)); for (const [measure, norm, src = []] of spec.extraKin) { for (const s of src) if (!ids.has(s)) throw new Error(`${spec.id}: source ${s}`); e.kinematics.splice(Math.max(0, e.kinematics.length - 1), 0, { measure, setup: '', peak: '', norm, sources: src }); } }
  if (spec.uni) { // one-sided version of a bilateral base: right side muscles only where they were paired
    const keep = (arr) => arr.filter((x) => !/_l$/.test(x) || spec.keepLeft?.includes(x));
    for (const cls of ['target', 'synergist', 'stabilizer', 'lengthened']) if (e.muscles[cls]) e.muscles[cls] = keep(e.muscles[cls]);
    for (const k of Object.keys(m.activation)) if (/_l$/.test(k) && !spec.keepLeft?.includes(k)) delete m.activation[k];
    for (const k of Object.keys(e.muscleNotes || {})) if (/_l$/.test(k) && !spec.keepLeft?.includes(k)) delete e.muscleNotes[k];
    for (const x of spec.addStab || []) { if (!e.muscles.stabilizer.includes(x)) e.muscles.stabilizer.push(x); }
    e.authoredSide = 'right'; e.laterality = spec.laterality || 'Unilateral';
  }
  for (const x of spec.addStab || []) if (!m.activation[x]) { const c = m.activation.core || Object.values(m.activation)[0]; m.activation[x] = clone(c); }
  const txt = JSON.stringify(require('../clean-meta')(m), null, 1);
  if (txt.includes(String.fromCharCode(0xa7))) throw new Error(`${spec.id}: section symbol`);
  fs.writeFileSync(path.join(META, `${spec.id}.json`), txt);
  delete require.cache[require.resolve(path.join(META, `${spec.id}.json`))];
  return m;
}
module.exports = { metaFrom, setPath, LISTING };

// Alternating version of a one-rep activation curve set: base phases [setup, work..., reset] with times B (5 phase
// boundaries [0, s, a, b, r, D]); right-side muscles follow the base shape in the right window, left-side in the left
// window, unsided muscles in both. B: base boundaries, R / Lw: new boundaries for the right / left rep [start .. end].
function altActivation(act, B, Rw, Lw, D) {
  const map = (t, from, to) => { for (let i = 0; i + 1 < from.length; i++) if (t <= from[i + 1] + 1e-9) return +(to[i] + ((t - from[i]) * (to[i + 1] - to[i])) / (from[i + 1] - from[i] || 1)).toFixed(3); return to[to.length - 1]; };
  const out = {};
  for (const [m, c] of Object.entries(act)) {
    const rest = c[0][1], seg = (w) => c.filter(([t]) => t >= B[0] && t <= B[B.length - 1]).map(([t, v]) => [map(t, B, w), v]);
    let pts;
    if (/_r$/.test(m)) pts = [[0, rest], ...seg(Rw), [D, rest]];
    else if (/_l$/.test(m)) pts = [[0, rest], ...seg(Lw), [D, rest]];
    else pts = [[0, rest], ...seg(Rw), ...seg(Lw), [D, rest]];
    pts.sort((a, b) => a[0] - b[0]);
    const clean = []; for (const q of pts) { if (clean.length && q[0] <= clean[clean.length - 1][0] + 1e-6) clean[clean.length - 1] = [clean[clean.length - 1][0], Math.max(clean[clean.length - 1][1], q[1])]; else clean.push(q); }
    out[m] = clean;
  }
  return out;
}
module.exports.altActivation = altActivation;

// x of the front of the trunk (rig chest / rib / abdomen shapes) at height y in the midline plane z (scan forward)
function chestFrontX(W, y, z = 0, to = 60) { // starts inside the trunk (at the T6 joint's x) and scans forward
  const EQ = require('./equip'), L = require('../lib');
  const ids = ['ribcage', 'chest', 'pecs_r', 'pecs_l', 'abdomen'].filter((id) => L.rig.shapes.find((s) => s.id === id));
  const x0 = W.spine_t6.p[0];
  for (let x = x0; x < x0 + to; x += 0.25) if (ids.every((id) => EQ.pointShape(W, [x, y, z], id) > 0.2)) return +x.toFixed(2);
  return null;
}
module.exports.chestFrontX = chestFrontX;

/* ---------------- chest-supported lever rows (face down on an inclined pad) ---------------- */
// The body set-up of author-lever-lying-t-bar-row.js (chest on an inclined pad of a bench, chin over its top edge, balls
// of the feet planted behind) with the plate-loaded row lever (type seated_row re-fitted by arcPress) and options:
// opt: { ANG (pad angle from horizontal), SEAT, BENCH_H, S_ALONG, FOOT [x, z], handles: 'neutral' | 'pronated',
//        GZ (handle |z| relative to the shoulder), G0 (u, v, w of the turnaround in the trunk frame), drop (hands below
//        the shoulders at the start), uni (one arm; the left arm hangs relaxed), elbow0 (trunk-frame direction),
//        radius, side, g0, g1 }
function proneRow(meta, opt = {}) {
  const L = require('../lib');
  const { R, V, Q, r1, clone } = L;
  const B = require('./b3-back'), P = require('./prone'), DBH = require('./dumbbell');
  const { makeFamily, BALL_PITCH } = require('./lunge');
  const G3 = require('./gear-g3m');
  const ANG = opt.ANG ?? 40, PAD = opt.PAD ?? 80, BW = 28, SEAT = opt.SEAT ?? 40, BENCH_H = opt.BENCH_H ?? 45;
  const S_ALONG = opt.S_ALONG ?? 23, FOOT = [opt.FOOT?.[0] ?? -50, null, opt.FOOT?.[1] ?? 26];
  const bench = DBH.bench({ x: -SEAT / 2, z: 0, seat: SEAT, height: BENCH_H, width: BW, angle: ANG, back: PAD, side: 1 });
  const dir = bench.padDir, nrm = [-dir[1], dir[0], 0];
  makeFamily({ toe: 15, half: 10 });
  const fq = (pitch, yaw) => P.qArr(Q.mul(L.footRot(yaw), Q.axis([0, 0, 1], -pitch)));
  const HEEL = opt.HEEL ?? BALL_PITCH;
  const contacts = [Object.assign(L.legContact('r'), { label: 'Right foot (ball)', pole: [1, 0, 0.7], handRot: fq(HEEL, -15) }), Object.assign(L.legContact('l'), { label: 'Left foot (ball)', pole: [1, 0, -0.7], handRot: fq(HEEL, 15) })];
  const footSh = L.rig.shapes.find((s) => s.id === 'foot_r');
  const ANK = (() => { let a = 2, b = 30; for (let i = 0; i < 40; i++) { const y = (a + b) / 2, st = L.POSES.standing().pose; st.ik = { leg_r: { target: [0, y, 10], weight: 1 } }; const g = R.shapeWorld(L.fk(st, [contacts[0]]), footSh); const lo = g.c[1] - Math.hypot(g.axes[0][1], g.axes[1][1], g.axes[2][1]); if (lo > 0.15) b = y; else a = y; } return r1((a + b) / 2 + 0.05); })();
  const FT = { r: [FOOT[0], ANK, FOOT[2]], l: [FOOT[0], ANK, -FOOT[2]] };
  const z0 = () => ({ rot: 0, flex: 0, latFlex: 0 });
  const PITCH = -(90 - ANG) - 8;
  const hip = opt.hip ?? 45, knee = opt.knee ?? 55;
  function base(pos) {
    return { root: { pos, rot: { pitch: PITCH } }, ch: { spine_l5: z0(), spine_t12: z0(), spine_t6: z0(), neck_c7: { rot: 0, flex: opt.neck ?? -14 }, head_c1: { rot: 0, flex: opt.head ?? -16 },
      sc_r: { protract: 6, elevate: 0 }, sc_l: { protract: 6, elevate: 0 }, hip_r: { flex: hip, abd: 30, rot: -30 }, hip_l: { flex: hip, abd: 30, rot: -30 }, knee_r: { flex: knee }, knee_l: { flex: knee }, ankle_r: { dorsi: -8 }, ankle_l: { dorsi: -8 },
      shoulder_r: { plane: 90, elev: 60, axial: 0 }, shoulder_l: { plane: 90, elev: 60, axial: 0 }, elbow_r: { flex: 8 }, elbow_l: { flex: 8 }, wrist_r: { pron: 90, flex: 0, dev: 0 }, wrist_l: { pron: 90, flex: 0, dev: 0 } },
      ik: { leg_r: { target: FT.r, weight: 1 }, leg_l: { target: FT.l, weight: 1 } } };
  }
  const TRUNK = L.rig.shapes.filter((s) => /^(chest|pecs_r|pecs_l|ribcage|abdomen)$/.test(s.id));
  const frontGap = (W) => { let m = 1e9; for (const s of TRUNK) { const g = R.shapeWorld(W, s); const ext = Math.sqrt(g.axes.reduce((a, ax) => a + V.dot(ax, nrm) ** 2, 0)); m = Math.min(m, V.dot(V.sub(g.c, bench.hinge), nrm) - ext); } return m; };
  let pos = V.add(V.add(bench.hinge, V.scale(dir, S_ALONG)), V.scale(nrm, 20));
  for (let it = 0; it < 40; it++) { const g = frontGap(L.fk(base(pos))); pos = V.sub(pos, V.scale(nrm, g)); if (Math.abs(g) < 0.005) break; }
  let body = base(pos.map((v) => +v.toFixed(2)));
  body = P.fitLeg(body, 'r', contacts, 'leg_r'); body = P.fitLeg(body, 'l', contacts, 'leg_l'); B.wrapPose(body);
  const hang = clone(body); // relaxed hanging arm for one-arm work
  hang.ch.shoulder_l = { plane: 80, elev: 55, axial: 0 }; hang.ch.elbow_l = { flex: 15 };
  const along = (S, Fr, u, v, w) => V.add(V.add(V.add(S, V.scale(Fr.u, u)), V.scale(Fr.v, v)), V.scale(Fr.w, w)).map(r1);
  const neutral = (opt.handles ?? 'neutral') === 'neutral', GZ = opt.GZ ?? 3, g0 = opt.G0 || [-17, 0, GZ];
  const e0 = opt.elbow0 || [-0.55, -0.75, 0.35];
  const RR = G3.arcPress(meta, {
    type: 'seated_row', seq: true, NK: opt.NK ?? 10, ease: opt.ease || ((f) => f), keepHead: true,
    params: { arms: 'split', endRot: neutral ? [-90, 70, 0] : [0, 0, 0], endSize: [12, 1.6], pads: [], seat: null, back: null, load: 'plates', plateAt: 0.6 },
    base: () => ({ pose: opt.uni ? hang : body, contacts, planted: ['leg_r', 'leg_l'], props: [bench.prop] }),
    arc: (W0, S, Fr) => ({ G0: along(S, Fr, g0[0], g0[1], g0[2]), G1: [r1(S[0] + (opt.ahead ?? 3)), r1(S[1] - (opt.drop ?? 50)), r1(S[2] + GZ)], radius: opt.radius ?? 110, side: opt.side ?? 1 }),
    palm: () => (neutral ? [0, 0, -1] : [-1, 0, 0]), wPalm: 1,
    g0: opt.g0 || { plane: neutral ? 40 : 70, elev: neutral ? 30 : 60, axial: 30, pron: neutral ? 90 : 170, flex: 100 }, g1: opt.g1 || { plane: 80, elev: 60, axial: 0, pron: neutral ? 90 : 170, flex: 8 },
    elbow0: (W0, S, Fr) => V.add(S, V.scale(V.norm(V.add(V.scale(Fr.u, e0[0]), V.add(V.scale(Fr.v, e0[1]), V.scale(Fr.w, e0[2])))), L.UA)),
    elbow1: (W0, S) => V.add(S, V.scale([0.05, -1, 0.06], L.UA)),
    maxOffArc: opt.maxOffArc ?? 0.8,
    ...(opt.uni ? { uni: (p) => { const q = clone(p); for (const j of ['shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(hang.ch[`${j}_l`]); return q; } } : {}),
    partSkip: {},
  });
  return Object.assign(RR, { ANG, bench });
}
// standard row kinematics rows
function rowKin(RR, { grip, trunk, tempo = ['Pause 0.5 s with the arms hanging', '1.3 s up, 0.4 s squeeze, 2 s down'] }) {
  const L = require('../lib'), { V, r1 } = L, C2 = require('./eq-cable'), G3 = require('./gear-g3m');
  const { set, Wt, Wb, M, rep } = RR, d = G3.deg;
  set('Elbow flexion', 'setup', `${d(C2.elbowAng(Wt))} with the arm${RR.uni ? '' : 's'} hanging`); set('Elbow flexion', 'peak', `${d(C2.elbowAng(Wb))} at the top of the row`);
  set('Shoulder extension', 'setup', 'Arms hanging below the shoulders'); set('Shoulder extension', 'peak', `Elbow ${r1(V.len(V.sub(Wb.elbow_r.p, RR.S)))} cm from the shoulder, beside the trunk`);
  set('Grip', 'setup', grip); set('Grip', 'peak', 'Unchanged');
  set('Lever', 'setup', `Pivot ${M.P.pivot[1]} cm high, ${r1(M.P.pivot[0] - RR.S[0])} cm ahead of the shoulders`); set('Lever', 'peak', `Lever swings ${Math.abs(RR.A1)}°; hand within ${rep.arms.arm_r.offArc} cm of the arc`);
  set('Trunk', 'setup', trunk || `Chest on the ${RR.ANG}° pad, feet planted`); set('Trunk', 'peak', 'Unchanged');
  set('Tempo', 'setup', tempo[0]); set('Tempo', 'peak', tempo[1]);
  G3.fillDash(RR.ex);
}
module.exports.proneRow = proneRow; module.exports.rowKin = rowKin;
