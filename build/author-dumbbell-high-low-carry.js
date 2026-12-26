// Dumbbell High Low Carry: one
// dumbbell locked out overhead in the right hand (neutral grip, biceps by the ear, dumbbell over the shoulder; b4-power.js
// OVERHEAD, as author-dumbbell-overhead-carry.js) and one held low at the left side, arm long (suitcase hold, hangKey as
// author-dumbbell-farmers-carry.js). Walk forward tall and level with controlled steps (a half step, three full steps and a
// closing step, about 1 m), then stand with the feet together; the loop restarts at the start mark. The left arm is solved
// through the mirrored pose (build/families/b8-45.js carry armL). Authored with the right hand high (the player mirrors).
const L = require('./lib');
const { V, r1 } = L;
const B = require('./families/b8-45');
const H = require('./families/hips');
const P = require('./families/b4-power');
const meta = require('./meta/dumbbell-high-low-carry.json');
const c = B.carry(meta, { arm: P.OVERHEAD, armL: P.hangKey(1, 9, 6), scL: { protract: 0, elevate: -3 }, step: 48, period: 0.75, knee: 6, sc: { protract: 0, elevate: 18 } });
const { ex, poses, F, travel, rep, lr, jump } = c;
const set = H.setKin(ex), W0 = L.fk(poses.stand, F.contacts), Wm = L.fk(poses.k2swing, F.contacts);
const elevOf = (Wx) => V.angle(V.sub(Wx.elbow_r.p, Wx.shoulder_r.p), V.sub(Wx.pelvis.p, Wx.neck_c7.p));
const dbOver = (Wx) => { const cc = P.DBH.dumbbellAt(Wx, 'r').c; return r1(Math.hypot(cc[0] - Wx.shoulder_r.p[0], cc[2] - Wx.shoulder_r.p[2])); };
set('Lockout', 'setup', `Right upper arm ≈${Math.round(elevOf(W0))}° from the trunk, elbow ≈${Math.round(P.B.elbowOf(W0, 'r'))}°; left arm long at the side`); set('Lockout', 'peak', `Overhead dumbbell within ${dbOver(Wm)} cm (horizontally) of the shoulder joint while walking`);
set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `48 cm steps, ${travel} cm per loop, 0.75 s per step`);
set('Trunk', 'setup', `≈${Math.round(P.trunkLean(W0))}° from vertical`); set('Trunk', 'peak', `≈${Math.round(P.trunkLean(Wm))}° mid-step (tall and level, no lean to the low side)`);
B.finish(ex, { pad: 6, extra: { rep, lr, jump }, fails: [rep.dbFloor < 0 || rep.dbBody < -1 ? 'dumbbell clearance' : null, lr.slide > 0.05 ? 'slide' : null].filter(Boolean) });
