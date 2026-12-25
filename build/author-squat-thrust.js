// Squat Thrust: from standing, squat
// down and plant both hands on the floor just ahead of the feet, jump the feet back to a straight high plank, jump them
// back in under the hips, and stand up tall (no jump at the top, no push-up). Feet are leg contacts released while they
// jump; hands are hand contacts planted from the squat through the plank. Bilateral. The key-pose builder and the burpee
// keys (stand, dip, squat on the balls of the feet, tuck, plank) are copied from author-burpee-jump-box.js unchanged; the
// box, the jump and the step-down are left out.
const L = require('./lib');
const { R, V, Q, rig, r1, clone, obj, solvePose, POSES, ANKLE_H, legContact } = L;
const H = require('./families/hips');
const C = require('./families/b7-20');

const meta = C.meta({
  id: 'squat-thrust', name: 'Squat Thrust', url: '',
  aliases: ['Half burpee', 'Burpee without the jump', 'Squat thrust to stand'], bodyPart: 'Plyometrics', secondary: ['Thighs', 'Hips', 'Chest', 'Shoulders', 'Core'], equipment: ['Body weight'],
  mechanics: 'Compound (squat, plank jump-out and jump-in)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Intermediate',
  muscles: { target: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l', 'hip_flexors_r', 'hip_flexors_l'], synergist: ['hamstrings_r', 'hamstrings_l', 'calves_r', 'calves_l', 'pec_r', 'pec_l', 'triceps_r', 'triceps_l', 'ant_deltoid_r', 'ant_deltoid_l'], stabilizer: ['core', 'spinal_extensors_r', 'spinal_extensors_l', 'serratus_r', 'serratus_l', 'glute_med_r', 'glute_med_l'] },
  notes: { quads_r: 'Lower into the squat and stand back up (clinical opinion).', quads_l: 'Lower into the squat and stand back up (clinical opinion).', glute_max_r: 'Hip extension to stand (Contreras 2015).', glute_max_l: 'Hip extension to stand (Contreras 2015).', hip_flexors_r: 'Pull the knees back in from the plank.', hip_flexors_l: 'Pull the knees back in from the plank.', hamstrings_r: 'Assist hip extension.', hamstrings_l: 'Assist hip extension.', calves_r: 'Push the feet back and land the jump-in.', calves_l: 'Push the feet back and land the jump-in.', pec_r: 'Support the plank.', pec_l: 'Support the plank.', triceps_r: 'Hold the arms straight in the plank.', triceps_l: 'Hold the arms straight in the plank.', ant_deltoid_r: 'Hold the body over the hands.', ant_deltoid_l: 'Hold the body over the hands.', core: 'Keeps the plank straight as the feet land.', spinal_extensors_r: 'Keep the back flat in the squat.', spinal_extensors_l: 'Keep the back flat in the squat.', serratus_r: 'Holds the shoulder blades in the plank (Ludewig 2004).', serratus_l: 'Holds the shoulder blades in the plank (Ludewig 2004).', glute_med_r: 'Keep the knees in line.', glute_med_l: 'Keep the knees in line.' },
  breathing: { pattern: 'Breathe out as the feet jump back, in as they jump in, out as you stand.', cadence: 'About 2.6 s per rep' },
  rx: { sets: '3-4', reps: '8-15', tempo: 'Quick and controlled', rest: '45-90 s', progression: 'Add a jump at the top (burpee), then a push-up in the plank' },
  phases: [
    { id: 'setup', label: 'Stand', end: 0.5, cue: 'Stand tall, feet hip width.', w: 0.1 },
    { id: 'squat', label: 'Squat, hands down', end: 1.0, breath: 'inhale', cue: 'Squat and plant the hands flat on the floor just ahead of the feet.', w: 0.55 },
    { id: 'out', label: 'Jump the feet back', end: 1.4, breath: 'exhale', cue: 'Jump both feet back to a straight high plank.', w: 0.85 },
    { id: 'plank', label: 'Plank', end: 1.6, cue: 'Body straight from the head to the heels, hands under the shoulders.', w: 0.7 },
    { id: 'in', label: 'Jump the feet in', end: 2.0, breath: 'inhale', cue: 'Jump the feet back in under the hips.', w: 0.85 },
    { id: 'stand', label: 'Stand up', end: 2.7, breath: 'exhale', cue: 'Lift the chest and stand up tall.', w: 0.6 },
    { id: 'reset', label: 'Reset', end: 3.0, cue: 'Stand tall; go again.', w: 0.1 },
  ],
  mistakes: [['Sagging or piking hips in the plank', 'Brace so the body is one straight line.'], ['Feet landing far from the hands on the jump-in', 'Pull the knees in hard so the feet land under the hips.'], ['Rounding the back in the squat', 'Chest up and back flat as you reach the floor.'], ['Hands drifting', 'Keep the hands planted under the shoulders.']],
  kin: [['Plank', 'Straight line from shoulders to heels, hands under the shoulders (clinical opinion; Ludewig 2004)', ['ludewig2004']], ['Squat', 'Deep squat on the balls of the feet with the hands on the floor (clinical opinion)', []], ['Tempo', 'Continuous and controlled (clinical opinion)', []]],
  safety: { cautions: ['Wrist pain: make a fist or raise the hands on a box.', 'Low back: brace so the hips do not sag when the feet land.'], modify: ['Step the feet back and in one at a time.', 'Hands on a bench.'], regressions: ['Walk-out to plank.', 'Step-back squat thrust.'], progressions: ['Burpee (add a jump).', 'Push-up in the plank.'] },
  act: { quads_r: [0.06, 0.65], quads_l: [0.06, 0.65], glute_max_r: [0.06, 0.6], glute_max_l: [0.06, 0.6], hip_flexors_r: [0.05, 0.55], hip_flexors_l: [0.05, 0.55], hamstrings_r: [0.05, 0.4], hamstrings_l: [0.05, 0.4], calves_r: [0.05, 0.45], calves_l: [0.05, 0.45], pec_r: [0.05, 0.4], pec_l: [0.05, 0.4], triceps_r: [0.05, 0.4], triceps_l: [0.05, 0.4], ant_deltoid_r: [0.05, 0.4], ant_deltoid_l: [0.05, 0.4], core: [0.1, 0.55], spinal_extensors_r: [0.1, 0.4], spinal_extensors_l: [0.1, 0.4], serratus_r: [0.05, 0.35], serratus_l: [0.05, 0.35], glute_med_r: [0.05, 0.3], glute_med_l: [0.05, 0.3] },
  props: [{ id: 'mat', kind: 'mat', center: [-40, 0, 0], size: [200, 0.6, 80] }],
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 1.0, to: 1.4, label: 'Feet jump back' }],
  checks: { plantedContacts: [] },
});

/* ---------- Layout (cm). Figure faces +X; the box sits ahead of the start position. ---------- */
const ST = rig.byId.hip_r.offset[2];            // feet under the hips
const START = 0;                                  // start ankles: toes 30 cm behind the box edge
const TOE_Y = 0.8;                                // ball-of-foot contacts sit 0.8 cm proud so pivots never dip below the surface
const A = (x, y, s) => [x, y, s === 'r' ? ST : -ST];

const legs = [legContact('r'), legContact('l')], hands = C.handContacts(), contacts = legs.concat(hands);
const { pose: base } = POSES.standing();
const FOOT = { r: rig.shapes.find((s) => s.id === 'foot_r'), l: rig.shapes.find((s) => s.id === 'foot_l') };
const footMinY = (W, s) => { const g = R.shapeWorld(W, FOOT[s]); return g.c[1] - Math.hypot(g.axes[0][1], g.axes[1][1], g.axes[2][1]); };

/* ---------- Leg solver: FK channels that put the foot where the IK contact will hold it ---------- */
const legPaths = (s) => [`ch.hip_${s}.flex`, `ch.hip_${s}.abd`, `ch.hip_${s}.rot`, `ch.knee_${s}.flex`, `ch.ankle_${s}.dorsi`];
function legObjs(s, spec) {
  const os = [];
  const qd = Q.axis([0, 0, 1], spec.pitch || 0), xd = Q.rot(qd, [1, 0, 0]), yd = Q.rot(qd, [0, 1, 0]);
  os.push((W) => { const q = W[`ankle_${s}`].q; return [...V.sub(Q.rot(q, [1, 0, 0]), xd), ...V.sub(Q.rot(q, [0, 1, 0]), yd)].map((v) => v * 20); });
  if (spec.ankle) os.push(obj.at(`ankle_${s}`, spec.ankle));
  if (spec.toe) os.push((W) => [(W[`toe_${s}`].p[0] - spec.toe[0]) * 3, (W[`toe_${s}`].p[2] - spec.toe[2]) * 3, (footMinY(W, s) - spec.toe[1] - TOE_Y) * 3]);
  os.push(obj.reg(`ch.hip_${s}.rot`, 0, 0.03), obj.reg(`ch.hip_${s}.abd`, 0, 0.03));
  // stay inside the rig's joint limits (with a 2 degree margin)
  for (const [j, c] of [[`hip_${s}`, 'flex'], [`hip_${s}`, 'abd'], [`hip_${s}`, 'rot'], [`knee_${s}`, 'flex'], [`ankle_${s}`, 'dorsi']]) {
    const [lo, hi] = rig.byId[j].limits[c];
    os.push((W, p) => { const v = p.ch[j][c]; return [Math.min(0, v - lo - 2) * 3 + Math.max(0, v - hi + 2) * 3]; });
  }
  return os;
}

/* ---------- Key pose builder ---------- */
// k: root [x, y, z], pitch (- = lean forward), spine [l5, t12, t6] flex, head (flex, + = look down),
// arm {plane, elev, axial, elbow}, legs {r, l}: {ankle} flat contact | {toe, pitch} ball-of-foot contact | {ch} free swing,
// knee {r, l}: preferred knee flexion when the root height is free (freeY), ik {r, l}: [target, weight].
const SIDES = { plane: 30, elev: 8, axial: 0, elbow: 10 };
function build(k) {
  const p = clone(base);
  p.root.pos = [k.root[0], k.root[1] ?? 90, k.root[2] ?? 0];
  p.root.rot = { pitch: k.pitch || 0, roll: k.roll || 0 };
  const sp = k.spine || [0, 0, 0];
  ['spine_l5', 'spine_t12', 'spine_t6'].forEach((j, i) => { p.ch[j] = { rot: 0, flex: sp[i], latFlex: i === 0 ? -(k.roll || 0) : 0 }; });
  const h = k.head || 0;
  p.ch.neck_c7 = { rot: 0, flex: r1(h * 0.4) }; p.ch.head_c1 = { rot: 0, flex: r1(h * 0.6) };
  const arm = Object.assign({}, SIDES, k.arm || {});
  for (const s of ['r', 'l']) { p.ch[`shoulder_${s}`] = { plane: arm.plane, elev: arm.elev, axial: arm.axial }; p.ch[`elbow_${s}`] = { flex: arm.elbow }; p.ch[`sc_${s}`] = { protract: arm.protract || 0, elevate: arm.elevate || 0 }; }
  const paths = k.freeY ? ['root.pos.1'] : [], objs = [];
  for (const s of ['r', 'l']) {
    const spec = k.legs[s];
    if (spec.ch) { const c = spec.ch; p.ch[`hip_${s}`] = { flex: c.flex, abd: c.abd || 0, rot: c.rot || 0 }; p.ch[`knee_${s}`] = { flex: c.knee }; p.ch[`ankle_${s}`] = { dorsi: c.dorsi || 0 }; continue; }
    const g = spec.guess || {};
    p.ch[`hip_${s}`] = { flex: g.flex ?? 10, abd: 0, rot: 0 }; p.ch[`knee_${s}`] = { flex: g.knee ?? ((k.knee && k.knee[s]) || 15) }; p.ch[`ankle_${s}`] = { dorsi: g.dorsi ?? 0 };
    paths.push(...legPaths(s)); objs.push(...legObjs(s, spec));
    if (k.knee && k.knee[s] != null) objs.push(obj.reg(`ch.knee_${s}.flex`, k.knee[s], k.freeY ? 1 : 0.02));
  }
  let out = p;
  if (paths.length) { const sol = solvePose(p, paths, objs, { iters: 400 }); out = sol.pose; out._cost = sol.cost; }
  // residual report: contact position error (cm) and foot orientation error (deg) per solved leg
  const Wd = L.fk(out); out._err = [];
  for (const s of ['r', 'l']) {
    const spec = k.legs[s]; if (spec.ch) continue;
    const pe = spec.ankle ? V.len(V.sub(Wd[`ankle_${s}`].p, spec.ankle)) : Math.hypot(Wd[`toe_${s}`].p[0] - spec.toe[0], Wd[`toe_${s}`].p[2] - spec.toe[2], footMinY(Wd, s) - spec.toe[1] - TOE_Y);
    const oe = V.angle(Q.rot(Wd[`ankle_${s}`].q, [1, 0, 0]), Q.rot(Q.axis([0, 0, 1], spec.pitch || 0), [1, 0, 0]));
    out._err.push(`${s}:${pe.toFixed(2)}cm/${oe.toFixed(1)}°`);
  }
  out.ik = {};
  for (const s of ['r', 'l']) { const [target, weight] = k.ik[s]; out.ik[`leg_${s}`] = { target: target.map(r1), weight }; }
  return out;
}

/* ---------- Key poses ---------- */
const P = {}, rep = [];
const add = (name, k) => { P[name] = build(k); };
const flat = (x, y, s) => ({ ankle: A(x, y, s) });
const T0r = A(START, ANKLE_H, 'r'), T0l = A(START, ANKLE_H, 'l');
const HZ = 18; let HX = 0;
const handsAt = (p, w) => { let q = p; if (w) q = C.handsOn(q, hands, { r: [HX, C.HAND_Y, HZ], l: [HX, C.HAND_Y, -HZ] }, { protract: 6, elevate: 2 }); q.ik.arm_r = { target: [HX, C.HAND_Y, HZ], weight: w }; q.ik.arm_l = { target: [HX, C.HAND_Y, -HZ], weight: w }; return q; };

// Set up
add('stand', { root: [START], freeY: true, knee: { r: 2, l: 2 }, legs: { r: flat(START, ANKLE_H, 'r'), l: flat(START, ANKLE_H, 'l') }, ik: { r: [T0r, 1], l: [T0l, 1] } });
// Burpee: dip (heels starting to lift), then a deep squat on the balls of the feet with the hands planted ahead of the feet
add('dip', { root: [START - 6], freeY: true, knee: { r: 55, l: 55 }, pitch: -30, spine: [10, 8, 5], head: -4, arm: { plane: 90, elev: 45, elbow: 12 }, legs: { r: { toe: [START + 16, 0, ST], pitch: -7 }, l: { toe: [START + 16, 0, -ST], pitch: -7 } }, ik: { r: [T0r, 0], l: [T0l, 0] } });
add('squat', { root: [START - +(process.env.SX || 10)], freeY: true, knee: { r: +(process.env.KS || 125), l: +(process.env.KS || 125) }, pitch: -(+(process.env.PS || 62)), spine: [26, 20, 12], head: -8, arm: { plane: 90, elev: 70, elbow: 10 }, legs: { r: { toe: [START + 16, 0, ST], pitch: -(+(process.env.TP || 35)) }, l: { toe: [START + 16, 0, -ST], pitch: -(+(process.env.TP || 35)) } }, ik: { r: [T0r, 0], l: [T0l, 0] } });
{ const W = L.fk(P.squat); HX = r1(W.shoulder_r.p[0] + +(process.env.HXO || -6)); const d = V.len(V.sub(W.shoulder_r.p, [HX, C.HAND_Y, HZ])); rep.push(`squat shoulder ${W.shoulder_r.p.map(r1)} hand reach ${r1(d)} of ${r1(L.reach(0))}`); }
// high plank with the hands on the same spots (POSES.plank shifted)
const pk = POSES.plank(); { const W = L.fk(pk.pose); const dx = HX - W.wrist_r.p[0]; pk.pose.root.pos[0] = r1(pk.pose.root.pos[0] + dx); }
P.plank = clone(pk.pose); P.plank.ch.ankle_r = { dorsi: 30.5 }; P.plank.ch.ankle_l = { dorsi: 30.5 }; P.plank.ch.neck_c7 = { rot: 0, flex: 14 }; P.plank.ch.head_c1 = { rot: 0, flex: 16 }; P.plank.ik = { leg_r: { target: T0r.slice(), weight: 0 }, leg_l: { target: T0l.slice(), weight: 0 } };
// tuck: halfway, knees pulled in, feet just off the floor. GYM-242: the hips rise only 6 cm (was 24) so the planted hands stay
// on the floor; the kick key below carries the feet back clear of the floor before they land on the balls of the feet.
{ const a = P.squat, b = P.plank, t = clone(a);
  t.root.pos = [r1((a.root.pos[0] + b.root.pos[0]) / 2), r1(Math.max(a.root.pos[1], b.root.pos[1]) + +(process.env.TU || 6)), 0]; t.root.rot = { pitch: r1((a.root.rot.pitch + b.root.rot.pitch) / 2 - 5), roll: 0 };
  for (const s of ['r', 'l']) { t.ch[`hip_${s}`] = { flex: 110, abd: 0, rot: 0 }; t.ch[`knee_${s}`] = { flex: 125 }; t.ch[`ankle_${s}`] = { dorsi: 5 }; }
  t.ik = { leg_r: { target: T0r.slice(), weight: 0 }, leg_l: { target: T0l.slice(), weight: 0 } }; P.tuck = t; }
// kick: legs almost straight, hips 10 cm above the plank line, so the feet land on the balls of the feet from just above
{ const a = P.tuck, b = P.plank, k = clone(a), mix = (x, y) => r1((x + y) / 2);
  k.root.pos = [mix(a.root.pos[0], b.root.pos[0]), r1(mix(a.root.pos[1], b.root.pos[1]) + 10), 0]; k.root.rot = { pitch: mix(a.root.rot.pitch, b.root.rot.pitch), roll: 0 };
  for (const s of ['r', 'l']) { k.ch[`hip_${s}`] = { flex: 15, abd: 0, rot: 0 }; k.ch[`knee_${s}`] = { flex: 20 }; k.ch[`ankle_${s}`] = { dorsi: 10 }; }
  P.kick = k; }
for (const [n, p] of Object.entries(P)) { const W = L.fk(p); rep.push(`${n.padEnd(9)} root ${p.root.pos.map((v) => v.toFixed(1)).join(',')} kneeR ${p.ch.knee_r.flex} hipR ${p.ch.hip_r.flex} dorsiR ${p.ch.ankle_r.dorsi} err ${(p._err || []).join(' ')} minY ${L.shapeMinY(W).y.toFixed(2)}`); delete p._cost; delete p._err; }
// hands: planted from the squat through the plank, free otherwise
for (const n of Object.keys(P)) P[n] = handsAt(P[n], ['squat', 'tuck', 'kick', 'plank'].includes(n) ? 1 : 0);

/* ---------- Keyframes ---------- */
const keyframes = [
  { t: 0, pose: 'stand' }, { t: 0.5, pose: 'stand' }, { t: 0.78, pose: 'dip' }, { t: 1.0, pose: 'squat' }, { t: 1.15, pose: 'tuck' }, { t: 1.28, pose: 'kick' }, { t: 1.4, pose: 'plank' }, { t: 1.6, pose: 'plank' }, { t: 1.72, pose: 'kick' }, { t: 1.85, pose: 'tuck' }, { t: 2.0, pose: 'squat' },
  { t: 2.3, pose: 'dip' }, { t: 2.7, pose: 'stand' }, { t: 3.0, pose: 'stand' },
];
const Wp = L.fk(P.plank, contacts), Ws = L.fk(P.squat, contacts);
const kneeAng = (W, s) => 180 - V.angle(V.sub(W[`hip_${s}`].p, W[`knee_${s}`].p), V.sub(W[`ankle_${s}`].p, W[`knee_${s}`].p));
const line = V.angle(V.sub(Wp.shoulder_r.p, Wp.hip_r.p), V.sub(Wp.hip_r.p, Wp.ankle_r.p));
C.finish({
  meta, contacts, poses: P, keyframes, planted: [], measure: 'rootTravel', pad: 3, label: 'squat-thrust',
  boxes: [], kin: (set) => {
    set('Plank', 'setup', 'Hands planted just ahead of the feet in the squat'); set('Plank', 'peak', `Shoulder-hip-ankle line within ${Math.round(line)}° of straight; hands under the shoulders`);
    set('Squat', 'setup', 'Standing tall'); set('Squat', 'peak', `Knees ≈${Math.round(kneeAng(Ws, 'r'))}° on the balls of the feet, hands on the floor`);
    set('Tempo', 'setup', '0.5 s stand'); set('Tempo', 'peak', '0.5 s down, 0.4 s out, 0.2 s plank, 0.4 s in, 0.7 s up');
  },
});
rep.forEach((r) => console.log('  ' + r));
