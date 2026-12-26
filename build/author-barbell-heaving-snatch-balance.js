// Barbell Heaving Snatch Balance:
// the bar on the upper back behind the neck with a wide snatch grip (86 cm between the handle centres), feet planted at
// about hip-to-shoulder width, toes out. Dip (knees bend, trunk upright), drive up onto the balls of the feet so the bar
// leaves the back, then push yourself down under it and catch it on locked arms overhead in a deep squat, feet staying in
// place; stand up with the bar overhead and lower it back onto the upper back. b8-12-oly.js backLift (b6-02.js oly kit:
// both arms solved onto the bar at every key and in-between, so the grip width stays constant). Bilateral.
const L = require('./lib');
const { r1 } = L;
const X = require('./families/b8-12-oly');
const meta = require('./meta/barbell-heaving-snatch-balance.json');
const E = (k, d) => +(process.env[k] ?? d);
const d = (v) => `≈${Math.round(v)}°`;
X.backLift(meta, {
  GW: E('GW', 86), launch: 5,
  make: ({ flat, roll, sc }) => ({
  dip: { feet: flat, knee: E('KD', 24), pitch: -4, x: -2, sc: sc(0, 10), neck: [2, 2] },
  drive: { feet: roll(E('RD', 14)), knee: 6, pitch: 0, sc: sc(0, 18), neck: [0, 0] },
  catch: { feet: flat, x: E('XC', -14), knee: E('KC', 90), pitch: E('PC', -26), spine: { l5: -4, t12: 0, t6: 0 }, sc: sc(0, 24), neck: [-2, -2] },
  absorb: { feet: flat, x: E('XA', -18), knee: E('KA', 105), pitch: E('PA', -32), spine: { l5: -5, t12: 0, t6: 0 }, sc: sc(0, 24), neck: [-2, -2] },
  rise: { feet: flat, x: -6, knee: 50, pitch: -12, spine: { l5: -3, t12: 0, t6: 0 }, sc: sc(0, 24), neck: [-2, -2] },
  }),
  rows(set, o) {
    const { Wn, Bk, sw, T, ph } = o, Wc = Wn('absorb');
    set('Start', 'setup', 'Bar on the upper back behind the neck, wide snatch grip, standing tall'); set('Start', 'peak', `Dip: knees ${d(Bk.kneeOf(Wn('dip'), 'r'))}, trunk upright`);
    set('Catch', 'setup', 'Drive onto the balls of the feet; the bar leaves the back'); set('Catch', 'peak', `Deep squat, knees ${d(Bk.kneeOf(Wc, 'r'))}, arms locked overhead (elbows ${d(Bk.elbowOf(Wc, 'r'))}), feet in place`);
    set('Grip', 'setup', `Wide snatch grip, ${o.GW} cm between the handle centres`); set('Grip', 'peak', `Held: ${sw.width[0]}-${sw.width[1]} cm through the loop`);
    set('Tempo', 'setup', `Stand ${T[ph[0]][1]} s, dip ${r1(T[ph[1]][1] - T[ph[1]][0])} s`); set('Tempo', 'peak', `Drive and catch ${r1(T[ph[2]][1] - T[ph[2]][0])} s, stand ${r1(T[ph[3]][1] - T[ph[3]][0])} s, back to the shoulders ${r1(T[ph[4]][1] - T[ph[4]][0])} s`);
  },
});
