// Barbell Sumo Romanian Deadlift:
// a Romanian deadlift from a wide sumo stance. Feet wide (ankle centres 70 cm apart), toes out 30 degrees, knees soft
// (about 20 degrees at the bottom) and pushed out over the toes; overhand grip with the hands inside the knees (34 cm
// between the handle centres), arms straight. From standing tall with the bar in front of the hips, the hips push back
// with a flat back and the bar slides down between the knees to about mid-shin, plates well off the floor; then the hips
// drive forward to stand tall. The bar hangs from straight arms just clear of the legs and the root is balanced over
// mid-foot (b8-14.js rdl: the hinge of author-barbell-stiff-legged-deadlift.js with the stance, knee-out pole and grip as
// parameters); the arms are checked against the legs. Bilateral.
const Z = require('./families/b8-14');
const meta = require('./meta/barbell-sumo-romanian-deadlift.json');
const E = (k, v) => +(process.env[k] ?? v);
Z.rdl(meta, { name: 'Barbell Sumo Romanian Deadlift', half: E('HALF', 35), toe: 30, kneeOut: true, gw: E('GW', 34), kneeTop: 6, kneeB: E('KB', 20), hipMax: E('HIP', 100), armsInside: true, clear: 1.2, zr: 62, rows: (set) => {
  set('Stance', 'setup', `Ankle centres ${2 * E('HALF', 35)} cm apart, toes out 30°, knees pushed out over the toes; hands ${E('GW', 34)} cm apart inside the knees`); set('Stance', 'peak', 'Unchanged (feet planted)');
} });
