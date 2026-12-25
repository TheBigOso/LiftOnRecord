// Tabletop Reach and Crunch:
// supine on a mat, legs in tabletop (thighs vertical, knees bent about 90 degrees, shins level), arms
// stretched overhead just above the mat. Sweep the arms up and forward while curling the head and shoulder blades off the
// mat, reaching the hands past the outside of the knees; pause, then lower and return the arms overhead. The pelvis and
// legs stay still. Built from author-vertical-sit-up.js (core-a lying base and setters, b7-38 armTo).
const K = require('./families/b8-24');
const { L, V, r1, clone, both } = K;
const F = K.F38, CA = F.CA;
const ID = 'tabletop-reach-and-crunch';
const meta = K.meta({
  id: ID, name: 'Tabletop Reach and Crunch', url: '',
  aliases: ['Tabletop crunch with overhead reach', 'Legs-up reach-through crunch', '90-90 reach crunch'], bodyPart: 'Waist (rectus abdominis)', secondary: ['Hips (hip flexors)', 'Shoulders'], equipment: ['Body weight', 'Exercise mat'],
  mechanics: 'Isolation (trunk flexion with an arm sweep, legs held in tabletop)', side: 'bilateral', cam: 'threeQuarter', camPresets: { threeQuarter: { yaw: 40, pitch: 16, label: '3/4' } },
  muscles: { target: ['core'], synergist: both('obliques', 'hip_flexors'), stabilizer: both('ant_deltoid', 'lats') },
  act: { core: [0.2, 0.8], obliques: [0.12, 0.45], hip_flexors: [0.25, 0.35], ant_deltoid: [0.08, 0.2], lats: [0.08, 0.15] },
  notes: { core: 'Rectus abdominis curls the head and shoulder blades off the mat and holds the pelvis with the legs up (Escamilla 2006).', obliques: 'Help the curl.', hip_flexors: 'Hold the legs in tabletop (Andersson 1997).', ant_deltoid: 'Sweeps the straight arms up and forward.', lats: 'Control the arms overhead.' },
  breathing: { pattern: 'Breathe out as you sweep and curl, breathe in as you lower and reach back overhead.', cadence: 'About 1 s up, 0.4 s pause, 1.2 s down' },
  rx: { reps: '10-20', tempo: '1-0-2-0', progression: 'Slower lowering, then hold a light ball in the hands' },
  phases: [
    { id: 'setup', label: 'Tabletop, arms overhead', end: 0.6, cue: 'Lie on your back, legs in tabletop, arms stretched overhead just above the mat.', w: 0.2 },
    { id: 'up', label: 'Reach and crunch', end: 1.6, breath: 'exhale', cue: 'Sweep the arms forward and curl the head and shoulder blades up, reaching past the outside of the knees.', w: 0.85 },
    { id: 'pause', label: 'Pause', end: 2.0, breath: 'hold', cue: 'Pause; knees stay over the hips.', w: 0.9 },
    { id: 'down', label: 'Lower and reach back', end: 3.2, breath: 'inhale', cue: 'Lower slowly and take the arms back overhead.', w: 0.3 },
    { id: 'rest', label: 'Reset', end: 3.8, cue: 'Low back stays on the mat; repeat.', w: 0.2 },
  ],
  mistakes: [['Knees drifting toward the chest', 'Keep the knees stacked over the hips.'], ['Arching the back as the arms go overhead', 'Ribs down; only go as far back as you can keep the low back down.'], ['Pulling with the neck', 'Lead with the chest.'], ['Swinging the arms to get up', 'Sweep smoothly; the abs do the curl.']],
  kin: [['Legs', 'Tabletop: thighs vertical, knees about 90 degrees (clinical opinion)'], ['Upper trunk curl', 'Shoulder blades off the mat (crunch range; Escamilla 2006)', ['escamilla2006']], ['Arms', 'From overhead to reaching past the knees (from the exercise name)'], ['Tempo', 'About 1 s up, 1.2 s down (clinical opinion)']],
  sources: ['escamilla2006', 'andersson1997', 'mcgill1998'],
  safety: { cautions: ['Low back or disc problems: repeated trunk flexion is not for everyone (McGill 1998).', 'Shoulder pain overhead: start the arms pointing up instead of overhead.'], modify: ['Feet on the floor.', 'Arms start pointing up.'], regressions: ['Crunch with the feet down.'], progressions: ['Hold a light medicine ball.', 'Straighten the legs.'] },
});
const B = CA.lie({ kneeFlex: 0, headRest: 'floor' });
const up = CA.setLegs(B.pose, { deg: 90, knee: 3, dorsi: -15, abd: -2 });
const lie = clone(up); for (const s of ['r', 'l']) { lie.ch[`knee_${s}`] = { flex: 90 }; lie.ch[`ankle_${s}`] = { dorsi: -15 }; }
const NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
// arm direction blends from overhead (along the mat past the head, a few cm up) through vertical to past the knees
function arms(p, a, prev) {
  let q = p; const W = L.fk(q);
  for (const s of ['r', 'l']) {
    const Sh = W[`shoulder_${s}`].p, sg = s === 'r' ? 1 : -1;
    const knee = W[`knee_${s}`].p, past = [knee[0] + 6, knee[1] + 2, sg * 16];
    const over = V.norm([-1, 0.16, sg * 0.12]), vert = V.norm([0, 1, sg * 0.06]), reach = V.norm(V.sub(past, Sh));
    const dir = a < 0.5 ? V.norm(V.add(V.scale(over, 1 - 2 * a), V.scale(vert, 2 * a))) : V.norm(V.add(V.scale(vert, 2 - 2 * a), V.scale(reach, 2 * a - 1)));
    q = F.armTo(q, s, V.add(Sh, V.scale(dir, L.reach(8))), { elbow: 8, wrist: { pron: 0, flex: 0, dev: 0 }, ref: prev ? F.armOf(prev, s) : null, refW: 0.004, guess: [{ plane: 90, elev: 170, axial: 0, elbow: 8 }, { plane: 90, elev: 90, axial: 0, elbow: 8 }, { plane: 70, elev: 40, axial: 0, elbow: 8 }] }); delete q.__cost;
  }
  return q;
}
function curl(k, prev) { const p = CA.spine(clone(lie), lie, { l5: k.l5, t12: k.t12, t6: k.t6 }); CA.neck(p, k.neck == null ? NECK0 : k.neck); return arms(p, k.a, prev); }
const KEYS = [
  { name: 'lie', l5: 0, t12: 0, t6: 0, neck: null, a: 0 },
  { name: 'sweep', l5: 0, t12: 2, t6: 3, neck: 8, a: 0.35 },
  { name: 'peel', l5: 0.5, t12: 9, t6: 11, neck: 22, a: 0.65 },
  { name: 'top', l5: 2, t12: 21, t6: 17, neck: 30, a: 1 },
  { name: 'topHold', l5: 2.5, t12: 22, t6: 17.5, neck: 30, a: 1.02 },
  { name: 'down', l5: 0.5, t12: 6, t6: 8, neck: 20, a: 0.6 },
  { name: 'back', l5: 0, t12: 1, t6: 2, neck: 6, a: 0.3 },
];
const poses = {}; let prev = null;
for (const k of KEYS) { poses[k.name] = curl(k, prev); prev = poses[k.name]; }
const ph = F.phaseEnds(meta);
const keyframes = [[0, 'lie'], [ph.setup, 'lie'], [ph.setup + 0.3, 'sweep'], [ph.setup + 0.6, 'peel'], [ph.up, 'top'], [ph.pause, 'topHold'], [ph.pause + 0.5, 'down'], [ph.pause + 0.9, 'back'], [ph.down, 'lie'], [ph.rest, 'lie']].map(([t, pose]) => ({ t: +t.toFixed(3), pose }));
const ex = CA.buildModule(meta, poses, keyframes, []);
ex.props = [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [200, 0.6, 70] }];
const Wl = L.fk(poses.lie), Wt = L.fk(poses.topHold);
const set = F.H.setKin(ex);
set('Legs', 'setup', `Thighs ${K.deg(CA.thighFromFloor(Wl, 'r'))} from the floor, knees ${K.deg(CA.kneeOf(Wl, 'r'))}`); set('Legs', 'peak', 'Unchanged (pelvis and legs still)');
set('Upper trunk curl', 'setup', K.deg(CA.upperFromFloor(Wl))); set('Upper trunk curl', 'peak', `${K.deg(CA.upperFromFloor(Wt))} (C7 up ${r1(Wt.neck_c7.p[1] - Wl.neck_c7.p[1])} cm)`);
set('Arms', 'setup', `Overhead, wrists ${Math.round(Wl.wrist_r.p[1])} cm above the mat`); set('Arms', 'peak', `Wrists ${Math.round(Wt.wrist_r.p[0] - Wt.knee_r.p[0])} cm past the knees, outside the thighs`);
set('Tempo', 'setup', '0.6 s set'); set('Tempo', 'peak', '1 s up, 0.4 s pause, 1.2 s down');
K.done(ex, ID, { measure: 'trunkFlexion', fns: { handLeg: (W) => Math.min(...['r', 'l'].map((s) => V.len(V.sub(W[`wrist_${s}`].p, W[`knee_${s}`].p)))) } });
console.log('  hip', JSON.stringify(lie.ch.hip_r), 'thigh', CA.thighFromFloor(Wl, 'r').toFixed(1), 'wrist top', Wt.wrist_r.p.map(r1), 'knee', Wt.knee_r.p.map(r1), 'wrist lie', Wl.wrist_r.p.map(r1));
