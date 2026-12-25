// Reverse Lunge Forward Lunge:
// hands on hips; the right foot steps straight back into a reverse lunge (left knee about 90 degrees, back knee just above
// the floor), drives back up and, without setting down beside the left, swings straight through into a long step forward:
// a forward lunge on the same right leg (heel first, the left heel rolling up onto its ball), then pushes back to standing.
// The left foot never leaves the floor (flat in the reverse half, on its ball in the forward half). Built on lunge.js
// through build/families/b7-33.js lungeSpecs (author-barbell-forward-backward-lunge.js halves, reversed order).
// Authored right leg stepping (the player mirrors).
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const H = require('./families/b7-33');

const m = H.meta({
  id: 'reverse-lunge-forward-lunge', name: 'Reverse Lunge Forward Lunge', url: '',
  aliases: ['Reverse to forward lunge', 'Pendulum lunge', 'Back-and-forth lunge'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Core'], equipment: ['Body weight'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip, knee and ankle)', plane: 'Sagittal', laterality: 'Unilateral, alternating', side: 'right',
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['hamstrings*', 'adductors*', 'calves*'], stabilizer: ['glute_med*', 'core', 'spinal_extensors*', 'hip_flexors*'] },
  notes: { quads: 'Both front knees (left in the reverse half, right in the forward half) control the lowering and drive the rise; the forward lunge loads the knee more than the reverse lunge (PMC4641539).',
    glute_max: 'Hip extensor of the front leg in each half (Park 2016, Hoogenboom 2024).', glute_med: 'Keeps the pelvis level as the stepping leg swings through.', hip_flexors: 'Swing the right leg from behind to the front.' },
  breathing: ['Inhale as you lower into each lunge, exhale as you drive up.', 'About 2.6 s for the reverse lunge, then about 3.2 s for the forward lunge'],
  rx: ['2-3', '6-10 per leg', 'Controlled, no pause between halves', '2-3 times a week', 'Hold dumbbells, or add a knee drive between the halves'],
  phases: [['setup', 'Stand tall, hands on hips', 0, 0.8, 'natural', 0.12, 'Stand tall, feet hip width, hands on hips.'],
    ['back', 'Reverse lunge', 0.8, 3.6, 'inhale', 0.8, 'Step the right foot straight back, lower the back knee toward the floor, drive up through the left heel.'],
    ['through', 'Swing through', 3.6, 4.3, 'exhale', 0.4, 'Keep the right foot off the floor and swing it straight through to the front.'],
    ['forward', 'Forward lunge', 4.3, 7.25, 'inhale', 0.9, 'Land heel first, lower until both knees are about 90 degrees, push back off the front foot.'],
    ['reset', 'Stand, reset', 7.25, 8.2, 'natural', 0.15, 'Bring the right foot in beside the left and stand tall; alternate legs.']],
  mistakes: [['Front knee caving inward', 'Keep each front knee over the 2nd-3rd toe.'], ['Touching the foot down between halves', 'Swing the foot through under control; slow down if balance goes.'],
    ['Short forward step (heel lifts)', 'Step long enough that the front shin stays near vertical.'], ['Trunk pitching forward', 'Stay tall with the hands on the hips.']],
  kin: [['Step length', 'About one leg length each way (Song 2023)', ['song2023']], ['Front knee flexion', 'About 90 degrees at the bottom of each half (clinical opinion)', []], ['Back knee', 'Just above the floor at each bottom (clinical opinion)', []],
    ['Trunk inclination', 'Upright to slightly forward (Farrokhi 2008)', ['farrokhi2008']], ['Tempo', 'Controlled, continuous (clinical opinion)', []]],
  sources: ['lunge2015', 'park2016', 'hoogenboom2024', 'song2023', 'farrokhi2008'],
  safety: { modify: ['Knee pain: do the reverse half only (lower knee load, PMC4641539).', 'Balance concerns: tap the foot down beside the other between halves.'], regressions: ['Bodyweight rear lunge.', 'Forward lunge alone.'], progressions: ['Hold dumbbells.', 'Add a knee drive between the halves.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' } },
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 3.6, to: 4.6, label: 'Swing through' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_l', normBand: [85, 100], label: 'Front knee about 90' }],
  planted: ['leg_l', 'ball_l', 'leg_r', 'ball_r'], still: [], measure: 'kneeFlexion',
});

const F = makeFamily({ toe: 6, half: 9 });
const { S } = H.lungeSpecs(F);
const P = (s) => F.pose(Object.assign(clone(s), { arms: F.handsOnHips }));
const poses = {};
for (const n of ['stand', 'pass', 'breach', 'btouch', 'btop', 'b33', 'b66', 'bbottom', 'bsettle', 'b50', 'bunload', 'swingIn', 'swingThrough', 'reach', 'up16', 'up32', 'up48', 'heel', 'ftop', 'f33', 'f66', 'fbottom', 'fsettle', 'f50', 'unload', 'dn48', 'dn32', 'dn16', 'rollDown', 'swingBack', 'preLand']) poses[n] = P(S[n]);
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.0, pose: 'pass' }, ...H.seqBack(1.2), { t: 3.8, pose: 'bunload' }, { t: 3.95, pose: 'swingIn' }, { t: 4.15, pose: 'swingThrough' },
  ...H.seqForward(4.3), { t: 7.5, pose: 'preLand' }, { t: 7.65, pose: 'stand' }, { t: 8.2, pose: 'stand' }];
H.clampLimits(poses);
const ex = H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [] });
const rep = F.report(ex), Wb = F.fk(poses.bbottom), Wf = F.fk(poses.fbottom), Ws = F.fk(poses.stand);
H.kin(ex, {
  'Step length': ['Feet hip width', 'Right ankle 80 cm behind, then 80 cm ahead of the left'],
  'Front knee': [`${H.deg(F.kneeOf(Ws, 'l'))} standing`, `Left ${H.deg(F.kneeOf(Wb, 'l'))} (reverse half), right ${H.deg(F.kneeOf(Wf, 'r'))} (forward half)`],
  'Back knee': ['–', `Right ${r1(Wb.knee_r.p[1])} cm up (reverse half), left ${r1(Wf.knee_l.p[1])} cm up (forward half), knee joint centres`],
  'Trunk inclination': [H.deg(F.trunkLean(Ws)), `${H.deg(F.trunkLean(Wb))} reverse half, ${H.deg(F.trunkLean(Wf))} forward half`],
  Tempo: ['Stand 0.8 s', 'Reverse lunge 2.8 s, swing through 0.7 s, forward lunge 2.95 s, 0.95 s reset'],
});
H.finish(ex, m, { extra: rep });
