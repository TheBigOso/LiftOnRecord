// Band Split Squat with Horizontal Pallof Hold:
// long split stance, right foot forward and flat, left heel up,
// side-on to a rack upright with a band tied round it at about chest height on the athlete's right (the front-leg side).
// Both hands hold the band handle together pressed straight out in front of the breastbone (Pallof hold, arms long). The
// pelvis drops straight down until the front knee is about 90 degrees and the back knee is just above the floor, then
// rises, while the hands stay in front of the breastbone and the trunk stays square against the band's turning pull.
// Body: the split squat (lunge family, author-split-squat.js) captured unchanged; both arms re-solved in every pose onto
// the Pallof hold (build/families/b8-38.js pallofSpec). Authored right leg forward, band from the right (the player
// mirrors for the other side).
const L = require('./lib');
const X = require('./families/b8-38');
const NOTES = Object.assign({}, require('./meta/split-squat.json').exercise.muscleNotes, {
  obliques_r: 'Resist the band pulling the trunk round toward the anchor (anti-rotation; clinical opinion).', obliques_l: 'Resist the band pulling the trunk round toward the anchor (anti-rotation; clinical opinion).',
  ant_deltoid_r: 'Hold the arms out in front (clinical opinion).', ant_deltoid_l: 'Hold the arms out in front (clinical opinion).',
  serratus_r: 'Keep the shoulder blades on the rib cage with the arms long (clinical opinion).', serratus_l: 'Keep the shoulder blades on the rib cage with the arms long (clinical opinion).',
});
const meta = X.mkMeta('split-squat', {
  id: 'band-split-squat-with-horizontal-pallof-hold', name: 'Band Split Squat with Horizontal Pallof Hold', url: X.GV(8953, 'band-split-squat-with-horizontal-pallof-hold', true),
  aliases: ['Pallof split squat', 'Band anti-rotation split squat', 'Split squat with Pallof hold', 'Split-stance Pallof hold squat'],
  exercise: { bodyPart: 'Hips', secondaryBodyParts: ['Thighs', 'Waist (obliques, anti-rotation)'], equipment: ['Resistance band', 'Squat rack upright (band anchor)'], mechanics: 'Compound squat with an isometric anti-rotation hold', plane: 'Multiplanar', laterality: 'Unilateral stance (right leg forward authored); band pulls from the front-leg side (switch sides)', authoredSide: 'right' },
  labels: ['Split stance, arms long', 'Lower the back knee, hands in front', 'Both knees about 90, stay square', 'Drive up', 'Reset, still square'],
  cues: [
    'Stand side-on to the anchor in a long split stance, the front foot on the anchor side, back heel up. Hold the handle in both hands and press it straight out in front of the breastbone, arms long.',
    'Brace and lower straight down until the back knee is just above the floor; the hands stay in front of the breastbone.',
    'At the bottom keep the hips and shoulders square; do not let the band turn you toward the anchor.',
    'Drive through the front foot and rise, hands still out in front.',
    'Reset tall and repeat; then switch legs and turn around.',
  ],
  mistakes: [
    ['Trunk turning toward the anchor', 'Brace harder, use a lighter band or stand closer to the anchor.'],
    ['Hands drifting toward the anchor or dropping', 'Keep the hands in line with the breastbone, arms long.'],
    ['Front knee caving in', 'Keep the front knee over the middle toes.'],
    ['Leaning forward or stepping too short', 'Use a long stance and drop the pelvis straight down, trunk tall.'],
    ['Holding the breath through the whole set', 'Breathe in on the way down, out on the way up, staying braced.'],
  ],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Check the band and the anchor before each set: a band that slips or snaps can hit you.', 'Band tension is user-chosen: pick one you can hold without turning.'], regressions: ['Split-stance Pallof press without the squat.', 'Lighter band, or hands closer to the chest.', 'Shallower split squat.'], progressions: ['Stronger band or a step farther from the anchor.', 'A pause at the bottom.', 'Pallof press out and in at the bottom.'] },
  addMuscles: { synergist: ['obliques_r', 'obliques_l'], stabilizer: ['ant_deltoid_r', 'ant_deltoid_l', 'serratus_r', 'serratus_l'] },
  actAdd: {
    obliques_r: X.actFlat(0.3, 5, [[0.8, 0.5], [2.6, 0.6], [2.9, 0.62], [4.0, 0.52], [4.7, 0.48]]), obliques_l: X.actFlat(0.3, 5, [[0.8, 0.5], [2.6, 0.6], [2.9, 0.62], [4.0, 0.52], [4.7, 0.48]]),
    ant_deltoid_r: X.actFlat(0.25, 5, [[0.8, 0.3], [4.7, 0.3]]), ant_deltoid_l: X.actFlat(0.25, 5, [[0.8, 0.3], [4.7, 0.3]]),
    serratus_r: X.actFlat(0.18, 5, [[0.8, 0.22], [4.7, 0.22]]), serratus_l: X.actFlat(0.18, 5, [[0.8, 0.22], [4.7, 0.22]]),
  },
  muscleNotes: NOTES,
});
const ex = X.rebase(X.runAuthor('split-squat'), meta);
const err = X.armsAll(ex, () => X.pallofSpec({ f: 1, far: 49, drop: 10 }));
// anchor: rack upright on the right, level with the hands half way down
const Wt = L.fk(ex.poses.top, ex.contacts), Wb = L.fk(ex.poses.bottom, ex.contacts);
const gT = X.B5.inFrame(Wt, 'wrist_r', [0, 0, 0]), gB = X.B5.inFrame(Wb, 'wrist_r', [0, 0, 0]);
const ax = L.r1((gT[0] + gB[0]) / 2), ay = L.r1((gT[1] + gB[1]) / 2 + 6), AZ = 95;
const rk = X.B5.uprightX(ax, AZ, { toward: -1, hookY: 175 });
ex.props = [rk.prop, X.B5.band('band', { joint: 'wrist_r', with: 'wrist_l' }, rk.anchor(ay))];
const set = (p, f, v) => X.setKin(ex, p, f, v);
set('Step length', 'peak', `Unchanged; Pallof hold: both hands on the handle in front of the breastbone, arms long; band tied ${ay} cm high, ${AZ} cm to the right`);
const rep = X.check(ex, { planted: ['leg_r', 'ball_l'], bands: true, bandSkip: /^(hand|thumb|forearm)_/ });
rep.armErr = err;
X.finish(ex, rep, 'Band Split Squat with Horizontal Pallof Hold');
