// Wide Hand Push-up: high plank
// on the balls of the feet with the hands placed well wider than the shoulders (wrists 72 cm apart), fingers forward;
// lower as one piece with the elbows travelling out to the sides until the chest is a few cm above the floor, then press
// back up. Bilateral. Palms planted (arm contacts, constant targets), feet planted (leg contacts) (families/b8-62
// pushRun over b6-14 pushAuthor and b4-floorpush makePushG).
const C = require('./families/b8-62');
const F = require('./families/b7-22');
const { PUSH } = C;

const ID = 'wide-hand-push-up';
C.pushRun(ID, {
  id: ID, name: 'Wide Hand Push-up', url: '',
  aliases: ['Wide push-up', 'Wide-grip push-up', 'Wide-hand press-up'], bodyPart: 'Chest', secondary: ['Shoulders (front deltoid)', 'Arms (triceps)', 'Core'],
  equipment: ['Body weight', 'Mat'], difficulty: 'Beginner', mechanics: 'Compound (horizontal shoulder adduction, elbow extension)', plane: 'Transverse', side: 'bilateral', cam: 'threeQuarter', props: [C.MAT],
  muscles: PUSH.muscles, notes: Object.assign({}, PUSH.notes, F.notes2({ pec: 'Prime mover; the wide hands shift more of the work to the chest (Kim 2016).' })),
  breathing: { pattern: 'Breathe in on the way down, breathe out as you press up.', cadence: 'About 2 s down, 1 s up' },
  rx: { sets: '3', reps: '8-15', tempo: '2-0-1-1', rest: '60-90 s', load: 'Bodyweight', progression: 'More reps, then a slower lowering or a weight vest' },
  phases: PUSH.phases({ top: 'High plank, hands well wider than the shoulders, fingers forward.', down: 'Lower as one piece, elbows out to the sides.', bottom: 'Chest a few cm above the floor.' }),
  mistakes: [['Hips sagging', 'Squeeze the glutes and brace: one straight line.'], ['Hands so wide the range shrinks', 'About one and a half shoulder widths apart.'], ['Shoulders shrugging to the ears', 'Keep the neck long.'], ['Half reps', 'Lower until the chest is just above the floor.']],
  kin: PUSH.kin('About 1.5-2 times shoulder width (Kim 2016)').map((r) => (r[0] === 'Hand width' ? [r[0], r[1], ['kim2016']] : r)),
  safety: { cautions: ['Wide hands load the front of the shoulder: narrow them if it pinches (clinical opinion).', 'Wrist pain: use push-up handles or fists.'], modify: ['Hands on a bench.'], regressions: ['Kneeling wide hand push-up.', 'Incline push-up.'], progressions: ['Decline wide push-up.', 'Weighted wide push-up.'] },
  act: Object.assign({}, PUSH.act, F.act2({ pec: [0.25, 0.85], triceps: [0.15, 0.5] })),
  guides: [{ id: 'shoulderPath', kind: 'path', joint: 'shoulder_r', from: 0.8, to: 2.6, label: 'Shoulders lower as one plank' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [90, 130], label: 'Elbows out to the sides' }],
  checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], stillJoints: [] },
}, { handX: 46, handZ: 36, botChest: 10, flarePole: [-0.4, 0.3, 1], botNote: 'chest 10 cm above the floor' });
