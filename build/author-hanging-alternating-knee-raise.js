// Hanging Alternating Knee Raise:
// dead hang from a free-standing pull-up bar, overhand grip a little wider than the shoulders. Raise the right
// knee toward the chest (hip and knee bent past 90 degrees) while the left leg hangs straight, lower it under control,
// then raise the left knee. The pelvis tucks a little at the top; no swinging. Both sides in one loop. Hands planted;
// each key solves the root and spine so both arms keep their length and the centre of mass stays under the hands
// (b6-16 hanging, as author-hanging-oblique-knee-raise.js).
const L = require('./lib');
const H = require('./families/hips');
const F = require('./families/b7-22');
const HF = require('./families/b6-16');

const ID = 'hanging-alternating-knee-raise';
const meta = F.meta({
  id: ID, name: 'Hanging Alternating Knee Raise', url: '',
  aliases: ['Hanging alternate knee raise', 'Hanging single knee raise', 'Hanging knee march'], bodyPart: 'Waist (abdominals, hip flexors)', secondary: ['Hip flexors', 'Forearms (grip)', 'Lats and shoulders (hang)'],
  equipment: ['Pull-up bar'], difficulty: 'Intermediate', mechanics: 'Isolation (unilateral hip flexion with a posterior pelvic tilt)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: ['core', ...F.both('hip_flexors')], synergist: F.both('obliques', 'quads'), stabilizer: F.both('lats', 'forearm_flexors', 'rhomboids_midtrap', 'serratus', 'triceps'), lengthened: [] },
  notes: F.notes2({ core: 'Rectus abdominis tucks the pelvis as the knee rises (Escamilla 2006).', hip_flexors: 'Lift the knee toward the chest (Andersson 1997).', obliques: 'Keep the pelvis level as one leg lifts (clinical opinion).', quads: 'Rectus femoris helps lift the thigh (clinical opinion).', lats: 'Keep the shoulders set in the hang (clinical opinion).', forearm_flexors: 'Hold the bar (clinical opinion).', rhomboids_midtrap: 'Hold the shoulder blades (clinical opinion).', serratus: 'Steadies the shoulder blades (clinical opinion).', triceps: 'Long head steadies the shoulder (clinical opinion).' }),
  breathing: { pattern: 'Breathe out as each knee rises, breathe in as it lowers.', cadence: 'About 1 s up, 1.5 s down per side' },
  rx: { sets: '2-4', reps: '8-12 per side', tempo: '1-1-2-0', rest: '60-90 s', load: 'Bodyweight', progression: 'Both knees together, then straight legs' },
  phases: [
    { id: 'hang', label: 'Dead hang', end: 0.5, cue: 'Hang still with the shoulders set.', w: 0.1 },
    { id: 'rUp', label: 'Right knee up', end: 1.5, breath: 'exhale', cue: 'Drive the right knee to the chest; left leg stays long.', w: 1 },
    { id: 'rHold', label: 'Hold', end: 1.8, breath: 'hold', cue: 'Tuck the pelvis a little at the top.', w: 1 },
    { id: 'rDown', label: 'Lower', end: 3.0, breath: 'inhale', cue: 'Lower slowly without swinging.', w: 0.2 },
    { id: 'lUp', label: 'Left knee up', end: 4.0, breath: 'exhale', cue: 'Now the left knee up.', w: 1 },
    { id: 'lHold', label: 'Hold', end: 4.3, breath: 'hold', cue: 'Brief pause at the top.', w: 1 },
    { id: 'lDown', label: 'Lower', end: 5.5, breath: 'inhale', cue: 'Lower to a still hang and keep alternating.', w: 0.2 },
  ],
  mistakes: [['Swinging', 'Pause at the bottom and keep the trunk tight.'], ['Leaning back instead of tucking', 'Curl the pelvis up a little at the top.'], ['Shrugging into the ears', 'Keep the shoulders set down.'], ['Dropping the leg', 'Lower slowly.']],
  kin: [['Hip flexion', 'Working hip from about 0 to 100-110 degrees (clinical opinion)', ['andersson1997']], ['Knees', 'Working knee bends past 90 degrees; other leg straight (clinical opinion)', []], ['Pelvis and low back', 'Small posterior tilt at the top (clinical opinion)', ['escamilla2006']], ['Tempo', 'About 1 s up, 1.5 s down per side (clinical opinion)', []]],
  safety: { cautions: ['Grip or shoulder pain: use a captain\'s chair (clinical opinion).', 'Step down rather than drop from the bar.'], modify: ['Smaller knee lift.'], regressions: ['Lying alternating knee raise.', 'Captain\'s chair knee raise.'], progressions: ['Hanging knee raise.', 'Hanging straight leg raise.'] },
  act: F.act2({ core: [0.15, 0.55], hip_flexors: [0.1, 0.6], obliques: [0.1, 0.35], quads: [0.05, 0.3], lats: [0.3, 0.35], forearm_flexors: [0.5, 0.6], rhomboids_midtrap: [0.2, 0.25], serratus: [0.15, 0.2], triceps: [0.1, 0.15] }),
  cite: ['escamilla2006', 'andersson1997'],
  guides: [{ id: 'knee', kind: 'path', joint: 'knee_r', from: 0.5, to: 1.5, label: 'Right knee up' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const base = { hip: 3, knee: 8, ankle: -12, spine: [0, 0, 0], neck: [0, 0], sc: { protract: 2, elevate: 12 }, shX: null, flex: 9 };
const one = (sg, f) => {
  const hip = 4 + 102 * f, knee = 10 + 95 * f;
  const up = { flex: hip, abd: 3, rot: 0, knee }, down = { flex: 2 + 4 * f, abd: 1, rot: 0, knee: 6 };
  return { hip: 3, knee: 8, ankle: -12 - 10 * f, spine: [8 * f, 4 * f, 1 * f], neck: [3 * f, 3 * f], sc: { protract: 2, elevate: 12 - 6 * f }, shX: -3 * f, flex: 9 + 3 * f, legR: sg > 0 ? up : down, legL: sg > 0 ? down : up };
};
const KEYS = { hang: base, rMid: one(1, 0.5), rTop: one(1, 1), rHold: one(1, 1.03), lMid: one(-1, 0.5), lTop: one(-1, 1), lHold: one(-1, 1.03) };
const SEQ = [['hang', 0], ['hang', 0.5], ['rMid', 1.0], ['rTop', 1.5], ['rHold', 1.65], ['rTop', 1.8], ['rMid', 2.4], ['hang', 3.0], ['lMid', 3.5], ['lTop', 4.0], ['lHold', 4.15], ['lTop', 4.3], ['lMid', 4.9], ['hang', 5.5]];
const { ex, poses, place, rep, fail } = HF.hanging({ keys: KEYS, seq: SEQ, meta });
const p = poses.rHold, Wt = L.fk(p, ex.contacts);
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${base.hip}° in the hang`); set('Hip flexion', 'peak', `≈${Math.round(p.ch.hip_r.flex)}° on the working side (other hip ${Math.round(p.ch.hip_l.flex)}°)`);
set('Knees', 'setup', `≈${base.knee}°`); set('Knees', 'peak', `Working knee ≈${Math.round(p.ch.knee_r.flex)}°, other ${Math.round(p.ch.knee_l.flex)}°`);
set('Pelvis and low back', 'setup', 'Neutral'); set('Pelvis and low back', 'peak', `About ${Math.round(p.ch.spine_l5.flex + p.ch.spine_t12.flex + p.ch.spine_t6.flex)}° of spinal flexion at the top`);
set('Tempo', 'setup', 'Hang 0.5 s'); set('Tempo', 'peak', 'Per side: 1 s up, 0.3 s hold, 1.2 s down');
const pk = Math.max(p.ch.hip_r.flex, poses.lHold.ch.hip_l.flex);
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(pk - 6), max: Math.ceil(pk + 4) };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  place ${JSON.stringify(place)}\n  ${JSON.stringify(rep)}`);
F.gate(ID, fail);
