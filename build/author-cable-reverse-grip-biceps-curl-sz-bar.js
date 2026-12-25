// Cable Reverse Grip Biceps Curl (SZ-bar):
// standing tall facing a low pulley, feet about hip width (planted leg contacts), knees soft, an SZ (EZ) curl bar on the
// cable held overhand (palms down) on the angled grips about shoulder width. The upper arms stay pinned at the sides
// while the elbows curl the bar from just in front of the thighs to about chest height, knuckles leading and wrists
// straight, then lower slowly. Bilateral (right arm solved, left mirrored). Family build/families/b8-30.js standCurl
// (SZ bar drawn by the plug-in src/gear/b8-30-szcable.js).
const K = require('./families/b7-06');
const P = require('./families/b8-30');

const ID = 'cable-reverse-grip-biceps-curl-sz-bar';
const meta = K.writeMeta({
  id: ID, name: 'Cable Reverse Grip Biceps Curl (SZ-bar)', url: '',
  aliases: ['Cable reverse curl with EZ bar', 'Standing cable reverse curl (SZ bar)', 'Overhand cable EZ-bar curl'],
  bodyPart: 'Upper arms (biceps, brachialis)', secondary: ['Forearms'], equipment: ['Cable machine (low pulley)', 'SZ (EZ) cable bar'],
  difficulty: 'Beginner', mechanics: 'Isolation (elbow)', plane: 'Sagittal',
  muscles: { target: ['biceps*', 'forearm_extensors*'], synergist: ['forearm_flexors*'], stabilizer: ['ant_deltoid*', 'core', 'upper_traps*'], lengthened: ['biceps*'] },
  level: { forearm_extensors: 0.62 },
  notes: { biceps: 'Bends the elbow; with the palms down the brachialis and brachioradialis (drawn with the biceps and forearm groups) take a larger share than in an underhand curl (Coratella et al. 2023).', forearm_extensors: 'Hold the wrists straight against the overhand pull; the brachioradialis works hard in a reverse curl.', forearm_flexors: 'Grip the bar.', ant_deltoid: 'Keeps the upper arms from swinging back.', core: 'Keeps the trunk still so the hips do not swing the bar.', upper_traps: 'Keep the shoulders down and set.' },
  breathing: ['Breathe out as you curl, breathe in as you lower.', 'About 1.2 s up, short squeeze, 2.4 s down'],
  rx: ['3', '10-15', '1.2-0.3-2.4-0.6 (up-hold-down-pause, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Bar at the thighs', 0.6, 'Stand tall facing a low pulley, the SZ bar in both hands with palms down on the angled grips, arms long, elbows at your sides.'],
    ['curl', 'Curl up, knuckles first', 1.2, 'Breathe out and curl the bar up, knuckles leading and wrists straight, elbows pinned.'],
    ['top', 'Squeeze', 0.3, 'Squeeze briefly at chest height without letting the elbows drift forward.'],
    ['lower', 'Lower slowly', 2.4, 'Lower the bar slowly to the thighs, keeping the wrists straight.'],
    ['reset', 'Arms long', 0.5, 'Arms long, shoulders down, then repeat.'],
  ],
  mistakes: [['Wrists bending back as the bar rises', 'Keep the knuckles in line with the forearms; use a lighter stack.'], ['Elbows drifting forward or flaring', 'Keep the elbows pinned at your sides.'], ['Swinging with the hips', 'Soft knees, still trunk; lighten the load.'], ['Dropping the bar on the way down', 'Take about two seconds to lower.']],
  kin: [['Elbow flexion', 'From nearly straight to about 130 degrees (clinical opinion)', ['coratella2023']], ['Upper arm', 'Vertical at the sides, held still (clinical opinion)'], ['Grip', 'Overhand (pronated) on the angled SZ grips, about shoulder width (clinical opinion)'], ['Cable', 'Low pulley in front of the feet (clinical opinion)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['coratella2023', 'marcolin2018'],
  safety: { cautions: ['Elbow or forearm pain on the outside of the elbow: lighten the load or shorten the range.'], modify: ['Staggered stance for balance.'], regressions: ['Lighter stack.', 'Dumbbell hammer curl.'], progressions: ['Pause at the top.', 'Slower lowering (3 s).'] },
  measure: ['kneeFlexion', 2, 14], cameraOver: { threeQuarter: { yaw: -50, pitch: 10, label: '3/4' } },
});
P.standCurl({ meta, id: ID, name: 'Cable Reverse Grip Biceps Curl (SZ-bar)', over: true, gz: 18, top: 128, barLen: 60, sz: true });
