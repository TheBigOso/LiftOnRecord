// Hanging Side Lean: dead hang
// from a free-standing pull-up bar, overhand grip a little wider than the shoulders, legs straight and together. Side-bend
// the trunk so the hips and legs swing up and out to the right as one piece (the right side shortens), hold briefly, lower
// to the centre, then the same to the left. The shoulders stay square under the bar; no swinging. Both sides in one loop.
// Hands planted; each key solves the root (position, pitch, roll) and spine twist so both arms keep their length, the
// shoulders stay square and the centre of mass stays under the hands (b6-16 hanging).
const L = require('./lib');
const { V } = L;
const H = require('./families/hips');
const F = require('./families/b7-22');
const HF = require('./families/b6-16');

const ID = 'hanging-side-lean';
const meta = F.meta({
  id: ID, name: 'Hanging Side Lean', url: '',
  aliases: ['Hanging side bend', 'Hanging hip hike', 'Hanging lateral lean'], bodyPart: 'Waist (obliques)', secondary: ['Quadratus lumborum and low back', 'Forearms (grip)', 'Lats and shoulders (hang)'],
  equipment: ['Pull-up bar'], difficulty: 'Intermediate', mechanics: 'Isolation (lateral trunk flexion in a hang)', plane: 'Frontal', side: 'bilateral', cam: 'front',
  muscles: { target: F.both('obliques'), synergist: [...F.both('spinal_extensors', 'glute_med'), 'core'], stabilizer: F.both('lats', 'forearm_flexors', 'rhomboids_midtrap', 'serratus', 'hip_flexors'), lengthened: [] },
  notes: F.notes2({ obliques: 'Side-bend the trunk to lift the hips toward the ribs (Konrad 2001).', spinal_extensors: 'Quadratus lumborum and the erectors help hike the hip (clinical opinion).', glute_med: 'Keeps the legs together as they swing out (clinical opinion).', core: 'Stops the body from twisting (clinical opinion).', lats: 'Keep the shoulders set in the hang (clinical opinion).', forearm_flexors: 'Hold the bar (clinical opinion).', rhomboids_midtrap: 'Hold the shoulder blades (clinical opinion).', serratus: 'Steadies the shoulder blades (clinical opinion).', hip_flexors: 'Keep the legs from drifting back (clinical opinion).' }),
  breathing: { pattern: 'Breathe out as the hips lift to the side, breathe in as you return.', cadence: 'About 1 s up, 1.5 s down per side' },
  rx: { sets: '2-3', reps: '8-12 per side', tempo: '1-1-2-0', rest: '60 s', load: 'Bodyweight', progression: 'Bigger lean, slower lowering' },
  phases: [
    { id: 'hang', label: 'Dead hang', end: 0.5, cue: 'Hang still, legs straight and together.', w: 0.1 },
    { id: 'rUp', label: 'Lean right', end: 1.5, breath: 'exhale', cue: 'Lift the hips and legs out to the right by bending the trunk sideways.', w: 1 },
    { id: 'rHold', label: 'Hold', end: 1.8, breath: 'hold', cue: 'Shoulders stay square under the bar.', w: 1 },
    { id: 'rDown', label: 'Centre', end: 3.0, breath: 'inhale', cue: 'Lower back to the centre without swinging.', w: 0.2 },
    { id: 'lUp', label: 'Lean left', end: 4.0, breath: 'exhale', cue: 'Now lift the hips out to the left.', w: 1 },
    { id: 'lHold', label: 'Hold', end: 4.3, breath: 'hold', cue: 'Brief pause.', w: 1 },
    { id: 'lDown', label: 'Centre', end: 5.5, breath: 'inhale', cue: 'Back to the centre and keep alternating.', w: 0.2 },
  ],
  mistakes: [['Swinging the legs', 'Move slowly with the trunk, not momentum.'], ['Twisting the hips', 'Keep the hips facing forward.'], ['Bending the knees', 'Legs straight and together.'], ['Shoulders dropping out of the set', 'Keep the shoulders down and the grip tight.']],
  kin: [['Trunk side bend', 'About 15-25 degrees of lateral flexion each way (clinical opinion)', []], ['Pelvis shift', 'Hips swing out toward the working side (clinical opinion)', []], ['Hip flexion', 'Legs stay near straight down (clinical opinion)', []], ['Tempo', 'About 1 s up, 1.5 s down per side (clinical opinion)', []]],
  safety: { cautions: ['Low-back pain: keep the lean small (clinical opinion).', 'Step down rather than drop from the bar.'], modify: ['Smaller lean, knees bent.'], regressions: ['Standing side bend.', 'Side plank hip dips.'], progressions: ['Hanging oblique knee raise.'] },
  act: F.act2({ obliques: [0.1, 0.6], spinal_extensors: [0.1, 0.35], glute_med: [0.05, 0.25], core: [0.15, 0.35], lats: [0.3, 0.35], forearm_flexors: [0.5, 0.6], rhomboids_midtrap: [0.2, 0.25], serratus: [0.15, 0.2], hip_flexors: [0.05, 0.15] }),
  cite: ['konrad2001'],
  guides: [{ id: 'hips', kind: 'path', joint: 'pelvis', from: 0.5, to: 1.5, label: 'Hips swing out' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const { B } = F;
const GZ = 25;
const Hh = F.hangSet({ barH: 214, grip: { r: [0, GZ], l: [0, -GZ] }, rot: B.GRIPS.over(5), pole: { r: [0.35, -0.25, 1], l: [0.35, -0.25, -1] }, plane: [20, 45] });
const LAT = 24;
// sg +1: right side shortens, hips and legs swing out to the right; pelvis roll keeps the shoulders level
const key = (sg, f) => ({ flex: 9 + 2 * f, sc: { protract: 2, elevate: 12 - 4 * f }, side: 'both', pitch: 0, roll: -sg * LAT * 0.85 * f, z: -sg * 4 * f, spine: [0, 0, 0], lat: [sg * LAT * 0.3 * f, sg * LAT * 0.4 * f, sg * LAT * 0.3 * f], neck: [0, 0], legs: B.legs(4, 6, -22) });
const K = { hang: key(1, 0), rMid: key(1, 0.5), rTop: key(1, 1), rHold: key(1, 1.04), lMid: key(-1, 0.5), lTop: key(-1, 1), lHold: key(-1, 1.04) };
const SEQ = [['hang', 0], ['hang', 0.5], ['rMid', 1.0], ['rTop', 1.5], ['rHold', 1.65], ['rTop', 1.8], ['rMid', 2.4], ['hang', 3.0], ['lMid', 3.5], ['lTop', 4.0], ['lHold', 4.15], ['lTop', 4.3], ['lMid', 4.9], ['hang', 5.5]];
const r = F.pullRun(ID, meta, Hh, K, SEQ, { chinOf: () => 0, kin: ({ set, poses, Wh }) => {
  const Wt = L.fk(poses.rHold, Hh.contacts), p = poses.rHold, shift = Wt.ankle_r.p[2] - Wh.ankle_r.p[2];
  set('Trunk side bend', 'setup', 'Upright'); set('Trunk side bend', 'peak', `Spine side bend ${Math.round(p.ch.spine_l5.latFlex + p.ch.spine_t12.latFlex + p.ch.spine_t6.latFlex)}°, pelvis roll ${Math.round(Math.abs(p.root.rot.roll))}°; shoulders level within ${Math.abs(Wt.shoulder_r.p[1] - Wt.shoulder_l.p[1]).toFixed(1)} cm`);
  set('Pelvis shift', 'setup', 'Under the hands'); set('Pelvis shift', 'peak', `Ankles swing ${Math.round(shift)} cm out to the side`);
  set('Hip flexion', 'setup', '≈4°'); set('Hip flexion', 'peak', '≈4° (legs straight, in line with the pelvis)');
  set('Tempo', 'setup', 'Hang 0.5 s'); set('Tempo', 'peak', 'Per side: 1 s up, 0.3 s hold, 1.2 s down');
  if (shift < 15) { console.error('FAIL legs barely move'); process.exitCode = 1; }
} });
