// Bodyweight B Stance Good Morning:
// a kickstand (B-stance) good morning with the hands behind the head. The right foot is
// flat and carries most of the weight (soft knee); the left foot is set back with its toes a little behind the right heel,
// on the ball of the foot. Fingertips behind the head, elbows wide. Hinge at the hips with a neutral spine, the hips
// travelling back over the right mid-foot, until the trunk is close to parallel with the floor; squeeze the glutes to
// stand tall. Both feet planted (right flat, left on its ball). Built as author-dumbbell-staggered-stance-romanian-
// deadlift.js (b3-back hinge on the lunge family's feet) without the dumbbells, arms from b7-16 handsBehindHead.
// Authored with the right leg working; the player mirrors.
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const G = require('./families/b6-03');
const B7 = require('./families/b7-16');
const M = require('./families/b8-54');
const ID = 'bodyweight-b-stance-good-morning';
const meta = M.meta({
  id: ID, name: 'Bodyweight B Stance Good Morning', url: '',
  aliases: ['Kickstand good morning', 'Staggered-stance bodyweight good morning', 'B-stance hip hinge'], bodyPart: 'Hips', secondary: ['Thighs (hamstrings)', 'Back'], side: 'right',
  difficulty: 'Beginner', mechanics: 'Compound (hip hinge, mostly one leg)', laterality: 'Unilateral bias (right leg working; switch sides)', camera: 'side',
  muscles: { target: ['hamstrings_r', 'glute_max_r'], synergist: ['spinal_extensors*', 'adductors_r', 'glute_max_l', 'hamstrings_l'], stabilizer: ['glute_med_r', 'core', 'calves_r', 'rhomboids_midtrap*', 'upper_traps*'], lengthened: ['hamstrings_r'] },
  notes: { hamstrings_r: 'Lengthen as the hips go back and pull the trunk back up.', glute_max_r: 'Extends the hip to stand tall.', spinal_extensors: 'Hold the back flat through the hinge.', glute_med_r: 'Keeps the pelvis level over the front foot.', rhomboids_midtrap: 'Hold the elbows wide and the chest open.' },
  breathing: ['Breathe in as you hinge forward, breathe out as you stand up.', 'About 2 s down, short pause, about 1.3 s up'],
  rx: ['2-3', '10-15 per side', '2-0.3-1.3-1', '2-3 times a week', 'Slower lowering, then hold a dumbbell at the chest or move to a single-leg good morning'],
  phases: [
    ['setup', 'B-stance', 0, 0.8, 'natural', 0.3, 'Right foot flat, left toes just behind the right heel on the ball of the foot; fingertips behind the head, elbows wide, knees soft.'],
    ['lower', 'Hinge', 0.8, 3.0, 'inhale', 0.85, 'Push the hips back with a flat back, the trunk tipping forward until it is close to parallel with the floor.'],
    ['bottom', 'Bottom', 3.0, 3.3, 'hold', 1, 'Feel the stretch in the back of the right thigh; back flat, elbows wide.'],
    ['rise', 'Stand', 3.3, 4.6, 'exhale', 0.75, 'Drive the hips forward and squeeze the glutes to stand tall.'],
    ['reset', 'Top', 4.6, 6.0, 'natural', 0.3, 'Stand tall, then repeat.'],
  ],
  mistakes: [['Rounding the back', 'Chest up, back flat; hinge only as far as the back stays flat.'], ['Pushing through the back foot', 'The back foot is only a kickstand; keep most of the weight on the front foot.'], ['Knees bending into a squat', 'Keep a small, fixed knee bend.'], ['Pulling on the head', 'Fingertips only touch behind the head.']],
  kin: [['Stance', 'Back foot toes about level with or a little behind the front heel, on the ball of the foot (common coaching)', []], ['Hip flexion', 'Trunk close to parallel with the floor at the bottom (clinical opinion); peak hip flexion about 98-103 degrees in RDLs (McCurdy 2025)', ['mccurdy2025']], ['Knee flexion', 'Small, nearly constant soft knee bend (clinical opinion)', []], ['Lumbar motion', 'Neutral spine (McCurdy 2025 measured little lumbar motion in RDLs)', ['mccurdy2025']], ['Tempo', 'Controlled, about 2 s down and 1-1.5 s up (clinical opinion)', []]],
  sources: ['mccurdy2025'],
  safety: { cautions: ['Low back pain: shorten the range and keep the back flat.'], regressions: ['Two-foot bodyweight good morning.', 'Arms crossed on the chest.'], progressions: ['Dumbbell held at the chest.', 'Single-leg good morning.'] },
  planted: ['leg_r', 'ball_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'hipFlexion',
});
const F = makeFamily({ toe: 6, half: 10 });
const BACK = -32;
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'ball', x: BACK } };
const PITCH = -74, KNEE_TOP = 8, KNEE = 18;
const arms = (p) => { const q = B7.handsBehindHead(p); return q; };
function at(f) {
  const g = f * f * (3 - 2 * f) * 0.35 + f * 0.65;
  return B.hinge(F, { pitch: r1(PITCH * g), knee: r1(KNEE_TOP + (KNEE - KNEE_TOP) * Math.min(1, f / 0.35)), feet, spine: { l5: r1(-3 * g), t12: 0, t6: r1(1 * g) }, kg: 0, midfoot: 4, arms }).pose;
}
const poses = {};
const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1];
FS.forEach((f, i) => { poses[`h${i}`] = at(f); });
poses.settle = at(0.985);
const T0 = 0.8, T1 = 3.0, T2 = 3.3, T3 = 4.6, D = 6.0, N = FS.length - 1;
const keyframes = [{ t: 0, pose: 'h0' }];
FS.forEach((f, i) => keyframes.push({ t: +(T0 + (T1 - T0) * f).toFixed(3), pose: `h${i}` }));
keyframes.push({ t: T1 + 0.15, pose: 'settle' }, { t: T2, pose: `h${N}` });
for (let i = N - 1; i >= 0; i--) keyframes.push({ t: +(T2 + (T3 - T2) * (1 - FS[i])).toFixed(3), pose: `h${i}` });
keyframes.push({ t: D, pose: 'h0' });
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: meta.props, contacts: F.contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };
const rep = B.sweep(ex, { held: [], fixed: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'] });
const Wt = F.fk(poses.h0), Wb = F.fk(poses[`h${N}`]);
const lim = G.limits(ex), set = G.setKin(ex);
set('Stance', 'setup', `Left ankle ${-BACK} cm behind the right, feet 20 cm apart sideways; left heel up`); set('Stance', 'peak', `Unchanged; left knee ≈${Math.round(B.kneeOf(Wb, 'l'))}°`);
set('Hip flexion', 'setup', `≈${Math.round(poses.h0.ch.hip_r.flex)}°`); set('Hip flexion', 'peak', `≈${Math.round(poses[`h${N}`].ch.hip_r.flex)}° front hip, trunk ≈${Math.round(90 - B.trunkLean(Wb))}° above horizontal`);
set('Knee flexion', 'setup', `≈${Math.round(B.kneeOf(Wt, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(B.kneeOf(Wb, 'r'))}° front knee`);
set('Lumbar motion', 'setup', 'Neutral'); set('Lumbar motion', 'peak', 'Neutral (spine channels within a few degrees)');
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '2.2 s down, 0.3 s pause, 1.3 s up, 1.4 s reset');
const clr = require('./families/b7-25').armClear(Wb, ['r', 'l']);
console.log(`${ID}: wrote ${L.write(ex)}\n  hip ${poses.h0.ch.hip_r.flex}->${poses[`h${N}`].ch.hip_r.flex}; ${JSON.stringify(rep).slice(0, 300)} clr ${clr.toFixed(1)} limits ${JSON.stringify(lim)}`);
if (rep.slide > 0.05 || rep.drift > 0.05 || rep.floor < -0.5) { console.error('FAIL: feet slide or floor'); process.exitCode = 1; }
if (Object.keys(lim).length) { console.error('FAIL: joint limits'); process.exitCode = 1; }
{ const pk = poses[`h${N}`].ch.hip_r.flex; ex.checks.measure = { name: 'hipFlexion', min: Math.floor(pk - 8), max: Math.ceil(pk + 6) }; L.write(ex); }
G.gateMeasure(ID, ex, poses[`h${N}`].ch.hip_r.flex);
