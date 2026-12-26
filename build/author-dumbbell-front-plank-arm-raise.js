// Dumbbell Front Plank Arm Raise:
// high plank with each hand gripping a hex dumbbell resting on the floor under the shoulder, feet wider than the hips. Lift
// the right dumbbell and raise it straight forward to about shoulder height (arm long, neutral grip, thumb up) while the left
// hand presses its dumbbell into the floor, lower it back down, re-brace, then the left. The plank is held still; each hand
// is planted while its dumbbell is on the floor. Alternating (bilateral loop). Family b8-18-plank.js.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/b7-15');
const { plankRaise } = require('./families/b8-18-plank');
const { GV } = require('./families/b8-18');
const m = H.meta({
  id: 'dumbbell-front-plank-arm-raise', name: 'Dumbbell Front Plank Arm Raise', url: GV(17595, 'dumbbell-front-plank-arm-raise'),
  aliases: ['Plank dumbbell front raise', 'High plank front raise', 'Dumbbell plank reach'],
  bodyPart: 'Waist (core, anti-rotation)', secondary: ['Shoulders (front deltoid)', 'Chest and triceps (support arm)'], equipment: ['Dumbbell (two, hex)'], difficulty: 'Advanced',
  mechanics: 'Compound (isometric plank with a front raise)', plane: 'Sagittal', laterality: 'Alternating', side: 'bilateral',
  muscles: { target: ['core', 'obliques*', 'ant_deltoid*'], synergist: ['lat_deltoid*', 'upper_traps*', 'serratus*'], stabilizer: ['pec*', 'triceps*', 'infraspinatus*', 'quads*', 'glute_max*', 'glute_med*'] },
  notes: { core: 'Resists the trunk rotating and the hips dropping while one arm is off the floor (clinical opinion; Schoenfeld 2014 on plank variations).', obliques: 'Anti-rotation work (clinical opinion).',
    ant_deltoid: 'Flexes the shoulder to raise the arm forward (Coratella 2020 on front raises).', serratus: 'Keeps the shoulder blades on the ribs, both arms (clinical opinion).' },
  breathing: ['Breathe out as you raise, in as you lower; keep the brace.', 'About 1 s up, 1 s down per side'],
  rx: ['3', '6-10 each side', '1-1-1-0', '2 times a week', 'Light dumbbell for the raise; progress the hold time and a narrower stance first. Hex dumbbells only.'],
  phases: [['setup', 'Plank on the dumbbells', 0, 0.8, 'natural', 0.3, 'High plank, hands on the dumbbell handles under the shoulders, feet wide, body in one line.'],
    ['rowR', 'Raise right forward', 0.8, 1.8, 'exhale', 0.85, 'Press the left hand down and raise the right dumbbell straight forward to about shoulder height, thumb up.'],
    ['topR', 'Hold', 1.8, 2.1, 'hold', 0.95, 'Arm long in front, hips square to the floor.'],
    ['lowerR', 'Lower right', 2.1, 3.1, 'inhale', 0.6, 'Lower and set the dumbbell down under the shoulder.'],
    ['switch', 'Re-brace', 3.1, 3.6, 'natural', 0.35, 'Both hands down, re-brace.'],
    ['rowL', 'Raise left forward', 3.6, 4.6, 'exhale', 0.85, 'Press the right hand down and raise the left dumbbell straight forward.'],
    ['topL', 'Hold', 4.6, 4.9, 'hold', 0.95, 'Arm long, hips square.'],
    ['lowerL', 'Lower left', 4.9, 5.9, 'inhale', 0.6, 'Lower and set the dumbbell down.'],
    ['reset', 'Reset', 5.9, 7.0, 'natural', 0.3, 'Plank, re-brace.']],
  mistakes: [['Hips rotating toward the raising arm', 'Widen the feet, squeeze the glutes and keep both hips level.'], ['Hips sagging or piking', 'Keep shoulders, hips and ankles in one line.'],
    ['Swinging the dumbbell up', 'Lift slowly; a light dumbbell is enough.'], ['Support shoulder collapsing', 'Push the floor away with the support hand.']],
  kin: [['Body line', 'Shoulders, hips and ankles in one line (common coaching)', []], ['Shoulder flexion (raising arm)', 'Forward to about shoulder height (Coratella 2020 front raise)', ['coratella2020']],
    ['Foot width', 'Wider than the hips to resist rotation (common coaching)', []], ['Tempo', 'About 1 s up and 1 s down per side (clinical opinion)', []]],
  sources: ['coratella2020', 'schoenfeld2014'],
  safety: { cautions: ['Use hex dumbbells that cannot roll; wrist or shoulder pain: skip.'], regressions: ['Plank with alternating arm reach (no dumbbell).', 'Plank shoulder taps.'], progressions: ['Heavier dumbbell.', 'Opposite leg lift as well.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 22, label: '3/4' }, front: { yaw: 90, pitch: 14, label: 'Front' } },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 1.8, label: 'Straight forward' }],
  planted: ['leg_r', 'leg_l', 'hold_r', 'hold_l'], still: ['ankle_r', 'ankle_l', 'pelvis'], measure: 'trunkFlexion',
});
const R = plankRaise(m, { raiseTo: +(process.env.RAISE ?? 80) });
const { ex, rep, W0, W1, st, line, flexDeg, P, HZ } = R;
H.kin(ex, {
  'Body line': [`Trunk ${r1(st.bodyAng)}° above the floor, ${line}° off a straight shoulder-hip-ankle line`, 'Unchanged (plank held still)'],
  'Shoulder flexion': [`Arm ≈${flexDeg(W0)}° from vertical, dumbbell on the floor`, `≈${flexDeg(W1)}° from vertical at the top (arm forward about level with the shoulder)`],
  'Foot width': [`Ankles ${2 * P.AR[2]} cm apart; dumbbell handles ${2 * HZ} cm apart`, 'Unchanged'],
  Tempo: ['Plank 0.8 s', 'Per side 1 s up, 0.3 s hold, 1 s down, 0.5 s re-brace'],
});
const ex2 = H.assemble(m, { contacts: R.contacts, poses: R.poses, keyframes: R.keyframes, props: R.props });
ex2.exercise = ex.exercise;
H.finish(ex2, m, { pad: 3, extra: Object.assign(rep, { armErr: r1(R.armErr) }), fails: rep.dbFloor < -0.5 || rep.dbBody < -0.5 || R.armErr > 1.5 ? ['dumbbell clearance or arm solve'] : [] });
