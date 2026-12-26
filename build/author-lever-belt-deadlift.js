// Machine Belt Deadlift: the authored dumbbell-deadlift
// movement (hips back and knees bent together to mid-shin, flat back) on a plate-loaded belt squat machine (prop kind
// 'lever_machine', calf_raise preset re-fitted): the load hangs from a hip belt (held item kind 'sled', item 'belt',
// mounted on the pelvis) whose front ring rides the end of a lever pivoting low in front; the arms hang free. The base loop
// is resampled densely and each key's root is shifted fore-aft over the planted feet so the ring stays on the lever's arc.
// Family gear-g3lower.js beltAuthor / leverFromBase.
const G = require('./families/gear-g3lower');
G.beltAuthor('lever-belt-deadlift', 'dumbbell-deadlift', { hands: 'free', ring: 17, ringY: -2, fit: { x: [40, 140], y: [-90, -20] } });
