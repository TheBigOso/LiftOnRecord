// Band Side Step with Horizontal Pallof Hold:
// standing side-on to a rack in a quarter squat, feet hip width, a band looped
// round the rack upright on the right at chest height. Both hands hold the band pressed out at arm's length in front of
// the chest (Pallof hold) and the trunk resists the band's turning pull throughout. Holding the press, the right foot
// steps out to the side and back in, then the left foot steps out and back, chest square to the front. Bilateral.
// Stepping body from b7-08 stepOut (b4-power lunge family), arms by b5-bandcore armSide on every pose
// (build/families/b8-37.js stepPallof).
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const K = require('./families/b7-08');
const X = require('./families/b8-37');

const m = K.meta({
  id: 'band-side-step-with-horizontal-pallof-hold', name: 'Band Side Step with Horizontal Pallof Hold', url: '',
  aliases: ['Pallof press lateral step', 'Band anti-rotation side step', 'Side step with Pallof hold'], bodyPart: 'Hips (glute medius)', secondary: ['Waist (obliques, core)', 'Thighs'],
  equipment: ['Resistance band', 'Rack upright (band anchor at chest height)'], mechanics: 'Compound (lateral step under an anti-rotation hold)', plane: 'Multiplanar', side: 'bilateral', cam: 'front', difficulty: 'Intermediate',
  muscles: { target: ['glute_med_r', 'glute_med_l', 'obliques_r', 'obliques_l', 'core'], synergist: ['glute_max_r', 'glute_max_l', 'quads_r', 'quads_l', 'adductors_r', 'adductors_l'], stabilizer: ['ant_deltoid_r', 'ant_deltoid_l', 'pec_r', 'pec_l', 'triceps_r', 'triceps_l', 'serratus_r', 'serratus_l', 'spinal_extensors_r', 'spinal_extensors_l', 'calves_r', 'calves_l'] },
  notes: { glute_med_r: 'Abducts the stepping leg and holds the pelvis level over the stance leg (Boren 2011).', obliques_r: 'Resist the band turning the trunk toward the anchor (anti-rotation; clinical opinion).', core: 'Holds the trunk square under the band pull (Oliva-Lozano 2020).', glute_max_r: 'Holds the quarter squat (clinical opinion).', quads_r: 'Hold the quarter squat (clinical opinion).', adductors_r: 'Control the trailing leg as the feet come together (clinical opinion).', ant_deltoid_r: 'Hold the arms out in front (clinical opinion).', pec_r: 'Keeps the hands on the midline against the band (clinical opinion).', triceps_r: 'Keep the elbows straight (clinical opinion).', serratus_r: 'Holds the shoulder blades forward on the ribs (clinical opinion).', spinal_extensors_r: 'Keep the back neutral in the squat (clinical opinion).', calves_r: 'Balance through the steps (clinical opinion).' },
  breathing: { pattern: 'Breathe steadily; brace before each step.', cadence: 'About 1 s per step out, 1 s back' },
  rx: { reps: '6-10 steps each way', tempo: 'Slow, controlled steps', progression: 'Stronger band, wider steps, or a deeper squat' },
  phases: [
    { id: 'setup', label: 'Press out and hold', end: 0.8, cue: 'Side-on to the rack, quarter squat, band at chest height on your right; press the hands straight out in front and hold.', w: 0.35 },
    { id: 'outR', label: 'Right foot out', end: 2.0, cue: 'Step the right foot out to the side; hands stay on the midline, chest square.', w: 0.8 },
    { id: 'inR', label: 'Right foot back', end: 3.2, cue: 'Bring the right foot back in under control.', w: 0.6 },
    { id: 'outL', label: 'Left foot out', end: 4.4, cue: 'Step the left foot out; do not let the band turn you.', w: 0.8 },
    { id: 'inL', label: 'Left foot back', end: 5.6, cue: 'Bring the left foot back in; keep the press and the squat.', w: 0.6 },
  ],
  mistakes: [['Hands drifting toward the anchor', 'Keep the hands on the midline, arms straight.'], ['Trunk turning or leaning', 'Hips and shoulders stay square to the front.'], ['Standing up between steps', 'Stay in the quarter squat.'], ['Feet dragging', 'Lift and place each foot.']],
  kin: [['Steps', 'Side steps of about a foot length, quarter squat (clinical opinion)', []], ['Pallof hold', 'Hands pressed out at chest height on the midline throughout (anti-rotation; clinical opinion)', []], ['Band', 'Anchored at chest height to the side; elastic resistance (Andersen 2010)', ['andersen2010']], ['Tempo', 'Slow, controlled steps (clinical opinion)', []]],
  safety: { cautions: ['Clear the floor around you before stepping.'], modify: ['Smaller steps or a lighter band.'], regressions: ['Band horizontal Pallof press (feet still).'], progressions: ['Stronger band.', 'Wider steps.'] },
  act: { glute_med_r: [0.3, 0.6], glute_med_l: [0.3, 0.6], obliques_r: [0.35, 0.5], obliques_l: [0.35, 0.5], core: [0.35, 0.5], glute_max_r: [0.2, 0.35], glute_max_l: [0.2, 0.35], quads_r: [0.25, 0.4], quads_l: [0.25, 0.4], adductors_r: [0.1, 0.2], adductors_l: [0.1, 0.2], ant_deltoid_r: [0.25, 0.3], ant_deltoid_l: [0.25, 0.3], pec_r: [0.15, 0.2], pec_l: [0.15, 0.2], triceps_r: [0.1, 0.15], triceps_l: [0.1, 0.15], serratus_r: [0.12, 0.15], serratus_l: [0.12, 0.15], spinal_extensors_r: [0.15, 0.2], spinal_extensors_l: [0.15, 0.2], calves_r: [0.12, 0.2], calves_l: [0.12, 0.2] },
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Right foot steps out' }],
  checks: { plantedContacts: [] },
});

const R = X.stepPallof(m, { reach: +(process.env.REACH ?? 52.5) });
const { ex, rep, W0, Ww, band, len, gw, ANCHOR } = R;
const set = H.setKin(ex);
set('Steps', 'setup', `Feet ${Math.round(2 * R.o.half)} cm apart, knees ≈${Math.round(H.kneeOf(W0, 'r'))}°`); set('Steps', 'peak', `Step ${R.o.step} cm, feet ${Math.round(Ww.ankle_r.p[2] - Ww.ankle_l.p[2])} cm apart, knees ≈${Math.round(H.kneeOf(Ww, 'r'))}°`);
set('Pallof hold', 'setup', `Hands ${R.o.reach} cm in front of the shoulders, ${R.o.drop} cm below`); set('Pallof hold', 'peak', `Unchanged through the steps (grip width ${gw.map((v) => v.toFixed(1)).join('-')} cm)`);
set('Band', 'setup', `Looped round the upright ${R.o.anchorZ} cm to the right at ${ANCHOR[1]} cm; strands ${Math.round(len[0])} cm`); set('Band', 'peak', `Strands up to ${Math.round(len[1])} cm; at least ${r1(band.d)} cm from the body`);
set('Tempo', 'setup', 'Press out 0.8 s'); set('Tempo', 'peak', '1.2 s per step out, 1.2 s back');
ex.checks.plantedContacts = [];
console.log(`Side Step Pallof Hold: wrote ${K.finish(ex, rep, { measure: 'kneeFlexion' })}\n  err ${JSON.stringify(R.err.s0)} ${JSON.stringify(R.err.rDn)}\n  ${JSON.stringify(rep)} band ${JSON.stringify(band)} len ${len.map(Math.round)} gw ${gw.map((v) => v.toFixed(1))} foot ${R.footMin.toFixed(1)}`);
