// Resistance Band Squat Step Out: a mini band just above
// both knees, feet hip width in a half squat (hips back, chest up), hands on the hips. Staying low, the right foot steps
// out wide against the band into a wide squat, pauses, and steps back in; then the left foot steps out and back. Planted
// feet are flat leg contacts; a stepping foot is lifted (contact weight 0) and set down flat (b7-08 stepOut, lunge-family
// body as in author-dumbbell-lateral-walk.js). Bilateral (both sides every loop).
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const K = require('./families/b7-08');

const m = K.meta({ band: false,
  id: 'resistance-band-squat-step-out', name: 'Resistance Band Squat Step Out', url: '',
  aliases: ['Banded squat step-out', 'Mini band squat with side step', 'Squat walk-out with knee band'], bodyPart: 'Hips (gluteus medius)', secondary: ['Thighs (quadriceps)', 'Glutes'],
  equipment: ['Resistance band (mini loop above the knees)'], mechanics: 'Compound (hip abduction in a squat)', plane: 'Frontal', side: 'bilateral', cam: 'front',
  muscles: { target: ['glute_med_r', 'glute_med_l'], synergist: ['glute_max_r', 'glute_max_l', 'quads_r', 'quads_l'], stabilizer: ['adductors_r', 'adductors_l', 'calves_r', 'calves_l', 'core'] },
  notes: { glute_med_r: 'Steps the leg out against the band and holds the stance knee out; banded side steps load the gluteus medius (Macadam 2015).', glute_max_r: 'Holds the squat and assists abduction (Selkowitz 2013).', quads_r: 'Hold the half squat (clinical opinion).', adductors_r: 'Control the step back in (clinical opinion).', calves_r: 'Balance (clinical opinion).', core: 'Keeps the chest up (clinical opinion).' },
  breathing: { pattern: 'Breathe out as you step out, breathe in as you step back.', cadence: 'About 1 s out, 1 s in, each side' },
  rx: { reps: '8-12 per side', tempo: 'Controlled steps', progression: 'Stronger band, deeper squat, or band around the ankles' },
  phases: [
    { id: 'setup', label: 'Half squat, band on', end: 0.6, cue: 'Band above the knees, feet hip width; sit into a half squat, hands on the hips.', w: 0.3 },
    { id: 'outR', label: 'Right foot out', end: 1.7, breath: 'exhale', cue: 'Stay low and step the right foot out wide; knees push out against the band.', w: 1 },
    { id: 'inR', label: 'Right foot in', end: 2.7, breath: 'inhale', cue: 'Step the right foot back in under control, staying low.', w: 0.5 },
    { id: 'outL', label: 'Left foot out', end: 3.8, breath: 'exhale', cue: 'Step the left foot out wide.', w: 1 },
    { id: 'inL', label: 'Left foot in', end: 4.8, breath: 'inhale', cue: 'Step back in; keep tension on the band.', w: 0.4 },
  ],
  mistakes: [['Standing up between steps', 'Stay in the half squat the whole set.'], ['Knees caving in', 'Push the knees out against the band.'], ['Leaning the trunk over the stance leg', 'Keep the chest up and level.'], ['Dragging the foot', 'Lift the foot and set it down flat.']],
  kin: [['Knee flexion', 'Half squat held, deeper in the wide stance (clinical opinion)', []], ['Step width', 'Feet hip width to a wide stance (clinical opinion)', []], ['Band', 'Mini loop above both knees; banded lateral steps excite the gluteus medius (Macadam 2015)', ['macadam2015']], ['Trunk', 'Hips back, chest up (clinical opinion)', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Check the band for nicks before use.'], modify: ['Knee discomfort: a shallower squat.'], regressions: ['Standing band hip abduction.'], progressions: ['Band around the ankles.', 'Stronger band.'] },
  act: { glute_med_r: [0.3, 0.7], glute_med_l: [0.3, 0.7], glute_max_r: [0.25, 0.5], glute_max_l: [0.25, 0.5], quads_r: [0.3, 0.5], quads_l: [0.3, 0.5], adductors_r: [0.1, 0.25], adductors_l: [0.1, 0.25], calves_r: [0.15, 0.25], calves_l: [0.15, 0.25], core: [0.15, 0.25] },
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0.6, to: 1.7, label: 'Right foot steps out' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const R = K.stepOut(m, { half: 12, step: 30, knee: 48, wide: 54, lift: 5, pitch: -16, where: 'knees' });
const { ex, rep, lr, band, W0, Ww, o } = R, set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}° (half squat)`); set('Knee flexion', 'peak', `${lr.kneeR[0]}-${lr.kneeR[1]}° right, ${lr.kneeL[0]}-${lr.kneeL[1]}° left over the loop`);
set('Step width', 'setup', `Feet ${2 * o.half} cm apart (ankle centres)`); set('Step width', 'peak', `${2 * o.half + o.step} cm apart in the wide squat`);
set('Band', 'setup', `Above both knees (${Math.round(band.gap[0])} cm apart)`); set('Band', 'peak', `Stretched to ${Math.round(band.gap[1])} cm in the wide stance`);
set('Trunk', 'setup', `${K.d0(K.trunkLean(W0))} forward (hips back, chest up)`); set('Trunk', 'peak', `${K.d0(K.trunkLean(Ww))} forward in the wide squat`);
set('Tempo', 'setup', 'Settle 0.6 s in the half squat'); set('Tempo', 'peak', 'About 1 s out and 1 s back in, each side');
console.log(`Band Squat Step Out: wrote ${K.finish(ex, rep, { measure: 'kneeFlexion', pad: 4 })}\n  ${JSON.stringify(lr)} band ${band.gap.map(Math.round)} clear ${band.clear.toFixed(1)} footMin ${R.footMin.toFixed(2)}`);
