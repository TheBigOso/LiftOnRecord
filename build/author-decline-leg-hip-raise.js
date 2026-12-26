// Decline Leg Hip Raise: lying
// head-up on a steep 35-degree decline bench (gear pack decline_bench, steeper than the 25-degree incline leg hip raise),
// hands gripping the roller behind the head (planted), legs straight and angled a little up from the board. Raise the straight legs past
// vertical, then curl the hips off the board pushing the feet toward the ceiling; lower the hips, then the legs, slowly.
// Built by g3-benches.declineHeadUp with angle 35 (as author-incline-leg-hip-raise-leg-straight.js). Bilateral.
const fs = require('fs');
const path = require('path');
const G = require('./families/g3-benches');
const H = require('./families/b8-59');

const m = H.meta({
  id: 'decline-leg-hip-raise', name: 'Decline Leg Hip Raise', url: '',
  aliases: ['Decline bench leg and hip raise', 'Steep slant board leg raise with hip lift', 'Decline reverse crunch, legs straight'],
  bodyPart: 'Waist (abdominals)', secondary: ['Hip flexors'], equipment: ['Decline bench (steep, holding the roller behind the head)'], difficulty: 'Advanced',
  mechanics: 'Hip flexion with posterior pelvic tilt (reverse crunch)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['core', 'hip_flexors*'], synergist: ['obliques*', 'quads*'], stabilizer: ['lats*', 'forearm_flexors*', 'triceps*'] },
  notes: { core: 'Curls the pelvis off the board at the top: the lower abdominals work hardest in the hip-lift part (Sarti 1996; Escamilla 2006 for reverse crunches).', hip_flexors: 'Raise the straight legs against gravity; the steeper board lengthens the range they work through.', lats: 'Pull on the roller to anchor the upper body.' },
  breathing: ['Breathe out as the legs and hips rise, breathe in as they lower.', 'About 1.6 s up, short pause, 2 s down'],
  rx: ['3', '6-12', '2-1-2-0', '2-3 times a week', 'Slower lowering, then a steeper board or a hold at the top'],
  phases: [['setup', 'Legs low', 0, 0.8, 'natural', 0.25, 'Lie head-up on the decline bench, hands gripping the roller behind the head, legs straight and just off the board.'],
    ['raise', 'Legs up, hips up', 0.8, 2.4, 'exhale', 0.95, 'Breathe out, raise the straight legs past vertical, then lift the hips off the board pushing the feet toward the ceiling.'],
    ['top', 'Hips lifted', 2.4, 2.8, 'hold', 1, 'Pause with the hips lifted and the legs straight.'],
    ['lower', 'Lower', 2.8, 4.8, 'inhale', 0.6, 'Breathe in, lower the hips, then the legs, slowly.'],
    ['reset', 'Reset', 4.8, 5.4, 'natural', 0.25, 'Legs just off the board; repeat.']],
  mistakes: [['Swinging the legs up', 'Raise slowly and pause before the hip lift.'], ['Dropping the legs on the way down', 'Lower over about 2 s.'], ['Bending the knees to cheat', 'Keep the legs straight; bend them only as a regression.'], ['Low back arching at the bottom', 'Stop the legs just off the board with the back flat.']],
  kin: [['Hip flexion', 'From legs low to past vertical with the hip lift (clinical opinion)', []], ['Knee', 'Legs straight throughout (clinical opinion)', []], ['Pelvic curl', 'The pelvis rolls off the board at the top (Sarti 1996)', ['sarti1996']]],
  sources: ['escamilla2006', 'sarti1996'],
  safety: { cautions: ['Low back pain: bend the knees or use a flatter board.', 'Hold the roller firmly and get on and off the bench with control.'], modify: ['Bend the knees (incline hip raise).'], regressions: ['Incline leg hip raise on a flatter board.', 'Lying leg hip raise on the floor.'], progressions: ['Steeper board.', 'Hold the top 2 s.'] },
  camera: 'side', planted: ['arm_r', 'arm_l'], measure: 'hipFlexion',
});
fs.writeFileSync(path.join(__dirname, 'meta/decline-leg-hip-raise.json'), JSON.stringify(require('./clean-meta')(m), null, 1));
const keys = [
  { name: 'low', thigh: +(process.env.LT || 26), knee: 4, curl: 0, ankle: -15 },
  { name: 'l1', thigh: 48, knee: 4, curl: 0, ankle: -15 },
  { name: 'l2', thigh: 70, knee: 4, curl: 2, ankle: -15 },
  { name: 'vert', thigh: 98, knee: 4, curl: 8, ankle: -15 },
  { name: 'top', thigh: 116, knee: 4, curl: 27, ankle: -15 },
  { name: 'topHold', thigh: 117, knee: 4, curl: 28, ankle: -15 },
];
const kf = [['low', 0], ['low', 0.8], ['l1', 1.2], ['l2', 1.6], ['vert', 1.95], ['top', 2.4], ['topHold', 2.8], ['vert', 3.4], ['l2', 3.9], ['l1', 4.35], ['low', 4.8], ['low', 5.4]];
const rows = (set, poses, W, pr) => {
  set('Hip flexion', 'setup', G.dg(poses.low.ch.hip_r.flex) + ' (legs just off the board)'); set('Hip flexion', 'peak', G.dg(poses.topHold.ch.hip_r.flex) + ' with the hips lifted');
  set('Knee', 'setup', G.dg(poses.low.ch.knee_r.flex) + ' (straight)'); set('Knee', 'peak', G.dg(poses.topHold.ch.knee_r.flex));
  set('Pelvic curl', 'setup', 'Pelvis on the board'); set('Pelvic curl', 'peak', `Lumbar flexion +28°; buttocks up to ${Math.round(pr.lift[1])} cm off the board`);
};
const ex = G.declineHeadUp(m, { keys, kf, rows, reachX: 46, angle: 35 });
m.checks = JSON.parse(JSON.stringify(ex.checks));
fs.writeFileSync(path.join(__dirname, 'meta/decline-leg-hip-raise.json'), JSON.stringify(require('./clean-meta')(m), null, 1));
module.exports = { ex };
