// Eccentric Single Arm Pull-up:
// the one-arm negative. From a two-hand hang on a free-standing pull-up bar (right hand overhand near the middle, left
// hand about 30 cm to its left), pull up with both arms until the chin clears the bar, let go with the left hand, then
// lower as slowly as possible (about 4 s) on the right arm alone, free arm out to the side. At the bottom the left hand
// takes the bar again for the next rep. Authored on the right (the player mirrors it). Both hands have arm contacts; the
// left one is released (weight 0, channel-driven free arm) during the one-arm lowering (families/b7-22 hangSet).
const L = require('./lib');
const H = require('./families/hips');
const F = require('./families/b7-22');
const { B, PULL } = F;

const ID = 'eccentric-single-arm-pull-up';
const meta = F.meta({
  id: ID, name: 'Eccentric Single Arm Pull-up', url: '',
  aliases: ['One-arm pull-up negative', 'Single-arm negative pull-up', 'One-arm eccentric pull-up'], bodyPart: 'Back (lats) and arms (biceps)', secondary: ['Arms (biceps, forearms)', 'Mid-back', 'Core and obliques'],
  equipment: ['Pull-up bar'], difficulty: 'Advanced', mechanics: 'Compound (two-arm pull, then unilateral eccentric shoulder flexion and elbow extension)', plane: 'Sagittal', side: 'right', cam: 'front',
  muscles: { target: ['lats_r', 'biceps_r'], synergist: ['lats_l', 'biceps_l', 'rhomboids_midtrap_r', 'post_deltoid_r', 'pec_r', 'forearm_flexors_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'triceps_r', 'infraspinatus_r', 'serratus_r', 'lat_deltoid_l'], lengthened: [] },
  notes: { lats_r: 'Controls the one-arm lowering (eccentric) (Youdas 2010).', biceps_r: 'Lets the working elbow straighten slowly (Youdas 2010).', lats_l: 'Helps the two-arm pull to the top (clinical opinion).', biceps_l: 'Helps the two-arm pull to the top (clinical opinion).', rhomboids_midtrap_r: 'Hold the working shoulder blade back and down (clinical opinion).', post_deltoid_r: 'Controls the arm on the way down (clinical opinion).', pec_r: 'Lower fibres help control the arm (Youdas 2010).', forearm_flexors_r: 'Hold the whole body weight in one hand (clinical opinion).', core: 'Resists twisting and swinging (clinical opinion).', obliques_r: 'Resist the body turning about the hand (clinical opinion).', obliques_l: 'Resist the body turning about the hand (clinical opinion).', triceps_r: 'Long head steadies the shoulder (clinical opinion).', infraspinatus_r: 'Centres the shoulder (clinical opinion).', serratus_r: 'Controls the shoulder blade (clinical opinion).', lat_deltoid_l: 'Holds the free arm out for balance (clinical opinion).' },
  breathing: { pattern: 'Breathe out on the two-arm pull, then breathe slowly and steadily through the lowering.', cadence: 'About 1 s up, 4 s down' },
  rx: { sets: '3-5', reps: '2-5 per arm', tempo: '1-0-4-1', rest: '2-3 min', load: 'Bodyweight', progression: 'Slower lowering, then one-arm pull-ups' },
  phases: [
    { id: 'hang', label: 'Two-hand hang', end: 0.6, cue: 'Hang from both hands, right hand near the middle of the bar.', w: 0.15 },
    { id: 'pull', label: 'Two-arm pull', end: 1.8, breath: 'exhale', cue: 'Pull up with both arms until the chin clears the bar.', w: 0.8 },
    { id: 'release', label: 'Let go', end: 2.2, breath: 'hold', cue: 'Let go with the left hand and hold the top on the right arm.', w: 1 },
    { id: 'lower', label: 'Slow lowering', end: 6.2, breath: 'natural', cue: 'Lower as slowly as you can on one arm; do not spin.', w: 1 },
    { id: 'regrab', label: 'Take the bar', end: 6.7, cue: 'At the bottom take the bar again with the left hand.', w: 0.2 },
    { id: 'reset', label: 'Hang', end: 7.2, cue: 'Settle before the next rep.', w: 0.15 },
  ],
  mistakes: [['Dropping fast once the arm passes 90 degrees', 'Keep the speed even all the way down; stop the set when you drop.'], ['Spinning about the hand', 'Brace the trunk and hold the free arm out.'], ['Shrugging into the ear at the bottom', 'Keep the working shoulder set until the arm is straight.'], ['Jumping into the top', 'Pull with both arms, or step up from a box.']],
  kin: [['Elbow flexion', 'Full bend at the top to nearly straight at the bottom (clinical opinion)', ['youdas2010']], ['Grip', 'Right hand overhand near the midline; left hand helps only on the way up (clinical opinion)', []], ['Lowering time', 'About 3-5 s on one arm (clinical opinion)', []], ['Chin height', 'Starts with the chin over the bar (clinical opinion)', []]],
  safety: Object.assign(PULL.safety(['Only for athletes who can do many strict pull-ups; eccentric overload causes delayed soreness (clinical opinion).']), { modify: ['Lighten the load with a band or a foot on a box.'], regressions: ['Assisted single arm pull-up.', 'Archer pull-up.', 'Pull-up negative.'], progressions: ['Single arm pull-up.'] }),
  act: { lats_r: [0.25, 0.95], biceps_r: [0.2, 0.9], lats_l: [0.1, 0.4], biceps_l: [0.1, 0.35], rhomboids_midtrap_r: [0.2, 0.7], post_deltoid_r: [0.15, 0.5], pec_r: [0.1, 0.4], forearm_flexors_r: [0.5, 0.9], core: [0.25, 0.55], obliques_r: [0.2, 0.5], obliques_l: [0.2, 0.5], triceps_r: [0.1, 0.25], infraspinatus_r: [0.2, 0.45], serratus_r: [0.2, 0.35], lat_deltoid_l: [0.1, 0.25] },
  cite: ['youdas2010'],
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 2.2, to: 6.2, label: 'Slow one-arm lowering' }],
  checks: { plantedContacts: ['arm_r'] },
});
const GZ = 8, GL = -22;
const Hh = F.hangSet({ barH: 212, grip: { r: [0, GZ], l: [0, GL] }, rot: B.GRIPS.over(4), pole: { r: [0.5, -0.25, 0.9], l: [0.35, -0.25, -1] }, plane: [10, 30, 50] });
const FREE0 = { plane: -5, elev: 35, elbow: 20 }, FREE1 = { plane: 0, elev: 50, elbow: 35 };
const lerp = (a, b, f) => ({ plane: a.plane + (b.plane - a.plane) * f, elev: a.elev + (b.elev - a.elev) * f, elbow: a.elbow + (b.elbow - a.elbow) * f });
const two = B.pullKeys({ topFlex: 142, topPitch: 5, hangFlex: 18 }), one = B.pullKeys({ topFlex: 142, topPitch: 5, hangFlex: 16 });
const order = ['hang', 'scap', 'm1', 'm2', 'm3', 'top'];
const K = {};
order.forEach((n, i) => {
  const f = i / 5;
  K[`${n}2`] = Object.assign(two[n], { side: 'both', z: (GZ + GL) / 2 });
  K[`${n}1`] = Object.assign(one[n], { oneArm: 'r', z: +(2 - 2 * f).toFixed(1), yaw: -8 * f, trot: [0, 2 * f, 3 * f], free: lerp(FREE0, FREE1, f), lat: [-1 * f, -2 * f, -2 * f], clear: { dir: [-0.5, 0], min: 3 } });
});
K.hang = K.hang2; K.top = K.top1;
const seq = [['hang2', 0], ['hang2', 0.6], ['scap2', 0.85], ['m12', 1.15], ['m22', 1.4], ['m32', 1.6], ['top2', 1.8], ['top1', 2.2], ['m31', 2.9], ['m21', 3.8], ['m11', 4.9], ['scap1', 5.9], ['hang1', 6.2], ['hang1', 6.3], ['hang2', 6.75], ['hang2', 7.2]];
F.pullRun(ID, meta, Hh, K, seq, {
  gripText: `Right hand overhand ${GZ} cm right of the bar centre; left hand ${-GL} cm to the left, only for the way up`,
  kin: ({ set }) => { set('Lowering time', 'setup', 'Top hold on one arm 0.4 s'); set('Lowering time', 'peak', '4.0 s from the top to a straight arm'); },
});
