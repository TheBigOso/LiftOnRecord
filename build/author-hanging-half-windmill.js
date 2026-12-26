// Hanging Half Windmill: dead
// hang from a free-standing pull-up bar, overhand grip a little wider than the shoulders. Raise the straight legs to
// about level, then sweep them as one piece in a half arc to the right (pelvis turning and the right side shortening),
// back through the centre and to the left, under control; lower to a still hang. A half-range windshield wiper done at
// hip height rather than up to the bar. Bilateral (both sides in one loop). Hands planted; root, roll and spine twist
// solved per key (families/b8-62 hangCore over b6-16 hanging).
const L = require('./lib');
const F = require('./families/b7-22');
const C = require('./families/b8-62');

const ID = 'hanging-half-windmill';
const meta = F.meta({
  id: ID, name: 'Hanging Half Windmill', url: '',
  aliases: ['Hanging half windshield wiper', 'Hanging leg sweep', 'Hanging side-to-side leg swing'], bodyPart: 'Waist (obliques, abs)', secondary: ['Hip flexors', 'Forearms (grip)', 'Lats and shoulders (hang)'],
  equipment: ['Pull-up bar'], difficulty: 'Advanced', mechanics: 'Compound (trunk rotation and side bend with the hips held flexed in a hang)', plane: 'Transverse', side: 'bilateral', cam: 'front',
  muscles: { target: F.both('obliques'), synergist: ['core', ...F.both('hip_flexors')], stabilizer: F.both('lats', 'forearm_flexors', 'rhomboids_midtrap', 'serratus', 'quads', 'adductors'), lengthened: [] },
  notes: F.notes2({ obliques: 'Turn and side-bend the trunk to sweep the legs (Escamilla 2006).', core: 'Holds the pelvis braced under the raised legs (Escamilla 2006).', hip_flexors: 'Hold the legs up near level (clinical opinion).', lats: 'Keep the shoulders set and the body from spinning (clinical opinion).', forearm_flexors: 'Hold the bar (clinical opinion).', rhomboids_midtrap: 'Hold the shoulder blades (clinical opinion).', serratus: 'Steadies the shoulder blades (clinical opinion).', quads: 'Keep the knees straight (clinical opinion).', adductors: 'Keep the legs together (clinical opinion).' }),
  breathing: { pattern: 'Breathe out on each sweep to the side, breathe in through the centre.', cadence: 'About 1 s per sweep' },
  rx: { sets: '3', reps: '6-10 per side', tempo: 'Controlled', rest: '60-90 s', load: 'Bodyweight', progression: 'Bigger arc, then full windshield wipers' },
  phases: [
    { id: 'hang', label: 'Dead hang', end: 0.5, cue: 'Hang still, legs straight and together.', w: 0.1 },
    { id: 'raise', label: 'Raise', end: 1.5, breath: 'exhale', cue: 'Lift the straight legs to about level.', w: 0.8 },
    { id: 'right', label: 'Sweep right', end: 2.6, breath: 'exhale', cue: 'Sweep the legs in a half arc to the right; shoulders stay square.', w: 1 },
    { id: 'centre1', label: 'Centre', end: 3.5, breath: 'inhale', cue: 'Back through the centre, legs up.', w: 0.8 },
    { id: 'left', label: 'Sweep left', end: 4.6, breath: 'exhale', cue: 'Sweep to the left.', w: 1 },
    { id: 'centre2', label: 'Centre', end: 5.5, breath: 'inhale', cue: 'Back to the centre.', w: 0.8 },
    { id: 'lower', label: 'Lower', end: 6.5, breath: 'inhale', cue: 'Lower slowly to a still hang.', w: 0.1 },
  ],
  mistakes: [['Swinging the legs with momentum', 'Sweep slowly and stop at each side.'], ['Legs dropping during the sweep', 'Keep the legs near level the whole time.'], ['Turning the shoulders with the hips', 'Shoulders stay square under the bar.'], ['Bending the knees', 'Legs straight and together; bend them only as a regression.']],
  kin: [['Hip flexion', 'About 75-90 degrees: legs near level (clinical opinion)', []], ['Pelvis rotation', 'About 30-45 degrees each way: a half arc (clinical opinion)', []], ['Trunk side bend', 'Working side shortens at the end of each sweep (clinical opinion)', []], ['Tempo', 'About 1 s per sweep (clinical opinion)', []]],
  safety: { cautions: ['Low-back pain: bend the knees and shorten the arc (clinical opinion).', 'Step down rather than drop from the bar.'], modify: ['Bent-knee sweeps.'], regressions: ['Hanging oblique knee raise.', 'Lying windshield wipers.'], progressions: ['Hanging windshield wipers with the feet to the bar.'] },
  act: F.act2({ obliques: [0.1, 0.8], core: [0.15, 0.6], hip_flexors: [0.1, 0.6], lats: [0.3, 0.45], forearm_flexors: [0.5, 0.65], rhomboids_midtrap: [0.2, 0.3], serratus: [0.15, 0.25], quads: [0.05, 0.3], adductors: [0.05, 0.2] }),
  cite: ['escamilla2006'],
  guides: [{ id: 'feet', kind: 'path', joint: 'ankle_r', from: 1.5, to: 2.6, label: 'Half arc' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const hang = { hip: 3, knee: 5, ankle: -14, spine: [0, 0, 0], neck: [0, 0], sc: { protract: 2, elevate: 12 }, shX: null, flex: 9 };
const up = { hip: 82, knee: 4, ankle: -26, spine: [5, 3, 1], neck: [3, 3], sc: { protract: 1, elevate: 5 }, shX: -6, flex: 11 };
const mid = { hip: 42, knee: 4, ankle: -22, spine: [2, 1, 0], neck: [2, 2], sc: { protract: 1, elevate: 8 }, shX: -3, flex: 10 };
const YAW = 30, SIDE = 12;
const sweep = (sg, f) => Object.assign({}, up, { spine: [6, 3, 1], yaw: -sg * YAW * f, side: sg * SIDE * f, hip: 80, legR: { flex: 80 + sg * 3 * f, abd: 1 + sg * 4 * f, rot: 0, knee: 4 }, legL: { flex: 80 - sg * 3 * f, abd: 1 - sg * 4 * f, rot: 0, knee: 4 } });
const KEYS = { hang, mid, up, rHalf: sweep(1, 0.5), rEnd: sweep(1, 1), lHalf: sweep(-1, 0.5), lEnd: sweep(-1, 1) };
const SEQ = [['hang', 0], ['hang', 0.5], ['mid', 1.0], ['up', 1.5], ['rHalf', 2.0], ['rEnd', 2.6], ['rHalf', 3.05], ['up', 3.5], ['lHalf', 4.0], ['lEnd', 4.6], ['lHalf', 5.05], ['up', 5.5], ['mid', 6.0], ['hang', 6.5]];
C.hangCore(ID, meta, KEYS, SEQ, { pad: 5, kin: ({ set, poses, ex }) => {
  const p = poses.rEnd, Wu = L.fk(poses.up, ex.contacts), We = L.fk(p, ex.contacts);
  const arc = Math.round(Math.atan2(We.ankle_r.p[2] - Wu.ankle_r.p[2], Wu.ankle_r.p[0] - We.pelvis.p[0]) / L.R.DEG);
  set('Hip flexion', 'setup', `≈${hang.hip}° in the hang`); set('Hip flexion', 'peak', `≈${up.hip}° (legs near level) through the sweeps`);
  set('Pelvis rotation', 'setup', 'Square to the bar'); set('Pelvis rotation', 'peak', `≈${Math.round(Math.abs(p.root.rot.yaw))}° each way; ankles travel ${Math.round(Math.abs(We.ankle_r.p[2] - Wu.ankle_r.p[2]))} cm sideways (about ${Math.abs(arc)}° of arc)`);
  set('Trunk side bend', 'setup', 'Upright'); set('Trunk side bend', 'peak', `Pelvis roll ${Math.round(Math.abs(p.root.rot.roll))}°, spine side bend ${Math.round(Math.abs(C.spineSum(p, 'latFlex')))}°`);
  set('Tempo', 'setup', 'Hang 0.5 s, raise 1 s'); set('Tempo', 'peak', 'About 1.1 s out and 0.9 s back per side, lower 1 s');
} });
