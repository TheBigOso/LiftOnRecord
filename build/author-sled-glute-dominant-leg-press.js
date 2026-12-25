// Sled Glute Dominant Leg Press: 45-degree sled leg
// press (prop kind 'sled', type leg_press, sled mode) with the feet placed high on the plate and a little wider than the
// hips, toes out, so the hips flex deeply and the glutes do more of the work. Seated with the back on the 60-degree pad,
// hands on the side handles; the sled travels down its rails until the knees are bent about 100 degrees and the thighs
// come toward the chest, then is pressed back up through the heels. Bilateral. Family gear-g3lower.js (legPressAuthor).
const G = require('./families/gear-g3lower');
G.legPressAuthor('sled-glute-dominant-leg-press', { mode: 'sled', seat: { x: -30, y: 42, d: 40, w: 46, t: 8 }, back: { x: -48, y: 44, h: 70, w: 46, t: 9, angle: 60 }, dirDeg: 45, plateTilt: 30, h: 5, stance: 17, toe: 15, kTop: 10, kBot: 100, plate: { w: 76, h: 60, t: 4 } });
