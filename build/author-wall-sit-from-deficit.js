// Wall sit from Deficit: standing on a low step
// (10 cm) with the back flat on the wall, feet hip width about a thigh length out, slide down until the hips are a little
// below the knees (about 100 degrees of knee flexion), hold, slide up. Bilateral. Family b7-34.js wallSit + raise: the
// wall sit is authored on the floor and lifted onto the step; the step runs from the wall face to past the toes.
const L = require('./lib');
const B = require('./families/b7-34');
const F = require('./families/squat');
const meta = require('./meta/wall-sit-from-deficit.json');
const ID = 'wall-sit-from-deficit', STEP = 10, STANCE = 15;
const r = B.wallSit(meta, { stance: STANCE, toe: 8, kneeBottom: 100, footX: L.r1(B.THIGH - 2) });
const { ex, report: rep } = r;
B.raise(ex, STEP);
const footX = L.r1(B.THIGH - 2), x0 = r.wallX, x1 = footX + 24;
ex.props.push({ id: 'step', kind: 'box', center: [L.r1((x0 + x1) / 2), 0, 0], size: [L.r1(x1 - x0), STEP, 70] });
const set = B.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(rep.Wt, 'r'))}° (leaning on the wall)`); set('Knee flexion', 'peak', `≈${rep.knee[1]}° held for 5 s (hips just below the knees)`);
set('Hip flexion', 'setup', `≈${Math.round(rep.hipTop)}°`); set('Hip flexion', 'peak', `≈${Math.round(rep.hipBottom)}° (joint channel)`);
set('Trunk inclination', 'setup', `≈${Math.round(rep.trunkTop)}°`); set('Trunk inclination', 'peak', `≈${Math.round(rep.trunkBottom)}° (upright on the wall)`);
set('Feet from the wall', 'setup', `Ankles ${L.r1(footX - r.wallX)} cm in front of the wall face, on a ${STEP} cm step`);
set('Tempo', 'setup', 'On the wall 1 s'); set('Tempo', 'peak', '2 s down, 5 s hold, 1.5 s up');
const pk = B.peak(ex);
delete rep.Wb; delete rep.Wt;
console.log(`${meta.exercise.name}: wall ${r.wallX} wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} ${JSON.stringify(pk)}`);
B.fail(ID, [pk.floor < STEP - 0.5 && 'feet below the step top', (pk.peak < ex.checks.measure.min || pk.peak > ex.checks.measure.max) && `measure ${pk.peak}`, rep.dorsi > 34 && 'ankle', ...B.limits(ex)]);
