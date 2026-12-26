// Bosu Ball Single Leg Good Morning:
// standing on the left foot in the middle of a bosu ball (dome up,
// planted), knee soft, fingertips behind the head with the elbows wide, the right foot lifted just off the dome beside
// the stance foot. Keeping the back flat, hinge forward from the hip until the trunk is about 60-70 degrees forward (the
// hips travel back, the free leg hangs), then drive the hip forward to stand tall. Authored on the right free leg (left leg squats); the player mirrors.
// Gear: bosu (src/gear/attach.js, dome up); hands behind the head (build/families/b7-16.js handsBehindHead); stance from build/families/b7-16.js bosuLeg (g3-attach one-leg stance on the
// dome top).
const B7 = require('./families/b7-16');
const { L, H, G } = B7;
const { r1 } = L;
const ID = 'bosu-ball-single-leg-good-morning';
const meta = G.meta({
  id: ID, name: 'Bosu Ball Single Leg Good Morning', url: '', refTitle: 'Bosu Ball Single Leg Good Morning',
  aliases: ['Bosu single-leg hip hinge', 'One-leg good morning on a bosu', 'Unstable single-leg good morning'], bodyPart: 'Hips', secondary: ['Thighs', 'Back'], equipment: ['Bosu ball'],
  mechanics: 'Compound (hip hinge)', plane: 'Sagittal', side: 'right', cam: 'side', difficulty: 'Intermediate',
  muscles: { target: ['hamstrings_l', 'glute_max_l'], synergist: ['spinal_extensors_r', 'spinal_extensors_l', 'adductors_l'], stabilizer: ['glute_med_l', 'core', 'calves_l', 'tibialis_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'], lengthened: ['hamstrings_l'] },
  notes: { hamstrings_l: 'Lengthen under load in the hinge and extend the hip to stand (good morning prime mover).', glute_max_l: 'Extends the hip to stand tall (clinical opinion).', spinal_extensors_r: 'Hold the back flat (clinical opinion).', spinal_extensors_l: 'Hold the back flat (clinical opinion).', adductors_l: 'Assist hip extension (clinical opinion).', glute_med_l: 'Holds the pelvis level on one leg (clinical opinion).', core: 'Unstable surfaces raise trunk muscle activity (Behm 2010).', calves_l: 'Balance on the dome (clinical opinion).', tibialis_l: 'Ankle balance on the dome (clinical opinion).', rhomboids_midtrap_r: 'Keep the elbows wide (clinical opinion).', rhomboids_midtrap_l: 'Keep the elbows wide (clinical opinion).' },
  breathing: { pattern: 'Inhale as you hinge, exhale as you stand.', cadence: 'About 2 s down, 1.5 s up' },
  rx: { reps: '8-12 each leg', tempo: '2-1-1-0', progression: 'Hold a plate at the chest, or flat side up' },
  phases: [
    { id: 'setup', label: 'Balance on the dome', end: 0.8, cue: 'Stand on one foot in the middle of the dome, knee soft, hands behind the head.', w: 0.2 },
    { id: 'down', label: 'Hinge', end: 2.6, breath: 'inhale', cue: 'Push the hips back and hinge forward with a flat back.', w: 0.9 },
    { id: 'hold', label: 'Bottom', end: 3.0, cue: 'Feel the stretch behind the thigh; back flat, elbows wide.', w: 1 },
    { id: 'up', label: 'Stand', end: 4.4, breath: 'exhale', cue: 'Drive the hip forward and stand tall.', w: 0.4 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Balance; repeat, then switch legs.', w: 0.25 },
  ],
  mistakes: [['Rounding the back', 'Hinge only as far as the back stays flat.'], ['Squatting instead of hinging', 'Keep the knee soft and fixed; the hips go back.'], ['Pulling on the head', 'Fingertips only; elbows wide.'], ['Hips twisting open', 'Keep both hips facing the floor.']],
  kin: [['Trunk', 'Hinge to about 60-70 degrees forward with a flat back (standard technique)', []], ['Knee flexion', 'Soft, about the same throughout (standard technique)', []], ['Free leg', 'Hangs off the dome beside the stance leg (standard technique)', []], ['Instability', 'Unstable surfaces raise trunk activation (Behm 2010)', ['behm2010']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Set the bosu on a non-slip floor; stand near a wall or rail to grab.', 'Low-back pain: shorten the hinge.'], modify: ['Arms crossed on the chest.'], regressions: ['Single-leg good morning on the floor.', 'Two-leg good morning on the bosu.'], progressions: ['Hold a plate at the chest.', 'Flat side up.'] },
  act: { hamstrings_l: [0.1, 0.7], glute_max_l: [0.1, 0.6], spinal_extensors_r: [0.15, 0.55], spinal_extensors_l: [0.15, 0.55], adductors_l: [0.1, 0.3], glute_med_l: [0.25, 0.5], core: [0.15, 0.35], calves_l: [0.2, 0.4], tibialis_l: [0.2, 0.4], rhomboids_midtrap_r: [0.15, 0.25], rhomboids_midtrap_l: [0.15, 0.25] },
  props: [],
  guides: [{ id: 'headPath', kind: 'path', joint: 'neck_c7', from: 0.8, to: 2.6, label: 'Hinge' }],
  checks: { stillJoints: ['ankle_l'], plantedContacts: ['leg_l'] },
});
const H0 = 2, H1 = 66;
const S = B7.bosuLeg({ toe: 6, kneeL: (f) => 12 + 6 * f, hinge: (f) => H0 + (H1 - H0) * f, spineFlex: 0, shiftZ: -4,
  leg: (f) => ({ hip: { flex: 6 + (H1 - 8) * f, abd: 3, rot: 0 }, knee: 22 + 8 * f, ankle: -15 }),
  arms: (f, p) => B7.handsBehindHead(p) });
const { poses, keyframes } = G.repDense(S.poseAt, { rest: 0.8, top: 2.6, hold: 3.0, back: 4.4, end: 5.0 }, 8);
const ex = H.module_(meta, S.contacts, poses, keyframes);
ex.props = ex.props.concat([S.bosu.prop]);
let clr = 1e9;
const rep = H.loopReport(ex, { planted: S.planted, probe: (W) => { clr = Math.min(clr, S.clear(W)); } });
const Wr = L.fk(poses.rest, S.contacts), Wt = L.fk(poses.top, S.contacts), set = H.setKin(ex);
set('Trunk', 'setup', `≈${Math.round(G.trunkLean(Wr))}° from vertical`); set('Trunk', 'peak', `≈${Math.round(G.trunkLean(Wt))}° forward`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wr, 'l'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'l'))}°`);
set('Free leg', 'setup', `Hip ≈${poses.rest.ch.hip_r.flex}°`); set('Free leg', 'peak', `Hip ≈${poses.top.ch.hip_r.flex}°, ${clr.toFixed(1)} cm clear of the dome at the closest`);
set('Instability', 'setup', 'Stance foot on the dome top'); set('Instability', 'peak', 'Same; hands behind the head');
set('Tempo', 'setup', 'Balance 0.8 s'); set('Tempo', 'peak', '1.8 s down, 0.4 s hold, 1.4 s up');
ex.checks.measure = B7.meas('trunkFlexion', G.trunkLean(Wt));
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} clear ${clr.toFixed(1)}`);
if (rep.slide > 0.05 || rep.floor < -0.5 || clr < 0) { console.error('FAIL'); process.exitCode = 1; }
