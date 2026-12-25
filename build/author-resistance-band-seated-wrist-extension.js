// Resistance Band Seated Wrist Extension:
// seated on the end of a flat bench, feet flat (planted leg contacts), a band
// under each foot running up to the hand on the same side; forearms along the tops of the thighs, palms down, wrists just
// past the knees. The forearms stay still; only the wrists move: from the hands drawn down by the band to the knuckles
// lifted against it, pause, slow lower. Bilateral. The seated forearm base and wrist keys are the dumbbell reverse wrist
// curl's (captured from author-dumbbell-reverse-wrist-curl.js with build/families/b7-09.js capture); the dumbbells are
// replaced by two foot-anchored bands (b5-bandpull feetBands) whose strands are checked clear of the legs.
const D = require('./families/b7-09');
const BP = require('./families/b5-bandpull');

const meta = D.mkMeta('dumbbell-reverse-wrist-curl', {
  id: 'resistance-band-seated-wrist-extension', name: 'Resistance Band Seated Wrist Extension', url: '',
  aliases: ['Seated band reverse wrist curl', 'Band wrist extension, forearms on thighs', 'Palms-down band wrist curl'],
  exercise: { equipment: ['Resistance bands (one under each foot)', 'Flat bench'], prescription: { sets: '2-3', reps: '15-25', load: 'Band tension is user-chosen: pick a band you can control through the full range for every rep with 1-3 reps in reserve; wrist extensors need a lighter band than wrist flexors (clinical opinion).', tempo: '1-1-2-0', frequency: '2-3 times a week', progression: 'More reps, then a slower lowering, then a stronger band' } },
  props: BP.feetBands(),
  cues: [
    'Sit on the end of the bench with a band under each foot, ends in the hands; forearms along the thighs, palms down, wrists just past the knees.',
    'Breathe out and lift the knuckles up against the bands, bending only at the wrists.',
    'Pause with the backs of the hands up; forearms stay on the thighs.',
    'Breathe in and let the bands draw the hands down slowly.',
    'Keep a firm grip and a little band tension; repeat.',
  ],
  mistakes: [['Lifting the forearms off the thighs', 'Keep the forearms down; only the wrists move.'], ['Letting the band snap the hands down', 'Lower over about 2 s.'], ['Gripping the band slack', 'Shorten the band so it is taut at the bottom.'], ['Rounding forward over the knees', 'Sit tall with a slight lean.']],
  safety: { cautions: ['Check the bands for nicks and keep them centred under the feet so they cannot slip off.'], regressions: ['Lighter band.', 'One arm at a time.'], progressions: ['Stronger band.', 'Dumbbell reverse wrist curl.'] },
});
const ex = D.rebase(D.runAuthor('dumbbell-reverse-wrist-curl'), meta);
ex.props = ex.props.filter((p) => p.kind !== 'dumbbell').concat(BP.feetBands());
D.measureRange(ex, meta, { name: 'trunkFlexion', pad: 4 });
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], bands: true, bandSkip: /^(hand|thumb|forearm|foot)_(r|l)$/ });
D.setKin(ex, 'Wrist', 'setup', ex.exercise.kinematics.find((k) => k.measure.startsWith('Wrist')).setup || 'Hands drawn down by the bands');
D.finish(ex, rep, 'Resistance Band Seated Wrist Extension');
