// Reverse Lunge High Knee: stand
// tall, hands on hips; the right foot steps straight back onto its ball, lower until the left (front) knee is about 90
// degrees and the back knee is just above the floor, then drive through the left heel and swing the right knee up to hip
// height in one move (balanced on the left leg), pause, and set the right foot down beside the left. The left foot stays
// planted the whole loop. Built on lunge.js through build/families/b7-33.js lungeSpecs (author-bodyweight-rear-lunge.js
// with the legs swapped, the high knee of author-kettlebell-ipsilateral-reverse-lunge-high-knee.js). Authored right leg
// stepping (the player mirrors).
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const H = require('./families/b7-33');

const m = H.meta({
  id: 'reverse-lunge-high-knee', name: 'Reverse Lunge High Knee', url: '',
  aliases: ['Reverse lunge to knee drive', 'Reverse lunge knee-up', 'Back lunge to high knee'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Hip flexors', 'Core'], equipment: ['Body weight'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip, knee and ankle)', plane: 'Sagittal', laterality: 'Unilateral, alternating', side: 'right',
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['hamstrings*', 'adductors*', 'calves*', 'hip_flexors*'], stabilizer: ['glute_med*', 'core', 'spinal_extensors*'] },
  notes: { quads: 'The front (left) knee extensors control the lowering and drive the rise; the stepping leg extends the knee only lightly.', glute_max: 'Front-leg hip extensor out of the bottom; the reverse lunge showed high gluteal and quadriceps activity (Park 2016, Hoogenboom 2024).',
    hip_flexors: 'Swing the back knee forward and up to hip height and hold it there.', glute_med: 'Keeps the pelvis level on the single standing leg during the knee drive.', core: 'Keeps the trunk tall while balancing on one leg.' },
  breathing: ['Inhale as you step back and lower, exhale as you drive up into the high knee.', 'About 1.6 s step and lower, short pause, about 1.3 s up into the knee drive, 0.4 s hold'],
  rx: ['2-3', '8-12 per leg', 'Controlled down, strong drive up into the knee', '2-3 times a week', 'Add a hop off the standing leg, or hold dumbbells'],
  phases: [['setup', 'Stand tall, hands on hips', 0, 0.8, 'natural', 0.12, 'Stand tall, feet hip width, hands on hips.'],
    ['step', 'Step back', 0.8, 1.55, 'inhale', 0.3, 'Shift onto the left foot and step the right foot straight back onto its ball.'],
    ['lower', 'Lower', 1.55, 2.55, 'inhale', 0.7, 'Drop the back knee toward the floor, front knee over the foot.'],
    ['drive', 'Drive into the high knee', 2.55, 4.15, 'exhale', 0.95, 'Drive through the front heel and swing the back knee up to hip height; pause on one leg.'],
    ['reset', 'Lower the foot, reset', 4.15, 5.5, 'natural', 0.15, 'Set the foot down beside the other and stand tall; alternate legs.']],
  mistakes: [['Front knee caving inward', 'Keep the front knee over the 2nd-3rd toe.'], ['Leaning back as the knee comes up', 'Stay tall and brace; lift the knee only to hip height.'],
    ['Back knee slamming the floor', 'Lower under control and stop just above the floor.'], ['Rushing the knee drive and losing balance', 'Pause briefly at the top before stepping back again.']],
  kin: [['Step length', 'About one leg length back (Song 2023)', ['song2023']], ['Front knee flexion', 'About 90 degrees at the bottom (clinical opinion)', []], ['Back knee', 'Just above the floor at the bottom (clinical opinion)', []],
    ['High knee', 'Thigh about level with the hip, standing knee soft (common coaching)', []], ['Trunk inclination', 'Upright to slightly forward (Farrokhi 2008)', ['farrokhi2008']], ['Tempo', 'Controlled down, fast up (clinical opinion)', []]],
  sources: ['park2016', 'hoogenboom2024', 'song2023', 'farrokhi2008', 'lunge2015'],
  safety: { modify: ['Balance concerns: hold a wall or chair with one hand.', 'Knee pain: shorten the step and the depth.'], regressions: ['Bodyweight rear lunge without the knee drive.', 'Standing knee drive alone.'], progressions: ['Hop off the standing leg at the top.', 'Hold dumbbells.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } },
  guides: [{ id: 'footPath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 1.55, label: 'Step straight back' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_l', normBand: [85, 100], label: 'Front knee about 90' }],
  planted: ['leg_l', 'leg_r', 'ball_r'], still: ['ankle_l', 'toe_l'], measure: 'kneeFlexion',
});

const F = makeFamily({ toe: 6, half: 9 });
const { S } = H.lungeSpecs(F);
const P = (s) => F.pose(Object.assign(clone(s), { arms: F.handsOnHips }));
const names = ['stand', 'lift', 'breach', 'btouch', 'btop', 'b33', 'b66', 'bbottom', 'bsettle', 'b50', 'bunload', 'kneePass', 'knee50', 'knee', 'kneeHold', 'kneeDown', 'preLand'];
const poses = {}; for (const n of names) poses[n] = P(S[n === 'lift' ? 'pass' : n]);
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.0, pose: 'lift' }, ...H.seqBack(1.2),
  { t: 3.8, pose: 'bunload' }, { t: 3.92, pose: 'kneePass' }, { t: 4.05, pose: 'knee50' }, { t: 4.22, pose: 'knee' }, { t: 4.6, pose: 'kneeHold' }, { t: 4.95, pose: 'kneeDown' }, { t: 5.15, pose: 'preLand' }, { t: 5.3, pose: 'stand' }, { t: 5.5, pose: 'stand' }];
H.clampLimits(poses);
const ex = H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [] });
const rep = F.report(ex), Wb = F.fk(poses.bbottom), Wk = F.fk(poses.knee), Ws = F.fk(poses.stand);
H.kin(ex, {
  'Step length': ['Feet hip width', '80 cm back between ankle centres'],
  'Front knee': [`${H.deg(F.kneeOf(Ws, 'l'))} standing`, `${H.deg(F.kneeOf(Wb, 'l'))} at the bottom`],
  'Back knee': ['–', `${H.deg(F.kneeOf(Wb, 'r'))}, ${r1(Wb.knee_r.p[1])} cm above the floor (knee joint centre)`],
  'High knee': ['–', `Right hip ${H.deg(poses.knee.ch.hip_r.flex)}, knee ${H.deg(F.kneeOf(Wk, 'r'))}; standing knee ${H.deg(F.kneeOf(Wk, 'l'))}`],
  'Trunk inclination': [H.deg(F.trunkLean(Ws)), `${H.deg(F.trunkLean(Wb))} at the bottom`],
  Tempo: ['Stand 0.8 s', 'Step back 0.75 s, 1.0 s down, 0.3 s pause, 0.75 s up straight into a 0.45 s knee drive, 0.4 s hold, 0.7 s down to stand'],
});
H.finish(ex, m, { extra: rep });
