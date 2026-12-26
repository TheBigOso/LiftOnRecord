// Band twist.
// Standing
// side-on to a rack upright with the band tied at chest height on the athlete's right (authored right; the player
// mirrors for the left). Feet a little wider than the hips, knees soft (planted leg contacts). Both hands on the handle,
// arms long in front of the chest. Start turned toward the anchor; turn away across the body to the left at chest height
// as the pelvis (root yaw over the planted feet) and the ribs (spine rotation, mostly thoracic) turn together, pause,
// return slowly. Built with the band twist builder in build/families/b7-09.js (after author-band-twist-up-down.js).
const L = require('./lib');
const D = require('./families/b7-09');
const B5 = require('./families/b5-bandcore');

const meta = D.mkMeta('band-twist-up-down', {
  id: 'band-twist', name: 'Band twist', url: '',
  aliases: ['Band horizontal woodchop', 'Standing band rotation', 'Band trunk twist'],
  exercise: { bodyPart: 'Waist (obliques)', plane: 'Transverse' },
  labels: ['Arms long toward the anchor', 'Turn away', 'Pause', 'Turn back slowly', 'Reset'],
  guideLabels: ['Hands sweep across at chest height', 'Arms long'],
  cues: [
    'Stand side-on to the anchor, band tied at chest height. Feet a little wider than the hips, knees soft. Turn toward the anchor, both hands on the handle, arms long in front of the chest.',
    'Breathe out and turn away from the anchor, sweeping the hands across at chest height; ribs and hips turn together.',
    'Brief pause turned away; chest up, arms long, feet planted.',
    'Turn back toward the anchor slowly, resisting the band.',
    'Reset facing the anchor and repeat. Turn around to train the other side.',
  ],
  mistakes: [
    ['Pulling with the arms (elbows bending)', 'Keep the arms long; the trunk does the turning.'],
    ['Twisting only the lower back with the hips locked', 'Let the hips pivot over the feet and the ribs turn with them.'],
    ['Letting the band snap you back', 'Return slowly, about 1.5 s.'],
    ['Hands dropping or rising', 'Keep the hands at chest height through the whole arc.'],
    ['Feet spinning', 'Keep both feet planted; the knees stay soft.'],
  ],
});
const r = D.bandTwist(meta, { anchor: [40, 128, 74], elev: -6, side: -0.04, arm: (f) => 50 - 6 * (1 - f) });
const ex = r.ex;
D.setKin(ex, 'Tempo', 'setup', 'Arms long 0.6 s'); D.setKin(ex, 'Tempo', 'peak', '1 s across, 0.3 s pause, 1.5 s back, 0.5 s reset');
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], bands: true, bandSkip: /^(hand|thumb|forearm)_/ });
rep.err = r.err;
D.finish(ex, rep, 'Band twist');
