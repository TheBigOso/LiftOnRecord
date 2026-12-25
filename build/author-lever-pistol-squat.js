// Machine Pistol Squat: pistol (one-leg) squat on a
// plate-loaded lever squat machine (prop kind 'lever_machine', calf_raise preset re-fitted: a shoulder yoke on the end of a
// lever that pivots behind the athlete, handles at the front of the yoke). Standing on the right foot, yoke pads on the
// shoulders and hands on the handles, the left leg reaching straight out in front; sit down on one leg to a deep knee
// bend, then drive back up. The body motion is the authored double-rack kettlebell pistol squat (resampled densely); the
// pivot is fitted to the shoulder path and each key's root is shifted fore-aft over the planted foot so the yoke stays on
// its arc; the arms are re-solved onto the handles. Authored on the right leg. Family build/families/b8-06.js
// (leverFromObj, handsOnLever).
const L = require('./lib');
const F = require('./families/b8-06');
const ID = 'lever-pistol-squat';
F.meta({
  id: ID, name: 'Machine Pistol Squat', base: 'kettlebell-double-rack-pistol-squat', url: F.gv('videos', 22789, 'lever-pistol-squat'),
  aliases: ['Machine pistol squat', 'Lever single-leg squat (full depth)', 'Yoke-loaded pistol squat'], difficulty: 'Advanced',
  equipment: ['Plate-loaded lever squat machine (shoulder yoke with handles)', 'Weight plates'],
  cues: ['Step under the yoke, pads on the shoulders and hands on the handles; stand on the right foot with the left leg straight out in front.', 'Breathe in and sit down on one leg, knee tracking over the toes, free leg rising in front; the lever rides down with you.', 'Hold the bottom briefly with the buttocks near the heel and the yoke steady on the shoulders.', 'Breathe out and drive through the whole foot to stand on the same leg.', 'Stand tall, find your balance, go again; switch legs after the set.'],
  kin: [['Stance knee flexion', 'Deeper than a controlled single-leg squat (60-90 degrees in Muyor 2020); people squatted as low as possible in Lewis 2015', ['muyor2020', 'lewis2015']], ['Stance hip flexion', 'Hips sit back as the knee bends (clinical opinion)'], ['Trunk inclination', 'Forward lean keeps the centre of mass over the foot (Lewis 2015)', ['lewis2015']], ['Free leg', 'Held off the floor in front of the body (Lewis 2015)', ['lewis2015']], ['Lever', 'Yoke on the shoulders, carried on a lever arc (machine design)'], ['Tempo', 'About 2 s down, 1-2 s up (clinical opinion)']],
  measure: { name: 'kneeFlexion', min: 118, max: 132 },
  set: { 'exercise.muscles.stabilizer': ['glute_med_r', 'glute_med_l', 'spinal_extensors_r', 'spinal_extensors_l', 'core', 'obliques_r', 'obliques_l', 'hip_flexors_r', 'hip_flexors_l', 'forearm_flexors_r', 'forearm_flexors_l'], 'exercise.safety.regressions': ['Lever squat, two legs.', 'Pistol squat to a box.'], 'exercise.safety.progressions': ['Heavier plates.', 'Pause at the bottom.'] },
});
const base = require('../src/exercises/kettlebell-double-rack-pistol-squat.json');
F.leverFromObj(ID, base, {
  type: 'calf_raise', follow: { joints: ['shoulder_r'], t: 0, shift: [0, +(process.env.SH ?? 7), 0] }, fit: { x: [-170, -50], y: [-150, -30] },
  params: { armZ: 40, endKind: 'pad', endSize: [16, 8, 50], range: [-90, 90], plateAt: 0.35, pads: [] },
  baseProps: [], noHands: true, skipClear: /^(hand|thumb|forearm)_|^traps_|^neck$|^chest$|^deltoid_/, planted: ['leg_r'],
  edit: (ex, { M, rep, piv }) => {
    F.handsOnLever(ID, ex, M, [+(process.env.HX ?? 14), +(process.env.HY ?? -10), +(process.env.HZ ?? 22)], { axis: [0, 1, 0] });
    const k = ex.exercise.kinematics.find((x) => x.measure === 'Lever'); const T0 = M.P.end;
    k.setup = `Yoke on the shoulders; pivot ${L.r1(T0[0] - piv[0])} cm behind and ${L.r1(T0[1] - piv[1])} cm below it`; k.peak = `Lever swings ${L.r1(rep.arms.arm.range[1] - rep.arms.arm.range[0])}°; yoke within ${rep.arms.arm.offArc} cm of the shoulders`;
    require('./families/gear-g3m').fillDash(ex);
  },
});
