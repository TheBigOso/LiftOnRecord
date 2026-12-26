// Machine Belt Squat: the authored bodyweight-squat
// movement on a plate-loaded belt squat machine (prop kind 'lever_machine', custom geometry on the calf_raise preset): the load
// hangs from a hip belt (held item kind 'sled', item 'belt', riding on the pelvis so it tips with it) whose front ring sits on
// the end of a lever pivoting in front of and below the athlete; the arm runs back along the midline. The base loop is
// resampled densely and each key's root is shifted fore-aft over the planted feet so the ring stays exactly on the lever's
// arc; the hands hold a fixed handle bar in front (solved per key). Family gear-g3lower.js beltAuthor / leverFromBase.
// GYM-242: the belt is fitted snugly round the hips (params.loop, src/gear/g3lower-sledbelt.js): its centre sits BELT_OFF
// (pelvis frame: forward, up) from the hip joints' midpoint, at the top of the glutes, with LOOP semi-axes (side, front-back)
// so the strap lies on the hips all round, and the front ring (and the lever end) on the front of the loop.
const G = require('./families/gear-g3lower');
const BELT_OFF = [3.5, 4], LOOP = [20.5, 14.5];
const ring = BELT_OFF[0] + LOOP[1], ringY = BELT_OFF[1];
const belt = { id: 'belt', kind: 'sled', params: { item: 'belt', mount: 'pelvis', ring: LOOP[1], ringY: 0, loop: LOOP }, attach: { joint: 'pelvis', offset: [BELT_OFF[0], BELT_OFF[1], 0] } };
G.beltAuthor('lever-belt-squat', 'bodyweight-squat', { fit: { x: [40, 140], y: [-90, -20] }, ring, ringY, extraProps: [belt] });
