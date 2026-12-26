// Standing Glute Kickback Chair Supported:
// standing behind a chair with both hands on top of the backrest (planted hand contacts), trunk leaning
// forward a little (about 15 degrees), weight on the left leg with a soft knee (planted). Kick the right leg straight
// back (hip extension, knee nearly straight, foot just off the floor) until the thigh is behind the body, squeeze the
// glute, return slowly. The low back stays neutral. Authored on the right (the player mirrors).
const L = require('./lib');
const G = require('./families/gear-g3attach');
const C = require('./families/b7-20');

const m = C.meta({
  id: 'standing-glute-kickback-chair-supported', name: 'Standing Glute Kickback Chair Supported', url: '',
  aliases: ['Chair-supported hip extension', 'Standing kickback holding a chair', 'Standing glute kickback'], bodyPart: 'Hips (gluteus maximus)', secondary: ['Thighs (hamstrings)', 'Core'], equipment: ['Chair'],
  mechanics: 'Isolation (hip extension)', plane: 'Sagittal', side: 'right', cam: 'side', difficulty: 'Beginner',
  muscles: { target: ['glute_max_r'], synergist: ['hamstrings_r'], stabilizer: ['glute_med_l', 'quads_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l'], lengthened: ['hip_flexors_r'] },
  notes: { glute_max_r: 'Drives the leg back (Macadam 2019; Neto 2020).', hamstrings_r: 'Assist hip extension (clinical opinion).', glute_med_l: 'Keeps the pelvis level on the stance leg (Boren 2011).', quads_l: 'Hold the soft stance knee.', core: 'Stops the low back arching.', spinal_extensors_r: 'Hold the trunk long.', spinal_extensors_l: 'Hold the trunk long.', hip_flexors_r: 'Lengthen as the leg goes back.' },
  breathing: { pattern: 'Breathe out as the leg kicks back, breathe in as it returns.', cadence: 'About 1.2 s back, 0.5 s squeeze, 1.8 s forward' },
  rx: { sets: '2-3', reps: '10-15 per leg', tempo: '1-0.5-2-0', progression: 'Ankle weight or a mini band above the knees' },
  phases: [
    { id: 'setup', label: 'Hands on the chair', end: 0.8, cue: 'Stand behind a sturdy chair, hands on the backrest, lean forward a little, weight on the left leg.', w: 0.1 },
    { id: 'back', label: 'Kick back', end: 2.0, breath: 'exhale', cue: 'Breathe out and push the straight right leg back.', w: 1 },
    { id: 'hold', label: 'Squeeze', end: 2.5, cue: 'Squeeze the glute; ribs down, no low-back arch.', w: 1 },
    { id: 'return', label: 'Return', end: 4.3, breath: 'inhale', cue: 'Breathe in and bring the leg back under the hip slowly.', w: 0.2 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Repeat, then switch legs.', w: 0.1 },
  ],
  mistakes: [['Arching the low back to kick higher', 'Stop when the hip is fully open; the range is small.'], ['Swinging the leg', 'Pause at the back and return slowly.'], ['Turning the pelvis open', 'Keep both hip bones facing the chair.'], ['Leaning on the chair', 'Hands rest lightly for balance.']],
  kin: [['Hip extension', 'Hip about 15-20 degrees past neutral; with the trunk leaning the thigh ends behind vertical (clinical opinion); hip extension excites the gluteus maximus (Macadam 2019)', ['macadam2019', 'neto2020']], ['Trunk lean', 'About 10-20 degrees forward (clinical opinion)', ['boren2011']], ['Tempo', 'Controlled with a squeeze (clinical opinion)', []]],
  safety: { cautions: ['Use a sturdy chair that cannot tip or slide.'], modify: ['Smaller range.'], regressions: ['Standing hip extension with the knee bent.'], progressions: ['Ankle weight.', 'Cable kickback.'] },
  act: { glute_max_r: [0.08, 0.62], hamstrings_r: [0.06, 0.38], glute_med_l: [0.25, 0.42], quads_l: [0.2, 0.3], core: [0.12, 0.25], spinal_extensors_r: [0.18, 0.28], spinal_extensors_l: [0.18, 0.28] },
  guides: [{ id: 'anklePath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Leg kicks back' }, { id: 'hipAngle', kind: 'jointAngle', joint: 'hip_r', normBand: [-20, 0], label: 'Hip extends past neutral' }],
  checks: { plantedContacts: ['leg_l', 'arm_r', 'arm_l'] },
});

const HINGE = 15, EXT = -20;
const S = C.standChair({ hinge: HINGE, kneeL: 8, leg: (f) => ({ hip: { flex: 2 + (EXT - 2) * f, abd: 2, rot: 0 }, knee: 8, ankle: -12 }), lift: 1.5 });
const { poses, keyframes } = G.rep(S.poseAt);
const Wr = L.fk(poses.rest, S.contacts), Wt = L.fk(poses.top, S.contacts);
C.finish({
  meta: m, contacts: S.contacts, poses, keyframes, props: S.chair, planted: S.planted, measure: 'trunkFlexion', label: 'standing-glute-kickback-chair-supported',
  boxes: S.chair.map((box) => ({ box })), freeFeet: ['r'], minFootFree: 0.5, kin: (set) => {
    set('Hip extension', 'setup', `Hip ≈${Math.round(poses.rest.ch.hip_r.flex)}° (leg under the hip)`); set('Hip extension', 'peak', `≈${Math.round(-poses.top.ch.hip_r.flex)}° extension; thigh ${Math.round(-G.thighFwd(Wt))}° behind vertical`);
    set('Trunk lean', 'setup', `≈${Math.round(G.trunkLean(Wr))}° forward, hands on the backrest`); set('Trunk lean', 'peak', 'Held');
    set('Tempo', 'setup', '0.8 s set'); set('Tempo', 'peak', '1.2 s back, 0.5 s squeeze, 1.8 s forward');
  },
});
