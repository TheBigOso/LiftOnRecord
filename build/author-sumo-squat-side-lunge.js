// Sumo Squat Side Lunge: wide
// stance (about 1.8x shoulder width), toes out 15 degrees, hands clasped at the chest. Sumo squat (hips straight down between
// the heels), stand, then shift the hips to the right into a side lunge (right knee bent over the toes, left leg long),
// back to the middle, sumo squat again, then the side lunge to the left. Both feet stay planted the whole loop (constant IK
// targets). Bilateral (both sides in one loop). Stance, pole search, clasp and leg fit after author-three-second-sumo-squat.js;
// the side-lunge keys solve the pelvis height and sideways shift so the bent knee reaches its angle with the long leg
// nearly straight.
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const P = require('./families/b8-64');
const ID = 'sumo-squat-side-lunge';
const both = P.M.both;
const meta = P.meta({
  id: ID, name: 'Sumo Squat Side Lunge', url: '',
  aliases: ['Sumo squat to side lunge', 'Plie squat with lateral lunge', 'Wide squat and side shift'],
  bodyPart: 'Hips (glutes, adductors)', secondary: ['Thighs (quadriceps)', 'Inner thighs'], equipment: ['Body weight'], difficulty: 'Beginner',
  mechanics: 'Compound (hip, knee and ankle, frontal and sagittal planes)', plane: 'Multiplanar', side: 'bilateral',
  muscles: { target: both('glute_max', 'quads', 'adductors'), synergist: both('glute_med', 'hamstrings', 'calves'), stabilizer: ['core', ...both('spinal_extensors', 'obliques')], lengthened: both('adductors') },
  notes: { glute_max: 'Extends the hips out of the squat and the side lunge (clinical opinion).', quads: 'Bend and straighten the knees; the bent leg carries most of the load in the side lunge (clinical opinion).', adductors: 'Work hard in the wide stance and lengthen on the long-leg side of the side lunge (Paoli 2009; clinical opinion).', glute_med: 'Controls the sideways shift and keeps the knees over the toes (clinical opinion).', hamstrings: 'Assist hip extension (clinical opinion).', calves: 'Steady the shins (clinical opinion).', core: 'Keeps the trunk tall as the hips move (clinical opinion).', spinal_extensors: 'Hold the chest up (clinical opinion).', obliques: 'Keep the trunk square during the shift (clinical opinion).' },
  breathing: { pattern: 'Inhale as you lower into the squat or the lunge, exhale as you return to standing.', cadence: 'About 1 s down and 1 s up for each squat and lunge' },
  rx: { reps: '6-10 per side (one squat and one side lunge each)', tempo: 'Controlled, about 1 s down, 1 s up', progression: 'Deeper lunges, then hold a dumbbell or kettlebell at the chest' },
  phases: [
    { id: 'setup', label: 'Wide stance', end: 0.6, cue: 'Feet a little under twice shoulder width, toes turned slightly out, hands clasped at the chest, chest tall.', w: 0.1 },
    { id: 'squat1', label: 'Sumo squat', end: 2.6, breath: 'inhale', cue: 'Sit the hips straight down between the heels, knees out over the toes, then stand.', w: 0.8 },
    { id: 'lungeR', label: 'Side lunge right', end: 4.8, breath: 'exhale', cue: 'Shift the hips to the right and bend the right knee over the toes, left leg long; push back to the middle.', w: 1 },
    { id: 'squat2', label: 'Sumo squat', end: 6.8, breath: 'inhale', cue: 'Sumo squat again, straight down the middle.', w: 0.8 },
    { id: 'lungeL', label: 'Side lunge left', end: 9.0, breath: 'exhale', cue: 'Shift to the left, bend the left knee, right leg long; push back to the middle.', w: 1 },
    { id: 'reset', label: 'Stand tall', end: 9.4, cue: 'Stand tall and repeat.', w: 0.1 },
  ],
  mistakes: [['Knees caving inside the toes', 'Push the knees out over the 2nd-3rd toe in the squat and the lunge.'], ['Heels lifting', 'Keep both feet flat; make the squat or lunge shallower.'], ['Folding forward', 'Keep the chest tall and the hands at the chest.'], ['Bending the long leg in the side lunge', 'Keep the long leg straight and shift the hips over the bent knee.']],
  kin: [['Stance width', 'About 1.5-2x shoulder width for sumo work (Paoli 2009; McCaw 1999)', ['paoli2009', 'mccaw1999']], ['Knee flexion', 'About 90-110 degrees in the squat and in the bent leg of the side lunge (clinical opinion)', []], ['Hip shift', 'Pelvis moves well over the bent knee in the side lunge (clinical opinion)', []], ['Trunk inclination', 'Upright to slightly forward (clinical opinion)', []], ['Tempo', 'About 1 s down, 1 s up (clinical opinion)', []]],
  sources: ['lorenzetti2018'],
  safety: { cautions: ['Groin or knee pain: narrow the stance and make the lunge shallower.'], modify: ['Hands on a chair back for balance.'], regressions: ['Sumo squat to a box.', 'Shallow side shifts.'], progressions: ['Goblet dumbbell or kettlebell.', 'Pause at the bottom of each lunge.'] },
  act: { glute_max: [0.08, 0.7], quads: [0.1, 0.85], adductors: [0.08, 0.6], glute_med: [0.1, 0.5], hamstrings: [0.05, 0.35], calves: [0.1, 0.3], core: [0.15, 0.35], spinal_extensors: [0.1, 0.35], obliques: [0.08, 0.3] },
  cam: 'front',
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 2.6, to: 3.7, label: 'Hips shift over the right knee' }],
  checks: { stillJoints: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 0, max: 0 } },
});
/* ---------------- Stance ---------------- */
const SHOULDER_W = 2 * rig.byId.shoulder_r.offset[2] + 2 * rig.byId.sc_r.offset[2]; // biacromial (shoulder joint centres), about 37 cm
const STANCE = +(process.env.ST || 34);   // ankle centres 72 cm apart: about 2x shoulder width
const TOE = +(process.env.TOE || 15);             // toe-out per foot
const KNEE_TOP = 3;         // soft knees when standing
const KNEE_BOTTOM = +(process.env.KB || 88);
const PITCH_BOTTOM = -26;   // pelvis tipped forward at the bottom (trunk stays fairly upright)
const BACK_BOTTOM = -17;    // hips travel slightly back as they sit down (keeps the knees over the toes)
const KNEE_OUT = 2;        // knee 2 cm outside the foot axis at the bottom ("knees out over the toes")
const qArr = (q) => q.map((v) => +v.toFixed(6));
const toeDir = (s, deg = TOE) => [Math.cos(deg * R.DEG), 0, (s === 'r' ? 1 : -1) * Math.sin(deg * R.DEG)];
const footQ = (s) => L.footRot(s === 'r' ? -TOE : TOE); // world-locked flat foot turned out
const mkContacts = (poleDeg) => ['r', 'l'].map((s) => Object.assign(L.legContact(s), { pole: toeDir(s, poleDeg).map((v) => +v.toFixed(4)), handRot: qArr(footQ(s)) }));

const st = L.POSES.standing({ stance: STANCE, toeOut: TOE });
const TARGET = { r: st.pose.ik.leg_r.target.slice(), l: st.pose.ik.leg_l.target.slice() };

/* ---------------- Trunk, head and arms for a depth fraction f (0 = standing, 1 = bottom) ---------------- */
// The hips travel back and the trunk inclines mostly in the first half of the descent (g leads the height fraction f).
const lead = (f) => 1 - Math.pow(1 - f, 1.6);
function trunk(f, z = 0, back = BACK_BOTTOM, pitchB = PITCH_BOTTOM) {
  f = lead(f);
  const p = clone(st.pose);
  p.root.pos = [r1(back * f), 60, r1(z)];
  p.root.rot = { pitch: r1(pitchB * f) };
  Object.assign(p.ch, {
    spine_l5: { rot: 0, flex: r1(-4 * f), latFlex: 0 }, spine_t12: { rot: 0, flex: r1(-2 * f), latFlex: 0 }, spine_t6: { rot: 0, flex: r1(1 * f), latFlex: 0 },
    sc_r: { protract: 6, elevate: 2 }, sc_l: { protract: 6, elevate: 2 },
  });
  // Eyes level and forward: the neck extends about as much as the trunk leans.
  const lean = -(pitchB * f) + (-4 - 2 + 1) * f;
  p.ch.neck_c7 = { rot: 0, flex: r1(-lean * 0.4) }; p.ch.head_c1 = { rot: 0, flex: r1(-lean * 0.45) };
  p.ik = { leg_r: { target: TARGET.r.slice(), weight: 1 }, leg_l: { target: TARGET.l.slice(), weight: 1 } };
  return p;
}
// Hands clasped in front of the chest (fingers interlaced, elbows down and slightly out): fixed in the T6 frame.
function clasp(pose) {
  const W = L.fk(pose), T6 = W.spine_t6;
  const target = V.add(T6.p, Q.rot(T6.q, [25, 5, 3.4]));
  const elbow = V.add(T6.p, Q.rot(T6.q, [15, -15, 19]));
  const extra = (Wx) => V.sub(Wx.elbow_r.p, elbow).map((v) => v * 0.8);
  const p = L.armToTarget(pose, target, { wrist: { pron: -60, flex: 0, dev: 5 }, axial: 25, axialW: 0.005, guess: [80, 30, 40], extra });
  ['shoulder', 'elbow', 'wrist'].forEach((j) => { p.ch[`${j}_l`] = clone(p.ch[`${j}_r`]); });
  return p;
}
const kneeOf = (W, s) => 180 - V.angle(V.sub(W[`hip_${s}`].p, W[`knee_${s}`].p), V.sub(W[`ankle_${s}`].p, W[`knee_${s}`].p));
// Pelvis height that gives the wanted knee bend (bisection: knee flexion falls monotonically as the pelvis rises).
function rootYFor(pose, knee, contacts, side = 'r') {
  let a = 20, b = 100;
  for (let i = 0; i < 60; i++) { const y = (a + b) / 2, p = clone(pose); p.root.pos[1] = y; if (kneeOf(L.fk(p, contacts), side) > knee) a = y; else b = y; }
  return r1((a + b) / 2);
}
// Knee line from the front: + = knee outside the foot's long axis, - = inside (caving).
const nFoot = [-Math.sin(TOE * R.DEG), 0, Math.cos(TOE * R.DEG)];
const kneeLine = (W) => V.dot(V.sub(W.knee_r.p, W.ankle_r.p), nFoot);

/* ---------------- Pole: knee over the 2nd-3rd toe at the bottom ---------------- */
let lo = TOE, hi = 75, POLE = TOE;
const bottomBase = trunk(1);
for (let i = 0; i < 40; i++) {
  POLE = (lo + hi) / 2;
  const c = mkContacts(POLE), p = clone(bottomBase); p.root.pos[1] = rootYFor(p, KNEE_BOTTOM, c);
  if (kneeLine(L.fk(p, c)) < KNEE_OUT) lo = POLE; else hi = POLE;
}
POLE = r1(POLE);
const contacts = mkContacts(POLE);
const Y_TOP = rootYFor(trunk(0), KNEE_TOP, contacts), Y_BOTTOM = rootYFor(bottomBase, KNEE_BOTTOM, contacts);

/* ---------------- Leg channels that reproduce the IK legs (stored data matches what is drawn) ---------------- */
const LEG_PATHS = (s) => [`ch.hip_${s}.flex`, `ch.hip_${s}.abd`, `ch.hip_${s}.rot`, `ch.knee_${s}.flex`, `ch.ankle_${s}.dorsi`];
function fitLegs(pose) {
  const Wi = L.fk(pose, contacts);
  let q = pose;
  for (const s of ['r', 'l']) {
    const objs = [L.obj.at(`knee_${s}`, Wi[`knee_${s}`].p, 2), L.obj.at(`ankle_${s}`, Wi[`ankle_${s}`].p, 3), L.obj.at(`toe_${s}`, Wi[`toe_${s}`].p, 2)];
    q = L.solvePose(q, LEG_PATHS(s), objs, { iters: 200 }).pose;
  }
  return q;
}

/* ---------------- Key poses ---------------- */
let armCh = null;
function finishPose(p) {
  if (!armCh) { const a = clasp(p); armCh = {}; ['shoulder', 'elbow', 'wrist'].forEach((j) => ['r', 'l'].forEach((s) => { armCh[`${j}_${s}`] = a.ch[`${j}_${s}`]; })); }
  Object.assign(p.ch, clone(armCh));     // arm channels are relative to the chest, so one clasp fits every depth
  return fitLegs(p);
}
function poseAt(f) { const p = trunk(f); p.root.pos[1] = r1(Y_TOP + (Y_BOTTOM - Y_TOP) * f); return finishPose(p); }
// side lunge toward `side` at fraction f: sideways shift z(f) and height so the bent knee reaches KNEE_LUNGE * f-ish
const KNEE_LUNGE = +(process.env.KL || 85);
const other = (s) => (s === 'r' ? 'l' : 'r');
// full lunge: the pelvis shifts ZF of the half-stance toward the bent leg and sits back; height from the bent knee
const ZF = +(process.env.ZF || 0.9), LBACK = +(process.env.LB || -12), LPITCH = +(process.env.LP || -26);
function lungeFull(side) {
  const sg = side === 'r' ? 1 : -1, z = STANCE * ZF, p = trunk(1, sg * z, LBACK, LPITCH);
  p.root.pos[1] = rootYFor(p, KNEE_LUNGE, contacts, side);
  return { z, y: p.root.pos[1], lk: kneeOf(L.fk(p, contacts), other(side)) };
}
const LR = lungeFull('r');
function lungeAt(side, f) {
  const sg = side === 'r' ? 1 : -1, e = 1 - Math.pow(1 - f, 1.5);
  const p = trunk(f, sg * LR.z * e, LBACK, LPITCH); p.root.pos[1] = r1(Y_TOP + (LR.y - Y_TOP) * f);
  return finishPose(p);
}
const DEPTHS = { stand: 0, s25: 0.25, s55: 0.55, s80: 0.8, bottom: 1, u50: 0.5 };
const poses = {};
for (const [name, f] of Object.entries(DEPTHS)) poses[name] = poseAt(f);
for (const s of ['r', 'l']) { poses[`${s}30`] = lungeAt(s, 0.3); poses[`${s}65`] = lungeAt(s, 0.65); poses[`${s}Low`] = lungeAt(s, 1); poses[`${s}Up50`] = lungeAt(s, 0.5); }
const sq = (t0) => [[t0 + 0.25, 's25'], [t0 + 0.5, 's55'], [t0 + 0.75, 's80'], [t0 + 1.0, 'bottom'], [t0 + 1.15, 'bottom'], [t0 + 1.6, 'u50'], [t0 + 2.0, 'stand']];
const lu = (s, t0) => [[t0 + 0.3, `${s}30`], [t0 + 0.65, `${s}65`], [t0 + 1.0, `${s}Low`], [t0 + 1.2, `${s}Low`], [t0 + 1.7, `${s}Up50`], [t0 + 2.2, 'stand']];
const keyframes = [[0, 'stand'], [0.6, 'stand'], ...sq(0.6), ...lu('r', 2.6), ...sq(4.8), ...lu('l', 6.8), [9.4, 'stand']].map(([t, pose]) => ({ t: +t.toFixed(2), pose }));

/* ---------------- Module ---------------- */
const ex = {
  schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: meta.props, contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: clone(meta.checks),
};

/* ---------------- Report + self-checks ---------------- */
const ANKLE_REST = V.angle(V.scale(rig.byId.ankle_r.offset, -1), rig.byId.toe_r.offset);
const tl = R.buildTimeline(ex);
let floor = 1e9, floorAt = null, knee = [999, 0], line = [999, -999], dorsi = 0, feet = 0, elbowThigh = 1e9;
const W0 = R.evalPose(rig, tl.pose(0), contacts);
for (let i = 0; i <= 1600; i++) {
  const t = (i / 1600) * 9.4, pose = tl.pose(t), W = R.evalPose(rig, pose, contacts);
  const f = L.shapeMinY(W); if (f.y < floor) { floor = f.y; floorAt = [f.id, +t.toFixed(2)]; }
  const k = kneeOf(W, 'r'); knee = [Math.min(knee[0], k, kneeOf(W, 'l')), Math.max(knee[1], k, kneeOf(W, 'l'))];
  if (k > 30) { const kl = kneeLine(W); line = [Math.min(line[0], kl), Math.max(line[1], kl)]; }
  dorsi = Math.max(dorsi, ANKLE_REST - V.angle(V.sub(W.knee_r.p, W.ankle_r.p), V.sub(W.toe_r.p, W.ankle_r.p)));
  for (const j of ['ankle_r', 'ankle_l', 'toe_r', 'toe_l']) feet = Math.max(feet, V.len(V.sub(W[j].p, W0[j].p)));
  // elbow clearance from the thigh axis (thigh capsule radius about 7-8 cm)
  const a = W.hip_r.p, b = W.knee_r.p, e = W.elbow_r.p, ab = V.sub(b, a), u = Math.max(0, Math.min(1, V.dot(V.sub(e, a), ab) / V.dot(ab, ab)));
  elbowThigh = Math.min(elbowThigh, V.len(V.sub(e, V.add(a, V.scale(ab, u)))));
}
const Wt = L.fk(poses.stand, contacts), Wb = L.fk(poses.bottom, contacts), Wl = L.fk(poses.rLow, contacts);
const trunkLean = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
const set = P.M.setKin(ex);
set('Stance width', 'setup', `${2 * STANCE} cm between ankle centres (≈${(2 * STANCE / SHOULDER_W).toFixed(1)}x the rig's ${Math.round(SHOULDER_W)} cm shoulder width), toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged (feet planted)');
set('Knee flexion', 'setup', `≈${Math.round(kneeOf(Wt, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(kneeOf(Wb, 'r'))}° in the squat; bent leg ≈${Math.round(kneeOf(Wl, 'r'))}° and long leg ≈${Math.round(kneeOf(Wl, 'l'))}° in the side lunge`);
set('Hip shift', 'setup', 'Centred'); set('Hip shift', 'peak', `Pelvis ${r1(LR.z)} cm toward the bent knee, ${r1(Y_TOP - LR.y)} cm lower than standing`);
set('Trunk inclination', 'setup', `≈${Math.round(trunkLean(Wt))}°`); set('Trunk inclination', 'peak', `≈${Math.round(trunkLean(Wb))}° in the squat, ≈${Math.round(trunkLean(Wl))}° in the lunge`);
set('Tempo', 'setup', 'Stand 0.6 s'); set('Tempo', 'peak', 'Each squat and lunge: 1 s down, short pause, 1 s up');

for (const q of Object.values(ex.poses)) for (const j of ['hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l']) for (const c in (q.ch[j] || {})) if (Math.abs(q.ch[j][c]) > 180) q.ch[j][c] = Math.round(L.wrap(q.ch[j][c]) * 1e6) / 1e6;
P.setMeasure(ex, 'kneeFlexion', 4);
console.log(`Sumo Squat Side Lunge: pole ${POLE}° rootY ${Y_TOP} -> ${Y_BOTTOM} lunge ${JSON.stringify(LR)} wrote ${L.write(ex)}`);
console.log(`  check ${JSON.stringify({ floor: +floor.toFixed(2), floorAt, knee: knee.map(Math.round), kneeLine: line.map((v) => +v.toFixed(1)), maxDorsi: +dorsi.toFixed(1), feetDrift: +feet.toFixed(3), elbowThigh: +elbowThigh.toFixed(1), lim: P.limits(ex.poses) })}`);
P.fail(ID, [dorsi > 34 && 'ankle dorsiflexion beyond the rig limit', feet > 0.05 && 'feet move', floor < -0.5 && 'below the floor', P.limits(ex.poses).length && 'joint limits']);
