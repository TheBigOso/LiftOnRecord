// Dumbbell Goblet Sumo Squat: one dumbbell held upright against the chest,
// both hands cupping the top plate, elbows down; wide stance (ankle centres 60 cm) with the toes turned out 30 degrees.
// 2 s down to thighs about parallel with the knees pushed out over the toes and the trunk fairly upright, short pause,
// 1.2 s up. Both feet planted. Bilateral. Built on author-dumbbell-goblet-squat.js with the sumo stance of
// author-dumbbell-sumo-squat.js.
const L = require('./lib');
const { r1 } = L;
const F = require('./families/squat');
const B = require('./families/b3-legs');
const H = require('./families/b7-15');

const m = H.meta({
  id: 'dumbbell-goblet-sumo-squat', name: 'Dumbbell Goblet Sumo Squat', url: '',
  aliases: ['Goblet sumo squat', 'Wide-stance goblet squat', 'Goblet plie squat'],
  bodyPart: 'Thighs (quadriceps, adductors)', secondary: ['Hips (glutes)', 'Core', 'Upper back'], equipment: ['Dumbbell (one)'], difficulty: 'Beginner',
  mechanics: 'Compound (hip, knee and ankle)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['quads*', 'adductors*', 'glute_max*'], synergist: ['hamstrings*', 'glute_med*', 'calves*'], stabilizer: ['core', 'spinal_extensors*', 'upper_traps*', 'ant_deltoid*', 'biceps*'], lengthened: ['adductors*'] },
  notes: { quads: 'Knee extensors lower and drive the squat (clinical opinion; Lorenzetti 2018 for stance width).', adductors: 'The wide, turned-out stance loads the adductors more as the knees track out over the toes (clinical opinion; Lorenzetti 2018).',
    glute_max: 'Hip extensor, hardest out of the bottom (clinical opinion).', core: 'Braces the trunk against the load held in front (clinical opinion).' },
  breathing: ['Breathe in and brace at the top, lower; breathe out as you stand.', 'About 2 s down, short pause, about 1.2 s up'],
  rx: ['3', '10-15', '2-1-1-0', '2-3 times a week', 'Heavier dumbbell, a 2 s pause at the bottom, then a deficit sumo squat. Pick a load that leaves 2-3 reps in reserve.'],
  phases: [['setup', 'Wide stance, dumbbell at the chest', 0, 0.8, 'natural', 0.15, 'Feet wide, toes turned out, hold one dumbbell upright at the chest with both hands under the top plate.'],
    ['lower', 'Sit down between the heels', 0.8, 2.8, 'inhale', 0.7, 'Breathe in, brace, push the knees out over the toes and sit straight down, chest tall.'],
    ['bottom', 'Bottom: thighs about parallel', 2.8, 3.2, 'hold', 0.75, 'Thighs about parallel, knees over the toes, elbows inside the knees, heels down.'],
    ['rise', 'Drive up', 3.2, 4.4, 'exhale', 1, 'Push the floor apart, squeeze the glutes and stand tall; breathe out near the top.'],
    ['reset', 'Stand, reset', 4.4, 6.0, 'natural', 0.15, 'Stand tall and reset the brace.']],
  mistakes: [['Knees caving inward', 'Push the knees out so they track over the turned-out toes.'], ['Leaning forward and letting the dumbbell drift', 'Keep the dumbbell on the sternum and the chest tall.'],
    ['Heels lifting', 'Sit between the heels; narrow the stance slightly if the hips are tight.'], ['Toes pointing forward with a wide stance', 'Turn the toes out about as far as the knees go.']],
  kin: [['Stance width', 'Wider than the shoulders, toes out about 30-45 degrees (common coaching; Lorenzetti 2018 compared stance widths and foot angles)', ['lorenzetti2018']],
    ['Knee flexion', 'About 90-110 degrees with the thighs near parallel (clinical opinion)', []], ['Trunk inclination', 'Fairly upright: the load is in front and the wide stance lets the hips sit between the feet (Straub 2024)', ['straub2024']],
    ['Dumbbell', 'Held upright at the sternum, elbows down (common coaching)', []], ['Tempo', 'About 2 s down, about 1 s up (clinical opinion)', []]],
  sources: ['lorenzetti2018', 'straub2024', 'collins2021'],
  safety: { modify: ['Hip or groin discomfort: narrow the stance a little and squat shallower.'], regressions: ['Bodyweight sumo squat.', 'Goblet squat to a box.'], progressions: ['Heavier dumbbell.', 'Pause at the bottom.', 'Sumo squat from a deficit.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' }, front: { yaw: 90, pitch: 8, label: 'Front' } },
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.8, to: 2.8, label: 'Sit down between the heels' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [90, 115], label: 'Knees about 100 at parallel' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'kneeFlexion',
});

const STANCE = 30, TOE = 30, OFF = B.GOBLET_OFFSET;
const armsFn = (p, f) => B.gobletArms(p, { at: [25, 6 - 2 * f, 5.4], elbow: [14, -16, 17 + 2 * f], tilt: 0.45 });
const { ex: ex0, report: r, contacts, poses } = F.author({
  stance: STANCE, toe: TOE, kneeTop: 4, kneeBottom: 104, pitchBottom: -26, backBottom: -14, kneeOut: 1,
  spine: { l5: -4, t12: -2, t6: 1 }, arms: 'none', armsFn, lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.3, pose: 'l25' }, { t: 1.8, pose: 'l50' }, { t: 2.3, pose: 'l75' }, { t: 2.8, pose: 'bottom' },
    { t: 3.0, pose: 'bottomSettle' }, { t: 3.2, pose: 'bottom' }, { t: 3.8, pose: 'rise50' }, { t: 4.4, pose: 'stand' }, { t: 6, pose: 'stand' }],
}, m);
const ex = H.assemble(m, { contacts, poses, keyframes: ex0.keyframes, props: [B.heldProp('r', 'goblet', OFF)] });
const db = B.dbLoop(ex, [{ side: 'r', grip: 'goblet', offset: OFF }], ['chest', 'pecs', 'abdomen', 'ribcage', 'thigh', 'quad', 'head', 'jaw']);
const Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.stand, contacts);
const elbowGap = r1(Math.min(Wb.knee_r.p[2] - Wb.elbow_r.p[2], -Wb.knee_l.p[2] + Wb.elbow_l.p[2]));
H.kin(ex, {
  'Stance width': [`${2 * STANCE} cm between ankle centres (≈${(2 * STANCE / F.SHOULDER_W).toFixed(1)}x shoulder width), toes out ${TOE}°`, 'Unchanged'],
  'Knee flexion': [`≈${Math.round(F.kneeOf(Wt, 'r'))}°`, `≈${r.knee[1]}°`],
  'Trunk inclination': [`≈${Math.round(r.trunkTop)}°`, `≈${Math.round(r.trunkBottom)}° forward`],
  Dumbbell: ['Upright at the sternum, hands cupping the top plate', `Clear of the chest and thighs (≥${db.dbClear} cm); elbows ${elbowGap} cm inside the knee joint centres`],
  Tempo: ['Stand 0.8 s', '2.0 s down, 0.4 s pause, 1.2 s up, 1.6 s reset'],
});
H.finish(ex, m, { pad: 6, extra: db, fails: db.dbFloor < 0 || db.dbClear < -0.5 ? ['dumbbell through the body or floor'] : [] });
