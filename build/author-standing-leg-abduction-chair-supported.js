// Standing Leg Abduction Chair Supported:
// standing tall behind a chair, both hands on top of the backrest (planted hand contacts), weight on the left
// leg (planted). Lift the straight right leg out to the side (hip abduction, toes pointing forward) to about 30 degrees
// without tipping the trunk, pause, lower slowly. Authored on the right (the player mirrors).
const L = require('./lib');
const G = require('./families/gear-g3attach');
const C = require('./families/b7-20');

const m = C.meta({
  id: 'standing-leg-abduction-chair-supported', name: 'Standing Leg Abduction Chair Supported', url: '',
  aliases: ['Standing side leg raise holding a chair', 'Chair-supported hip abduction'], bodyPart: 'Hips (gluteus medius)', secondary: ['Hips (gluteus minimus)', 'Core'], equipment: ['Chair'],
  mechanics: 'Isolation (hip abduction)', plane: 'Frontal', side: 'right', cam: 'front', difficulty: 'Beginner',
  muscles: { target: ['glute_med_r'], synergist: ['glute_max_r'], stabilizer: ['glute_med_l', 'quads_l', 'core', 'obliques_r', 'obliques_l'], lengthened: ['adductors_r'] },
  notes: { glute_med_r: 'Lifts the leg out to the side (Distefano 2009; Boren 2011).', glute_max_r: 'Upper fibres assist abduction (Selkowitz 2013).', glute_med_l: 'Holds the pelvis level on the stance leg (Boren 2011).', quads_l: 'Hold the stance knee soft.', core: 'Keeps the trunk upright.', obliques_r: 'Stop the trunk leaning away from the leg.', obliques_l: 'Stop the trunk leaning away from the leg.', adductors_r: 'Lengthen as the leg lifts.' },
  breathing: { pattern: 'Breathe out as the leg lifts, breathe in as it lowers.', cadence: 'About 1.2 s up, 0.5 s pause, 1.8 s down' },
  rx: { sets: '2-3', reps: '10-15 per leg', tempo: '1-0.5-2-0', progression: 'Ankle weight or a mini band around the ankles' },
  phases: [
    { id: 'setup', label: 'Hands on the chair', end: 0.8, cue: 'Stand tall behind a sturdy chair, hands on the backrest, weight on the left leg.', w: 0.1 },
    { id: 'lift', label: 'Leg out', end: 2.0, breath: 'exhale', cue: 'Breathe out and lift the straight right leg out to the side, toes forward.', w: 1 },
    { id: 'hold', label: 'Pause', end: 2.5, cue: 'Pause; trunk stays upright.', w: 1 },
    { id: 'lower', label: 'Lower', end: 4.3, breath: 'inhale', cue: 'Breathe in and lower the leg slowly.', w: 0.2 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Repeat, then switch legs.', w: 0.1 },
  ],
  mistakes: [['Leaning the trunk away', 'Stay upright; lift only as high as you can with a level pelvis.'], ['Turning the toes up', 'Keep the toes pointing forward.'], ['Swinging', 'Pause at the top and lower slowly.']],
  kin: [['Hip abduction', 'Leg out about 25-35 degrees (clinical opinion); hip abduction targets the gluteus medius (Distefano 2009; Boren 2011)', ['distefano2009', 'boren2011', 'selkowitz2013']], ['Trunk', 'Upright, pelvis level (clinical opinion)', []], ['Tempo', 'Controlled with a pause (clinical opinion)', []]],
  safety: { cautions: ['Use a sturdy chair that cannot tip or slide.'], modify: ['Smaller range.'], regressions: ['Side-step holding the chair.'], progressions: ['Ankle weight.', 'Band around the ankles.'] },
  act: { glute_med_r: [0.06, 0.55], glute_max_r: [0.05, 0.3], glute_med_l: [0.25, 0.42], quads_l: [0.2, 0.28], core: [0.12, 0.22], obliques_r: [0.08, 0.18], obliques_l: [0.08, 0.18] },
  guides: [{ id: 'anklePath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Leg lifts out' }],
  checks: { plantedContacts: ['leg_l', 'arm_r', 'arm_l'] },
});

const ABD = 32;
const S = C.standChair({ hinge: 4, shiftZ: -5, leg: (f) => ({ hip: { flex: 3, abd: 3 + (ABD - 3) * f, rot: 0 }, knee: 5, ankle: 4 }), lift: 0.4, kneeL: 3 });
const { poses, keyframes } = G.repDense(S.poseAt, {}, 8);
const Wr = L.fk(poses.rest, S.contacts), Wt = L.fk(poses.top, S.contacts);
C.finish({
  meta: m, contacts: S.contacts, poses, keyframes, props: S.chair, planted: S.planted, measure: 'trunkFlexion', label: 'standing-leg-abduction-chair-supported',
  boxes: S.chair.map((box) => ({ box })), freeFeet: ['r'], minFootFree: -0.3, kin: (set) => {
    set('Hip abduction', 'setup', `Leg ≈${Math.round(G.legAbd(Wr))}° from vertical`); set('Hip abduction', 'peak', `≈${Math.round(G.legAbd(Wt))}° out to the side (channel ${Math.round(poses.top.ch.hip_r.abd)}°)`);
    set('Trunk', 'setup', `Trunk ≈${Math.round(G.trunkLean(Wr))}° from vertical`); set('Trunk', 'peak', 'Held');
    set('Tempo', 'setup', '0.8 s set'); set('Tempo', 'peak', '1.2 s up, 0.5 s pause, 1.8 s down');
  },
});
