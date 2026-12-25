// Bodyweight Pulse Goblet Squat:
// a goblet-style squat without a weight: hands clasped in front of the chest as if holding a dumbbell, elbows down,
// feet a little wider than the shoulders with the toes out. Squat to thighs about parallel, then three small pulses
// (up about a quarter of the range and back down), then stand. Both feet planted. Bilateral. Built on the squat family
// (squat.js) with the goblet arm solve of build/families/b3-legs.js (b7-33 claspArms).
const L = require('./lib');
const F = require('./families/squat');
const H = require('./families/b7-33');

const m = H.meta({
  id: 'bodyweight-pulse-goblet-squat', name: 'Bodyweight Pulse Goblet Squat', url: '',
  aliases: ['Pulse squat', 'Goblet pulse squat (no weight)', 'Squat pulses with hands clasped'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Core'], equipment: ['Body weight'], difficulty: 'Beginner',
  mechanics: 'Compound (hip, knee and ankle)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'hamstrings*', 'calves*'], stabilizer: ['core', 'spinal_extensors*', 'glute_med*'] },
  notes: { quads: 'Stay under tension in the bottom range: the pulses keep the knees deeply bent, where quadriceps demand is high (Straub 2024).', glute_max: 'Works through the deep hip flexion of the pulses.',
    adductors: 'Assist hip extension out of the deep squat with the wider stance (Paoli 2009).', core: 'Keeps the trunk tall with the hands at the chest.' },
  breathing: ['Inhale on the way down, short breaths through the pulses, exhale as you stand.', 'About 1.6 s down, three 0.7 s pulses, about 1.2 s up'],
  rx: ['2-3', '8-12 reps (3 pulses each)', 'Controlled down, small quick pulses', '2-3 times a week', 'Hold a dumbbell (goblet pulse squat)'],
  phases: [['setup', 'Stand, hands at the chest', 0, 0.8, 'natural', 0.12, 'Feet a little wider than the shoulders, toes out, hands clasped at the chest, elbows down.'],
    ['lower', 'Squat down', 0.8, 2.4, 'inhale', 0.6, 'Sit down between the heels until the thighs are about parallel.'],
    ['pulse', 'Pulse x3', 2.4, 4.5, 'natural', 0.85, 'Rise a few centimetres and sink back down, three times; stay low.'],
    ['rise', 'Stand up', 4.5, 5.7, 'exhale', 0.7, 'Drive through the whole foot and stand tall.'],
    ['reset', 'Reset', 5.7, 6.3, 'natural', 0.12, 'Stand tall and reset.']],
  mistakes: [['Pulses too big (standing up)', 'Keep the pulses to the bottom quarter of the range.'], ['Heels lifting', 'Keep the weight over the mid-foot.'],
    ['Knees caving inward', 'Push the knees out over the toes.'], ['Elbows flaring and chest dropping', 'Keep the elbows down and the chest tall.']],
  kin: [['Stance width', 'A little wider than the shoulders, toes out 15-30 degrees (Lorenzetti 2018)', ['lorenzetti2018']], ['Knee flexion', 'Thighs about parallel at the bottom (Straub 2024)', ['straub2024']],
    ['Pulse range', 'Bottom quarter of the squat (common coaching)', []], ['Trunk inclination', 'Upright with the counterweight in front (common coaching)', []], ['Tempo', 'Controlled down, quick pulses (clinical opinion)', []]],
  sources: ['straub2024', 'lorenzetti2018', 'paoli2009'],
  safety: { modify: ['Knee pain: pulse higher in the range.'], regressions: ['Bodyweight squat without pulses.', 'Box squat.'], progressions: ['Hold a dumbbell.', 'Add a pause after the pulses.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [90, 115], label: 'Thighs about parallel' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'kneeFlexion',
});
const STANCE = 22;
const { ex: ex0, report: r, contacts, poses } = F.author({
  stance: STANCE, toe: 20, kneeTop: 3, kneeBottom: 110, pitchBottom: -30, backBottom: -16, kneeOut: 1.5,
  spine: { l5: -2, t12: -1, t6: 1 }, armsFn: (p) => H.claspArms(p), lead: 1.5, settle: 0.3,
  depths: { stand: 0, l33: 0.33, l66: 0.66, bottom: 1, pulse: 0.8, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.35, pose: 'l33' }, { t: 1.9, pose: 'l66' }, { t: 2.4, pose: 'bottom' },
    { t: 2.75, pose: 'pulse' }, { t: 3.1, pose: 'bottom' }, { t: 3.45, pose: 'pulse' }, { t: 3.8, pose: 'bottom' }, { t: 4.15, pose: 'pulse' }, { t: 4.5, pose: 'bottom' },
    { t: 5.1, pose: 'rise50' }, { t: 5.7, pose: 'stand' }, { t: 6.3, pose: 'stand' }],
}, m);
const ex = H.assemble(m, { contacts, poses, keyframes: ex0.keyframes, props: [] });
const Wp = L.fk(poses.pulse, contacts);
H.kin(ex, {
  'Stance width': [`${2 * STANCE} cm between ankle centres, toes out 20°`, 'Unchanged'],
  'Knee flexion': [H.deg(F.kneeOf(r.Wt, 'r')), `${H.deg(r.knee[1])} at the bottom`],
  'Pulse range': ['–', `Between ${H.deg(r.knee[1])} and ${H.deg(F.kneeOf(Wp, 'r'))} of knee flexion, three times`],
  'Trunk inclination': [H.deg(r.trunkTop), `${H.deg(r.trunkBottom)} forward`],
  Tempo: ['Stand 0.8 s', '1.6 s down, three 0.7 s pulses, 1.2 s up, 0.6 s reset'],
});
H.finish(ex, m, { pad: 5 });
