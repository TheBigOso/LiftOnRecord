// Lying Twist Toe Touch against Wall:
// supine with the buttocks close to a wall and both legs straight up resting on it (hips about 90 degrees,
// heels and calves on the wall), arms resting out to the sides on the mat. Curl the head and shoulders up with a turn to the left and reach
// the right hand up toward the left foot; lower; then turn right and reach the left hand toward the right foot. The other
// arm stays on the mat. Pelvis and legs still (the legs rest on the wall). Built on core-a (lie, spine, neck) and b7-39
// (legThigh, armsSide, mirrorPose); the wall is placed at the backs of the legs.
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/core-a');
const F = require('./families/b7-39');
const F7 = require('./families/b7-22');
const K = require('./families/b8-52');
const ID = 'lying-twist-toe-touch-against-wall';
const meta = F7.meta({
  id: ID, name: 'Lying Twist Toe Touch against Wall', url: K.GV(17911, ID),
  aliases: ['Legs-up-the-wall twisting toe reach', 'Wall cross-body toe touch crunch', 'Legs on wall oblique toe reach'], bodyPart: 'Waist (obliques and abdominals)', secondary: [],
  equipment: ['Body weight', 'Wall', 'Exercise mat'], difficulty: 'Beginner', mechanics: 'Compound (trunk flexion and rotation)', plane: 'Transverse', side: 'bilateral', cam: 'threeQuarter',
  camPresets: { threeQuarter: { yaw: -40, pitch: 16, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' } },
  muscles: { target: [...F7.both('obliques'), 'core'], synergist: F7.both('ant_deltoid', 'serratus'), stabilizer: F7.both('hip_flexors'), lengthened: F7.both('hamstrings') },
  notes: { obliques_r: 'Turn and curl the trunk toward the opposite foot (Escamilla 2006).', obliques_l: 'Turn and curl the trunk toward the opposite foot (Escamilla 2006).', core: 'Rectus abdominis curls the head and shoulders up (Escamilla 2006).', ant_deltoid_r: 'Reach the arm up toward the foot (clinical opinion).', ant_deltoid_l: 'Reach the arm up toward the foot (clinical opinion).', hamstrings_r: 'Lengthened with the straight legs up the wall (clinical opinion).', hamstrings_l: 'Lengthened with the straight legs up the wall (clinical opinion).' },
  breathing: { pattern: 'Breathe out as you curl and reach, in as you lower.', cadence: 'About 1 s up, 1 s down per side' },
  rx: { sets: '2-3', reps: '8-12 per side', tempo: '1-1-1-0', rest: '45-60 s', load: 'Bodyweight', progression: 'Pause at the top of each reach' },
  phases: [
    { id: 'setup', label: 'Legs up the wall', end: 0.6, cue: 'Lie with the buttocks near the wall, legs straight up resting on it, arms out to the sides on the mat.', w: 0.15 },
    { id: 'reachR', label: 'Right hand to left foot', end: 1.6, breath: 'exhale', cue: 'Curl up and turn left, reaching the right hand toward the left foot.', w: 1 },
    { id: 'holdR', label: 'Squeeze', end: 1.9, breath: 'hold', cue: 'Squeeze the waist at the top.', w: 1 },
    { id: 'lowerR', label: 'Lower', end: 2.8, breath: 'inhale', cue: 'Lower the shoulders and the arm to the mat.', w: 0.15 },
    { id: 'reachL', label: 'Left hand to right foot', end: 3.8, breath: 'exhale', cue: 'Curl up and turn right, reaching the left hand toward the right foot.', w: 1 },
    { id: 'holdL', label: 'Squeeze', end: 4.1, breath: 'hold', cue: 'Squeeze the waist at the top.', w: 1 },
    { id: 'lowerL', label: 'Lower', end: 5.0, breath: 'inhale', cue: 'Lower and keep alternating.', w: 0.15 },
  ],
  mistakes: [['Pulling with the neck', 'Lead with the shoulder, chin off the chest.'], ['Legs falling off the wall', 'Keep the heels resting on the wall, legs straight.'], ['Only the arm moves', 'Turn the ribcage toward the foot.'], ['Hips sliding away from the wall', 'Stay close; the low back stays on the mat.']],
  kin: [['Trunk curl', 'Shoulder blades curl off the mat (clinical opinion)', ['escamilla2006']], ['Trunk rotation', 'About 15-25 degrees toward the opposite foot (clinical opinion)', []], ['Legs', 'Straight up the wall, hips about 90 degrees (clinical opinion)', []], ['Hand reach', 'Hand reaches up toward the opposite foot (clinical opinion)', []], ['Tempo', 'About 1 s up and 1 s down per side (clinical opinion)', []]],
  safety: { cautions: ['Tight hamstrings: move the hips a little away from the wall and bend the knees slightly.', 'Neck strain: smaller curl.'], modify: ['Hips further from the wall, knees soft.'], regressions: ['Crunch with the feet on the floor.'], progressions: ['Pause at the top.', 'Hold a light plate.'] },
  act: Object.assign({ core: [0.08, 0.5] }, F7.act2({ obliques: [0.06, 0.55], ant_deltoid: [0.03, 0.25], serratus: [0.03, 0.25], hip_flexors: [0.05, 0.1], hamstrings: [0.02, 0.05] })),
  cite: ['escamilla2006'],
  props: [F.MAT],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.6, label: 'Right hand reaches toward the left foot' }],
  checks: { stillJoints: ['pelvis'], plantedContacts: [] },
});
const B = C.lie({ kneeFlex: 0, headRest: 'floor' });
let lie = clone(B.pose);
const NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
for (const s of ['r', 'l']) lie = F.legThigh(lie, s, { thigh: 88, knee: 2, dorsi: -8, abd: 1 });
// arms resting on the mat about 50 degrees out from the body (clear of the wall): planted hand contacts; the reaching arm
// is released (weight 0) and channel-driven
const HC = C.handContacts();
const HT = C.handTargets(lie, { abd: 50, wristY: 2.4 });
lie = C.plantHands(lie, HT, HC);
const W0 = L.fk(lie);
// wall plane at the backs of the legs (the hamstrings and calves face +X with the legs up)
const legBack = Math.max(...['calf_r', 'calf_l', 'thigh_r', 'thigh_l', 'foot_r', 'foot_l', 'shank_r', 'shank_l'].map((id) => require('./families/b5-cablepull').extreme(W0, id, [1, 0, 0])[0]));
const WALL = { id: 'wall', kind: 'wall', center: [r1(legBack + 5.1), 0, 0], size: [10, 150, 150] };
const SPL = { spine_l5: 0.15, spine_t12: 0.45, spine_t6: 0.4 };
function key(u, { hand = 10 } = {}) {
  const p = C.spine(clone(lie), lie, { l5: 3 * u, t12: 18 * u, t6: 15 * u });
  for (const j in SPL) p.ch[j].rot = r1(-20 * u * SPL[j]);
  C.neck(p, NECK0 + (30 - NECK0) * u);
  p.ch.neck_c7.rot = r1(-6 * u); p.ch.head_c1.rot = r1(-4 * u);
  if (u < 0.01) return p;
  const pl = C.fitArm(p, 'l', HT.l, HC); for (const j of ['shoulder_l', 'elbow_l', 'wrist_l']) p.ch[j] = pl.ch[j];
  p.ik = { arm_r: { target: HT.r.slice(), weight: 0 }, arm_l: { target: HT.l.slice(), weight: 1 } };
  p.ch.sc_r = { protract: r1(4 + 16 * u), elevate: 6 };
  const W = L.fk(p), S = W.shoulder_r.p, toe = [W.toe_l.p[0], W.toe_l.p[1], W.toe_l.p[2] * +(process.env.ZF || 0.5)], dir = V.norm(V.sub(toe, S));
  const wrist = V.add(S, V.scale(dir, Math.min(L.reach(4), V.len(V.sub(toe, S)) - hand) * Math.min(1, 0.35 + 0.65 * u)));
  const q = L.armToTarget(p, wrist, { wrist: { pron: 0, flex: 0, dev: 0 }, guess: [90, 110, 0], flex: 4 }); q.ik = clone(p.ik); return q;
}
const right = key(1), rightH = key(1.04), mid = key(0.5), q1 = key(0.25), q3 = key(0.75);
const poses = { rest: lie, q1R: q1, midR: mid, q3R: q3, right, rightH, q1L: F.mirrorPose(q1), midL: F.mirrorPose(mid), q3L: F.mirrorPose(q3), left: F.mirrorPose(right), leftH: F.mirrorPose(rightH) };
const keyframes = F.byPhases(meta, 'rest', [['setup', 'rest'], ['reachR', 'right', 'q1R', 'midR', 'q3R'], ['holdR', 'rightH'], ['lowerR', 'rest', 'q3R', 'midR', 'q1R'], ['reachL', 'left', 'q1L', 'midL', 'q3L'], ['holdL', 'leftH'], ['lowerL', 'rest', 'q3L', 'midL', 'q1L']]);
const ex = C.buildModule(meta, poses, keyframes, HC);
ex.props = [clone(F.MAT), WALL];
const pk = Math.max(...Object.values(poses).map((p) => p.ch.hip_r.flex));
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(pk - 4), max: Math.ceil(pk + 4) };
let wallPen = -1e9; const tl = L.R.buildTimeline(ex);
for (let i = 0; i <= 200; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 200) * ex.timeline.duration), HC); wallPen = Math.max(wallPen, ...L.rig.shapes.map((s) => require('./families/hips').frontOf(W, s.id))) ; }
const G20 = require('./families/b6-20');
const gapsArm = G20.shapeGap(L.fk(right), ['hand_r', 'forearm_r'], ['head', 'jaw', 'nose', 'chest', 'pecs_l', 'thigh_l', 'thigh_r']);
const rep = C.scan(ex, {});
const Wt = L.fk(right), set = F.setKin(ex), d = F.deg;
set('Trunk curl', 'Head and shoulders on the mat', `Upper trunk ${d(C.upperFromFloor(Wt))} from the floor`);
set('Trunk rotation', '0°', '≈20° toward the opposite foot (thoracic and lumbar segments)');
set('Legs', `Hip ${d(lie.ch.hip_r.flex)}, knees straight, heels on the wall`, 'Unchanged');
set('Hand reach', 'Arms out to the sides on the mat', `Hand ${r1(V.len(V.sub(Wt.handtip_r.p, Wt.toe_l.p)))} cm short of the toes at the top (the straight legs keep the toes out of reach)`);
set('Tempo', 'Rest 0.6 s', '1 s up, 0.3 s squeeze, 0.9 s down per side');
F.finish(meta.exercise.name, ex, rep, [wallPen - (legBack + 0.1) > 0.5 && `body into the wall ${r1(wallPen)}`, gapsArm.d < -1 && `arm into the body ${JSON.stringify(gapsArm)}`]);
console.log('  wall', WALL.center[0], 'pen', r1(wallPen), 'arm gap', JSON.stringify(gapsArm));
