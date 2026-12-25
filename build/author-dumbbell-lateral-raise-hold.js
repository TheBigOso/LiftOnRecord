// Dumbbell Lateral Raise Hold:
// standing tall, knees soft, dumbbells beside the thighs, palms in. The arms rise out to the sides in the scapular plane to
// about shoulder height (thumbs forward) and hold there isometrically for 4 s before lowering: 1.8 s up, 4 s hold, 2 s down.
// Bilateral. Family b8-21-arms.js raise (same arm path as dumbbell-lateral-raise).
const { r1 } = require('./lib');
const A = require('./families/b8-21-arms');
const meta = require('./meta/dumbbell-lateral-raise-hold.json');
const PLANE = 30;
const key = (name, f) => { const elev = 9 + (86 - 9) * f; return { name, plane: PLANE, elev, axial: -20, flex: 14 + 4 * f, pron: 90, palm: A.palmDown(elev, PLANE), sc: { protract: r1(2 + 2 * f), elevate: r1(6 * f * f) } }; };
const keys = [key('bottom', 0), key('r25', 0.25), key('r50', 0.5), key('r75', 0.75), key('top', 1)];
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const hold = ph.top.start, hEnd = ph.top.end;
A.raise(meta, { keys, kf: [[0, 'bottom'], [0.6, 'bottom'], [1.05, 'r25'], [1.5, 'r50'], [1.95, 'r75'], [hold, 'top'], [hEnd, 'top'], [hEnd + 0.5, 'r75'], [hEnd + 1, 'r50'], [hEnd + 1.5, 'r25'], [hEnd + 2, 'bottom'], [meta.timeline.duration, 'bottom']],
  rows: (set, W) => { const b = W('bottom'), t = W('top'), d = (v) => `≈${Math.round(v)}°`;
    set('Shoulder abduction', 'setup', `${d(A.humElev(b))} (dumbbells clear of the thighs)`); set('Shoulder abduction', 'peak', `${d(A.humElev(t))}, held ${r1(hEnd - hold)} s`);
    set('Plane of elevation', 'setup', `${d(A.planeDeg(b))} in front of the frontal plane`); set('Plane of elevation', 'peak', d(A.planeDeg(t)));
    set('Elbow flexion', 'setup', d(A.elbowAng(b))); set('Elbow flexion', 'peak', d(A.elbowAng(t)));
    set('Humeral rotation', 'setup', 'palms facing the thighs'); set('Humeral rotation', 'peak', 'palms down, thumbs forward');
    set('Tempo', 'setup', 'Pause 0.6 s at the sides'); set('Tempo', 'peak', `1.8 s up, ${r1(hEnd - hold)} s hold, 2.0 s down`); } });
