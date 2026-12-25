// Dumbbell Standing Neutral Grip Front Raises:
// standing tall, knees soft, dumbbells in front of the thighs with the palms facing each other. Both
// arms rise straight forward with the thumbs up (neutral grip held the whole rep) to shoulder height: 1.8 s up, 0.4 s
// pause, 2 s down. Bilateral. Family b8-21-arms.js raise (b3-shoulders armKeys on the standing base).
const { r1 } = require('./lib');
const A = require('./families/b8-21-arms');
const meta = require('./meta/dumbbell-standing-neutral-grip-front-raises.json');
const PLANE = 80;
const key = (name, f) => { const elev = 20 + (88 - 20) * f; const plane = r1(48 + 32 * Math.min(1, f * 1.6)); return { name, plane, elev, axial: -10, flex: 10, pron: 90, palm: [0.05, 0, -1], sc: { protract: r1(2 + 4 * f), elevate: r1(4 * f * f) } }; };
A.raise(meta, { keys: [key('bottom', 0), key('r25', 0.25), key('r50', 0.5), key('r75', 0.75), key('top', 1)],
  kf: [[0, 'bottom'], [0.6, 'bottom'], [1.05, 'r25'], [1.5, 'r50'], [1.95, 'r75'], [2.4, 'top'], [2.8, 'top'], [3.3, 'r75'], [3.8, 'r50'], [4.3, 'r25'], [4.8, 'bottom'], [5.4, 'bottom']],
  rows: (set, W) => { const b = W('bottom'), t = W('top'), d = (v) => `≈${Math.round(v)}°`;
    set('Shoulder flexion', 'setup', `${d(A.humElev(b))} (dumbbells in front of the thighs)`); set('Shoulder flexion', 'peak', `${d(A.humElev(t))} (hands at shoulder height)`);
    set('Elbow flexion', 'setup', d(A.elbowAng(b))); set('Elbow flexion', 'peak', d(A.elbowAng(t)));
    set('Grip', 'setup', 'neutral: palms facing each other'); set('Grip', 'peak', 'neutral: thumbs up, palms in');
    set('Trunk', 'setup', 'upright, knees soft'); set('Trunk', 'peak', 'unchanged (no lean back)');
    set('Tempo', 'setup', 'Pause 0.6 s at the thighs'); set('Tempo', 'peak', '1.8 s up, 0.4 s at the top, 2.0 s down'); } });
