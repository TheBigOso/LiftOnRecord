// Band Standing on Bosu Ball Single Leg Abduction: a mini
// band looped around both ankles. Stand tall with the left foot on the middle of a bosu dome (planted contact, the sole
// pressed about 1 cm into the soft dome), knee soft, hands on the hips. The straight right leg sweeps out to the side
// against the band to about 30 degrees of hip abduction, toes forward, pauses and returns slowly, staying off the dome.
// The unstable surface adds a balance demand. Poses from author-resistance-band-standing-hip-abduction.js (gear-g3attach
// standLeg) raised onto the dome (root and foot target lifted together). Authored on the right.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const GA = require('./families/gear-attach');
const G = require('./families/gear-g3attach');
const K = require('./families/b7-08');
const { V, clone } = L;

const meta = K.meta({ band: false,
  id: 'band-standing-on-bosu-ball-single-leg-abduction', name: 'Band Standing on Bosu Ball Single Leg Abduction', url: '',
  aliases: ['Bosu banded hip abduction', 'Mini band single-leg abduction on a bosu', 'Unstable-surface banded side leg raise'], bodyPart: 'Hips (gluteus medius)', secondary: ['Core'], equipment: ['Resistance band (mini loop around the ankles)', 'Bosu ball (dome up)'],
  mechanics: 'Isolation (hip abduction) with single-leg balance', plane: 'Frontal', side: 'right', cam: 'front', difficulty: 'Intermediate',
  muscles: { target: ['glute_med_r'], synergist: ['glute_max_r'], stabilizer: ['glute_med_l', 'core', 'obliques_l', 'calves_l', 'quads_l'], lengthened: ['adductors_r'] },
  notes: { glute_med_r: 'Prime mover of hip abduction; standing and side-lying abduction rank high for gluteus medius (Distefano 2009; Boren 2011).', glute_max_r: 'Upper fibres assist abduction (Selkowitz 2013).', glute_med_l: 'Holds the pelvis level over the stance leg, also working against the band (clinical opinion).', core: 'Keeps the trunk tall (clinical opinion).', obliques_l: 'Resists leaning away from the band (clinical opinion).', calves_l: 'Balance the stance foot on the soft dome (clinical opinion).', quads_l: 'Hold the stance knee soft on the dome (clinical opinion).', adductors_r: 'Lengthen as the leg moves out (clinical opinion).' },
  breathing: { pattern: 'Exhale as the leg moves out, inhale as it returns.', cadence: 'About 1.2 s out, 0.5 s hold, 1.8 s back' },
  rx: { reps: '10-15 per side', tempo: '1-0.5-2-0', progression: 'Stronger band, or a longer pause at the top' },
  phases: [
    { id: 'setup', label: 'Stand tall, band on', end: 0.8, cue: 'Band around both ankles; step the left foot onto the middle of the dome, stand tall, hands on the hips.', w: 0.05 },
    { id: 'out', label: 'Leg out to the side', end: 2.0, breath: 'exhale', cue: 'Breathe out and push the straight right leg out to the side, toes forward.', w: 1 },
    { id: 'hold', label: 'Pause', end: 2.5, cue: 'Pause at about 30 degrees with the pelvis level.', w: 1 },
    { id: 'back', label: 'Return with control', end: 4.3, breath: 'inhale', cue: 'Breathe in and let the band draw the leg back slowly.', w: 0.15 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Keep the right foot off the dome; repeat, then switch legs.', w: 0.05 },
  ],
  mistakes: [['Stance foot off-centre on the dome', 'Stand on the middle of the dome so it does not tip.'], ['Leaning over the stance leg', 'Stay tall; the hips do the work, not a side bend.'], ['Turning the toes up', 'Keep the toes forward so the hip does not rotate out.'], ['Letting the band snap back', 'Control the return; slower back than out.'], ['Hitching the hip', 'Keep the pelvis level; make the arc smaller if it tips.']],
  kin: [['Hip abduction', 'About 25-35 degrees against a band (clinical opinion); standing abduction excites the gluteus medius well (Distefano 2009; Boren 2011)', ['distefano2009', 'boren2011']], ['Pelvis and trunk', 'Pelvis level, trunk upright (clinical opinion)', []], ['Stance surface', 'Bosu dome: an unstable surface raises the balance demand (clinical opinion)', []], ['Band', 'Mini loop around both ankles; tension grows as the feet separate (elastic resistance, Andersen 2010)', ['andersen2010']], ['Tempo', 'Slow and controlled (clinical opinion)', []]],
  safety: { cautions: ['Check the band for nicks before use; a snapping band can sting.', 'Set the bosu on a non-slip floor away from furniture; step off if it tips.'], modify: ['Poor balance: hold a wall with one hand.'], regressions: ['Resistance band standing hip abduction (on the floor).'], progressions: ['Heavier band.', 'Eyes on a point farther away, longer pause.'] },
  act: { glute_med_r: [0.12, 0.72], glute_max_r: [0.06, 0.4], glute_med_l: [0.32, 0.55], core: [0.15, 0.32], obliques_l: [0.1, 0.3], calves_l: [0.28, 0.35], quads_l: [0.2, 0.26] },
  props: [],
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Leg sweeps out to the side' }, { id: 'hipAngle', kind: 'jointAngle', joint: 'hip_r', normBand: [25, 35], label: 'Hip abduction about 25-35 degrees' }],
  checks: { stillJoints: ['ankle_l', 'toe_l'], plantedContacts: ['leg_l'] },
});

const ABD0 = 4, ABD1 = 30;
const S = G.standLeg({ leg: (f) => ({ hip: { flex: 18 - 8 * f, abd: ABD0 + (ABD1 - ABD0) * f, rot: 0 }, knee: 40 - 28 * f, ankle: 0 }), lift: null, lean: (f) => 2 * f });
// raise the whole pose onto the dome: the stance sole sits SINK cm below the apex (soft dome under load)
const GA2 = GA.bosu({ x: 0, z: 0 }), SINK = 1;
const W00 = L.fk(S.poseAt(0), S.contacts), sole = H.bottomOf(W00, 'foot_l'), footC = V.lerp(W00.ankle_l.p, W00.toe_l.p, 0.45);
const BOSU = GA.bosu({ x: Math.round(footC[0] * 10) / 10, z: Math.round(footC[2] * 10) / 10 }), DY = BOSU.top - SINK - sole;
const lift = (p) => { const q = clone(p); q.root.pos[1] = Math.round((q.root.pos[1] + DY) * 1000) / 1000; for (const k of Object.keys(q.ik || {})) q.ik[k].target = [q.ik[k].target[0], Math.round((q.ik[k].target[1] + DY) * 1000) / 1000, q.ik[k].target[2]]; return q; };
const contacts = S.contacts.map((c) => c);
const { poses, keyframes } = G.rep((f) => lift(S.poseAt(f)));
const ex = H.module_(meta, S.contacts, poses, keyframes);
ex.props = [BOSU.prop];
const band = GA.bandLoop({ where: 'ankles', id: 'miniband' });
ex.props = ex.props.concat([band]);
const B = G.bandProbe(band); let footMin = 1e9, trunkMax = 0, domeGap = 1e9;
const rep = H.loopReport(ex, { planted: S.planted, probe: (W) => { B.probe(W); footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); for (const t of [0, 0.5, 1]) { const p = V.lerp(W.ankle_r.p, W.toe_r.p, t); const g = GA.bosuGap(BOSU, [p[0], H.bottomOf(W, 'foot_r'), p[2]]); if (g != null) domeGap = Math.min(domeGap, g); } trunkMax = Math.max(trunkMax, G.trunkLean(W)); } });
const Wr = L.fk(poses.rest, S.contacts), Wt = L.fk(poses.top, S.contacts);
if (domeGap < 0.5) { console.error(`FAIL: free foot into the dome ${domeGap}`); process.exitCode = 1; }
const set = H.setKin(ex);
set('Hip abduction', 'setup', `≈${ABD0}° (feet almost together)`); set('Hip abduction', 'peak', `≈${ABD1}° (joint channel); leg ${Math.round(G.legAbd(Wt))}° from vertical`);
set('Pelvis and trunk', 'setup', 'Tall, pelvis level over the stance foot'); set('Pelvis and trunk', 'peak', `≈${Math.round(trunkMax)}° lean (small)`);
set('Band', 'setup', `Around both ankles (legs ${Math.round(B.gap[0])} cm apart)`); set('Band', 'peak', `Stretched to ${Math.round(B.gap[1])} cm between the ankles`);
set('Stance surface', 'setup', `Left foot on the middle of the dome (${BOSU.top} cm high), sole ${SINK} cm into the dome`); set('Stance surface', 'peak', `Held; right foot at least ${Math.round(domeGap)} cm clear of the dome`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '1.2 s out, 0.5 s hold, 1.8 s back');
ex.checks.measure = { name: 'trunkFlexion', min: 0, max: Math.ceil(trunkMax + 2) };
console.log(`Band Bosu Single Leg Abduction: wrote ${K.finish(ex, rep)} DY ${DY.toFixed(1)} dome ${domeGap.toFixed(1)}\n  ${JSON.stringify(rep)} footR ${footMin.toFixed(2)} trunk ${trunkMax.toFixed(1)} leg ${r1(G.legAbd(Wr))}->${r1(G.legAbd(Wt))} band ${G.fmt(B.gap)} clear ${B.clear.toFixed(1)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }

if (B.clear < 0) { console.error('FAIL: legs overlap inside the band'); process.exitCode = 1; }
