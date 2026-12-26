// Wide Grip Pull-Up: overhand
// grip clearly wider than the shoulders (grip points 74 cm apart) on a free-standing pull-up bar. From a dead hang set
// the shoulder blades, pull the chest toward the bar with the elbows driving down and out until the chin clears it, hold
// briefly, lower to a full hang. Bilateral. Hands planted on the bar (b6-15 hang via families/b7-22 hangSet and pullRun).
const F = require('./families/b7-22');
const { B, PULL } = F;

const ID = 'wide-grip-pull-up';
const meta = F.meta({
  id: ID, name: 'Wide Grip Pull-Up', url: '',
  aliases: ['Wide-grip pull-up', 'Wide overhand pull-up', 'Wide pull-up on a bar'], bodyPart: 'Back (lats)', secondary: ['Arms (biceps, forearms)', 'Mid-back', 'Core'],
  equipment: ['Pull-up bar'], difficulty: 'Advanced', mechanics: 'Compound (shoulder adduction, scapular depression and retraction, elbow flexion)', plane: 'Frontal', side: 'bilateral', cam: 'front',
  muscles: PULL.muscles, notes: Object.assign({}, PULL.notes, { lats_r: 'Prime mover; the wide grip makes the pull mostly shoulder adduction (Youdas 2010).', lats_l: 'Prime mover; the wide grip makes the pull mostly shoulder adduction (Youdas 2010).' }),
  breathing: PULL.breathing, rx: PULL.rx,
  phases: PULL.phases('Drive the elbows down and out to the sides until the chin clears the bar.', 'Chin over the bar, chest up, shoulders down.'),
  mistakes: [['Kipping or swinging', 'Start each rep from a still hang.'], ['Half reps', 'Straight arms at the bottom, chin over the bar at the top.'], ['Grip so wide the range shrinks', 'Hands about one and a half shoulder widths apart.'], ['Shrugging at the top', 'Keep the shoulders down away from the ears.']],
  kin: PULL.kin('Overhand, about 1.5-1.8 times shoulder width (clinical opinion)'),
  safety: Object.assign(PULL.safety(['Very wide grips load the front of the shoulder: narrow the grip if it pinches (clinical opinion).']), { modify: ['Use a shoulder-width grip.'], regressions: ['Band-assisted wide pull-up.', 'Lat pulldown with a wide grip.', 'Pull-up negative.'], progressions: ['Weighted wide grip pull-up.'] }),
  act: Object.assign({}, PULL.act, F.act2({ lats: [0.15, 0.9], biceps: [0.1, 0.65] })),
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 1.1, to: 2.2, label: 'Body rises' }],
  cite: ['youdas2010'],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const GZ = 37;
const Hh = F.hangSet({ barH: 214, grip: { r: [0, GZ], l: [0, -GZ] }, rot: B.GRIPS.over(14), pole: { r: [0.35, -0.25, 1], l: [0.35, -0.25, -1] }, plane: [30, 10, 50] });
const K = B.pullKeys({ topFlex: 125, topPitch: 6, hangFlex: 10 });
F.pullRun(ID, meta, Hh, K, PULL.seq, {
  gripText: `Overhand, grip points ${2 * GZ} cm apart`,
  kin: ({ set }) => { set('Tempo', 'setup', 'Hang 0.8 s, set 0.3 s'); set('Tempo', 'peak', '1.1 s up, 0.4 s hold, 2 s down'); },
});
