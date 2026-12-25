// Heels Squat Slide Wall:
// back flat against a wall, feet about a thigh length out from it and hip width apart, heels raised on the
// balls of the feet. Slide the back down the wall until the knees are about 90 degrees, staying up on the toes, then slide
// back up. The pelvis moves straight down along the wall; the feet stay in place on their balls. Bilateral.
const M = require('./families/b7-32');
const { L } = M;
const { r1 } = L;
const { makeSingle } = require('./families/single');

const meta = M.meta({
  id: 'heels-squat-slide-wall', name: 'Heels Squat Slide Wall', url: '',
  aliases: ['Heels-up wall slide squat', 'Wall slide squat on the toes'], bodyPart: 'Thighs (quadriceps)', secondary: ['Calves'], equipment: ['Body weight', 'Wall'],
  side: 'bilateral',
  muscles: { target: ['quads_r', 'quads_l'], synergist: ['calves_r', 'calves_l', 'glute_max_r', 'glute_max_l'], stabilizer: ['core', 'adductors_r', 'adductors_l'] },
  notes: { quads: 'The wall supports the trunk, so the knee extensors do most of the work as the body slides down and up; the load rises with knee flexion (Goldring 2014).', calves: 'Hold the heels up the whole time.', glute_max: 'Assist from the bottom of the slide.', core: 'Keeps the back flat on the wall.', adductors: 'Keep the knees in line over the toes.' },
  breathing: { pattern: 'Inhale as you slide down, exhale as you slide up.', cadence: 'About 2 s down, short pause, 2 s up' },
  rx: { reps: '10-15', progression: 'Pause 5-10 s at the bottom' },
  phases: [
    { id: 'setup', label: 'On the wall, heels up', end: 0.8, cue: 'Back flat on the wall, feet out in front hip width, heels raised.', w: 0.15 },
    { id: 'lower', label: 'Slide down', end: 2.8, breath: 'inhale', cue: 'Slide the back down the wall until the knees are about 90 degrees; stay on the toes.', w: 0.8 },
    { id: 'hold', label: 'Bottom', end: 3.3, cue: 'Thighs about parallel, back flat, heels up.', w: 1 },
    { id: 'rise', label: 'Slide up', end: 5.2, breath: 'exhale', cue: 'Press through the balls of the feet and slide back up.', w: 0.8 },
    { id: 'reset', label: 'Reset', end: 6.0, cue: 'Keep the heels up; repeat.', w: 0.15 },
  ],
  mistakes: [['Heels dropping', 'Stay on the balls of the feet throughout.'], ['Back peeling off the wall', 'Keep the shoulders and hips on the wall.'], ['Knees caving in', 'Keep the knees over the toes.'], ['Feet too close to the wall', 'Set the feet out so the shins are near vertical at the bottom.']],
  kin: [['Knee flexion', 'Down to about 90 degrees; wall squat intensity rises with knee angle (Goldring 2014)', ['goldring2014']], ['Heels', 'Raised on the balls of the feet throughout (clinical opinion)', []], ['Feet from the wall', 'About a thigh length out (clinical opinion)', []], ['Tempo', 'Slow slide, about 2 s each way (clinical opinion)', []]],
  safety: { modify: ['Knee pain: slide only part way down.', 'Calf cramp: lower the heels and do a flat-foot wall squat.'], regressions: ['Wall squat with the heels down.'], progressions: ['Longer pause at the bottom.', 'Single-leg wall slide.'] },
  act: { quads: [0.1, 0.8], calves: [0.25, 0.55], glute_max: [0.06, 0.4], core: [0.1, 0.25], adductors: [0.06, 0.25] },
  props: [{ id: 'wall', kind: 'wall', center: [-30, 0, 0], size: [10, 200, 160] }],
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 95], label: 'Knees about 90' }],
  checks: { stillJoints: [], plantedContacts: [], measure: { name: 'kneeFlexion', min: 85, max: 100 } },
});

const F = makeSingle({ toe: 8, half: 10 });
const FX = 40, HEEL = 26;
const armsSide = (p) => { const q = L.clone(p); for (const s of ['r', 'l']) { q.ch[`shoulder_${s}`] = { plane: 0, elev: 14, axial: 0 }; q.ch[`elbow_${s}`] = { flex: 12 }; q.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 }; } return q; };
const key = (knee) => M.squatKey(F, { knee, heel: HEEL, pitch: 0, x: 0, feetX: FX, arms: armsSide, half: 10, lo: 30, hi: 105 });
const poses = { top: key(28), d33: key(48), d66: key(70), bottom: key(90), settle: key(88.5), r50: key(60) };
const keyframes = [{ t: 0, pose: 'top' }, { t: 0.8, pose: 'top' }, { t: 1.45, pose: 'd33' }, { t: 2.1, pose: 'd66' }, { t: 2.8, pose: 'bottom' }, { t: 3.05, pose: 'settle' }, { t: 3.3, pose: 'bottom' },
  { t: 4.25, pose: 'r50' }, { t: 5.2, pose: 'top' }, { t: 6.0, pose: 'top' }];
const ex = M.module_(meta, F.contacts, poses, keyframes);
// wall face: just behind the rearmost back point (the pelvis only moves straight down)
const back = Math.min(...Object.values(poses).map((p) => M.backX(F.fk(p))));
const wall = ex.props[0]; wall.center = [r1(back - 0.3 - wall.size[0] / 2), 0, 0];
const rep = F.report(ex), Wt = F.fk(poses.top), Wb = F.fk(poses.bottom);
const set = M.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}° on the wall`); set('Knee flexion', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°`);
set('Heels', 'setup', `Feet ${HEEL}° heel-up on the balls`); set('Heels', 'peak', 'Unchanged');
set('Feet from the wall', 'setup', `Balls of the feet ${r1(FX + F.BALL_X - back)} cm in front of the wall face`); set('Feet from the wall', 'peak', 'Unchanged');
set('Tempo', 'setup', 'On the wall 0.8 s'); set('Tempo', 'peak', '2.0 s down, 0.5 s pause, 1.9 s up');
console.log(`Heels Squat Slide Wall: wall face ${r1(back - 0.3)} wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
