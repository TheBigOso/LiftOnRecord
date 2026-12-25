// Band Standing Torso Rotation.
// Standing side-on to a rack upright with the band tied at chest height
// on the athlete's right (authored right; the player mirrors). Feet about shoulder width, knees soft (planted leg
// contacts). Both hands hold the handle close in front of the sternum, elbows bent and held there, so the hands stay
// fixed to the chest: the rotation comes from the trunk only (shorter lever than the arms-long band twist). Start turned
// toward the anchor, rotate away to the left (pelvis yaw over the planted feet plus spine rotation, mostly thoracic),
// pause, return slowly. Built with the band twist builder in build/families/b7-09.js.
const L = require('./lib');
const D = require('./families/b7-09');

const meta = D.mkMeta('band-twist-up-down', {
  id: 'band-standing-torso-rotation', name: 'Band Standing Torso Rotation', url: '',
  aliases: ['Band torso rotation', 'Standing band trunk rotation, hands at the chest', 'Band short-lever rotation'],
  exercise: { bodyPart: 'Waist (obliques)', plane: 'Transverse', difficulty: 'Beginner' },
  labels: ['Hands at the chest, turned to the anchor', 'Rotate away', 'Pause', 'Rotate back slowly', 'Reset'],
  guideLabels: ['Hands stay at the chest as the trunk turns', 'Elbows stay bent'],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.6, label: 'Hands stay at the chest as the trunk turns' }],
  cues: [
    'Stand side-on to the anchor, band tied at chest height, feet about shoulder width, knees soft. Hold the handle with both hands against the front of the chest, elbows bent, and turn toward the anchor.',
    'Breathe out and rotate the trunk away from the anchor; the hands stay glued to the chest.',
    'Brief pause turned away; tall chest, hips square over the feet.',
    'Rotate back toward the anchor slowly, resisting the band.',
    'Reset and repeat. Turn around to train the other side.',
  ],
  mistakes: [
    ['Pushing the hands away from the chest', 'Keep the hands at the sternum so the trunk does the work.'],
    ['Turning only the shoulders', 'Let the hips pivot a little with the ribs.'],
    ['Leaning toward or away from the anchor', 'Stay tall and centred over both feet.'],
    ['Snapping back', 'Return slowly, about 1.5 s.'],
    ['Holding the breath', 'Breathe out as you turn away.'],
  ],
});
const r = D.bandTwist(meta, { anchor: [40, 125, 74], half: 20, loc0: [1, -0.5, 0], elev: -27, side: 0, arm: () => 34, yaw: [20, -20], rot: [34, -38],
  guess: () => ({ plane: 80, elev: 45, axial: 0, pron: 60, flex: 95 }) });
const ex = r.ex;
D.setKin(ex, 'Tempo', 'setup', 'Hands at the chest 0.6 s'); D.setKin(ex, 'Tempo', 'peak', '1 s away, 0.3 s pause, 1.5 s back, 0.5 s reset');
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], bands: true, bandSkip: /^(hand|thumb|forearm)_/ });
rep.err = r.err;
D.finish(ex, rep, 'Band Standing Torso Rotation');
