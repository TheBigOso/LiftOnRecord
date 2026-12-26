// Counterbalanced Skater Squat: balance on the right foot with the left knee
// bent so the left foot is held up behind; reach both arms straight forward as a counterweight while the hips sit back
// and down until the left knee is just above the floor (behind the right heel), then stand tall. The trunk leans forward
// and the centre of mass stays over the middle of the right foot. Authored on the right leg (the player mirrors).
const M = require('./families/b7-32');
const { L } = M;
const { r1, clone } = L;
const { makeSingle, com, dorsiOf } = require('./families/single');

const meta = M.meta({
  id: 'counterbalanced-skater-squat', name: 'Counterbalanced Skater Squat', url: '',
  aliases: ['Skater squat with arm reach', 'Single-leg skater squat'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)'], equipment: ['Body weight'], difficulty: 'Intermediate',
  muscles: { target: ['quads_r', 'glute_max_r'], synergist: ['adductors_r', 'hamstrings_r', 'calves_r'], stabilizer: ['glute_med_r', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'ant_deltoid_r', 'ant_deltoid_l', 'hamstrings_l'] },
  notes: { quads_r: 'Single-leg knee extensors lower and raise the whole body.', glute_max_r: 'Hip extensor; the forward trunk lean of the skater squat shifts more work to the hip (clinical opinion).', adductors_r: 'Adductor magnus assists hip extension.', hamstrings_r: 'Co-contract around the knee and assist the hip.', calves_r: 'Steady the shin over the foot.', glute_med_r: 'Keeps the pelvis level and the knee over the toes on one leg (Muyor 2020).', core: 'Keeps the trunk steady as it leans forward.', spinal_extensors: 'Hold the back flat in the forward lean.', ant_deltoid: 'Hold the arms out in front as a counterweight.', hamstrings_l: 'Hold the free knee bent with the foot up behind.' },
  breathing: { pattern: 'Inhale as you sit down, exhale as you stand.', cadence: 'About 2 s down, short pause, 1.3 s up' },
  rx: { reps: '6-10 per leg', progression: 'Hold a light plate or dumbbells forward, then a deficit' },
  phases: [
    { id: 'setup', label: 'Balance', end: 0.8, cue: 'Stand on the right foot, left knee bent with the foot up behind, arms forward.', w: 0.12 },
    { id: 'lower', label: 'Sit down', end: 2.8, breath: 'inhale', cue: 'Sit the hips back and down, chest forward, arms reaching, back knee toward the floor.', w: 0.75 },
    { id: 'bottom', label: 'Bottom', end: 3.1, cue: 'Left knee just above the floor behind the right heel.', w: 0.85 },
    { id: 'rise', label: 'Stand up', end: 4.4, breath: 'exhale', cue: 'Drive through the right heel to stand tall.', w: 1 },
    { id: 'reset', label: 'Reset', end: 5.5, cue: 'Balance at the top; repeat, then switch legs.', w: 0.12 },
  ],
  mistakes: [['Knee caving in', 'Keep the knee over the 2nd-3rd toe.'], ['Heel lifting', 'Sit back and keep the whole foot down.'], ['Back knee crashing down', 'Lower under control and stop just above the floor.'], ['Rounding the back', 'Hinge with a long spine; the arms balance you.']],
  kin: [['Stance knee', 'About 90-110 degrees with the back knee near the floor (clinical opinion)', []], ['Trunk inclination', 'Forward lean of about 30-45 degrees, balanced by the arms (clinical opinion)', []], ['Free leg', 'Knee bent about 90 degrees or more, foot up behind (clinical opinion)', []], ['Arms', 'Straight out in front at shoulder height (counterweight)', []], ['Tempo', 'Controlled, about 2 s down (clinical opinion)', []]],
  sources: ['muyor2020', 'lunge2015'],
  safety: { modify: ['Knee pain: shorten the depth (place a pad or box under the back knee as a target).', 'Balance concerns: hold a support with one hand.'], regressions: ['Bodyweight single-leg squat to a box.', 'Split squat.'], progressions: ['Hold a light plate forward (weighted counterbalanced version).', 'Stand on a low step so the knee goes lower.'] },
  act: { quads_r: [0.12, 0.9], glute_max_r: [0.1, 0.8], adductors_r: [0.06, 0.45], hamstrings_r: [0.06, 0.4], calves_r: [0.12, 0.35], glute_med_r: [0.15, 0.55], core: [0.15, 0.4], spinal_extensors: [0.1, 0.4], ant_deltoid: [0.15, 0.3], hamstrings_l: [0.1, 0.2] },
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_l', from: 0.8, to: 2.8, label: 'Back knee toward the floor' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [90, 110], label: 'Stance knee about 100' }],
  checks: { stillJoints: ['ankle_r', 'toe_r'], plantedContacts: ['leg_r'], measure: { name: 'kneeFlexion', min: 90, max: 115 } },
});

const F = makeSingle({ toe: 6, half: 9 });
const KB = +(process.env.KB || 100);
const opts = {
  knee: (g) => 5 + (KB - 5) * g, th: (g) => r1(-4 + (+process.env.TH || 10) * g), kn: (g) => r1(85 + 25 * g), pf: (g) => 35 + 15 * g,
  pitch: (g) => -4 - (+process.env.PB || 46) * g, rootX: (g) => -22 * g, spine: (g) => ({ l5: r1(-2 * g), t12: r1(-2 * g), t6: r1(2 * g) }), arms: F.armsForward,
};
const at = (g) => F.pose(M.singleBack(F, opts, g));
const poses = { stand: at(0), d25: at(0.3), d50: at(0.55), d75: at(0.8), bottom: at(1), settle: at(0.985), r50: at(0.55), r85: at(0.15) };
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.35, pose: 'd25' }, { t: 1.85, pose: 'd50' }, { t: 2.35, pose: 'd75' }, { t: 2.8, pose: 'bottom' },
  { t: 2.95, pose: 'settle' }, { t: 3.1, pose: 'bottom' }, { t: 3.7, pose: 'r50' }, { t: 4.15, pose: 'r85' }, { t: 4.4, pose: 'stand' }, { t: 5.5, pose: 'stand' }];
const ex = M.module_(meta, F.contacts, poses, keyframes);
const rep = F.report(ex), Wt = F.fk(poses.stand), Wb = F.fk(poses.bottom);
const set = M.setKin(ex);
set('Stance knee', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Stance knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°, back knee ${r1(Wb.knee_l.p[1])} cm above the floor (joint centre)`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Wt))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}° forward`);
set('Free leg', 'setup', `Knee ≈${Math.round(F.kneeOf(Wt, 'l'))}°, foot behind`); set('Free leg', 'peak', `Knee ≈${Math.round(F.kneeOf(Wb, 'l'))}°`);
set('Arms', 'setup', 'Straight forward at shoulder height'); set('Arms', 'peak', 'Unchanged (counterweight)');
set('Tempo', 'setup', 'Balance 0.8 s'); set('Tempo', 'peak', '2.0 s down, 0.3 s pause, 1.3 s up, 1.1 s reset');
console.log(`Counterbalanced Skater Squat: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} dorsiB ${r1(dorsiOf(Wb, 'r'))} com ${com(Wb).map(r1)} kneeLy ${r1(Wb.knee_l.p[1])} toeLy ${r1(Wb.toe_l.p[1])}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
