// Barbell Snatch Balance: the bar
// on the upper back behind the neck with a wide snatch grip (86 cm between the handle centres), feet planted where the
// snatch is received (toes out). A small, quick unweighting dip with almost no drive (heels stay down), then a fast drop
// under the bar, punching the arms straight to catch it overhead in a deep squat; stand up with the bar overhead and lower
// it back onto the upper back. The feet stay planted here (many lifters also jump them from the pulling to the receiving
// stance). Compared with the heaving snatch balance: a shallower dip, no rise onto the toes, the bar barely leaves the back. b8-12-oly.js backLift (b6-02.js oly kit:
// both arms solved onto the bar at every key and in-between, so the grip width stays constant). Bilateral.
const L = require('./lib');
const { r1 } = L;
const X = require('./families/b8-12-oly');
const meta = require('./meta/barbell-snatch-balance.json');
const E = (k, d) => +(process.env[k] ?? d);
const d = (v) => `≈${Math.round(v)}°`;
X.backLift(meta, {
  GW: E('GW', 86), launch: 1, driveF: 0.15, catchFr: [0.06, 0.12, 0.18, 0.24, 0.3, 0.36, 0.42, 0.48, 0.54, 0.6, 0.66, 0.72, 0.77, 0.82, 0.86, 0.9, 0.94, 0.97],
  make: ({ flat, roll, sc }) => ({
  dip: { feet: flat, knee: E('KD', 13), pitch: -2, x: -1, sc: sc(0, 10), neck: [2, 2] },
  drive: { feet: flat, knee: 7, pitch: 0, sc: sc(0, 16), neck: [0, 0] },
  catch: { feet: flat, x: E('XC', -14), knee: E('KC', 90), pitch: E('PC', -26), spine: { l5: -4, t12: 0, t6: 0 }, sc: sc(0, 24), neck: [-2, -2] },
  absorb: { feet: flat, x: E('XA', -18), knee: E('KA', 105), pitch: E('PA', -32), spine: { l5: -5, t12: 0, t6: 0 }, sc: sc(0, 24), neck: [-2, -2] },
  rise: { feet: flat, x: -6, knee: 50, pitch: -12, spine: { l5: -3, t12: 0, t6: 0 }, sc: sc(0, 24), neck: [-2, -2] },
  }),
  rows(set, o) {
    const { Wn, Bk, sw, T, ph } = o, Wc = Wn('absorb');
    set('Start', 'setup', 'Bar on the upper back behind the neck, wide snatch grip, standing tall'); set('Start', 'peak', `Unweighting dip: knees ${d(Bk.kneeOf(Wn('dip'), 'r'))}, trunk upright`);
    set('Catch', 'setup', 'Small quick dip, heels down; the bar barely leaves the back'); set('Catch', 'peak', `Deep squat, knees ${d(Bk.kneeOf(Wc, 'r'))}, arms locked overhead (elbows ${d(Bk.elbowOf(Wc, 'r'))}), feet in place`);
    set('Grip', 'setup', `Wide snatch grip, ${o.GW} cm between the handle centres`); set('Grip', 'peak', `Held: ${sw.width[0]}-${sw.width[1]} cm through the loop`);
    set('Tempo', 'setup', `Stand ${T[ph[0]][1]} s, dip ${r1(T[ph[1]][1] - T[ph[1]][0])} s`); set('Tempo', 'peak', `Drive and catch ${r1(T[ph[2]][1] - T[ph[2]][0])} s, stand ${r1(T[ph[3]][1] - T[ph[3]][0])} s, back to the shoulders ${r1(T[ph[4]][1] - T[ph[4]][0])} s`);
  },
});
