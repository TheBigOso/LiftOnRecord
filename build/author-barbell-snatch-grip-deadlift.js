// Barbell Snatch grip Deadlift:
// deadlift from the floor with a wide snatch grip (80 cm between the handle centres, about twice the shoulder-joint width),
// overhand, arms straight. Feet a little wider than hip width (ankle centres 44 cm apart), toes out 28 degrees with the
// knees over the toes, planted. The wide grip lowers the bar relative
// to the shoulders, so the start has the hips lower and the knees more bent than a conventional pull; flat back, bar up
// the legs to a tall lockout (bar at the hip crease) and back down. Bilateral. Family b7-11.js deadlift().
const L = require('./lib');
const { deadlift } = require('./families/b7-11');
const meta = require('./meta/barbell-snatch-grip-deadlift.json');
const E = (k, v) => +(process.env[k] ?? v);
deadlift(meta, { half: E('HALF', 22), toe: E('TOE', 28), kneeOut: true, gw: E('GW', 80), kneeB: E('KB', 114), fs: [0, 0.06, 0.12, 0.19, 0.26, 0.33, 0.41, 0.5, 0.6, 0.7, 0.8, 0.9, 1], grip: 'over', sc: { protract: 4, elevate: -6 }, rows: (set, i) => {
  set('Grip', 'setup', `Snatch grip, overhand: ${i.GW} cm between the handle centres (shoulder joints ${L.r1(2 * i.Wb.shoulder_r.p[2])} cm apart)`); set('Grip', 'peak', `Unchanged; bar at the hip crease at lockout (${L.r1(i.bt.c[1])} cm high)`);
} });
