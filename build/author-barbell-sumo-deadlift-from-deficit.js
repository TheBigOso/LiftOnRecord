// Barbell Sumo Deadlift from Deficit:
// sumo deadlift standing on a solid 2.5 cm platform (a low deficit, about one plate thick) (110 cm wide, so it fits between the plates, which start on
// the floor). Wide stance (ankle centres 80 cm apart), toes out 40 degrees, knees pushed out over the toes, shins close to
// the bar; overhand grip with the hands inside the knees (34 cm between the handle centres), arms straight. Start with the
// plates on the floor, hips low and trunk fairly upright, back flat; push the knees out and stand to a tall lockout, then
// lower the plates back to the floor. The bar clears the shins along its inner length, the arms are checked against the
// knees and the body against the platform. Bilateral. b8-41.js deadlift8 (b7-11.js deadlift with a platform).
const L = require('./lib');
const { deadlift8 } = require('./families/b8-41');
const meta = require('./meta/barbell-sumo-deadlift-from-deficit.json');
const E = (k, v) => +(process.env[k] ?? v);
const PL = { h: E('PH', 2.5), x0: -22, x1: 32, w: 110 };
deadlift8(meta, { half: E('HALF', 40), toe: E('TOE', 40), gw: E('GW', 34), clear: 1.5, kneeB: E('KB', 90), platform: PL, grip: 'over', zr: 62, armsInside: true, kneeOut: true, spine: { l5: -3, t12: 0, t6: 2 }, sc: { protract: 4, elevate: -6 }, rows: (set, i) => {
  set('Stance', 'setup', `Ankle centres ${2 * E('HALF', 40)} cm apart, toes out ${E('TOE', 40)}°; hands ${i.GW} cm apart inside the knees (arms ${i.armLeg.d} cm or more off the legs)`); set('Stance', 'peak', 'Unchanged (feet planted on the platform)');
  set('Deficit', 'setup', `${PL.h} cm platform, ${PL.w} cm wide (the plates sit outside it on the floor): bar centre ${L.r1(i.bb.c[1])} cm above the floor, ${L.r1(i.bb.c[1] - PL.h)} cm above the feet`); set('Deficit', 'peak', `Lockout bar height ${L.r1(i.bt.c[1])} cm; body at least ${i.sw.bodyBox} cm off the platform`);
} });
