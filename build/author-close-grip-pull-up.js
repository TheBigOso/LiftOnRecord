// Close Grip Pull-up: overhand
// (pronated) grip with the hands close together (grip points 16 cm apart, well inside the shoulders) on a free-standing
// pull-up bar. From a dead hang set the shoulder blades down, pull with the elbows travelling down and slightly forward
// until the chin clears the bar, hold briefly, lower under control to a full hang. Legs hang with a slight knee bend.
// Bilateral. Hands planted (b6-15 hang via families/b7-22 hangSet; standard pull-up keys).
const F = require('./families/b7-22');
const { B, PULL } = F;

const ID = 'close-grip-pull-up';
const meta = F.meta({
  id: ID, name: 'Close Grip Pull-up', url: '',
  aliases: ['Close-grip pull-up', 'Narrow overhand pull-up', 'Close pronated-grip pull-up'], bodyPart: 'Back (lats) and arms', secondary: ['Arms (biceps, brachialis, forearms)', 'Mid-back', 'Core'],
  equipment: ['Pull-up bar'], difficulty: 'Intermediate', mechanics: 'Compound (shoulder extension and adduction, elbow flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  muscles: PULL.muscles, notes: PULL.notes, breathing: PULL.breathing, rx: PULL.rx,
  phases: PULL.phases('Pull the elbows down to the ribs until the chin clears the bar.', 'Chin over the bar, hands close, chest up.'),
  mistakes: [['Kipping or swinging', 'Start each rep from a still hang and keep the legs quiet.'], ['Half reps', 'Straight arms at the bottom, chin over the bar at the top.'], ['Shrugging at the top', 'Keep the shoulders down away from the ears.'], ['Wrists bent back on the narrow grip', 'Keep the wrists straight; widen the grip a little if they hurt.']],
  kin: PULL.kin('Overhand, hands close together, well inside shoulder width (clinical opinion)'),
  safety: Object.assign(PULL.safety(['Wrist or elbow pain on the narrow grip: use a shoulder-width grip (clinical opinion).']), { modify: ['Band-assisted close-grip pull-up.'], regressions: ['Negative (lowering-only) pull-up.', 'Close-grip lat pulldown.'], progressions: ['Weighted close-grip pull-up.'] }),
  act: Object.assign({}, PULL.act, F.act2({ biceps: [0.1, 0.7], forearm_flexors: [0.45, 0.75] })),
  cite: ['youdas2010'],
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 1.1, to: 2.2, label: 'Body rises' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const GZ = 8;
const Hh = F.hangSet({ barH: 212, grip: { r: [0, GZ], l: [0, -GZ] }, rot: B.GRIPS.over(-6), pole: { r: [0.6, -0.3, 0.7], l: [0.6, -0.3, -0.7] }, plane: [40, 60] });
const K = B.pullKeys({ topFlex: 137, topPitch: 6, hangFlex: 10 });
F.pullRun(ID, meta, Hh, K, PULL.seq, {
  gripText: `Overhand, grip points ${2 * GZ} cm apart`,
  kin: ({ set }) => { set('Tempo', 'setup', 'Hang 0.8 s, set 0.3 s'); set('Tempo', 'peak', '1.1 s up, 0.4 s hold, 2 s down'); },
});
