// Resistance Band Wrist Flexion:
// seated on the end of a flat bench, feet flat (planted leg contacts), a band under each foot
// running up to the hand on the same side; forearms along the tops of the thighs, palms up, wrists just past the knees.
// The forearms stay still; only the wrists move: from the hands drawn back and down by the band to the hands curled up
// against it, squeeze, slow lower. Bilateral. The seated forearm base and wrist keys are the dumbbell wrist curl's
// (captured from author-dumbbell-wrist-curl.js with build/families/b7-09.js capture); the dumbbells are replaced by two
// foot-anchored bands (b5-bandpull feetBands) whose strands are checked clear of the legs.
const D = require('./families/b7-09');
const BP = require('./families/b5-bandpull');

const meta = D.mkMeta('dumbbell-wrist-curl', {
  id: 'resistance-band-wrist-flexion', name: 'Resistance Band Wrist Flexion', url: '',
  aliases: ['Band wrist curl', 'Seated band wrist curl, palms up', 'Banded wrist flexion'],
  exercise: { equipment: ['Resistance bands (one under each foot)', 'Flat bench'], prescription: { sets: '2-3', reps: '15-25', load: 'Band tension is user-chosen: pick a band you can control through the full range for every rep with 1-3 reps in reserve (clinical opinion).', tempo: '1-1-2-0', frequency: '2-3 times a week', progression: 'More reps, then a slower lowering, then a stronger band' } },
  props: BP.feetBands(),
  cues: [
    'Sit on the end of the bench with a band under each foot, ends in the hands; forearms along the thighs, palms up, wrists just past the knees; let the bands draw the hands down.',
    'Breathe out and curl the hands up against the bands, bending only at the wrists.',
    'Squeeze at the top; forearms stay on the thighs.',
    'Breathe in and let the bands draw the hands down slowly.',
    'Keep a firm grip and a little band tension; repeat.',
  ],
  mistakes: [['Lifting the forearms off the thighs', 'Keep the forearms down; only the wrists move.'], ['Letting the band snap the hands down', 'Lower over about 2 s.'], ['Band slack at the bottom', 'Shorten the band so it is taut with the hands down.'], ['Rolling the band to the fingertips', 'Hold it in the palm.']],
  safety: { cautions: ['Check the bands for nicks and keep them centred under the feet so they cannot slip off.', 'Wrist pain or carpal tunnel symptoms: shorten the range at the bottom and use a lighter band (clinical opinion).'], regressions: ['Lighter band, smaller range.', 'One arm at a time.'], progressions: ['Stronger band.', 'Dumbbell wrist curl.', 'Pause at the top.'] },
});
const ex = D.rebase(D.runAuthor('dumbbell-wrist-curl'), meta);
ex.props = ex.props.filter((p) => p.kind !== 'dumbbell').concat(BP.feetBands());
D.measureRange(ex, meta, { name: 'trunkFlexion', pad: 4 });
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], bands: true, bandSkip: /^(hand|thumb|forearm|foot)_(r|l)$/ });
D.finish(ex, rep, 'Resistance Band Wrist Flexion');
