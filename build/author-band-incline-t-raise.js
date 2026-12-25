// Band Incline T Raise:
// adjustable bench with the back pad at 45 degrees. Straddle the seat and lie chest-down on
// the pad, chin just over the top, balls of the feet planted behind. A band is looped low round the upright of a power rack
// standing in front of the bench; the hands hold the two strands, arms hanging straight down beside the pad. The straight
// arms (soft elbows) rise out to the sides into a T, square to the trunk, until they are in line with the back, thumbs up;
// shoulder blades squeeze back; short hold, slow lower. The chest stays on the pad. Built on the band incline Y raise
// author (author-band-incline-y-raise.js, captured with the raise direction set to 90 degrees from the trunk line, the T),
// same bench, body, band anchor and checks. Bilateral.
const L = require('./lib');
const X = require('./families/b8-38');
const muscles = { target: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'post_deltoid_r', 'post_deltoid_l'], synergist: ['lat_deltoid_r', 'lat_deltoid_l', 'infraspinatus_r', 'infraspinatus_l', 'upper_traps_r', 'upper_traps_l', 'serratus_r', 'serratus_l'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'forearm_extensors_r', 'forearm_extensors_l'] };
const yAct = require('./meta/band-incline-y-raise.json').activation;
const act = Object.assign({}, yAct); act.post_deltoid_r = yAct.rhomboids_midtrap_r; act.post_deltoid_l = yAct.rhomboids_midtrap_l; act.ant_deltoid_r = undefined; act.ant_deltoid_l = undefined;
delete act.ant_deltoid_r; delete act.ant_deltoid_l;
act.lat_deltoid_r = yAct.serratus_r; act.lat_deltoid_l = yAct.serratus_l;
const meta = X.mkMeta('band-incline-y-raise', {
  id: 'band-incline-t-raise', name: 'Band Incline T Raise', url: X.GV(16988, 'band-incline-t-raise'),
  aliases: ['Band prone incline T raise', 'Chest-supported band T raise', 'Incline bench T raise with band'],
  exercise: { muscles, bodyPart: 'Shoulders (rear deltoids) and upper back (middle trapezius, rhomboids)' },
  activation: act,
  labels: ['Arms hanging', 'Raise into a T', 'Arms in line with the back', 'Lower slowly', 'Pause'],
  cues: [
    'Loop the band low round a rack upright in front of the bench. Set the pad to about 45 degrees and lie chest-down, chin over the top, feet planted behind; hold the strands with the arms hanging.',
    'Breathe out and raise the straight arms out to the sides into a T, square to the trunk.',
    'Arms in line with the back, thumbs up; squeeze the shoulder blades together. Hold briefly.',
    'Lower slowly in about 2 s against the band.',
    'Arms hanging, chest still on the pad; repeat.',
  ],
  mistakes: [
    ['Lifting the chest off the pad or arching the back', 'Keep the chest on the pad; only the arms and shoulder blades move.'],
    ['Shrugging the shoulders toward the ears', 'Shoulder blades back and down, neck long.'],
    ['Bending the elbows to shorten the lever', 'Arms long, elbows just soft.'],
    ['Arms drifting forward into a Y or back toward the hips', 'Keep the arms square to the trunk, in a T.'],
    ['Letting the band snap the arms down', 'Lower over about 2 s.'],
  ],
  muscleNotes: {
    rhomboids_midtrap_r: 'Squeeze the shoulder blades together as the arms reach the T (clinical opinion).', rhomboids_midtrap_l: 'Squeeze the shoulder blades together as the arms reach the T (clinical opinion).',
    post_deltoid_r: 'Raises the straight arm out to the side and back (horizontal abduction; clinical opinion).', post_deltoid_l: 'Raises the straight arm out to the side and back (horizontal abduction; clinical opinion).',
    lat_deltoid_r: 'Helps lift the arm out to the side (clinical opinion).', lat_deltoid_l: 'Helps lift the arm out to the side (clinical opinion).',
    infraspinatus_r: 'Turns the arm out, thumbs up (clinical opinion).', infraspinatus_l: 'Turns the arm out, thumbs up (clinical opinion).',
    upper_traps_r: 'Helps hold the shoulder blade (keep it from shrugging; clinical opinion).', upper_traps_l: 'Helps hold the shoulder blade (keep it from shrugging; clinical opinion).',
    serratus_r: 'Keeps the shoulder blade on the rib cage (clinical opinion).', serratus_l: 'Keeps the shoulder blade on the rib cage (clinical opinion).',
    spinal_extensors_r: 'Hold the back flat along the pad (clinical opinion).', spinal_extensors_l: 'Hold the back flat along the pad (clinical opinion).',
    forearm_extensors_r: 'Hold the wrist straight (clinical opinion).', forearm_extensors_l: 'Hold the wrist straight (clinical opinion).',
  },
  safety: { modify: ['Shoulder pinch near the top: raise a little less high, or let the arms angle slightly forward.', 'Neck strain: keep the head in line with the trunk, eyes on the floor ahead.'], regressions: ['No band (bodyweight T on the bench).', 'Lighter band, smaller range.'], progressions: ['Longer hold at the top.', 'Stronger band.', 'Prone T raise on the floor with light dumbbells.'] },
});
const ex = X.rebase(X.runAuthor('band-incline-y-raise', { YA: '88', LIFT: '0.06' }), meta);
delete process.env.YA; delete process.env.LIFT;
const kin = ex.exercise.kinematics.find((k) => k.measure.startsWith('Shoulder elevation'));
kin.peak = kin.peak.replace('in a Y', 'in a T');
const rep = X.check(ex, { planted: ex.checks.plantedContacts, bands: true, bandSkip: /^(hand|thumb|forearm)_/ });
X.finish(ex, rep, 'Band Incline T Raise');
