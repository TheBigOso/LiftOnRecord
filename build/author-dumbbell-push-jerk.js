// Dumbbell Push Jerk: dumbbells
// racked on the shoulders (neutral grip), feet hip width. Dip (a short knee bend with an upright trunk), drive up hard
// onto the balls of the feet, then re-bend the knees into a quarter squat with the feet flat as the arms punch the
// dumbbells to straight arms overhead (the catch), stand up with them locked out, hold, and lower them to the shoulders.
// The feet stay on the floor in place (they roll onto the balls in the drive). Built like author-dumbbell-split-jerk.js
// (b4-power.js chain, power stance instead of the split). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/b4-power');
const H = require('./families/hips');
const B = require('./families/b8-22');
const ID = 'dumbbell-push-jerk';
const meta = require('./families/b8-22-meta').write(ID);

const F = P.makeFamily({ toe: 6, half: 11 });
const flat = (x = 0, o = {}) => Object.assign({ c: 'flat', x }, o);
const roll = (pitch) => ({ c: 'roll', pitch, ballX: F.BALL_X });
const sc = (e, p = 4) => ({ protract: p, elevate: e });
const both = (f) => ({ r: f, l: f });
const Bd = {
  rack: { feet: both(flat()), knee: 5, pitch: 0, sc: sc(6) },
  dip: { feet: both(flat()), knee: 24, pitch: 1, sc: sc(6) },
  drive: { feet: both(roll(20)), knee: 3, pitch: 1, sc: sc(12, 2) },
  catch: { feet: both(flat()), knee: 30, pitch: 2, sc: sc(20, 0) },
  settle: { feet: both(flat()), knee: 33, pitch: 2, sc: sc(20, 0) },
  top: { feet: both(flat()), knee: 4, pitch: 0, sc: sc(20, 0) },
  p50: { feet: both(flat()), knee: 8, pitch: 0, sc: sc(10, 2) },
  absorb: { feet: both(flat()), knee: 12, pitch: 1, sc: sc(6) },
};
const A = { rack: P.RACK, dip: P.RACK, drive: P.NEUTRAL_UP([14, 6, 8], [22, -12, 12]), catch: P.OVERHEAD, settle: P.OVERHEAD, top: P.OVERHEAD, p50: P.PRESS_MID, absorb: P.RACK };
const K = (name, t, n) => ({ name, t, cfg: Bd[name], arm: A[name], n });
const T = B.ph(meta);
const keys = [K('rack', 0), { same: 'rack', t: T.dip.start }, K('dip', 0.95), { same: 'dip', t: T.dip.end }, K('drive', T.drive.end - 0.03), K('catch', 1.42), K('settle', T.catch.end),
  K('top', 2.15), { same: 'top', t: T.stand.end }, K('p50', 3.2, 1), K('absorb', T.lower.end), { ref: 'rack', t: 4.2 }, { same: 'rack', t: T.reset.end }];
const { poses, keyframes, err } = P.chain(F, keys);
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [P.B.heldProp('r'), P.B.heldProp('l')];
const held = ['r', 'l'].map((side) => ({ side, grip: 'handle' }));
const rep = P.B.sweep(ex, { held });
const lr = F.report(ex);
B.fit(ex, 'kneeFlexion', 5);
const W = (n) => L.fk(poses[n], F.contacts), set = H.setKin(ex);
set('Dip', 'setup', `Knees ≈${Math.round(P.kneeOf(W('rack'), 'r'))}° standing`); set('Dip', 'peak', `≈${Math.round(P.kneeOf(W('dip'), 'r'))}°, trunk ≈${Math.round(P.trunkLean(W('dip')))}° from vertical`);
set('Catch', 'setup', 'Drive onto the balls of the feet'); set('Catch', 'peak', `Quarter squat, knees ≈${Math.round(P.kneeOf(W('settle'), 'r'))}°, feet flat`);
set('Lockout', 'setup', 'Dumbbells on the shoulders'); set('Lockout', 'peak', `Elbows ≈${Math.round(P.B.elbowOf(W('top'), 'r'))}° overhead`);
set('Tempo', 'setup', '0.35 s dip'); set('Tempo', 'peak', '0.2 s drive, 0.4 s catch, 1 s stand and hold, 1.2 s lower');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  err ${JSON.stringify(err)}\n  ${JSON.stringify(rep)}\n  legs ${JSON.stringify(lr)}`);
const fails = [];
if (rep.slide > 0.05) fails.push('planted feet slide');
if (rep.dbFloor < 0 || rep.dbBody < -3) fails.push('dumbbell through the floor or the body');
B.fail(ID, fails);
