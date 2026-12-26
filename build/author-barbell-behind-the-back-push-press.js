// Barbell Behind the Back Push Press:
// the bar on the upper back behind the neck, hands a little wider than the shoulders (70 cm between the handle
// centres), feet hip width and planted. Dip straight down a short way (knees about 25 degrees, trunk upright), drive up
// through the legs onto the balls of the feet so the bar leaves the back, and keep pressing straight up behind the head to
// locked arms overhead, standing tall (no re-dip); lower the bar under control back onto the upper back. b8-12-oly.js
// backLift (b6-02.js oly kit: both arms solved onto the bar at every key and in-between). Bilateral.
const L = require('./lib');
const { r1 } = L;
const X = require('./families/b8-12-oly');
const meta = require('./meta/barbell-behind-the-back-push-press.json');
const E = (k, d) => +(process.env[k] ?? d);
const d = (v) => `≈${Math.round(v)}°`;
X.backLift(meta, {
  GW: E('GW', 70), launch: 6, half: 12, toe: 8, driveF: 0.3,
  make: ({ flat, roll, sc }) => ({
    dip: { feet: flat, knee: E('KD', 26), pitch: -4, x: -2, sc: sc(0, 10), neck: [2, 2] },
    drive: { feet: roll(E('RD', 14)), knee: 6, pitch: 0, sc: sc(0, 18), neck: [0, 0] },
    catch: { feet: flat, knee: 5, pitch: 0, sc: sc(0, 24), neck: [-2, -2] },
    absorb: { feet: flat, knee: 5, pitch: 0, sc: sc(0, 24), neck: [-2, -2] },
  }),
  rows(set, o) {
    const { Wn, Bk, sw, T, ph } = o, Wt = Wn('top');
    set('Dip', 'setup', 'Bar on the upper back behind the neck, standing tall'); set('Dip', 'peak', `Knees ${d(Bk.kneeOf(Wn('dip'), 'r'))}, trunk upright, heels down`);
    set('Drive', 'setup', 'Legs drive up onto the balls of the feet'); set('Drive', 'peak', 'The bar leaves the back from the leg drive');
    set('Press', 'setup', 'Arms finish the press straight up behind the head'); set('Press', 'peak', `Locked out overhead, elbows ${d(Bk.elbowOf(Wt, 'r'))}, standing tall`);
    set('Grip', 'setup', `${o.GW} cm between the handle centres`); set('Grip', 'peak', `Held: ${sw.width[0]}-${sw.width[1]} cm through the loop`);
    set('Tempo', 'setup', `Brace ${T[ph[0]][1]} s, dip ${r1(T[ph[1]][1] - T[ph[1]][0])} s`); set('Tempo', 'peak', `Drive and press ${r1(T[ph[2]][1] - T[ph[2]][0])} s, hold ${r1(T[ph[3]][1] - T[ph[3]][0])} s, back to the shoulders ${r1(T[ph[4]][1] - T[ph[4]][0])} s`);
  },
});
