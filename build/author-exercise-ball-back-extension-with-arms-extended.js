// Exercise Ball Back Extension With Arms Extended:
// kneeling behind a 55 cm stability ball, toes tucked (planted),
// hips and belly on the ball, arms reaching forward in line with the trunk. From rounded over the ball, the trunk extends
// until it lines up with the thighs, holds, and lowers. Bilateral.
// Gear: stability ball prop (src/gear/attach.js). Builder: build/families/b8-50.js backExtension.
const F = require('./families/b8-50');
const { backExtMeta } = require('./families/b8-50-meta');
const meta = backExtMeta({ id: 'exercise-ball-back-extension-with-arms-extended', name: 'Exercise Ball Back Extension With Arms Extended', url: '', aliases: ['Swiss ball back extension, arms forward', 'Ball back extension with long lever', 'Stability ball prone extension'], knees: 'down', arms: 'overhead', twist: 0 });
module.exports = { ex: F.backExtension(meta, { knees: 'down', arms: 'overhead', twist: 0 }) };
