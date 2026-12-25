// Power Sled Backward Push: facing a plate-loaded
// power sled (prop kind 'sled', type power_sled, style push: the sled's upright poles) with both hands on the poles at about
// chest height, arms nearly straight, hips sitting back and knees bent, and driving it backward with short backward steps
// that land on the balls of the feet (the push-style sled, not the strap drag of power-sled-rear-drag). The steps are a
// forward walk (b4-power.js gait) played backward in time; the sled follows the hands' midpoint along the floor, and the
// loop restarts at the start mark. Bilateral. Family build/families/b8-03.js sledBack; meta from the sled rear drag.
const B7 = require('./families/b7-01');
B7.metaFrom({
  id: 'power-sled-backward-push', name: 'Power Sled Backward Push', base: 'power-sled-rear-drag',
  url: '',
  aliases: ['Backward sled push', 'Reverse sled push (hands on the poles)', 'Backpedal sled push'],
  cues: ['Face the sled with both hands on its upright poles at about chest height, arms nearly straight, hips sitting back and knees bent.',
    'Drive the sled backward with short, quick backward steps, landing on the balls of the feet and pushing through the front of the foot; knees stay bent, arms stay long.',
    'Stop with the feet together and the hands still on the poles.'],
  mistakes: [['Pulling with the arms', 'Keep the arms long; the legs move the sled.'], ['Standing up straight', 'Stay low with the knees bent and the hips back.'], ['Big backward steps', 'Short, quick steps under the hips.']],
  set: { 'exercise.equipment': ['Power sled (plate-loaded, upright poles)'] },
});
require('./families/b8-03').sledBack('power-sled-backward-push', { step: 42, period: 0.62, pitch: -6, knee: 34, fwd: 42, handY: 110, out: 3 });
