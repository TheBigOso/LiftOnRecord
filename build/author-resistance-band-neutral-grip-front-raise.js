// Resistance Band Neutral Grip Front Raise:
// standing tall on the middle of the band, feet about hip width (planted leg contacts),
// knees soft, one band end under the ball of each foot. Hands start in front of the thighs, palms facing each other
// (neutral grip, thumbs up); both straight arms (soft elbows) rise straight forward, about 80 degrees in front of the
// frontal plane, to shoulder height, then lower slowly against the band. 2 s up, 0.4 s at the top, 2.2 s down.
// Bilateral. Built with the standing band raise builder in build/families/b6-11.js (as author-resistance-band-standing-y-raise.js).
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const F = require('./families/b6-11');
const B8 = require('./families/b8-09');
const meta = B8.cloneMeta('resistance-band-standing-y-raise', 'resistance-band-neutral-grip-front-raise', {
  name: 'Resistance Band Neutral Grip Front Raise', aliases: ['Band hammer-grip front raise', 'Band front raise, palms in', 'Standing band neutral front raise'],
  ref: B8.gv(22186, 'resistance-band-neutral-grip-front-raise-female', 'Resistance Band Neutral grip Front Raise'),
  bodyPart: 'Shoulders (front deltoid)', mechanics: 'Isolation (shoulder flexion)', plane: 'Sagittal',
  muscles: { target: ['ant_deltoid*'], synergist: ['lat_deltoid*', 'pec*', 'serratus*', 'upper_traps*'], stabilizer: ['core', 'spinal_extensors*', 'forearm_flexors*'] },
  effort: [0.2, 0.9, 1, 0.6, 0.2],
  notes: { ant_deltoid: 'Prime mover: raises the straight arm forward (shoulder flexion).', lat_deltoid: 'Helps lift the arm.', pec: 'The upper (clavicular) chest helps flex the shoulder.', serratus: 'Turns the shoulder blade up as the arm rises.', upper_traps: 'Steady the shoulder girdle; should not shrug.', core: 'Stops the trunk leaning back.', spinal_extensors: 'Hold the trunk tall.', forearm_flexors: 'Grip the band.' },
  phaseLabels: [null, 'Raise forward', 'Arms at shoulder height'],
  cues: ['Stand on the middle of the band, feet hip width, knees soft; hold an end in each hand in front of the thighs, palms facing each other.',
    'Breathe out and raise both straight arms forward to shoulder height, thumbs up.',
    'Arms level with the shoulders, palms facing each other; ribs down, shoulders away from the ears.',
    'Lower slowly in about 2 s against the band.',
    'Brief pause in front of the thighs, then repeat.'],
  mistakes: [['Leaning back to swing the band up', 'Ribs down, glutes and abs braced; use a lighter band.'], ['Raising above shoulder height with a shrug', 'Stop at shoulder height with the shoulders down.'], ['Bending the elbows to shorten the lever', 'Keep the arms long with the elbows soft.'], ['Letting the band snap the arms down', 'Lower over about 2 s.']],
  kin: [['Shoulder elevation', 'From the arms by the thighs to about 90 degrees (shoulder height) (clinical opinion)'], ['Plane of elevation', 'Straight forward, about 80-90 degrees in front of the frontal plane (clinical opinion)']],
  rx: ['2-3', '10-15', '2-0.4-2.2-0.6 (up-hold-down-pause, seconds)', '1-3 times a week', 'Stronger band, then a slower lowering'],
  camera: 'side',
});
const R = F.standingRaise(meta, { plane: 82, e0: 12, e1: 90, palm: 'thumbUp', axial: 0, pron: 90, flex: [12, 10], sc: (f) => ({ protract: r1(2 + 6 * f), elevate: r1(6 * f * f) }) });
const { ex, rep, err, Wb, Wt } = R, set = H.setKin(ex);
set('Shoulder elevation', 'setup', `≈${Math.round(F.humElev(Wb))}° (hands in front of the thighs)`); set('Shoulder elevation', 'peak', `≈${Math.round(F.humElev(Wt))}° (arms at shoulder height)`);
set('Plane of elevation', 'setup', `≈${Math.round(F.planeDeg(Wb))}° in front of the frontal plane`); set('Plane of elevation', 'peak', `≈${Math.round(F.planeDeg(Wt))}°`);
set('Elbow flexion', 'setup', `≈${Math.round(F.elbowAng(Wb))}°`); set('Elbow flexion', 'peak', `≈${Math.round(F.elbowAng(Wt))}°`);
set('Tempo', 'setup', 'Pause 0.6 s at the thighs'); set('Tempo', 'peak', '2.0 s up, 0.4 s at the top, 2.2 s down');
console.log(`Resistance Band Neutral Grip Front Raise: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)}\n  ${JSON.stringify(rep)}`);
