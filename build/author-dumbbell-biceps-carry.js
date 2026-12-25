// Dumbbell Biceps Carry: both
// dumbbells held in a half curl, elbows by the sides at about 90 degrees, palms up, forearms level. Walk forward tall with
// short, controlled steps (a half step, three full steps and a closing step, about 1 m), the curl held still, then stand
// with the feet together; the loop restarts at the start mark. Gait from b4-power.js (as author-dumbbell-farmers-carry.js);
// the hold key is build/families/b8-45.js CURL90. Bilateral.
const L = require('./lib');
const B = require('./families/b8-45');
const H = require('./families/hips');
const P = require('./families/b4-power');
const meta = require('./meta/dumbbell-biceps-carry.json');
const c = B.carry(meta, { arm: B.CURL90(+(process.env.FLEX ?? 90)), step: 48, period: 0.72, sc: { protract: 2, elevate: 0 } });
const { ex, poses, F, travel, rep, lr, jump } = c;
const set = H.setKin(ex), W0 = L.fk(poses.stand, F.contacts), Wm = L.fk(poses.k2swing, F.contacts);
set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `48 cm steps, ${travel} cm per loop`);
set('Cadence', 'setup', '0.72 s per step'); set('Cadence', 'peak', `≈${Math.round(60 / 0.72)} steps per minute`);
set('Trunk', 'setup', `≈${Math.round(P.trunkLean(W0))}° from vertical standing`); set('Trunk', 'peak', `≈${Math.round(P.trunkLean(Wm))}° mid-step (upright)`);
set('Arms', 'setup', `Elbows ≈${Math.round(P.B.elbowOf(W0, 'r'))}°, by the sides, palms up`); set('Arms', 'peak', `Held still while walking; dumbbells clear of the body by ${rep.dbBody} cm (rig shapes)`);
B.finish(ex, { pad: 6, extra: { rep, lr, jump }, fails: [rep.dbFloor < 0 || rep.dbBody < -1 ? 'dumbbell clearance' : null, lr.slide > 0.05 ? 'slide' : null].filter(Boolean) });
