// Barbell Frog Stance Deadlift:
// deadlift from the floor in a frog stance: heels close together (ankle centres 16 cm apart) with the toes turned out 36
// degrees so the knees open wide over the toes; narrow overhand grip with the hands inside the knees (26 cm between the
// handle centres), arms straight. Start with the plates on the floor, hips low, trunk fairly upright, back flat; push the
// knees out and stand up to a tall lockout, then lower the same way. The bar is kept 4 cm off the shins (room for the hands and
// forearms in front of them) and the arms are checked against the legs.
// Bilateral. Family b7-11.js deadlift().
const L = require('./lib');
const { deadlift } = require('./families/b7-11');
const meta = require('./meta/barbell-frog-stance-deadlift.json');
const E = (k, v) => +(process.env[k] ?? v);
deadlift(meta, { half: E('HALF', 8), toe: E('TOE', 36), gw: E('GW', 26), kneeB: E('KB', 94), grip: 'over', zr: 40, clear: E('CLR', 4), armsInside: true, kneeOut: true, spine: { l5: -3, t12: 0, t6: 2 }, sc: { protract: 4, elevate: -6 }, rows: (set, i) => {
  set('Stance', 'setup', `Heels ${2 * E('HALF', 8)} cm apart (ankle centres), toes out ${E('TOE', 36)}°, knees ${L.r1(2 * i.Wb.knee_r.p[2])} cm apart at the start`); set('Stance', 'peak', `Hands ${i.GW} cm apart inside the knees; arms ${i.armLeg.d} cm or more off the legs`);
} });
