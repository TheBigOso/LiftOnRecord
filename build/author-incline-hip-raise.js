// Incline Hip Raise: the bent-knee
// incline reverse crunch. Lying head-up on a 25-degree incline (gear pack decline_bench), hands gripping the roller behind
// the head (planted), knees bent about 90 degrees with the feet just off the board. Draw the knees up over the hips, then
// curl the hips off the board, knees toward the chest; lower the hips, then the legs, slowly. Built by
// g3-benches.declineHeadUp (as the straight-leg incline leg hip raise). Bilateral.
const G = require('./families/g3-benches');
const meta = require('./meta/incline-hip-raise.json');
const keys = [
  { name: 'low', thigh: +(process.env.LT || 48), knee: 92, curl: 0, ankle: -12 },
  { name: 'l1', thigh: 66, knee: 94, curl: 0, ankle: -12 },
  { name: 'l2', thigh: 82, knee: 96, curl: 3, ankle: -12 },
  { name: 'vert', thigh: 98, knee: 98, curl: 9, ankle: -12 },
  { name: 'top', thigh: 118, knee: 100, curl: 27, ankle: -12 },
  { name: 'topHold', thigh: 119, knee: 100, curl: 28, ankle: -12 },
];
const kf = [['low', 0], ['low', 0.8], ['l1', 1.15], ['l2', 1.5], ['vert', 1.85], ['top', 2.3], ['topHold', 2.7], ['vert', 3.3], ['l2', 3.8], ['l1', 4.25], ['low', 4.7], ['low', 5.3]];
const rows = (set, poses, W, pr) => {
  set('Hip flexion', 'setup', G.dg(poses.low.ch.hip_r.flex) + ' (knees bent, feet just off the board)'); set('Hip flexion', 'peak', G.dg(poses.topHold.ch.hip_r.flex) + ' with the hips lifted');
  set('Knee', 'setup', G.dg(poses.low.ch.knee_r.flex) + ' (bent)'); set('Knee', 'peak', G.dg(poses.topHold.ch.knee_r.flex) + ' (held)');
  set('Pelvic curl', 'setup', 'Pelvis on the board'); set('Pelvic curl', 'peak', `Lumbar flexion +28°; buttocks up to ${Math.round(pr.lift[1])} cm off the board`);
};
module.exports = { ex: G.declineHeadUp(meta, { keys, kf, rows, reachX: 46 }) };
