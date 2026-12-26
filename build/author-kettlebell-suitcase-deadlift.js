// Kettlebell Suitcase Deadlift:
// standing tall, feet hip width, one kettlebell on the floor just
// outside the right foot, held by the handle in the right hand at the side (neutral grip), the left arm hanging free.
// Push the hips back and bend the knees with a flat back until the bell touches the floor beside the foot, then stand up
// with hips and shoulders rising together, trunk square (no leaning toward the bell: the obliques resist the side pull).
// Unilateral load, right side authored. Built from the dumbbell deadlift author (hinge-squat path, planted feet) with
// the depth cut where the bell reaches the floor (a hanging kettlebell sits lower than a dumbbell) and one kettlebell in
// the right hand (build/families/b7-09.js).
const L = require('./lib');
const { clone } = L;
const D = require('./families/b7-09');
const EQ = require('./families/equip');

const meta = D.mkMeta('dumbbell-deadlift', {
  id: 'kettlebell-suitcase-deadlift', name: 'Kettlebell Suitcase Deadlift', url: '',
  aliases: ['Single kettlebell suitcase deadlift', 'One-arm kettlebell deadlift', 'Kettlebell side deadlift'],
  oneSide: true,
  exercise: { equipment: ['Kettlebell'], laterality: 'Unilateral load (right hand authored; switch sides)', authoredSide: 'right', secondaryBodyParts: ['Waist (obliques)', 'Back', 'Forearms (grip)'],
    muscles: { target: ['glute_max_r', 'glute_max_l', 'quads_r', 'quads_l'], synergist: ['hamstrings_r', 'hamstrings_l', 'spinal_extensors_r', 'spinal_extensors_l', 'adductors_r', 'adductors_l'], stabilizer: ['obliques_l', 'obliques_r', 'forearm_flexors_r', 'upper_traps_r', 'lats_r', 'core'] } },
  labels: ['Stand tall, bell at the side', 'Hinge and bend the knees', 'Touch the floor', 'Stand up', 'Tall, reset'],
  guideLabels: ['Kettlebell straight down beside the foot', 'Knees bend to reach the floor'],
  cues: [
    'Stand tall, feet hip width, a kettlebell beside the right foot; hold it by the handle in the right hand at your side, palm facing in.',
    'Push the hips back and bend the knees, back flat, chest up, shoulders level, until the bell touches the floor beside your foot.',
    'Light touch on the floor; keep the brace, do not lean toward the bell.',
    'Push the floor away and stand tall, hips and shoulders rising together, trunk square.',
    'Squeeze the glutes at the top without leaning back or to the side; repeat, then switch hands.',
  ],
  mistakes: [
    ['Leaning toward the kettlebell', 'Keep the shoulders level; the obliques on the other side hold you upright.'],
    ['Rounding the back to reach the floor', 'Bend the knees more; keep a long, flat back.'],
    ['Shrugging the loaded shoulder', 'Keep the shoulder down and the arm long.'],
    ['Bell drifting forward away from the leg', 'Keep it close beside the foot and thigh.'],
    ['Leaning back at the top', 'Finish tall with the glutes.'],
  ],
  safety: { regressions: ['Lighter bell.', 'Elevate the bell on a low step.'], progressions: ['Heavier bell.', 'Suitcase carry after the set.', 'Two kettlebells (double suitcase deadlift).'] },
});
meta.activation.obliques_l = meta.activation.core.map(([t, v]) => [t, +(Math.min(1, v * 1.4)).toFixed(2)]);
meta.activation.obliques_r = meta.activation.core.map(([t, v]) => [t, +(v * 0.7).toFixed(2)]);
const ex = D.rebase(D.runAuthor('dumbbell-deadlift'), meta);
// deepest pose: the last key whose hanging bell stays above the floor
const ks = Object.keys(ex.poses).sort();
let deep = ks[0];
for (const k of ks) if (EQ.kettlebellMinY(L.fk(ex.poses[k], ex.contacts), 'r') >= 0) deep = k;
for (const k of ks) if (k > deep) ex.poses[k] = clone(ex.poses[deep]);
ex.props = [D.kb('r', 'kb')];
D.measureRange(ex, meta, { pad: 8 });
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], kbs: [{ side: 'r' }] });
rep.deep = deep;
D.finish(ex, rep, 'Kettlebell Suitcase Deadlift');
