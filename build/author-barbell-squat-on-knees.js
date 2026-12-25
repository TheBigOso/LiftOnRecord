// Barbell Squat (on knees):
// a kneeling squat on a mat with the barbell across the upper back (high bar):
// from tall kneeling (knees hip width, toes tucked), sit the hips back toward the heels with a flat back and a slight
// forward lean, pause just above the heels, then drive the hips forward and up to tall kneeling, squeezing the glutes.
// Bilateral. Built from the kneeling pulse author (tall-kneel base, thighs tipping back about the planted knees) with the
// pulses replaced by one controlled rep and the arms re-solved onto a high bar (b5-bbsquat backBar).
const L = require('./lib');
const G = require('./families/b8-42');

const T = [0, 0.8, 2.2, 2.5, 3.6, 4.6];
const meta = G.mkMeta('kneeling-pulse', {
  id: 'barbell-squat-on-knees', name: 'Barbell Squat (on knees)', url: '',
  aliases: ['Kneeling barbell squat', 'Barbell kneeling squat', 'Kneeling back squat', 'Barbell squat on the knees'],
  exercise: { equipment: ['Barbell', 'Exercise mat', 'Squat rack (to set the bar)'], difficulty: 'Intermediate', bodyPart: 'Thighs', secondaryBodyParts: ['Hips (glutes)', 'Lower back'],
    muscles: { target: ['glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l'], synergist: ['quads_r', 'quads_l', 'adductors_r', 'adductors_l', 'spinal_extensors_r', 'spinal_extensors_l'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'upper_traps_r', 'upper_traps_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'], lengthened: ['quads_r', 'quads_l'] } },
  timeline: G.timeline([['setup', 'Tall kneel, bar on the upper back', T[1]], ['sit', 'Sit back toward the heels', T[2], 'inhale'], ['bottom', 'Pause above the heels', T[3], 'hold'], ['rise', 'Drive the hips forward to tall kneeling', T[4], 'exhale'], ['reset', 'Tall kneel, squeeze', T[5], 'natural', 'c5']]),
  cues: [
    { phase: 'setup', text: 'Kneel on a mat with the knees hip width and the toes tucked; the bar on the upper back (set it from a low rack or have a partner hand it over), hands just outside the shoulders, elbows down. Tall: knees, hips and shoulders in line.' },
    { phase: 'sit', text: 'Brace and sit the hips back toward the heels with a flat back, leaning the trunk forward a little to stay balanced.' },
    { phase: 'bottom', text: 'Stop just above the heels without losing the flat back; hold briefly.' },
    { phase: 'rise', text: 'Drive the hips forward and up to tall kneeling, squeezing the glutes; breathe out as you rise.' },
    { phase: 'reset', text: 'Finish tall with the glutes squeezed and the ribs down; do not lean back.' },
  ],
  mistakes: [
    ['Over-arching at the top', 'Finish with the hips under the shoulders and the ribs down; squeeze the glutes instead of leaning back.'],
    ['Rounding the back at the bottom', 'Sit back only as far as the back stays flat.'],
    ['Dropping onto the heels', 'Lower under control and stop just above them.'],
    ['Bar rolling onto the neck', 'Squeeze the shoulder blades to make a shelf on the traps.'],
    ['Knees sore on a hard floor', 'Use a thick mat or pad under the knees.'],
  ],
  safety: { cautions: ['Set the bar from a rack at kneeling height or have a partner hand it over; do not try to get up from the floor with it on the back.', 'Pad the knees well.', 'Avoid with knee-cap pain when kneeling or with acute low back pain.', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Knee discomfort: a thicker pad, or a kneeling hip hinge without load.'], regressions: ['Bodyweight kneeling squat (hands on the hips).', 'Kneeling squat holding a plate at the chest.'], progressions: ['Heavier bar in small steps.', 'Pause longer at the bottom.', 'Barbell hip thrust or full back squat.'] },
  activation: G.actCurves(T, {
    glute_max_r: [0.15, 0.15, 0.45, 0.5, 0.95, 0.3], glute_max_l: [0.15, 0.15, 0.45, 0.5, 0.95, 0.3],
    hamstrings_r: [0.1, 0.1, 0.4, 0.45, 0.75, 0.2], hamstrings_l: [0.1, 0.1, 0.4, 0.45, 0.75, 0.2],
    quads_r: [0.1, 0.1, 0.35, 0.35, 0.3, 0.1], quads_l: [0.1, 0.1, 0.35, 0.35, 0.3, 0.1],
    adductors_r: [0.05, 0.05, 0.25, 0.3, 0.45, 0.1], adductors_l: [0.05, 0.05, 0.25, 0.3, 0.45, 0.1],
    spinal_extensors_r: [0.25, 0.25, 0.55, 0.6, 0.6, 0.3], spinal_extensors_l: [0.25, 0.25, 0.55, 0.6, 0.6, 0.3],
    core: [0.35, 0.35, 0.5, 0.55, 0.55, 0.4], obliques_r: [0.2, 0.2, 0.3, 0.35, 0.35, 0.2], obliques_l: [0.2, 0.2, 0.3, 0.35, 0.35, 0.2],
    upper_traps_r: [0.3, 0.3, 0.3, 0.3, 0.3, 0.3], upper_traps_l: [0.3, 0.3, 0.3, 0.3, 0.3, 0.3],
    rhomboids_midtrap_r: [0.3, 0.3, 0.35, 0.35, 0.35, 0.3], rhomboids_midtrap_l: [0.3, 0.3, 0.35, 0.35, 0.35, 0.3],
  }),
});
const ex = G.rebase(G.runAuthor('kneeling-pulse'), meta);
// one rep: sit back through the pulse author's keys to its deepest key, pause, rise back through them
ex.keyframes = [['tall', 0], ['tall', 0.8], ['q1', 1.15], ['mid', 1.5], ['q3', 1.85], ['low', 2.1], ['low2', 2.25], ['low2', 2.5], ['q3', 2.9], ['mid', 3.2], ['q1', 3.45], ['tall', 3.65], ['tall', 4.6]].map(([pose, t]) => ({ t, pose }));
for (const k of ['up', 'upm']) delete ex.poses[k];
const g = G.backBarAll(ex);
ex.exercise.kinematics = ex.exercise.kinematics.filter((k) => k.measure !== 'Pulse');
const tempo = ex.exercise.kinematics.find((k) => k.measure === 'Tempo'); if (tempo) { tempo.setup = 'Tall 0.8 s'; tempo.peak = '1.4 s sit back, 0.3 s pause, 1.1 s rise, 1 s squeeze'; }
ex.exercise.kinematics.splice(ex.exercise.kinematics.length - 1, 0, { measure: 'Bar position', setup: 'High bar on the upper traps, 80 cm grip (handle centres)', peak: 'Unchanged: the bar rides with the trunk', norm: 'Bar on the upper back, not the neck (common coaching)', sources: [] });
G.measureRange(ex, meta, { pad: 4 });
const rep = G.check(ex, { planted: ex.checks.plantedContacts });
G.barGate(ex, rep, { skip: /^(hand|thumb|forearm)_|^traps_|^chest$|^neck$/, rest: /^$/ });
rep.grip = +g.st.worst.toFixed(2); if (g.st.worst > 0.5) rep.bad.push('hands off the bar');
G.finish(ex, rep, 'Barbell Squat (on knees)');
