// b8-21: shrugs and dumbbell rows.
//  shrug(meta, { mode: 'lean'|'seat', ... }): shoulder girdle elevation with the hands following the shoulders straight up
//    (b3-back holdArm), on a forward-leaning hinge (b3-back hinge) or seated on the end of a flat bench (b4-shoulders2).
//  sealRow(meta, opt): prone on a raised flat bench set inside a rack (b6-02 proneOnPad), dumbbells rowed with a neutral grip
//    (b3-back rowArm).
//  headRow(meta, opt): bent-over two-dumbbell row with the forehead resting on the top of an incline bench pad.
const L = require('../lib');
const { R, V, Q, r1, clone } = L;
const H = require('./hips');
const B = require('./b3-back');
const DBH = require('./dumbbell');
const EQ = require('./equip');
const { makeFamily } = require('./lunge');

const SIZE = [32, 12, 12], DSZ = { length: SIZE[0], diameter: SIZE[1] };
const ease = (u) => u * u * (3 - 2 * u);
const inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
const exOf = (meta, contacts, poses, keyframes, props) => {
  const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props, contacts,
    timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: clone(meta.checks) };
 return ex;
};
const held = ['r', 'l'].map((side) => ({ side, grip: 'handle', size: DSZ }));
const fail = (id, list) => { const bad = list.filter(([ok]) => !ok).map(([, m]) => m); if (bad.length) { console.error(`FAIL ${id}: ${bad.join('; ')}`); process.exitCode = 1; } };

/* ---------------- shrugs ---------------- */
function shrug(meta, o) {
  const id = meta.exercise.id;
  let p0, contacts, props = [], boxes = [], fixed;
  if (o.mode === 'seat') {
    const S2 = require('./b4-shoulders2');
    const b = S2.benchEnd({ footAhead: -8 });
    p0 = clone(b.pose); contacts = b.contacts; props = [b.bench.prop]; boxes = B.benchBoxes(b.bench); fixed = ['ankle_r', 'ankle_l', 'pelvis'];
    if (o.lean) { p0.ch.spine_l5 = { rot: 0, flex: r1(o.lean * 0.5), latFlex: 0 }; p0.ch.spine_t12 = { rot: 0, flex: r1(o.lean * 0.5), latFlex: 0 }; }
  } else {
    const F = makeFamily({ toe: 6, half: 10 });
    const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
    const ROW = { top: { du: -26, dz: 8, wx: 8, wz: 2, tilt: 15 }, sc: [{ protract: 4, elevate: 0 }, { protract: 4, elevate: 0 }], hang: [3, 6] };
    p0 = B.hinge(F, { pitch: o.pitch, knee: o.knee ?? 14, feet, spine: { l5: -2, t12: 0, t6: 1 }, sc: ROW.sc[0], size: DSZ, kg: 12, midfoot: 5,
      arms: (p) => B.mirrorArm(B.rowArm(p, 0, ROW, {})) }).pose;
    contacts = F.contacts; fixed = ['ankle_r', 'ankle_l', 'pelvis'];
  }
  p0.ch.sc_r = { protract: o.protract ?? 2, elevate: o.low ?? -3 }; p0.ch.sc_l = clone(p0.ch.sc_r);
  const W0 = L.fk(p0, contacts), S0 = W0.shoulder_r.p;
  const hand0 = o.hand(W0, S0);   // wrist target at the bottom
  let guess = o.guess || [30, 12, 0, 6, 90];
  const at = (elev) => {
    const p = clone(p0);
    p.ch.sc_r = { protract: o.protract ?? 2, elevate: r1(elev) }; p.ch.sc_l = { ...p.ch.sc_r };
    const S = L.fk(p, contacts).shoulder_r.p;
    const q = B.holdArm(p, V.add(hand0, V.sub(S, S0)), { palm: o.palm || [0, 0, -1], axis: o.axis || [1, 0, 0], tw: [3, 3, 1], axialW: 0.05, guesses: [guess], extra: [L.obj.reg('ch.elbow_r.flex', 6, 0.5)] });
    guess = [q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial, q.ch.elbow_r.flex, q.ch.wrist_r.pron];
    return B.wrapPose(B.mirrorArm(q));
  };
  const LOW = o.low ?? -3, HIGH = o.high ?? 26, N = 8, poses = {}, names = [];
  for (let i = 0; i <= N; i++) { const n = `e${i}`; poses[n] = at(LOW + (HIGH - LOW) * i / N); names.push(n); }
  const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
  const up = ph.raise, dn = ph.lower, D = meta.timeline.duration;
  const keyframes = [{ t: 0, pose: 'e0' }];
  for (let i = 0; i <= N; i++) keyframes.push({ t: +(up.start + (up.end - up.start) * inv(i / N)).toFixed(3), pose: names[i] });
  for (let i = N; i >= 0; i--) keyframes.push({ t: +(dn.start + (dn.end - dn.start) * inv((N - i) / N)).toFixed(3), pose: names[i] });
  keyframes.push({ t: D, pose: 'e0' });
  const ex = exOf(meta, contacts, poses, keyframes, [...props, B.heldProp('r', 'handle', SIZE), B.heldProp('l', 'handle', SIZE)]);
  const rep = B.sweep(ex, { held, fixed, boxes, bodySkip: o.mode === 'seat' ? ['buttock_r', 'buttock_l', 'thigh_r', 'thigh_l', 'quad_r', 'quad_l', 'pelvis'] : undefined });
  const Wd = L.fk(poses.e0, contacts), Wu = L.fk(poses[`e${N}`], contacts);
  const tf = V.angle(V.sub(Wd.neck_c7.p, Wd.pelvis.p), [0, 1, 0]);
  ex.checks.measure = { name: 'trunkFlexion', min: Math.max(0, Math.floor(tf - 4)), max: Math.ceil(tf + 4) };
  const info = { rise: r1(Wu.shoulder_r.p[1] - Wd.shoulder_r.p[1]), handRise: r1(Wu.wrist_r.p[1] - Wd.wrist_r.p[1]), drift: r1(V.len(V.sub(V.sub(Wu.wrist_r.p, Wd.wrist_r.p), V.sub(Wu.shoulder_r.p, Wd.shoulder_r.p)))), trunk: r1(tf) };
  const set = (pf, f, v) => { const k = ex.exercise.kinematics.find((x) => x.measure.startsWith(pf)); if (!k) throw new Error(`no kinematics row ${pf}`); k[f] = v; };
  o.rows(set, { Wd, Wu, info, LOW, HIGH });
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(info)} ${JSON.stringify(rep)}`);
  fail(id, [[rep.slide <= 0.05 && rep.drift <= 0.05, 'planted feet slide'], [rep.dbFloor >= 0, 'dumbbell through the floor'], [rep.dbBody >= -0.3, `dumbbell into the body ${rep.dbBody}`], [rep.dbBox == null || rep.dbBox >= 0, `dumbbell into the bench ${rep.dbBox}`]]);
  return ex;
}

/* ---------------- rows ---------------- */
function rowKeys(meta, base, ROW, contacts) {
  const state = {}, FS = [0, 0.2, 0.4, 0.6, 0.8, 1], poses = {};
  FS.forEach((f, i) => { const q = B.rowArm(base, f, ROW, state); B.mirrorArm(q); poses[`r${i}`] = B.wrapPose(q); });
  const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
  const pull = ph.pull || ph.row, low = ph.lower, D = meta.timeline.duration, N = FS.length - 1;
  const keyframes = [{ t: 0, pose: 'r0' }];
  FS.forEach((f, i) => keyframes.push({ t: +(pull.start + (pull.end - pull.start) * inv(f)).toFixed(3), pose: `r${i}` }));
  keyframes.push({ t: low.start, pose: `r${N}` });
  for (let i = N - 1; i >= 0; i--) keyframes.push({ t: +(low.start + (low.end - low.start) * inv(1 - FS[i])).toFixed(3), pose: `r${i}` });
  keyframes.push({ t: D, pose: 'r0' });
  return { poses, keyframes, N, state };
}

function sealRow(meta, o = {}) {
  const W6 = require('./b6-02');
  const padY = o.padY ?? 84;
  const body = W6.proneOnPad({ padY, shX: 10 });
  const base = body.pose;
  const ROW = o.row || { top: { du: -24, dz: 7, wx: 8, wz: 1, tilt: 10 }, sc: [{ protract: 8, elevate: 0 }, { protract: -14, elevate: -1 }], hang: [2, 4] };
  const { poses, keyframes, N, state } = rowKeys(meta, base, ROW, []);
  const Wb = L.fk(poses.r0), Wt = L.fk(poses[`r${N}`]);
  const chinX = Wb.shoulder_r.p[0] + 6, bench = DBH.bench({ x: r1(chinX - 30), seat: 60, height: padY, width: 26, angle: 0, back: 70, side: -1 });
  const rk = EQ.rack({ x: r1(Wb.shoulder_r.p[0] + 30), depth: 120, height: 210, width: 120, hookY: padY + 40, safetyY: 40 });
  const ex = exOf(meta, [], poses, keyframes, [bench.prop, rk.prop, B.heldProp('r', 'handle', SIZE), B.heldProp('l', 'handle', SIZE)]);
  const boxes = B.benchBoxes(bench);
  const rep = B.sweep(ex, { held, fixed: ['pelvis', 'knee_r', 'knee_l'], boxes, bodySkip: ['chest', 'pecs_r', 'pecs_l', 'ribcage', 'abdomen', 'quad_r', 'quad_l', 'thigh_r', 'thigh_l', 'pelvis', 'shank_r', 'shank_l', 'calf_r', 'calf_l', 'foot_r', 'foot_l'] });
  const tf = V.angle(V.sub(Wb.neck_c7.p, Wb.pelvis.p), [0, 1, 0]);
  ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 4), max: Math.ceil(tf + 4) };
  const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
  set('Body on the bench', 'setup', `Face down on a ${padY} cm flat bench set inside a rack: chest and thighs on the pad, chin past the end`); set('Body on the bench', 'peak', 'Unchanged (only the arms and shoulder blades move)');
  set('Elbow flexion', 'setup', `${d(B.elbowOf(Wb, 'r'))}, neutral grip (palms facing), dumbbells ${r1(rep.dbFloor)} cm above the floor at the lowest`);
  set('Elbow flexion', 'peak', `${d(B.elbowOf(Wt, 'r'))}, elbows close to the sides (${r1(Wt.elbow_r.p[2] - Wt.shoulder_r.p[2])} cm out from the shoulders)`);
  const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
  set('Tempo', 'setup', `Hang ${ph.setup[1]} s`); set('Tempo', 'peak', `${r1(ph.pull[1] - ph.pull[0])} s up, ${r1(ph.squeeze[1] - ph.squeeze[0])} s squeeze, ${r1(ph.lower[1] - ph.lower[0])} s down, ${r1(D - ph.lower[1])} s reset`);
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  body ${JSON.stringify(body.info)} cost ${state.cost?.toFixed?.(2)} ${JSON.stringify(rep)}`);
  fail(meta.exercise.id, [[rep.dbFloor >= 0.5, `dumbbell at the floor ${rep.dbFloor}`], [rep.dbBody >= -0.5, `dumbbell into the body ${rep.dbBody}`], [rep.dbBox >= 0, `dumbbell into the bench ${rep.dbBox}`], [Math.abs(body.info.front - padY) < 0.5, 'chest off the pad']]);
  return ex;
}

// Bent-over row, forehead on the top edge of an incline bench pad in front of the athlete.
function headRow(meta, o = {}) {
  const F = makeFamily({ toe: 6, half: 10 });
  const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
  const PITCH = o.pitch ?? -66, KNEE = o.knee ?? 22;
  const ROW = { top: { du: -26, dz: 8, wx: 8, wz: 2, tilt: 15 }, sc: [{ protract: 6, elevate: -2 }, { protract: -14, elevate: -2 }], hang: [6, 3] };
  const base = B.hinge(F, { pitch: PITCH, knee: KNEE, feet, spine: { l5: -3, t12: 0, t6: 1 }, sc: ROW.sc[0], size: DSZ, kg: 12, midfoot: 5,
    neck: () => 6, arms: (p) => B.mirrorArm(B.rowArm(p, 0, ROW, {})) }).pose;
  const { poses, keyframes, N, state } = rowKeys(meta, base, ROW, F.contacts);
  const W0 = L.fk(base, F.contacts);
  // forehead: the front-most point of the head shape along the head's forward axis
  const head = L.rig.shapes.find((s) => s.id === 'head');
  const g = R.shapeWorld(W0, head), fwd = Q.rot(W0.head_c1.q, [1, 0, 0]), upH = Q.rot(W0.head_c1.q, [0, 1, 0]);
  const ext = (n) => Math.sqrt(g.axes.reduce((a, ax) => a + V.dot(ax, n) ** 2, 0));
  const dirF = V.norm(V.add(V.scale(fwd, 0.6), V.scale(upH, 0.8)));   // forehead: forward and up from the head centre
  const fh = V.add(g.c, V.scale(dirF, ext(dirF)));
  // incline bench in front: back pad rising toward the athlete (side -1 = pad toward -X); its top end under the forehead
  const ANG = o.angle ?? 45, BACK = 80, SEAT = 40, HGT = 45, a = ANG * R.DEG;
  const padTop = (x) => DBH.bench({ x, seat: SEAT, height: HGT, width: 28, angle: ANG, back: BACK, side: -1 }).tip;
  // place x so that the pad top surface edge sits under the forehead with the tip ~4 cm past it
  const tip0 = padTop(0), want = fh[0] - 4 * Math.cos(a);
  let bench = DBH.bench({ x: r1(want - tip0[0]), seat: SEAT, height: HGT, width: 28, angle: ANG, back: BACK, side: -1 });
  // the bench height is set so the pad top surface meets the forehead: raise or lower the whole bench (seat height)
  const dy = fh[1] - bench.tip[1];
  bench = DBH.bench({ x: r1(want - tip0[0]), seat: SEAT, height: r1(HGT + dy - 0.3), width: 28, angle: ANG, back: BACK, side: -1 });
  const ex = exOf(meta, F.contacts, poses, keyframes, [bench.prop, B.heldProp('r', 'handle', SIZE), B.heldProp('l', 'handle', SIZE)]);
  const boxes = B.benchBoxes(bench);
  const rep = B.sweep(ex, { held, fixed: ['ankle_r', 'ankle_l', 'pelvis'], boxes, bodySkip: ['head', 'hair', 'brow_r', 'brow_l', 'nose', 'eye_r', 'eye_l', 'jaw', 'ear_r', 'ear_l'] });
  const hb = Math.min(...boxes.map((b) => B.boxDist ? B.boxDist(fh, b) : 0));
  const Wb = L.fk(poses.r0, F.contacts), Wt = L.fk(poses[`r${N}`], F.contacts);
  const tf = V.angle(V.sub(Wb.neck_c7.p, Wb.pelvis.p), [0, 1, 0]);
  ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 4), max: Math.ceil(tf + 4) };
  if (o.rows) o.rows(H.setKin(ex), { Wb, Wt, rep, bench, tf, fh });
  console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  forehead ${fh.map(r1)} bench ${JSON.stringify(bench.prop)} headGap ${r1(hb)} cost ${state.cost?.toFixed?.(2)} ${JSON.stringify(rep)}`);
  fail(meta.exercise.id, [[rep.slide <= 0.05 && rep.drift <= 0.05, 'planted feet slide'], [rep.dbFloor >= 0.5, `dumbbell at the floor ${rep.dbFloor}`], [rep.dbBody >= -0.5, `dumbbell into the body ${rep.dbBody}`], [rep.dbBox >= 0, `dumbbell into the bench ${rep.dbBox}`]]);
  return ex;
}

module.exports = { shrug, sealRow, headRow, rowKeys, exOf, held, SIZE, DSZ, fail, inv };
