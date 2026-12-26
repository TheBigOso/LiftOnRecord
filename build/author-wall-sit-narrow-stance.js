// Wall sit (narrow stance): back flat on a wall,
// feet close together (ankle centres 14 cm apart, toes forward) about one thigh length out, slide down to about 90
// degrees of knee flexion with vertical shins, hold, slide up. Bilateral. Family b7-34.js wallSit (the bodyweight wall
// squat as a function).
const L = require('./lib');
const B = require('./families/b7-34');
const meta = require('./meta/wall-sit-narrow-stance.json');
const ID = 'wall-sit-narrow-stance', STANCE = 7;
const r = B.wallSit(meta, { stance: STANCE, toe: 4, kneeOut: 0 });
const { ex, report: rep } = r;
const set = B.setKin(ex), F = require('./families/squat');
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(rep.Wt, 'r'))}° (leaning on the wall)`); set('Knee flexion', 'peak', `≈${rep.knee[1]}° held for 5 s`);
set('Hip flexion', 'setup', `≈${Math.round(rep.hipTop)}°`); set('Hip flexion', 'peak', `≈${Math.round(rep.hipBottom)}° (joint channel)`);
set('Trunk inclination', 'setup', `≈${Math.round(rep.trunkTop)}°`); set('Trunk inclination', 'peak', `≈${Math.round(rep.trunkBottom)}° (upright on the wall)`);
set('Feet from the wall', 'setup', `Ankles ${L.r1(B.THIGH + 1 - r.wallX)} cm in front of the wall face, ${2 * STANCE} cm apart`);
set('Tempo', 'setup', 'On the wall 1 s'); set('Tempo', 'peak', '2 s down, 5 s hold, 1.5 s up');
const pk = B.peak(ex);
delete rep.Wb; delete rep.Wt;
console.log(`${meta.exercise.name}: wall ${r.wallX} wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} ${JSON.stringify(pk)}`);
B.fail(ID, [pk.floor < -0.5 && 'floor', (pk.peak < ex.checks.measure.min || pk.peak > ex.checks.measure.max) && `measure ${pk.peak}`, ...B.limits(ex)]);
