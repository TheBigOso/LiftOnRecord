// Lying 90 Degrees Leg Tap Crunch:
// supine on a mat with the legs held in tabletop (hips and knees bent about 90 degrees, shins level), arms long by the
// sides with the hands just off the mat. Curl the head, shoulders and shoulder blades off the mat and reach both hands up
// to tap the outer front of the shins just below the knees; lower slowly, shoulder blades first, head last. The legs hold the
// tabletop the whole time. Bilateral. Built on core-a / b4-core2 (supine lie, spine curl) and b6-17 armReach (as
// author-knee-touch-crunch.js), legs held in channels (no leg contacts).
const L = require('./lib');
const { V, r1, clone } = L;
const CA = require('./families/core-a');
const M = require('./families/b4-core2');
const F6 = require('./families/b6-17');
const F = require('./families/b7-22');

const ID = 'lying-90-degrees-leg-tap-crunch';
const meta = F.meta({
  id: ID, name: 'Lying 90 Degrees Leg Tap Crunch', url: '',
  aliases: ['Tabletop crunch with shin tap', '90-90 crunch leg tap', 'Legs-up crunch reach to shins'], bodyPart: 'Waist (rectus abdominis)', secondary: ['Obliques', 'Hip flexors'],
  equipment: ['Body weight', 'Exercise mat'], difficulty: 'Beginner', mechanics: 'Isolation (trunk flexion with an isometric tabletop hold)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: ['core'], synergist: F.both('obliques', 'hip_flexors'), stabilizer: F.both('quads', 'ant_deltoid'), lengthened: [] },
  notes: Object.assign({ core: 'Rectus abdominis curls the ribs toward the pelvis (Escamilla 2016) and holds the pelvis with the legs up (clinical opinion).' }, F.notes2({ obliques: 'Assist trunk flexion (Escamilla 2016).', hip_flexors: 'Hold the thighs vertical in tabletop (clinical opinion).', quads: 'Hold the knees at 90 degrees (clinical opinion).', ant_deltoid: 'Lifts the arms toward the shins (clinical opinion).' })),
  breathing: { pattern: 'Breathe out as you curl up and tap, breathe in as you lower.', cadence: 'About 1 s up, 1.6 s down' },
  rx: { sets: '2-4', reps: '12-20', tempo: '1-0.5-1.5-0', rest: '30-60 s', load: 'Bodyweight', progression: 'Slower lowering, then hold a light plate' },
  phases: [
    { id: 'setup', label: 'Tabletop', end: 0.8, cue: 'Lie on your back, legs up in tabletop (hips and knees at 90 degrees), arms long by the sides.', w: 0.35 },
    { id: 'curl', label: 'Curl and reach', end: 1.8, breath: 'exhale', cue: 'Curl the head and shoulders up and reach both hands to the shins.', w: 1 },
    { id: 'tap', label: 'Tap', end: 2.3, breath: 'hold', cue: 'Tap the shins just below the knees.', w: 1 },
    { id: 'lower', label: 'Lower', end: 3.9, breath: 'inhale', cue: 'Lower slowly, shoulder blades first, head last.', w: 0.45 },
    { id: 'reset', label: 'Reset', end: 4.6, cue: 'Legs stay in tabletop; go again.', w: 0.35 },
  ],
  mistakes: [['Legs drifting away', 'Keep the knees over the hips and the shins level.'], ['Pulling with the neck', 'Lead with the chest; keep a fist of space under the chin.'], ['Swinging the arms up', 'Reach with control; the abs lift you.'], ['Low back arching', 'Keep the low back pressed into the mat.']],
  kin: [['Upper trunk (T12 to C7) from the floor', 'Head, shoulders and shoulder blades clear the mat (clinical opinion)', []], ['Lumbar flexion', 'Small: about 3 degrees in a crunch, cited by Escamilla 2016', ['escamilla2016']], ['Hands', 'Fingertips reach the shins just below the knees (from the exercise name)', []], ['Hip and knee', 'Tabletop: hips and knees about 90 degrees, held (clinical opinion)', []], ['Tempo', 'Controlled, about 1 s up and 1.5 s down (clinical opinion)', []]],
  safety: Object.assign({ cautions: ['Neck strain: rest the head between reps or support it with one hand (clinical opinion).', 'Low-back pain with the legs up: put the feet on the floor (clinical opinion).'] }, { modify: ['Feet on the floor, knees bent.'], regressions: ['Knee touch crunch.'], progressions: ['Reach to the ankles.', 'Hold a light plate.'] }),
  act: { core: [0.15, 0.6], ...F.act2({ obliques: [0.1, 0.35], hip_flexors: [0.25, 0.3], quads: [0.1, 0.12], ant_deltoid: [0.05, 0.2] }) },
  cite: ['escamilla2016'],
  guides: [],
  checks: { stillJoints: ['pelvis', 'hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l'] },
});
meta.props = [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [180, 0.6, 62] }];
require('fs').writeFileSync(require('path').join(__dirname, `meta/${ID}.json`), JSON.stringify(require('./clean-meta')(meta), null, 1));

const lie0 = M.lie({ kneeFlex: 90, headRest: 'floor' });
const lie = clone(lie0); delete lie.ik;
// tabletop: thighs vertical, knees 90
const thighUp = (p) => CA.thighFromFloor(L.fk(p));
{ let a = 40, b = 140; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; for (const s of ['r', 'l']) { lie.ch[`hip_${s}`] = { flex: m, abd: 2, rot: 0 }; lie.ch[`knee_${s}`] = { flex: 90 }; lie.ch[`ankle_${s}`] = { dorsi: -10 }; } if (thighUp(lie) < 90) a = m; else b = m; }
  for (const s of ['r', 'l']) lie.ch[`hip_${s}`].flex = r1((a + b) / 2); }
const NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
// point on the outer front of the right shin at fraction u from knee to ankle (hands come up beside the legs)
function shinPt(W, u) {
  const k = W.knee_r.p, a = W.ankle_r.p, ax = V.norm(V.sub(a, k));
  const n = V.norm(V.add(V.sub([0, 1, 0], V.scale(ax, ax[1])), [0, 0, +(process.env.SN || 3)])), base = V.add(k, V.scale(V.sub(a, k), u));
  const up = F6.surfaceUp(W, base, n, ['shank_r', 'calf_r'].filter((id) => L.rig.shapes.some((s) => s.id === id)), 0.8);
  return { p: V.add(base, V.scale(n, up)), ax, n };
}
const Wl0 = L.fk(lie);
const SIDE = [r1(Wl0.hip_r.p[0] - 6), 3.5, r1(Wl0.hip_r.p[2] + 10)];
function curl(k, ref) {
  const p = CA.spine(clone(lie), lie, { l5: k.l5, t12: k.t12, t6: k.t6 });
  CA.neck(p, k.neck == null ? NECK0 : k.neck);
  const W = L.fk(p);
  let q;
  if (k.u == null) q = F6.armReach(p, 'r', { wrist: V.add(SIDE, k.off || [0, 0, 0]), palm: [0, -1, 0], palmW: 0.4, elbow: 8, floor: 0.5, guess: ref, ref });
  else { const T = shinPt(W, k.u); q = F6.armReach(p, 'r', { tip: V.add(T.p, V.scale(T.n, k.gap ?? 0.5)), palm: V.scale(T.n, -1), palmW: 0.5, elbow: k.elbow ?? 8, elbowW: 0.05, floor: 0.5, guess: ref, ref, protract: k.pro ?? 0 }); }
  delete q.__cost;
  return F6.mirrorArm(q);
}
const KEYS = {
  lie: { l5: 0, t12: 0, t6: 0, neck: null },
  peel: { l5: 0.5, t12: 8, t6: 10, neck: 22, off: [4,38,8] },
  top: { l5: 2, t12: 20, t6: 17, neck: 28, u: +(process.env.SU || 0.2), pro: 12 },
  topHold: { l5: 2.5, t12: 21, t6: 17.5, neck: 28, u: +(process.env.SU || 0.2), gap: 0.3, pro: 13 },
  down: { l5: 0.5, t12: 5, t6: 7, neck: 18, off: [2, 30, 8] },
};
const poses = {}; let prev = null;
for (const n of ['top', 'topHold', 'peel', 'down', 'lie']) { poses[n] = curl(KEYS[n], prev); prev = F6.armOf(poses[n], 'r'); }
const keyframes = F.kf([['lie', 0], ['lie', 0.8], ['peel', 1.25], ['top', 1.8], ['topHold', 2.3], ['down', 3.3], ['lie', 3.9], ['lie', 4.6]]);
const ex = CA.buildModule(meta, poses, keyframes, []);
F.setMeasure(ex, 'hipFlexion', 3);
const shinGap = (W) => Math.min(...['shank_r', 'calf_r'].filter((id) => L.rig.shapes.some((s) => s.id === id)).map((id) => Math.min(F6.gapTo(W, id, W.handtip_r.p), F6.gapTo(W, id, W.wrist_r.p))));
const rep = CA.scan(ex, { upper: (W) => CA.upperFromFloor(W), lowBack: (W) => CA.minOf(W, ['buttock_r', 'pelvis']), shinGap });
const Wl = L.fk(poses.lie), Wt = L.fk(poses.topHold), pk = poses.topHold, d = F.deg;
const tipShin = V.len(V.sub(Wt.handtip_r.p, shinPt(Wt, KEYS.topHold.u).p));
const set = (m, a, b) => { const k = ex.exercise.kinematics.find((x) => x.measure.startsWith(m)); k.setup = a; k.peak = b; };
set('Upper trunk', d(CA.upperFromFloor(Wl)), `${d(CA.upperFromFloor(Wt))} (C7 up ${r1(Wt.neck_c7.p[1] - Wl.neck_c7.p[1])} cm)`);
set('Lumbar flexion', `${d(lie.ch.spine_l5.flex)} (slight lordosis)`, `${d(pk.ch.spine_l5.flex)} (low back stays on the mat)`);
set('Hands', 'Arms long by the sides, hands just off the mat', `Fingertips ${r1(tipShin)} cm from the front of the shins below the knees`);
set('Hip and knee', `Hips ${d(lie.ch.hip_r.flex)}, knees ${d(CA.kneeOf(Wl, 'r'))}`, 'Held (legs do not move)');
set('Tempo', 'Tabletop 0.8 s', '1 s up, 0.5 s tap, 1.6 s down, 0.7 s reset');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} tipShin ${r1(tipShin)} measure ${JSON.stringify(ex.checks.measure)}`);
M.guard(ID, ex, rep, [rep.lowBack[1] - rep.lowBack[0] > 1.5 && 'low back lifts', tipShin > 4 && `fingertips ${r1(tipShin)} cm short of the shins`, rep.shinGap[0] < -1 && 'hand through the shin']);
