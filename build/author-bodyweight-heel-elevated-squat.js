// Bodyweight Heel Elevated Squat:
// both heels on a low block (feet pitched about 15 degrees heel-up, the balls of the feet on the floor), feet about hip
// width, toes out 10 degrees, hands clasped in front of the chest. The raised heels let the knees travel well forward over
// the toes with an upright trunk, so the squat goes deep (knees about 120 degrees). 2 s down, short pause, 1.2 s up. Both
// feet planted. Bilateral. Built on build/families/b6-01.js heelSquat (as author-barbell-elevated-heel-squat.js, which sizes
// the block to the heels) with the hands-at-chest arm solve of b7-33 claspArms.
const L = require('./lib');
const { r1 } = L;
const F = require('./families/b6-01');
const H = require('./families/b7-33');

const m = H.meta({
  id: 'bodyweight-heel-elevated-squat', name: 'Bodyweight Heel Elevated Squat', url: '',
  aliases: ['Heels-elevated air squat', 'Elevated heel squat (bodyweight)', 'Quad-focused squat on a wedge'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Core'], equipment: ['Body weight', 'Heel block or plate'], difficulty: 'Beginner',
  mechanics: 'Compound (hip, knee and ankle)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['quads*'], synergist: ['glute_max*', 'adductors*', 'calves*'], stabilizer: ['core', 'spinal_extensors*', 'hamstrings*'] },
  notes: { quads: 'Raised heels let the knees travel forward with an upright trunk, shifting work toward the knee extensors (Straub 2024).', glute_max: 'Extends the hips out of the deep squat.',
    calves: 'Steady the shins with the heels up on the block.', core: 'Keeps the trunk upright.' },
  breathing: ['Inhale on the way down, exhale on the way up.', 'About 2 s down, 0.4 s pause, 1.2 s up'],
  rx: ['2-3', '12-20', 'Controlled: 2 s down, 1 s up', '2-3 times a week', 'Pause at the bottom, then hold a dumbbell (goblet)'],
  phases: [['setup', 'Heels on the block', 0, 0.8, 'natural', 0.12, 'Heels on the block, balls of the feet on the floor, hands clasped at the chest.'],
    ['lower', 'Squat down', 0.8, 2.8, 'inhale', 0.6, 'Sink straight down, knees travelling forward over the toes, chest tall.'],
    ['bottom', 'Pause', 2.8, 3.2, 'natural', 0.7, 'Deep squat, heels on the block.'],
    ['rise', 'Stand up', 3.2, 4.4, 'exhale', 0.7, 'Drive through the whole foot and stand tall.'],
    ['reset', 'Reset', 4.4, 6.0, 'natural', 0.12, 'Stand tall and reset.']],
  mistakes: [['Heels slipping off the block', 'Set the heels fully on it with the balls of the feet on the floor.'], ['Knees caving inward', 'Keep the knees over the 2nd-3rd toe.'],
    ['Trunk folding forward', 'Stay tall; the raised heels allow an upright trunk.'], ['Bouncing out of the bottom', 'Pause briefly and stand up under control.']],
  kin: [['Heel block', 'A low wedge or plate under the heels (common coaching)', []], ['Stance width', 'About hip width, toes slightly out (Lorenzetti 2018)', ['lorenzetti2018']],
    ['Knee flexion', 'Deep, knees past the toes (Straub 2024)', ['straub2024']], ['Hip flexion', 'Less than in a flat-footed squat at the same depth (Straub 2024)', ['straub2024']],
    ['Trunk inclination', 'More upright than a flat-footed squat (Straub 2024)', ['straub2024']], ['Tempo', '2 s down, 1 s up (clinical opinion)', []]],
  sources: ['straub2024', 'lorenzetti2018'],
  safety: { modify: ['Knee pain: squat to a shallower depth.'], regressions: ['Box squat.', 'Shallower range.'], progressions: ['Goblet heel-elevated squat.', 'Pause at the bottom.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [110, 130], label: 'Deep knees' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'kneeFlexion',
});
const STANCE = 13, TOE = 10, HEEL = 15;
const { ex: ex0, report: r, contacts, poses, block, Wt, Wb } = F.heelSquat({
  stance: STANCE, toe: TOE, heel: HEEL, ballX: 0.5, kneeTop: 3, kneeBottom: +(process.env.KB ?? 120), pitchBottom: -20, backBottom: -20, kneeOut: 0.5,
  spine: { l5: 6, t12: 2, t6: 0 }, armsFn: (p) => H.claspArms(p), lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.3, pose: 'l25' }, { t: 1.8, pose: 'l50' }, { t: 2.3, pose: 'l75' }, { t: 2.8, pose: 'bottom' },
    { t: 3.0, pose: 'bottomSettle' }, { t: 3.2, pose: 'bottom' }, { t: 3.8, pose: 'rise50' }, { t: 4.4, pose: 'stand' }, { t: 6, pose: 'stand' }],
}, m);
const ex = H.assemble(m, { contacts, poses, keyframes: ex0.keyframes, props: [block] });
H.kin(ex, {
  'Heel block': [`${block.size[1]} cm block under the heels, feet ${HEEL}° heel-up`, `Unchanged; peak ankle dorsiflexion ${H.deg(r.dorsi)} relative to the foot`],
  'Stance width': [`${2 * STANCE} cm between ankle centres, toes out ${TOE}°`, 'Unchanged'],
  'Knee flexion': [H.deg(F.kneeOf(Wt, 'r')), `${H.deg(r.knee[1])}; knees ${r1(Wb.knee_r.p[0] - Wb.toe_r.p[0])} cm past the toe joints`],
  'Hip flexion': [H.deg(r.hipTop), `${H.deg(r.hipBottom)} (joint channel)`],
  'Trunk inclination': [H.deg(r.trunkTop), `${H.deg(r.trunkBottom)} forward`],
  Tempo: ['Stand 0.8 s', '2.0 s down, 0.4 s pause, 1.2 s up, 1.6 s reset'],
});
H.finish(ex, m, { pad: 5, extra: { blockGap: r.blockGap, dorsi: r.dorsi, hip: r.hipBottom }, fails: r.hipBottom > 139.5 ? ['hip flexion at the limit'] : [] });
