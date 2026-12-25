// Machine Banded Abdominal Leg Raise:
// the lever lying leg raise (lever arm pivoting on the hip axis, roller on the
// lower shins) with a resistance band added: one strand per leg from a low post beyond the feet to the ankle, so the
// resistance grows as the legs rise. Lift the legs from the pad to about vertical with a small pelvic curl, then lower
// under control. Bilateral. Family b7-03.js leverLegRaise (band option).
const B7 = require('./families/b7-03');
const ID = 'lever-banded-abdominal-leg-raise';
const meta = B7.meta(B7.legRaiseSpec({
  id: ID, name: 'Machine Banded Abdominal Leg Raise', url: B7.gv(ID, 16307), aliases: ['Banded machine leg raise', 'Lever leg raise with band', 'Band-resisted lying leg raise machine'], equipment: ['Lever (lying leg raise machine)', 'Resistance band'], band: true,
  phases: B7.legRaisePhases('Lie on the pad, roller across the lower shins, a band from the post beyond the feet to each ankle.', 'Lift the legs against the roller and band to about vertical, knees soft.', 'Curl the pelvis up a little and hold against the band.', 'Lower the legs slowly, low back flat.', 'Let the heels touch the pad.'),
}));
B7.leverLegRaise(meta, { band: true });
