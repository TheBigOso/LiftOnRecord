// Dumbbell Incline Shoulder Raise:
// lying face up on an adjustable bench with the back pad at 30 degrees, glutes in
// the crease, upper back and head on the pad, feet planted (leg contacts). Dumbbells held straight up over the shoulders
// (arms vertical, elbows soft, palms in). The shoulder blades protract (clavicle
// protraction 0 to 26 degrees) so the dumbbells rise toward the ceiling (each key re-solves the arm to stay vertical), hold, and sink back. Bench and body from
// b3-chest.js benchBase; the arm is set vertical with b3-triceps.js upperArm / wristTo. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/b3-chest');
const H = require('./families/hips');
const T = require('./families/b3-triceps');
const F3 = require('./families/b3-shoulders');
const B8 = require('./families/b8-22');
const ID = 'dumbbell-incline-shoulder-raise';
const meta = require('./families/b8-22-meta').write(ID);
const ANGLE = 30, PRO = +(process.env.PRO ?? 26);
const { B, base, contacts } = C.benchBase(ANGLE);
const p = clone(base);
p.ch.sc_r = { protract: 0, elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
const ua = T.upperArm(p, 'r', [0, 1, 0], [-1, 0, 0], [[90, 90, 0], [90, 90, -90], [0, 90, 90], [30, 60, 0]]);
p.ch.shoulder_r = ua.ch; p.ch.elbow_r = { flex: 4 };
{ const W = L.fk(p), fa = V.norm(V.sub(W.wrist_r.p, W.elbow_r.p)); const w = T.wristTo(p, 'r', fa, [0, 0, -1]); p.ch.wrist_r = { pron: w.pron, flex: 0, dev: 0 }; }
// each key re-solves the arm so it stays vertical (world) as the shoulder blade protracts and carries the shoulder up
const at = (f) => {
  const q = clone(p); q.ch.sc_r = { protract: r1(PRO * f), elevate: r1(3 * f) };
  const u = T.upperArm(q, 'r', [0, 1, 0], [-1, 0, 0], [[ua.ch.plane, ua.ch.elev, ua.ch.axial], [90, 90, -90], [60, 110, -60]]); q.ch.shoulder_r = u.ch; q.ch.elbow_r = { flex: 4 };
  const W = L.fk(q), fa = V.norm(V.sub(W.wrist_r.p, W.elbow_r.p)); const w = T.wristTo(q, 'r', fa, [0, 0, -1]); q.ch.wrist_r = { pron: w.pron, flex: 0, dev: 0 };
  return T.mirrorArm(q);
};
const poses = { down: at(0), p33: at(0.33), p66: at(0.66), up: at(1), hold: at(1.02) };
const P = B8.ph(meta);
const keyframes = [{ t: 0, pose: 'down' }, { t: P.raise.start, pose: 'down' }, { t: 0.93, pose: 'p33' }, { t: 1.27, pose: 'p66' }, { t: P.hold.start, pose: 'up' }, { t: 1.9, pose: 'hold' }, { t: P.lower.start, pose: 'up' },
  { t: 2.67, pose: 'p66' }, { t: 3.13, pose: 'p33' }, { t: P.reset.start, pose: 'down' }, { t: P.reset.end, pose: 'down' }];
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [clone(B.prop), ...F3.DUMBBELLS.map(clone)];
const sw = C.sweep(ex, B, { grips: [{ side: 'r', grip: 'handle' }, { side: 'l', grip: 'handle' }] });
B8.fit(ex, 'kneeFlexion', 5);
const Wd = L.fk(poses.down, contacts), Wu = L.fk(poses.up, contacts), set = H.setKin(ex);
const rise = r1(Wu.wrist_r.p[1] - Wd.wrist_r.p[1]), vert = Math.round(V.angle(V.sub(Wd.wrist_r.p, Wd.shoulder_r.p), [0, 1, 0]));
set('Scapular protraction', 'setup', 'Shoulder blades on the pad'); set('Scapular protraction', 'peak', `Clavicle protraction ${PRO}°; dumbbells rise ${rise} cm`);
set('Arm position', 'setup', `Arms ${vert}° from vertical, elbows ≈${Math.round(T.elbowOf(Wd, 'r'))}°`); set('Arm position', 'peak', 'Still vertical, elbows straight');
set('Bench angle', 'setup', `${ANGLE}° back pad`); set('Bench angle', 'peak', 'Glutes in the crease, upper back and head on the pad');
set('Tempo', 'setup', 'Pause 0.6 s'); set('Tempo', 'peak', '1.0 s up, 0.6 s hold, 1.4 s down');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ua ${JSON.stringify(ua)} rise ${rise}\n  sweep ${JSON.stringify(sw)}`);
const fails = [];
if (sw.slide > 0.05) fails.push('planted foot slides');
if (sw.dbBody > 0.5 || sw.dbBench > 0 || sw.dbFloor < 0 || (sw.dbGap != null && sw.dbGap < -0.3) || sw.bodyBench > 2.5) fails.push(`collision ${JSON.stringify(sw)}`);
B8.fail(ID, fails);
if (process.env.DBG) for (const n of ['down', 'up']) { const W = L.fk(poses[n], contacts), DBm = require('./families/dumbbell'); console.log(n, W.wrist_r.p.map(Math.round), W.wrist_l.p.map(Math.round), DBm.dumbbellAt(W, 'r').ax.map((v) => v.toFixed(2)), F3.palmOf(W).map((v) => v.toFixed(2)), JSON.stringify(F3.dbClearance(W))); }
