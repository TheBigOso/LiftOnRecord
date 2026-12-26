// Barbell Knee Raise Step-up:
// a step-up onto a box with the barbell across the upper back (high bar), finished
// by driving the trailing knee up to hip height: place the right foot on the box, drive up through it, bring the left knee
// up in front (thigh about horizontal) and hold it for a moment balanced on the right leg, then place the left foot on the
// box, stand tall and step down left then right. Authored right leg leading. Built from the step-up author (planted feet,
// box) with the b5-bbsquat high-bar arms (one arm solve relative to the upper trunk) and an added knee-raise hold.
const L = require('./lib');
const { clone } = L;
const G = require('./families/b8-42');

const meta = G.mkMeta('step-up', {
  id: 'barbell-knee-raise-step-up', name: 'Barbell Knee Raise Step-up', url: '',
  aliases: ['Barbell step-up with knee drive', 'Back-loaded step-up to knee raise', 'Barbell step-up knee up'],
  exercise: { equipment: ['Barbell', 'Box (about 40 cm)', 'Squat rack (to unrack the bar)'], difficulty: 'Intermediate',
    muscles: { target: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l'], synergist: ['adductors_r', 'adductors_l', 'hamstrings_r', 'hamstrings_l', 'calves_r', 'calves_l', 'hip_flexors_r', 'hip_flexors_l'], stabilizer: ['glute_med_r', 'glute_med_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'upper_traps_r', 'upper_traps_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'] } },
  labels: ['Stand facing the box, bar on the back', null, 'Drive up, knee up', 'Hold the knee up, then stand tall'],
  cues: [
    'Stand tall facing the box with the bar across the upper back, hands just outside the shoulders, elbows down.',
    'Place the whole right foot on the box, knee over the middle of the foot.',
    'Breathe out and drive through the right heel to stand up, and keep driving the left knee up in front to hip height.',
    'Balance on the right leg with the left thigh about level for a moment, trunk tall; then place the left foot on the box and stand tall.',
    'Breathe in and step the left foot down behind you slowly; the right leg does the lowering.',
    'Bring the right foot down beside the left.',
    'Reset and repeat on the same leg, then switch legs.',
  ],
  mistakes: [
    ['Pushing off the floor with the back foot', 'Keep the back foot light; the lead leg lifts you.'],
    ['Leaning back to lift the knee', 'Stay tall and brace; lift the knee only as high as the trunk stays upright.'],
    ['Lead knee caving inward', 'Keep the knee over the 2nd-3rd toe.'],
    ['Rushing the balance', 'Pause with the knee up before you place the foot.'],
    ['Dropping down off the box', 'Lower under control; the lead leg bends to let the back foot reach the floor.'],
  ],
  safety: { cautions: ['Use a stable box that cannot slide or tip.', 'The single-leg balance with a bar on the back is demanding: start with an empty bar and a low box.', 'If balance is lost, step the knee-up foot down onto the box or floor; never twist with the bar on the back.', 'Stop if sharp pain, numbness or giving-way occurs.'], regressions: ['Bodyweight step-up with knee drive.', 'Dumbbell step-up.', 'Lower box.'], progressions: ['Heavier bar.', 'Longer hold with the knee up.', 'Higher box.'] },
  guideLabels: [null, 'Lead knee on the box'],
});
const ex = G.rebase(G.runAuthor('step-up'), meta);
// knee-raise hold: from the step-up's left knee drive, the left hip and knee flex to about 95 degrees (thigh just above
// level), the foot hanging below the knee; the right leg stays planted on the box (IK target unchanged)
const kneeUp = clone(ex.poses.leftUp);
Object.assign(kneeUp.ch.hip_l, { flex: 96, abd: 4, rot: -3 }); kneeUp.ch.knee_l = { flex: 92 }; kneeUp.ch.ankle_l = { dorsi: 4 };
kneeUp.root.rot.pitch = -2; kneeUp.root.pos = [kneeUp.root.pos[0] - 2, kneeUp.root.pos[1] - 0.5, kneeUp.root.pos[2] + 0.5];
for (const id of ['leg_l', 'ball_l']) kneeUp.ik[id].weight = 0;
ex.poses.kneeUp = kneeUp;
const kf = [], src = ex.keyframes;
for (const k of src) {
  if (k.pose === 'leftUp' && k.t < 3) { kf.push({ t: 2.18, pose: 'leftUp' }, { t: 2.4, pose: 'kneeUp' }, { t: 2.85, pose: 'kneeUp' }); continue; }
  if (k.pose === 'leftPre' && k.t < 3) { kf.push({ t: 3.1, pose: 'leftPre' }); continue; }
  if (k.pose === 'top' && Math.abs(k.t - 2.55) < 1e-6) { kf.push({ t: 3.25, pose: 'top' }); continue; }
  if (k.pose === 'top' && Math.abs(k.t - 3.3) < 1e-6) { kf.push({ t: 3.4, pose: 'top' }); continue; }
  kf.push(k);
}
ex.keyframes = kf;
const ph = Object.fromEntries(ex.timeline.phases.map((p) => [p.id, p]));
ph.drive.end = 2.4; ph.top.start = 2.4; ph.top.end = 3.4; ph.lower.start = 3.4;
const g = G.backBarAll(ex);
ex.exercise.kinematics.splice(ex.exercise.kinematics.length - 1, 0, { measure: 'Knee raise', setup: '–', peak: `Left hip ${G.deg(kneeUp.ch.hip_l.flex)}, knee ${G.deg(kneeUp.ch.knee_l.flex)}: thigh about level, held 0.45 s on the right leg`, norm: 'Thigh to about hip height with the trunk upright (common coaching)', sources: [] });
ex.exercise.kinematics.splice(ex.exercise.kinematics.length - 1, 0, { measure: 'Bar position', setup: 'High bar on the upper traps, 80 cm grip (handle centres)', peak: 'Unchanged: the bar rides with the trunk', norm: 'Bar on the upper back, not the neck (common coaching)', sources: [] });
const rep = G.check(ex, { planted: ex.checks.plantedContacts });
G.barGate(ex, rep, { skip: /^(hand|thumb|forearm)_|^traps_|^chest$|^neck$/, rest: /^$/ });
rep.grip = +g.st.worst.toFixed(2); if (g.st.worst > 0.5) rep.bad.push('hands off the bar');
G.finish(ex, rep, 'Barbell Knee Raise Step-up');
