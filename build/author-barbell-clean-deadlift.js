// Barbell Clean Deadlift: a
// deadlift from the clean start position. Feet about hip width (ankle centres 26 cm apart), toes out 8 degrees, bar over
// mid-foot; clean grip just outside the legs (58 cm between the handle centres), arms straight. Hips start lower than in a
// conventional deadlift (knees about 88 degrees) with the chest up and the shoulders over the bar; the knees move back as
// the bar leaves the floor, the back angle is held to above the knees, then the hips drive through to a tall lockout.
// Lowered along the same path to the floor. Bilateral. Family b7-11.js deadlift().
const L = require('./lib');
const { deadlift } = require('./families/b7-11');
const meta = require('./meta/barbell-clean-deadlift.json');
const E = (k, v) => +(process.env[k] ?? v);
deadlift(meta, { half: 13, toe: 8, gw: E('GW', 58), clear: 1.2, kneeB: E('KB', 88), grip: 'over', spine: { l5: -3, t12: 0, t6: 1 }, sc: { protract: 4, elevate: -6 }, kneeExp: 1.3, hipExp: 1.8, rows: (set, i) => {
  set('Stance', 'setup', `Ankle centres 26 cm apart, toes out 8°; clean grip ${i.GW} cm between the handle centres, just outside the legs`); set('Stance', 'peak', 'Unchanged (feet planted)');
} });
