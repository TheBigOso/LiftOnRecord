// Seated Abduction on a Chair:
// sitting tall near the front of a chair, hands resting on the thighs, knees and feet hip width. Open both knees out
// to the sides (hip abduction with a little outward rotation) as far as is comfortable, the feet rolling out and lifting
// just clear of the floor, pause, then bring the knees back together slowly. Both legs FK. Bilateral, symmetric.
const L = require('./lib');
const G = require('./families/gear-g3attach');
const C = require('./families/b7-20');

const m = C.meta({
  id: 'seated-abduction-on-a-chair', name: 'Seated Abduction on a Chair', url: '',
  aliases: ['Seated hip abduction', 'Chair knee opens', 'Seated knee out'], bodyPart: 'Hips (gluteus medius)', secondary: ['Hips (gluteus maximus)'], equipment: ['Chair'],
  mechanics: 'Isolation (hip abduction and external rotation)', plane: 'Transverse', side: 'bilateral', cam: 'front', difficulty: 'Beginner',
  muscles: { target: ['glute_med_r', 'glute_med_l'], synergist: ['glute_max_r', 'glute_max_l'], stabilizer: ['core', 'hip_flexors_r', 'hip_flexors_l'], lengthened: ['adductors_r', 'adductors_l'] },
  notes: { glute_med_r: 'Open the knee out (Macadam 2015, hip abduction and external rotation exercises).', glute_med_l: 'Open the knee out (Macadam 2015).', glute_max_r: 'Upper fibres assist abduction and outward rotation in hip flexion (clinical opinion).', glute_max_l: 'Upper fibres assist abduction and outward rotation in hip flexion (clinical opinion).', core: 'Keeps the trunk tall.', hip_flexors_r: 'Hold the feet just off the floor.', hip_flexors_l: 'Hold the feet just off the floor.', adductors_r: 'Lengthen as the knees open.', adductors_l: 'Lengthen as the knees open.' },
  breathing: { pattern: 'Breathe out as the knees open, breathe in as they close.', cadence: 'About 1.2 s out, 0.5 s pause, 1.5 s in' },
  rx: { sets: '2-3', reps: '12-15', tempo: '1-0.5-1.5-0', progression: 'A mini band around the knees' },
  phases: [
    { id: 'setup', label: 'Sit tall', end: 0.6, cue: 'Sit tall near the front of a sturdy chair, hands on the thighs, knees hip width.', w: 0.1 },
    { id: 'open', label: 'Knees out', end: 1.8, breath: 'exhale', cue: 'Breathe out and open both knees out to the sides.', w: 1 },
    { id: 'hold', label: 'Pause', end: 2.3, cue: 'Pause and squeeze the sides of the hips.', w: 1 },
    { id: 'close', label: 'Knees in', end: 3.8, breath: 'inhale', cue: 'Breathe in and bring the knees back in slowly.', w: 0.2 },
    { id: 'reset', label: 'Reset', end: 4.3, cue: 'Stay tall and repeat.', w: 0.1 },
  ],
  mistakes: [['Leaning back', 'Stay tall; the movement is at the hips.'], ['Letting the knees snap back in', 'Return slowly.'], ['Slumping', 'Sit near the front of the chair, chest up.']],
  kin: [['Hip abduction', 'Knees open about 20-30 degrees each side (clinical opinion); abduction and outward rotation work the gluteus medius (Macadam 2015)', ['macadam2015']], ['Knee gap', 'Knees from about hip width to about twice as wide (clinical opinion)', []], ['Tempo', 'Controlled, pause at the open position (clinical opinion)', []]],
  safety: { cautions: ['Use a stable chair without wheels.', 'Hip replacement: follow your surgeon\'s range limits.'], modify: ['Smaller range.'], regressions: ['One knee at a time.'], progressions: ['Mini band around the knees.', 'Side-lying hip abduction.'] },
  act: { glute_med_r: [0.05, 0.42], glute_med_l: [0.05, 0.42], glute_max_r: [0.05, 0.25], glute_max_l: [0.05, 0.25], core: [0.1, 0.2], hip_flexors_r: [0.05, 0.18], hip_flexors_l: [0.05, 0.18] },
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.6, to: 1.8, label: 'Knee opens out' }],
  checks: { plantedContacts: [] },
});

const b = C.seated();
const ch0 = b.pose.ch, ABD = 26, ROT = 16;
function poseAt(f) {
  let p = C.sit(b);
  for (const s of ['r', 'l']) p = C.legFK(p, s, { flex: ch0[`hip_${s}`].flex, abd: ch0[`hip_${s}`].abd + ABD * f, rot: ch0[`hip_${s}`].rot - ROT * f, knee: ch0[`knee_${s}`].flex, ankle: ch0[`ankle_${s}`].dorsi }, { minFoot: f > 0.02 ? 0.3 : null });
  return G.handsOnThighs(p, { at: 0.55, up: 9.5 });
}
const { poses, keyframes } = G.rep(poseAt, { rest: 0.6, top: 1.8, hold: 2.3, back: 3.8, end: 4.3 });
const W0 = L.fk(poses.rest, b.contacts), Wt = L.fk(poses.top, b.contacts), gap = (W) => W.knee_r.p[2] - W.knee_l.p[2];
C.finish({
  meta: m, contacts: b.contacts, poses, keyframes, props: b.chair, measure: 'hipFlexion', label: 'seated-abduction-on-a-chair', seat: b.seatBox,
  boxes: [{ box: b.chair[1] }], freeFeet: ['r', 'l'], minFootFree: -0.3, kin: (set) => {
    set('Hip abduction', 'setup', `≈${Math.round(poses.rest.ch.hip_r.abd)}° (knees hip width)`); set('Hip abduction', 'peak', `≈${Math.round(poses.top.ch.hip_r.abd)}° with ${ROT}° outward rotation`);
    set('Knee gap', 'setup', `${Math.round(gap(W0))} cm between the knee joints`); set('Knee gap', 'peak', `${Math.round(gap(Wt))} cm`);
    set('Tempo', 'setup', '0.6 s set'); set('Tempo', 'peak', '1.2 s out, 0.5 s pause, 1.5 s in');
  },
});
