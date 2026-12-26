// Barbell Pause Lunge:
// a forward lunge with the barbell across the upper back (high bar) and a dead pause at
// the bottom: step forward with the right foot, lower until the front knee is about 90 degrees and the back knee hovers just
// above the floor, hold still for about a second, then push back to standing. Authored right leg stepping. Built from the
// barbell front rack lunge author (step, roll of the back foot, push back) with the arms re-solved onto a high-bar back
// position (b5-bbsquat backBar, one solve relative to the upper trunk) and the bottom held 0.8 s instead of 0.3 s.
const L = require('./lib');
const G = require('./families/b8-42');

const meta = G.mkMeta('barbell-front-rack-lunge', {
  id: 'barbell-pause-lunge', name: 'Barbell Pause Lunge', url: '',
  aliases: ['Barbell paused lunge', 'Paused forward lunge with a barbell', 'Back-loaded pause lunge'],
  exercise: { difficulty: 'Intermediate', equipment: ['Barbell', 'Squat rack (to unrack the bar)'],
    muscles: { target: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l'], synergist: ['adductors_r', 'adductors_l', 'hamstrings_r', 'hamstrings_l', 'calves_r', 'calves_l'], stabilizer: ['glute_med_r', 'glute_med_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'upper_traps_r', 'upper_traps_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'] } },
  labels: ['Stand tall, bar on the upper back', 'Step forward', 'Lower and pause', 'Push back to standing', 'Stand, reset'],
  cues: [
    'Unrack the bar onto the upper back (on the traps, not the neck), hands just outside the shoulders, elbows down; stand tall.',
    'Brace and take a long step forward with the right foot, heel first.',
    'Drop straight down until the front knee is about 90 degrees and the back knee hovers just above the floor; hold still for a full second, staying tight.',
    'Drive through the front heel and push back to standing in one move; breathe out as you rise.',
    'Stand tall and reset; alternate legs or finish the set on one side.',
  ],
  mistakes: [
    ['Bouncing out of the bottom', 'Hold a true pause: no movement for a second before you drive up.'],
    ['Resting the back knee on the floor', 'Hover it just above the floor and keep the tension.'],
    ['Leaning forward during the pause', 'Keep the chest up and the bar over the middle of the stance.'],
    ['Front heel lifting', 'Take a long enough step that the front shin stays roughly vertical and the heel stays down.'],
    ['Bar on the neck', 'Set it on the upper traps and squeeze the shoulder blades to make a shelf.'],
  ],
  safety: { cautions: ['Unrack from a squat rack with the safety arms set; step back far enough to clear the uprights.', 'If you lose balance, step back to both feet; with bumper plates, push the bar off behind rather than fighting it.', 'The pause makes the set harder than it looks: use less load than for normal lunges.', 'Knee pain: shorten the depth (clinical opinion).', 'Stop if sharp pain, numbness, tingling or giving-way occurs.'], regressions: ['Bodyweight pause lunge.', 'Dumbbell lunge with the weights at the sides.'], progressions: ['Longer pause (2-3 s).', 'Heavier bar in small steps.', 'Barbell walking lunge.'] },
});
const ex = G.rebase(G.runAuthor('barbell-front-rack-lunge'), meta, { keepTimeline: true });
ex.exercise.kinematics = ex.exercise.kinematics.filter((k) => !/^Front rack/.test(k.measure));
// longer pause: everything after the bottom settle moves 0.5 s later (the stand at the end gets shorter)
G.shiftAfter(ex, 2.8, 0.5);
for (const k of ex.keyframes) if (k.pose === 'settle') k.t = 3.0;
const ph = Object.fromEntries(ex.timeline.phases.map((p) => [p.id, p]));
ph.lower.end = 3.4; ph.rise.start = 3.4;
const g = G.backBarAll(ex);
const tempo = ex.exercise.kinematics.find((k) => k.measure === 'Tempo'); if (tempo) tempo.peak = 'Step 0.8 s, 1.0 s down, 0.8 s pause, 0.75 s up, step back 0.85 s';
ex.exercise.kinematics.splice(ex.exercise.kinematics.length - 1, 0, { measure: 'Bar position', setup: 'High bar on the upper traps, 80 cm grip (handle centres)', peak: 'Unchanged: the bar rides with the trunk', norm: 'Bar on the upper back, not the neck (common coaching)', sources: [] });
const rep = G.check(ex, { planted: ex.checks.plantedContacts });
G.barGate(ex, rep, { skip: /^(hand|thumb|forearm)_|^traps_|^chest$|^neck$/, rest: /^$/ });
rep.grip = +g.st.worst.toFixed(2); if (g.st.worst > 0.5) rep.bad.push('hands off the bar');
G.finish(ex, rep, 'Barbell Pause Lunge');
