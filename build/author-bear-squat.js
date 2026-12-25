// Bear Squat: from the bear
// hover on a mat (hands flat under the shoulders, balls of the feet planted hip width, knees under the hips hovering a few
// centimetres off the floor, back flat), push the hips back and down toward the heels while the knees keep floating and
// the arms stay straight (the trunk tips up as the hips sink), pause, then drive forward back to the bear. Bilateral.
// Bear base: b7-29 bearBase; each key moves the pelvis back and down and re-pitches the trunk so the straight arms still
// reach the planted hands (b8-55 rootAt), then refits the planted hands and feet.
const F = require('./families/b7-29');
const { L, V, r1, clone, H } = F;
const B8 = require('./families/b8-55');
const G = require('./families/gear-g3attach');
const E = (k, v) => +(process.env[k] ?? v);

const meta = F.meta({
  id: 'bear-squat', name: 'Bear Squat', url: '',
  aliases: ['Bear hover squat', 'Bear sit-back', 'Bear plank squat back'],
  bodyPart: 'Core (abdominals)', secondary: ['Thighs (quadriceps)', 'Shoulders', 'Hips (glutes)'], equipment: ['Body weight', 'Exercise mat'],
  difficulty: 'Intermediate', mechanics: 'Compound (hip and knee flexion in a quadruped hover)', plane: 'Sagittal', laterality: 'Bilateral', side: 'bilateral',
  muscles: { target: ['core', 'quads*'], synergist: ['glute_max*', 'ant_deltoid*', 'triceps*'], stabilizer: ['obliques*', 'spinal_extensors*', 'serratus*', 'hip_flexors*', 'calves*'] },
  notes: { core: 'Holds the back flat as the hips travel back and forward (clinical opinion; quadruped work, Kelly 2016).', 'quads*': 'Hold the knees bent and hovering and drive the body forward again (clinical opinion).', 'glute_max*': 'Control the hips as they sink toward the heels.', 'ant_deltoid*': 'Support the body on straight arms; the shoulders open as the hips sit back.', 'triceps*': 'Keep the elbows straight.', 'obliques*': 'Keep the pelvis square.', 'spinal_extensors*': 'Keep the back flat (Kelly 2016).', 'serratus*': 'Keep the shoulder blades flat on the ribs.', 'hip_flexors*': 'Hold the knees up off the floor.', 'calves*': 'Hold the heels up on the balls of the feet.' },
  breathing: ['Breathe in as the hips sit back, breathe out as you return to the bear.', 'About 1.5 s back, short pause, 1.3 s forward'],
  rx: ['2-3', '8-12', '1.5-0.5-1.5', '2-3 times a week', 'Slower reps and a longer pause, then bear crawl'],
  phases: [['setup', 'Bear hover', 0, 0.7, 'natural', 0.5, 'Hands under the shoulders, balls of the feet hip width, knees under the hips and hovering just off the floor, back flat.'],
    ['sit', 'Sit back', 0.7, 2.2, 'inhale', 0.9, 'Push the hips back toward the heels; knees keep floating, arms straight, back flat.'],
    ['hold', 'Pause', 2.2, 2.7, 'hold', 1, 'Pause with the hips low and back.'],
    ['return', 'Return', 2.7, 4.0, 'exhale', 0.8, 'Drive forward to the bear, shoulders back over the hands.'],
    ['reset', 'Hold', 4.0, 4.6, 'natural', 0.5, 'Hold the hover and repeat.']],
  mistakes: [['Knees touching the floor', 'Keep them hovering a few centimetres up.'], ['Rounding the back as the hips sink', 'Sit back only as far as the back stays flat.'], ['Bending the elbows', 'Keep the arms long and push the floor away.']],
  kin: [['Bear position', 'Hips over the knees, knees 3-5 cm off the floor, back flat (clinical opinion)'], ['Hip flexion', 'Increases as the hips sink toward the heels (clinical opinion)'], ['Knee flexion', 'Increases as the hips sit back (clinical opinion)'], ['Tempo', 'Controlled, about 1.5 s each way (clinical opinion)']],
  sources: ['kelly2016'],
  safety: { cautions: ['Wrist discomfort: make fists or use push-up handles.', 'Knee pain: shorten the range.'], modify: ['Knees down on the floor (rock back to the heels).'], regressions: ['Bear plank hold.', 'Quadruped rock back.'], progressions: ['Pause 3 s at the back.', 'Bear crawl.'] },
  camera: 'side', planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], props: [F.MAT(0, 190, 70)],
});

const B = B8.bear();
const DX = E('DX', -18), DY = E('DY', -1);
const at = (f) => (f < 0.001 ? clone(B.pose) : B.rootAt(r1(DX * f), r1(DY * f)));
const { poses, keyframes } = G.rep(at, { rest: 0.7, top: 2.2, hold: 2.7, back: 4.0, end: 4.6, holdF: 1.0 });
const ex = H.module_(meta, B.contacts, poses, keyframes);
const rep = F.CA.scan(ex, { knees: (W) => Math.min(H.bottomOf(W, 'shank_l'), H.bottomOf(W, 'shank_r')) });
const W0 = B.W, Wt = L.fk(poses.top, B.contacts);
const set = H.setKin(ex);
set('Bear position', 'setup', `Trunk ${B.A}° above level, knees ${r1(H.bottomOf(W0, 'shank_r'))} cm off the floor`); set('Bear position', 'peak', `Trunk ${r1(poses.top.root.rot.pitch + 90)}° above level, hips ${r1(-DX)} cm back and ${r1(-DY)} cm lower, knees ${r1(rep.knees[0])} cm off the floor at the lowest`);
set('Hip flexion', 'setup', `≈${Math.round(B.pose.ch.hip_r.flex)}°`); set('Hip flexion', 'peak', `≈${Math.round(poses.top.ch.hip_r.flex)}°`);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Tempo', 'setup', 'Hover 0.7 s'); set('Tempo', 'peak', '1.5 s back, 0.5 s pause, 1.3 s forward');
F.finish(ex, rep, { extra: [rep.knees[0] < 1 && `knee touches ${rep.knees[0]}`] });
