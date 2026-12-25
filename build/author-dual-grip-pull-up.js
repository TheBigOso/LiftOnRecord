// Dual grip Pull-up: mixed grip
// on a free-standing pull-up bar, right hand overhand and left hand underhand, hands about shoulder width (grip points
// 46 cm apart). Dead hang, set the shoulder blades, pull until the chin clears the bar keeping the body square, lower to a
// full hang. Authored with the right hand overhand (the player mirrors it); switch hands from set to set. Hands planted
// on the bar (b6-15 hang via families/b7-22 hangSet; keys of author-pull-up.js).
const L = require('./lib');
const F = require('./families/b7-22');
const { B, PULL } = F;

const ID = 'dual-grip-pull-up';
const meta = F.meta({
  id: ID, name: 'Dual grip Pull-up', url: '',
  aliases: ['Mixed-grip pull-up', 'Alternating-grip pull-up', 'Over-under grip pull-up'], bodyPart: 'Back (lats) and arms (biceps)', secondary: ['Arms (biceps, forearms)', 'Mid-back', 'Core'],
  equipment: ['Pull-up bar'], difficulty: 'Intermediate', mechanics: 'Compound (shoulder extension and adduction, scapular depression, elbow flexion)', plane: 'Sagittal', side: 'right', cam: 'threeQuarter',
  muscles: PULL.muscles, notes: PULL.notes, breathing: PULL.breathing, rx: Object.assign({}, PULL.rx, { reps: '5-10 per grip' }),
  phases: PULL.phases('Pull the elbows down and keep the body square: do not twist toward the underhand side.', 'Chin over the bar, shoulders level.'),
  mistakes: [['Twisting toward the underhand arm', 'Keep the chest square to the bar and pull evenly.'], ['Always the same hand under', 'Switch the grip every set.'], ['Half reps', 'Straight arms at the bottom, chin over the bar at the top.'], ['Swinging', 'Start each rep from a still hang.']],
  kin: PULL.kin('Mixed grip about shoulder width: one hand over, one under (clinical opinion)'),
  safety: Object.assign(PULL.safety(['Biceps or elbow pain on the underhand side: use matching grips (clinical opinion).']), { modify: ['Use a normal overhand or underhand grip.'], regressions: ['Band-assisted pull-up.', 'Pull-up negative.'], progressions: ['Weighted mixed-grip pull-up.'] }),
  act: PULL.act, cite: ['youdas2010'],
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 1.1, to: 2.2, label: 'Body rises' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const GZ = 23;
const ov = B.GRIPS.over(6), un = B.GRIPS.under(3);
const Hh = F.hangSet({ barH: 212, grip: { r: [0, GZ], l: [0, -GZ] }, rot: { r: ov.r, l: un.l }, pole: { r: [0.35, -0.25, 1], l: [1, -0.3, -0.45] }, plane: [20, 45] });
const K = B.pullKeys({ topFlex: 142, topPitch: 6.5 });
for (const k of Object.values(K)) k.side = 'both';
F.pullRun(ID, meta, Hh, K, PULL.seq, { gripText: `Right hand overhand, left hand underhand, grip points ${2 * GZ} cm apart` });
