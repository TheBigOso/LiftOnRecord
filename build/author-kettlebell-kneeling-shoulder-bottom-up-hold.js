// Kettlebell Kneeling Shoulder Bottom-up Hold:
// half-kneeling, right knee down on a pad under the hip, left foot
// flat in front, trunk tall, left hand on the hip. One kettlebell held upside down (bottom up) in the right hand at shoulder
// height: forearm vertical, upper arm about level and a little in front of the body, wrist straight, crush grip. Hold the
// bell balanced while breathing behind the brace (the shoulder blade settles a little with each breath); no pressing.
// An isometric hold for the rotator cuff, grip and shoulder stability. Right arm authored (the player mirrors). Base, arm
// and kneeling pad from the kneeling one-arm bottoms-up press (its bottom key), held (build/families/b8-39.js).
const L = require('./lib');
const { clone, r1 } = L;
const B = require('./families/b8-39');
const { D } = B;
const meta = D.mkMeta('kettlebell-kneeling-one-arm-bottoms-up-press', {
  id: 'kettlebell-kneeling-shoulder-bottom-up-hold', name: 'Kettlebell Kneeling Shoulder Bottom-up Hold', url: '',
  aliases: ['Half-kneeling bottoms-up kettlebell hold', 'Kneeling bottoms-up kettlebell shoulder hold', 'Bottoms-up kettlebell rack hold (kneeling)'],
  oneSide: true,
  exercise: { type: 'Strength (isometric hold)', bodyPart: 'Shoulders (rotator cuff and deltoids)', secondaryBodyParts: ['Forearms (grip)', 'Core'], mechanics: 'Isometric (shoulder and grip stability, no joint motion)', laterality: 'Unilateral (right arm authored; switch sides)', authoredSide: 'right',
    muscles: { target: ['infraspinatus_r', 'forearm_flexors_r', 'ant_deltoid_r'], synergist: ['lat_deltoid_r', 'serratus_r', 'upper_traps_r', 'biceps_r'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'glute_max_r', 'rhomboids_midtrap_r', 'forearm_extensors_r'] } },
  guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [80, 110], label: 'Forearm vertical, elbow about 90' }],
});
B.actFrom(meta, 'infraspinatus_r', 'ant_deltoid_r', 1); B.actFrom(meta, 'biceps_r', 'ant_deltoid_r', 0.5); B.actFrom(meta, 'rhomboids_midtrap_r', 'ant_deltoid_r', 0.5); B.actFrom(meta, 'forearm_extensors_r', 'ant_deltoid_r', 0.6);
meta.activation.forearm_flexors_r = [[0, 0.75], [6, 0.75]];
for (const k of Object.keys(meta.activation)) { const v = Math.max(...meta.activation[k].map((x) => x[1])); meta.activation[k] = [[0, +(v * 0.85).toFixed(2)], [3, +v.toFixed(2)], [6, +(v * 0.85).toFixed(2)]]; }
B.timeline(meta, 6, [['setup', 'Set the bell bottom up', 0, 0.8], ['hold', 'Hold, breathe behind the brace', 0.8, 5.2, 'natural'], ['reset', 'Keep the grip', 5.2, 6]], [
  'Half-kneel with the back knee under the hip and the front foot flat, trunk tall. Hold a kettlebell upside down at shoulder height: forearm vertical, wrist straight, crush grip.',
  'Hold the bell perfectly balanced; breathe behind a firm brace, shoulder blade down and back, ribs down.',
  'Keep squeezing; hold for the set time, then switch arms.',
]);
meta.exercise.mistakes = [
  ['Bell tipping over', 'Squeeze the handle harder and stack the knuckles over a vertical forearm.'],
  ['Shrugging the shoulder', 'Keep the shoulder blade down and back.'],
  ['Leaning away from the bell', 'Stay tall with the hips squeezed on the down-knee side.'],
  ['Holding the breath', 'Breathe behind the brace.'],
  ['Wrist bending back', 'Keep the wrist straight.'],
].map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix }));
meta.exercise.prescription = Object.assign({}, meta.exercise.prescription || {}, { sets: '2-4 per arm', reps: '20-40 s hold', rest: '45-60 s', tempo: 'Isometric' });
meta.exercise.safety = Object.assign({}, meta.exercise.safety, { regressions: ['Lighter bell.', 'Tall-kneeling or standing.'], progressions: ['Heavier bell.', 'Longer holds.', 'Bottoms-up press.'] });
B.saveMeta(meta);
const ex = D.rebase(D.runAuthor('kettlebell-kneeling-one-arm-bottoms-up-press'), meta);
const p0 = clone(ex.poses.p0), p1 = clone(p0);
p1.ch.sc_r = { protract: r1((p0.ch.sc_r.protract || 0) + 1.5), elevate: r1((p0.ch.sc_r.elevate || 0) - 2) };
p1.ch.spine_t6 = Object.assign({}, p0.ch.spine_t6, { flex: r1(((p0.ch.spine_t6 || {}).flex || 0) - 1.5) });
ex.poses = { hold: p0, breathe: p1 };
ex.keyframes = B.kfs([[0, 'hold'], [0.8, 'hold'], [1.9, 'breathe'], [3.0, 'hold'], [4.1, 'breathe'], [5.2, 'hold'], [6, 'hold']]);
const set = B.H.setKin(ex);
set('Tempo', 'setup', 'Set 0.8 s'); set('Tempo', 'peak', 'Hold, two slow breaths per loop');
set('Shoulder elevation', 'peak', 'Unchanged (held)'); set('Elbow flexion', 'peak', 'Unchanged (held)'); set('Bell orientation', 'peak', 'Upside down above the fist for the whole hold');
B.gateAll(ex, { planted: ['leg_r', 'leg_l'], holds: [{ type: 'handle', side: 'r' }] });
