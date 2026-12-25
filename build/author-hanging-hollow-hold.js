// Hanging Hollow Hold:
// isometric hollow-body position in a hang from a free-standing pull-up bar, overhand grip a little wider than the
// shoulders. From a dead hang set the shoulders, tuck the pelvis under (posterior tilt), squeeze the glutes and bring the
// straight legs slightly in front of the body so it forms a shallow banana curve; hold without swinging, then relax.
// Bilateral. Hands planted on the bar; root solved per key (families/b8-62 hangCore over b6-16 hanging).
const L = require('./lib');
const F = require('./families/b7-22');
const HF = require('./families/b6-16');
const C = require('./families/b8-62');

const ID = 'hanging-hollow-hold';
const meta = F.meta({
  id: ID, name: 'Hanging Hollow Hold', url: '',
  aliases: ['Hollow hang', 'Hanging hollow body hold', 'Active hollow hang'], bodyPart: 'Waist (abs)', secondary: ['Hip flexors', 'Forearms (grip)', 'Lats and shoulders (hang)'],
  equipment: ['Pull-up bar'], difficulty: 'Intermediate', mechanics: 'Isometric (posterior pelvic tilt and slight hip flexion held in a hang)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: ['core'], synergist: F.both('obliques', 'hip_flexors', 'glute_max'), stabilizer: F.both('lats', 'forearm_flexors', 'rhomboids_midtrap', 'serratus', 'quads'), lengthened: [] },
  notes: F.notes2({ core: 'Rectus abdominis holds the pelvis tucked under (Escamilla 2006).', obliques: 'Help hold the hollow (Escamilla 2006).', hip_flexors: 'Hold the legs a little in front of the body (clinical opinion).', glute_max: 'Squeezed to keep the pelvis tucked (clinical opinion).', lats: 'Keep the shoulders set and the arms pressing the bar down (clinical opinion).', forearm_flexors: 'Hold the bar (clinical opinion).', rhomboids_midtrap: 'Hold the shoulder blades (clinical opinion).', serratus: 'Steadies the shoulder blades (clinical opinion).', quads: 'Keep the knees straight (clinical opinion).' }),
  breathing: { pattern: 'Short steady breaths into the belly without losing the tuck.', cadence: 'Hold 15-30 s' },
  rx: { sets: '3-4', reps: '1 hold', tempo: 'Hold 15-30 s', rest: '60 s', load: 'Bodyweight', progression: 'Longer holds, then hanging L sit' },
  phases: [
    { id: 'hang', label: 'Dead hang', end: 0.6, cue: 'Hang still, legs straight.', w: 0.1 },
    { id: 'set', label: 'Set', end: 1.0, cue: 'Pull the shoulders down and press the bar toward the hips.', w: 0.4 },
    { id: 'hollow', label: 'Hollow', end: 1.8, breath: 'exhale', cue: 'Tuck the pelvis, squeeze the glutes, legs slightly forward.', w: 1 },
    { id: 'hold', label: 'Hold', end: 4.4, cue: 'Hold the banana shape: ribs down, toes pointed, no swing.', w: 1 },
    { id: 'relax', label: 'Relax', end: 5.2, breath: 'inhale', cue: 'Ease back to a still hang.', w: 0.1 },
  ],
  mistakes: [['Arching the low back', 'Ribs down and pelvis tucked.'], ['Swinging', 'Move into the hollow slowly from a still hang.'], ['Bending the knees', 'Legs straight and together.'], ['Shoulders shrugged up', 'Keep the shoulders set down.']],
  kin: [['Hip flexion', 'About 15-30 degrees: legs slightly in front of the body (clinical opinion)', []], ['Pelvis and low back', 'Posterior tilt, low back flattened (clinical opinion)', []], ['Knees', 'Straight (clinical opinion)', []], ['Tempo', 'Hold 15-30 s (clinical opinion)', []]],
  safety: { cautions: ['Shoulder pain in the hang: stop (clinical opinion).', 'Step down rather than drop from the bar.'], modify: ['Toes lightly on a box.'], regressions: ['Floor hollow hold.', 'Dead hang with the shoulders set.'], progressions: ['Hanging L sit.', 'Hanging hollow to arch swings.'] },
  act: F.act2({ core: [0.15, 0.6], obliques: [0.1, 0.4], hip_flexors: [0.05, 0.35], glute_max: [0.05, 0.3], lats: [0.3, 0.45], forearm_flexors: [0.5, 0.65], rhomboids_midtrap: [0.2, 0.3], serratus: [0.15, 0.25], quads: [0.05, 0.25] }),
  cite: ['escamilla2006'],
  guides: [],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const KEYS = {
  hang: { hip: 3, knee: 6, ankle: -14, spine: [0, 0, 0], neck: [0, 0], sc: { protract: 4, elevate: 22 }, shX: null, flex: 6 },
  set: { hip: 6, knee: 4, ankle: -20, spine: [2, 1, 1], neck: [1, 1], sc: { protract: 4, elevate: 8 }, shX: null, flex: 6 },
  hollow: { hip: 22, knee: 2, ankle: -30, spine: [8, 6, 4], neck: [4, 4], sc: { protract: 4, elevate: 6 }, shX: -2, flex: 6 },
  hold: { hip: 23, knee: 2, ankle: -30, spine: [9, 6, 4], neck: [4, 4], sc: { protract: 4, elevate: 5 }, shX: -2, flex: 6 },
};
const SEQ = [['hang', 0], ['hang', 0.6], ['set', 1.0], ['hollow', 1.8], ['hold', 3.1], ['hollow', 4.4], ['set', 4.9], ['hang', 5.2]];
C.hangCore(ID, meta, KEYS, SEQ, { pad: 4, kin: ({ set, poses }) => {
  set('Hip flexion', 'setup', `≈${KEYS.hang.hip}° in the dead hang`); set('Hip flexion', 'peak', `≈${KEYS.hold.hip}° held`);
  set('Pelvis and low back', 'setup', 'Neutral'); set('Pelvis and low back', 'peak', `Tucked: ${C.spineSum(poses.hold)}° of spinal flexion`);
  set('Knees', 'setup', `≈${KEYS.hang.knee}°`); set('Knees', 'peak', `Straight (≈${KEYS.hold.knee}°)`);
  set('Tempo', 'setup', 'Hang 0.6 s, set 0.4 s'); set('Tempo', 'peak', '0.8 s into the hollow, 2.6 s hold in the loop (15-30 s in practice), 0.8 s out');
} });
