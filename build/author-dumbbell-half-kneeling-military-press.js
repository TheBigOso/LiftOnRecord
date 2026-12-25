// Dumbbell Half Kneeling Military Press:
// half-kneeling on a mat, right knee down under the hip with the toes tucked, left foot flat in front (both
// knees about 90 degrees), trunk tall. A dumbbell in each hand at the shoulders, palms forward, elbows a little in front;
// both press up and slightly in to nearly straight arms and lower in about 2 s. Authored with the right knee down (the
// player mirrors). Family b8-21-arms.js press on the b4-shoulders3 halfKneel base.
const A = require('./families/b8-21-arms');
const H = require('./families/hips');
const meta = require('./meta/dumbbell-half-kneeling-military-press.json');
A.press(meta, { base: 'kneel', plane: 30,
  rows: (set, W, ex, B) => { const b = W('bottom'), t = W('top'), d = (v) => `≈${Math.round(v)}°`;
    set('Shoulder elevation', 'setup', `${d(A.humElev(b))} (upper arm vs trunk)`); set('Shoulder elevation', 'peak', d(A.humElev(t)));
    set('Elbow flexion', 'setup', `${d(A.elbowAng(b))}, forearm vertical`); set('Elbow flexion', 'peak', `${d(A.elbowAng(t))} (nearly straight)`);
    set('Plane of elevation', 'setup', `elbows ${d(A.planeDeg(b))} in front of the frontal plane`); set('Plane of elevation', 'peak', d(A.planeDeg(t)));
    set('Trunk and stance', 'setup', `down knee ${Math.round(H.kneeOf(b, 'r'))}°, front knee ${Math.round(H.kneeOf(b, 'l'))}°, trunk upright`); set('Trunk and stance', 'peak', 'unchanged (hips square, no lean back)');
    set('Tempo', 'setup', 'Pause 0.8 s at the shoulders'); set('Tempo', 'peak', '1.5 s up, 0.4 s at the top, 2.0 s down'); } });
