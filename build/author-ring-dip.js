// Ring Dip: support on
// gymnastic rings hung from a pull-up bar, arms straight, rings beside the hips (neutral grip), knees bent with the feet
// behind and the trunk leaning slightly forward. Lower until the upper arms are about parallel to the floor, keeping the
// rings close to the body, then press back to straight arms. Built by g3-benches.dips (hands planted, each key solves the
// root for a shoulder height and trunk lean) with the dip station swapped for rings: one strap per ring from an anchor
// straight above the grip (b7-18 support().rings). Bilateral. "Ring Dips" is the same movement.
const L = require('./lib');
const { r1 } = L;
const F = require('./families/b7-22');
const { DIP } = require('./families/b7-22-dips');
const B = require('./families/g3-benches');
const K = require('./families/b7-18');
const ID = 'ring-dip';

const meta = F.meta({
  id: ID, name: 'Ring Dip', url: '',
  aliases: ['Ring dips', 'Gymnastic ring dip', 'Bodyweight ring dip'], bodyPart: 'Upper arms (triceps)', secondary: ['Chest (lower pecs)', 'Front shoulders', 'Core'],
  equipment: ['Gymnastic rings', 'Pull-up bar (anchor)'], difficulty: 'Advanced', mechanics: 'Compound (elbow extension, shoulder flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  muscles: Object.assign({}, DIP.muscles, { lengthened: F.both('pec', 'ant_deltoid') }), notes: Object.assign({}, DIP.notes), breathing: DIP.breathing,
  rx: { sets: '3-4', reps: '5-10', tempo: '2-1-1-0', rest: '2 min', load: 'Bodyweight', progression: 'Deeper range, then a weight belt' },
  phases: DIP.phases('Lower slowly, rings close to the body, chest a little forward.', 'Upper arms about parallel to the floor; rings stay by the ribs.', 'Press back up to straight arms; keep the rings steady.', 'Support on straight arms, rings by the hips, shoulders down, knees bent.'),
  mistakes: [['Rings drifting wide', 'Squeeze the rings in to the body throughout.'], ['Shoulders shrugging up at the bottom', 'Keep the shoulders pulled down.'], ['Swinging', 'Lower slowly, legs still.'], ['Going too deep too soon', 'Stop at upper arms parallel until the shoulders are ready.']],
  kin: DIP.kin('About 10-25 degrees forward (clinical opinion)', 'Straight to about 90 degrees at the bottom (McKenzie 2022)'),
  safety: { cautions: ['Rings are unstable: master the ring support hold first (clinical opinion).', 'Check the anchor and the straps before each set.', 'Stop at any pinching pain at the front of the shoulder.'], modify: ['Feet on the floor for help.'], regressions: ['Parallel bar dip.', 'Ring support hold.'], progressions: ['Weighted ring dip.', 'Ring archer dip.'] },
  act: Object.assign({}, DIP.act, F.act2({ pec: [0.1, 0.7], ant_deltoid: [0.1, 0.6] })), cite: ['mckenzie2022'],
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 0.6, to: 2.6, label: 'Body lowers between the rings' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const ex = B.dips(meta, { barH: 105, gap: 44, lean0: 8, lean1: 24, dx1: 22, hip: 18, knee: 88, leanNote: 'slight forward lean' });
const rg = K.support({ WR: [0, 0, 0] }).rings(ex, { barY: 235, out: 6 });
ex.props = rg.props;
const fails = [];
if (rg.clear.d < 0) fails.push(`strap through the body ${JSON.stringify(rg.clear)}`);
if (rg.tilt.r.residual > 30) fails.push(`ring off its strap ${rg.tilt.r.residual}`);
console.log(`${ID}: rings ${L.write(ex)} ${JSON.stringify({ anchors: rg.anchors, clear: rg.clear, tilt: rg.tilt.r })}`);
K.report(ID, fails);
