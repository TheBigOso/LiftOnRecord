// Weighted Plate Seated Neutral grip Wrist Curl: seated on the end
// of a flat bench, feet flat (planted), trunk leaning forward from the hips so the forearms lie along the thighs with the
// thumbs up (neutral grip), wrists just past the knees, a small weight plate (25 cm) pinched by the rim in each hand. The
// forearms stay still (one constant arm pose); only the wrists move in deviation: from ulnar deviation (plates tipped down
// toward the little finger) to radial deviation (cocked up toward the thumb), short hold, slow lower. Bilateral. The
// same seated base and wrist channel as author-dumbbell-seated-neutral-wrist-curl.js (family b6-05.js), with one-hand
// plates (src/gear/bars.js) instead of dumbbells.
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b6-05');
const F4 = require('./families/b4-forearms');
const B = require('./families/b7-31');
const P8 = require('./families/b8-23');
const meta = require('./families/b8-23-meta').write('weighted-plate-seated-neutral-grip-wrist-curl');
const ID = meta.exercise.id, D = 25;
const LOW = -18, HIGH = 17, mid = (f) => Math.round(LOW + (HIGH - LOW) * f);
const baseOpt = { palm: 'in', liftE: 5.3, liftW: -0.7, tW: 1.4, uaV: 12, seatOff: -3.0 };
const Bs = F.seatedBase(baseOpt);
const W0 = L.fk(Bs.pose, Bs.contacts);
const bench = F4.benchUnder(W0, { seatH: 45 });
const keys = [[0, LOW], [0.5, LOW], [1.0, mid(0.5)], [1.5, HIGH], [1.9, HIGH + 1], [2.75, mid(0.5)], [3.6, LOW], [4.0, LOW]];
const { ex, rep } = F.wristCurlModule(meta, Bs, { keys, channel: 'dev', bench });
ex.props = [bench, ...P8.onePlates(['r', 'l'], D)];
const trunk = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]), m = Bs.measure(W0);
B.kin(ex, {
  'Wrist deviation': [F.degTxt.dev(LOW), `${F.degTxt.dev(HIGH + 1)} (arc ≈${HIGH + 1 - LOW}°)`],
  'Forearm on the thigh': [`Elbow at ${Math.round(m.elbowFrac * 100)}% of the thigh, wrist at ${Math.round(m.wristFrac * 100)}% (just past the knee)`, `Forearm still (elbow and wrist move ${rep.drift} cm over the loop)`],
  'Trunk lean': [`≈${Math.round(trunk)}° forward from vertical`, 'Unchanged'],
  Tempo: ['Bottom 0.5 s', '1 s up, 0.4 s hold, 1.7 s down, 0.4 s at the bottom'],
});
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(trunk - 8), max: Math.ceil(trunk + 8) };
B.finish2(ID, ex, { geom: P8.onePlateGeom(['r', 'l'], D), extra: [rep.drift > 0.05 && `forearm moves ${rep.drift}`], log: { res: Bs.res, drift: rep.drift } });
