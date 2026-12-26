// Half Squat Wall Tip Toe: back flat on a wall,
// up on the balls of the feet (heels about 35 degrees up), feet hip width a little out from the wall; slide down to a
// half squat (about 60 degrees of knee flexion), hold, slide up with the heels still high. Bilateral. Family b7-34.js
// wallSit with the b6-03 squatAuthor heel raise (feet pitched heel-up about the ball of the foot, no board).
const L = require('./lib');
const { r1 } = L;
const B = require('./families/b7-34');
const S3 = require('./families/b6-03');
const F = require('./families/squat');
const H = require('./families/hips');
const meta = require('./meta/half-squat-wall-tip-toe.json');
const ID = 'half-squat-wall-tip-toe', PITCH = +(process.env.PITCH || 35), FX = +(process.env.FX || 30);
const KEYS = [{ t: 0, pose: 'stand' }, { t: 1.0, pose: 'stand' }, { t: 1.7, pose: 's33' }, { t: 2.35, pose: 's66' }, { t: 3.0, pose: 'bottom' },
  { t: 4.6, pose: 'bottomSettle' }, { t: 6.2, pose: 'bottom' }, { t: 7.0, pose: 'bottomSettle' }, { t: 8.0, pose: 'bottom' }, { t: 8.75, pose: 'up50' }, { t: 9.5, pose: 'stand' }, { t: 10, pose: 'stand' }];
const r = B.wallSit(meta, { authorFn: S3.squatAuthor, heel: { pitch: PITCH }, stance: 14, toe: 8, footX: FX, kneeTop: 22, kneeBottom: 60, keyframes: KEYS, settle: 0.2 });
const { ex, report: rep } = r;
const Wb = L.fk(ex.poses.bottom, ex.contacts);
const set = B.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(rep.Wt, 'r'))}° (on the toes, leaning on the wall)`); set('Knee flexion', 'peak', `≈${rep.knee[1]}° held for 5 s, heels up`);
set('Hip flexion', 'setup', `≈${Math.round(rep.hipTop)}°`); set('Hip flexion', 'peak', `≈${Math.round(rep.hipBottom)}° (joint channel)`);
set('Trunk inclination', 'setup', `≈${Math.round(rep.trunkTop)}°`); set('Trunk inclination', 'peak', `≈${Math.round(rep.trunkBottom)}° (upright on the wall)`);
set('Feet from the wall', 'setup', `Balls of the feet about ${r1(FX + 12 - r.wallX)} cm in front of the wall face; heels ${PITCH}° up (ankle ${Math.round(H.dorsiOf(Wb, 'r'))}° at the hold)`);
set('Tempo', 'setup', 'On the wall 1 s'); set('Tempo', 'peak', '2 s down, 5 s hold, 1.5 s up');
const pk = B.peak(ex);
delete rep.Wb; delete rep.Wt;
console.log(`${meta.exercise.name}: wall ${r.wallX} wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} ${JSON.stringify(pk)}`);
B.fail(ID, [pk.floor < -0.5 && 'floor', (pk.peak < ex.checks.measure.min || pk.peak > ex.checks.measure.max) && `measure ${pk.peak}`, ...B.limits(ex)]);
