// Reverse Lunge High Knee Forward Lunge:
// hands on hips; the right foot steps back into a reverse lunge, drives up into a high knee (thigh at hip
// height, balanced on the left leg, short pause), then reaches straight out from the knee into a long forward lunge on the
// same right leg (heel first, the left heel rolling onto its ball) and pushes back to standing. The left foot never leaves
// the floor. Built on lunge.js through build/families/b7-33.js lungeSpecs (reverse lunge, high knee and forward lunge
// as in author-reverse-lunge-high-knee.js and author-reverse-lunge-forward-lunge.js). Authored right leg stepping.
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const H = require('./families/b7-33');

const m = H.meta({
  id: 'reverse-lunge-high-knee-forward-lunge', name: 'Reverse Lunge High Knee Forward Lunge', url: '',
  aliases: ['Reverse lunge knee drive forward lunge', 'Lunge combo with knee drive', 'Back lunge, knee up, front lunge'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Hip flexors', 'Core'], equipment: ['Body weight'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip, knee and ankle)', plane: 'Sagittal', laterality: 'Unilateral, alternating', side: 'right',
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['hamstrings*', 'adductors*', 'calves*', 'hip_flexors*'], stabilizer: ['glute_med*', 'core', 'spinal_extensors*'] },
  notes: { quads: 'Front-knee extensors in both lunges; the forward half loads the knee more (PMC4641539).', glute_max: 'Front-leg hip extensor out of each bottom (Park 2016, Hoogenboom 2024).',
    hip_flexors: 'Drive the knee up to hip height and hold it before the forward step.', glute_med: 'Holds the pelvis level through the single-leg knee drive.', core: 'Keeps the trunk tall through the balance.' },
  breathing: ['Inhale as you lower into each lunge, exhale as you drive up.', 'About 2.6 s reverse lunge, 1.2 s knee drive and hold, about 3.2 s forward lunge'],
  rx: ['2-3', '6-8 per leg', 'Controlled; pause in the high knee', '2-3 times a week', 'Hold dumbbells or add a hop at the knee drive'],
  phases: [['setup', 'Stand tall, hands on hips', 0, 0.8, 'natural', 0.12, 'Stand tall, feet hip width, hands on hips.'],
    ['back', 'Reverse lunge', 0.8, 3.6, 'inhale', 0.8, 'Step the right foot straight back and lower the back knee toward the floor.'],
    ['knee', 'Drive into the high knee', 3.6, 4.85, 'exhale', 0.9, 'Drive up through the left heel and bring the right knee to hip height; pause.'],
    ['forward', 'Forward lunge', 4.85, 8.0, 'inhale', 0.9, 'Reach the foot straight out, land heel first and lower; push back off the front foot.'],
    ['reset', 'Stand, reset', 8.0, 9.0, 'natural', 0.15, 'Bring the right foot in beside the left and stand tall; alternate legs.']],
  mistakes: [['Front knee caving inward', 'Keep each front knee over the 2nd-3rd toe.'], ['Leaning back in the high knee', 'Stay tall; lift the knee only to hip height.'],
    ['Dropping the foot straight down from the knee', 'Reach the foot out long so the front shin stays near vertical.'], ['Rushing and losing balance', 'Hold the high knee for a beat before stepping forward.']],
  kin: [['Step length', 'About one leg length each way (Song 2023)', ['song2023']], ['Front knee flexion', 'About 90 degrees at each bottom (clinical opinion)', []], ['Back knee', 'Just above the floor at each bottom (clinical opinion)', []],
    ['High knee', 'Thigh about level with the hip (common coaching)', []], ['Trunk inclination', 'Upright to slightly forward (Farrokhi 2008)', ['farrokhi2008']], ['Tempo', 'Controlled, continuous (clinical opinion)', []]],
  sources: ['lunge2015', 'park2016', 'hoogenboom2024', 'song2023', 'farrokhi2008'],
  safety: { modify: ['Balance concerns: hold a wall or chair with one hand, or tap the foot down after the knee drive.', 'Knee pain: shorten both steps.'], regressions: ['Reverse lunge high knee.', 'Bodyweight rear lunge.'], progressions: ['Hold dumbbells.', 'Hop at the knee drive.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' } },
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 3.6, to: 4.85, label: 'Knee drive' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_l', normBand: [85, 100], label: 'Front knee about 90' }],
  planted: ['leg_l', 'ball_l', 'leg_r', 'ball_r'], still: [], measure: 'kneeFlexion',
});

const F = makeFamily({ toe: 6, half: 9 });
const { S } = H.lungeSpecs(F);
const P = (s) => F.pose(Object.assign(clone(s), { arms: F.handsOnHips }));
const poses = {};
for (const n of ['stand', 'pass', 'breach', 'btouch', 'btop', 'b33', 'b66', 'bbottom', 'bsettle', 'b50', 'bunload', 'kneePass', 'knee50', 'knee', 'kneeHold', 'kneeOut', 'reach', 'up16', 'up32', 'up48', 'heel', 'ftop', 'f33', 'f66', 'fbottom', 'fsettle', 'f50', 'unload', 'dn48', 'dn32', 'dn16', 'rollDown', 'swingBack', 'preLand']) poses[n] = P(S[n]);
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.0, pose: 'pass' }, ...H.seqBack(1.2),
  { t: 3.8, pose: 'bunload' }, { t: 3.92, pose: 'kneePass' }, { t: 4.05, pose: 'knee50' }, { t: 4.22, pose: 'knee' }, { t: 4.6, pose: 'kneeHold' }, { t: 4.85, pose: 'kneeOut' },
  ...H.seqForward(5.05), { t: 8.25, pose: 'preLand' }, { t: 8.4, pose: 'stand' }, { t: 9.0, pose: 'stand' }];
H.clampLimits(poses);
const ex = H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [] });
const rep = F.report(ex), Wb = F.fk(poses.bbottom), Wf = F.fk(poses.fbottom), Ws = F.fk(poses.stand), Wk = F.fk(poses.knee);
H.kin(ex, {
  'Step length': ['Feet hip width', 'Right ankle 80 cm behind, then 80 cm ahead of the left'],
  'Front knee': [`${H.deg(F.kneeOf(Ws, 'l'))} standing`, `Left ${H.deg(F.kneeOf(Wb, 'l'))} (reverse half), right ${H.deg(F.kneeOf(Wf, 'r'))} (forward half)`],
  'Back knee': ['–', `Right ${r1(Wb.knee_r.p[1])} cm up (reverse half), left ${r1(Wf.knee_l.p[1])} cm up (forward half), knee joint centres`],
  'High knee': ['–', `Right hip ${H.deg(poses.knee.ch.hip_r.flex)}, knee ${H.deg(F.kneeOf(Wk, 'r'))}; standing knee ${H.deg(F.kneeOf(Wk, 'l'))}`],
  'Trunk inclination': [H.deg(F.trunkLean(Ws)), `${H.deg(F.trunkLean(Wb))} reverse half, ${H.deg(F.trunkLean(Wf))} forward half`],
  Tempo: ['Stand 0.8 s', 'Reverse lunge 2.8 s, knee drive and hold 1.25 s, forward lunge 3.15 s, 1.0 s reset'],
});
H.finish(ex, m, { extra: rep });
