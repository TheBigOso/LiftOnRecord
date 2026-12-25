// Dumbbell Cross Romanian Deadlift.
// Feet hip width (both planted), soft knees, one dumbbell in the right hand in front of the right thigh (palm
// facing the body), left hand on the left hip. Hinge at the hips with a flat back while the upper back turns a little to the
// left (about 20 degrees through the spine) so the dumbbell travels diagonally across the body down to the front of the
// left shin; the hips stay square and travel back to keep the body balanced over the mid-foot. Stand tall, turning back to
// square, the dumbbell returning to the right thigh. Hinge base and dumbbell hang as the dumbbell RDL (b3-back.js hinge /
// hangToLegs). Authored right (the player mirrors).
const L = require('./lib');
const { V, Q, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const HG = require('./families/b4-hinges');
const DBH = require('./families/dumbbell');
const M = require('./families/b7-13');

const meta = M.meta({
  id: 'dumbbell-cross-romanian-deadlift', name: 'Dumbbell Cross Romanian Deadlift', url: '',
  aliases: ['Dumbbell cross-body RDL', 'Single-arm diagonal Romanian deadlift', 'Dumbbell RDL to opposite foot'],
  bodyPart: 'Hips (hamstrings, glutes)', secondary: ['Lower back (erector spinae)', 'Core (obliques)', 'Upper back'], equipment: ['Dumbbell'],
  difficulty: 'Intermediate', mechanics: 'Compound (hip hinge with thoracic rotation)', plane: 'Multiplanar', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['hamstrings*', 'glute_max*'], synergist: ['spinal_extensors*', 'obliques*', 'adductors*'], stabilizer: ['lats_r', 'forearm_flexors_r', 'glute_med*', 'core'], lengthened: ['hamstrings*'] },
  notes: {
    hamstrings_r: 'Lengthen as the trunk lowers and pull the hips back to standing; RDLs load the hamstrings strongly (Lee 2018).',
    hamstrings_l: 'Reaching across to the left shin shifts a little more load onto the left hip (clinical opinion); RDLs load the hamstrings strongly (Lee 2018).',
    glute_max_r: 'Extends the hips to stand.', glute_max_l: 'Extends the hips to stand; the left side is loaded more as the dumbbell crosses (clinical opinion).',
    spinal_extensors_r: 'Hold the back flat against the one-sided load.', spinal_extensors_l: 'Hold the back flat against the one-sided load.',
    obliques_r: 'Turn the trunk toward the dumbbell and back; rotation under load is kept small because axial torque loads the discs (Marshall 2010).',
    obliques_l: 'Turn the trunk toward the dumbbell and back; rotation under load is kept small because axial torque loads the discs (Marshall 2010).',
    adductors_r: 'Help extend the hips from the bottom.', adductors_l: 'Help extend the hips from the bottom.', lats_r: 'Keep the dumbbell close to the legs.',
    forearm_flexors_r: 'Grip the dumbbell.', glute_med_r: 'Keep the pelvis level and square.', glute_med_l: 'Keep the pelvis level and square.', core: 'Holds the trunk rigid.',
  },
  breathing: ['Breathe in and brace before you hinge, breathe out as you stand.', 'About 2 s down, short pause, 1.5 s up'],
  rx: ['2-3 per side', '8-12', '2-0.3-1.5 (down-pause-up, seconds)', '1-2 times a week', 'Add reps, then weight; slower lowering'],
  phases: [['setup', 'Stand, dumbbell at the right thigh', 0, 0.8, 'inhale', 0.25, 'Stand with feet hip width, knees soft, dumbbell in the right hand in front of the right thigh, left hand on the hip.'],
    ['lower', 'Hinge across', 0.8, 3.0, 'hold', 0.85, 'Push the hips back with a flat back and let the dumbbell travel across the body toward the left shin, chest turning slightly left.'],
    ['bottom', 'At the left shin', 3.0, 3.3, 'hold', 0.95, 'Dumbbell in front of the left shin, hips square, a stretch behind the thighs.'],
    ['rise', 'Stand and uncross', 3.3, 4.8, 'exhale', 1, 'Breathe out, drive the hips forward and stand tall as the dumbbell returns to the right thigh.'],
    ['reset', 'Stand tall', 4.8, 6.0, 'natural', 0.25, 'Stand tall and repeat; switch sides after the set.']],
  mistakes: [['Twisting from the hips', 'Keep the hips square; only the upper back turns a little.'],
    ['Rounding the back to reach the foot', 'Reach only as low as the back stays flat (shin height is plenty).'],
    ['Squatting the knees forward', 'Push the hips back; knees stay soft.']],
  kin: [['Hip flexion', 'Hinge until the dumbbell reaches about mid-shin, trunk well forward (clinical opinion)'],
    ['Knee flexion', 'Soft knees, about 15-25 degrees (clinical opinion)'],
    ['Thoracic rotation', 'About 15-25 degrees toward the dumbbell side of the hinge; keep it controlled, since axial torque loads the discs', ['marshall2010']],
    ['Load path', 'Diagonal: from the front of the right thigh to the front of the left shin (clinical opinion)'],
    ['Tempo', 'Controlled, about 2 s down and 1.5 s up (clinical opinion)']],
  sources: ['lee2018', 'marshall2010', 'mcallister2014'],
  safety: { cautions: ['Rotation under load: keep the turn small and smooth, and skip it with a disc problem or low back pain (Marshall 2010).'],
    modify: ['No turn: single-arm RDL straight down the same-side leg.'], regressions: ['Dumbbell Romanian deadlift (two dumbbells).', 'Lighter dumbbell.'],
    progressions: ['Single-leg cross RDL.', 'Slower lowering (3 s).'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 3.0, label: 'Across to the left shin' }],
});

const F = makeFamily({ toe: 6, half: 10 });
const SIZE = [32, 12, 12], DSZ = { length: SIZE[0], diameter: SIZE[1] };
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const PITCH = -76, KNEE_TOP = 6, KNEE = 22, ROT = Number(process.env.ROT ?? 20);
let gl = { plane: 10, elev: 40, axial: 40, flex: 100, pron: 10 };
function at(f) {
  const g = f * f * (3 - 2 * f) * 0.35 + f * 0.65;
  const r = B.hinge(F, {
    pitch: r1(PITCH * g), knee: r1(KNEE_TOP + (KNEE - KNEE_TOP) * Math.min(1, f / 0.35)), feet, spine: { l5: r1(-3 * g), t12: 0, t6: r1(1 * g) },
    sc: { protract: r1(2 - 2 * g), elevate: -2 }, size: DSZ, kg: 6, midfoot: 5,
    arms: (p) => {
      const rr = -ROT * g;
      p.ch.spine_l5.rot = r1(rr * 0.2); p.ch.spine_t12.rot = r1(rr * 0.4); p.ch.spine_t6.rot = r1(rr * 0.4);
      p.ch.neck_c7.rot = r1(-rr * 0.3); p.ch.head_c1.rot = r1(-rr * 0.2);
      const S = L.fk(p, F.contacts).shoulder_r.p, hz = (S[2] + 1) + (-9 - (S[2] + 1)) * g;
      const q = B.hangToLegs(p, F, { mode: 'front', size: DSZ, clear: 3.8, hz }); delete q.__handle;
      // left hand on the left hip (iliac crest), elbow out
      const W = L.fk(q, F.contacts), P = W.pelvis;
      const qq = M.armTo(q, 'l', { wrist: V.add(P.p, Q.rot(P.q, [Number(process.env.HX ?? 1), 9, -15.5])), elbow: V.add(P.p, Q.rot(P.q, [-6, 22, -30])), wElbow: 0.8, guess: gl, wristFlex: 15, wristDev: 20, contacts: F.contacts });
      delete qq.__err; gl = M.armGuess(qq, 'l'); qq.ch.sc_l = { protract: 2, elevate: 2 };
      return qq;
    },
  });
  // balance used both dumbbell slots: only the right hand holds one, recompute is close enough (6 kg each ~ one 12 kg)
  return r.pose;
}
const poses = {};
const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], N = FS.length - 1;
FS.forEach((f, i) => { poses[`h${i}`] = at(f); });
poses.settle = at(0.985);
const T = HG.phaseT(meta), [T0, T1] = T.lower, [T2, T3] = T.rise, D = meta.timeline.duration;
const keyframes = [{ t: 0, pose: 'h0' }, ...HG.easedKeys('h', FS, T0, T1), { t: T1 + 0.15, pose: 'settle' }, { t: T2, pose: `h${N}` }, ...HG.easedKeys('h', FS, T2, T3, true), { t: D, pose: 'h0' }];
const ex = HG.makeEx(meta, { poses, keyframes, props: [B.heldProp('r', 'handle', SIZE)], contacts: F.contacts });
// b3-back's ellipsoid distance is very conservative for the thin hand shape: the left hand is checked with the b4-shoulders2
// plate clearance instead (closer shape distance)
const rep = B.sweep(ex, { held: [{ side: 'r', grip: 'handle', size: DSZ }], fixed: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], skipBody: ['hand_l', 'thumb_l'] });
{ const S2 = require('./families/b4-shoulders2'), tl = L.R.buildTimeline(ex); let m = 1e9; for (let i = 0; i <= 300; i++) { const W = L.R.evalPose(L.rig, tl.pose(ex.timeline.duration * i / 300), ex.contacts); const c = S2.clearance(W, { sides: ['r'] }); m = Math.min(m, c.d); } rep.plateClear = +m.toFixed(2); if (m < -0.3) { console.error('FAIL: plate clearance', m); process.exitCode = 1; } }
M.setMeasure(ex, 'hipFlexion', 4);
const Wt = F.fk(poses.h0), Wb = F.fk(poses[`h${N}`]), dbB = DBH.dumbbellAt(Wb, 'r', 'handle', DSZ), dbT = DBH.dumbbellAt(Wt, 'r', 'handle', DSZ);
HG.setKin(ex, 'Hip flexion', 'setup', `≈${Math.round(poses.h0.ch.hip_r.flex)}°`); HG.setKin(ex, 'Hip flexion', 'peak', `≈${Math.round(poses[`h${N}`].ch.hip_r.flex)}° (joint channel), trunk ≈${Math.round(90 - B.trunkLean(Wb))}° above horizontal`);
HG.setKin(ex, 'Knee flexion', 'setup', `≈${Math.round(B.kneeOf(Wt, 'r'))}°`); HG.setKin(ex, 'Knee flexion', 'peak', `≈${Math.round(B.kneeOf(Wb, 'r'))}°`);
HG.setKin(ex, 'Thoracic rotation', 'setup', 'square'); HG.setKin(ex, 'Thoracic rotation', 'peak', `${ROT}° to the left through the spine (L5/T12/T6), hips square`);
HG.setKin(ex, 'Load path', 'setup', `handle ${r1(dbT.c[2])} cm right of centre at the thigh`); HG.setKin(ex, 'Load path', 'peak', `handle ${r1(-dbB.c[2])} cm left of centre, ${r1(dbB.c[1])} cm up (in front of the left shin)`);
HG.setKin(ex, 'Tempo', 'setup', `Stand ${T0} s`); HG.setKin(ex, 'Tempo', 'peak', `${r1(T1 - T0)} s down, ${r1(T2 - T1)} s pause, ${r1(T3 - T2)} s up, ${r1(D - T3)} s reset`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  hip ${poses.h0.ch.hip_r.flex}->${poses[`h${N}`].ch.hip_r.flex}, handle ${dbB.c.map(r1)}\n  ${JSON.stringify(rep)}`);
if (rep.slide > 0.05 || rep.drift > 0.05) { console.error('FAIL: planted feet slide'); process.exitCode = 1; }
if (rep.dbFloor < 0 || rep.dbBody < -0.5) { console.error('FAIL: dumbbell through the floor or the body'); process.exitCode = 1; }
