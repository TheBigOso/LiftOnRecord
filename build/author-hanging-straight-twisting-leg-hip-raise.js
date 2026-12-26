// Hanging Straight Twisting Leg Hip Raise:
// dead hang from a free-standing pull-up bar, overhand grip a little wider than the shoulders. The straight
// legs rise together up and across toward one side past level while the pelvis curls up and turns toward that side (the
// hip on that side lifts toward the ribs); the shoulders stay square to the bar. Lower slowly to a still centre hang,
// then the other side. Bilateral, alternating sides in one loop. Hands planted; root, roll and spine twist solved per key
// (families/b8-62 hangCore over b6-16 hanging, keys as author-hanging-oblique-knee-raise.js with straight knees).
const L = require('./lib');
const F = require('./families/b7-22');
const C = require('./families/b8-62');

const ID = 'hanging-straight-twisting-leg-hip-raise';
const meta = F.meta({
  id: ID, name: 'Hanging Straight Twisting Leg Hip Raise', url: '',
  aliases: ['Hanging oblique straight leg raise', 'Hanging twisting leg raise', 'Hanging side straight leg hip raise'], bodyPart: 'Waist (obliques, abs)', secondary: ['Hip flexors', 'Forearms (grip)', 'Lats and shoulders (hang)'],
  equipment: ['Pull-up bar'], difficulty: 'Advanced', mechanics: 'Compound (hip flexion with spinal flexion and rotation in a hang)', plane: 'Transverse', side: 'bilateral', cam: 'front',
  muscles: { target: ['core', ...F.both('obliques')], synergist: F.both('hip_flexors', 'quads'), stabilizer: F.both('lats', 'forearm_flexors', 'rhomboids_midtrap', 'serratus'), lengthened: F.both('hamstrings') },
  notes: F.notes2({ core: 'Rectus abdominis curls the pelvis up (Escamilla 2006).', obliques: 'Turn and side-bend the trunk to bring the legs across (Escamilla 2006).', hip_flexors: 'Lift the straight legs (Escamilla 2006).', quads: 'Keep the knees straight (clinical opinion).', lats: 'Keep the shoulders set in the hang (clinical opinion).', forearm_flexors: 'Hold the bar (clinical opinion).', rhomboids_midtrap: 'Hold the shoulder blades (clinical opinion).', serratus: 'Steadies the shoulder blades (clinical opinion).', hamstrings: 'Stretched by the high straight-leg raise (clinical opinion).' }),
  breathing: { pattern: 'Breathe out as the legs rise, breathe in on the way down.', cadence: 'About 1.2 s up, 1.6 s down per side' },
  rx: { sets: '3', reps: '6-10 per side', tempo: '1-1-2-0', rest: '60-90 s', load: 'Bodyweight', progression: 'Higher raise, slower lowering' },
  phases: [
    { id: 'hang', label: 'Dead hang', end: 0.5, cue: 'Hang still, legs straight and together.', w: 0.1 },
    { id: 'rUp', label: 'Raise right', end: 1.8, breath: 'exhale', cue: 'Lift the straight legs up and across to the right, curling the hips up.', w: 1 },
    { id: 'rHold', label: 'Hold', end: 2.2, breath: 'hold', cue: 'Shoulders square to the bar.', w: 1 },
    { id: 'rDown', label: 'Lower', end: 3.8, breath: 'inhale', cue: 'Lower slowly to the centre without swinging.', w: 0.2 },
    { id: 'lUp', label: 'Raise left', end: 5.1, breath: 'exhale', cue: 'Now up and across to the left.', w: 1 },
    { id: 'lHold', label: 'Hold', end: 5.5, breath: 'hold', cue: 'Brief pause.', w: 1 },
    { id: 'lDown', label: 'Lower', end: 7.1, breath: 'inhale', cue: 'Lower slowly and keep alternating.', w: 0.2 },
    { id: 'reset', label: 'Hang', end: 7.6, cue: 'Still hang before the next pair.', w: 0.1 },
  ],
  mistakes: [['Bending the knees', 'Keep the legs straight; bend them only as a regression.'], ['Swinging', 'Lower slowly and start each side from a still hang.'], ['Turning the shoulders with the hips', 'Shoulders stay square under the bar.'], ['Legs only to level', 'Curl the pelvis so the legs rise past level.']],
  kin: [['Hip flexion', 'About 100 degrees: legs past level (clinical opinion)', []], ['Pelvis rotation', 'Pelvis turns toward the working side (clinical opinion)', []], ['Trunk curl', 'Pelvis curls up (posterior tilt) at the top (clinical opinion)', []], ['Knees', 'Straight (clinical opinion)', []], ['Tempo', 'About 1.2 s up, 1.6 s down per side (clinical opinion)', []]],
  safety: { cautions: ['Low-back pain: bend the knees instead (clinical opinion).', 'Step down rather than drop from the bar.'], modify: ['Bent-knee version (hanging oblique knee raise).'], regressions: ['Hanging oblique knee raise.', 'Lying twisting leg raise.'], progressions: ['Hanging windshield wipers.'] },
  act: F.act2({ core: [0.15, 0.75], obliques: [0.1, 0.8], hip_flexors: [0.1, 0.7], quads: [0.05, 0.35], lats: [0.3, 0.4], forearm_flexors: [0.5, 0.65], rhomboids_midtrap: [0.2, 0.3], serratus: [0.15, 0.25] }),
  cite: ['escamilla2006'],
  guides: [{ id: 'legs', kind: 'path', joint: 'ankle_r', from: 0.5, to: 1.8, label: 'Legs rise across' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const hang = { hip: 3, knee: 5, ankle: -14, spine: [0, 0, 0], neck: [0, 0], sc: { protract: 2, elevate: 12 }, shX: null, flex: 9 };
const YAW = 24, SIDE = 10;
const side = (sg, f, hip, spine) => ({ hip, knee: 4, ankle: -26, spine, neck: [3, 3], sc: { protract: 1, elevate: 5 }, shX: -6 * f, flex: 12, yaw: -sg * YAW * f, side: sg * SIDE * f,
  legR: { flex: hip + sg * 3 * f, abd: 1 + sg * 5 * f, rot: 0, knee: 4 }, legL: { flex: hip - sg * 3 * f, abd: 1 - sg * 5 * f, rot: 0, knee: 4 } });
const KEYS = {
  hang,
  rMid: side(1, 0.5, 50, [3, 2, 1]), rTop: side(1, 1, 98, [12, 7, 2]), rHold: side(1, 1.03, 100, [13, 7, 2]),
  lMid: side(-1, 0.5, 50, [3, 2, 1]), lTop: side(-1, 1, 98, [12, 7, 2]), lHold: side(-1, 1.03, 100, [13, 7, 2]),
};
const SEQ = [['hang', 0], ['hang', 0.5], ['rMid', 1.15], ['rTop', 1.8], ['rHold', 2.2], ['rMid', 3.1], ['hang', 3.8], ['lMid', 4.45], ['lTop', 5.1], ['lHold', 5.5], ['lMid', 6.4], ['hang', 7.1], ['hang', 7.6]];
C.hangCore(ID, meta, KEYS, SEQ, { pad: 5, kin: ({ set, poses }) => {
  const p = poses.rHold;
  set('Hip flexion', 'setup', `≈${hang.hip}° in the hang`); set('Hip flexion', 'peak', `≈${Math.round(p.ch.hip_r.flex)}° (right) / ${Math.round(p.ch.hip_l.flex)}° (left) at the top`);
  set('Pelvis rotation', 'setup', 'Square to the bar'); set('Pelvis rotation', 'peak', `≈${Math.round(Math.abs(p.root.rot.yaw))}° toward the working side; spine counter-rotates ${Math.round(Math.abs(C.spineSum(p, 'rot')))}° so the shoulders stay square`);
  set('Trunk curl', 'setup', 'Neutral'); set('Trunk curl', 'peak', `${C.spineSum(p)}° of spinal flexion`);
  set('Knees', 'setup', `≈${hang.knee}°`); set('Knees', 'peak', 'Straight (≈4°)');
  set('Tempo', 'setup', 'Hang 0.5 s'); set('Tempo', 'peak', 'Per side: 1.3 s up, 0.4 s hold, 1.6 s down');
} });
