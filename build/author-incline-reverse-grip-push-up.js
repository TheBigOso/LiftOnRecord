// Incline Reverse Grip Push Up:
// hands on the edge of a 45 cm bench about shoulder width apart, turned around so the fingers point back toward the feet;
// feet on the balls on the floor, body in one straight line. Lower the chest toward the bench with the elbows kept close
// to the ribs and travelling straight back, then press up. Bilateral. Palms planted on the bench top (arm contacts,
// constant targets, hands yawed 180 degrees), feet planted (families/b8-62 pushRun over b6-14 pushAuthor and
// b4-floorpush makePushG; bench as author-incline-push-up.js).
const C = require('./families/b8-62');
const F = require('./families/b7-22');
const { PUSH } = C;

const ID = 'incline-reverse-grip-push-up';
const BENCH_H = 45, BENCH_W = 30, BENCH_L = 110, HAND_X = 28, EDGE_IN = 19;
const bench = { id: 'bench', kind: 'bench', center: [HAND_X - EDGE_IN + BENCH_W / 2, 0, 0], size: [BENCH_W, BENCH_H, BENCH_L] };
C.pushRun(ID, {
  id: ID, name: 'Incline Reverse Grip Push Up', url: '',
  aliases: ['Incline reverse-hand push-up', 'Bench reverse grip push-up', 'Incline fingers-back push-up'], bodyPart: 'Chest', secondary: ['Arms (triceps, biceps)', 'Shoulders (front deltoid)', 'Core'],
  equipment: ['Bench'], difficulty: 'Intermediate', mechanics: 'Compound (shoulder flexion with the elbows tucked, elbow extension)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter', props: [bench],
  muscles: { target: F.both('pec', 'triceps'), synergist: F.both('ant_deltoid', 'biceps'), stabilizer: ['core', ...F.both('serratus', 'obliques', 'forearm_flexors', 'quads', 'glute_max')], lengthened: F.both('forearm_flexors') },
  notes: Object.assign({}, PUSH.notes, F.notes2({ pec: 'Presses the body up; the turned hands keep the elbows tucked so the lower chest works most (clinical opinion).', triceps: 'Straighten the tucked elbows (Marcolin 2015).', biceps: 'Guards the turned-out elbow (clinical opinion).', forearm_flexors: 'Stretched by the turned-back hands (clinical opinion).' })),
  breathing: { pattern: 'Breathe in on the way down, breathe out as you press up.', cadence: 'About 2 s down, 1 s up' },
  rx: { sets: '3', reps: '8-12', tempo: '2-0-1-1', rest: '60-90 s', load: 'Bodyweight', progression: 'Lower bench, then the floor reverse grip push-up' },
  phases: PUSH.phases({ top: 'Hands on the bench edge, fingers pointing back toward the feet; body in one line.', down: 'Lower as one piece, elbows close to the ribs.', bottom: 'Chest near the bench edge.', up: 'Press back to straight arms.' }),
  mistakes: [['Elbows flaring out', 'Keep them close to the ribs.'], ['Hips sagging', 'Brace: one straight line.'], ['Wrists forced into pain', 'Turn the hands only as far as is comfortable.'], ['Half reps', 'Lower until the chest nears the bench.']],
  kin: PUSH.kin('About shoulder width, hands turned back (clinical opinion)').map((r) => (r[0] === 'Wrist extension' ? ['Wrist extension', 'About 70-90 degrees with the palms flat and the fingers back (clinical opinion)', []] : r)),
  safety: { cautions: ['The turned hands stretch the wrists and forearms: warm up and stop if the wrists or elbows hurt (clinical opinion).'], modify: ['Turn the hands only partly (fingers out to the sides).'], regressions: ['Incline push-up.', 'Wall push-up.'], progressions: ['Reverse grip push-up on the floor.'] },
  act: Object.assign({}, PUSH.act, F.act2({ pec: [0.2, 0.7], triceps: [0.2, 0.7], biceps: [0.1, 0.25], forearm_flexors: [0.15, 0.3] })),
  guides: [{ id: 'shoulderPath', kind: 'path', joint: 'shoulder_r', from: 0.8, to: 2.6, label: 'Chest lowers to the bench' }],
  checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], stillJoints: [] },
}, { handX: HAND_X, handZ: 21, handY: BENCH_H, yaw: 180, botChest: 4, flarePole: [-1, 0.2, 0.4], props: [], sweepProps: [{ prop: bench, skip: /^(hand|thumb|forearm)_/ }], botNote: 'chest 4 cm above the bench edge', handExtra: 'fingers point back toward the feet' });
