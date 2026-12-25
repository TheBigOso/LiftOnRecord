// Resistance Band Half Kneeling Horizontal Pallof Press:
// half-kneeling side-on to a rack, the inside knee down on a pad
// and the outside foot flat in front (planted leg contacts). A band looped round the rack upright at chest height on the
// right is held in both hands at the middle of the chest. The hands press straight out to arm's length and hold while
// the trunk resists the band's turning pull, then come back to the chest, still square. Body and arm keys are the cable
// half-kneeling Pallof press's (captured from its author with build/families/b7-09.js capture); the cable tower and
// handle are replaced by a rack upright at the pulley's place and a band to both hands (b5-bandcore uprightZ / band).
const L = require('./lib');
const { r1 } = L;
const D = require('./families/b7-09');
const BC = require('./families/b5-bandcore');

const SRC = 'cable-half-kneeling-pallof-press';
const src = require(`./meta/${SRC}.json`).exercise;
const kin = src.kinematics.map((k) => Object.assign({}, k, { setup: '', peak: '', norm: k.norm.replace("cable's", "band's") }));
const meta = D.mkMeta(SRC, {
  kinematics: kin,
  muscleNotes: Object.fromEntries(Object.entries(src.muscleNotes).map(([k, v]) => [k, v.replace(/the handle/g, 'the band').replace(/pulley/g, 'anchor')])),
  id: 'resistance-band-half-kneeling-horizontal-pallof-press', name: 'Resistance Band Half Kneeling Horizontal Pallof Press', url: '',
  aliases: ['Half-kneeling band Pallof press', 'Kneeling band anti-rotation press', 'Half-kneeling band press-out'],
  exercise: { laterality: src.laterality.replace('cable', 'band'), equipment: ['Resistance band', 'Rack upright (band anchor at chest height)', 'Knee pad or mat'],
    prescription: Object.assign({}, src.prescription, { load: 'User-chosen: the band should pull hard but never twist you; step farther from the rack for more tension', progression: 'Longer holds, then a stronger band or a step farther away, then tall kneeling or standing with the feet together' }),
    sources: src.sources.concat([{ id: 'andersen2010', title: 'Andersen, Andersen, Mortensen, Poulsen, Bjørnlund and Zebis 2010, muscle activation and perceived loading during rehabilitation exercises: comparison of dumbbells and elastic resistance (Phys Ther 90(4):538-549)', url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Andersen+2010+muscle+activation+perceived+loading+dumbbells+elastic+resistance' }]) },
  cues: [
    'Half-kneel side-on to the rack, inside knee down, front foot flat; hold the band with both hands at the middle of the chest.',
    'Breathe out and press straight out from the chest; do not let the band turn you.',
    'Hold at arm\'s length: hips and shoulders square to the front, glute of the down leg tight.',
    'Breathe in and bring the hands back to the chest, still square.',
    'Brief pause, then press again; switch sides after the set.',
  ],
  mistakes: [['Rotating toward the anchor', 'Brace and keep the chest facing forward; use a lighter band if you turn.'], ['Leaning or arching away from the band', 'Stay tall, ribs down.'], ['Pressing up instead of straight out', 'Hands travel level with the chest.'], ['Front knee drifting in', 'Keep the front knee over the foot.']],
  safety: { cautions: ['Check the band for nicks or tears before use and anchor it securely; a band that snaps or slips can hit the face.', 'Stop if you feel sharp, radiating or nerve-type pain.', 'Knee pain on the down knee: use a thicker pad or switch to the standing version.', 'Low-back pain: keep the ribs down and the pelvis level.'], regressions: ['Lighter band.', 'Shorter holds with the hands closer to the chest.'], progressions: ['Longer holds (10-30 s).', 'Stronger band.', 'Cable half kneeling Pallof press.'] },
});
const ex = D.rebase(D.runAuthor(SRC), meta);
for (const k of ex.exercise.kinematics) for (const f of ['setup', 'peak']) k[f] = (k[f] || '').replace('Handle against', 'Hands at').replace('pulley', 'band anchor');
const cab = ex.props.find((p) => p.kind === 'cable' && p.attach), A = cab.anchor;
const rk = BC.uprightZ(A[0], r1(A[2] + 3), { toward: 1, hookY: 140 }), ANCHOR = rk.anchor(A[1], [0, -3]);
ex.props = ex.props.filter((p) => p.kind !== 'cable').concat([rk.prop, BC.band('band', { joint: 'wrist_r', with: 'wrist_l' }, ANCHOR)]);
D.measureRange(ex, meta, { name: 'kneeFlexion', pad: 4 });
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], bands: true, bandSkip: /^(hand|thumb|forearm)_(r|l)$/ });
D.finish(ex, rep, 'Resistance Band Half Kneeling Horizontal Pallof Press');
