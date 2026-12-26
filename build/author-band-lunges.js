// Band Lunges:
// a short band under each foot (looped under the ball of the foot), its end in the hand on the
// same side at the sides on long arms, palms in (one strand per side, so no strand crosses the other leg). Step the left
// foot straight back, land on its ball and lower until the right (front) knee is about 90 degrees and the back knee is just
// above the floor, then drive up through the front foot against the bands and step back in. The right foot stays planted
// the whole loop (a reverse lunge; the stationary split squat on a band is author-band-single-leg-split-squat.js). Body:
// the bodyweight rear lunge (author-bodyweight-rear-lunge.js, captured); both arms re-solved in every key to hang at the
// sides holding the bands (as the band single leg split squat); bands from b5-bandpull.js feetBands (anchorJoint toe).
// Authored right leg working (the player mirrors).
const L = require('./lib');
const { V, Q, r1 } = L;
const X = require('./families/b8-38');
const EQ = require('./families/equip');
const H = require('./families/hips');

const src = require('./meta/bodyweight-rear-lunge.json').exercise;
const meta = X.mkMeta('bodyweight-rear-lunge', {
  id: 'band-lunges', name: 'Band Lunges', url: X.GV(23134, 'band-lunges-female'),
  aliases: ['Band reverse lunge', 'Resistance band lunge', 'Banded rear lunge'],
  exercise: { equipment: ['Resistance bands (two short loops)'], bodyPart: 'Thighs (quadriceps)', secondaryBodyParts: ['Hips (glutes)'] },
  labels: ['Stand on the band', 'Step back', 'Lower', 'Drive up and step in', 'Stand, reset'],
  cues: [
    'Stand with a short band looped under each foot, the ends in your hands at your sides, arms long, palms in.',
    'Step the left foot straight back and land softly on the ball of the foot.',
    'Lower until the front knee is about 90 degrees and the back knee is just above the floor; trunk tall.',
    'Drive up through the front foot against the band and step the left foot back in.',
    'Stand tall, re-brace, and repeat; switch legs after the set.',
  ],
  mistakes: [
    ['Front knee caving in', 'Keep the front knee over the middle toes.'],
    ['Leaning forward', 'Trunk tall, hands hanging at the sides.'],
    ['Pushing off the back foot', 'Drive through the front heel; the back leg just balances.'],
    ['Letting the band pull the shoulders forward', 'Shoulders back and down, arms long.'],
    ['Band slipping off the foot', 'Loop each band well under the ball of the foot before each set.'],
  ],
  safety: { cautions: ['Check the band for nicks before use; a band that slips from under the foot can snap back.', 'Stop if sharp knee or hip pain occurs.'], regressions: ['Band split squat (no step).', 'Bodyweight reverse lunge.', 'Lighter band.'], progressions: ['Stronger band.', 'A pause at the bottom.', 'Dumbbell reverse lunge.'] },
});
const ex = X.rebase(X.runAuthor('bodyweight-rear-lunge'), meta);
// hands hanging at the sides on long arms (upper-trunk frame), palms in
const spec = (W) => {
  const fr = W.spine_t6.q, S = W.shoulder_r.p, at = (v) => V.add(S, Q.rot(fr, v));
  return { grip: at([1, -54, 5]), axis: Q.rot(fr, [1, 0, 0]), palm: Q.rot(fr, [0, 0, -1]), wPalm: 1.5, guess: { plane: 10, elev: 8, axial: 0, pron: 80, flex: 8 } };
};
let worst = 0;
for (const n of Object.keys(ex.poses)) {
  const p = ex.poses[n]; p.ch.sc_r = { protract: 2, elevate: -2 }; p.ch.sc_l = { protract: 2, elevate: -2 };
  let q = X.B5.armSide(p, ex.contacts, 'r', spec); worst = Math.max(worst, q.__err.grip); delete q.__err;
  const C = require('./families/eq-cable'); q = C.mirrorArm(q); ex.poses[n] = q;
}
const W0 = L.fk(ex.poses.stand, ex.contacts);
ex.props = (ex.props || []).filter((p) => p.kind !== 'band').concat(require('./families/b5-bandpull').feetBands());
const Wb = L.fk(ex.poses.bottom, ex.contacts);
const st = ex.exercise.kinematics.find((k) => k.measure.startsWith('Step length'));
if (st) st.peak = `${st.peak}; a band under each foot, hands ${Math.round(EQ.gripPoint(W0, 'r').p[1])} cm high standing, ${Math.round(EQ.gripPoint(Wb, 'r').p[1])} cm at the bottom`;
// each strand starts under its own foot and may lie along that shin (feet, shins and calves skipped); thighs and trunk are checked
const rep = X.check(ex, { planted: ['leg_r'], bands: true, bandSkip: /^(hand|thumb|forearm|foot|shank|calf)_/ });
rep.armErr = +worst.toFixed(2);
if (worst > 1) rep.bad.push(`hands off the band ends by ${worst} cm`);
X.finish(ex, rep, 'Band Lunges');
