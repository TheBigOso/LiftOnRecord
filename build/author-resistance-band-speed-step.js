// Resistance Band Speed Step:
// a mini band around both ankles, athletic quarter-squat stance, hands on the
// hips. Quick short steps: the right foot taps out to the side against the band and straight back in, then the left,
// staying low and light on the feet. Planted
// feet are flat leg contacts; a stepping foot is lifted (contact weight 0) and set down flat (b7-08 stepOut, lunge-family
// body as in author-dumbbell-lateral-walk.js). Bilateral (both sides every loop).
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const K = require('./families/b7-08');

const m = K.meta({ band: false,
  id: 'resistance-band-speed-step', name: 'Resistance Band Speed Step', url: '',
  aliases: ['Banded quick side steps', 'Mini band speed step-outs', 'Band ankle tap-outs'], bodyPart: 'Hips (gluteus medius)', secondary: ['Thighs (quadriceps)', 'Calves'],
  equipment: ['Resistance band (mini loop around the ankles)'], mechanics: 'Compound (quick hip abduction steps)', plane: 'Frontal', side: 'bilateral', cam: 'front',
  muscles: { target: ['glute_med_r', 'glute_med_l'], synergist: ['glute_max_r', 'glute_max_l', 'quads_r', 'quads_l'], stabilizer: ['adductors_r', 'adductors_l', 'calves_r', 'calves_l', 'core'] },
  notes: { glute_med_r: 'Drives each quick step out against the band and steadies the stance hip (Macadam 2015).', glute_max_r: 'Holds the squat and assists abduction (Selkowitz 2013).', quads_r: 'Hold the quarter squat (clinical opinion).', adductors_r: 'Control the step back in (clinical opinion).', calves_r: 'Keep the steps light and springy (clinical opinion).', core: 'Keeps the chest up (clinical opinion).' },
  breathing: { pattern: 'Breathe steadily; short breaths with the quick steps.', cadence: 'About 0.35 s per step' },
  rx: { sets: '3-4', reps: '20-30 s of steps', tempo: 'Fast, controlled', rest: '30-60 s', progression: 'Stronger band, or longer bouts' },
  phases: [
    { id: 'setup', label: 'Athletic stance', end: 0.4, cue: 'Band around the ankles, feet hip width; quarter squat, weight on the balls of the feet, hands on the hips.', w: 0.4 },
    { id: 'outR', label: 'Right step out', end: 0.8, cue: 'Quick: tap the right foot out against the band.', w: 1 },
    { id: 'inR', label: 'Right step in', end: 1.2, cue: 'Snap it back under the hip.', w: 0.7 },
    { id: 'outL', label: 'Left step out', end: 1.6, cue: 'Tap the left foot out.', w: 1 },
    { id: 'inL', label: 'Left step in', end: 2.0, cue: 'Back in; keep it quick and low.', w: 0.6 },
  ],
  mistakes: [['Standing tall', 'Stay in the quarter squat.'], ['Slow, heavy steps', 'Stay light and quick; short steps are fine.'], ['Feet coming together fully', 'Keep tension on the band between steps.'], ['Leaning over the stance leg', 'Keep the chest up and level.']],
  kin: [['Knee flexion', 'Quarter squat held (clinical opinion)', []], ['Step width', 'Short quick steps out from hip width (clinical opinion)', []], ['Band', 'Mini loop around both ankles; banded lateral steps excite the gluteus medius (Macadam 2015)', ['macadam2015']], ['Trunk', 'Hips back, chest up (clinical opinion)', []], ['Tempo', 'Fast, about 0.4 s per step (clinical opinion)', []]],
  safety: { cautions: ['Check the band for nicks before use.', 'Use a non-slip floor.'], modify: ['Knee or ankle discomfort: slower steps.'], regressions: ['Resistance band squat step out (slow).'], progressions: ['Stronger band.', 'Longer bouts.'] },
  act: { glute_med_r: [0.3, 0.65], glute_med_l: [0.3, 0.65], glute_max_r: [0.2, 0.35], glute_max_l: [0.2, 0.35], quads_r: [0.25, 0.4], quads_l: [0.25, 0.4], adductors_r: [0.1, 0.2], adductors_l: [0.1, 0.2], calves_r: [0.25, 0.4], calves_l: [0.25, 0.4], core: [0.15, 0.25] },
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0.4, to: 0.8, label: 'Quick step out' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const R = K.stepOut(m, { half: 11, step: 20, knee: 30, wide: 33, lift: 4, pitch: -10, where: 'ankles' });
const { ex, rep, lr, band, W0, Ww, o } = R, set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}° (quarter squat)`); set('Knee flexion', 'peak', `${lr.kneeR[0]}-${lr.kneeR[1]}° right, ${lr.kneeL[0]}-${lr.kneeL[1]}° left over the loop`);
set('Step width', 'setup', `Feet ${2 * o.half} cm apart (ankle centres)`); set('Step width', 'peak', `${2 * o.half + o.step} cm apart at each step out`);
set('Band', 'setup', `Around both ankles (${Math.round(band.gap[0])} cm apart)`); set('Band', 'peak', `Stretched to ${Math.round(band.gap[1])} cm at each step out`);
set('Trunk', 'setup', `${K.d0(K.trunkLean(W0))} forward (hips back, chest up)`); set('Trunk', 'peak', `${K.d0(K.trunkLean(Ww))} forward with a foot out`);
set('Tempo', 'setup', 'Settle 0.4 s'); set('Tempo', 'peak', 'About 0.4 s per step: out, in, out, in in 1.6 s');
console.log(`Band Speed Step: wrote ${K.finish(ex, rep, { measure: 'kneeFlexion', pad: 4 })}\n  ${JSON.stringify(lr)} band ${band.gap.map(Math.round)} clear ${band.clear.toFixed(1)} footMin ${R.footMin.toFixed(2)}`);
