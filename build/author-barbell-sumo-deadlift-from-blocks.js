// Barbell Sumo Deadlift from Blocks:
// sumo deadlift with the plates resting on 10 cm pulling blocks. Wide stance (ankle centres 80 cm apart), toes
// out 40 degrees, shins close to the bar; overhand grip with the hands inside the knees (34 cm between the handle centres),
// arms straight. Start with the plates on the blocks, hips low and trunk fairly upright, back flat; push the knees out and
// stand to a tall lockout, then lower the plates back onto the blocks. The bar is kept clear of the shins along its whole
// inner length and the arms are checked against the knees. Bilateral. Family b7-11.js deadlift().
const L = require('./lib');
const { deadlift } = require('./families/b7-11');
const meta = require('./meta/barbell-sumo-deadlift-from-blocks.json');
const E = (k, v) => +(process.env[k] ?? v);
deadlift(meta, { half: E('HALF', 40), toe: E('TOE', 40), gw: E('GW', 34), clear: 1.5, kneeB: E('KB', 78), blockH: 10, grip: 'over', zr: 62, armsInside: true, kneeOut: true, spine: { l5: -3, t12: 0, t6: 2 }, sc: { protract: 4, elevate: -6 }, rows: (set, i) => {
  set('Stance', 'setup', `Ankle centres ${2 * E('HALF', 40)} cm apart, toes out ${E('TOE', 40)}°; hands ${i.GW} cm apart inside the knees (arms ${i.armLeg.d} cm or more off the legs)`); set('Stance', 'peak', 'Unchanged (feet planted)');
  set('Block height', 'setup', `Plates on 10 cm blocks: bar centre ${L.r1(i.bb.c[1])} cm above the floor at the start`); set('Block height', 'peak', `Lockout bar height ${L.r1(i.bt.c[1])} cm`);
} });
