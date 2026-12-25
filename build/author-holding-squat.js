// Holding Squat: a bodyweight
// squat with an isometric hold at the bottom. Feet about shoulder width, toes out 15 degrees, arms reaching forward at
// shoulder height as a counterbalance; 2 s down to thighs about parallel, hold 4 s (breathing), 1.2 s up. Both feet
// planted. Bilateral. Built on the squat family (squat.js) as author-bodyweight-squat.js.
const L = require('./lib');
const F = require('./families/squat');
const H = require('./families/b7-33');

const m = H.meta({
  id: 'holding-squat', name: 'Holding Squat', url: '',
  aliases: ['Squat hold', 'Isometric bodyweight squat', 'Paused bodyweight squat'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Core'], equipment: ['Body weight'], difficulty: 'Beginner',
  mechanics: 'Compound (hip, knee and ankle; isometric hold)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'hamstrings*', 'calves*'], stabilizer: ['core', 'spinal_extensors*', 'glute_med*', 'ant_deltoid*'] },
  notes: { quads: 'Hold the knees bent against body weight; quadriceps activity is high near 90 degrees of knee flexion in isometric squats (isosquat 2016).', glute_max: 'Holds the hips flexed at the bottom.',
    spinal_extensors: 'Keep the back flat with the trunk inclined.', ant_deltoid: 'Hold the arms out in front as a counterbalance.' },
  breathing: ['Inhale on the way down, keep breathing steadily through the hold, exhale on the way up.', 'About 2 s down, 4 s hold (build to 20-30 s), 1.2 s up'],
  rx: ['3', '5-8 reps with a 4-10 s hold, or 2-3 holds of 20-30 s', 'Isometric at the bottom', '2-3 times a week', 'Longer holds, then hold a dumbbell (goblet)'],
  phases: [['setup', 'Stand, arms forward', 0, 0.8, 'natural', 0.12, 'Feet about shoulder width, toes slightly out, arms forward at shoulder height.'],
    ['lower', 'Squat down', 0.8, 2.8, 'inhale', 0.6, 'Sit the hips back and down until the thighs are about parallel.'],
    ['hold', 'Hold, keep breathing', 2.8, 6.8, 'natural', 0.85, 'Hold the bottom: chest up, knees over the toes, heels down; keep breathing.'],
    ['rise', 'Stand up', 6.8, 8.0, 'exhale', 0.7, 'Drive through the whole foot and stand tall.'],
    ['reset', 'Reset', 8.0, 8.6, 'natural', 0.12, 'Stand tall and reset.']],
  mistakes: [['Heels lifting in the hold', 'Sit back a little and keep the weight over the mid-foot.'], ['Knees caving inward', 'Push the knees out over the 2nd-3rd toe.'],
    ['Holding the breath', 'Keep breathing through the hold.'], ['Rounding the low back', 'Hold a little higher with the chest up.']],
  kin: [['Stance width', 'About shoulder width, toes out 10-30 degrees (Lorenzetti 2018)', ['lorenzetti2018']], ['Knee flexion', 'Thighs about parallel, near 90-110 degrees (isosquat 2016 tested 90 degrees)', ['isosquat2016']],
    ['Hip flexion', 'Matches the trunk lean (Straub 2024)', ['straub2024']], ['Trunk inclination', 'Forward lean similar to the shin angle (Straub 2024)', ['straub2024']], ['Tempo', '2 s down, hold, 1-2 s up (clinical opinion)', []]],
  sources: ['isosquat2016', 'straub2024', 'lorenzetti2018'],
  safety: { modify: ['Knee pain: hold higher (less knee bend).'], regressions: ['Bodyweight squat to a box.', 'Wall squat hold.'], progressions: ['Longer holds.', 'Goblet squat hold.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [90, 115], label: 'Thighs about parallel' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'kneeFlexion',
});
const STANCE = 18.5;
const { ex: ex0, report: r, contacts, poses } = F.author({
  stance: STANCE, toe: 15, kneeTop: 3, kneeBottom: 108, pitchBottom: -36, backBottom: -19, kneeOut: 1,
  spine: { l5: -3, t12: -2, t6: 1 }, arms: 'forward', lead: 1.5, settle: 0.4,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.3, pose: 'l25' }, { t: 1.8, pose: 'l50' }, { t: 2.3, pose: 'l75' }, { t: 2.8, pose: 'bottom' },
    { t: 3.8, pose: 'bottomSettle' }, { t: 4.8, pose: 'bottom' }, { t: 5.8, pose: 'bottomSettle' }, { t: 6.8, pose: 'bottom' }, { t: 7.4, pose: 'rise50' }, { t: 8.0, pose: 'stand' }, { t: 8.6, pose: 'stand' }],
}, m);
const ex = H.assemble(m, { contacts, poses, keyframes: ex0.keyframes, props: [] });
H.kin(ex, {
  'Stance width': [`${2 * STANCE} cm between ankle centres, toes out 15°`, 'Unchanged'],
  'Knee flexion': [H.deg(F.kneeOf(r.Wt, 'r')), `${H.deg(r.knee[1])} held 4 s`],
  'Hip flexion': [H.deg(r.hipTop), `${H.deg(r.hipBottom)} (joint channel)`],
  'Trunk inclination': [H.deg(r.trunkTop), `${H.deg(r.trunkBottom)} forward`],
  Tempo: ['Stand 0.8 s', '2.0 s down, 4.0 s hold, 1.2 s up, 0.6 s reset'],
});
H.finish(ex, m, { pad: 5 });
