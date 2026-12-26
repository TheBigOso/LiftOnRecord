// Weighted Plate Overhead March:
// standing tall with a weight plate locked out overhead (hands on the rim at 3
// and 9 o'clock, arms by the ears). March in place: drive the right knee up to about hip height, pause, set the foot
// down, then the left (the player mirrors the authored right side). The trunk stays tall and the plate stays over the
// shoulders. Built on lunge.js through build/families/b7-33.js lungeSpecs (the right high-knee keys, standing on the
// left foot); both arms solved onto the rim in the trunk frame (constant grip width). Plate drawn by
// src/gear/b7-33-heavy.js (plateface).
const F8 = require('./families/b8-51');
const { L, r1, clone, H33 } = F8;
const { makeFamily } = require('./families/lunge');
const ID = 'weighted-plate-overhead-march';
const m = F8.meta({
  id: ID, name: 'Weighted Plate Overhead March', url: '',
  aliases: ['Overhead plate march', 'Plate overhead high-knee march', 'Overhead marching with a plate'],
  bodyPart: 'Thighs', secondary: ['Hips (hip flexors)', 'Shoulders', 'Core'], equipment: ['Weight plate'], difficulty: 'Beginner',
  mechanics: 'Compound (hip flexion; isometric overhead hold)', plane: 'Sagittal', laterality: 'Unilateral, alternating', side: 'right',
  load: 'Choose a plate you can hold locked out overhead for the whole set; the load is user-chosen.',
  muscles: { target: ['iliopsoas*', 'rectus_femoris*'], synergist: ['ant_deltoid*', 'lat_deltoid*', 'triceps*', 'core'], stabilizer: ['glute_med*', 'calves*', 'upper_traps*', 'serratus*', 'spinal_extensors*'] },
  notes: { iliopsoas: 'Drives the knee up to hip height (clinical opinion).', rectus_femoris: 'Helps flex the hip as the knee rises.', glute_med: 'Holds the pelvis level on the standing leg.',
    core: 'Resists the overhead load and the lifted leg pulling the trunk out of line.', upper_traps: 'With serratus anterior, keep the shoulder blades rotated up under the plate.' },
  breathing: ['Breathe steadily; exhale as each knee comes up.', 'About 0.9 s up, short pause, 0.8 s down per leg'],
  rx: ['2-4', '10-20 per leg (or 30-45 s)', 'Controlled march', '2-3 times a week', 'Heavier plate or a longer set. The load is user-chosen.'],
  phases: [['setup', 'Plate overhead', 0, 0.6, 'natural', 0.25, 'Stand tall, plate locked out overhead, ribs down.'],
    ['up', 'Knee up', 0.6, 1.5, 'exhale', 0.95, 'Drive the right knee up to hip height, the trunk tall.'],
    ['hold', 'Pause', 1.5, 1.9, 'natural', 1, 'Pause briefly; keep the plate over the shoulders.'],
    ['down', 'Foot down', 1.9, 2.7, 'inhale', 0.5, 'Set the foot down softly.'],
    ['reset', 'Switch', 2.7, 3.2, 'natural', 0.25, 'Stand tall and march the other knee up.']],
  mistakes: [['Leaning back as the knee comes up', 'Brace and stay tall; lift only as high as you can stay upright.'], ['Plate drifting forward', 'Keep the arms by the ears.'], ['Elbows bending', 'Lock the elbows; use a lighter plate.'], ['Hip of the standing leg dropping', 'Stand tall through the standing hip.']],
  kin: [['Knee height', 'Thigh to about level (common coaching)', []], ['Plate', 'Locked out over the shoulders (common coaching)', []], ['Trunk inclination', 'Upright under an overhead load (Aspe 2014)', ['aspe2014']], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['aspe2014'],
  safety: { cautions: ['Shoulder pain overhead: hold the plate at the chest instead.'], modify: ['Balance concerns: lower knee height, or march beside a wall.'], regressions: ['Bodyweight march.', 'Plate held at the chest.'], progressions: ['Heavier plate.', 'Slower march with a longer pause.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 12, label: '3/4' } },
  planted: ['leg_l'], still: ['ankle_l'], measure: 'hipFlexion',
});
const F = makeFamily({ toe: 6, half: 9 });
const { S } = H33.lungeSpecs(F);
const P = F8.plateArms({ D: 38, contacts: F.contacts });
const OV = (s) => P.solve(F.pose(clone(s)), 6, 55, { mode: 'over', sc: { protract: 4, elevate: 14 } });
const poses = {};
for (const n of ['stand', 'knee50', 'knee', 'kneeHold', 'kneeDown', 'preLand']) poses[n] = OV(S[n]);
const keyframes = [['stand', 0], ['stand', 0.6], ['knee50', 1.05], ['knee', 1.5], ['kneeHold', 1.9], ['kneeDown', 2.35], ['preLand', 2.6], ['stand', 2.75], ['stand', 3.2]].map(([pose, t]) => ({ t, pose }));
H33.clampLimits(poses);
const ex = H33.assemble(m, { contacts: F.contacts, poses, keyframes, props: [P.prop()] });
const Wk = F.fk(poses.kneeHold), Ws = F.fk(poses.stand);
H33.kin(ex, {
  'Knee height': ['Both feet down', `Hip ${H33.deg(poses.kneeHold.ch.hip_r.flex)}, knee ${r1(Wk.knee_r.p[1])} cm high (hip ${r1(Wk.hip_r.p[1])} cm)`],
  Plate: [`38 cm plate, elbows ${H33.deg(poses.stand.ch.elbow_r.flex)} bent`, 'Held over the shoulders throughout'],
  'Trunk inclination': [H33.deg(F.trunkLean(Ws)), `${H33.deg(F.trunkLean(Wk))} with the knee up`],
  Tempo: ['Stand 0.6 s', '0.9 s up, 0.4 s pause, 0.85 s down'],
});
F8.done(ex, m, { probe: P.probe.fn, fails: () => { const f = P.probe.fails(); if (P.worst > 1) f.push(`hands off the rim ${P.worst}`); return f; } });
console.log('  plate', JSON.stringify(P.probe.summary()), 'worst', P.worst, JSON.stringify(F.report(ex)));
