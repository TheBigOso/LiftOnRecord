// Kneeling Bend Knee Chair Supported:
// tall kneeling on a mat behind a chair turned with its backrest toward the athlete, both hands on top of the
// backrest (planted hand contacts), thighs upright, toes tucked. Keeping the right knee on the mat and the thigh upright,
// bend the right knee to lift the right foot and draw the heel up toward the buttock (kneeling hamstring curl against
// the weight of the shin), pause, lower it back to the mat slowly. The left leg stays planted; the right leg is FK.
// Interpreted as a kneeling knee-flexion (hamstring curl) drill. Authored on the right (the player mirrors).
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b5-cablearms');
const C = require('./families/b7-20');

const m = C.meta({
  id: 'kneeling-bend-knee-chair-supported', name: 'Kneeling Bend Knee Chair Supported', url: '',
  aliases: ['Kneeling hamstring curl holding a chair', 'Tall-kneeling heel to buttock'], bodyPart: 'Thighs (hamstrings)', secondary: ['Hips (gluteus maximus)', 'Core'], equipment: ['Chair', 'Mat'],
  mechanics: 'Isolation (knee flexion)', plane: 'Sagittal', side: 'right', cam: 'side', difficulty: 'Beginner',
  muscles: { target: ['hamstrings_r'], synergist: ['calves_r'], stabilizer: ['glute_max_r', 'glute_max_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'forearm_flexors_r', 'forearm_flexors_l'], lengthened: ['quads_r'] },
  notes: { hamstrings_r: 'Bend the knee and lift the shin (clinical opinion).', calves_r: 'The gastrocnemius assists knee flexion (clinical opinion).', glute_max_r: 'Holds the hip open so the thigh stays upright.', glute_max_l: 'Holds the hip open so the thigh stays upright.', core: 'Keeps the trunk tall.', spinal_extensors_r: 'Hold the trunk tall.', spinal_extensors_l: 'Hold the trunk tall.', forearm_flexors_r: 'Hold the backrest.', forearm_flexors_l: 'Hold the backrest.', quads_r: 'Lengthen as the heel comes up.' },
  breathing: { pattern: 'Breathe out as the heel lifts, breathe in as it lowers.', cadence: 'About 1.2 s up, 0.5 s pause, 1.8 s down' },
  rx: { sets: '2-3', reps: '10-15 per leg', tempo: '1-0.5-2-0', progression: 'Ankle weight' },
  phases: [
    { id: 'setup', label: 'Tall kneeling', end: 0.8, cue: 'Kneel tall on a mat behind a sturdy chair, hands on the backrest, thighs upright.', w: 0.1 },
    { id: 'curl', label: 'Heel up', end: 2.0, breath: 'exhale', cue: 'Breathe out and bend the right knee to bring the heel up toward the buttock.', w: 1 },
    { id: 'hold', label: 'Pause', end: 2.5, cue: 'Pause; the thigh stays upright and the hips stay forward.', w: 1 },
    { id: 'lower', label: 'Lower', end: 4.3, breath: 'inhale', cue: 'Breathe in and lower the foot to the mat slowly.', w: 0.2 },
    { id: 'reset', label: 'Reset', end: 5.0, cue: 'Repeat, then switch legs.', w: 0.1 },
  ],
  mistakes: [['Sitting the hips back', 'Keep the thighs upright and the hips forward.'], ['Swinging the foot up', 'Lift and lower slowly.'], ['Leaning on the chair', 'Hands rest lightly for balance.']],
  kin: [['Knee flexion', 'Knee from about 90-110 degrees (shin on the mat) to about 140 degrees (clinical opinion)', []], ['Thigh', 'Thigh stays about upright (clinical opinion)', []], ['Tempo', 'Controlled with a pause (clinical opinion)', []]],
  safety: { cautions: ['Pad the knees with a mat or cushion.', 'Use a sturdy chair that cannot tip or slide.', 'Knee pain when kneeling: do a standing leg curl instead.'], modify: ['Smaller range.'], regressions: ['Standing leg curl holding a chair.'], progressions: ['Ankle weight.'] },
  act: { hamstrings_r: [0.06, 0.45], calves_r: [0.05, 0.2], glute_max_r: [0.1, 0.22], glute_max_l: [0.1, 0.18], core: [0.1, 0.2], spinal_extensors_r: [0.15, 0.22], spinal_extensors_l: [0.15, 0.22], forearm_flexors_r: [0.1, 0.18], forearm_flexors_l: [0.1, 0.18] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [140, 0.6, 70] }],
  guides: [{ id: 'heelPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Heel comes up' }],
  checks: { plantedContacts: ['leg_l', 'arm_r', 'arm_l'] },
});

const TK = K.tallKneel({ thigh: 2, toePitch: 78 });
const base = TK.pose, W0 = L.fk(base, TK.contacts), Sh = W0.shoulder_r.p, BACK_Y = 88;
const dy = BACK_Y + C.HAND_Y - Sh[1], dz = 19 - Sh[2], bx = r1(Sh[0] + 2 + Math.sqrt(Math.max(0, L.reach(25) ** 2 - dy * dy - dz * dz)));
const HAND = { r: [r1(bx - 2), BACK_Y + C.HAND_Y, 19], l: [r1(bx - 2), BACK_Y + C.HAND_Y, -19] };
const arms = C.handContacts(), contacts = TK.contacts.concat(arms), chair = C.chair({ backX: bx, backY: BACK_Y, facing: -1 });
const K0 = base.ch.knee_r.flex, A0 = base.ch.ankle_r.dorsi, KT = 140;
function poseAt(f) {
  let p = clone(base);
  p = C.legFK(p, 'r', { knee: K0 + (KT - K0) * f, ankle: A0 + (-35 - A0) * Math.min(1, f * 2) });
  return C.handsOn(p, arms, HAND);
}
const G = require('./families/gear-g3attach');
const { poses, keyframes } = G.repDense(poseAt, {}, 6);
const Wt = L.fk(poses.top, contacts);
C.finish({
  meta: m, contacts, poses, keyframes, props: chair, planted: ['leg_l', 'arm_r', 'arm_l'], measure: 'kneeFlexion', label: 'kneeling-bend-knee-chair-supported',
  boxes: chair.map((box) => ({ box })), kin: (set) => {
    set('Knee flexion', 'setup', `≈${Math.round(K0)}° (shin and tucked toes on the mat)`); set('Knee flexion', 'peak', `≈${Math.round(poses.top.ch.knee_r.flex)}° (heel ${Math.round(Wt.ankle_r.p[1])} cm above the mat)`);
    set('Thigh', 'setup', `Thigh ≈${Math.round(G.thighFwd(Wt))}° from vertical`); set('Thigh', 'peak', 'Unchanged');
    set('Tempo', 'setup', '0.8 s set'); set('Tempo', 'peak', '1.2 s up, 0.5 s pause, 1.8 s down');
  },
});
