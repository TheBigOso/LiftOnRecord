// Machine Belt Single Leg Romanian Deadlift: the authored
// single-leg Romanian deadlift (standing on the right leg, the left leg reaching back in line with the trunk, flat back) on
// a plate-loaded belt squat machine: the load hangs from a hip belt (held item kind 'sled', item 'belt', on the pelvis)
// whose front ring rides the end of a lever pivoting low in front; the arms hang free. Dense keys, each root shifted
// fore-aft over the planted right foot so the ring stays on the lever's arc. Authored on the right (standing) leg.
// Family gear-g3lower.js beltAuthor / leverFromBase.
const G = require('./families/gear-g3lower');
G.beltAuthor('lever-belt-single-leg-romanian-deadlift', 'single-leg-dumbbell-romanian-deadlift', { hands: 'free', ring: 21, ringY: 12, fit: { x: [-30, 100], y: [-88, -30] }, params: { armZ: 0, endKind: 'pad', endSize: [5, 5, 5], range: [-60, 60], load: 'plates', plateAt: 0.25, pads: [] } });
