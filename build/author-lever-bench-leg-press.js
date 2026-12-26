// Machine Bench Leg Press: lying back on a steeply reclined
// bench-style leg press (prop kind 'sled', type leg_press, lever mode: the back pad 75 degrees back from vertical, a short
// seat under the hips), hands on the side handles; both feet on a plate carried by a lever that swings up and away at
// about 65 degrees to the floor. The knees go from nearly straight to about 95 degrees and back, the ball of each foot
// staying on its spot of the plate. Bilateral. Family build/families/gear-g3lower.js (legPress / legPressAuthor).
const G = require('./families/gear-g3lower');
G.legPressAuthor('lever-bench-leg-press', { mode: 'lever', seat: { x: -10, y: 46, d: 36, w: 40, t: 8 }, back: { x: -28, y: 48, h: 110, w: 40, t: 9, angle: 75 }, dirDeg: 65, plateTilt: 10, h: 0, radius: 100, stance: 13, toe: 8, kTop: 10, kBot: 95, thighRise: 45 });
