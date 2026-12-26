// Barbell Fat Bar Reverse Curl:
// standing tall, feet about hip width (planted leg contacts), overhand grip (palms down, right thumb toward the midline)
// about shoulder width (42 cm between the handle points) on a thick-handled bar (a 5 cm rubber sleeve over the inner
// shaft, gear plug-in src/gear/b7-11-bars.js), bar just off the front of the thighs. Both arms curl the bar up about pinned
// elbows (a small forward drift at the top), knuckles leading and wrists straight, short squeeze, slow lower. The start
// angle is the smallest that keeps the thick sleeve clear of the thighs. Bilateral. Family b6-02.js buildCurlW (the
// b5-bbarms.js barbell curl with the grip width as a parameter), with the barbell prop swapped for the fat bar.
const L = require('./lib');
const { r1 } = L;
const C = require('./families/b3-curls');
const W6 = require('./families/b6-02');
const BB = require('./families/barbell');
const S = require('./families/gear-b7-11');
const K = require('./families/b7-11');
const M = require('./families/b6-14');
const meta = require('./meta/barbell-fat-bar-reverse-curl.json');

const ENV = (k, d) => +(process.env[k] ?? d);
const GW = 42, U = ENV('U', 8), EZ = ENV('EZ', 21.5), A1 = ENV('A1', 135), GRIP_D = 5;
const { contacts, base } = C.standing({}, { sc: { protract: -2, elevate: 0 } });
const Sh = L.fk(base, contacts).shoulder_r.p, UA = L.V.len(L.rig.byId.elbow_r.offset);
const E = [Sh[0] + UA * Math.sin((U * Math.PI) / 180), 0, EZ];
E[1] = Sh[1] - Math.sqrt(UA * UA - (E[0] - Sh[0]) ** 2 - (E[2] - Sh[2]) ** 2);
const r = W6.buildCurlW(meta, {
  base, contacts, E, a1: A1, gw: GW, under: false, drift: [3, 1, 0], name: 'Barbell Fat Bar Reverse Curl', clear: 0.8 + (GRIP_D / 2 - 1.4),
  tempo: ['Bar at the thighs 0.6 s', '1.2 s up, 0.3 s squeeze, 2.4 s down, 0.9 s at the bottom'],
  rows: (set, { sw }) => {
    set('Grip', 'setup', `Overhand on a ${GRIP_D} cm thick handle, ${GW} cm between the handle points`); set('Grip', 'peak', `Grip width steady within ${sw.widthRange} cm over the rep`);
    set('Bar clearance', 'setup', `Thick sleeve ${r1(sw.barBody - (GRIP_D / 2 - 1.4))} cm or more off the body at the closest`); set('Bar clearance', 'peak', `Nearest the bar comes: ${sw.barBodyAt[0]}`);
  },
});
// the fat bar replaces the plain barbell (same two-hand attach, same grip points)
const ex = r.ex;
ex.props = ex.props.map((p) => (p.kind === 'barbell' ? S.fatProp({ gripD: GRIP_D }) : p));
const pk = M.fitMeasure(ex, 'trunkFlexion');
console.log(`  fat bar props ${JSON.stringify(ex.props.map((p) => p.params || p.kind))}; trunk ${r1(pk)}; rewrote ${L.write(ex)}`);
K.fail(meta.exercise.id, [[r.sw.barBody >= GRIP_D / 2 - 1.4, `thick sleeve into the body (${r.sw.barBody})`]]);
