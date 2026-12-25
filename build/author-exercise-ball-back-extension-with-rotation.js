// Exercise Ball Back Extension With Rotation:
// kneeling behind a 55 cm stability ball, toes tucked (planted), hips
// and belly on the ball, fingertips behind the head. The trunk extends off the ball and turns to one side as it rises,
// holds, returns and lowers; the next rep turns to the other side. Bilateral (both sides in one loop).
// Gear: stability ball prop (src/gear/attach.js). Builder: build/families/b8-50.js backExtension.
const F = require('./families/b8-50');
const { backExtMeta } = require('./families/b8-50-meta');
const meta = backExtMeta({ id: 'exercise-ball-back-extension-with-rotation', name: 'Exercise Ball Back Extension With Rotation', url: '', aliases: ['Swiss ball back extension with twist', 'Rotating ball back extension', 'Stability ball twisting hyperextension'], knees: 'down', arms: 'head', twist: 36 });
module.exports = { ex: F.backExtension(meta, { knees: 'down', arms: 'head', twist: 36 }) };
