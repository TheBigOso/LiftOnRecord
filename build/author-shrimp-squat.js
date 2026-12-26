// Shrimp Squat: balance on the right foot with the left knee bent fully so the
// left heel is up toward the glutes (hands-free version: both arms reach forward as a counterweight; the rig shoulder cannot
// extend far enough to hold the foot behind in the deep lean). Sit the hips back and down on the right leg until the left
// knee is just above the floor, then stand tall. Authored on the
// right leg (the player mirrors).
const M = require('./families/b7-32');
const { L } = M;
const { r1 } = L;
const { makeSingle, com, dorsiOf } = require('./families/single');

const meta = M.meta({
  id: 'shrimp-squat', name: 'Shrimp Squat', url: '',
  aliases: ['Hands-free shrimp squat', 'Shrimp pistol'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)'], equipment: ['Body weight'], difficulty: 'Advanced',
  muscles: { target: ['quads_r', 'glute_max_r'], synergist: ['adductors_r', 'hamstrings_r', 'calves_r'], stabilizer: ['glute_med_r', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'ant_deltoid_r', 'ant_deltoid_l', 'hamstrings_l'], lengthened: ['quads_l', 'hip_flexors_l'] },
  notes: { quads_r: 'Single-leg knee extensors lower and raise the whole body through a deep range.', glute_max_r: 'Hip extensor out of the bottom.', adductors_r: 'Adductor magnus assists hip extension.', hamstrings_r: 'Co-contract around the knee.', calves_r: 'Steady the shin over the foot.', glute_med_r: 'Keeps the pelvis level and the knee over the toes on one leg (Muyor 2020).', core: 'Keeps the trunk steady over the single foot.', spinal_extensors: 'Hold the back flat in the forward lean.', ant_deltoid: 'Hold both arms forward as a counterweight.', hamstrings_l: 'Hold the free heel up toward the glutes.', quads_l: 'The held leg’s quadriceps are stretched with the knee fully bent.', hip_flexors_l: 'Stretched as the held thigh stays back.' },
  breathing: { pattern: 'Inhale as you sit down, exhale as you stand.', cadence: 'About 2 s down, short pause, 1.4 s up' },
  rx: { reps: '3-8 per leg', progression: 'Hold the foot behind, then a deficit' },
  phases: [
    { id: 'setup', label: 'Balance', end: 0.8, cue: 'Stand on the right foot, left knee bent with the heel up toward the glutes, arms forward.', w: 0.12 },
    { id: 'lower', label: 'Sit down', end: 2.8, breath: 'inhale', cue: 'Sit the hips back and down, chest forward, until the left knee is just above the floor.', w: 0.75 },
    { id: 'bottom', label: 'Bottom', end: 3.1, cue: 'Knee kisses the air above the floor behind the right heel.', w: 0.85 },
    { id: 'rise', label: 'Stand up', end: 4.5, breath: 'exhale', cue: 'Drive through the right heel to stand tall.', w: 1 },
    { id: 'reset', label: 'Reset', end: 5.6, cue: 'Balance; repeat, then switch legs.', w: 0.12 },
  ],
  mistakes: [['Knee caving in', 'Keep the knee over the 2nd-3rd toe.'], ['Heel lifting', 'Sit back; keep the whole foot down.'], ['Dropping onto the back knee', 'Lower under control; touch lightly or stop just above the floor.'], ['Letting the free foot drop', 'Keep the heel pulled up toward the glutes.']],
  kin: [['Stance knee', 'Deep single-leg squat, about 100-120 degrees (clinical opinion)', []], ['Trunk inclination', 'Forward lean of about 30-45 degrees (clinical opinion)', []], ['Free leg', 'Knee fully bent, heel up behind (clinical opinion)', []], ['Tempo', 'Controlled, about 2 s down (clinical opinion)', []]],
  sources: ['muyor2020'],
  safety: { cautions: ['An advanced single-leg squat: build up with skater squats first.'], modify: ['Put a pad under the back knee as a target.', 'Hold a support with one hand.'], regressions: ['Counterbalanced skater squat.', 'Bodyweight single-leg squat to a box.'], progressions: ['Hold the foot behind with the same-side hand.', 'Elevated (deficit) shrimp squat.'] },
  act: { quads_r: [0.12, 0.95], glute_max_r: [0.1, 0.8], adductors_r: [0.06, 0.45], hamstrings_r: [0.06, 0.4], calves_r: [0.12, 0.4], glute_med_r: [0.15, 0.6], core: [0.15, 0.45], spinal_extensors: [0.1, 0.4], ant_deltoid: [0.15, 0.3], hamstrings_l: [0.1, 0.2] },
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_l', from: 0.8, to: 2.8, label: 'Back knee toward the floor' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [100, 120], label: 'Deep single-leg squat' }],
  checks: { stillJoints: ['ankle_r', 'toe_r'], plantedContacts: ['leg_r'], measure: { name: 'kneeFlexion', min: 120, max: 145 } /* the free knee (fully bent) is the larger knee angle */ },
});

const F = makeSingle({ toe: 6, half: 9 });
const KB = +(process.env.KB || 104);
const opts = {
  knee: (g) => 5 + (KB - 5) * g, th: (g) => r1(-12 + (+process.env.TH || 8) * g), kn: (g) => r1(128 + 6 * g), pf: () => 55,
  pitch: (g) => -6 - (+process.env.PB || 58) * g, rootX: (g) => -22 * g, spine: (g) => ({ l5: r1(-2 * g), t12: r1(-2 * g), t6: r1(2 * g) }), arms: F.armsForward,
};
const at = (g) => F.pose(M.singleBack(F, opts, g));
const poses = { stand: at(0), r85: at(0.15), d25: at(0.3), d50: at(0.55), d75: at(0.8), bottom: at(1), settle: at(0.985) };
poses.r50 = poses.d50;
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.35, pose: 'd25' }, { t: 1.85, pose: 'd50' }, { t: 2.35, pose: 'd75' }, { t: 2.8, pose: 'bottom' },
  { t: 2.95, pose: 'settle' }, { t: 3.1, pose: 'bottom' }, { t: 3.75, pose: 'r50' }, { t: 4.25, pose: 'r85' }, { t: 4.5, pose: 'stand' }, { t: 5.6, pose: 'stand' }];
const ex = M.module_(meta, F.contacts, poses, keyframes);
const rep = F.report(ex), Wt = F.fk(poses.stand), Wb = F.fk(poses.bottom);
const set = M.setKin(ex);
set('Stance knee', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Stance knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°, back knee ${r1(Wb.knee_l.p[1])} cm above the floor (joint centre)`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Wt))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}° forward`);
set('Free leg', 'setup', `Knee ≈${Math.round(F.kneeOf(Wt, 'l'))}°, heel up behind`); set('Free leg', 'peak', `Knee ≈${Math.round(F.kneeOf(Wb, 'l'))}°`);
set('Tempo', 'setup', 'Balance 0.8 s'); set('Tempo', 'peak', '2.0 s down, 0.3 s pause, 1.4 s up, 1.1 s reset');
console.log(`Shrimp Squat: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} dorsiB ${r1(dorsiOf(Wb, 'r'))} kneeLy ${r1(Wb.knee_l.p[1])}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
