// Kettlebell Reverse Grip Row:
// feet hip width, soft knees, hip hinge with a neutral spine (trunk about 40
// degrees above the floor), a kettlebell in each hand held by the handle with an underhand (supinated, palms forward)
// grip, the bells hanging under the shoulders. Row the bells to the lower ribs with the elbows driving back close to the
// body (more biceps and lower-lat emphasis than an overhand row), squeeze the shoulder blades, lower slowly. The hinge is
// held still; both feet planted. Bilateral. Built from the dumbbell palm-rotational bent-over row author (b3-back hinge
// and row path) with the palms held forward and kettlebells in place of the dumbbells (build/families/b7-09.js).
const L = require('./lib');
const D = require('./families/b7-09');
const EQ = require('./families/equip');

const meta = D.mkMeta('dumbbell-palm-rotational-bent-over-row', {
  id: 'kettlebell-reverse-grip-row', name: 'Kettlebell Reverse Grip Row', url: '',
  aliases: ['Kettlebell underhand row', 'Kettlebell supinated bent-over row', 'Double kettlebell reverse-grip row'],
  exercise: { equipment: ['Kettlebells (2)'] },
  labels: ['Hinge, arms hanging, palms forward', 'Row', 'Squeeze', 'Lower slowly', 'Arms straight'],
  guideLabels: ['Kettlebells to the lower ribs', 'Elbows about 90 at the top'],
  cues: [
    'Feet hip width, knees soft, hinge at the hips with a flat back. A kettlebell in each hand under the shoulders, underhand grip, palms facing forward.',
    'Breathe out and row the bells to the lower ribs, elbows driving back close to your sides; palms stay forward.',
    'Squeeze the shoulder blades together at the top, bells by the lower ribs.',
    'Breathe in and lower slowly to straight arms.',
    'Arms straight, flat back, hinge held; repeat.',
  ],
  mistakes: [
    ['Standing up as you row', 'Hold the hinge; only the arms and shoulder blades move.'],
    ['Rounding the back', 'Keep a long, flat back with the chest open.'],
    ['Elbows flaring out', 'Drive the elbows back along the sides.'],
    ['Wrists bending back under the bells', 'Keep the wrists straight.'],
    ['Jerking the bells up', 'Row smoothly and lower over about 2 s.'],
  ],
  safety: { regressions: ['One kettlebell, one arm, the free hand on a bench.', 'Lighter bells.'], progressions: ['Heavier bells.', 'Pause at the top.'] },
});
const ex = D.rebase(D.runAuthor('dumbbell-palm-rotational-bent-over-row'), meta);
for (const p of Object.values(ex.poses)) for (const s of ['r', 'l']) p.ch[`wrist_${s}`] = Object.assign({}, p.ch[`wrist_${s}`], { pron: 8 });
ex.props = [D.kb('r'), D.kb('l')];
ex.exercise.kinematics.forEach((k) => { if (/^Grip rotation/.test(k.measure)) { k.measure = 'Grip'; k.setup = 'Underhand (supinated), palms forward: wrist pron channel 8 degrees'; k.peak = 'Unchanged through the row'; k.norm = 'A supinated grip shifts some work to the biceps and keeps the elbows closer to the sides (clinical opinion)'; k.sources = []; } });
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], kbs: [{ side: 'r' }, { side: 'l' }] });
D.finish(ex, rep, 'Kettlebell Reverse Grip Row');
