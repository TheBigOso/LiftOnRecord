// Band side triceps extension:
// standing side-on to a rack, feet hip width (planted leg contacts), knees soft, left hand
// on the hip. A band looped round the rack upright on the left at shoulder height is held in the right hand. The right
// upper arm is held horizontal at shoulder height, pointing forward and out; from the elbow bent with the hand in front
// of the chest (toward the anchor) only the elbow straightens, sweeping the forearm out to the side in a horizontal arc
// against the band, then bends back under control. Authored right. Body and arm keys are the cable standing single arm
// horizontal triceps extension's (captured from its author with build/families/b7-09.js capture); the cable tower and
// handle are replaced by a rack upright at the pulley's place and a band to the hand (b5-bandcore uprightZ / band).
const L = require('./lib');
const { r1 } = L;
const D = require('./families/b7-09');
const BC = require('./families/b5-bandcore');

const SRC = 'cable-standing-single-arm-horizontal-triceps-extension';
const src = require(`./meta/${SRC}.json`).exercise;
const kin = src.kinematics.map((k) => (k.measure === 'Cable' ? { measure: 'Band', setup: '', peak: '', norm: 'Anchored at shoulder height on the opposite side; elastic resistance (Andersen 2010)', sources: ['andersen2010'] } : Object.assign({}, k, { setup: '', peak: '' })));
const meta = D.mkMeta(SRC, {
  id: 'band-side-triceps-extension', name: 'Band side triceps extension', url: '',
  aliases: ['Band cross-body triceps extension', 'Standing band horizontal triceps extension', 'Single-arm band side extension'],
  exercise: { equipment: ['Resistance band', 'Rack upright (band anchor at shoulder height)'], prescription: Object.assign({}, src.prescription, { progression: 'Add reps, then a stronger band or step farther from the rack' }),
    sources: src.sources.concat(src.sources.some((s) => s.id === 'andersen2010') ? [] : [{ id: 'andersen2010', title: 'Andersen, Andersen, Mortensen, Poulsen, Bjørnlund and Zebis 2010, muscle activation and perceived loading during rehabilitation exercises: comparison of dumbbells and elastic resistance (Phys Ther 90(4):538-549)', url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Andersen+2010+muscle+activation+perceived+loading+dumbbells+elastic+resistance' }]) },
  kinematics: kin,
  muscleNotes: Object.fromEntries(Object.entries(src.muscleNotes).map(([k, v]) => [k, v.replace(/the handle/g, 'the band').replace(/pulley/g, 'anchor').replace(/stack/g, 'band')])),
  cues: [
    'Stand side-on to the rack with the band at shoulder height on your left. Right upper arm horizontal at shoulder height, pointing forward and out, elbow bent with the hand in front of the chest, palm down; left hand on the hip.',
    'Breathe out and straighten the elbow, sweeping the hand out to the side against the band.',
    'Squeeze the triceps with the arm straight and level.',
    'Breathe in and bend the elbow slowly back toward the chest; keep the upper arm still.',
    'Short pause, then repeat; switch arms after the set.',
  ],
  mistakes: [['Swinging the upper arm', 'Fix the elbow in space; only the forearm moves.'], ['Letting the elbow drop below shoulder height', 'Keep the upper arm level throughout.'], ['Turning the trunk away from the anchor', 'Keep the chest facing forward; use a lighter band.'], ['Letting the band snap the hand back', 'Return over about 2 s.']],
  safety: { cautions: ['Check the band for nicks or tears before use and anchor it securely; a band that snaps or slips can hit the face.', 'Stop if sharp pain, numbness or tingling occurs.', 'Elbow pain at full extension: stop just short of straight.'], modify: ['Support the elbow with the free hand.'], regressions: ['Lighter band.', 'Resistance band triceps pushdown.'], progressions: ['Stronger band.', 'Pause at full extension.', 'Cable standing single arm horizontal triceps extension.'] },
});
const ex = D.rebase(D.runAuthor(SRC), meta);
const cab = ex.props.find((p) => p.kind === 'cable' && p.attach), A = cab.anchor;
const rk = BC.uprightZ(A[0], r1(A[2] - 3), { toward: -1, hookY: 100 }), ANCHOR = rk.anchor(A[1], [0, 3]);
ex.props = [rk.prop, BC.band('band', { joint: 'wrist_r' }, ANCHOR)];
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], bands: true });
const set = (f, v) => D.setKin(ex, 'Band', f, v);
set('setup', `Looped round the upright ${Math.round(-A[2])} cm to the left at ${r1(A[1])} cm (shoulder height)`); set('peak', `Strand clear of the body by ${rep.band.d} cm or more`);
D.finish(ex, rep, 'Band side triceps extension');
