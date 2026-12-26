// Bodyweight Arms Out Double Squat to Single Squat:
// arms reaching forward at shoulder height, feet hip width. One two-leg squat to
// about thighs-parallel and back up; then the weight shifts onto the right foot, the left foot lifts just off the floor in
// front, and one single-leg squat follows (knee about 75 degrees, the free foot reaching forward), back up and the foot is
// set down. Single-leg family (build/families/single.js): the root is solved so the centre of mass stays over the base
// (between the feet, then over the right foot); feet as foot specs (both planted, then the left as a swinging foot).
// Authored on the right leg for the single squat; the player mirrors.
const L = require('./lib');
const { r1, clone } = L;
const { makeSingle, com } = require('./families/single');
const H = require('./families/hips');
const M = require('./families/b8-54');
const ID = 'bodyweight-arms-out-double-squat-to-single-squat';
const meta = M.meta({
  id: ID, name: 'Bodyweight Arms Out Double Squat to Single Squat', url: '',
  aliases: ['Two-leg to one-leg squat', 'Double squat to single-leg squat', 'Arms-forward squat to single-leg squat combo'], bodyPart: 'Thighs', secondary: ['Hips', 'Calves'], side: 'right',
  difficulty: 'Intermediate', mechanics: 'Compound (squat, bilateral then unilateral)', laterality: 'Bilateral squat, then a single-leg squat on the right (switch sides)', camera: 'threeQuarter',
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'calves*', 'hamstrings*'], stabilizer: ['glute_med_r', 'spinal_extensors*', 'core', 'obliques*', 'hip_flexors_l', 'ant_deltoid*'] },
  notes: { quads: 'Straighten the knees; the right quads carry the whole body in the single squat.', glute_max: 'Extend the hips out of the bottom.', glute_med_r: 'Keeps the pelvis level and the knee over the foot on one leg.', hip_flexors_l: 'Hold the free leg off the floor in front.', ant_deltoid: 'Hold the arms forward as a counterbalance.', core: 'Keeps the trunk steady through the weight shift.' },
  breathing: ['Breathe in as you lower, breathe out as you stand, in each squat.', 'About 1.8 s down and 1.2 s up per squat'],
  rx: ['2-3', '5-8 combos per side', 'Controlled, about 2 s down and 1 s up', '2-3 times a week', 'Deeper single squat, then a pistol to a box'],
  phases: [
    ['setup', 'Stand, arms forward', 0, 0.6, 'natural', 0.3, 'Feet hip width, arms straight out in front at shoulder height.'],
    ['double', 'Two-leg squat', 0.6, 3.9, 'inhale', 0.7, 'Sit down to about thighs-parallel, knees over the toes, then stand up.'],
    ['shift', 'Shift and lift', 3.9, 4.9, 'natural', 0.45, 'Shift the weight onto the right foot and lift the left foot just off the floor in front.'],
    ['single', 'Single-leg squat', 4.9, 8.2, 'exhale', 1, 'Sit back and down on the right leg, the left foot reaching forward; stand back up tall.'],
    ['reset', 'Foot down', 8.2, 9.0, 'natural', 0.3, 'Set the left foot down beside the right, then repeat.'],
  ],
  mistakes: [['Right knee caving in on the single squat', 'Push the knee out over the 2nd-3rd toe.'], ['Hip dropping on the free side', 'Keep the pelvis level.'], ['Rushing the weight shift', 'Balance on the right foot before squatting.'], ['Heels lifting in the two-leg squat', 'Sit back, weight over the mid-foot.']],
  kin: [['Knee flexion (two-leg squat)', 'About 100-120 degrees at thighs-parallel (clinical opinion; Zawadka 2020)', ['zawadka2020']], ['Stance knee flexion (single squat)', '60-90 degrees for a controlled single-leg squat; 75 degrees was used in Muyor 2020', ['muyor2020']], ['Free leg', 'Held off the floor in front of the body (Lewis 2015; Muyor 2020)', ['lewis2015', 'muyor2020']], ['Knee alignment', 'Knee over the foot; cue against valgus on one leg (Lewis 2015)', ['lewis2015']], ['Tempo', 'About 2 s down and 1 s up per squat (clinical opinion)', []]],
  sources: ['zawadka2020', 'muyor2020', 'lewis2015'],
  safety: { cautions: ['Knee pain: make the single squat shallower.', 'Stand near a wall or support for balance at first.'], regressions: ['Single squat to a box or bench.', 'Hold a support with one hand.'], progressions: ['Deeper single squat.', 'Slower lowering on one leg.'] },
  planted: ['leg_r'], still: ['ankle_r', 'toe_r'], measure: 'kneeFlexion',
});
const F = makeSingle({ toe: 6, half: 9 });
const FR = { c: 'flat', x: 0, z: 9 }, FL0 = { c: 'flat', x: 0, z: -9 };
// two-leg squat: both feet planted, COM between the feet; depth g 0..1
const dbl = (g, cz = 0) => {
  const knee = 4 + (100 - 4) * g;
  const s = { root: [r1(-16 * g), 85, cz], pitch: r1(-3 - 30 * g), spine: { l5: r1(-3 * g), t12: r1(-2 * g), t6: r1(g) }, feet: { r: FR, l: FL0 }, arms: F.armsForward };
  return F.pose(knee < 20 ? F.balanceTall(s, { knee, cx: 4, cz }) : F.balance(s, { knee, cx: 4, cz }));
};
// single-leg squat on the right: left foot lifted forward (swinging); depth g 0..1
const sgl = (g, lift = 1) => {
  const knee = 4 + (76 - 4) * g;
  const fl = lift < 1 ? { c: 'flat', x: r1(lift * (22 + 24 * g)), z: r1(-9 + 10 * lift), lift: r1(lift * (14 - 2 * g)), w: 0, pitch: r1(-5 * lift) } : { c: 'flat', x: r1(22 + 24 * g), z: 1, lift: r1(14 - 2 * g), w: 0, pitch: r1(-5 + 10 * g) };
  const s = { root: [r1(-19 * g), 85, 9], pitch: r1(-4 - 34 * g), spine: { l5: r1(-3 * g), t12: r1(-2 * g), t6: r1(g) }, feet: { r: FR, l: fl }, arms: F.armsForward };
  return F.pose(knee < 20 ? F.balanceTall(s, { knee, cx: 4, cz: 9 }) : F.balance(s, { knee, cx: 4, cz: 9 }));
};
const poses = {
  stand: dbl(0), dd1: dbl(0.3), dd2: dbl(0.6), dbot: dbl(1), du1: dbl(0.55),
  shift: dbl(0, 8.5), lift1: sgl(0, 0.4), lift: sgl(0), sd1: sgl(0.3), sd2: sgl(0.6), sbot: sgl(1), su1: sgl(0.55), su2: sgl(0.15),
};
const keyframes = [[0, 'stand'], [0.6, 'stand'], [1.1, 'dd1'], [1.6, 'dd2'], [2.3, 'dbot'], [2.6, 'dbot'], [3.2, 'du1'], [3.9, 'stand'], [4.3, 'shift'], [4.6, 'lift1'], [4.9, 'lift'],
  [5.4, 'sd1'], [5.9, 'sd2'], [6.6, 'sbot'], [6.9, 'sbot'], [7.5, 'su1'], [7.9, 'su2'], [8.2, 'lift'], [8.5, 'lift1'], [8.75, 'shift'], [9.0, 'stand']].map(([t, pose]) => ({ t, pose }));
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: meta.props, contacts: F.contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };
const rep = F.report(ex);
const Wd = F.fk(poses.dbot), Ws = F.fk(poses.sbot), Wt = F.fk(poses.stand);
const set = H.setKin(ex);
set('Knee flexion (two-leg squat)', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Knee flexion (two-leg squat)', 'peak', `≈${Math.round(F.kneeOf(Wd, 'r'))}°`);
set('Stance knee flexion (single squat)', 'setup', `≈${Math.round(F.kneeOf(F.fk(poses.lift), 'r'))}°`); set('Stance knee flexion (single squat)', 'peak', `≈${Math.round(F.kneeOf(Ws, 'r'))}°`);
set('Free leg', 'setup', 'Both feet down for the two-leg squat'); set('Free leg', 'peak', `Left foot ${r1(Ws.ankle_l.p[0])} cm ahead, ${r1(H.bottomOf(Ws, 'foot_l'))} cm off the floor`);
set('Knee alignment', 'setup', 'Knees over the feet'); set('Knee alignment', 'peak', 'Right knee over the foot');
set('Tempo', 'setup', 'Stand 0.6 s'); set('Tempo', 'peak', 'Each squat about 1.7 s down, 0.3 s pause, 1.3 s up; 1 s weight shift');
const kneePk = Math.max(...Object.values(poses).map((p) => F.kneeOf(F.fk(p), 'r')));
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(kneePk - 6), max: Math.ceil(kneePk + 6) };
let freeMin = 1e9; for (const n of ['lift', 'sd1', 'sd2', 'sbot', 'su1', 'su2']) freeMin = Math.min(freeMin, H.bottomOf(F.fk(poses[n]), 'foot_l'));
const lim = require('./families/core-a').scan(ex).limits;
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep).slice(0, 300)} freeFootMin ${freeMin.toFixed(1)} kneePk ${kneePk.toFixed(1)} com ${com(Ws).map(r1)} lim ${lim.slice(0, 3)}`);
if (rep.slide > 0.05 || freeMin < 1 || lim.length) { console.error(`FAIL ${ID}`); process.exitCode = 1; }
