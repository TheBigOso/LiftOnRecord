// Bosu Ball Balance Counterbalanced Skater Squat:
// standing on the left foot in the middle of a bosu ball (dome
// up, planted), the right knee bent so the shin points back. Squat down on the left leg while the right knee travels
// back and down behind the bosu (a skater squat) and the trunk leans forward; the straight arms reach forward and up as a
// counterbalance. Stand back up. Authored on the right free leg (left leg squats); the player mirrors.
// Gear: bosu (src/gear/attach.js, dome up); stance from build/families/b7-16.js bosuLeg (g3-attach one-leg stance on the
// dome top).
const B7 = require('./families/b7-16');
const { L, H, G } = B7;
const { r1 } = L;
const ID = 'bosu-ball-balance-counterbalanced-skater-squat';
const meta = G.meta({
  id: ID, name: 'Bosu Ball Balance Counterbalanced Skater Squat', url: '', refTitle: 'Bosu Ball Balance Counterbalanced Skater Squat',
  aliases: ['Bosu skater squat', 'Counterbalanced skater squat on a bosu', 'Bosu shrimp squat (arms forward)'], bodyPart: 'Thighs', secondary: ['Hips', 'Calves'], equipment: ['Bosu ball'],
  mechanics: 'Compound', plane: 'Sagittal', side: 'right', cam: 'threeQuarter', difficulty: 'Advanced',
  muscles: { target: ['quads_l', 'glute_max_l'], synergist: ['hamstrings_l', 'adductors_l', 'calves_l'], stabilizer: ['glute_med_l', 'core', 'obliques_r', 'obliques_l', 'tibialis_l', 'hip_flexors_r'], lengthened: [] },
  notes: { quads_l: 'Main knee extensor of the stance leg (single-leg squat prime mover).', glute_max_l: 'Extends the hip out of the squat (clinical opinion).', hamstrings_l: 'Co-contract to steady the knee (clinical opinion).', adductors_l: 'Assist hip extension from the bottom (clinical opinion).', calves_l: 'Balance on the dome (clinical opinion).', glute_med_l: 'Holds the pelvis level and the knee over the toes (clinical opinion).', core: 'Unstable surfaces raise trunk muscle activity in squats (Anderson and Behm 2005; Behm 2010).', obliques_r: 'Balance (Anderson and Behm 2005).', obliques_l: 'Balance (Anderson and Behm 2005).', tibialis_l: 'Ankle balance on the dome (clinical opinion).', hip_flexors_r: 'Hold the free leg off the floor (clinical opinion).' },
  breathing: { pattern: 'Inhale as you lower, exhale as you stand.', cadence: 'About 2 s down, 1.5 s up' },
  rx: { reps: '6-10 each leg', tempo: '2-1-1-0', progression: 'Deeper squat, or flat side up' },
  phases: [
    { id: 'setup', label: 'Balance on the dome', end: 0.8, cue: 'Stand on one foot in the middle of the dome, the other knee bent with the shin behind you.', w: 0.25 },
    { id: 'down', label: 'Squat', end: 2.6, breath: 'inhale', cue: 'Squat down, the back knee travelling down behind you, arms reaching forward to counterbalance.', w: 0.9 },
    { id: 'hold', label: 'Bottom', end: 3.0, cue: 'Back knee just above the floor behind the dome; stance knee over the toes.', w: 1 },
    { id: 'up', label: 'Stand', end: 4.4, breath: 'exhale', cue: 'Drive through the whole foot and stand tall.', w: 0.4 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Balance; repeat, then switch legs.', w: 0.25 },
  ],
  mistakes: [['Knee caving in', 'Push the knee out over the middle toes.'], ['Back knee crashing down', 'Lower under control; stop above the floor.'], ['Rounding the back', 'Lean from the hips with a long spine; the arms counterbalance.'], ['Bouncing', 'Smooth and controlled on the unstable dome.']],
  kin: [['Knee flexion', 'About 80-90 degrees at the bottom (clinical opinion)', []], ['Trunk', 'Leans forward about 40 degrees with the arms forward as a counterbalance (standard coaching)', []], ['Free leg', 'Knee bent, travelling back and down behind the stance foot (standard coaching)', []], ['Instability', 'Unstable surfaces raise trunk activation (Anderson and Behm 2005)', ['anderson2005']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Set the bosu on a non-slip floor; stand near a wall or rail to grab.', 'Knee pain: shorten the range.'], modify: ['Hold a support with one hand.'], regressions: ['Skater squat on the floor to a pad.', 'Two-leg squat on the bosu.'], progressions: ['Hold light dumbbells forward.', 'Touch the back knee to a pad.'] },
  act: { quads_l: [0.15, 0.85], glute_max_l: [0.1, 0.65], hamstrings_l: [0.1, 0.35], adductors_l: [0.1, 0.35], calves_l: [0.2, 0.4], glute_med_l: [0.25, 0.55], core: [0.15, 0.4], obliques_r: [0.15, 0.3], obliques_l: [0.15, 0.3], tibialis_l: [0.2, 0.4], hip_flexors_r: [0.2, 0.3] },
  props: [],
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.8, to: 2.6, label: 'Squat' }],
  checks: { stillJoints: ['ankle_l'], plantedContacts: ['leg_l'] },
});
const K0 = 8, K1 = 80;
const S = B7.bosuLeg({ toe: 6, dx: (f) => -11 * f, kneeL: (f) => K0 + (K1 - K0) * f, hinge: (f) => 6 + 36 * f, spineFlex: (f) => 4 * f, shiftZ: -4, lift: null,
  leg: (f) => ({ hip: { flex: 8 + 22 * f, abd: 2, rot: 0 }, knee: 75 + 30 * f, ankle: -25 }),
  arms: (f, p) => B7.armsForward(p, 25 + 75 * f, { plane: 88, elbow: 8 }) });
const { poses, keyframes } = G.repDense(S.poseAt, { rest: 0.8, top: 2.6, hold: 3.0, back: 4.4, end: 5.0 }, 8);
const ex = H.module_(meta, S.contacts, poses, keyframes);
ex.props = ex.props.concat([S.bosu.prop]);
let clr = 1e9;
const rep = H.loopReport(ex, { planted: S.planted, probe: (W) => { clr = Math.min(clr, S.clear(W)); } });
const Wr = L.fk(poses.rest, S.contacts), Wt = L.fk(poses.top, S.contacts), set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wr, 'l'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'l'))}°`);
set('Trunk', 'setup', `≈${Math.round(G.trunkLean(Wr))}° from vertical`); set('Trunk', 'peak', `≈${Math.round(G.trunkLean(Wt))}°`);
set('Free leg', 'setup', `Knee ≈${poses.rest.ch.knee_r.flex}°`); set('Free leg', 'peak', `Knee ≈${poses.top.ch.knee_r.flex}°, ${clr.toFixed(1)} cm clear of the floor or dome at the closest`);
set('Instability', 'setup', 'Stance foot on the dome top'); set('Instability', 'peak', `Arms ≈${Math.round(poses.top.ch.shoulder_r.elev)}° forward as a counterbalance`);
set('Tempo', 'setup', 'Balance 0.8 s'); set('Tempo', 'peak', '1.8 s down, 0.4 s hold, 1.4 s up');
const kPeak = Math.max(...Object.values(poses).map((p) => { const W = L.fk(p, S.contacts); return Math.max(L.R.measures(W).knee, H.kneeOf(W, 'l')); }));
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(kPeak - 4), max: Math.ceil(kPeak + 4) };
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} clear ${clr.toFixed(1)} dorsiL ${Math.max(...Object.values(poses).map((p) => H.dorsiOf(L.fk(p, S.contacts), 'l'))).toFixed(1)}`);
if (rep.slide > 0.05 || rep.floor < -0.5 || clr < 0) { console.error('FAIL'); process.exitCode = 1; }
