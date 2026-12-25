// Batch 8 package b8-24 helpers (wall, floor-core and bar body-weight work). Built on the existing families without
// changing them:
//   meta(spec)          compact meta spec -> build/meta/<id>.json (format of gear-g3attach.js meta; literature copied by id
//                       from the metas already in the repo, b7-39 SRC)
//   wallKit(opt)        standing incline at a wall (from author-push-up-wall.js): planted feet, wall hands (palms or fists),
//                       body(u, extra) key solver, withArms(q, sides), hand targets and the wall face
//   done(ex, id, opt)   fill empty kinematics rows, then b7-38 finish (wrap, measure band from the animation, scan, guard)
//   FIST_GRIP           helper prop that closes both hands into fists (gear rings 'grip' role: draws nothing)
const fs = require('fs'), path = require('path');
const L = require('../lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./hips');
const F38 = require('./b7-38');
const F39 = require('./b7-39');

/* ---------------- meta ---------------- */
const CAM = {
  side: { yaw: 0, pitch: 6, label: 'Side' }, threeQuarter: { yaw: -40, pitch: 16, label: '3/4' }, front: { yaw: 60, pitch: 14, label: 'Front' },
  back: { yaw: -120, pitch: 16, label: 'Back' }, top: { yaw: -15, pitch: 70, label: 'Top' },
};
const both = (...ids) => ids.flatMap((id) => (id === 'core' ? ['core'] : [`${id}_r`, `${id}_l`]));
const DEFAULT_CAUTIONS = ['Stop if sharp pain, numbness or cramping occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'];
// spec: phases [{ id, label, end, breath, cue, w }] (start = previous end, w = work level 0..1 at the phase end, or
// { r, l } per side); act { muscle (or base name for both sides): [rest, peak] }; kin [[measure, norm, [source ids]]];
// mistakes [[mistake, fix]]; notes { muscle or base name: text }
function meta(s) {
  const num = (s.url.match(/\/(\d+)-/) || [])[1] || '';
  const title = s.refTitle || s.name;
  let t0 = 0; const phases = s.phases.map((p, i) => { const ph = { id: p.id, label: p.label, start: +t0.toFixed(2), end: p.end, breath: p.breath || 'natural', cue: `c${i + 1}` }; t0 = p.end; return ph; });
  const duration = s.phases[s.phases.length - 1].end;
  const all = [...s.muscles.target, ...s.muscles.synergist, ...(s.muscles.stabilizer || [])];
  const wOf = (p, side) => (typeof p.w === 'object' ? (p.w[side] ?? p.w.c ?? 0) : (p.w ?? 0));
  const activation = {};
  for (const m of all) {
    const base = m.replace(/_[rl]$/, ''), lv = s.act[m] || s.act[base];
    if (!lv) throw new Error(`${s.id}: no activation for ${m}`);
    const side = m.endsWith('_l') ? 'l' : m.endsWith('_r') ? 'r' : 'c';
    const last = s.phases[s.phases.length - 1];
    activation[m] = [[0, +(lv[0] + (lv[1] - lv[0]) * wOf(last, side)).toFixed(3)], ...s.phases.map((p) => [p.end, +(lv[0] + (lv[1] - lv[0]) * wOf(p, side)).toFixed(3)])];
  }
  const notes = {};
  for (const m of all) { const n = (s.notes || {})[m] || (s.notes || {})[m.replace(/_[rl]$/, '')]; if (n) notes[m] = n; }
  const srcIds = [...new Set([...(s.sources || []), ...s.kin.flatMap((k) => k[2] || [])])];
  const sources = [{ id: 'movement-reference', title: `${title}, video (movement reference)`, url: s.url }, ...srcIds.map((id) => { const x = F39.SRC[id]; if (!x) throw new Error(`${s.id}: unknown source ${id}`); return x; })];
  const ex = {
    id: s.id, name: s.name, aliases: s.aliases || [],
    reference: { source: '', productRef: num, title, url: s.url, listing: s.listing || 'Video page, movement reference only (the page could not be read from the authoring environment; the movement is taken from the exercise name and standard coaching practice).', note: '' },
    type: 'Strength', bodyPart: s.bodyPart, secondaryBodyParts: s.secondary || [], equipment: s.equipment, difficulty: s.difficulty || 'Beginner',
    mechanics: s.mechanics || 'Compound', plane: s.plane || 'Sagittal', laterality: s.laterality || (s.side === 'bilateral' ? 'Bilateral' : 'Unilateral'), authoredSide: s.side || 'right',
    muscles: Object.assign({ lengthened: [] }, s.muscles), breathing: s.breathing,
    prescription: Object.assign({ sets: '2-3', reps: '8-15', tempo: 'Controlled', frequency: '2-3 times a week', rest: '45-75 s' }, s.rx || {}),
    cues: s.phases.map((p, i) => ({ id: `c${i + 1}`, phase: p.id, text: p.cue })),
    mistakes: s.mistakes.map(([m, f], i) => ({ id: `m${i + 1}`, mistake: m, fix: f })),
    kinematics: s.kin.map(([measure, norm, src]) => ({ measure, setup: '', peak: '', norm, sources: src || [] })),
    sources,
    safety: { cautions: [...((s.safety && s.safety.cautions) || []), ...DEFAULT_CAUTIONS], modify: (s.safety && s.safety.modify) || [], regressions: (s.safety && s.safety.regressions) || [], progressions: (s.safety && s.safety.progressions) || [] },
    muscleNotes: notes,
  };
  const presets = Object.assign(clone(CAM), s.camPresets || {});
  const m = { exercise: ex, camera: { default: s.cam || 'threeQuarter', presets }, props: s.props || [], timeline: { duration, fps: 60, loop: true, interpolation: 'monotoneCubic', phases }, activation, guides: s.guides || [], checks: Object.assign({ floorTolerance: 0.5, stillJoints: [], plantedContacts: [] }, s.checks || {}) };
  if (/§/.test(JSON.stringify(m))) throw new Error(`${s.id}: section symbol`);
  fs.writeFileSync(path.join(__dirname, `../meta/${s.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1) + '\n');
  return m;
}

/* ---------------- standing incline at a wall ---------------- */
// Fist on the wall (knuckles forward, thumb up): local +x (palm normal) points medially, local -y (fingers) into the wall.
// tilt: the knuckles point this many degrees up from horizontal (the fist follows the forearm's mean slope)
const fistQ = (tilt = 0) => { const t = tilt * Math.PI / 180, y = [-Math.cos(t), -Math.sin(t), 0]; const L0 = Q.fromBasis([0, 0, 1], y, V.cross([0, 0, 1], y)); return { l: L0, r: Q.mirrorZ(L0) }; };
const KNUCKLE = 10.5; // wrist joint to the front of the closed fist's knuckles (cm, rig v2 hand: metacarpals plus the knuckle pad)
const fistHand = (s, tilt = 0) => Object.assign(L.handContact(s), { label: `${s === 'r' ? 'Right' : 'Left'} fist (wall)`, pole: [-0.3, -1, s === 'r' ? 0.6 : -0.6], handRot: H.qArr(fistQ(tilt)[s]) });
const FIST_GRIP = { id: 'fists', kind: 'rings', center: [0, 0, 0], size: [1, 1, 1], params: { role: 'grip' } };
// opt: lean (deg from vertical at the top), footZ (ankle half width), topElbow, handDrop, handOut (hands wider than the
// shoulders), fist (knuckles on the wall)
function wallKit({ lean = 15, footZ = 10, topElbow = 12, handDrop = 4, handOut = 6, fist = false, fistTilt = 0, toe = 0 } = {}) {
  const hand = fist ? (s) => fistHand(s, fistTilt) : H.wallHand;
  const contacts = ['r', 'l'].map((s) => H.legC(s, { rot: H.footQ(0, s === 'r' ? -toe : toe) })).concat([hand('r'), hand('l')]);
  const AR = [0, L.ANKLE_H, footZ], AL = [0, L.ANKLE_H, -footZ], AT = { r: AR, l: AL };
  const legLen = (kf) => { const a = V.len(rig.byId.knee_r.offset), b = V.len(rig.byId.ankle_r.offset); return Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(kf * R.DEG)); };
  const LEG_D = legLen(3);
  const trunkDir = (W) => V.norm(V.sub(W.neck_c7.p, W.pelvis.p));
  const sag = (a, b) => Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]) / R.DEG;
  const st = L.POSES.standing({ stance: footZ });
  const base = clone(st.pose); delete base.ik;
  base.root.rot = { yaw: 0, pitch: 0, roll: 0 };
  for (const s of ['r', 'l']) { base.ch[`hip_${s}`] = { flex: 0, abd: 0, rot: 0 }; base.ch[`knee_${s}`] = { flex: 3 }; base.ch[`ankle_${s}`] = { dorsi: 0 }; }
  const BEND0 = (() => { const W = L.fk(base); return sag(V.sub(W.hip_l.p, W.ankle_l.p), trunkDir(W)); })();
  // legs straight to the planted ankles (both, or only the side(s) listed), trunk in line with the legs
  const legsObj = (sides = ['r', 'l'], line = 'l') => (W) => [...sides.map((s) => (V.len(V.sub(W[`hip_${s}`].p, AT[s])) - LEG_D) * 4), (sag(V.sub(W[`hip_${line}`].p, AT[line]), trunkDir(W)) - BEND0) * 0.6];
  const leanOf = (W) => V.angle(V.sub(W.neck_c7.p, V.scale(V.add(AR, AL), 0.5)), [0, 1, 0]);
  const noseX = (W) => H.frontOf(W, 'nose');
  function body(u, extra, { start = null, sides = ['r', 'l'], line = 'l', yaw = 0 } = {}) {   // u: 0 top, 1 bottom (shoulder blades and head)
    const p = clone(start || base);
    p.ch.sc_r = { protract: r1(8 - 8 * u), elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
    p.ch.neck_c7 = { rot: 0, flex: r1(2 - 3 * u) }; p.ch.head_c1 = { rot: 0, flex: r1(2 - 3 * u) };
    if (!start) p.root.rot = { yaw, pitch: -lean, roll: 0 };
    const s = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [legsObj(sides, line), extra], { iters: 400 });
    let q = s.pose;
    q.ik = { leg_r: { target: AR, weight: 1 }, leg_l: { target: AL, weight: 1 } };
    for (const sd of ['r', 'l']) { q = H.fitLeg(q, sd, contacts.find((c) => c.id === `leg_${sd}`), AT[sd]); delete q.__cost; }
    return q;
  }
  const top0 = body(0, (W) => [(leanOf(W) - lean) * 0.5]);
  const S0 = L.fk(top0).shoulder_r.p;
  const HAND = H.wallHandTargets(S0, { flex: topElbow, drop: handDrop, inset: -handOut });
  const GUESS = (s) => (fist ? [{ [`shoulder_${s}`]: { plane: 85, elev: 80, axial: 0 }, [`elbow_${s}`]: { flex: 30 }, [`wrist_${s}`]: { pron: 0, flex: 0, dev: 0 } }, { [`shoulder_${s}`]: { plane: 85, elev: 80, axial: 60 }, [`elbow_${s}`]: { flex: 30 }, [`wrist_${s}`]: { pron: 80, flex: 0, dev: 0 } }, { [`shoulder_${s}`]: { plane: 85, elev: 80, axial: -60 }, [`elbow_${s}`]: { flex: 30 }, [`wrist_${s}`]: { pron: -80, flex: 0, dev: 0 } }] : H.WALL_ARM_GUESS(s));
  const withArms = (q, sides = ['r', 'l'], guess = null) => {
    q = clone(q);
    q.ik = Object.assign(q.ik || {}, Object.fromEntries(sides.map((s) => [`arm_${s}`, { target: HAND[s], weight: 1 }])));
    for (const s of sides) { q = H.fitArm(q, s, contacts.find((c) => c.id === `arm_${s}`), HAND[s], guess ? guess(s) : GUESS(s)); delete q.__cost; }
    for (const j of Object.keys(q.ch)) for (const c in q.ch[j]) q.ch[j][c] = r1(L.wrap(q.ch[j][c]));
    return q;
  };
  const top = withArms(top0);
  const WALL_X = fist ? r1(HAND.r[0] + KNUCKLE * Math.cos(fistTilt * Math.PI / 180)) : H.wallFaceX(top, contacts);
  const ikAll = () => ({ leg_r: { target: AR.slice(), weight: 1 }, leg_l: { target: AL.slice(), weight: 1 }, arm_r: { target: HAND.r.slice(), weight: 1 }, arm_l: { target: HAND.l.slice(), weight: 1 } });
  top.ik = ikAll();
  const wallProp = (x = WALL_X) => ({ id: 'wall', kind: 'wall', center: [r1(x + 5), 0, 0], size: [10, 230, 160] });
  // body-into-the-wall probe (hands and thumbs may touch it; forearms may come right up to it)
  const wallGap = (W, skip = /^(hand|thumb)_/) => { let m = { d: 1e9 }; for (const sh of rig.shapes) { if (skip.test(sh.id)) continue; const ids = sh.bilateral ? [`${sh.id}_r`, `${sh.id}_l`] : [sh.id]; for (const id of ids) { const d = WALL_X - H.frontOf(W, id) - (/^forearm_/.test(id) ? 0 : 1); if (d < m.d) m = { d: +d.toFixed(2), id }; } } return m; };
  return { contacts, AR, AL, AT, base, body, withArms, top, HAND, WALL_X, S0, leanOf, noseX, legsObj, ikAll, wallProp, wallGap, LEG_D, lean, GUESS };
}

/* ---------------- shared finish ---------------- */
function fillKin(ex) { for (const k of ex.exercise.kinematics) { if (!k.setup) k.setup = '–'; if (!k.peak) k.peak = '–'; } }
function done(ex, id, opt = {}) {
  fillKin(ex);
  for (const p of Object.values(ex.poses)) { delete p.__cost; if (p.root && p.root.rot) { p.root.rot.yaw = p.root.rot.yaw ?? 0; p.root.rot.roll = p.root.rot.roll ?? 0; } }
  return F38.finish(ex, id, opt);
}
const elbowOf = (W, s = 'r') => 180 - V.angle(V.sub(W[`shoulder_${s}`].p, W[`elbow_${s}`].p), V.sub(W[`wrist_${s}`].p, W[`elbow_${s}`].p));
const deg = (v) => `≈${Math.round(v)}°`;
const ease = (u) => u * u * (3 - 2 * u);
const phaseT = (meta) => Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]]));

module.exports = { L, R, V, Q, rig, r1, clone, H, F38, F39, meta, both, CAM, wallKit, fistHand, fistQ, FIST_GRIP, KNUCKLE, done, fillKin, elbowOf, deg, ease, phaseT };
