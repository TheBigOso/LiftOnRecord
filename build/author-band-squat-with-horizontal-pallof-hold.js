// Band Squat with Horizontal Pallof Hold:
// standing side-on to a rack upright with a band tied round it at
// about chest height on the athlete's right. Feet about shoulder width, toes out. Both hands hold the band handle together
// and press it straight out in front of the breastbone (Pallof hold, arms long), then squat to about parallel and stand
// back up while the hands stay in front of the breastbone and the trunk stays square against the band's turning pull.
// Body: the bodyweight squat (squat family, author-bodyweight-squat.js) captured unchanged; both arms re-solved in every
// pose onto the Pallof hold in front of the chest (build/families/b8-38.js pallofSpec). Bilateral legs, band from the right
// (the player mirrors for the other side).
const L = require('./lib');
const X = require('./families/b8-38');
const NOTES = Object.assign({}, require('./meta/bodyweight-squat.json').exercise.muscleNotes, {
  obliques_r: 'Resist the band pulling the trunk round toward the anchor (anti-rotation; clinical opinion).', obliques_l: 'Resist the band pulling the trunk round toward the anchor (anti-rotation; clinical opinion).',
  ant_deltoid_r: 'Hold the arms out in front (clinical opinion).', ant_deltoid_l: 'Hold the arms out in front (clinical opinion).',
  serratus_r: 'Keep the shoulder blades on the rib cage with the arms long (clinical opinion).', serratus_l: 'Keep the shoulder blades on the rib cage with the arms long (clinical opinion).',
});
const meta = X.mkMeta('bodyweight-squat', {
  id: 'band-squat-with-horizontal-pallof-hold', name: 'Band Squat with Horizontal Pallof Hold', url: X.GV(8952, 'band-squat-with-horizontal-pallof-hold', true),
  aliases: ['Pallof squat', 'Band anti-rotation squat', 'Squat with Pallof hold', 'Pallof press squat hold'],
  exercise: { bodyPart: 'Hips', secondaryBodyParts: ['Thighs', 'Waist (obliques, anti-rotation)'], equipment: ['Resistance band', 'Squat rack upright (band anchor)'], mechanics: 'Compound squat with an isometric anti-rotation hold', plane: 'Multiplanar', laterality: 'Bilateral legs; band pulls from one side (switch sides)', authoredSide: 'right' },
  labels: ['Stand, arms long, band at the side', 'Squat down, hands in front', 'Thighs parallel, stay square', 'Stand up', 'Stand tall, still square'],
  cues: [
    'Stand side-on to the anchor, feet about shoulder width and toes out a little. Hold the handle in both hands and press it straight out in front of the breastbone, arms long.',
    'Brace and squat down: sit the hips back and down while the hands stay in front of the breastbone.',
    'At about thighs parallel, keep the hips and shoulders square; do not let the band turn you toward the anchor.',
    'Drive through the whole foot and stand up, hands still out in front.',
    'Stand tall, breathe, and repeat. Turn around to train the other side.',
  ],
  mistakes: [
    ['Trunk turning toward the anchor', 'Brace harder, use a lighter band or stand closer to the anchor.'],
    ['Hands drifting toward the anchor or dropping', 'Keep the hands in line with the breastbone, arms long.'],
    ['Knees caving in', 'Push the knees out over the toes.'],
    ['Heels lifting', 'Keep the weight over the middle of the foot.'],
    ['Holding the breath through the whole set', 'Breathe in on the way down, out on the way up, staying braced.'],
  ],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Check the band and the anchor before each set: a band that slips or snaps can hit you.', 'Band tension is user-chosen: pick one you can hold without turning.'], regressions: ['Pallof press without the squat.', 'Lighter band, or hands closer to the chest.', 'Shallower squat.'], progressions: ['Stronger band or a step farther from the anchor.', 'A pause at the bottom.', 'Split-squat Pallof hold.'] },
  addMuscles: { synergist: ['obliques_r', 'obliques_l'], stabilizer: ['ant_deltoid_r', 'ant_deltoid_l', 'serratus_r', 'serratus_l'] },
  actAdd: {
    obliques_r: X.actFlat(0.3, 6, [[0.8, 0.5], [2.8, 0.58], [3.2, 0.6], [4.4, 0.52], [5.6, 0.48]]), obliques_l: X.actFlat(0.3, 6, [[0.8, 0.5], [2.8, 0.58], [3.2, 0.6], [4.4, 0.52], [5.6, 0.48]]),
    ant_deltoid_r: X.actFlat(0.25, 6, [[0.8, 0.3], [5.6, 0.3]]), ant_deltoid_l: X.actFlat(0.25, 6, [[0.8, 0.3], [5.6, 0.3]]),
    serratus_r: X.actFlat(0.18, 6, [[0.8, 0.22], [5.6, 0.22]]), serratus_l: X.actFlat(0.18, 6, [[0.8, 0.22], [5.6, 0.22]]),
  },
  muscleNotes: NOTES,
});
const ex = X.rebase(X.runAuthor('bodyweight-squat'), meta);
const err = X.armsAll(ex, () => X.pallofSpec({ f: 1, far: 49, drop: 10 }));
// anchor: rack upright on the right, level with the hands half way down
const Wt = L.fk(ex.poses.stand, ex.contacts), Wb = L.fk(ex.poses.bottom, ex.contacts);
const gT = X.B5.inFrame(Wt, 'wrist_r', [0, 0, 0]), gB = X.B5.inFrame(Wb, 'wrist_r', [0, 0, 0]);
const ax = L.r1((gT[0] + gB[0]) / 2), ay = L.r1((gT[1] + gB[1]) / 2 + 6), AZ = 95;
const rk = X.B5.uprightX(ax, AZ, { toward: -1, hookY: 175 });
ex.props = [rk.prop, X.B5.band('band', { joint: 'wrist_r', with: 'wrist_l' }, rk.anchor(ay))];
const set = (p, f, v) => X.setKin(ex, p, f, v);
set('Arms', 'setup', `Pallof hold: both hands on the handle in front of the breastbone, arms long; band tied ${ay} cm high, ${AZ} cm to the right`);
set('Arms', 'peak', 'Unchanged: the hands follow the trunk down and stay in front of the breastbone');
const rep = X.check(ex, { planted: ['leg_r', 'leg_l'], bands: true, bandSkip: /^(hand|thumb|forearm)_/ });
rep.armErr = err;
X.finish(ex, rep, 'Band Squat with Horizontal Pallof Hold');
