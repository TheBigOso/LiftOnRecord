// Dumbbell Single Arm Deadlift:
// a suitcase deadlift with one dumbbell. Standing tall, feet hip width,
// one dumbbell held at the right side (neutral grip), the left arm hanging free. Push the hips back and bend the knees
// with a flat back until the dumbbell touches the floor beside the foot, then stand up with hips and shoulders rising
// together, trunk square (the obliques resist the side pull). Right side authored. Built like the kettlebell suitcase
// deadlift (b7-09 helpers on the dumbbell deadlift author), depth cut where the dumbbell reaches the floor.
const L = require('./lib');
const { clone } = L;
const D = require('./families/b7-09');
const DBF = require('./families/dumbbell');
const C = require('./families/b3-curls');

const meta = D.mkMeta('dumbbell-deadlift', {
  id: 'dumbbell-single-arm-deadlift', name: 'Dumbbell Single Arm Deadlift', url: '',
  aliases: ['Dumbbell suitcase deadlift', 'One-arm dumbbell deadlift', 'Single dumbbell side deadlift'],
  oneSide: true,
  exercise: { equipment: ['Dumbbell'], laterality: 'Unilateral load (right hand authored; switch sides)', authoredSide: 'right', secondaryBodyParts: ['Waist (obliques)', 'Back', 'Forearms (grip)'],
    muscles: { target: ['glute_max_r', 'glute_max_l', 'quads_r', 'quads_l'], synergist: ['hamstrings_r', 'hamstrings_l', 'spinal_extensors_r', 'spinal_extensors_l', 'adductors_r', 'adductors_l'], stabilizer: ['obliques_l', 'obliques_r', 'forearm_flexors_r', 'upper_traps_r', 'lats_r', 'core'] } },
  labels: ['Stand tall, dumbbell at the side', 'Hinge and bend the knees', 'Touch the floor', 'Stand up', 'Tall, reset'],
  guideLabels: ['Dumbbell straight down beside the foot', 'Knees bend to reach the floor'],
  cues: [
    'Stand tall, feet hip width, a dumbbell in the right hand at your side, palm facing in; the other arm relaxed.',
    'Push the hips back and bend the knees, back flat, chest up, shoulders level, until the dumbbell touches the floor beside your foot.',
    'Light touch on the floor; keep the brace, do not lean toward the dumbbell.',
    'Push the floor away and stand tall, hips and shoulders rising together, trunk square.',
    'Squeeze the glutes at the top without leaning back or to the side; repeat, then switch hands.',
  ],
  mistakes: [
    ['Leaning toward the dumbbell', 'Keep the shoulders level; the obliques on the other side hold you upright.'],
    ['Rounding the back to reach the floor', 'Bend the knees more; keep a long, flat back.'],
    ['Shrugging the loaded shoulder', 'Keep the shoulder down and the arm long.'],
    ['Dumbbell drifting forward away from the leg', 'Keep it close beside the foot and thigh.'],
    ['Leaning back at the top', 'Finish tall with the glutes.'],
  ],
  safety: { regressions: ['Lighter dumbbell.', 'Touch a low step instead of the floor.'], progressions: ['Heavier dumbbell.', 'Suitcase carry after the set.', 'Two dumbbells (dumbbell deadlift).'] },
});
meta.activation.obliques_l = meta.activation.core.map(([t, v]) => [t, +(Math.min(1, v * 1.4)).toFixed(2)]);
meta.activation.obliques_r = meta.activation.core.map(([t, v]) => [t, +(v * 0.7).toFixed(2)]);
const ex = D.rebase(D.runAuthor('dumbbell-deadlift'), meta);
// deepest pose: the last key whose dumbbell stays above the floor
const ks = Object.keys(ex.poses).sort();
let deep = ks[0];
for (const k of ks) if (DBF.dumbbellMinY(L.fk(ex.poses[k], ex.contacts), 'r', 'handle') >= 0) deep = k;
for (const k of ks) if (k > deep) ex.poses[k] = clone(ex.poses[deep]);
ex.props = C.dumbbells(['r']);
D.measureRange(ex, meta, { pad: 8 });
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'] });
const lc = C.loopCheck(ex, { sides: ['r'] });
rep.deep = deep; rep.dbFloor = lc.dbFloor; rep.dbBody = lc.body;
if (lc.dbFloor < 0 || lc.body.d < -0.3) { console.error('FAIL: dumbbell clearance'); process.exitCode = 1; }
D.finish(ex, rep, 'Dumbbell Single Arm Deadlift');
