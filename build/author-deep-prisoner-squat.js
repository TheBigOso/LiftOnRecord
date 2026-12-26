// Deep Prisoner Squat: feet about
// shoulder width, toes out 15 degrees, fingertips resting behind the head with the elbows wide (core-a cradle arms, solved
// on every key so the hands ride with the head). Sit down past parallel (knee about 125 degrees) with the heels down and a
// forward trunk lean that keeps the body over the mid-foot, short pause, stand. Both feet planted. Bilateral.
const L = require('./lib');
const { r1 } = L;
const F = require('./families/squat');
const C = require('./families/core-a');
const K = require('./families/b7-28');
const meta = require('./families/b7-28-meta').write('deep-prisoner-squat');
const ENV = (k, d) => +(process.env[k] ?? d);
const STANCE = 19;
const arms = (p) => { const q = C.cradle(p); delete q.__cost; return q; };
const { ex, report: r } = F.author({
  stance: STANCE, toe: 15, kneeTop: 3, kneeBottom: ENV('KB', 125), pitchBottom: ENV('PB', -30), backBottom: ENV('BB', -24), kneeOut: 1.5,
  spine: { l5: -4, t12: -2, t6: 0 }, armsFn: arms, lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  keyframes: K.kfAt(meta, [['setup', 0, 'stand'], ['setup', 1, 'stand'], ['lower', 0.25, 'l25'], ['lower', 0.5, 'l50'], ['lower', 0.75, 'l75'], ['lower', 1, 'bottom'], ['bottom', 0.5, 'bottomSettle'], ['bottom', 1, 'bottom'], ['rise', 0.45, 'rise50'], ['rise', 1, 'stand']]),
}, meta);
K.kinFill(ex, {
  'Knee flexion': [`≈${Math.round(F.kneeOf(r.Wt, 'r'))}°`, `≈${r.knee[1]}°`], 'Hip flexion': [`≈${Math.round(r.hipTop)}°`, `≈${Math.round(r.hipBottom)}° (joint channel)`],
  'Trunk inclination': [`≈${Math.round(r.trunkTop)}°`, `≈${Math.round(r.trunkBottom)}° forward`], Stance: [`${2 * STANCE} cm between ankle centres, toes out 15°`, 'Feet stay flat'], Tempo: ['Stand 0.8 s', '2 s down, 0.5 s pause, 1.5 s up'],
});
K.measureFit(ex, 'kneeFlexion', 5);
const fails = [];
if (r.floor < -0.5) fails.push(`below the floor ${JSON.stringify(r.floorAt)}`);
if (r.hipBottom > 139.5) fails.push(`hip flexion ${r.hipBottom}`);
delete r.Wb; delete r.Wt;
console.log(`Deep Prisoner Squat: wrote ${L.write(ex)}\n  ${JSON.stringify(r)}`);
K.report('deep-prisoner-squat', fails);
