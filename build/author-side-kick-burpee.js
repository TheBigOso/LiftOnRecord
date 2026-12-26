// Side Kick Burpee: a burpee
// finished with a side kick. From standing, squat and plant both hands on the floor, jump the feet back to a high plank,
// jump them back in, stand up, then shift onto the left leg, chamber the right knee and kick the right leg out to the side
// (hip abduction, knee extending, heel leading, trunk leaning away), re-chamber and set the foot down. Authored with the
// right leg kicking; the player mirrors it (alternate sides in practice). Feet are leg contacts that release in the jumps
// and the kick; hands are hand contacts planted from the squat through the plank. The key-pose builder and the burpee keys
// are those of author-burpee-jump-box.js; the side kick keys are new.
const L = require('./lib');
const { R, V, Q, rig, r1, clone, obj, solvePose, POSES, ANKLE_H, legContact } = L;
const H = require('./families/hips');
const C = require('./families/b7-20');

const meta = C.meta({
  id: 'side-kick-burpee', name: 'Side Kick Burpee', url: '',
  aliases: ['Burpee with side kick', 'Burpee side kick', 'Squat thrust to side kick'], bodyPart: 'Plyometrics (full body)', secondary: ['Thighs', 'Hips (glute medius)', 'Chest', 'Shoulders', 'Core'], equipment: ['Body weight'],
  mechanics: 'Compound (squat thrust, single-leg balance, hip abduction kick)', plane: 'Multiplanar', side: 'right', cam: 'threeQuarter', difficulty: 'Intermediate',
  muscles: { target: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l', 'glute_med_r', 'glute_med_l'], synergist: ['hamstrings_r', 'hamstrings_l', 'pec_r', 'pec_l', 'triceps_r', 'triceps_l', 'ant_deltoid_r', 'ant_deltoid_l', 'calves_r', 'calves_l', 'hip_flexors_r', 'hip_flexors_l'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'spinal_extensors_r', 'spinal_extensors_l', 'serratus_r', 'serratus_l'] },
  notes: { quads_r: 'Squat down and stand up; extend the kicking knee (clinical opinion).', quads_l: 'Squat down and stand up (clinical opinion).', glute_max_r: 'Hip extension to stand (clinical opinion).', glute_max_l: 'Hip extension to stand (clinical opinion).', glute_med_r: 'Kicks the right leg out to the side (Distefano 2009).', glute_med_l: 'Holds the pelvis level on the standing leg during the kick (Distefano 2009).', hamstrings_r: 'Assist hip extension (clinical opinion).', hamstrings_l: 'Assist hip extension (clinical opinion).', pec_r: 'Hold the plank (clinical opinion).', pec_l: 'Hold the plank (clinical opinion).', triceps_r: 'Keep the arms straight in the plank (clinical opinion).', triceps_l: 'Keep the arms straight in the plank (clinical opinion).', ant_deltoid_r: 'Support the plank (clinical opinion).', ant_deltoid_l: 'Support the plank (clinical opinion).', calves_r: 'Jump the feet back and in (clinical opinion).', calves_l: 'Jump the feet back and in (clinical opinion).', hip_flexors_r: 'Pull the knees in from the plank and chamber the kick (clinical opinion).', hip_flexors_l: 'Pull the knees in from the plank (clinical opinion).', core: 'Holds the plank straight (clinical opinion).', obliques_r: 'Side-bend the trunk away from the kick (clinical opinion).', obliques_l: 'Side-bend the trunk away from the kick (clinical opinion).', spinal_extensors_r: 'Keep the back flat in the squat (clinical opinion).', spinal_extensors_l: 'Keep the back flat in the squat (clinical opinion).', serratus_r: 'Keep the shoulder blades on the ribs in the plank (clinical opinion).', serratus_l: 'Keep the shoulder blades on the ribs in the plank (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the feet jump back and on the kick; breathe in as you stand.', cadence: 'About 2 s for the burpee, 1.5 s to stand, 1.6 s for the kick' },
  rx: { sets: '3-4', reps: '6-10 (alternate kicking legs)', tempo: 'Brisk burpee, controlled kick', rest: '60-90 s', progression: 'A push-up in the plank, a jump before the kick' },
  phases: [
    { id: 'setup', label: 'Stand', end: 0.5, cue: 'Stand tall, feet hip width.', w: 0.1 },
    { id: 'burpee', label: 'Hands down, feet back and in', end: 1.95, breath: 'exhale', cue: 'Squat, plant the hands, jump the feet back to a straight plank, then jump them back in.', w: 0.8 },
    { id: 'stand', label: 'Stand up', end: 3.0, breath: 'inhale', cue: 'Stand up tall with the chest up.', w: 0.5 },
    { id: 'chamber', label: 'Chamber', end: 3.45, cue: 'Shift onto the left leg and lift the right knee, fists up by the chin.', w: 0.6 },
    { id: 'kick', label: 'Side kick', end: 3.9, breath: 'exhale', cue: 'Kick the right leg out to the side, heel leading, leaning the trunk away.', w: 1 },
    { id: 'return', label: 'Re-chamber and step down', end: 4.7, cue: 'Bring the knee back in and set the foot down under the hip.', w: 0.5 },
    { id: 'reset', label: 'Reset', end: 5.3, cue: 'Reset and repeat, kicking with the other leg next time.', w: 0.1 },
  ],
  mistakes: [['Sagging hips in the plank', 'Brace so the body is a straight line.'], ['Kicking from the knee only', 'Drive the heel out with the hip; the knee straightens as the leg extends.'], ['Losing balance on the kick', 'Lean the trunk away and keep the standing knee soft.'], ['Rushing the stand-up', 'Stand fully tall before chambering the kick.']],
  kin: [['Plank', 'Straight line from shoulders to heels, hands under the shoulders (clinical opinion; Ludewig 2004)', ['ludewig2004']], ['Squat', 'Deep squat with the hands planted ahead of the feet (clinical opinion)', []], ['Side kick', 'Hip abducted about 45 to 60 degrees, knee straight at full extension (clinical opinion)', []], ['Tempo', 'Brisk burpee, controlled kick (clinical opinion)', []]],
  safety: { cautions: ['Wrist pain in the plank: use fists or a lower surface.', 'Hip pinch at the top of the kick: kick lower.'], modify: ['Step the feet back and in instead of jumping.', 'Lower kick.'], regressions: ['Squat thrust.', 'Standing side kick holding a wall.'], progressions: ['Push-up in the plank.', 'Jump before the kick.'] },
  act: { quads_r: [0.06, 0.75], quads_l: [0.06, 0.75], glute_max_r: [0.06, 0.6], glute_max_l: [0.06, 0.6], glute_med_r: [0.06, 0.7], glute_med_l: [0.06, 0.7], hamstrings_r: [0.05, 0.4], hamstrings_l: [0.05, 0.4], pec_r: [0.05, 0.35], pec_l: [0.05, 0.35], triceps_r: [0.05, 0.35], triceps_l: [0.05, 0.35], ant_deltoid_r: [0.05, 0.35], ant_deltoid_l: [0.05, 0.35], calves_r: [0.05, 0.5], calves_l: [0.05, 0.5], hip_flexors_r: [0.05, 0.5], hip_flexors_l: [0.05, 0.4], core: [0.08, 0.6], obliques_r: [0.05, 0.4], obliques_l: [0.05, 0.4], spinal_extensors_r: [0.05, 0.35], spinal_extensors_l: [0.05, 0.35], serratus_r: [0.05, 0.3], serratus_l: [0.05, 0.3] },
  props: [{ id: 'mat', kind: 'mat', center: [-40, 0, 0], size: [210, 0.6, 90] }],
  guides: [{ id: 'kick', kind: 'path', joint: 'ankle_r', from: 3.0, to: 3.9, label: 'Side kick' }],
  sources: ['distefano2009'],
  checks: { plantedContacts: [] },
});

const ST = rig.byId.hip_r.offset[2];
const START = 0;
const TOE_Y = 0.8;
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
// tuck: halfway, hips high, knees pulled in, feet off the floor
{ const a = P.squat, b = P.plank, t = clone(a);
  t.root.pos = [r1((a.root.pos[0] + b.root.pos[0]) / 2), r1(Math.max(a.root.pos[1], b.root.pos[1]) + +(process.env.TU || 24)), 0]; t.root.rot = { pitch: r1((a.root.rot.pitch + b.root.rot.pitch) / 2 - 5), roll: 0 };
  for (const s of ['r', 'l']) { t.ch[`hip_${s}`] = { flex: 100, abd: 0, rot: 0 }; t.ch[`knee_${s}`] = { flex: 120 }; t.ch[`ankle_${s}`] = { dorsi: -30 }; }
  t.ik = { leg_r: { target: T0r.slice(), weight: 0 }, leg_l: { target: T0l.slice(), weight: 0 } }; P.tuck = t; }
// stand-up from the squat: half way, hands leaving the floor
add('rise', { root: [START - 6], freeY: true, knee: { r: 60, l: 60 }, pitch: -30, spine: [8, 6, 3], head: -2, arm: { plane: 90, elev: 30, elbow: 14 }, legs: { r: flat(START, ANKLE_H, 'r'), l: flat(START, ANKLE_H, 'l') }, ik: { r: [T0r, 1], l: [T0l, 1] } });
// guard arms for the kick: fists up by the chin
const GUARD = { plane: 70, elev: 40, elbow: 120, protract: 4 };
add('guard', { root: [START, null, -1], freeY: true, knee: { r: 6, l: 6 }, head: 0, arm: GUARD, legs: { r: flat(START, ANKLE_H, 'r'), l: flat(START, ANKLE_H, 'l') }, ik: { r: [T0r, 1], l: [T0l, 1] } });
// weight on the left foot, right knee chambered (hip flexed, a little abducted, knee bent)
const SZ = -6;   // pelvis shifted over the left foot
add('chamber', { root: [START, null, SZ], freeY: true, roll: -4, knee: { l: 10 }, head: 0, arm: GUARD, legs: { r: { ch: { flex: 70, abd: 20, rot: 0, knee: 95, dorsi: 5 } }, l: flat(START, ANKLE_H, 'l') }, ik: { r: [T0r, 0], l: [T0l, 1] } });
// side kick: hip abducted, knee straight, heel leading (foot dorsiflexed), trunk leaning away (root roll toward the left)
add('kick', { root: [START, null, SZ - 4], freeY: true, roll: -14, knee: { l: 12 }, spine: [0, 0, 0], head: 0, arm: GUARD, legs: { r: { ch: { flex: 14, abd: 42, rot: -10, knee: 4, dorsi: 15 } }, l: flat(START, ANKLE_H, 'l') }, ik: { r: [T0r, 0], l: [T0l, 1] } });
add('kickH', { root: [START, null, SZ - 4.3], freeY: true, roll: -14.5, knee: { l: 12 }, spine: [0, 0, 0], head: 0, arm: GUARD, legs: { r: { ch: { flex: 14, abd: 44, rot: -10, knee: 3, dorsi: 15 } }, l: flat(START, ANKLE_H, 'l') }, ik: { r: [T0r, 0], l: [T0l, 1] } });
add('lower', { root: [START, null, SZ * 0.6], freeY: true, roll: -2, knee: { l: 8 }, head: 0, arm: { plane: 60, elev: 25, elbow: 70 }, legs: { r: { ch: { flex: 20, abd: 6, rot: 0, knee: 30, dorsi: -5 } }, l: flat(START, ANKLE_H, 'l') }, ik: { r: [T0r, 0], l: [T0l, 1] } });

for (const [n, p] of Object.entries(P)) { const W = L.fk(p); rep.push(`${n.padEnd(9)} root ${p.root.pos.map((v) => v.toFixed(1)).join(',')} kneeR ${p.ch.knee_r.flex} hipR ${JSON.stringify(p.ch.hip_r)} err ${(p._err || []).join(' ')} minY ${L.shapeMinY(W).y.toFixed(2)}`); }
for (const n of Object.keys(P)) { P[n] = handsAt(P[n], ['squat', 'tuck', 'plank'].includes(n) ? 1 : 0); delete P[n]._cost; delete P[n]._err; }

const keyframes = [
  { t: 0, pose: 'stand' }, { t: 0.5, pose: 'stand' }, { t: 0.78, pose: 'dip' }, { t: 1.0, pose: 'squat' }, { t: 1.2, pose: 'tuck' }, { t: 1.4, pose: 'plank' }, { t: 1.55, pose: 'plank' }, { t: 1.75, pose: 'tuck' }, { t: 1.95, pose: 'squat' },
  { t: 2.4, pose: 'rise' }, { t: 2.8, pose: 'guard' }, { t: 3.0, pose: 'guard' },
  { t: 3.45, pose: 'chamber' }, { t: 3.75, pose: 'kick' }, { t: 3.9, pose: 'kickH' }, { t: 4.2, pose: 'chamber' }, { t: 4.5, pose: 'lower' }, { t: 4.7, pose: 'guard' }, { t: 5.0, pose: 'stand' }, { t: 5.3, pose: 'stand' },
];
const kneeAng = (W, s) => 180 - V.angle(V.sub(W[`hip_${s}`].p, W[`knee_${s}`].p), V.sub(W[`ankle_${s}`].p, W[`knee_${s}`].p));
const Wp = L.fk(P.plank, contacts), Wk = L.fk(P.kick, contacts), Wsq = L.fk(P.squat, contacts);
const line = V.angle(V.sub(Wp.shoulder_r.p, Wp.hip_r.p), V.sub(Wp.hip_r.p, Wp.ankle_r.p));
const tl0 = { min: 1e9 };
C.finish({
  meta, contacts, poses: P, keyframes, planted: [], measure: 'rootTravel', pad: 3, label: 'side-kick-burpee', freeFeet: ['r'], minFootFree: -0.5,
  kin: (set) => {
    set('Plank', 'setup', 'Hands planted just ahead of the feet in the squat'); set('Plank', 'peak', `Shoulder-hip-ankle line within ${Math.round(line)}° of straight; hands under the shoulders`);
    set('Squat', 'setup', 'Standing tall'); set('Squat', 'peak', `Knees ≈${Math.round(kneeAng(Wsq, 'r'))}°, on the balls of the feet, hands planted`);
    set('Side kick', 'setup', 'Right knee chambered (hip 70°, knee 95°)'); set('Side kick', 'peak', `Hip abducted ${P.kick.ch.hip_r.abd}°, knee ≈${Math.round(kneeAng(Wk, 'r'))}°, foot ${r1(footMinY(Wk, 'r'))} cm off the floor; trunk leaning away`);
    set('Tempo', 'setup', '0.5 s stand'); set('Tempo', 'peak', '1.45 s burpee, 1.05 s to stand, 0.9 s chamber and kick, 0.8 s back down');
  },
});
rep.forEach((r) => console.log('  ' + r));
