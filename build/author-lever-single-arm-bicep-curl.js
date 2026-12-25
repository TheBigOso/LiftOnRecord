// Machine Single Arm Bicep Curl:
// the seated arm-curl machine of author-lever-bicep-curl.js (backs of the upper
// arms on a pad sloping about 40 degrees down and forward, one lever per side pivoting at the elbow, palms up) worked one
// arm at a time: the right arm curls from nearly straight to full elbow flexion and lowers under control while the left
// arm rests long on the pad holding its handle at the stop. Authored right (the player mirrors it). Family
// build/families/b8-29.js.
const F = require('./families/b8-29');
const meta = F.meta('lever-bicep-curl', {
  id: 'lever-single-arm-bicep-curl', name: 'Machine Single Arm Bicep Curl', url: '',
  aliases: ['Machine one-arm biceps curl', 'Single-arm machine curl', 'Iso-lateral arm-curl machine, one arm'],
  oneSide: true,
  exercise: { laterality: 'Unilateral', authoredSide: 'right' },
  cues: [
    'Sit with the chest against the pad edge and the backs of both upper arms on the pad; take both handles palms up, arms nearly straight. Work the right arm; the left arm stays long on the pad.',
    'Breathe out and curl the right handle up toward the shoulder, elbow staying on the pad.',
    'Squeeze the biceps at the top without letting the elbow lift off the pad.',
    'Breathe in and lower under control along the arc.',
    'Stop with the arm nearly straight, keeping tension on the biceps; switch arms after the set.',
  ],
  mistakes: [['Elbow lifting off the pad', 'Keep the back of the upper arm on the pad the whole rep.'], ['Leaning back to finish the curl', 'Chest stays against the pad edge; lighten the load.'], ['Dropping the handle', 'Lower under control.'], ['Twisting toward the working side', 'Keep the shoulders square to the pad.']],
});
meta.exercise.muscles.stabilizer = [...meta.exercise.muscles.stabilizer, 'obliques_r', 'obliques_l'];
meta.activation.obliques_r = meta.activation.core; meta.activation.obliques_l = meta.activation.core;
meta.exercise.muscleNotes = Object.assign({}, meta.exercise.muscleNotes, { obliques_r: 'Keep the trunk square against the one-sided pull.', obliques_l: 'Keep the trunk square against the one-sided pull.' });
require('fs').writeFileSync(require('path').join(__dirname, 'meta/lever-single-arm-bicep-curl.json'), JSON.stringify(require('./clean-meta')(meta), null, 1));
const ex = F.rebaseFrom('lever-bicep-curl', meta);
F.K9.parkArm(ex, 'l', 'top');
F.K9.setKin(ex, 'Grip', 'peak', 'Right palm up on the handle; left arm long on the pad, holding its handle at the stop');
F.finishVariant(ex, 'Machine Single Arm Bicep Curl');
