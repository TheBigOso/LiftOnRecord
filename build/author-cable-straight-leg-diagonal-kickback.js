// Cable Straight Leg Diagonal Kickback: an ankle
// strap on the right ankle clipped to a low pulley in front of the athlete and a little toward the left. Standing on the
// left leg (planted contact) facing the tower, trunk hinged slightly forward, hands on the hips. The long right leg (knee
// almost straight) sweeps back and out on a diagonal (hip extension with abduction) to about 15 degrees behind vertical
// and 25 degrees out to the side, pauses, and returns under control until the foot is just in front of the stance foot.
// The pelvis stays level and square. Authored on the right. Gear: GA.ankleStrap on a low pulley (EQ.cableTower).
// Helpers: build/families/gear-g3attach.js (standing on one leg, rep rhythm, strap probe), b7-05.js (meta).
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');
const M = require('./families/b7-05');

const ID = 'cable-straight-leg-diagonal-kickback';
const meta = M.meta({
  id: ID, name: 'Cable Straight Leg Diagonal Kickback', url: '',
  aliases: ['Cable diagonal glute kickback', 'Standing cable kickback, straight leg, diagonal', 'Ankle-strap diagonal hip extension'], bodyPart: 'Hips (gluteus maximus and medius)', secondary: ['Hamstrings', 'Core'], equipment: ['Cable machine (low pulley)', 'Ankle strap'],
  mechanics: 'Isolation (hip extension with abduction)', plane: 'Multiplanar', side: 'right', cam: 'threeQuarter',
  muscles: { target: ['glute_max_r', 'glute_med_r'], synergist: ['hamstrings_r'], stabilizer: ['glute_med_l', 'glute_max_l', 'core', 'obliques_r', 'obliques_l', 'calves_l'], lengthened: ['hip_flexors_r', 'adductors_r'] },
  notes: { glute_max_r: 'Drives the hip into extension; the cable keeps tension through the arc (Macadam 2019; Neto 2020).', glute_med_r: 'The outward part of the diagonal adds hip abduction (Selkowitz 2013; Boren 2011).', hamstrings_r: 'Assist hip extension with the knee long (clinical opinion).', glute_med_l: 'Holds the pelvis level on the stance leg (Boren 2011).', glute_max_l: 'Keeps the stance hip extended (clinical opinion).', core: 'Stops the low back arching (clinical opinion).', obliques_r: 'Stop the pelvis rotating open (clinical opinion).', obliques_l: 'Stop the pelvis rotating open (clinical opinion).', calves_l: 'Balance (clinical opinion).', hip_flexors_r: 'Lengthen as the leg goes back (clinical opinion).', adductors_r: 'Lengthen as the leg goes out (clinical opinion).' },
  breathing: { pattern: 'Exhale as the leg sweeps back, inhale as it returns.', cadence: 'About 1.2 s back, 0.5 s hold, 1.8 s forward' },
  rx: { reps: '12-15 per side', tempo: '1-0.5-2-0', progression: 'Add a plate on the stack once 15 controlled reps are easy' },
  phases: [
    { id: 'setup', label: 'Stand, strap on', end: 0.8, cue: 'Strap the right ankle to the low pulley in front of you; stand on the left leg, hinge slightly forward, hands on the hips.', w: 0.1 },
    { id: 'back', label: 'Sweep back and out', end: 2.0, breath: 'exhale', cue: 'Breathe out and sweep the long right leg back and out on a diagonal, toes pointing down.', w: 1 },
    { id: 'hold', label: 'Squeeze', end: 2.5, cue: 'Squeeze the glute; keep the hips square and the back flat.', w: 1 },
    { id: 'return', label: 'Return with control', end: 4.3, breath: 'inhale', cue: 'Breathe in and let the cable draw the leg forward and in slowly.', w: 0.15 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Stop with the foot just in front of the stance foot; repeat, then switch legs.', w: 0.1 },
  ],
  mistakes: [['Arching the low back to swing higher', 'Stop where the pelvis starts to tip; brace the abs.'], ['Turning the hips open', 'Keep both hip bones facing the tower.'], ['Bending the knee', 'Keep the leg long so the glute does the work.'], ['Letting the stack yank the leg forward', 'Control the return.']],
  kin: [['Hip extension', 'About 10-20 degrees behind vertical (clinical opinion); hip extension excites the gluteus maximus (Macadam 2019)', ['macadam2019', 'neto2020']], ['Hip abduction', 'About 20-30 degrees out on the diagonal (clinical opinion; Selkowitz 2013)', ['selkowitz2013']], ['Stance', 'Single leg, slight forward hinge (clinical opinion)', ['boren2011']], ['Cable line', 'Low pulley in front of and slightly across from the strapped ankle (standard setup)', []], ['Tempo', 'Controlled, slower return (clinical opinion)', []]],
  safety: { cautions: ['Check the strap is snug and the clip is closed before each set.'], modify: ['Poor balance: hold the tower with both hands.', 'Low-back discomfort: smaller range.'], regressions: ['Standing glute kickback without load.'], progressions: ['Heavier stack.', 'Longer squeeze at the end.'] },
  act: { glute_max_r: [0.1, 0.72], glute_med_r: [0.1, 0.55], hamstrings_r: [0.08, 0.4], glute_med_l: [0.25, 0.42], glute_max_l: [0.15, 0.25], core: [0.12, 0.3], obliques_r: [0.08, 0.2], obliques_l: [0.08, 0.2], calves_l: [0.2, 0.26] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [120, 0.6, 80] }],
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Leg sweeps back and out' }],
  checks: { stillJoints: ['ankle_l', 'toe_l'], plantedContacts: ['leg_l'] },
});

const F0 = 8, F1 = -16, A0 = 3, A1 = 26, HINGE = 14;
const S = G.standLeg({ hinge: HINGE, leg: (f) => ({ hip: { flex: F0 + (F1 - F0) * f, abd: A0 + (A1 - A0) * f, rot: 4 * f }, knee: 5, ankle: -8 }), lift: 2.5 });
const { poses, keyframes } = G.rep(S.poseAt);
const ex = H.module_(meta, S.contacts, poses, keyframes);
const W0 = L.fk(poses.rest, S.contacts);
const PULLEY = [r1(W0.ankle_r.p[0] + 75), 12, r1(W0.ankle_r.p[2] - 16)];
const strap = GA.ankleStrap(PULLEY, { side: 'r', ring: [1, 0, -0.2], id: 'strap', schemaAttachment: 'ankle_strap' });
ex.props = ex.props.concat([EQ.cableTower(PULLEY, { offset: [12, 0], id: 'tower' }), strap]);
const CP = G.strapProbe(strap); let footMin = 1e9;
const rep = H.loopReport(ex, { planted: S.planted, probe: (W) => { CP.probe(W); footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); } });
const Wt = L.fk(poses.top, S.contacts);
const set = H.setKin(ex);
set('Hip extension', 'setup', `Hip ≈${F0}° flexion (foot just in front of the stance foot)`); set('Hip extension', 'peak', `Leg ${Math.round(-G.legFwd(Wt))}° behind vertical (hip channel ${F1}°)`);
set('Hip abduction', 'setup', `≈${A0}°`); set('Hip abduction', 'peak', `≈${A1}° (leg ${Math.round(G.legAbd(Wt))}° out from vertical)`);
set('Stance', 'setup', `Left leg, trunk hinged ≈${Math.round(G.trunkLean(W0))}° forward, hands on the hips`); set('Stance', 'peak', 'Unchanged; left foot planted');
set('Cable line', 'setup', `Pulley in front at ankle height; cable ${Math.round(CP.cable[0])} cm`); set('Cable line', 'peak', `Cable ${Math.round(CP.cable[1])} cm; clears the body by ${CP.line.d.toFixed(1)} cm or more`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '1.2 s back, 0.5 s squeeze, 1.8 s forward');
ex.checks.measure = { name: 'trunkFlexion', min: HINGE - 6, max: HINGE + 8 };
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} footR ${footMin.toFixed(2)} line ${JSON.stringify(CP.line)} cable ${G.fmt(CP.cable)}`);
if (rep.slide > 0.05) M.fail(ID, 'planted foot slides');
if (footMin < 0.5) M.fail(ID, 'moving foot scuffs the floor');
if (CP.line.d < 0.5) M.fail(ID, 'cable passes through the body');
