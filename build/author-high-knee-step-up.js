// High Knee Step-up: stand facing a
// 40 cm box, hands on the hips. Step the right foot onto the box and drive up through it to stand tall on the right leg
// while the left knee drives up to about hip height (thigh level, toes down); hold briefly, then step the left foot back
// down to the floor behind and bring the right foot down beside it. Authored on the right lead leg (the player mirrors).
// Keys from author-step-up.js on the single-leg family (single.js: planted feet, balance over the stance foot), with the
// high knee in place of the left foot landing on the box (b8-63 stepUpKnee).
const L = require('./lib');
const { r1 } = L;
const F8 = require('./families/b8-63');

const ID = 'high-knee-step-up';
const meta = F8.spec({
  id: ID, name: 'High Knee Step-up', url: '', camera: 'threeQuarter',
  aliases: ['Step-up with knee drive', 'Box step-up knee raise', 'Step-up to high knee'], bodyPart: 'Hips (glutes)', secondary: ['Thighs (quadriceps)', 'Hips (hip flexors)', 'Calves'],
  equipment: ['Body weight', 'Box or step'], difficulty: 'Beginner', mechanics: 'Compound (single-leg step-up with a hip flexion drive)', laterality: 'Unilateral (authored with the right leg leading)', side: 'right',
  muscles: { target: ['glute_max_r', 'quads_r'], synergist: ['hip_flexors_l', 'hamstrings_r', 'adductors_r', 'calves_r'], stabilizer: ['glute_med_r', 'core', 'obliques_r', 'obliques_l', 'spinal_extensors_r', 'spinal_extensors_l', 'calves_l'] },
  level: { glute_max: 0.75, quads: 0.75, hip_flexors: 0.5 },
  notes: { glute_max_r: 'Drives the hip straight to stand up on the box.', quads_r: 'Straighten the lead knee.', hip_flexors_l: 'Drive the back knee up to hip height.', hamstrings_r: 'Help extend the hip.', adductors_r: 'Help extend the hip from the bent position.', calves_r: 'Steady the lead ankle.', glute_med_r: 'Holds the pelvis level on one leg at the top.', core: 'Keeps the trunk tall.', obliques_r: 'Keep the trunk square.', obliques_l: 'Keep the trunk square.', spinal_extensors_r: 'Hold the chest up.', spinal_extensors_l: 'Hold the chest up.', calves_l: 'Push off the back foot.' },
  breathing: ['Breathe out as you step up and drive the knee, breathe in as you step down.', 'About 6.4 s per rep'],
  rx: ['3', '8-12 each leg', 'Controlled', '2-3 times a week', 'Higher box, hold dumbbells, or hold the knee 2 s'],
  phases: [
    ['setup', 'Stand', 0, 0.8, 'natural', 0.2, 'Stand facing the box, hands on the hips.'],
    ['step', 'Step up', 0.8, 1.6, 'inhale', 0.5, 'Place the whole right foot on the box.'],
    ['drive', 'Drive up, knee high', 1.6, 2.5, 'exhale', 1.0, 'Drive through the right heel to stand tall and drive the left knee up to hip height.'],
    ['hold', 'Hold', 2.5, 3.3, 'hold', 0.8, 'Balance on the right leg, left thigh level, chest tall.'],
    ['down', 'Step down', 3.3, 4.85, 'inhale', 0.6, 'Step the left foot back down to the floor behind, lowering with the right leg.'],
    ['finish', 'Right foot down', 4.85, 5.6, 'natural', 0.3, 'Bring the right foot down beside the left.'],
    ['rest', 'Stand', 5.6, 6.4, 'natural', 0.2, 'Stand tall; repeat.'],
  ],
  kin: [['Box height', 'Knee-height box or a little lower (clinical opinion)'], ['Lead knee flexion (foot on box)', 'About 90 degrees or more with a 40 cm box (clinical opinion)'], ['High knee', 'Swing thigh up to about level (from the exercise name)'], ['Trunk inclination', 'Small forward lean to start the drive, tall at the top (clinical opinion)'], ['Tempo', 'Controlled up and down (clinical opinion)']],
  mistakes: [['Pushing off the back foot', 'Drive through the heel of the foot on the box.'], ['Knee caving in', 'Keep the lead knee over the toes.'], ['Leaning back with the knee drive', 'Stay tall; the knee comes up, the chest stays over the hips.'], ['Dropping down', 'Step down under control.']],
  sources: [], planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
  props: [{ id: 'stepBox', kind: 'box', center: [62, 0, 0], size: [80, 40, 80] }],
  safety: { cautions: ['Use a stable box that cannot slide.', 'Knee pain: use a lower box.'], regressions: ['Lower step.', 'Step-up without the knee drive.'], progressions: ['Higher box.', 'Hold dumbbells.', 'Hold the high knee 2 s.'] },
});
const { ex, rep, F, poses, W, BH, EDGE } = F8.stepUpKnee(meta);
const Wp = W('plant'), Wk = W('knee'), Wr = W('touch'), Ws = W('stand');
const thigh = (Wx) => Math.round(Math.atan2(Wx.knee_l.p[1] - Wx.hip_l.p[1], Wx.knee_l.p[0] - Wx.hip_l.p[0]) * 180 / Math.PI);
const set = F8.trySet(ex);
set('Box height', 'setup', `${BH} cm, near edge ${EDGE} cm in front of the ankles`); set('Box height', 'peak', 'Whole foot on the box');
set('Lead knee flexion', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}° standing`); set('Lead knee flexion', 'peak', `≈${Math.round(F.kneeOf(Wp, 'r'))}° with the foot just placed; ≈${Math.round(F.kneeOf(Wk, 'r'))}° at the top`);
set('High knee', 'setup', 'Left foot on the floor'); set('High knee', 'peak', `Left hip ≈${Math.round(poses.knee.ch.hip_l.flex)}°, thigh ${thigh(Wk)}° from level`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Ws))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wp))}° at the start of the drive, ≈${Math.round(F.trunkLean(Wk))}° with the knee up`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', 'Step up 0.65 s, drive 1.05 s, hold 0.8 s, step down 1.55 s, right foot down 0.75 s');
F8.dashKin(ex);
require('./families/b6-14').fitMeasure(ex, 'kneeFlexion');
console.log(`High Knee Step-up: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} kneeHip ${poses.knee.ch.hip_l.flex} thigh ${thigh(Wk)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
