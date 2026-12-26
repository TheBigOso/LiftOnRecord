// Hanging L Sit: isometric
// hold in a dead hang from a free-standing pull-up bar, overhand grip a little wider than the shoulders. Set the
// shoulders, raise the straight legs together until they are level with the hips (an L), and hold with the toes
// pointed and the pelvis braced; lower slowly without swinging. Bilateral. Hands planted on the bar; root solved per key
// (families/b8-62 hangCore over b6-16 hanging).
const L = require('./lib');
const F = require('./families/b7-22');
const HF = require('./families/b6-16');
const C = require('./families/b8-62');

const ID = 'hanging-l-sit';
const meta = F.meta({
  id: ID, name: 'Hanging L Sit', url: '',
  aliases: ['Hanging L-sit hold', 'L-hang', 'Hanging L hold'], bodyPart: 'Waist (abs, hip flexors)', secondary: ['Hip flexors and quads', 'Forearms (grip)', 'Lats and shoulders (hang)'],
  equipment: ['Pull-up bar'], difficulty: 'Advanced', mechanics: 'Isometric (hip flexion held at 90 degrees in a hang)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: ['core', ...F.both('hip_flexors')], synergist: F.both('obliques', 'quads'), stabilizer: F.both('lats', 'forearm_flexors', 'rhomboids_midtrap', 'serratus', 'triceps'), lengthened: F.both('hamstrings') },
  notes: F.notes2({ core: 'Rectus abdominis braces the pelvis against the weight of the legs (Escamilla 2006).', hip_flexors: 'Hold the straight legs up at 90 degrees (Escamilla 2006).', obliques: 'Steady the trunk (Escamilla 2006).', quads: 'Keep the knees locked straight (clinical opinion).', lats: 'Keep the shoulders set in the hang (clinical opinion).', forearm_flexors: 'Hold the bar (clinical opinion).', rhomboids_midtrap: 'Hold the shoulder blades down (clinical opinion).', serratus: 'Steadies the shoulder blades (clinical opinion).', triceps: 'Long head steadies the shoulder (clinical opinion).', hamstrings: 'Stretched by the straight-leg L (clinical opinion).' }),
  breathing: { pattern: 'Breathe out as the legs rise, then short steady breaths through the hold.', cadence: 'Hold 10-30 s' },
  rx: { sets: '3-4', reps: '1 hold', tempo: 'Hold 10-30 s', rest: '60-90 s', load: 'Bodyweight', progression: 'Longer holds, then a higher V' },
  phases: [
    { id: 'hang', label: 'Dead hang', end: 0.5, cue: 'Hang still, legs straight and together.', w: 0.1 },
    { id: 'set', label: 'Set', end: 0.8, cue: 'Pull the shoulders down.', w: 0.3 },
    { id: 'raise', label: 'Raise', end: 2.0, breath: 'exhale', cue: 'Lift the straight legs together until they are level with the hips.', w: 1 },
    { id: 'hold', label: 'Hold the L', end: 4.4, cue: 'Toes pointed, knees locked, legs level; no swinging.', w: 1 },
    { id: 'lower', label: 'Lower', end: 5.6, breath: 'inhale', cue: 'Lower slowly to a still hang.', w: 0.3 },
    { id: 'reset', label: 'Hang', end: 6.0, cue: 'Still before the next hold.', w: 0.1 },
  ],
  mistakes: [['Bending the knees', 'Lock the knees; tuck them only as a regression.'], ['Legs drooping below level', 'Shorten the hold and keep the L.'], ['Swinging into the hold', 'Lift slowly from a still hang.'], ['Shoulders shrugged up', 'Keep the shoulders set down.']],
  kin: [['Hip flexion', 'About 90 degrees: legs level with the hips (clinical opinion)', []], ['Legs from horizontal', 'Within about 10 degrees of level (clinical opinion)', []], ['Knees', 'Straight (clinical opinion)', []], ['Tempo', 'Hold 10-30 s (clinical opinion)', []]],
  safety: { cautions: ['Low-back pain: bend the knees (tuck hang) instead (clinical opinion).', 'Step down rather than drop from the bar.'], modify: ['Tucked hang with the knees bent.'], regressions: ['L-sit on parallel bars or the floor.', 'Hanging knee raise hold.'], progressions: ['Hanging V-sit hold.', 'Hanging front lever progressions.'] },
  act: F.act2({ core: [0.15, 0.7], hip_flexors: [0.1, 0.75], obliques: [0.1, 0.45], quads: [0.05, 0.4], lats: [0.3, 0.4], forearm_flexors: [0.5, 0.65], rhomboids_midtrap: [0.2, 0.3], serratus: [0.15, 0.25], triceps: [0.1, 0.2] }),
  cite: ['escamilla2006'],
  guides: [{ id: 'legs', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Legs rise to level' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const KEYS = {
  hang: { hip: 3, knee: 5, ankle: -14, spine: [0, 0, 0], neck: [0, 0], sc: { protract: 4, elevate: 22 }, shX: null, flex: 6 },
  set: { hip: 5, knee: 4, ankle: -18, spine: [0, 0, 0], neck: [0, 0], sc: { protract: 0, elevate: 8 }, shX: null, flex: 6 },
  r1: { hip: 35, knee: 3, ankle: -24, spine: [1, 1, 0], neck: [2, 2], sc: { protract: 0, elevate: 6 }, shX: -3, flex: 7 },
  r2: { hip: 65, knee: 3, ankle: -28, spine: [3, 2, 1], neck: [3, 3], sc: { protract: 1, elevate: 5 }, shX: -5, flex: 8 },
  top: { hip: 90, knee: 3, ankle: -30, spine: [6, 3, 1], neck: [5, 4], sc: { protract: 1, elevate: 4 }, shX: -7, flex: 9 },
  hold: { hip: 91, knee: 3, ankle: -30, spine: [6, 3, 1], neck: [5, 4], sc: { protract: 1, elevate: 3 }, shX: -7, flex: 9 },
};
const SEQ = [['hang', 0], ['hang', 0.5], ['set', 0.8], ['r1', 1.2], ['r2', 1.6], ['top', 2.0], ['hold', 3.2], ['top', 4.4], ['r2', 4.85], ['r1', 5.25], ['set', 5.6], ['hang', 6.0]];
C.hangCore(ID, meta, KEYS, SEQ, { pad: 4, kin: ({ set, poses, ex }) => {
  const Wt = L.fk(poses.hold, ex.contacts), a = Math.round(HF.legFromHorizontal(Wt));
  set('Hip flexion', 'setup', `≈${KEYS.hang.hip}° in the dead hang`); set('Hip flexion', 'peak', `≈${KEYS.hold.hip}° held`);
  set('Legs from horizontal', 'setup', 'Hanging straight down'); set('Legs from horizontal', 'peak', `${a}° (hip-to-ankle line; 0 = level)`);
  set('Knees', 'setup', `Straight (≈${KEYS.hang.knee}°)`); set('Knees', 'peak', `Straight (≈${KEYS.hold.knee}°)`);
  set('Tempo', 'setup', 'Hang 0.5 s, set 0.3 s'); set('Tempo', 'peak', '1.2 s up, 2.4 s hold in the loop (10-30 s in practice), 1.2 s down');
} });
