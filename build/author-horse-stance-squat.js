// Horse Stance Squat: a very wide
// stance (ankle centres about 72 cm apart, about twice shoulder width) with the toes pointing forward, arms straight out in
// front at shoulder height. Sit straight down between the feet (knees pushed out over the feet, trunk upright) until the
// thighs are about level, hold 1 s, stand. Both feet planted. Bilateral. Squat family (build/families/squat.js) as in
// author-deep-sumo-squat-pulse.js, with the toes forward and the arms reaching forward.
const L = require('./lib');
const { r1 } = L;
const F = require('./families/squat');
const H = require('./families/hips');
const X = require('./families/b6-14');
const K = require('./families/b8-27');
const ID = 'horse-stance-squat';
const meta = require('./families/b8-27-meta').write(ID);
const HALF = +(process.env.HALF || 34), TOE = +(process.env.TOE || 10);
const kl = [['stand', 'setup', 0], ['stand', 'setup', 1], ['l25', 'lower', 0.25], ['l50', 'lower', 0.5], ['l75', 'lower', 0.75], ['bottom', 'lower', 1], ['bottom', 'hold', 1],
  ['l50', 'rise', 0.5], ['stand', 'rise', 1], ['stand', 'end']];
const { ex, report: r, contacts, poses } = F.author({
  stance: HALF, toe: TOE, kneeTop: 4, kneeBottom: +(process.env.KB || 98), pitchBottom: -10, backBottom: -6, kneeOut: 1,
  spine: { l5: -3, t12: -1, t6: 1 }, arms: 'forward', lead: 1.4,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1 },
  keyframes: K.kf(meta, kl),
}, meta);
ex.props = [];
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'] });
const pk = X.fitMeasure(ex, 'kneeFlexion');
const Wt = L.fk(poses.stand, contacts), Wb = L.fk(poses.bottom, contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Stance width', 'setup', `${2 * HALF} cm between the ankles (≈${(2 * HALF / F.SHOULDER_W).toFixed(1)}x shoulder width), toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged');
set('Knee flexion', 'setup', d(F.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', `${d(F.kneeOf(Wb, 'r'))} at the bottom (thighs about level)`);
set('Trunk lean', 'setup', d(F.trunkLean(Wt))); set('Trunk lean', 'peak', `${d(F.trunkLean(Wb))} from vertical`);
set('Tempo', 'setup', '0.6 s'); set('Tempo', 'peak', '1.6 s down, 1 s hold, 1.4 s up');
K.done(ex, ID, { slide: rep.slide, floor: rep.floor }, [[r.dorsi < 34, `dorsi ${r.dorsi}`]]);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)} peak ${pk.toFixed(1)}\n  ${JSON.stringify({ knee: r.knee, dorsi: r.dorsi, kneeLine: r.kneeLine, floor: rep.floor, slide: rep.slide, trunk: [r.trunkTop, r.trunkBottom], pole: r.pole })}`);
