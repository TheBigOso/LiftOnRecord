// Barbell Wide-grip Drag Curl:
// standing tall, feet about hip width (planted leg contacts), underhand grip wider than the shoulders (60 cm between the
// handle points), bar resting just off the front of the thighs. Instead of swinging forward in an arc, the bar is dragged
// up close to the front of the body while the elbows travel back behind the trunk (about 28 degrees of shoulder extension
// at the top, elbows rising a little), finishing at the lower chest; short squeeze, slow slide back down. b6-02.js
// buildCurlW (the barbell curl with grip width and a moving elbow: the elbow drifts from under the shoulder to behind it).
// Bilateral.
const L = require('./lib');
const { r1 } = L;
const C = require('./families/b3-curls');
const W6 = require('./families/b6-02');
const meta = require('./meta/barbell-wide-grip-drag-curl.json');
const ENV = (k, d) => +(process.env[k] ?? d);
const GW = ENV('GW', 60), EZ = ENV('EZ', 21), A1 = ENV('A1', 98), BACK = ENV('BACK', 28);
const { contacts, base } = C.standing({}, { sc: { protract: -4, elevate: 0 } });
const S = L.fk(base, contacts).shoulder_r.p, UA = L.V.len(L.rig.byId.elbow_r.offset);
const elbowAt = (deg) => { const x = S[0] - UA * Math.sin((deg * Math.PI) / 180); return [x, S[1] - Math.sqrt(UA * UA - (x - S[0]) ** 2 - (EZ - S[2]) ** 2), EZ]; };
const E0 = elbowAt(0), E1 = elbowAt(BACK), drift = [r1(E1[0] - E0[0]), r1(E1[1] - E0[1]), 0];
W6.buildCurlW(meta, {
  base, contacts, E: E0, a1: A1, gw: GW, under: true, drift, name: 'Barbell Wide-grip Drag Curl',
  tempo: ['Bar on the thighs 0.6 s', '1.2 s up, 0.3 s squeeze, 2.4 s down, 0.9 s at the bottom'],
  rows: (set, { sw, Wt, Wb }) => {
    const EQ = require('./families/equip'), BB = require('./families/barbell'), bt = EQ.barAt(Wt, BB.GRIP), bb = EQ.barAt(Wb, BB.GRIP);
    set('Bar clearance', 'setup', `Underhand, ${GW} cm between the handle points; bar ${r1(sw.barBody)} cm or more off the body`);
    set('Bar clearance', 'peak', `Bar travels ${r1(bt.c[1] - bb.c[1])} cm up and ${r1(Math.abs(bt.c[0] - bb.c[0]))} cm fore-aft (near vertical); elbows ${r1(S[0] - Wt.elbow_r.p[0])} cm behind the shoulder joints at the top`);
  },
  checks: (sw, { Wt }) => [[Wt.elbow_r.p[0] < S[0] - 8, 'elbows not behind the trunk at the top']],
});
