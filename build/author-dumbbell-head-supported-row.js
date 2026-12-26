// Dumbbell Head Supported Row:
// standing behind an incline bench (pad at 45 degrees), hips hinged so the trunk is about 25 degrees above horizontal,
// knees soft, forehead resting on the top edge of the pad. A dumbbell in each hand (neutral grip) is rowed to the lower
// ribs with the elbows close to the sides, squeeze, lower to straight arms. Bilateral. Family b8-21-back.js headRow
// (b3-back hinge + rowArm; the bench is placed so its pad top meets the forehead).
const { r1 } = require('./lib');
const B = require('./families/b3-back');
const S = require('./families/b8-21-back');
const meta = require('./meta/dumbbell-head-supported-row.json');
S.headRow(meta, { pitch: +(process.env.PITCH ?? -64), knee: 22, angle: 45, rows: (set, { Wb, Wt, rep, bench, tf }) => {
  set('Trunk angle', 'setup', `≈${Math.round(90 - tf)}° above horizontal; forehead on the pad top (bench seat ${bench.prop.size[1]} cm, pad 45°)`); set('Trunk angle', 'peak', 'Unchanged (hinge held, head supported)');
  set('Knee flexion', 'setup', `≈${Math.round(B.kneeOf(Wb, 'r'))}°`); set('Knee flexion', 'peak', 'Unchanged');
  set('Elbow flexion', 'setup', `≈${Math.round(B.elbowOf(Wb, 'r'))}° (arms hanging)`); set('Elbow flexion', 'peak', `≈${Math.round(B.elbowOf(Wt, 'r'))}°, elbows beside the trunk`);
  set('Tempo', 'setup', 'Hang 0.8 s'); set('Tempo', 'peak', '1.1 s up, 0.4 s squeeze, 2.0 s down, 1.2 s reset'); } });
