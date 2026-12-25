// Band Close Grip Pulldown.
// Tall kneeling on a mat facing a pull-up bar, knees hip width, toes tucked (planted leg
// contacts, b5-cablepush tallKneel). A band is looped over the middle of the bar; both hands hold it close together,
// palms facing. From the arms reaching up and forward toward the bar (shoulder blades raised), the elbows drive down and
// a little forward until the hands are in front of the upper chest, the shoulder blades drawing down; then the arms rise
// under control. Bilateral (right arm solved, left mirrored; b8-36 closePulldown).
const { r1, clone } = require('./lib');
const L = require('./lib');
const P = require('./families/b5-cablepush');
const B8 = require('./families/b8-36');
const ID = 'band-close-grip-pulldown';
const meta = B8.meta({
  id: ID, name: 'Band Close Grip Pulldown', url: '',
  aliases: ['Kneeling band close-grip pulldown', 'Band narrow-grip lat pulldown', 'Resistance band close grip pull-down'],
  bodyPart: 'Back', secondary: ['Upper Arms (biceps)', 'Shoulders (rear)'], equipment: ['Resistance band', 'Pull-up bar (anchor)', 'Mat'], difficulty: 'Beginner',
  mechanics: 'Compound (shoulder extension and adduction, elbow flexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric',
  muscles: B8.PULL.MUS, notes: B8.PULL.NOTES,
  breathing: ['Breathe out as you pull down, in as the arms rise.', 'About 1.1 s down, short squeeze, about 1.8 s up'],
  rx: ['3', '12-15', '1 s down, 1 s squeeze, 2 s up', '2-3 times a week', 'Kneel farther back or use a heavier band'],
  phases: B8.phases5(['Arms reaching up', 'Pull down', 'Squeeze', 'Rise under control', 'Stretch'], [
    'Kneel tall facing the bar, knees hip width; hold the band with both hands close together, palms facing, arms reaching up and forward.',
    'Drive the elbows down and a little forward until the hands are in front of the upper chest.',
    'Shoulder blades down and together, chest up, ribs down.',
    'Let the arms rise back toward the bar slowly.',
    'Reach long at the top, shoulder blades lifting.']),
  mistakes: [['Leaning far back', 'Stay tall over the knees; use a lighter band.'], ['Shrugging as you pull', 'Start each rep by drawing the shoulder blades down.'], ['Pulling with the hands only', 'Lead with the elbows.'], ['Sitting back on the heels', 'Squeeze the glutes and keep the hips over the knees.']],
  kin: B8.PULL.KIN, sources: ['lusk2010', 'andersen2010'],
  safety: { cautions: ['Pad the knees.'], modify: ['Lighter band.', 'Half kneeling for balance.'], regressions: ['Band kneeling one arm pulldown.'], progressions: ['Heavier band.', 'Pause 2 s at the bottom.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
});
const kn = P.tallKneel({ toePitch: 78 });
const base = { pose: clone(kn.pose), contacts: kn.contacts };
const W0 = L.fk(base.pose, base.contacts);
B8.closePulldown(meta, {
  base, barDX: 64, half: 6,
  props: () => [{ id: 'mat', kind: 'mat', center: [r1(W0.knee_r.p[0] - 8), 0, 0], size: [55, 1.5, 60] }],
  rows: (set) => { set('Kneeling', 'setup', 'Tall kneeling, hips over the knees'); set('Kneeling', 'peak', 'Unchanged'); },
});
