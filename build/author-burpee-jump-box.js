// Burpee Jump Box:
// a burpee followed by a two-foot jump onto a 45 cm plyo box. From standing, squat and plant both hands on the floor,
// jump the feet back to a high plank, jump them back in, rise into a loaded quarter squat with the arms swung back, jump
// onto the box with both feet (arms swing forward and up), land softly in a half squat, stand tall, then step down
// backward (left foot first) and reset. Feet are leg contacts that release in flight and in the plank; hands are hand
// contacts planted from the squat through the plank. Bilateral. The key-pose builder, landing, flight arc and step-down
// keys are copied from author-one-to-two-jump-box.js (same box and landing); the burpee and two-foot take-off are new.
const L = require('./lib');
const { R, V, Q, rig, r1, clone, obj, solvePose, POSES, ANKLE_H, legContact } = L;
const H = require('./families/hips');
const C = require('./families/b7-20');

const meta = C.meta({
  id: 'burpee-jump-box', name: 'Burpee Jump Box', url: '',
  aliases: ['Burpee box jump', 'Burpee to box jump'], bodyPart: 'Plyometrics (full body)', secondary: ['Thighs', 'Hips', 'Chest', 'Shoulders', 'Core'], equipment: ['Plyo box'],
  mechanics: 'Compound (squat thrust, jump)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Advanced',
  muscles: { target: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l', 'calves_r', 'calves_l'], synergist: ['hamstrings_r', 'hamstrings_l', 'pec_r', 'pec_l', 'triceps_r', 'triceps_l', 'ant_deltoid_r', 'ant_deltoid_l'], stabilizer: ['core', 'spinal_extensors_r', 'spinal_extensors_l', 'serratus_r', 'serratus_l', 'hip_flexors_r', 'hip_flexors_l', 'glute_med_r', 'glute_med_l'] },
  notes: { quads_r: 'Drive the jump and absorb the landing (clinical opinion).', quads_l: 'Drive the jump and absorb the landing (clinical opinion).', glute_max_r: 'Hip extension for the jump (Contreras 2015).', glute_max_l: 'Hip extension for the jump (Contreras 2015).', calves_r: 'Final push off the toes.', calves_l: 'Final push off the toes.', hamstrings_r: 'Assist hip extension.', hamstrings_l: 'Assist hip extension.', pec_r: 'Support the plank.', pec_l: 'Support the plank.', triceps_r: 'Hold the arms straight in the plank.', triceps_l: 'Hold the arms straight in the plank.', ant_deltoid_r: 'Arm swing and plank support.', ant_deltoid_l: 'Arm swing and plank support.', core: 'Keeps the plank straight and the trunk braced on landing.', spinal_extensors_r: 'Hold the back flat in the squat and landing.', spinal_extensors_l: 'Hold the back flat in the squat and landing.', serratus_r: 'Holds the shoulder blades in the plank (Ludewig 2004).', serratus_l: 'Holds the shoulder blades in the plank (Ludewig 2004).', hip_flexors_r: 'Pull the knees in for the jump-in and the box.', hip_flexors_l: 'Pull the knees in for the jump-in and the box.', glute_med_r: 'Keep the knees in line on landing.', glute_med_l: 'Keep the knees in line on landing.' },
  breathing: { pattern: 'Breathe out as the feet jump back and on the jump up; breathe in on the step down.', cadence: 'About 2 s for the burpee, 1 s to jump and land, 3.5 s to stand and step down' },
  rx: { sets: '3-5', reps: '5-8', tempo: 'Fast burpee, soft landing, step down', rest: '60-120 s', progression: 'Higher box, then a push-up in the plank' },
  phases: [
    { id: 'setup', label: 'Stand facing the box', end: 0.5, cue: 'Stand about an arm and a half from a sturdy plyo box, feet hip width.', w: 0.1 },
    { id: 'burpee', label: 'Hands down, feet back and in', end: 1.95, breath: 'exhale', cue: 'Squat, plant the hands, jump the feet back to a straight plank, then jump them back in.', w: 0.7 },
    { id: 'load', label: 'Load', end: 2.35, breath: 'inhale', cue: 'Rise into a quarter squat with the arms swung back.', w: 0.6 },
    { id: 'jump', label: 'Jump onto the box', end: 2.95, breath: 'exhale', cue: 'Swing the arms and jump onto the box with both feet.', w: 1 },
    { id: 'land', label: 'Land softly', end: 3.6, cue: 'Land quietly with the whole foot in a half squat, knees over the toes.', w: 0.8 },
    { id: 'stand', label: 'Stand tall', end: 4.6, cue: 'Stand up tall on the box.', w: 0.3 },
    { id: 'stepDown', label: 'Step down', end: 7.55, breath: 'inhale', cue: 'Step down backward one foot at a time; never jump down.', w: 0.3 },
    { id: 'reset', label: 'Reset', end: 8.2, cue: 'Reset your stance and repeat.', w: 0.1 },
  ],
  mistakes: [['Sagging hips in the plank', 'Brace so the body is a straight line.'], ['Landing on the toes or with stiff legs', 'Land on the whole foot and sink into a half squat.'], ['Knees caving in on landing', 'Push the knees out over the toes.'], ['Jumping back down off the box', 'Step down one foot at a time.']],
  kin: [['Plank', 'Straight line from shoulders to heels, hands under the shoulders (clinical opinion; Ludewig 2004)', ['ludewig2004']], ['Takeoff', 'Quarter squat load with the arms swung back, then full extension (clinical opinion)', []], ['Landing knee', 'About 60-75 degrees knee flexion when settled on the box (clinical opinion)', []], ['Tempo', 'Continuous burpee, explosive jump, slow step down (clinical opinion)', []]],
  safety: { cautions: ['Use a stable plyo box that cannot tip or slide; start low.', 'Step down, do not jump down.', 'Stop when tired: missed jumps cause shin injuries.'], modify: ['Step up instead of jumping.', 'Lower box.'], regressions: ['Burpee without the jump.', 'Box step-up.'], progressions: ['Higher box.', 'Add a push-up in the plank.'] },
  act: { quads_r: [0.06, 0.8], quads_l: [0.06, 0.8], glute_max_r: [0.06, 0.75], glute_max_l: [0.06, 0.75], calves_r: [0.06, 0.6], calves_l: [0.06, 0.6], hamstrings_r: [0.05, 0.45], hamstrings_l: [0.05, 0.45], pec_r: [0.05, 0.35], pec_l: [0.05, 0.35], triceps_r: [0.05, 0.35], triceps_l: [0.05, 0.35], ant_deltoid_r: [0.05, 0.35], ant_deltoid_l: [0.05, 0.35], core: [0.1, 0.45], spinal_extensors_r: [0.1, 0.4], spinal_extensors_l: [0.1, 0.4], serratus_r: [0.05, 0.3], serratus_l: [0.05, 0.3], hip_flexors_r: [0.05, 0.3], hip_flexors_l: [0.05, 0.3], glute_med_r: [0.05, 0.3], glute_med_l: [0.05, 0.3] },
  props: [{ id: 'plyoBox', kind: 'box', center: [+(process.env.BXC || 95), 0, 0], size: [60, 45, 75] }],
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 2.35, to: 2.95, label: 'Jump onto the box' }],
  checks: { plantedContacts: [] },
});

/* ---------- Layout (cm). Figure faces +X; the box sits ahead of the start position. ---------- */
const boxProp = meta.props.find((p) => p.kind === 'box');
const BOX = { x0: boxProp.center[0] - boxProp.size[0] / 2, x1: boxProp.center[0] + boxProp.size[0] / 2, h: boxProp.size[1], hz: boxProp.size[2] / 2 };
const ST = rig.byId.hip_r.offset[2];            // feet under the hips
const TOP = BOX.h + ANKLE_H;                      // ankle height with the foot flat on the box top
const START = 0;                                  // start ankles: toes 30 cm behind the box edge
const STAG = -30;                                 // left foot steps back into the stagger
const LAND = BOX.x0 + 11;                         // landing ankles: heel ~4 cm in from the edge, whole foot on the box
const DOWN_L = BOX.x0 - 22;                       // left foot after the step down (toe tip ~4 cm behind the box)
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
const TBr = A(LAND, TOP, 'r'), TBl = A(LAND, TOP, 'l'), TDl = A(DOWN_L, ANKLE_H, 'l');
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
// Load: quarter squat, arms swung back
add('load', { root: [START - 6], freeY: true, knee: { r: 62, l: 62 }, pitch: -28, spine: [6, 5, 3], head: 12, arm: { plane: -55, elev: 35, elbow: 14 }, legs: { r: flat(START, ANKLE_H, 'r'), l: flat(START, ANKLE_H, 'l') }, ik: { r: [T0r, 1], l: [T0l, 1] } });
add('drive', { root: [START + 3], freeY: true, knee: { r: 30, l: 30 }, pitch: -20, spine: [5, 4, 2], head: 12, arm: { plane: 90, elev: 40, elbow: 18 }, legs: { r: flat(START, ANKLE_H, 'r'), l: flat(START, ANKLE_H, 'l') }, ik: { r: [T0r, 1], l: [T0l, 1] } });
// Toe-off: both legs extended onto the balls of the feet, arms forward and up
add('toeoff', { root: [START + 10], freeY: true, knee: { r: 4, l: 4 }, pitch: -12, spine: [4, 3, 2], head: 12, arm: { plane: 90, elev: 115, elbow: 20 }, legs: { r: { toe: [START + 16, 0, ST], pitch: -42 }, l: { toe: [START + 16, 0, -ST], pitch: -42 } }, ik: { r: [TBr, 0], l: [TBl, 0] } });
// Landing contact on the box: both feet flat at once, soft knees
add('contact', { root: [LAND - 7], freeY: true, knee: { r: 26, l: 26 }, pitch: -14, spine: [5, 4, 2], head: 14, arm: { plane: 90, elev: 92, elbow: 18 }, legs: { r: flat(LAND, TOP, 'r'), l: flat(LAND, TOP, 'l') }, ik: { r: [TBr, 1], l: [TBl, 1] } });
// Absorb: quarter-to-half squat, hips back, knees over toes, arms forward
add('absorb', { root: [LAND - 14], freeY: true, knee: { r: 66, l: 66 }, pitch: -30, spine: [8, 6, 3], head: 16, arm: { plane: 90, elev: 72, elbow: 16 }, legs: { r: flat(LAND, TOP, 'r'), l: flat(LAND, TOP, 'l') }, ik: { r: [TBr, 1], l: [TBl, 1] } });
add('standBox', { root: [LAND], freeY: true, knee: { r: 2, l: 2 }, head: 8, legs: { r: flat(LAND, TOP, 'r'), l: flat(LAND, TOP, 'l') }, ik: { r: [TBr, 1], l: [TBl, 1] } });

/* ---------- Step down backward (left first), then reset ---------- */
add('shift', { root: [LAND - 2, null, 2.5], freeY: true, knee: { r: 14 }, pitch: -6, head: 14, arm: { plane: 90, elev: 18, elbow: 14 }, legs: { r: flat(LAND, TOP, 'r'), l: flat(LAND, TOP, 'l') }, ik: { r: [TBr, 1], l: [TBl, 1] } });
add('liftL', { root: [LAND - 6, null, 3], freeY: true, knee: { r: 26 }, pitch: -12, spine: [3, 2, 1], head: 16, arm: { plane: 90, elev: 24, elbow: 14 }, legs: { r: flat(LAND, TOP, 'r'), l: { ankle: A(LAND - 9, TOP + 12, 'l'), pitch: -25 } }, ik: { r: [TBr, 1], l: [TBl, 0] } });
add('reach', { root: [LAND - 18, null, 3], freeY: true, knee: { r: 60 }, pitch: -26, spine: [6, 4, 2], head: 18, arm: { plane: 90, elev: 38, elbow: 16 }, legs: { r: flat(LAND, TOP, 'r'), l: { ankle: A(DOWN_L + 2, 54, 'l'), pitch: -35 } }, ik: { r: [TBr, 1], l: [TDl, 0] } });
add('touch', { root: [DOWN_L + 6, null, 3], freeY: true, knee: { l: 2 }, roll: -5, pitch: -30, spine: [8, 6, 3], head: 20, arm: { plane: 90, elev: 45, elbow: 16 }, legs: { r: flat(LAND, TOP, 'r'), l: { toe: [DOWN_L + 16, 0, -ST], pitch: -50 } }, ik: { r: [TBr, 1], l: [TDl, 0] } });
add('touchMid', { root: [DOWN_L + 4.5, null, 1], freeY: true, knee: { l: 3 }, roll: -3.5, pitch: -26, spine: [7, 5, 3], head: 18, arm: { plane: 90, elev: 38, elbow: 15 }, legs: { r: flat(LAND, TOP, 'r'), l: { toe: [DOWN_L + 16, 0, -ST], pitch: -33 } }, ik: { r: [TBr, 1], l: [TDl, 0] } });
add('transfer', { root: [DOWN_L + 3, null, -1], freeY: true, knee: { l: 4 }, roll: -2, pitch: -22, spine: [6, 5, 3], head: 16, arm: { plane: 90, elev: 32, elbow: 14 }, legs: { r: { toe: [LAND + 16, BOX.h, ST], pitch: -28, guess: { flex: 100, knee: 100 } }, l: { toe: [DOWN_L + 16, 0, -ST], pitch: -16 } }, ik: { r: [TBr, 0], l: [TDl, 0] } });
add('liftR', { root: [DOWN_L - 1, null, -2.5], freeY: true, knee: { l: 6 }, pitch: -14, spine: [3, 2, 1], head: 12, arm: { plane: 90, elev: 20, elbow: 12 }, legs: { r: { ankle: A(LAND - 8, TOP + 8, 'r'), pitch: -22, guess: { flex: 90, knee: 115 } }, l: flat(DOWN_L, ANKLE_H, 'l') }, ik: { r: [T0r, 0], l: [TDl, 1] } });
add('backR', { root: [DOWN_L - 4, null, -2.5], freeY: true, knee: { l: 8 }, pitch: -9, head: 10, arm: { plane: 90, elev: 14, elbow: 12 }, legs: { r: { ankle: A(BOX.x0 - 19, TOP + 6, 'r'), pitch: -20, guess: { flex: 60, knee: 115 } }, l: flat(DOWN_L, ANKLE_H, 'l') }, ik: { r: [T0r, 0], l: [TDl, 1] } });
add('lowR', { root: [DOWN_L - 7, null, -2.5], freeY: true, knee: { l: 10 }, pitch: -5, head: 8, legs: { r: { ankle: A(START + 8, 18, 'r'), pitch: -10, guess: { flex: 10, knee: 50 } }, l: flat(DOWN_L, ANKLE_H, 'l') }, ik: { r: [T0r, 0], l: [TDl, 1] } });
add('downR', { root: [(START + DOWN_L) / 2 - 1, null, 0], freeY: true, knee: { l: 7 }, pitch: -3, head: 6, legs: { r: flat(START, ANKLE_H, 'r'), l: flat(DOWN_L, ANKLE_H, 'l') }, ik: { r: [T0r, 1], l: [TDl, 1] } });
add('stepL', { root: [START + 3, null, 2.5], freeY: true, knee: { r: 5 }, pitch: -2, head: 4, legs: { r: flat(START, ANKLE_H, 'r'), l: { ankle: A(START + 12, 15, 'l'), pitch: -10 } }, ik: { r: [T0r, 1], l: [T0l, 0] } });


/* ---------- Flight: ballistic pelvis arc between toe-off and landing contact ---------- */
const T_OFF = 2.55, T_LAND = 2.95, FT = T_LAND - T_OFF, G = 980;
const p0 = P.toeoff.root.pos, p1 = P.contact.root.pos;
const vy = (p1[1] - p0[1] + 0.5 * G * FT * FT) / FT;
const arc = (t) => { const u = t - T_OFF; return [r1(p0[0] + ((p1[0] - p0[0]) * u) / FT), r1(p0[1] + vy * u - 0.5 * G * u * u), r1(p0[2] + ((p1[2] - p0[2]) * u) / FT)]; };
const T_REC = 2.64, T_APEX = 2.75, T_PRE = 2.88;
add('recover', { root: arc(T_REC), pitch: -10, spine: [4, 3, 2], head: 14, arm: { plane: 90, elev: 116, elbow: 20 }, legs: { r: { ch: { flex: 50, knee: 95, dorsi: -20 } }, l: { ch: { flex: 50, knee: 95, dorsi: -20 } } }, ik: { r: [TBr, 0], l: [TBl, 0] } });
add('apex', { root: arc(T_APEX), pitch: -10, spine: [4, 3, 2], head: 16, arm: { plane: 90, elev: 112, elbow: 20 }, legs: { r: { ch: { flex: 74, knee: 92, dorsi: -8 } }, l: { ch: { flex: 74, knee: 92, dorsi: -8 } } }, ik: { r: [TBr, 0], l: [TBl, 0] } });
add('preland', { root: arc(T_PRE), pitch: -12, spine: [5, 4, 2], head: 15, arm: { plane: 90, elev: 100, elbow: 18 }, legs: { r: { ch: { flex: 46, knee: 40, dorsi: -8 } }, l: { ch: { flex: 46, knee: 40, dorsi: -8 } } }, ik: { r: [TBr, 0], l: [TBl, 0] } });
add('reach2', { root: arc(T_LAND - 0.03), pitch: -12, spine: [5, 4, 2], head: 15, arm: { plane: 90, elev: 100, elbow: 18 }, legs: { r: { ch: { flex: 40, knee: 32, dorsi: -6 } }, l: { ch: { flex: 40, knee: 32, dorsi: -8 } } }, ik: { r: [TBr, 0], l: [TBl, 0] } });

for (const [n, p] of Object.entries(P)) { const W = L.fk(p); rep.push(`${n.padEnd(9)} root ${p.root.pos.map((v) => v.toFixed(1)).join(',')} kneeR ${p.ch.knee_r.flex} hipR ${p.ch.hip_r.flex} dorsiR ${p.ch.ankle_r.dorsi} err ${(p._err || []).join(' ')} minY ${L.shapeMinY(W).y.toFixed(2)}`); delete p._cost; delete p._err; }
// hands: planted from the squat through the plank, free otherwise
for (const n of Object.keys(P)) P[n] = handsAt(P[n], ['squat', 'tuck', 'plank'].includes(n) ? 1 : 0);

/* ---------- Keyframes ---------- */
const keyframes = [
  { t: 0, pose: 'stand' }, { t: 0.5, pose: 'stand' }, { t: 0.78, pose: 'dip' }, { t: 1.0, pose: 'squat' }, { t: 1.2, pose: 'tuck' }, { t: 1.4, pose: 'plank' }, { t: 1.55, pose: 'plank' }, { t: 1.75, pose: 'tuck' }, { t: 1.95, pose: 'squat' },
  { t: 2.35, pose: 'load' }, { t: 2.47, pose: 'drive' }, { t: T_OFF, pose: 'toeoff' },
  { t: T_REC, pose: 'recover' }, { t: T_APEX, pose: 'apex' }, { t: T_PRE, pose: 'preland' }, { t: T_LAND - 0.03, pose: 'reach2' },
  { t: T_LAND, pose: 'contact' }, { t: 3.25, pose: 'absorb' }, { t: 3.6, pose: 'absorb' },
  { t: 4.3, pose: 'standBox' }, { t: 4.6, pose: 'standBox' },
  { t: 4.9, pose: 'shift' }, { t: 5.15, pose: 'liftL' }, { t: 5.45, pose: 'reach' }, { t: 5.75, pose: 'touch' }, { t: 5.85, pose: 'touchMid' }, { t: 5.95, pose: 'transfer' },
  { t: 6.15, pose: 'liftR' }, { t: 6.35, pose: 'backR' }, { t: 6.6, pose: 'lowR' }, { t: 6.85, pose: 'downR' },
  { t: 7.2, pose: 'stepL' }, { t: 7.55, pose: 'stand' }, { t: 8.2, pose: 'stand' },
];
const kneeAng = (W, s) => 180 - V.angle(V.sub(W[`hip_${s}`].p, W[`knee_${s}`].p), V.sub(W[`ankle_${s}`].p, W[`knee_${s}`].p));
const Wp = L.fk(P.plank, contacts), Wa = L.fk(P.absorb, contacts);
const line = V.angle(V.sub(Wp.shoulder_r.p, Wp.hip_r.p), V.sub(Wp.hip_r.p, Wp.ankle_r.p));
C.finish({
  meta, contacts, poses: P, keyframes, planted: [], measure: 'rootTravel', pad: 3, label: 'burpee-jump-box',
  boxes: [{ box: boxProp, skip: /^(hand|thumb|foot)_/ }], kin: (set) => {
    set('Plank', 'setup', 'Hands planted just ahead of the feet in the squat'); set('Plank', 'peak', `Shoulder-hip-ankle line within ${Math.round(line)}° of straight; hands under the shoulders`);
    set('Takeoff', 'setup', `Quarter squat, knee ≈${Math.round(kneeAng(L.fk(P.load, contacts), 'r'))}°, arms back`); set('Takeoff', 'peak', `Toe-off with the arms at ≈115°; flight ${(T_LAND - T_OFF).toFixed(2)} s`);
    set('Landing knee', 'setup', `≈${Math.round(kneeAng(L.fk(P.contact, contacts), 'r'))}° at contact`); set('Landing knee', 'peak', `≈${Math.round(kneeAng(Wa, 'r'))}° settled on the ${boxProp.size[1]} cm box`);
    set('Tempo', 'setup', '0.5 s stand'); set('Tempo', 'peak', '1.45 s burpee, 1.0 s load and jump, 1.65 s land and stand, 3.6 s step down and reset');
  },
});
rep.forEach((r) => console.log('  ' + r));
