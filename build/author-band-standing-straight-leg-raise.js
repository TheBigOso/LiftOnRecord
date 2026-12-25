// Band Standing Straight Leg Raise:
// a mini band looped around both ankles. Standing tall on the left leg
// (planted contact), hands on the hips, the right foot just off the floor a little in front. The straight right leg (knee
// soft, toes up) rises forward against the band to about 45 degrees of hip flexion, pauses, and lowers slowly until the
// foot is just off the floor again. The trunk stays tall (no leaning back). Authored on the right.
// Gear: GA.bandLoop around the ankles (src/gear/attach.js). Helpers: build/families/gear-g3attach.js (meta, standLeg, rep),
// as author-cable-standing-hip-flexion.js and author-resistance-band-standing-hip-abduction.js.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');

const meta = G.meta({
  id: 'band-standing-straight-leg-raise', name: 'Band Standing Straight Leg Raise', url: '',
  aliases: ['Mini band standing leg raise', 'Banded standing hip flexion', 'Standing straight leg raise with band'], bodyPart: 'Hips (hip flexors)', secondary: ['Thighs', 'Core'], equipment: ['Resistance band (mini loop around the ankles)'],
  mechanics: 'Isolation (hip flexion)', plane: 'Sagittal', side: 'right', cam: 'side',
  muscles: { target: ['hip_flexors_r'], synergist: ['quads_r'], stabilizer: ['glute_med_l', 'glute_max_l', 'core', 'calves_l'], lengthened: ['hamstrings_r'] },
  notes: { hip_flexors_r: 'Iliopsoas and rectus femoris lift the straight leg against the band (clinical opinion).', quads_r: 'Rectus femoris crosses the hip and keeps the knee long (clinical opinion).', glute_med_l: 'Holds the pelvis level on the stance leg (Boren 2011).', glute_max_l: 'Keeps the stance hip tall (clinical opinion).', core: 'Stops the trunk leaning back as the leg rises (Escamilla 2006).', calves_l: 'Balance on the stance foot (clinical opinion).', hamstrings_r: 'Lengthen at the top (clinical opinion).' },
  breathing: { pattern: 'Exhale as the leg rises, inhale as it lowers.', cadence: 'About 1.2 s up, 0.5 s hold, 1.8 s down' },
  rx: { reps: '10-15 per side', tempo: '1-0.5-2-0', progression: 'Stronger band, or a longer pause at the top' },
  phases: [
    { id: 'setup', label: 'Stand tall, band on', end: 0.8, cue: 'Loop the band around both ankles, stand tall on the left leg with the right foot just off the floor, hands on the hips.', w: 0.1 },
    { id: 'up', label: 'Straight leg forward and up', end: 2.0, breath: 'exhale', cue: 'Breathe out and lift the straight right leg forward and up, toes pointing up.', w: 1 },
    { id: 'hold', label: 'Pause', end: 2.5, cue: 'Pause with the trunk tall; do not lean back.', w: 1 },
    { id: 'down', label: 'Lower with control', end: 4.3, breath: 'inhale', cue: 'Breathe in and lower the leg slowly against the band.', w: 0.15 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Stop with the foot just off the floor; repeat, then switch legs.', w: 0.1 },
  ],
  mistakes: [['Leaning back to lift higher', 'Stay tall; stop where the pelvis starts to tuck.'], ['Bending the knee', 'Keep the knee long so the hip flexors do the work.'], ['Letting the band snap the leg down', 'Control the lowering, slower down than up.'], ['Hitching the stance hip', 'Keep the pelvis level over the stance foot.']],
  kin: [['Hip flexion', 'About 40-50 degrees with the knee near straight (clinical opinion)', []], ['Trunk', 'Tall, no backward lean (Escamilla 2006, trunk stability under limb load)', ['escamilla2006']], ['Band', 'Mini loop around both ankles; tension grows as the feet separate (elastic resistance, Andersen 2010)', ['andersen2010']], ['Tempo', 'Controlled, slower down (clinical opinion)', []]],
  safety: { cautions: ['Check the band for nicks before use; a snapping band can sting.'], modify: ['Poor balance: hold a wall with one hand.', 'Hip pinching at the top: lower range.'], regressions: ['Standing straight leg raise without the band.', 'Lying straight leg raise.'], progressions: ['Stronger band.', 'Longer pause at the top.'] },
  act: { hip_flexors_r: [0.1, 0.7], quads_r: [0.08, 0.42], glute_med_l: [0.25, 0.42], glute_max_l: [0.15, 0.25], core: [0.12, 0.3], calves_l: [0.2, 0.26] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [120, 0.6, 80] }],
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Straight leg rises forward' }, { id: 'hipAngle', kind: 'jointAngle', joint: 'hip_r', normBand: [40, 50], label: 'Hip flexion about 40-50 degrees' }],
  checks: { stillJoints: ['ankle_l', 'toe_l'], plantedContacts: ['leg_l'] },
});

const FLEX0 = +(process.env.F0 ?? 12), FLEX1 = 46, KNEE0 = +(process.env.K0 ?? 10), KNEE1 = 5;
const S = G.standLeg({ leg: (f) => ({ hip: { flex: FLEX0 + (FLEX1 - FLEX0) * f, abd: 3, rot: 0 }, knee: KNEE0 + (KNEE1 - KNEE0) * f, ankle: 12 }), lift: null });
const { poses, keyframes } = G.rep(S.poseAt);
const ex = H.module_(meta, S.contacts, poses, keyframes);
const band = GA.bandLoop({ where: 'ankles', id: 'miniband' });
ex.props = ex.props.concat([band]);
const B = G.bandProbe(band); let footMin = 1e9, trunkMax = 0;
const rep = H.loopReport(ex, { planted: S.planted, probe: (W) => { B.probe(W); footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); trunkMax = Math.max(trunkMax, G.trunkLean(W)); } });
const Wt = L.fk(poses.top, S.contacts);
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${FLEX0}° (foot just off the floor in front)`); set('Hip flexion', 'peak', `≈${FLEX1}° (channel); leg ${Math.round(G.legFwd(Wt))}° forward of vertical, knee ≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Trunk', 'setup', 'Tall'); set('Trunk', 'peak', `≤${Math.round(trunkMax)}° from vertical`);
set('Band', 'setup', `Around both ankles (${Math.round(B.gap[0])} cm apart)`); set('Band', 'peak', `Stretched to ${Math.round(B.gap[1])} cm between the ankles`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '1.2 s up, 0.5 s hold, 1.8 s down');
ex.checks.measure = { name: 'hipFlexion', min: FLEX1 - 5, max: FLEX1 + 5 };
console.log(`Band Standing Straight Leg Raise: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} footR ${footMin.toFixed(2)} trunk ${trunkMax.toFixed(1)} band ${G.fmt(B.gap)} clear ${B.clear.toFixed(1)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
if (footMin < 0.5) { console.error('FAIL: moving foot scuffs the floor'); process.exitCode = 1; }
if (B.clear < 0) { console.error('FAIL: legs overlap inside the band'); process.exitCode = 1; }
