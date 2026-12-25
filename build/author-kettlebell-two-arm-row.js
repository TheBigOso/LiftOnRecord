// Kettlebell Two Arm Row:
// feet hip width, soft knees, hip hinge with a neutral spine (trunk about 40
// degrees above the floor), a kettlebell in each hand held by the handle with a neutral grip (palms facing in), the bells
// hanging under the shoulders. Row both bells to the lower ribs, elbows driving up and back close to the body, squeeze the
// shoulder blades, lower slowly to straight arms. The hinge is held still; both feet planted. Bilateral. Built from the
// dumbbell bent-over row author (b3-back hinge and row path) with kettlebells in place of the dumbbells
// (build/families/b8-39.js).
const B = require('./families/b8-39');
const { D } = B;
const meta = D.mkMeta('dumbbell-bent-over-row', {
  id: 'kettlebell-two-arm-row', name: 'Kettlebell Two Arm Row', url: '',
  aliases: ['Double kettlebell bent-over row', 'Kettlebell bent-over row (two arms)', 'Two-kettlebell row'],
  exercise: { equipment: ['Kettlebells (2)'] },
  labels: ['Hinge, arms hanging', 'Row', 'Squeeze', 'Lower slowly', 'Arms straight'],
  guideLabels: ['Kettlebells to the lower ribs', 'Elbows about 90 at the top'],
  cues: [
    'Feet hip width, knees soft, hinge at the hips with a flat back. A kettlebell in each hand under the shoulders, palms facing in.',
    'Breathe out and row both bells to the lower ribs, elbows driving up and back close to your sides.',
    'Squeeze the shoulder blades together at the top for a moment.',
    'Breathe in and lower slowly to straight arms without letting the shoulders round forward.',
    'Arms straight, flat back, hinge held; repeat.',
  ],
  mistakes: [
    ['Standing up as you row', 'Hold the hinge; only the arms and shoulder blades move.'],
    ['Rounding the back', 'Keep a long, flat back with the chest open.'],
    ['Shrugging the bells up', 'Drive the elbows back toward the hips, shoulders away from the ears.'],
    ['Bells swinging', 'Row and lower under control; let the bells settle before each rep.'],
    ['Wrists bending under the bells', 'Keep the wrists straight.'],
  ],
  safety: { regressions: ['One kettlebell, one arm, the free hand on a bench.', 'Lighter bells.'], progressions: ['Heavier bells.', 'Pause 2 s at the top.', 'Slower lowering.'] },
});
const ex = D.rebase(D.runAuthor('dumbbell-bent-over-row'), meta);
ex.props = [D.kb('r'), D.kb('l')];
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], kbs: [{ side: 'r' }, { side: 'l' }] });
B.fixText(ex); B.fixMetaFile(ex);
D.finish(ex, rep, 'Kettlebell Two Arm Row');
