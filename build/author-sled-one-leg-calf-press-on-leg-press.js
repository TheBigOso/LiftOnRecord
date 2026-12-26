// Sled One Leg Calf Press on Leg Press: single-leg calf
// press on the 45-degree leg press sled (prop kind 'sled', type leg_press). Seated with the back on the pad (55 degrees back
// from vertical), hands on the side handles; only the ball of the right foot on the bottom edge of the footplate, knee held
// at about 12 degrees, the left foot resting on the floor beside the seat. The knee stays still: the ankle alone moves the
// sled, from a calf stretch (15 degrees past flat) to pointed toes (30 degrees the other way); for each ankle angle the sled
// travel is solved so the knee angle stays the same. Authored on the right leg. Family gear-g3lower.js legPress (calf mode).
const G = require('./families/gear-g3lower');
G.legPressAuthor('sled-one-leg-calf-press-on-leg-press', { mode: 'sled', legs: 'r', seat: { x: -30, y: 42, d: 40, w: 46, t: 8 }, back: { x: -48, y: 44, h: 70, w: 46, t: 9, angle: 55 }, dirDeg: 45, plateTilt: 28, h: -5, footOff: -30, stance: 10, toe: 6, handleZ: 34, freeFoot: [30, 16], calf: { knee: 12, dorsi: 15, plantar: 30 } });
