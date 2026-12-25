// Exercise Ball Back Extension With Knees Off Ground:
// hips on a 55 cm stability ball, legs long with the balls of the
// feet on the floor (planted, knees off the ground), fingertips behind the head. From rounded over the ball, the trunk
// extends until it lines up with the legs, holds, and lowers. Bilateral.
// Gear: stability ball prop (src/gear/attach.js). Builder: build/families/b8-50.js backExtension.
const F = require('./families/b8-50');
const { backExtMeta } = require('./families/b8-50-meta');
const meta = backExtMeta({ id: 'exercise-ball-back-extension-with-knees-off-ground', name: 'Exercise Ball Back Extension With Knees Off Ground', url: '', aliases: ['Straight-leg ball back extension', 'Swiss ball back extension on the toes', 'Stability ball hyperextension, legs long'], knees: 'up', arms: 'head', twist: 0 });
module.exports = { ex: F.backExtension(meta, { knees: 'up', arms: 'head', twist: 0 }) };
