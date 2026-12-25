// Isometric Hold Wide Hand Push-up:
// wide-hand push-up (wrists 72 cm apart) on the balls of the feet, lowered as one piece and held still at the
// bottom with the chest a few cm above the floor and the elbows out to the sides, then pressed back up. Bilateral. Palms
// planted (arm contacts), feet planted (leg contacts) (families/b8-62 pushRun over b6-14 pushAuthor and b4-floorpush).
const C = require('./families/b8-62');
const F = require('./families/b7-22');
const { PUSH } = C;

const ID = 'isometric-hold-wide-hand-push-up';
C.pushRun(ID, {
  id: ID, name: 'Isometric Hold Wide Hand Push-up', url: '',
  aliases: ['Wide push-up hold', 'Wide push-up isometric', 'Low wide push-up hold'], bodyPart: 'Chest', secondary: ['Shoulders (front deltoid)', 'Arms (triceps)', 'Core'],
  equipment: ['Body weight', 'Mat'], difficulty: 'Intermediate', mechanics: 'Isometric (horizontal shoulder adduction and elbow extension held in the bottom position)', plane: 'Transverse', side: 'bilateral', cam: 'threeQuarter', props: [C.MAT],
  muscles: PUSH.muscles, notes: Object.assign({}, PUSH.notes, F.notes2({ pec: 'Holds the body low against gravity; the wide hands put most of the work on the chest (Kim 2016).' })),
  breathing: { pattern: 'Short steady breaths through the hold; do not hold the breath.', cadence: 'Lower 1.5 s, hold 10-30 s, press 1 s' },
  rx: { sets: '3', reps: '1-3 holds', tempo: 'Hold 10-30 s', rest: '60-90 s', load: 'Bodyweight', progression: 'Longer holds, then a weight vest' },
  phases: PUSH.phases({ top: 'High plank, hands well wider than the shoulders.', down: 'Lower as one piece, elbows out to the sides.', bottom: 'Hold still with the chest just above the floor; body stays in one line.', T: [0.8, 2.3, 6.3, 7.3, 8.0], hold: true }),
  mistakes: [['Hips sagging during the hold', 'Squeeze the glutes and brace.'], ['Resting the chest on the floor', 'Hover a few cm above it.'], ['Holding the breath', 'Keep breathing in short breaths.'], ['Shoulders shrugging', 'Keep the neck long.']],
  kin: PUSH.kin('About 1.5-2 times shoulder width (Kim 2016)').map((r) => (r[0] === 'Hand width' ? [r[0], r[1], ['kim2016']] : r[0] === 'Tempo' ? ['Tempo', 'Hold 10-30 s at the bottom (clinical opinion)', []] : r)),
  safety: { cautions: ['Wide hands load the front of the shoulder: hold higher if it pinches (clinical opinion).', 'High blood pressure: keep breathing during the hold.'], modify: ['Hold halfway down.'], regressions: ['Kneeling wide push-up hold.', 'Wide hand push-up.'], progressions: ['Longer holds.', 'Weighted hold.'] },
  act: Object.assign({}, PUSH.act, F.act2({ pec: [0.25, 0.8], triceps: [0.15, 0.55] })),
  guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [90, 130], label: 'Hold low, elbows out' }],
  checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], stillJoints: [] },
}, { handX: 46, handZ: 36, botChest: 10, flarePole: [-0.4, 0.3, 1], botNote: 'chest 10 cm above the floor, held',
  kin: (set) => { set('Tempo', 'setup', 'Top 0.8 s'); set('Tempo', 'peak', '1.5 s down, 4 s hold in the loop (10-30 s in practice), 1 s up'); } });
