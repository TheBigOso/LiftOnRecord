// Alternate Single Leg Sit Wall: wall sit at
// about 90 degrees of knee flexion; in the hold the right leg straightens out in front at hip height (thigh unchanged,
// knee nearly straight, the foot leaves the floor), returns, then the left leg does the same; slide up. Both sides are
// authored (alternating). Family b7-34.js wallSit; the lifted leg drops its foot contact (IK weight 0) and is set by
// its channels.
const L = require('./lib');
const { clone, r1 } = L;
const B = require('./families/b7-34');
const F = require('./families/squat');
const meta = require('./meta/alternate-single-leg-sit-wall.json');
const ID = 'alternate-single-leg-sit-wall';
const KEYS = [{ t: 0, pose: 'stand' }, { t: 1.0, pose: 'stand' }, { t: 1.7, pose: 's33' }, { t: 2.35, pose: 's66' }, { t: 3.0, pose: 'bottom' }, { t: 3.4, pose: 'bottom' },
  { t: 4.0, pose: 'liftR' }, { t: 4.6, pose: 'liftR' }, { t: 5.2, pose: 'bottom' }, { t: 5.5, pose: 'bottom' }, { t: 6.1, pose: 'liftL' }, { t: 6.7, pose: 'liftL' }, { t: 7.3, pose: 'bottom' },
  { t: 8.0, pose: 'bottom' }, { t: 8.75, pose: 'up50' }, { t: 9.5, pose: 'stand' }, { t: 10, pose: 'stand' }];
const r = B.wallSit(meta, { stance: 15, toe: 8, keyframes: KEYS, settle: 0 });
const { ex, report: rep } = r;
const lift = (s) => { const p = clone(ex.poses.bottom); p.ik[`leg_${s}`].weight = 0; p.ch[`knee_${s}`] = { flex: 6 }; p.ch[`ankle_${s}`] = { dorsi: 5 }; p.ch[`hip_${s}`] = Object.assign({}, p.ch[`hip_${s}`], { flex: r1(p.ch[`hip_${s}`].flex - 4) }); return p; };
ex.poses.liftR = lift('r'); ex.poses.liftL = lift('l');
const W = L.fk(ex.poses.liftR, ex.contacts);
const set = B.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(rep.Wt, 'r'))}° (leaning on the wall)`); set('Knee flexion', 'peak', `≈${rep.knee[1]}° on the standing leg; the lifted leg nearly straight (≈6°)`);
set('Hip flexion', 'setup', `≈${Math.round(rep.hipTop)}°`); set('Hip flexion', 'peak', `≈${Math.round(rep.hipBottom)}° (joint channel); lifted leg ≈${Math.round(ex.poses.liftR.ch.hip_r.flex)}°, foot ${r1(W.ankle_r.p[1])} cm up`);
set('Trunk inclination', 'setup', `≈${Math.round(rep.trunkTop)}°`); set('Trunk inclination', 'peak', `≈${Math.round(rep.trunkBottom)}° (upright on the wall)`);
set('Feet from the wall', 'setup', `Ankles ${r1(B.THIGH + 1 - r.wallX)} cm in front of the wall face`);
set('Tempo', 'setup', 'On the wall 1 s'); set('Tempo', 'peak', '2 s down; right leg out 0.6 s, hold 0.6 s, down 0.6 s; then the left; 1.5 s up');
ex.checks.stillJoints = [];
const pk = B.peak(ex);
delete rep.Wb; delete rep.Wt;
console.log(`${meta.exercise.name}: wall ${r.wallX} wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} ${JSON.stringify(pk)} liftR ankle ${W.ankle_r.p.map(r1)}`);
B.fail(ID, [pk.floor < -0.5 && 'floor', (pk.peak < ex.checks.measure.min || pk.peak > ex.checks.measure.max) && `measure ${pk.peak}`, ...B.limits(ex)]);
