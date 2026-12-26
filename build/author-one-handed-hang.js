// One Handed Hang: isometric
// one-arm hang from a free-standing pull-up bar. The right hand grips the bar overhand near the middle with the arm
// straight; the left arm is free, held a little out to the side for balance; legs together and still. From a relaxed
// hang the working shoulder is set (pulled down, an active hang) and held, then eased back. Authored on the right (the
// player mirrors it). The right hand is planted (arm contact, weight 1); the left arm is channel-driven (contact weight
// 0) (families/b7-22 hangSet, as author-single-arm-pull-up.js).
const L = require('./lib');
const H = require('./families/hips');
const F = require('./families/b7-22');
const { B, PULL } = F;

const ID = 'one-handed-hang';
const meta = F.meta({
  id: ID, name: 'One Handed Hang', url: '',
  aliases: ['One-arm hang', 'Single-arm dead hang', 'One-arm bar hang'], bodyPart: 'Back (lats) and forearms (grip)', secondary: ['Forearms (grip)', 'Shoulders (rotator cuff)', 'Core and obliques'],
  equipment: ['Pull-up bar'], difficulty: 'Intermediate', mechanics: 'Isometric (grip, scapular depression, shoulder stability)', plane: 'Frontal', side: 'right', cam: 'front',
  muscles: { target: ['forearm_flexors_r', 'lats_r'], synergist: ['rhomboids_midtrap_r', 'infraspinatus_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'biceps_r', 'triceps_r', 'serratus_r', 'lat_deltoid_l'], lengthened: ['lats_r', 'pec_r'] },
  notes: { forearm_flexors_r: 'Hold the whole body weight in one hand (clinical opinion).', lats_r: 'Hold the shoulder down in the active hang (clinical opinion).', rhomboids_midtrap_r: 'Steady the shoulder blade (clinical opinion).', infraspinatus_r: 'Centres the shoulder under load (clinical opinion).', core: 'Stops the body swinging and spinning (clinical opinion).', obliques_r: 'Resist the body turning about the hand (clinical opinion).', obliques_l: 'Resist the body turning about the hand (clinical opinion).', biceps_r: 'Guards the straight elbow (clinical opinion).', triceps_r: 'Long head steadies the shoulder (clinical opinion).', serratus_r: 'Controls the shoulder blade (clinical opinion).', lat_deltoid_l: 'Holds the free arm out for balance (clinical opinion).' },
  breathing: { pattern: 'Breathe slowly and steadily through the hold; do not hold the breath.', cadence: 'Hold 10-30 s per arm' },
  rx: { sets: '3-4 per arm', reps: '1 hold', tempo: 'Hold 10-30 s', rest: '60-120 s', load: 'Bodyweight', progression: 'Longer holds, then a towel grip or added load' },
  phases: [
    { id: 'hang', label: 'Relaxed hang', end: 0.8, cue: 'Hang from one hand, arm straight, free arm out to the side.', w: 0.6 },
    { id: 'set', label: 'Set the shoulder', end: 1.5, cue: 'Pull the working shoulder down away from the ear.', w: 1 },
    { id: 'hold', label: 'Hold', end: 4.3, cue: 'Stay long and still; squeeze the bar hard.', w: 1 },
    { id: 'ease', label: 'Ease', end: 5.0, cue: 'Let the shoulder rise a little without letting go.', w: 0.6 },
  ],
  mistakes: [['Shrugging the shoulder into the ear for the whole hold', 'Set the shoulder down for an active hang.'], ['Spinning about the hand', 'Brace the trunk and keep the free arm out for balance.'], ['Swinging the legs', 'Legs together and still.'], ['Bent working elbow', 'Hang on a straight arm.']],
  kin: [['Elbow flexion', 'Straight working arm (clinical opinion)', []], ['Grip', 'One hand overhand near the body midline (clinical opinion)', []], ['Shoulder blade', 'Depressed in the active hang (clinical opinion)', []], ['Body position', 'Body hangs under the working hand (clinical opinion)', []], ['Tempo', 'Hold 10-30 s (clinical opinion)', []]],
  safety: Object.assign(PULL.safety(['Build up from two-arm hangs; one-arm hangs load the shoulder and elbow heavily (clinical opinion).', 'Step down rather than drop.']), { modify: ['Keep the toes on a box to take some weight.'], regressions: ['Two-arm dead hang.', 'One-arm hang with the free hand on the wrist.'], progressions: ['Longer holds.', 'One-arm hang on a towel.'] }),
  act: { forearm_flexors_r: [0.75, 0.9], lats_r: [0.3, 0.6], rhomboids_midtrap_r: [0.2, 0.4], infraspinatus_r: [0.3, 0.45], core: [0.25, 0.4], obliques_r: [0.2, 0.35], obliques_l: [0.2, 0.35], biceps_r: [0.15, 0.25], triceps_r: [0.1, 0.2], serratus_r: [0.15, 0.3], lat_deltoid_l: [0.2, 0.25] },
  guides: [],
  checks: { plantedContacts: ['arm_r'] },
});
const GZ = 7;
const Hh = F.hangSet({ barH: 214, grip: { r: [0, GZ], l: [0, -GZ - 30] }, rot: B.GRIPS.over(0), pole: { r: [0.6, -0.25, 0.8], l: [0.35, -0.25, -1] }, plane: [10, 30, 50] });
const K0 = B.pullKeys({ hangFlex: 6 });
const mk = (src, f, sc) => Object.assign(L.clone(src), { oneArm: 'r', z: 2, yaw: -4 * f, trot: [0, f, f], free: { plane: -5, elev: 38 + 10 * f, elbow: 18 + 6 * f }, lat: [-0.5 * f, -1 * f, -1 * f], sc, flex: 6, clear: { dir: [-0.5, 0], min: 3 } });
const K = { hang: mk(K0.hang, 0, { protract: 4, elevate: 24 }), set: mk(K0.scap, 1, { protract: 0, elevate: 6 }), hold: mk(K0.scap, 1.1, { protract: 0, elevate: 4 }) };
const seq = [['hang', 0], ['hang', 0.8], ['set', 1.5], ['hold', 2.9], ['set', 4.3], ['hang', 5.0]];
F.pullRun(ID, meta, Hh, K, seq, {
  gripText: `Right hand overhand, ${GZ} cm right of the midline; left arm free`, minChin: -200,
  kin: ({ set, poses }) => {
    const Wh = L.fk(poses.hang, Hh.contacts), Ws = L.fk(poses.hold, Hh.contacts);
    set('Elbow flexion', 'setup', `${F.deg(B.elbowOf(Wh))} (straight)`); set('Elbow flexion', 'peak', `${F.deg(B.elbowOf(Ws))} in the active hang`);
    set('Shoulder blade', 'setup', `Elevated (${K.hang.sc.elevate}) in the relaxed hang`); set('Shoulder blade', 'peak', `Depressed (elevate ${K.hold.sc.elevate}); body rises ${(Ws.pelvis.p[1] - Wh.pelvis.p[1]).toFixed(1)} cm`);
    set('Body position', 'setup', `Pelvis ${Math.round(Wh.pelvis.p[2])} cm from the bar centre, hand ${GZ} cm`); set('Body position', 'peak', 'Unchanged, still');
    set('Tempo', 'setup', 'Relaxed hang 0.8 s'); set('Tempo', 'peak', 'Set 0.7 s, hold 2.8 s in the loop (10-30 s in practice), ease 0.7 s');
  },
});
