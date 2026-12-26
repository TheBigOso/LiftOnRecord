// Cable Incline Single Arm Y Raise Wrist Straps with Back Support: seated back on an adjustable bench set to about
// 55 degrees (back and head on the pad, feet planted: leg contacts) facing low pulleys at the foot end; the right arm (authored right; the player mirrors it), the left hand resting by the seat;
// a wrist cuff (the gear-pack ankle-strap cuff worn on the forearm just above the wrist), hands open. From beside the thighs the arm rises forward and up into a Y about 30 degrees out from the trunk line,
// palms forward and thumbs up, elbow soft, then lowers along the same path. Family build/families/b7-06.js (yRaise).
const K = require('./families/b7-06');

const ID = 'cable-incline-single-arm-y-raise-wrist-straps-with-back-support';
const meta = K.writeMeta(K.yRaiseSpec({ id: ID, name: 'Cable Incline Single Arm Y Raise Wrist Straps with Back Support', url: '', two: false, strap: true }));
const { ex, rep } = K.yRaise({ meta, id: ID, two: false, strap: true });
console.log(K.summary('Cable Incline Single Arm Y Raise Wrist Straps with Back Support', ex, rep));
