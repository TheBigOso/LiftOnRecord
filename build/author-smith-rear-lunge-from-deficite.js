// Smith Rear Lunge from Deficite: standing on a
// low step (10 cm) under the Smith bar with the bar on the upper traps (high-bar position, 80 cm overhand grip), step the
// left foot back off the step onto the floor, lower until the back knee is just above the floor (the step adds range for
// the front leg), drive up through the front heel and bring the foot back onto the step. The body motion of the authored
// module dumbbell-reverse-lunge-from-deficit with the bar transplanted onto the upper back (b5-bbsquat backBar: arms solved
// once in the T6 frame), then turned into a Smith move (vertical rails: per key the body shifts fore-aft so the bar sits on
// the rail line, and the root height follows so the planted front leg keeps its length, leaning back against the bar at
// the top; gear-g3lower.js smithify then fits the Smith prop). Right leg works (front); the player
// mirrors it. Family b8-01.js backBarOn / smithFromEx.
const X = require('./families/b8-01');
const G = require('./families/gear-g3lower');
const ID = 'smith-rear-lunge-from-deficite';
X.meta({
  id: ID, name: 'Smith Rear Lunge from Deficite', base: 'dumbbell-reverse-lunge-from-deficit',
  url: '',
  aliases: ['Smith machine deficit reverse lunge', 'Smith reverse lunge from a step', 'Smith deficit rear lunge'],
  set: {
    'exercise.equipment': ['Smith machine', 'Step or low box (10 cm)'],
    'camera.default': 'threeQuarter', 'camera.presets.threeQuarter': { yaw: 50, pitch: 14, label: '3/4' },
    'exercise.muscles': { target: ['quads_r', 'glute_max_r'], synergist: ['hamstrings_r', 'adductors_r', 'calves_r', 'quads_l', 'glute_max_l'], stabilizer: ['glute_med_r', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'upper_traps_r', 'upper_traps_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'], lengthened: ['hip_flexors_l'] },
    'exercise.safety.cautions': ['Set the safety stops just under the lowest bar height before the first rep.', 'Use a stable, non-slip step and keep the whole front foot on it.', 'Keep the bar on the muscle of the upper back, never on the neck.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
  },
  cues: ['Stand on a low step under the Smith bar, bar on the upper traps, hands just outside the shoulders; turn the bar off the pegs.', 'Step the left foot back off the step and land softly on its ball.', 'Lower straight down until the back knee is just above the floor, chest tall.', 'Front knee over the foot, front heel down, back knee just off the floor.', 'Drive through the front heel and stand up.', 'Bring the left foot back up onto the step.', 'Stand tall on the step and reset.'],
  mistakes: [['Leaning forward under the bar', 'Keep the chest tall; the bar moves straight up and down.'], ['Front heel lifting', 'Push through the whole front foot, heel down.'], ['Stepping back too short', 'Step far enough back that the front shin stays fairly upright.'], ['Dropping into the bottom', 'Lower under control; touch nothing with the back knee.']],
});
const base = G.fromBase('dumbbell-reverse-lunge-from-deficit');
const T = X.backBarOn(base);
console.log(`  back bar arms gripErr ${T.worst.toFixed(2)}`);
// Smith constraint: per dense key the root moves fore-aft so the bar sits on one vertical line (XR, the middle of the
// free-bar travel) and up / down so the planted front leg keeps its hip-to-ankle length (the leg leans instead of
// stretching): the body leans back against the bar at the top, as the rails allow
const L = require('./lib'), EQ = require('./families/equip'), V = L.V;
const rs = G.resample(T.ex, 0.1);
const bx = Object.values(rs.poses).map((p) => EQ.barAt(L.fk(p, T.ex.contacts), 'bar').c[0]);
const XR = +((Math.min(...bx) + Math.max(...bx)) / 2).toFixed(1);
for (const p of Object.values(rs.poses)) {
  const W = L.fk(p, T.ex.contacts), c = EQ.barAt(W, 'bar').c, dx = XR - c[0];
  const Hp = W.hip_r.p, A = p.ik.leg_r.target, d0 = V.len(V.sub(Hp, A)), hx = Hp[0] + dx - A[0], dz = Hp[2] - A[2];
  const ny = A[1] + Math.sqrt(Math.max(0, d0 * d0 - hx * hx - dz * dz));
  p.root.pos[0] = +(p.root.pos[0] + dx).toFixed(2); p.root.pos[1] = +(p.root.pos[1] + (ny - Hp[1])).toFixed(2);
}
T.ex.poses = rs.poses; T.ex.keyframes = rs.keyframes;
X.smithFromEx(ID, T.ex, { mode: 'root', incline: 0, x: XR, dt: 0.05, planted: ['leg_r'], skip: /^(hand|thumb|forearm)_|^traps_|^chest$|^neck$|^deltoid_/ });
