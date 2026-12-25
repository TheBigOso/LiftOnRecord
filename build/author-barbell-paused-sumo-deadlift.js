// Barbell Paused Sumo Deadlift:
// sumo deadlift from the floor with a one-second pause when the bar is just below the knees. Wide stance (ankle centres 80
// cm apart), toes out 40 degrees, knees pushed out, shins close to the bar; overhand grip with the hands inside the knees
// (34 cm between the handle centres), arms straight. Pull the plates off the floor, stop and hold with the bar just under
// the knees, then finish to a tall lockout and lower the plates to the floor. The bar clears the shins along its inner
// length and the arms are checked against the knees. Bilateral. b8-41.js deadlift8 (b7-11.js deadlift with a pause key).
const L = require('./lib');
const { deadlift8 } = require('./families/b8-41');
const meta = require('./meta/barbell-paused-sumo-deadlift.json');
const E = (k, v) => +(process.env[k] ?? v);
const FS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.62, 0.75, 0.88, 1], K = E('PK', 3);
deadlift8(meta, { half: E('HALF', 40), toe: E('TOE', 40), gw: E('GW', 34), clear: 1.5, kneeB: E('KB', 84), grip: 'over', zr: 62, armsInside: true, kneeOut: true, fs: FS, pauseIdx: K, spine: { l5: -3, t12: 0, t6: 2 }, sc: { protract: 4, elevate: -6 }, rows: (set, i) => {
  set('Stance', 'setup', `Ankle centres ${2 * E('HALF', 40)} cm apart, toes out ${E('TOE', 40)}°; hands ${i.GW} cm apart inside the knees (arms ${i.armLeg.d} cm or more off the legs)`); set('Stance', 'peak', 'Unchanged (feet planted)');
  const Wp = i.F.fk(i.poses[`p${K}`]), EQ = require('./families/equip'), BB = require('./families/barbell'), bp = EQ.barAt(Wp, BB.GRIP);
  console.log(`  pause: bar ${L.r1(bp.c[1])} cm, knee ${L.r1(Wp.knee_r.p[1])} cm`);
  set('Pause', 'setup', 'Plates on the floor'); set('Pause', 'peak', `1 s hold with the bar ${L.r1(bp.c[1])} cm up, ${L.r1(Wp.knee_r.p[1] - bp.c[1])} cm below the knee joints`);
} });
