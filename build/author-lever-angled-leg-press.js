// Machine Angled Leg Press: both feet on the plate of a
// plate-loaded angled leg press whose plate swings on a lever (prop kind 'sled', type leg_press, lever mode): seated on the
// reclined seat (back pad 45 degrees), hands on the side handles; the plate is pushed up and away at about 30 degrees to
// the floor while the knees go from nearly straight to about 95 degrees and back. The ball of each foot stays on its spot
// of the plate. Bilateral. Family build/families/gear-g3lower.js (legPress / legPressAuthor).
const G = require('./families/gear-g3lower');
G.legPressAuthor('lever-angled-leg-press', { mode: 'lever', seat: { x: -20, y: 44, d: 40, w: 46, t: 8 }, back: { x: -38, y: 46, h: 70, w: 44, t: 9, angle: 45 }, dirDeg: 30, plateTilt: 22, h: -3, radius: 100, stance: 13, toe: 8, kTop: 10, kBot: 95 });
