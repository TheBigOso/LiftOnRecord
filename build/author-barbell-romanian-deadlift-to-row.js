// Barbell Romanian Deadlift to Row:
// a Romanian deadlift with a bent-over row at the bottom. Feet hip width (ankle centres 22 cm apart), toes out
// 6 degrees, overhand grip just outside the legs (50 cm between the handle centres). From standing tall, soft knees (about
// 20 degrees at the bottom), the hips push back with a flat back and the bar slides down the thighs to just below the
// knees; holding that hinge, the bar is rowed to the upper belly with the elbows driving back and the shoulder blades
// squeezing, lowered back to straight arms, and the hips drive forward to stand tall. b8-14.js rdl (the hinge of
// author-barbell-stiff-legged-deadlift.js, balanced over mid-foot) with the row of author-barbell-reverse-grip-bent-over-
// row.js (b5-bbhinge.js barArms from the hang, one continuous branch) at the bottom; the hinge is held during the row.
// Bilateral.
const Z = require('./families/b8-14');
const meta = require('./meta/barbell-romanian-deadlift-to-row.json');
const E = (k, v) => +(process.env[k] ?? v);
Z.rdl(meta, { name: 'Barbell Romanian Deadlift to Row', half: 11, toe: 6, gw: 50, kneeTop: 5, kneeB: E('KB', 20), hipMax: E('HIP', 85), zr: 24, clear: 1.2, row: { up: E('UP', 0.42), eu: E('EU', -20), ez: E('EZ', 10) }, minBody: -0.3, rows: (set, i) => {
  const Bk = require('./families/b3-back'), W = i.rowInfo.Wt;
  set('Row', 'setup', `Straight arms at the bottom of the hinge, trunk ${i.d(Bk.trunkLean(i.Wb))} from vertical`); set('Row', 'peak', `Elbows ${i.d(Bk.elbowOf(W, 'r'))}, bar at the upper belly, elbows ${require('./lib').r1(W.elbow_r.p[2] - W.shoulder_r.p[2])} cm out from the shoulders; hinge held`);
  set('Tempo', 'setup', `Stand ${i.ph.setup[1]} s`); set('Tempo', 'peak', `${(i.ph.lower[1] - i.ph.lower[0]).toFixed(1)} s down, ${(i.ph.row[1] - i.ph.row[0]).toFixed(1)} s row, ${(i.ph.squeeze[1] - i.ph.squeeze[0]).toFixed(1)} s squeeze, ${(i.ph.release[1] - i.ph.release[0]).toFixed(1)} s lower, ${(i.ph.rise[1] - i.ph.rise[0]).toFixed(1)} s up`);
} });
