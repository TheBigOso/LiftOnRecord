// Deep Dip: parallel bar dip
// through a full range. Supported on a dip station (bars 52 cm apart) with straight arms, trunk leaning slightly forward,
// knees bent with the feet behind. Lower well past the usual depth, until the shoulders sit clearly below the elbows
// (elbows bent well past 90 degrees), pause briefly, then press back to straight arms. Bilateral. Built by
// g3-benches.dips (hands planted on the bars; deeper bottom via the elbow-above-shoulder target).
const F = require('./families/b7-22');
const { DIP } = require('./families/b7-22-dips');
const B = require('./families/g3-benches');

const meta = F.meta({
  id: 'deep-dip', name: 'Deep Dip', url: '',
  aliases: ['Full range of motion dip', 'Deep parallel bar dip', 'Ass-to-grass dip'], bodyPart: 'Upper arms (triceps)', secondary: ['Chest (lower pecs)', 'Front shoulders', 'Core'],
  equipment: ['Dip station (parallel bars)', 'Body weight'], difficulty: 'Advanced', mechanics: 'Compound (elbow extension, shoulder flexion from deep extension)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: Object.assign({}, DIP.muscles, { lengthened: F.both('pec', 'ant_deltoid') }), notes: DIP.notes, breathing: DIP.breathing,
  rx: { sets: '3-4', reps: '5-10', tempo: '3-1-1-0', rest: '2 min', load: 'Bodyweight', progression: 'Slower lowering, then a dip belt' },
  phases: DIP.phases('Lower slowly, past the usual depth, chest a little forward.', 'Shoulders below the elbows; pause without bouncing.', 'Press back up to straight arms.', 'Support on straight arms, shoulders down, knees bent.'),
  mistakes: [['Bouncing out of the bottom', 'Pause at the bottom and press under control.'], ['Shoulders shrugging up at depth', 'Keep the shoulders pulled down even at the bottom.'], ['Going deeper than your shoulders allow', 'Build depth gradually; stop above any pain.'], ['Elbows flaring', 'Elbows track back and slightly out.']],
  kin: DIP.kin('About 10-20 degrees forward (clinical opinion)', 'Straight to well past 90 degrees at the bottom (McKenzie 2022)'),
  safety: { cautions: ['Deep dips load the front of the shoulder hard: only with healthy shoulders and a gradual build-up (clinical opinion).', 'Stop at any pinching pain at the front of the shoulder.'], modify: ['Standard depth (upper arms parallel).'], regressions: ['Triceps dip.', 'Band-assisted dip.'], progressions: ['Weighted deep dip.', 'Ring dip.'] },
  act: Object.assign({}, DIP.act, F.act2({ pec: [0.1, 0.7], ant_deltoid: [0.1, 0.65] })), cite: ['mckenzie2022'],
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 0.6, to: 2.6, label: 'Body lowers deep' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
B.dips(meta, { barH: 132, lean0: 6, lean1: 20, dx1: 24, hip: 18, knee: 90, par: 10, leanNote: 'slight forward lean' });
