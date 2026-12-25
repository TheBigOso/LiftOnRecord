// Exercise Ball Back Extension With Hands Behind Head:
// kneeling behind a 55 cm stability ball, toes tucked
// (planted), hips and belly on the ball, fingertips behind the head with the elbows wide. From rounded over the ball, the
// trunk extends until it lines up with the thighs, holds, and lowers. Bilateral.
// Gear: stability ball prop (src/gear/attach.js). Builder: build/families/b8-50.js backExtension.
const F = require('./families/b8-50');
const { backExtMeta } = require('./families/b8-50-meta');
const meta = backExtMeta({ id: 'exercise-ball-back-extension-with-hands-behind-head', name: 'Exercise Ball Back Extension With Hands Behind Head', url: '', aliases: ['Swiss ball back extension, hands behind head', 'Prisoner ball back extension', 'Stability ball hyperextension'], knees: 'down', arms: 'head', twist: 0 });
module.exports = { ex: F.backExtension(meta, { knees: 'down', arms: 'head', twist: 0 }) };
