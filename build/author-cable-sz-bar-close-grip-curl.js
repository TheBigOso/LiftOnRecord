// Cable SZ bar Close Grip Curl: standing tall
// facing a low pulley, feet about hip width (planted leg contacts), knees soft, an SZ (EZ) curl bar on the cable held
// underhand on the inner angled grips, hands closer than shoulder width (about 22 cm apart). The upper arms stay pinned
// at the sides while the elbows curl the bar from just in front of the thighs to the upper chest, then lower slowly.
// Bilateral (right arm solved, left mirrored). Family build/families/b8-30.js standCurl (SZ bar drawn by the plug-in
// src/gear/b8-30-szcable.js).
const K = require('./families/b7-06');
const P = require('./families/b8-30');

const ID = 'cable-sz-bar-close-grip-curl';
const meta = K.writeMeta({
  id: ID, name: 'Cable SZ bar Close Grip Curl', url: '',
  aliases: ['Cable close-grip EZ-bar curl', 'Standing cable curl, narrow SZ grip', 'Low-pulley close-grip EZ curl'],
  bodyPart: 'Upper arms (biceps)', secondary: ['Forearms'], equipment: ['Cable machine (low pulley)', 'SZ (EZ) cable bar'],
  difficulty: 'Beginner', mechanics: 'Isolation (elbow)', plane: 'Sagittal',
  muscles: { target: ['biceps*'], synergist: ['forearm_flexors*'], stabilizer: ['ant_deltoid*', 'core', 'forearm_extensors*'], lengthened: ['biceps*'] },
  notes: { biceps: 'Prime mover: bends the elbows against the cable; the semi-supinated inner SZ grips keep the wrists comfortable (Marcolin et al. 2018; Coratella et al. 2023).', forearm_flexors: 'Grip the bar and help bend the elbows.', ant_deltoid: 'Keeps the upper arms from swinging back.', core: 'Keeps the trunk still.', forearm_extensors: 'Steady the wrists.' },
  breathing: ['Breathe out as you curl, breathe in as you lower.', 'About 1.2 s up, short squeeze, 2.4 s down'],
  rx: ['3-4', '10-15', '1.2-0.3-2.4-0.6 (up-hold-down-pause, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Bar at the thighs', 0.6, 'Stand tall facing a low pulley, the SZ bar underhand on the inner grips, hands closer than shoulder width, elbows at your sides.'],
    ['curl', 'Curl up', 1.2, 'Breathe out and curl the bar toward the upper chest, elbows pinned at your sides.'],
    ['top', 'Squeeze', 0.3, 'Squeeze the biceps briefly at the top.'],
    ['lower', 'Lower slowly', 2.4, 'Lower slowly until the arms are long again.'],
    ['reset', 'Arms long', 0.5, 'Arms long, shoulders down, then repeat.'],
  ],
  mistakes: [['Elbows drifting forward at the top', 'Keep the elbows at your sides; stop just before the forearms touch the upper arms.'], ['Leaning back to lift the bar', 'Stand tall with soft knees; lighten the stack.'], ['Wrists curling in', 'Keep the wrists straight.'], ['Rushing the lowering', 'Take about two seconds down.']],
  kin: [['Elbow flexion', 'From nearly straight to about 130 degrees (clinical opinion)', ['marcolin2018']], ['Upper arm', 'Vertical at the sides, held still (clinical opinion)'], ['Grip', 'Underhand on the inner SZ cambers, narrower than shoulder width (clinical opinion)'], ['Cable', 'Low pulley in front of the feet (clinical opinion)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['marcolin2018', 'coratella2023'],
  safety: { cautions: ['Wrist or elbow pain: use a wider grip or a lighter load.'], modify: ['Staggered stance for balance.'], regressions: ['Lighter stack.', 'Dumbbell curl.'], progressions: ['Pause at the top.', 'Slower lowering (3 s).'] },
  measure: ['kneeFlexion', 2, 14],
});
P.standCurl({ meta, id: ID, name: 'Cable SZ bar Close Grip Curl', over: false, gz: 11.5, top: 134, barLen: 60, sz: true, minBottom: 26 });
