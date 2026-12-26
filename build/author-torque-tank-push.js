// Torque Tank Push: pushing a Torque Tank, a
// self-propelled push sled with tall handles, across the floor. Compared with the low-handle power sled push the hands sit
// higher (about chest height, 118 cm) and the body leans less (root pitched 28 degrees), arms long, short driving steps
// on the balls of the feet. Drawn with the power sled gear (prop kind 'sled', type power_sled, style push; its poles rise
// to the hands). Bilateral. Family gear-g3lower.js sledWalk.
const G = require('./families/gear-g3lower');
G.sledWalk('torque-tank-push', { style: 'push', step: 40, period: 0.6, pitch: -28, knee: 20, fwd: 46, handY: 118 });
