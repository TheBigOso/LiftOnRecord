// Lying Crunch Through Legs Abduction:
// supine on a mat with both legs straight up toward the ceiling and spread wide in a V
// (hips about 84 degrees flexed and about 28 degrees abducted, knees soft, still), arms reaching up. Curl the head and
// shoulder blades off the mat and reach both hands up through the gap between the legs, pause, lower with control. The
// pelvis and legs stay still; the curl is spine and neck flexion. Built from author-vertical-sit-up.js (core-a lying base
// and setters, b7-38 armTo).
const K = require('./families/b8-24');
const { L, V, r1, clone, both } = K;
const F = K.F38, CA = F.CA;
const ID = 'lying-crunch-through-legs-abduction';
const meta = K.meta({
  id: ID, name: 'Lying Crunch Through Legs Abduction', url: '',
  aliases: ['Legs-up V crunch, reach through', 'Straddle legs-up crunch', 'Wide-leg vertical crunch'], bodyPart: 'Waist (rectus abdominis)', secondary: ['Hips (hip flexors, abductors)'], equipment: ['Body weight', 'Exercise mat'],
  mechanics: 'Isolation (trunk flexion with the legs held up and apart)', side: 'bilateral', cam: 'threeQuarter',
  camPresets: { threeQuarter: { yaw: 40, pitch: 16, label: '3/4' }, front: { yaw: 90, pitch: 12, label: 'Front' } },
  muscles: { target: ['core'], synergist: both('obliques', 'hip_flexors'), stabilizer: both('glute_med', 'quads') },
  act: { core: [0.15, 0.8], obliques: [0.1, 0.45], hip_flexors: [0.2, 0.35], glute_med: [0.15, 0.3], quads: [0.1, 0.2] },
  notes: { core: 'Rectus abdominis curls the head and shoulder blades off the mat (Escamilla 2006 for crunch-type exercises).', obliques: 'Help the curl.', hip_flexors: 'Hold the legs up near vertical.', glute_med: 'Holds the legs spread apart.', quads: 'Keep the knees almost straight.' },
  breathing: { pattern: 'Breathe out as you curl and reach, breathe in as you lower.', cadence: 'About 1 s up, 0.5 s pause, 1.4 s down' },
  rx: { reps: '10-20', tempo: '1-1-2-0', progression: 'Slower lowering, then a pause of 2 s at the top' },
  phases: [
    { id: 'setup', label: 'Legs up and apart', end: 0.6, cue: 'Lie on your back, legs straight up and spread wide in a V, arms reaching up.', w: 0.12 },
    { id: 'up', label: 'Curl and reach through', end: 1.6, breath: 'exhale', cue: 'Curl the head and shoulder blades off the mat and reach both hands up through the gap between the legs.', w: 0.85 },
    { id: 'pause', label: 'Pause', end: 2.1, breath: 'hold', cue: 'Pause at the top; legs stay still and apart.', w: 0.9 },
    { id: 'down', label: 'Lower', end: 3.5, breath: 'inhale', cue: 'Lower the shoulders back to the mat with control.', w: 0.25 },
    { id: 'rest', label: 'Rest', end: 4.0, cue: 'Head down briefly, then repeat.', w: 0.12 },
  ],
  mistakes: [['Legs drifting toward the face or dropping', 'Keep the legs still, near vertical.'], ['Pulling with the neck', 'Lead with the chest; keep a fist-width between chin and chest.'], ['Legs closing as you curl', 'Hold the V the whole set.'], ['Dropping back down', 'Lower slowly.']],
  kin: [['Legs', 'Near vertical and spread in a V (from the exercise name)'], ['Upper trunk curl', 'Shoulder blades off the mat (crunch range; Escamilla 2006)', ['escamilla2006']], ['Reach', 'Hands up through the gap between the legs (from the exercise name)'], ['Tempo', 'About 1 s up, 1.4 s down (clinical opinion)']],
  sources: ['escamilla2006', 'andersson1997', 'mcgill1998'],
  safety: { cautions: ['Low back or disc problems: repeated trunk flexion is not for everyone; prefer anti-extension work (McGill 1998).', 'Tight hamstrings: bend the knees a little.'], modify: ['Knees bent.', 'Legs less wide.'], regressions: ['Crunch with the feet down.'], progressions: ['Longer pause at the top.', 'Hold a light plate.'] },
});
const B = CA.lie({ kneeFlex: 0, headRest: 'floor' });
const ABD = 28;
const lie = CA.setLegs(B.pose, { deg: 84, knee: 6, dorsi: -12, abd: ABD });
const NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
// arms: from pointing up to wrists through the gap between the legs (a little above the knees, near the midline)
function arms(p, frac, prev) {
  let q = p; const W = L.fk(q);
  const gap = V.scale(V.add(W.knee_r.p, W.knee_l.p), 0.5);
  for (const s of ['r', 'l']) {
    const Sh = W[`shoulder_${s}`].p, sg = s === 'r' ? 1 : -1;
    const tgt = [gap[0] - 4, gap[1] + 10, sg * 5];
    const dir = V.norm(V.add(V.scale([0, 1, 0], 1 - frac), V.scale(V.norm(V.sub(tgt, Sh)), frac)));
    q = F.armTo(q, s, V.add(Sh, V.scale(dir, L.reach(8))), { elbow: 8, wrist: { pron: 0, flex: 0, dev: 0 }, ref: prev ? F.armOf(prev, s) : null, refW: 0.005, guess: [{ plane: 90, elev: 90, axial: 0, elbow: 8 }] }); delete q.__cost;
  }
  return q;
}
function curl(k, prev) { const p = CA.spine(clone(lie), lie, { l5: k.l5, t12: k.t12, t6: k.t6 }); CA.neck(p, k.neck == null ? NECK0 : k.neck); return arms(p, k.reach, prev); }
const KEYS = [
  { name: 'lie', l5: 0, t12: 0, t6: 0, neck: null, reach: 0.1 },
  { name: 'peel', l5: 0.5, t12: 9, t6: 11, neck: 22, reach: 0.5 },
  { name: 'top', l5: 2, t12: 24, t6: 19, neck: 30, reach: 1 },
  { name: 'topHold', l5: 2.5, t12: 25, t6: 19.5, neck: 30, reach: 1 },
  { name: 'down', l5: 0.5, t12: 6, t6: 8, neck: 20, reach: 0.5 },
];
const poses = {}; let prev = null;
for (const k of KEYS) { poses[k.name] = curl(k, prev); prev = poses[k.name]; }
const ph = F.phaseEnds(meta);
const keyframes = [[0, 'lie'], [ph.setup, 'lie'], [ph.setup + 0.4, 'peel'], [ph.up, 'top'], [ph.pause, 'topHold'], [ph.pause + 0.8, 'down'], [ph.down, 'lie'], [ph.rest, 'lie']].map(([t, pose]) => ({ t: +t.toFixed(3), pose }));
const ex = CA.buildModule(meta, poses, keyframes, []);
ex.props = [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [190, 0.6, 70] }];
const Wl = L.fk(lie), Wt = L.fk(poses.topHold);
const set = F.H.setKin(ex);
set('Legs', 'setup', `${K.deg(CA.legFromFloor(Wl, 'r'))} from the floor, abducted ${K.deg(ABD)} each (ankles ${Math.round(V.len(V.sub(Wl.ankle_r.p, Wl.ankle_l.p)))} cm apart)`); set('Legs', 'peak', 'Unchanged (pelvis and legs still)');
set('Upper trunk curl', 'setup', K.deg(CA.upperFromFloor(Wl))); set('Upper trunk curl', 'peak', `${K.deg(CA.upperFromFloor(Wt))} (C7 up ${r1(Wt.neck_c7.p[1] - Wl.neck_c7.p[1])} cm)`);
set('Reach', 'setup', 'Arms pointing up'); set('Reach', 'peak', `Wrists ${Math.round(Wt.wrist_r.p[0] - Wt.knee_r.p[0] + 4)} cm short of the knee line, ${Math.round(Math.abs(Wt.wrist_r.p[2] - Wt.wrist_l.p[2]))} cm apart, between the legs`);
set('Tempo', 'setup', '0.6 s set'); set('Tempo', 'peak', '1 s up, 0.5 s pause, 1.4 s down');
K.done(ex, ID, { measure: 'trunkFlexion', fns: { legGap: (W) => Math.min(V.len(V.sub(W.wrist_r.p, W.knee_r.p)), V.len(V.sub(W.wrist_l.p, W.knee_l.p))) } });
console.log('  legs', JSON.stringify(lie.ch.hip_r), 'wrists', Wt.wrist_r.p.map(r1), 'knees', Wt.knee_r.p.map(r1));
