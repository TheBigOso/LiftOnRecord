// Barbell Hook grip Deadlift:
// conventional deadlift from the floor with a hook grip. Feet about hip width under the bar, toes out 8 degrees, both feet
// planted. Overhand hook grip just outside the knees (54 cm between the handle centres; the thumb wrapped under the index
// and middle fingers is not resolved by the hand model, which shows a closed overhand grip), arms straight. Plates on the
// floor at the start, bar over mid-foot, flat back; pull with the bar sliding up the shins and thighs to a tall lockout,
// lower the same way. Bilateral. Family b7-11.js deadlift().
const { deadlift } = require('./families/b7-11');
const meta = require('./meta/barbell-hook-grip-deadlift.json');
const E = (k, v) => +(process.env[k] ?? v);
deadlift(meta, { half: 13, toe: 8, gw: 54, kneeB: E('KB', 82), grip: 'over', rows: (set, i) => {
  set('Grip', 'setup', `Overhand hook grip, ${i.GW} cm between the handle centres (just outside the knees)`); set('Grip', 'peak', 'Unchanged; arms straight throughout');
} });
