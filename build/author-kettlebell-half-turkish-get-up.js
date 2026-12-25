// Kettlebell Half Turkish Get-Up:
// lying on the back with a kettlebell pressed up over the right shoulder
// (grip 'rack', bell on the back of the forearm, elbow locked), right knee bent with the foot flat, left leg long and a
// little out to the side, left arm on the floor about 45 degrees from the body. Driving through the right foot, roll up
// onto the left elbow (the chest turns toward the bell), then press up onto the left hand to a tall sit, the right arm
// vertical the whole time and the eyes on the bell; reverse back to the elbow and down to the floor. The right foot stays
// planted (leg IK target constant); the pelvis stays on the floor (each key grounded); the right arm is solved straight up
// over the shoulder (L.armToTarget, as author-kettlebell-arm-bar.js); the left arm is solved onto its floor points
// (elbow, then hand). Authored on the right (the player mirrors).
const L = require('./lib');
const { V, Q, R, r1, clone } = L;
const B = require('./families/b8-11');
const T = B.T;
const ENV = (k, d) => +(process.env[k] ?? d);
const PH = [['setup', 'Lying, bell pressed up', 0, 1.0, 'inhale'], ['elbow', 'Roll to the elbow', 1.0, 2.6, 'exhale'], ['hand', 'Press to the hand: tall sit', 2.6, 4.0, 'exhale'], ['hold', 'Hold the tall sit', 4.0, 4.8, 'natural'],
  ['back', 'Back to the elbow', 4.8, 6.2, 'inhale'], ['down', 'Down to the floor', 6.2, 7.4, 'inhale'], ['reset', 'Reset', 7.4, 8.0, 'natural']];
const DUR = 8.0;
const meta = B.meta('kettlebell-arm-bar', {
  id: 'kettlebell-half-turkish-get-up', name: 'Kettlebell Half Turkish Get-Up', phases: PH, duration: DUR,
  aliases: ['Kettlebell half get-up', 'Half TGU', 'Kettlebell get-up to tall sit'],
  exercise: { bodyPart: 'Hips, shoulders, thighs and waist', secondaryBodyParts: ['Shoulders (stability)', 'Core (obliques)', 'Hips (glutes)'], difficulty: 'Intermediate', type: 'Strength (loaded mobility, core and shoulder stability)', plane: 'Multiplanar' },
  cues: ['Lie on your back, kettlebell pressed up over the right shoulder, right knee bent with the foot flat, left leg long and a little out, left arm on the floor at 45 degrees.',
    'Drive through the right heel and punch the bell up as you roll onto the left elbow; chest toward the bell.',
    'Press the left hand into the floor and come up to a tall sit; the right arm stays vertical, eyes on the bell.',
    'Sit tall: shoulder packed, arm locked, left hand under the shoulder line.',
    'Lower back to the left elbow under control.',
    'Roll back down to the floor, the bell still pressed up.',
    'Reset and repeat; switch sides after the set.'],
  mistakes: [['Bell drifting off vertical', 'Keep the knuckles to the ceiling and the arm stacked over the shoulder.'], ['Sitting up straight forward', 'Roll diagonally toward the left elbow, then the hand.'], ['Bent working elbow', 'Lock the elbow and pack the shoulder.'], ['Taking the eyes off the bell', 'Watch the bell the whole way up and down.']],
  safety: { cautions: ['Practise with no weight or a shoe balanced on the fist first (clinical opinion).', 'Use a bell you can press and hold overhead with control.', 'If the bell starts to fall, guide it away from the body and let it go; never try to save it overhead.'], modify: ['Shoulder discomfort: stop at the elbow.'], regressions: ['Kettlebell arm bar.', 'Get-up to the elbow only.'], progressions: ['Heavier bell.', 'High bridge from the hand.', 'Full Turkish get-up.'] },
  prescription: { sets: '3', reps: '3-5 per side', tempo: 'Slow and deliberate', rest: '60-90 s', load: 'User-chosen kettlebell; light at first', progression: 'Smoother reps, then a heavier bell, then the full get-up' },
  breathing: { pattern: 'Breathe in on the floor, breathe out as you roll to the elbow and press to the hand, breathe in as you lower.', cadence: 'About 1.6 s to the elbow, 1.4 s to the hand, 1.4 s back to the elbow, 1.2 s down' },
  kinematics: [['Working arm', 'Vertical over the shoulder, elbow locked (clinical opinion)'], ['Trunk', 'Rolls diagonally onto the left elbow, then the hand (clinical opinion)'], ['Legs', 'Right foot planted, left leg long (clinical opinion)'], ['Tempo', 'Slow, controlled transitions (clinical opinion)']],
  muscles: { target: ['obliques_r', 'obliques_l', 'core', 'serratus_r', 'ant_deltoid_r'], synergist: ['triceps_l', 'serratus_l', 'glute_max_r', 'hip_flexors_l', 'infraspinatus_r', 'triceps_r'], stabilizer: ['upper_traps_r', 'rhomboids_midtrap_r', 'lat_deltoid_r', 'forearm_flexors_r', 'quads_r', 'hamstrings_r'] },
  activation: B.act({ obliques_r: [0.2, 0.75, [[1.0, 4.0], [4.8, 7.4]]], obliques_l: [0.2, 0.6, [[1.0, 4.0], [4.8, 7.4]]], core: [0.3, 0.75, [[1.0, 4.0], [4.8, 7.4]]], serratus_r: [0.4, 0.6, [[1.0, 7.4]]], ant_deltoid_r: [0.4, 0.55, [[1.0, 7.4]]],
    triceps_l: [0.1, 0.6, [[2.6, 4.8]]], serratus_l: [0.1, 0.45, [[1.4, 6.2]]], glute_max_r: [0.15, 0.5, [[1.0, 2.8], [5.8, 7.2]]], hip_flexors_l: [0.1, 0.4, [[1.2, 3.8]]], infraspinatus_r: [0.35, 0.5, [[1.0, 7.4]]], triceps_r: [0.35, 0.45, [[0, 8]]],
    upper_traps_r: [0.25, 0.4, [[1.0, 7.4]]], rhomboids_midtrap_r: [0.2, 0.35, [[1.0, 7.4]]], lat_deltoid_r: [0.25, 0.4, [[1.0, 7.4]]], forearm_flexors_r: [0.35, 0.45, [[0, 8]]], quads_r: [0.1, 0.35, [[1.0, 2.8]]], hamstrings_r: [0.1, 0.35, [[1.0, 2.8]]] }, DUR),
  guides: [{ id: 'bellPath', kind: 'path', joint: 'wrist_r', from: 1.0, to: 4.0, label: 'Bell stays stacked over the shoulder' }, { id: 'trunkPath', kind: 'path', joint: 'neck_c7', from: 1.0, to: 4.0, label: 'Elbow, then hand' }],
  checks: { stillJoints: [], plantedContacts: ['leg_r'] },
});
const base = L.POSES.supine({ kneeFlex: 0 }).pose;
const cR = Object.assign(L.legContact('r'), { pole: [0, 1, 0.15] });
const contacts = [cR];
// right foot flat on the floor, knee bent up (target from a reference key)
const FOOT_R = [ENV('FX', 52), 7.0, 14];
let gR = [90, 90, 0], gL = null, HAND = null;
function bodyAt(k, pitch) {
  const p = clone(base);
  p.root.rot = { pitch: r1(pitch), roll: r1(k.roll || 0) };
  const sp = { spine_l5: 0.1, spine_t12: 0.45, spine_t6: 0.45 }, fsp = { spine_l5: 0.3, spine_t12: 0.35, spine_t6: 0.35 };
  for (const j in sp) p.ch[j] = { rot: r1(k.rot * sp[j]), flex: r1(k.flex * fsp[j]), latFlex: 0 };
  // left leg long on the floor, a little out: the hip flexes as the pelvis tilts up (thigh stays about level)
  p.ch.hip_l = { flex: r1(90 - pitch), abd: r1(22 - (k.roll || 0) * 0.5), rot: 0 }; p.ch.knee_l = { flex: 4 }; p.ch.ankle_l = { dorsi: -15 };
  p.ch.sc_r = { protract: 8, elevate: 4 }; p.ch.sc_l = { protract: 2, elevate: r1(k.scL ?? 0) };
  p.ik = { leg_r: { target: FOOT_R.slice(), weight: 1 } };
  const q = p;
  // ground: the lowest point (buttocks / back) on the floor, right foot target kept
  const armsUp = (x) => { const t = clone(x); for (const sd of ['r', 'l']) { t.ch[`shoulder_${sd}`] = { plane: 90, elev: 90, axial: 0 }; t.ch[`elbow_${sd}`] = { flex: 0 }; } return t; }; // arms out of the way: only the trunk, pelvis and legs rest on the floor
  for (let i = 0; i < 4; i++) { const W = L.fk(armsUp(q), contacts), m = L.shapeMinY(W); if (Math.abs(m.y) < 0.05) break; q.root.pos[1] = r1(q.root.pos[1] - m.y); }
  return q;
}
function key(k) {
  let pitch = k.pitch;
  if (k.shY != null) { let a = 15, b = 90; for (let i = 0; i < 24; i++) { const m = (a + b) / 2, W = L.fk(bodyAt(k, m), contacts); if (W.shoulder_l.p[1] > k.shY) a = m; else b = m; } pitch = r1((a + b) / 2); }
  let q = bodyAt(k, pitch);
  // right arm: straight up over the shoulder
  const S = L.fk(q, contacts).shoulder_r.p;
  q = L.armToTarget(q, V.add(S, [0, L.reach(3), 0]), { flex: 3, wrist: { pron: 0, flex: 0, dev: 0 }, axial: 0, axialW: 0.005, guess: gR });
  gR = [q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial];
  // left arm onto its floor points
  const W1 = L.fk(q, contacts), SL = W1.shoulder_l.p;
  const objs = [], paths = ['ch.shoulder_l.plane', 'ch.shoulder_l.elev', 'ch.shoulder_l.axial', 'ch.elbow_l.flex', 'ch.wrist_l.flex'];
  // floor points from directions in the floor plane: elbow an upper arm from the shoulder, wrist a forearm (or a whole
  // arm) further on, both at floor height
  const hz = (d) => { const l = Math.hypot(d[0], d[1]); return [d[0] / l, 0, d[1] / l]; };
  const onFloor = (from, len, y, d) => { const dy = from[1] - y, h = Math.sqrt(Math.max(1, len * len - dy * dy)); return V.add([from[0], y, from[2]], V.scale(hz(d), h)); };
  const tg = targets(k, SL);
  if (tg.E) objs.push(L.obj.at('elbow_l', tg.E, 3 * tg.ew));
  objs.push(L.obj.at('wrist_l', tg.Wt, 3));
  // palm flat on the floor: the hand's long axis level and its thin axis vertical
  objs.push((W) => [Q.rot(W.wrist_l.q, [0, -1, 0])[1] * 1.5, (1 - Math.abs(Q.rot(W.wrist_l.q, [1, 0, 0])[1])) * 1.5]);
  objs.push((W, qq) => { const v = (pp) => L.getPath(qq, pp) ?? 0; return [Math.max(0, 2 - v('ch.shoulder_l.elev')) * 5, Math.max(0, v('ch.elbow_l.flex') - 145) * 5, Math.max(0, -v('ch.elbow_l.flex')) * 5, Math.max(0, Math.abs(v('ch.wrist_l.flex')) - 70) * 5]; });
  objs.push((W) => { // hand ellipsoid and forearm capsule (rig shapes) on, not through, the floor
    const J = W.wrist_l, c = V.add(J.p, Q.rot(J.q, [1, -8.9, 0])), ay = [[1.7, 0, 0], [0, 9.1, 0], [0, 0, 4.2]].map((a) => Q.rot(J.q, a)[1]);
    const hand = c[1] - Math.hypot(...ay), fore = Math.min(W.elbow_l.p[1] - 4, W.wrist_l.p[1] - 2.6);
    return [Math.min(0, hand - 0.4) * 4, Math.min(0, fore - 0.3) * 4]; });
  objs.push(L.obj.reg('ch.shoulder_l.axial', gL ? gL[2] : 0, 0.03), L.obj.reg('ch.shoulder_l.plane', gL ? gL[0] : 0, 0.02), L.obj.reg('ch.shoulder_l.elev', gL ? gL[1] : 45, 0.01), L.obj.reg('ch.wrist_l.flex', k.wflex ?? 0, 0.05));
  let best = null;
  for (const g of (gL ? [gL] : [[40, 45, 0, 10, 0, 0], [100, 40, 0, 60, 0, 0], [140, 60, 30, 20, 40, 0], [20, 30, -30, 90, 0, 0], [-40, 40, 0, 10, 60, 0]])) { // continuous branch: each key seeded from the previous one
    const q0 = clone(q); paths.forEach((pp, i) => L.setPathV(q0, pp, g[i]));
    const r = L.solvePose(q0, paths, objs, { iters: 400 }); if (!best || r.cost < best.cost) best = r;
  }
  for (const pp of paths) L.setPathV(best.pose, pp, r1(L.getPath(best.pose, pp)));
  q = best.pose; gL = paths.map((pp) => L.getPath(q, pp));
  q.ch.wrist_l.pron = q.ch.wrist_l.pron ?? 0; q.ch.wrist_l.dev = q.ch.wrist_l.dev ?? 0;
  // eyes on the bell
  q = L.gaze(q, 'wrist_r', 12, [k.headRot ?? 0, k.headFlex ?? 20], { rot: 60, ext: 30 });
  { const Wq = L.fk(q, contacts); q.__cost = V.len(V.sub(Wq.wrist_l.p, tg.Wt)) + (tg.E && tg.ew > 0.5 ? V.len(V.sub(Wq.elbow_l.p, tg.E)) : 0); } // floor-point miss (cm) if (process.env.DBG) { const Wq = L.fk(q, contacts); console.log('key', JSON.stringify(k).slice(0, 80), 'E', tg.E && tg.E.map(r1), r1(tg.ew), 'Wt', tg.Wt.map(r1), 'got', Wq.elbow_l.p.map(r1), Wq.wrist_l.p.map(r1), r1(best.cost)); }
  return q;
}
// left arm floor points (relative to the left shoulder, directions in the floor plane): elbow an upper arm from the
// shoulder with the forearm along `wd` (elbow keys), or the wrist a whole arm (elbow flex flexL) from the shoulder
const hz = (d) => { const l = Math.hypot(d[0], d[1]); return [d[0] / l, 0, d[1] / l]; };
const onFloor = (from, len, y, d) => { const dy = from[1] - y, h = Math.sqrt(Math.max(1, len * len - dy * dy)); return V.add([from[0], y, from[2]], V.scale(hz(d), h)); };
function targets1(k, SL) {
  if (k.ed) { const E = onFloor(SL, L.UA, 4.4, k.ed); return { E, ew: 1, Wt: V.add(V.add(E, V.scale(hz(k.wd), L.FA - 1)), [0, -0.6, 0]) }; }
  return { E: null, ew: 0, Wt: onFloor(SL, L.reach(k.flexL ?? 6) * 0.99, 4, k.wd) };
}
// in-between keys blend the two control keys' floor points (computed for the current shoulder)
function targets(k, SL) {
  if (!k.mix) return targets1(k, SL);
  const [A, Bk, f] = k.mix, a = targets1(A, SL), b = targets1(Bk, SL);
  // the elbow point only from the elbow key, its weight fading in (floor to elbow) or out (elbow to hand)
  return { E: a.E || b.E, ew: a.E ? (1 - f) * (1 - f) : f * f, Wt: V.lerp(a.Wt, b.Wt, f) };
}
const KEYS = {
  floor: { pitch: 90, flex: 0, rot: 0, roll: 0, wd: [1, -1], flexL: 8, headFlex: 25, headRot: 0, scL: 0, wflex: 0 },
  elbow: { shY: ENV('SE', 21), flex: 22, rot: -24, roll: -22, ed: [0.3, -1], wd: [1, -0.4], headFlex: 20, headRot: 10, scL: 4, wflex: 0 },
  hand: { shY: ENV('SH', 48), flex: 12, rot: -18, roll: -20, wd: [-0.1, -1], flexL: 8, wflex: 0, headFlex: 10, headRot: 10, scL: 0 },
};
const NUM = ['shY', 'pitch', 'flex', 'rot', 'roll', 'headFlex', 'headRot', 'scL', 'wflex'];
function mid(A, Bk, f) {
  const o = { mix: [A, Bk, f] };
  for (const n of NUM) { const a = A[n] ?? (n === 'shY' ? null : 0), b = Bk[n] ?? (n === 'shY' ? null : 0); if (a == null || b == null) continue; o[n] = r1(a + (b - a) * f); }
  if (A.pitch != null && Bk.shY != null) { delete o.pitch; delete o.shY; o.shYfrom = [A, Bk, f]; }
  return o;
}
const poses = {}; const cost = {};
// floor -> elbow -> hand, NM in-between keys per segment (parameters and floor points blended)
const NM = +(process.env.NM ?? 4), order = [];
const seg = (A, an, Bk, bn) => { for (let i = 1; i <= NM; i++) { const f = i / (NM + 1), nm = `${an}_${i}`; const k = mid(A, Bk, f); if (k.shYfrom) { const yA = L.fk(bodyAt(A, A.pitch), contacts).shoulder_l.p[1]; k.shY = r1(yA + (Bk.shY - yA) * f); delete k.shYfrom; } order.push([nm, k]); } };
order.push(['floor', KEYS.floor]); seg(KEYS.floor, 'f', KEYS.elbow, 'elbow'); order.push(['elbow', KEYS.elbow]); seg(KEYS.elbow, 'e', KEYS.hand, 'hand'); order.push(['hand', KEYS.hand]);
for (const [n, k] of order) { poses[n] = key(k); cost[n] = r1(poses[n].__cost); delete poses[n].__cost; }
poses.handHold = clone(poses.hand); poses.handHold.ch.sc_r = { protract: 8, elevate: 6 };
const up = (a, b, t0, t1) => Array.from({ length: NM }, (_, i) => [+(t0 + (t1 - t0) * (i + 1) / (NM + 1)).toFixed(3), `${a}_${i + 1}`]);
const dn = (a, t0, t1) => Array.from({ length: NM }, (_, i) => [+(t0 + (t1 - t0) * (i + 1) / (NM + 1)).toFixed(3), `${a}_${NM - i}`]);
const keyframes = B.keysFrom([[0, 'floor'], [1.0, 'floor'], ...up('f', 'elbow', 1.0, 2.6), [2.6, 'elbow'], ...up('e', 'hand', 2.6, 4.0), [4.0, 'hand'], [4.4, 'handHold'], [4.8, 'hand'], ...dn('e', 4.8, 6.2), [6.2, 'elbow'], ...dn('f', 6.2, 7.4), [7.4, 'floor'], [8.0, 'floor']]);
const ex = T.finishRef(T.modOf(meta, contacts, poses, keyframes, [B.kbR('r'), { id: 'mat', kind: 'mat', center: [0, 0, -5], size: [190, 1, 90] }]));
// arm verticality over the loop, left hand / elbow on the floor at their keys
const tl = R.buildTimeline(ex); let tilt = 0;
for (let i = 0; i <= 400; i++) { const W = R.evalPose(L.rig, tl.pose(DUR * i / 400), contacts); tilt = Math.max(tilt, V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), [0, 1, 0])); }
const on = (n, j) => r1(L.fk(poses[n], contacts)[j].p[1]);
const set = T.setKin(ex), Wf = L.fk(poses.floor, contacts), Wh = L.fk(poses.hand, contacts);
const tr = (W) => Math.round(V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]));
set('Working arm', 'setup', 'Vertical over the right shoulder, elbow locked'); set('Working arm', 'peak', `Within ${r1(tilt)}° of vertical through the loop`);
set('Trunk', 'setup', `Lying (${tr(Wf)}° from vertical)`); set('Trunk', 'peak', `Tall sit on the left hand: trunk ${tr(Wh)}° from vertical, left elbow ${Math.round(poses.hand.ch.elbow_l.flex)}°`);
set('Legs', 'setup', 'Right knee bent, foot flat; left leg long and out'); set('Legs', 'peak', 'Unchanged (right foot planted)');
set('Tempo', 'setup', 'Lying 1 s'); set('Tempo', 'peak', '1.6 s to the elbow, 1.4 s to the hand, 0.8 s tall sit, 1.4 s to the elbow, 1.2 s down');
console.log(`  cost ${JSON.stringify(cost)} tilt ${r1(tilt)} elbowY ${on('elbow', 'elbow_l')} handY ${on('hand', 'wrist_l')} trunk ${tr(Wh)}`);
const extra = [tilt > 10 && `working arm off vertical ${r1(tilt)}`, on('elbow', 'elbow_l') > 6 && 'left elbow off the floor', on('hand', 'wrist_l') > 8 && 'left hand off the floor', Math.max(...Object.values(cost)) > 5 && `left arm floor points missed by ${JSON.stringify(cost)} cm`];
B.done(ex, 'Kettlebell Half Turkish Get-Up', { planted: ['leg_r'], kbs: [{ side: 'r', grip: 'rack', skip: /^(hand|thumb|forearm|upperarm|deltoid)_r$/ }], extra }, { name: 'trunkFlexion', pad: 6 });
