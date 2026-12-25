// Machine Lateral Raise with Chest Support: seated on a
// lateral raise machine (prop kind 'lever_machine' with params.axis 'x', src/gear/g3-machines-frontal.js: each lever turns
// about a fore-aft axle lined up with its shoulder joint), sitting tall with the chest against a pad in front of the
// sternum, feet flat. Each hand holds a fore-aft handle on its lever, elbows softly bent: the arms rise in the frontal
// plane from near the sides to about shoulder height and lower under control (palms facing in at the bottom, turning down
// as the arms rise). Bilateral, right arm solved onto the handle arc and mirrored. Family build/families/b8-04.js
// frontalSweep (seated).
const F = require('./families/b8-04');
const G3 = require('./families/gear-g3m');
const L = require('./lib');
const { V } = L;
const meta = require('./meta/lever-lateral-raise-with-chest-support.json');
const R = F.frontalSweep(meta, { body: 'seated', th0: 12, th1: 85, elbow: 14, hubX: -14 });
const { set, Wd, Wu, d, M, rep } = R, abd = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, -1, 0]);
set('Shoulder abduction', 'setup', `Arms ${d(abd(Wd))} from the sides`); set('Shoulder abduction', 'peak', `${d(abd(Wu))}, about level with the shoulders`);
set('Elbow', 'setup', `${d(180 - V.angle(V.sub(Wd.shoulder_r.p, Wd.elbow_r.p), V.sub(Wd.wrist_r.p, Wd.elbow_r.p)))} (soft bend)`); set('Elbow', 'peak', 'Unchanged');
set('Trunk', 'setup', 'Upright on a 46 cm seat, chest on the pad'); set('Trunk', 'peak', 'Unchanged');
set('Lever', 'setup', `Axles level with the shoulder joints (y ${M.P.pivot[1]}, z ±${M.P.pivot[2]} cm)`); set('Lever', 'peak', `Levers turn ${Math.abs(R.A1)}°; handles within ${Math.max(rep.arms.arm_r.offArc, rep.arms.arm_l.offArc)} cm of the hands`);
set('Tempo', 'setup', 'Pause 0.5 s with the arms down'); set('Tempo', 'peak', '1.3 s up, 0.5 s hold, 2 s down');
G3.fillDash(R.ex); L.write(R.ex);
