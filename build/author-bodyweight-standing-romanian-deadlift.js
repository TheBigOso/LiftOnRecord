// Bodyweight Standing Romanian Deadlift:
// feet hip width, soft knees, arms long with the hands in front of the thighs. Hinge at the hips with a
// neutral spine, the hips travelling back so the body stays balanced over the mid-foot, while the hands slide down the
// front of the legs to about the shins (hip flexion about 100 degrees); stand tall again, squeezing the glutes. Both feet
// planted. Bilateral. Hinge solve: b3-back hinge (as author-dumbbell-romanian-deadlift.js) without the dumbbells.
const F = require('./families/b7-29');
const { L, r1, clone, H } = F;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');

const meta = F.meta({
  id: 'bodyweight-standing-romanian-deadlift', name: 'Bodyweight Standing Romanian Deadlift', url: '',
  aliases: ['Bodyweight RDL', 'Hip hinge drill', 'Unloaded Romanian deadlift'],
  bodyPart: 'Hips (glutes)', secondary: ['Thighs (hamstrings)', 'Lower back (erector spinae)'], equipment: ['Body weight'],
  difficulty: 'Beginner', mechanics: 'Compound (hip hinge)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['glute_max*', 'hamstrings*'], synergist: ['spinal_extensors*', 'adductors*'], stabilizer: ['core', 'quads*', 'calves*'], lengthened: ['hamstrings*'] },
  notes: { 'glute_max*': 'Extend the hips to stand back up (Lee 2018 on the Romanian deadlift).', 'hamstrings*': 'Lengthen under control as the hips go back and help extend the hips (Lee 2018).', 'spinal_extensors*': 'Hold the spine neutral through the hinge.', 'adductors*': 'Adductor magnus assists hip extension.', core: 'Braces the trunk.', 'quads*': 'Hold the soft knee angle.', 'calves*': 'Keep the weight balanced over the mid-foot.' },
  breathing: ['Breathe in as you hinge down, breathe out as you stand.', 'About 2 s down, 1.3 s up'],
  rx: ['2-3', '10-15', '2-0.3-1.3 (down, pause, up)', '2-3 times a week', 'Slower lowering, then a dumbbell or kettlebell (Romanian deadlift)'],
  phases: [['setup', 'Stand tall', 0, 0.8, 'natural', 0.2, 'Feet hip width, knees soft, arms long with the hands on the front of the thighs.'],
    ['hinge', 'Hinge', 0.8, 3.0, 'inhale', 0.7, 'Push the hips back and let the hands slide down the legs; back flat, knees stay soft.'],
    ['bottom', 'Stretch', 3.0, 3.3, 'hold', 0.8, 'Stop when the hamstrings are long and the back is still flat, hands about at the shins.'],
    ['stand', 'Stand up', 3.3, 4.6, 'exhale', 1, 'Drive the hips forward and stand tall, squeezing the glutes.'],
    ['reset', 'Reset', 4.6, 6.0, 'natural', 0.2, 'Stand tall without leaning back; repeat.']],
  mistakes: [['Rounding the back to reach lower', 'Stop where the back stays flat; depth comes from the hips.'], ['Squatting the knees forward', 'Keep the shins near vertical; the hips go back.'], ['Leaning back at the top', 'Finish tall with the glutes, not the low back.']],
  kin: [['Hip flexion', 'About 90-100 degrees at the bottom (clinical opinion; Romanian deadlift, Lee 2018)', ['lee2018']], ['Knee flexion', 'Soft, about 15-25 degrees (clinical opinion)'], ['Lumbar motion', 'Neutral spine throughout (clinical opinion)'], ['Tempo', 'About 2 s down, 1-1.5 s up (clinical opinion)']],
  sources: ['lee2018'],
  safety: { cautions: ['Low back pain: reduce the depth.'], modify: ['Hands on the hips if sliding the hands confuses the hinge.'], regressions: ['Hip hinge with a dowel along the back.', 'Smaller range.'], progressions: ['Dumbbell or kettlebell Romanian deadlift.', 'Single-leg Romanian deadlift.'] },
  camera: 'side', planted: ['leg_r', 'leg_l'], props: [],
});

const FAM = makeFamily({ toe: 6, half: 10 });
const DSZ = { length: 32, diameter: 12 };
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const PITCH = -78, KNEE_TOP = 6, KNEE = 22;
function at(f) {
  const g = f * f * (3 - 2 * f) * 0.35 + f * 0.65;
  const p = B.hinge(FAM, {
    pitch: r1(PITCH * g), knee: r1(KNEE_TOP + (KNEE - KNEE_TOP) * Math.min(1, f / 0.35)), feet, spine: { l5: r1(-3 * g), t12: 0, t6: r1(1 * g) },
    sc: { protract: r1(2 - 4 * g), elevate: -2 }, size: DSZ, kg: 0.5, midfoot: 5,
    arms: (q0) => { const q = B.hangToLegs(q0, FAM, { mode: 'front', size: DSZ, clear: 2.5 }); delete q.__handle; B.mirrorArm(q); q.ch.sc_l = clone(q.ch.sc_r); return q; },
  }).pose;
  return p;
}
const poses = {};
const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1];
FS.forEach((f, i) => { poses[`h${i}`] = at(f); });
poses.settle = at(0.985);
const T0 = 0.8, T1 = 3.0, T2 = 3.3, T3 = 4.6, D = 6.0, N = FS.length - 1;
const kf = [['h0', 0]];
FS.forEach((f, i) => kf.push([`h${i}`, T0 + (T1 - T0) * f]));
kf.push(['settle', T1 + 0.15], [`h${N}`, T2]);
for (let i = N - 1; i >= 0; i--) kf.push([`h${i}`, T2 + (T3 - T2) * (1 - FS[i])]);
kf.push(['h0', D]);
const ex = H.module_(meta, FAM.contacts, poses, F.keys(kf));
const rep = F.CA.scan(ex);
const Wt = L.fk(poses.h0, FAM.contacts), Wb = L.fk(poses[`h${N}`], FAM.contacts);
const set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(poses.h0.ch.hip_r.flex)}°`); set('Hip flexion', 'peak', `≈${Math.round(poses[`h${N}`].ch.hip_r.flex)}°, trunk ≈${Math.round(90 - B.trunkLean(Wb))}° above horizontal; hands at ${r1(Wb.wrist_r.p[1])} cm (shins)`);
set('Knee flexion', 'setup', `≈${Math.round(B.kneeOf(Wt, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(B.kneeOf(Wb, 'r'))}°`);
set('Lumbar motion', 'setup', 'Neutral'); set('Lumbar motion', 'peak', `Spine channels ${poses[`h${N}`].ch.spine_l5.flex}°/${poses[`h${N}`].ch.spine_t12.flex}°/${poses[`h${N}`].ch.spine_t6.flex}° (L5/T12/T6): neutral`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '2.2 s down, 0.3 s pause, 1.3 s up, 1.4 s reset');
F.finish(ex, rep);
