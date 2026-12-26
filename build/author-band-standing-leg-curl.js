// Band Standing Leg Curl: a mini band looped around both
// ankles. Stand tall on the left leg (planted contact), hands on the hips. Keeping the thighs side by side, the right
// knee bends and the heel curls up toward the buttock against the band to about 100 degrees of knee flexion, pauses, and
// lowers slowly until the foot hovers just behind the left. Pelvis level, no arching. Authored on the right. Poses from
// gear-g3attach standLeg; GA.bandLoop around the ankles (src/gear/attach.js).
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');
const K = require('./families/b7-08');

const meta = K.meta({ band: false,
  id: 'band-standing-leg-curl', name: 'Band Standing Leg Curl', url: '',
  aliases: ['Standing banded hamstring curl', 'Mini band standing leg curl', 'Standing band knee flexion'], bodyPart: 'Thighs (hamstrings)', secondary: ['Calves', 'Hips'], equipment: ['Resistance band (mini loop around the ankles)'],
  mechanics: 'Isolation (knee flexion)', plane: 'Sagittal', side: 'right', cam: 'side',
  muscles: { target: ['hamstrings_r'], synergist: ['calves_r'], stabilizer: ['glute_med_l', 'glute_max_r', 'core', 'calves_l'], lengthened: ['quads_r'] },
  notes: { hamstrings_r: 'Prime movers of knee flexion (clinical opinion; Escamilla 1998 on knee flexor loading).', calves_r: 'Gastrocnemius assists knee flexion (clinical opinion).', glute_med_l: 'Holds the pelvis level over the stance leg (Boren 2011).', glute_max_r: 'Keeps the thigh from drifting forward (clinical opinion).', core: 'Stops the low back arching (clinical opinion).', calves_l: 'Balance on the stance foot (clinical opinion).', quads_r: 'Lengthen as the knee bends (clinical opinion).' },
  breathing: { pattern: 'Exhale as the heel curls up, inhale as it lowers.', cadence: 'About 1.2 s up, 0.5 s hold, 1.8 s down' },
  rx: { reps: '12-20 per side', tempo: '1-0.5-2-0', progression: 'Stronger band, or a longer pause at the top' },
  phases: [
    { id: 'setup', label: 'Stand tall, band on', end: 0.8, cue: 'Loop the band around both ankles, stand tall on the left leg, hands on the hips.', w: 0.05 },
    { id: 'curl', label: 'Curl the heel up', end: 2.0, breath: 'exhale', cue: 'Breathe out and curl the right heel up toward the buttock; thighs stay together.', w: 1 },
    { id: 'hold', label: 'Pause', end: 2.5, cue: 'Squeeze the hamstring at the top; hips stay level and forward.', w: 1 },
    { id: 'back', label: 'Lower with control', end: 4.3, breath: 'inhale', cue: 'Breathe in and lower the foot slowly against the band.', w: 0.15 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Keep the foot just off the floor; repeat, then switch legs.', w: 0.05 },
  ],
  mistakes: [['Thigh swinging forward', 'Keep the right knee beside the left; only the shin moves.'], ['Arching the low back', 'Brace the trunk and keep the hips under you.'], ['Letting the band snap the foot down', 'Lower slower than you curl.'], ['Leaning forward', 'Stand tall.']],
  kin: [['Knee flexion', 'From about 45 degrees (foot just off the floor) to about 100 degrees (clinical opinion)', []], ['Thigh', 'Stays about vertical beside the stance thigh (clinical opinion)', []], ['Band', 'Mini loop around both ankles; tension grows as the feet separate (elastic resistance, Andersen 2010)', ['andersen2010']], ['Tempo', 'Slow and controlled (clinical opinion)', []]],
  safety: { cautions: ['Check the band for nicks before use; a snapping band can sting.', 'Hamstring cramp: stop, straighten the leg and rest.'], modify: ['Poor balance: hold a wall with one hand.'], regressions: ['Band lying leg curl.'], progressions: ['Heavier band.', 'Longer pause at the top.'] },
  act: { hamstrings_r: [0.12, 0.75], calves_r: [0.1, 0.35], glute_med_l: [0.28, 0.4], glute_max_r: [0.1, 0.25], core: [0.12, 0.22], calves_l: [0.2, 0.26] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [120, 0.6, 80] }],
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Heel curls toward the buttock' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [90, 110], label: 'Knee flexion about 90-110 degrees' }],
  checks: { stillJoints: ['ankle_l', 'toe_l'], plantedContacts: ['leg_l'] },
});

const K0 = 46, K1 = 104;
const S = G.standLeg({ leg: (f) => ({ hip: { flex: 6 - 6 * f, abd: 3, rot: 0 }, knee: K0 + (K1 - K0) * f, ankle: -12 }), lift: 1.5, lean: 0 });
const { poses, keyframes } = G.rep(S.poseAt);
const ex = H.module_(meta, S.contacts, poses, keyframes);
const band = GA.bandLoop({ where: 'ankles', id: 'miniband' });
ex.props = ex.props.concat([band]);
const B = G.bandProbe(band); let footMin = 1e9, trunkMax = 0, buttock = 1e9;
const rep = H.loopReport(ex, { planted: S.planted, probe: (W) => { B.probe(W); footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); buttock = Math.min(buttock, require('./families/equip').segmentClear(W, W.ankle_r.p, W.knee_r.p, 4, { skip: /^(shank|calf|foot|thigh|quad)_r$/ }).d); trunkMax = Math.max(trunkMax, G.trunkLean(W)); } });
const Wr = L.fk(poses.rest, S.contacts), Wt = L.fk(poses.top, S.contacts);
const set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wr, 'r'))}° (foot just off the floor)`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Thigh', 'setup', `${Math.round(G.thighFwd(Wr))}° from vertical`); set('Thigh', 'peak', `${Math.round(G.thighFwd(Wt))}° (beside the stance thigh)`);
if (buttock < 0) { console.error(`FAIL: shin into the body ${buttock}`); process.exitCode = 1; }
set('Band', 'setup', `Around both ankles (legs ${Math.round(B.gap[0])} cm apart)`); set('Band', 'peak', `Stretched to ${Math.round(B.gap[1])} cm between the ankles`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '1.2 s up, 0.5 s hold, 1.8 s down');
ex.checks.measure = { name: 'trunkFlexion', min: 0, max: Math.ceil(trunkMax + 2) };
console.log(`Band Standing Leg Curl: wrote ${K.finish(ex, rep)} shin clear ${buttock.toFixed(1)}\n  ${JSON.stringify(rep)} footR ${footMin.toFixed(2)} trunk ${trunkMax.toFixed(1)} band ${G.fmt(B.gap)} clear ${B.clear.toFixed(1)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
if (footMin < 0.5) { console.error('FAIL: moving foot scuffs the floor'); process.exitCode = 1; }
if (B.clear < 0) { console.error('FAIL: legs overlap inside the band'); process.exitCode = 1; }
