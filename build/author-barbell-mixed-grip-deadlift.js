// Barbell Mixed grip Deadlift:
// conventional deadlift from the floor with a mixed (over-under) grip: right hand overhand (palm toward the body), left hand
// underhand (palm forward), 54 cm between the handle centres, both arms locked straight. Feet about hip width, toes out 8
// degrees, planted. Plates on the floor at the start, flat back, bar up the shins and thighs to a tall lockout and back
// down. The two arms are solved separately onto the same mirrored grip points, so the grip width is unchanged. Authored
// with the right hand over (the player's mirrored side puts the left hand over). Family b7-11.js deadlift().
const L = require('./lib');
const { deadlift } = require('./families/b7-11');
const meta = require('./meta/barbell-mixed-grip-deadlift.json');
const E = (k, v) => +(process.env[k] ?? v);
deadlift(meta, { half: 13, toe: 8, gw: 54, kneeB: E('KB', 82), grip: 'mixed', rows: (set, i) => {
  const W = i.Wb, palmL = L.Q.rot(W.wrist_l.q, [1, 0, 0]), palmR = L.Q.rot(W.wrist_r.q, [1, 0, 0]);
  set('Grip', 'setup', `Mixed: right palm toward the body (palm normal x ${palmR[0].toFixed(2)}), left palm forward (x ${palmL[0].toFixed(2)}); ${i.GW} cm between the handle centres`); set('Grip', 'peak', 'Unchanged; both elbows straight');
} });

