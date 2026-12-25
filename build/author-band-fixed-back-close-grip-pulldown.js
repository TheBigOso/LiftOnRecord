// Band Fixed Back Close Grip Pulldown.
// Seated upright on an adjustable bench with the back pad set
// almost vertical, the back fixed against the pad (no lean or swing), feet flat. A band is looped over a pull-up bar in
// front and above; both hands hold it close together, palms facing. From the arms reaching up and forward toward the bar,
// the elbows drive down and a little forward until the hands are in front of the upper chest, the shoulder blades
// drawing down; then the arms rise under control. Differs from the kneeling band close grip pulldown by the supported,
// fixed back. Bilateral (right arm solved, left mirrored; b8-36 closePulldown on the b3-shoulders seated base).
const L = require('./lib');
const { clone } = L;
const F = require('./families/b3-shoulders');
const B8 = require('./families/b8-36');
const ID = 'band-fixed-back-close-grip-pulldown';
const meta = B8.meta({
  id: ID, name: 'Band Fixed Back Close Grip Pulldown', url: '',
  aliases: ['Seated back-supported band close-grip pulldown', 'Band close grip pulldown (back supported)', 'Bench-supported band pulldown'],
  bodyPart: 'Back', secondary: ['Upper Arms (biceps)', 'Shoulders (rear)'], equipment: ['Resistance band', 'Pull-up bar (anchor)', 'Adjustable bench'], difficulty: 'Beginner',
  mechanics: 'Compound (shoulder extension and adduction, elbow flexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric',
  muscles: B8.PULL.MUS, notes: Object.assign({}, B8.PULL.NOTES, { spinal_extensors: 'Keep the back flat against the pad.' }),
  breathing: ['Breathe out as you pull down, in as the arms rise.', 'About 1.1 s down, short squeeze, about 1.8 s up'],
  rx: ['3', '12-15', '1 s down, 1 s squeeze, 2 s up', '2-3 times a week', 'Heavier band, then a pause at the bottom'],
  phases: B8.phases5(['Arms reaching up', 'Pull down', 'Squeeze', 'Rise under control', 'Stretch'], [
    'Sit tall with the back against the upright pad, feet flat; hold the band with both hands close together, palms facing, arms reaching up toward the bar.',
    'Drive the elbows down and a little forward until the hands are in front of the upper chest; the back stays on the pad.',
    'Shoulder blades down and together, chest up.',
    'Let the arms rise back toward the bar slowly.',
    'Reach long at the top, shoulder blades lifting.']),
  mistakes: [['Peeling the back off the pad to pull', 'Keep the back fixed on the pad; use a lighter band.'], ['Shrugging as you pull', 'Start each rep by drawing the shoulder blades down.'], ['Pulling with the hands only', 'Lead with the elbows.'], ['Letting the band yank the arms up', 'Rise over about 2 s.']],
  kin: B8.PULL.KIN, sources: ['lusk2010', 'andersen2010'],
  safety: { cautions: ['Set the band over the middle of the bar so it cannot slide off the end.'], modify: ['Lighter band.'], regressions: ['Band kneeling one arm pulldown.'], progressions: ['Heavier band.', 'Lat pulldown machine.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
});
const s = F.seated({ angle: 86 });
B8.closePulldown(meta, {
  base: { pose: clone(s.pose), contacts: s.contacts }, barDX: 66, half: 6, lean: [0, 0],
  props: () => [s.bench.prop],
  rows: (set) => { set('Shoulder blades', 'setup', 'Raised'); },
});
