// Dumbbell Squat (back on stability ball wall):
// a 65 cm stability ball pinned between the lower back and a wall, feet about hip width and roughly a thigh
// length in front, a dumbbell in each hand hanging at the sides (neutral grip). Squat down with the trunk upright, rolling
// the ball down the wall until the thighs are about level (knees about 90 degrees), pause, and stand back up. Feet planted.
// Shared builder build/families/b8-45.js ballWallSquat (squat family, pelvis straight down; the ball rides the pelvis).
// Bilateral.
const L = require('./lib');
const { r1 } = L;
const B = require('./families/b8-45');
const H = require('./families/hips');
const Y = require('./families/b7-19');
module.exports = function make(spec, opt) {
  const meta = Y.meta(spec);
  const r = B.ballWallSquat(meta, opt);
  const { ex, rr, ball, db, Wt, Wb, THIGH } = r;
  const set = H.setKin(ex), kneeOf = (W) => Math.round(H.kneeOf(W, 'r'));
  set('Knee flexion', 'setup', `≈${kneeOf(Wt)}° (leaning on the ball)`); set('Knee flexion', 'peak', `≈${kneeOf(Wb)}° at the bottom`);
  set('Hip flexion', 'setup', `≈${Math.round(rr.hipTop)}°`); set('Hip flexion', 'peak', `≈${Math.round(rr.hipBottom)}° (joint channel), trunk upright`);
  set('Feet from the wall', 'setup', `Ankles ${r1(Wt.ankle_r.p[0] - ball.wallX)} cm in front of the wall (ball ${opt.d || 65} cm, thigh ${r1(THIGH)} cm)`); set('Feet from the wall', 'peak', 'Unchanged');
  set('Ball', 'setup', `Centre ${r1(ball.offset[1] + Wt.pelvis.p[1])} cm up, at the lower back`); set('Ball', 'peak', `Rolls down with the hips; ${ball.wallGap[0]}-${ball.wallGap[1]} cm from the wall, ${ball.ballBody.d} cm from the back at the closest (rig shapes)`);
  set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '2 s down, 0.5 s pause, 1.3 s up, 0.8 s at the top');
  const dbBad = opt.hold === 'sumo' ? (db.dbFloor < 0 || db.clear.d < -0.5) : (db.body.d < -0.3 || db.dbFloor < 0);
  B.finish(ex, { pad: 4, extra: { ball, db: opt.hold === 'sumo' ? { clear: db.clear, dbFloor: db.dbFloor } : { body: db.body, dbFloor: db.dbFloor }, armErr: r.armErr }, fails: [dbBad ? 'dumbbell clearance' : null, ball.ballBody.d < -2 ? 'ball into the body' : null, Math.abs(ball.wallGap[0]) > 1 || Math.abs(ball.wallGap[1]) > 1 ? 'ball leaves the wall' : null].filter(Boolean) });
  return ex;
};
const PH = [['setup', 'Stand against the ball', 0, 0.8, 'natural', 0.15, 'Ball between your lower back and the wall, feet hip width about a thigh length out, dumbbells at your sides.'],
  ['lower', 'Squat down', 0.8, 2.8, 'inhale', 0.75, 'Bend the knees and roll the ball down the wall until the thighs are about level; trunk upright.'],
  ['bottom', 'Pause', 2.8, 3.3, 'hold', 0.85, 'Pause with the knees over the ankles, back on the ball.'],
  ['rise', 'Stand up', 3.3, 4.6, 'exhale', 0.6, 'Drive through the whole foot and roll back up the wall.'],
  ['reset', 'Reset', 4.6, 5.4, 'natural', 0.15, 'Stand tall, keep the ball pinned, repeat.']];
const KIN = [['Knee flexion', 'About 90 degrees at the bottom, thighs level (clinical opinion)', ['straub2024']], ['Hip flexion', 'About 90 degrees at the bottom (clinical opinion)', []],
  ['Feet from the wall', 'Far enough that the shins stay about vertical at the bottom (common coaching)', []], ['Ball', 'Pinned at the lower back, rolling down the wall with the hips (common coaching)', []], ['Tempo', 'About 2 s down, 1-1.5 s up (clinical opinion)', []]];
if (require.main === module) module.exports({
  id: 'dumbbell-squat-back-on-stability-ball-wall', name: 'Dumbbell Squat (back on stability ball wall)', aliases: ['Stability ball wall squat with dumbbells', 'Swiss ball wall squat', 'Dumbbell ball squat'],
  ref: ['', '', 'Dumbbell Squat (back on stability ball wall)', false],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Grip'], equipment: ['Dumbbell', 'Stability ball (65 cm)', 'Wall'], difficulty: 'Beginner', mechanics: 'Compound (knee and hip)', plane: 'Sagittal',
  muscles: { target: ['quads*'], synergist: ['glute_max*', 'adductors*'], stabilizer: ['calves*', 'hamstrings*', 'core', 'forearm_flexors*', 'upper_traps*'], lengthened: [] },
  notes: { quads: 'Main knee extensors; the ball lets the trunk stay upright so the knees do most of the work.', glute_max: 'Extend the hips out of the bottom.', adductors: 'Help extend the hips from the deep position.', forearm_flexors: 'Grip the dumbbells.' },
  breathing: ['Breathe in on the way down, out on the way up.', 'About 2 s down, 0.5 s pause, 1.3 s up'],
  rx: ['2-4', '10-15', '2-0.5-1.3', '2-3 times a week', 'Heavier dumbbells, a slower descent, or a pause at the bottom'],
  phases: PH,
  mistakes: [['Feet too close to the wall', 'Walk the feet out so the knees stay over the ankles at the bottom.'], ['Letting the ball slip up the back', 'Keep the ball at the lower back and roll it down with you.'], ['Knees caving in', 'Push the knees out in line with the toes.'], ['Heels lifting', 'Keep the whole foot on the floor.']],
  kin: KIN, sources: ['straub2024'],
  safety: { cautions: ['Use a burst-resistant ball on a non-slip floor.', 'Knee pain: squat less deep (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Shallower squat'], regressions: ['Bodyweight ball wall squat'], progressions: ['Heavier dumbbells', 'Single-leg ball wall squat'] },
  camera: 'side', planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
}, { stance: 13, toe: 10, kneeBottom: 92, d: 65, hold: 'sides', ballY: 92 });
