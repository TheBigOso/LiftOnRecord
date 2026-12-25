// Dumbbell Front Plank Arm Leg Raise:
// high plank with each hand gripping a hex dumbbell resting on the floor under the shoulder, feet about hip width.
// Raise the right dumbbell straight forward to about shoulder height (neutral grip, thumb up) while the straight left leg
// lifts a little past the body line, hold, lower both, re-brace, then the left arm with the right leg. The pelvis is held
// still; each hand and foot is planted while it is down (lifting limbs go FK with contact weight 0, channels fitted to the
// IK solution). Alternating (bilateral loop). Family b8-18-plank.js (legLift).
const L = require('./lib');
const { r1 } = L;
const H = require('./families/b7-15');
const { plankRaise } = require('./families/b8-18-plank');
const { GV } = require('./families/b8-18');
const m = H.meta({
  id: 'dumbbell-front-plank-arm-leg-raise', name: 'Dumbbell Front Plank Arm Leg Raise', url: GV(17596, 'dumbbell-front-plank-arm-leg-raise'),
  aliases: ['Dumbbell high plank bird dog', 'Plank opposite arm and leg raise with dumbbells', 'Weighted plank two-point reach'],
  bodyPart: 'Waist (core, anti-rotation)', secondary: ['Shoulders (front deltoid)', 'Hips (glutes)', 'Chest and triceps (support arm)'], equipment: ['Dumbbell (two, hex)'], difficulty: 'Advanced',
  mechanics: 'Compound (isometric plank with a front raise and opposite hip extension)', plane: 'Sagittal', laterality: 'Alternating', side: 'bilateral',
  muscles: { target: ['core', 'obliques*', 'ant_deltoid*', 'glute_max*'], synergist: ['lat_deltoid*', 'upper_traps*', 'serratus*', 'hamstrings*', 'spinal_extensors*'], stabilizer: ['pec*', 'triceps*', 'infraspinatus*', 'quads*', 'glute_med*'] },
  notes: { core: 'Resists the trunk rotating and the hips dropping while one arm is off the floor (clinical opinion; Schoenfeld 2014 on plank variations).', obliques: 'Anti-rotation work (clinical opinion).',
    ant_deltoid: 'Flexes the shoulder to raise the arm forward (Coratella 2020 on front raises).', glute_max: 'Extends the hip to lift the leg past the body line (clinical opinion).', hamstrings: 'Help extend the lifted leg.', spinal_extensors: 'Hold the back flat as the opposite limbs lift.', glute_med: 'Keeps the pelvis level on one leg.', serratus: 'Keeps the shoulder blades on the ribs, both arms (clinical opinion).' },
  breathing: ['Breathe out as you raise, in as you lower; keep the brace.', 'About 1 s up, 1 s down per side'],
  rx: ['3', '6-10 each side', '1-1-1-0', '2 times a week', 'Light dumbbell for the raise; progress the hold time and a narrower stance first. Hex dumbbells only.'],
  phases: [['setup', 'Plank on the dumbbells', 0, 0.8, 'natural', 0.3, 'High plank, hands on the dumbbell handles under the shoulders, feet wide, body in one line.'],
    ['rowR', 'Right arm and left leg up', 0.8, 1.8, 'exhale', 0.85, 'Press the left hand down; raise the right dumbbell straight forward to about shoulder height and lift the straight left leg.'],
    ['topR', 'Hold', 1.8, 2.1, 'hold', 0.95, 'Arm long in front, leg long behind, hips square to the floor.'],
    ['lowerR', 'Lower', 2.1, 3.1, 'inhale', 0.6, 'Lower the leg and set the dumbbell down under the shoulder.'],
    ['switch', 'Re-brace', 3.1, 3.6, 'natural', 0.35, 'Both hands down, re-brace.'],
    ['rowL', 'Left arm and right leg up', 3.6, 4.6, 'exhale', 0.85, 'Press the right hand down; raise the left dumbbell forward and lift the right leg.'],
    ['topL', 'Hold', 4.6, 4.9, 'hold', 0.95, 'Arm and leg long, hips square.'],
    ['lowerL', 'Lower', 4.9, 5.9, 'inhale', 0.6, 'Lower the leg and set the dumbbell down.'],
    ['reset', 'Reset', 5.9, 7.0, 'natural', 0.3, 'Plank, re-brace.']],
  mistakes: [['Hips rotating toward the raising arm', 'Widen the feet, squeeze the glutes and keep both hips level.'], ['Hips sagging or piking', 'Keep shoulders, hips and ankles in one line.'],
    ['Lifting the leg too high and arching', 'Lift the leg only a little past the body line; ribs down.'], ['Support shoulder collapsing', 'Push the floor away with the support hand.']],
  kin: [['Body line', 'Shoulders, hips and ankles in one line (common coaching)', []], ['Shoulder flexion (raising arm)', 'Forward to about shoulder height (Coratella 2020 front raise)', ['coratella2020']],
    ['Hip extension (lifted leg)', 'Leg lifts a little past the body line, knee straight (common coaching)', []], ['Tempo', 'About 1 s up and 1 s down per side (clinical opinion)', []]],
  sources: ['coratella2020', 'schoenfeld2014'],
  safety: { cautions: ['Use hex dumbbells that cannot roll; wrist or shoulder pain: skip.'], regressions: ['Plank with alternating arm reach (no dumbbell).', 'Plank shoulder taps.'], progressions: ['Heavier dumbbell.', 'Longer holds.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 22, label: '3/4' }, front: { yaw: 90, pitch: 14, label: 'Front' } },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 1.8, label: 'Straight forward' }],
  planted: ['leg_r', 'leg_l', 'hold_r', 'hold_l'], still: ['pelvis'], measure: 'trunkFlexion',
});
const R = plankRaise(m, { raiseTo: +(process.env.RAISE ?? 80), legLift: true, legUp: +(process.env.LEGUP ?? 12) });
const { ex, rep, W0, W1, st, line, flexDeg, P, HZ } = R;
H.kin(ex, {
  'Body line': [`Trunk ${r1(st.bodyAng)}° above the floor, ${line}° off a straight shoulder-hip-ankle line`, 'Unchanged (plank held still)'],
  'Shoulder flexion': [`Arm ≈${flexDeg(W0)}° from vertical, dumbbell on the floor`, `≈${flexDeg(W1)}° from vertical at the top (arm forward about level with the shoulder)`],
  'Hip extension': [`Feet ${2 * P.AR[2]} cm apart on the toes, body in line`, `Left leg lifted about 12° past the body line (lifted foot never below the floor: lowest ${r1(R.footMin)} cm at take-off)`],
  Tempo: ['Plank 0.8 s', 'Per side 1 s up, 0.3 s hold, 1 s down, 0.5 s re-brace'],
});
const ex2 = H.assemble(m, { contacts: R.contacts, poses: R.poses, keyframes: R.keyframes, props: R.props });
ex2.exercise = ex.exercise;
H.finish(ex2, m, { pad: 3, extra: Object.assign(rep, { armErr: r1(R.armErr), footMin: r1(R.footMin) }), fails: rep.dbFloor < -0.5 || rep.dbBody < -0.5 || R.armErr > 1.5 || R.footMin < -0.3 ? ['dumbbell clearance or arm solve'] : [] });
